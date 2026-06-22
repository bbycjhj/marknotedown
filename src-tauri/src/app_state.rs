use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;

use tauri::{AppHandle, Manager, WebviewWindow};

use crate::windows::SETTINGS_WINDOW_LABEL;

pub struct AppState {
    exiting: AtomicBool,
    /// Last focused note window — menu clicks steal webview focus on macOS.
    last_note_menu_target: Mutex<Option<String>>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            exiting: AtomicBool::new(false),
            last_note_menu_target: Mutex::new(None),
        }
    }
}

pub fn set_last_note_menu_target(app: &AppHandle, label: &str) {
    if label == SETTINGS_WINDOW_LABEL {
        return;
    }
    if let Some(state) = app.try_state::<AppState>() {
        if let Ok(mut guard) = state.last_note_menu_target.lock() {
            *guard = Some(label.to_string());
        }
    }
}

pub fn resolve_menu_target_window(app: &AppHandle) -> Option<WebviewWindow> {
    let windows: Vec<WebviewWindow> = app.webview_windows().into_values().collect();

    if let Some(window) = windows
        .iter()
        .find(|w| w.is_focused().unwrap_or(false) && w.label() != SETTINGS_WINDOW_LABEL)
    {
        return Some(window.clone());
    }

    if let Some(state) = app.try_state::<AppState>() {
        if let Ok(guard) = state.last_note_menu_target.lock() {
            if let Some(label) = guard.as_deref() {
                if let Some(window) = app.get_webview_window(label) {
                    if window.label() != SETTINGS_WINDOW_LABEL
                        && window.is_visible().unwrap_or(false)
                    {
                        return Some(window);
                    }
                }
            }
        }
    }

    windows
        .into_iter()
        .find(|w| w.label() != SETTINGS_WINDOW_LABEL && w.is_visible().unwrap_or(false))
}

pub fn set_app_exiting(app: &AppHandle) {
    if let Some(state) = app.try_state::<AppState>() {
        state.exiting.store(true, Ordering::SeqCst);
    }
}

pub fn is_app_exiting(app: &AppHandle) -> bool {
    app.try_state::<AppState>()
        .map(|state| state.exiting.load(Ordering::SeqCst))
        .unwrap_or(false)
}
