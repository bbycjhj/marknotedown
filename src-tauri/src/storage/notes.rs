use std::fs;

use tauri::AppHandle;

use crate::models::note::{Note, NoteError, NoteMeta};
use crate::storage::paths::{
    atomic_write, ensure_notes_dir, is_valid_uuid, mtime_to_iso, note_path,
};

pub fn list(app: &AppHandle) -> Result<Vec<NoteMeta>, NoteError> {
    let dir = ensure_notes_dir(app)?;
    let mut notes = Vec::new();

    let entries = fs::read_dir(&dir)?;
    for entry in entries {
        let entry = entry?;
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) != Some("md") {
            continue;
        }
        let id = match path.file_stem().and_then(|s| s.to_str()) {
            Some(stem) if is_valid_uuid(stem) => stem.to_string(),
            _ => continue,
        };
        let updated_at = mtime_to_iso(&path)?;
        notes.push(NoteMeta { id, updated_at });
    }

    notes.sort_by(|a, b| b.updated_at.cmp(&a.updated_at));
    Ok(notes)
}

pub fn read(app: &AppHandle, id: &str) -> Result<Note, NoteError> {
    if !is_valid_uuid(id) {
        return Err(NoteError::InvalidId { id: id.to_string() });
    }
    let path = note_path(app, id)?;
    if !path.exists() {
        return Err(NoteError::NotFound { id: id.to_string() });
    }
    let content = fs::read_to_string(&path)?;
    Ok(Note {
        id: id.to_string(),
        content,
    })
}

pub fn save(app: &AppHandle, note: &Note) -> Result<NoteMeta, NoteError> {
    if !is_valid_uuid(&note.id) {
        return Err(NoteError::InvalidId {
            id: note.id.clone(),
        });
    }
    ensure_notes_dir(app)?;
    let path = note_path(app, &note.id)?;
    atomic_write(&path, &note.content)?;
    let updated_at = mtime_to_iso(&path)?;
    Ok(NoteMeta {
        id: note.id.clone(),
        updated_at,
    })
}

pub fn create(app: &AppHandle) -> Result<Note, NoteError> {
    let id = uuid::Uuid::new_v4().to_string();
    let note = Note {
        id: id.clone(),
        content: String::new(),
    };
    save(app, &note)?;
    Ok(note)
}

pub fn delete(app: &AppHandle, id: &str) -> Result<(), NoteError> {
    if !is_valid_uuid(id) {
        return Err(NoteError::InvalidId { id: id.to_string() });
    }
    let path = note_path(app, id)?;
    if path.exists() {
        fs::remove_file(&path)?;
    } else {
        return Err(NoteError::NotFound { id: id.to_string() });
    }
    Ok(())
}

pub fn exists(app: &AppHandle, id: &str) -> bool {
    if !is_valid_uuid(id) {
        return false;
    }
    note_path(app, id)
        .map(|p| p.exists())
        .unwrap_or(false)
}
