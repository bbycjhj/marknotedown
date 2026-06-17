use tauri::AppHandle;

use crate::app_state;

#[tauri::command]
pub fn is_app_exiting(app: AppHandle) -> bool {
    app_state::is_app_exiting(&app)
}
