use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Note {
    pub id: String,
    pub content: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NoteMeta {
    pub id: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum NoteError {
    NotFound { id: String },
    Io { message: String },
    InvalidId { id: String },
}

impl std::fmt::Display for NoteError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            NoteError::NotFound { id } => write!(f, "note not found: {id}"),
            NoteError::Io { message } => write!(f, "io error: {message}"),
            NoteError::InvalidId { id } => write!(f, "invalid note id: {id}"),
        }
    }
}

impl std::error::Error for NoteError {}

impl From<std::io::Error> for NoteError {
    fn from(e: std::io::Error) -> Self {
        NoteError::Io {
            message: e.to_string(),
        }
    }
}

impl From<crate::models::window_state::WindowError> for NoteError {
    fn from(e: crate::models::window_state::WindowError) -> Self {
        match e {
            crate::models::window_state::WindowError::Io { message }
            | crate::models::window_state::WindowError::Window { message } => NoteError::Io {
                message,
            },
        }
    }
}

