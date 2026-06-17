use tauri::Emitter;
use tauri::AppHandle;

use crate::models::settings::{Settings, SettingsError};
use crate::storage::settings as settings_storage;

#[tauri::command]
pub fn get_settings(app: AppHandle) -> Result<Settings, SettingsError> {
    settings_storage::load(&app)
}

#[tauri::command]
pub fn save_settings(app: AppHandle, settings: Settings) -> Result<(), SettingsError> {
    settings_storage::save(&app, &settings)?;
    let _ = app.emit("settings-changed", &settings);
    Ok(())
}
