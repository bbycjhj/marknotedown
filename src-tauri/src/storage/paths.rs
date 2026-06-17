use std::path::{Path, PathBuf};

use tauri::AppHandle;
use tauri::Manager;

pub fn app_data_dir(app: &AppHandle) -> Result<PathBuf, std::io::Error> {
    app.path()
        .app_data_dir()
        .map_err(|e| std::io::Error::other(e.to_string()))
}

pub fn notes_dir(app: &AppHandle) -> Result<PathBuf, std::io::Error> {
    Ok(app_data_dir(app)?.join("notes"))
}

pub fn ensure_notes_dir(app: &AppHandle) -> Result<PathBuf, std::io::Error> {
    let dir = notes_dir(app)?;
    std::fs::create_dir_all(&dir)?;
    Ok(dir)
}

pub fn note_path(app: &AppHandle, id: &str) -> Result<PathBuf, std::io::Error> {
    Ok(notes_dir(app)?.join(format!("{id}.md")))
}

pub fn window_state_path(app: &AppHandle) -> Result<PathBuf, std::io::Error> {
    Ok(app_data_dir(app)?.join("window-state.json"))
}

pub fn settings_path(app: &AppHandle) -> Result<PathBuf, std::io::Error> {
    Ok(app_data_dir(app)?.join("settings.json"))
}

pub fn is_valid_uuid(id: &str) -> bool {
    uuid::Uuid::parse_str(id).is_ok()
}

pub fn atomic_write(path: &Path, content: &str) -> Result<(), std::io::Error> {
    let parent = path
        .parent()
        .ok_or_else(|| std::io::Error::other("missing parent directory"))?;
    std::fs::create_dir_all(parent)?;
    let temp_path = parent.join(format!(
        ".{}.tmp",
        path.file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("file")
    ));
    std::fs::write(&temp_path, content)?;
    std::fs::rename(temp_path, path)?;
    Ok(())
}

pub fn mtime_to_iso(path: &Path) -> Result<String, std::io::Error> {
    let meta = std::fs::metadata(path)?;
    let modified = meta.modified()?;
    let datetime: chrono::DateTime<chrono::Utc> = modified.into();
    Ok(datetime.to_rfc3339())
}
