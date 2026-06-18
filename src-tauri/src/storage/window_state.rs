use std::fs;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;
use std::thread;
use std::time::Duration;

use tauri::{AppHandle, Manager};

use crate::models::window_state::{WindowGeometry, WindowError, WindowStateFile};
use crate::storage::notes;
use crate::storage::paths::{atomic_write, window_state_path};

const PERSIST_DEBOUNCE_MS: u64 = 500;

pub struct WindowStateCache {
    state: Mutex<Option<WindowStateFile>>,
    persist_generation: AtomicU64,
}

impl WindowStateCache {
    pub fn new() -> Self {
        Self {
            state: Mutex::new(None),
            persist_generation: AtomicU64::new(0),
        }
    }
}

fn read_from_disk(app: &AppHandle) -> Result<WindowStateFile, WindowError> {
    let path = window_state_path(app)?;
    if !path.exists() {
        return Ok(WindowStateFile::default());
    }
    let content = fs::read_to_string(&path)?;
    Ok(serde_json::from_str(&content).unwrap_or_default())
}

fn write_to_disk(app: &AppHandle, state: &WindowStateFile) -> Result<(), WindowError> {
    let path = window_state_path(app)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let content = serde_json::to_string_pretty(state)
        .map_err(|e| std::io::Error::other(e.to_string()))?;
    atomic_write(&path, &content)?;
    Ok(())
}

fn ensure_loaded(app: &AppHandle) -> Result<(), WindowError> {
    let cache = app
        .try_state::<WindowStateCache>()
        .ok_or_else(|| WindowError::Window {
            message: "window state cache not initialized".to_string(),
        })?;
    let mut guard = cache.state.lock().unwrap();
    if guard.is_none() {
        let mut state = read_from_disk(app)?;
        prune_orphans(app, &mut state);
        *guard = Some(state);
    }
    Ok(())
}

fn with_state_mut<F, R>(app: &AppHandle, f: F) -> Result<R, WindowError>
where
    F: FnOnce(&mut WindowStateFile) -> R,
{
    ensure_loaded(app)?;
    let cache = app
        .try_state::<WindowStateCache>()
        .ok_or_else(|| WindowError::Window {
            message: "window state cache not initialized".to_string(),
        })?;
    let mut guard = cache.state.lock().unwrap();
    let state = guard.as_mut().expect("window state loaded");
    let result = f(state);
    drop(guard);
    schedule_persist(app);
    Ok(result)
}

fn schedule_persist(app: &AppHandle) {
    let Some(cache) = app.try_state::<WindowStateCache>() else {
        return;
    };
    let generation = cache.persist_generation.fetch_add(1, Ordering::SeqCst) + 1;
    let app_handle = app.clone();
    thread::spawn(move || {
        thread::sleep(Duration::from_millis(PERSIST_DEBOUNCE_MS));
        let Some(cache) = app_handle.try_state::<WindowStateCache>() else {
            return;
        };
        if cache.persist_generation.load(Ordering::SeqCst) != generation {
            return;
        }
        let _ = flush_to_disk(&app_handle);
    });
}

fn flush_to_disk(app: &AppHandle) -> Result<(), WindowError> {
    ensure_loaded(app)?;
    let cache = app
        .try_state::<WindowStateCache>()
        .ok_or_else(|| WindowError::Window {
            message: "window state cache not initialized".to_string(),
        })?;
    let guard = cache.state.lock().unwrap();
    let state = guard.as_ref().expect("window state loaded");
    write_to_disk(app, state)
}

pub fn flush(app: &AppHandle) -> Result<(), WindowError> {
    if let Some(cache) = app.try_state::<WindowStateCache>() {
        cache.persist_generation.fetch_add(1, Ordering::SeqCst);
    }
    flush_to_disk(app)
}

pub fn load(app: &AppHandle) -> Result<WindowStateFile, WindowError> {
    ensure_loaded(app)?;
    let cache = app
        .try_state::<WindowStateCache>()
        .ok_or_else(|| WindowError::Window {
            message: "window state cache not initialized".to_string(),
        })?;
    let guard = cache.state.lock().unwrap();
    Ok(guard.as_ref().expect("window state loaded").clone())
}

pub fn mark_open(app: &AppHandle, note_id: &str) -> Result<(), WindowError> {
    with_state_mut(app, |state| {
        if !state.open_note_ids.contains(&note_id.to_string()) {
            state.open_note_ids.push(note_id.to_string());
        }
    })
}

pub fn mark_closed(app: &AppHandle, note_id: &str) -> Result<(), WindowError> {
    with_state_mut(app, |state| {
        state.open_note_ids.retain(|id| id != note_id);
    })
}

pub fn remove_note(app: &AppHandle, note_id: &str) -> Result<(), WindowError> {
    with_state_mut(app, |state| {
        state.open_note_ids.retain(|id| id != note_id);
        state.windows.remove(note_id);
    })
}

pub fn save_geometry(
    app: &AppHandle,
    note_id: &str,
    geometry: WindowGeometry,
) -> Result<(), WindowError> {
    with_state_mut(app, |state| {
        state.windows.insert(note_id.to_string(), geometry);
    })
}

fn prune_orphans(app: &AppHandle, state: &mut WindowStateFile) {
    state
        .open_note_ids
        .retain(|id| notes::exists(app, id));
    state.windows.retain(|id, _| notes::exists(app, id));
}
