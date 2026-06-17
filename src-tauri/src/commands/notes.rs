use tauri::{AppHandle, Manager};

use crate::models::note::{Note, NoteError, NoteMeta};
use crate::storage::notes as note_storage;

#[tauri::command]
pub fn list_notes(app: AppHandle) -> Result<Vec<NoteMeta>, NoteError> {
    note_storage::list(&app)
}

#[tauri::command]
pub fn read_note(app: AppHandle, note_id: String) -> Result<Note, NoteError> {
    note_storage::read(&app, &note_id)
}

#[tauri::command]
pub fn save_note(app: AppHandle, note: Note) -> Result<NoteMeta, NoteError> {
    note_storage::save(&app, &note)
}

#[tauri::command]
pub async fn create_note(app: AppHandle) -> Result<Note, NoteError> {
    let note = note_storage::create(&app)?;
    crate::windows::open_note_window(&app, &note.id, None).await?;
    Ok(note)
}

#[tauri::command]
pub async fn delete_note(app: AppHandle, note_id: String) -> Result<(), NoteError> {
    note_storage::delete(&app, &note_id)?;
    crate::storage::window_state::remove_note(&app, &note_id).ok();
    if let Some(window) = app.get_webview_window(&note_id) {
        window.close().map_err(|e| NoteError::Io {
            message: e.to_string(),
        })?;
    }
    Ok(())
}
