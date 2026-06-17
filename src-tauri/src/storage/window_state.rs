use std::fs;

use tauri::AppHandle;

use crate::models::window_state::{WindowGeometry, WindowStateFile, WindowError};
use crate::storage::notes;
use crate::storage::paths::{atomic_write, window_state_path};

pub fn load(app: &AppHandle) -> Result<WindowStateFile, WindowError> {
    let path = window_state_path(app)?;
    if !path.exists() {
        return Ok(WindowStateFile::default());
    }
    let content = fs::read_to_string(&path)?;
    let mut state: WindowStateFile = serde_json::from_str(&content).unwrap_or_default();
    prune_orphans(app, &mut state);
    Ok(state)
}

pub fn save(app: &AppHandle, state: &WindowStateFile) -> Result<(), WindowError> {
    let path = window_state_path(app)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let content = serde_json::to_string_pretty(state)
        .map_err(|e| std::io::Error::other(e.to_string()))?;
    atomic_write(&path, &content)?;
    Ok(())
}

pub fn mark_open(app: &AppHandle, note_id: &str) -> Result<(), WindowError> {
    let mut state = load(app)?;
    if !state.open_note_ids.contains(&note_id.to_string()) {
        state.open_note_ids.push(note_id.to_string());
    }
    save(app, &state)
}

pub fn mark_closed(app: &AppHandle, note_id: &str) -> Result<(), WindowError> {
    let mut state = load(app)?;
    state.open_note_ids.retain(|id| id != note_id);
    save(app, &state)
}

pub fn remove_note(app: &AppHandle, note_id: &str) -> Result<(), WindowError> {
    let mut state = load(app)?;
    state.open_note_ids.retain(|id| id != note_id);
    state.windows.remove(note_id);
    save(app, &state)
}

pub fn save_geometry(
    app: &AppHandle,
    note_id: &str,
    geometry: WindowGeometry,
) -> Result<(), WindowError> {
    let mut state = load(app)?;
    state.windows.insert(note_id.to_string(), geometry);
    save(app, &state)
}

fn prune_orphans(app: &AppHandle, state: &mut WindowStateFile) {
    state
        .open_note_ids
        .retain(|id| notes::exists(app, id));
    state.windows.retain(|id, _| notes::exists(app, id));
}
