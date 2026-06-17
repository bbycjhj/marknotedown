use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MarkdownSettings {
    #[serde(default = "default_true")]
    pub task_lists: bool,
    #[serde(default = "default_true")]
    pub typographer: bool,
}

fn default_true() -> bool {
    true
}

impl Default for MarkdownSettings {
    fn default() -> Self {
        Self {
            task_lists: true,
            typographer: true,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    #[serde(default)]
    pub markdown: MarkdownSettings,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            markdown: MarkdownSettings::default(),
        }
    }
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum SettingsError {
    Io { message: String },
}

impl From<std::io::Error> for SettingsError {
    fn from(e: std::io::Error) -> Self {
        SettingsError::Io {
            message: e.to_string(),
        }
    }
}

