use tauri::AppHandle;

use crate::models::window_state::{WindowGeometry, WindowError};
use crate::storage::window_state as window_storage;

#[tauri::command]
pub async fn open_note_window(
    app: AppHandle,
    note_id: String,
    geometry: Option<WindowGeometry>,
) -> Result<(), WindowError> {
    crate::windows::open_note_window(&app, &note_id, geometry).await
}

#[tauri::command]
pub fn save_window_geometry(
    app: AppHandle,
    note_id: String,
    geometry: WindowGeometry,
) -> Result<(), WindowError> {
    window_storage::save_geometry(&app, &note_id, geometry)
}

#[tauri::command]
pub fn note_window_closed(app: AppHandle, note_id: String) -> Result<(), WindowError> {
    window_storage::mark_closed(&app, &note_id)
}

#[tauri::command]
pub fn get_window_geometry(
    app: AppHandle,
    note_id: String,
) -> Result<Option<WindowGeometry>, WindowError> {
    let state = window_storage::load(&app)?;
    Ok(state.windows.get(&note_id).cloned())
}
