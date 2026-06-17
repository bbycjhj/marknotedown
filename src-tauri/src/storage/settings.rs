use std::fs;

use tauri::AppHandle;

use crate::models::settings::{Settings, SettingsError};
use crate::storage::paths::{atomic_write, settings_path};

pub fn load(app: &AppHandle) -> Result<Settings, SettingsError> {
    let path = settings_path(app)?;
    if !path.exists() {
        let defaults = Settings::default();
        save(app, &defaults)?;
        return Ok(defaults);
    }
    let content = fs::read_to_string(&path)?;
    let settings: Settings = serde_json::from_str(&content).unwrap_or_default();
    Ok(settings)
}

pub fn save(app: &AppHandle, settings: &Settings) -> Result<(), SettingsError> {
    let path = settings_path(app)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let content = serde_json::to_string_pretty(settings)
        .map_err(|e| std::io::Error::other(e.to_string()))?;
    atomic_write(&path, &content)?;
    Ok(())
}
