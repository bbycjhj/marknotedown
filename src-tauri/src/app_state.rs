use std::sync::atomic::{AtomicBool, Ordering};

use tauri::{AppHandle, Manager};

pub struct AppState {
    exiting: AtomicBool,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            exiting: AtomicBool::new(false),
        }
    }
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
