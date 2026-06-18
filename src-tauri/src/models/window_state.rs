use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowGeometry {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    #[serde(default)]
    pub always_on_top: bool,
    #[serde(default)]
    pub color: Option<String>,
}

impl Default for WindowGeometry {
    fn default() -> Self {
        Self {
            x: 100.0,
            y: 100.0,
            width: 320.0,
            height: 400.0,
            always_on_top: false,
            color: None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct WindowStateFile {
    #[serde(default)]
    pub open_note_ids: Vec<String>,
    #[serde(default)]
    pub windows: HashMap<String, WindowGeometry>,
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum WindowError {
    Io { message: String },
    Window { message: String },
}

impl std::fmt::Display for WindowError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            WindowError::Io { message } => write!(f, "io error: {message}"),
            WindowError::Window { message } => write!(f, "window error: {message}"),
        }
    }
}

impl std::error::Error for WindowError {}

impl From<std::io::Error> for WindowError {
    fn from(e: std::io::Error) -> Self {
        WindowError::Io {
            message: e.to_string(),
        }
    }
}

