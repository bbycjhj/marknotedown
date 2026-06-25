use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TypographySettings {
    #[serde(default = "default_typography_preset")]
    pub preset: String,
    #[serde(default = "default_typography_font_family")]
    pub font_family: String,
    #[serde(default = "default_typography_font_size")]
    pub font_size: f64,
    #[serde(default = "default_typography_line_height")]
    pub line_height: f64,
    #[serde(default = "default_typography_h1_scale")]
    pub h1_scale: f64,
    #[serde(default = "default_typography_h2_scale")]
    pub h2_scale: f64,
    #[serde(default = "default_typography_h3_scale")]
    pub h3_scale: f64,
    #[serde(default = "default_typography_heading_weight")]
    pub heading_weight: u16,
    #[serde(default = "default_typography_paragraph_spacing")]
    pub paragraph_spacing: f64,
    #[serde(default = "default_typography_heading_spacing")]
    pub heading_spacing: f64,
    #[serde(default = "default_typography_editor_padding")]
    pub editor_padding: f64,
}

fn default_typography_preset() -> String {
    "balanced".to_string()
}

fn default_typography_font_family() -> String {
    "\"PingFang SC\", \"Microsoft YaHei\", system-ui, sans-serif".to_string()
}

fn default_typography_font_size() -> f64 {
    15.0
}

fn default_typography_line_height() -> f64 {
    1.6
}

fn default_typography_h1_scale() -> f64 {
    1.4
}

fn default_typography_h2_scale() -> f64 {
    1.25
}

fn default_typography_h3_scale() -> f64 {
    1.1
}

fn default_typography_heading_weight() -> u16 {
    600
}

fn default_typography_paragraph_spacing() -> f64 {
    0.4
}

fn default_typography_heading_spacing() -> f64 {
    0.6
}

fn default_typography_editor_padding() -> f64 {
    12.0
}

impl Default for TypographySettings {
    fn default() -> Self {
        Self {
            preset: default_typography_preset(),
            font_family: default_typography_font_family(),
            font_size: default_typography_font_size(),
            line_height: default_typography_line_height(),
            h1_scale: default_typography_h1_scale(),
            h2_scale: default_typography_h2_scale(),
            h3_scale: default_typography_h3_scale(),
            heading_weight: default_typography_heading_weight(),
            paragraph_spacing: default_typography_paragraph_spacing(),
            heading_spacing: default_typography_heading_spacing(),
            editor_padding: default_typography_editor_padding(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MarkdownSettings {
    #[serde(default = "default_true")]
    pub task_lists: bool,
    #[serde(default = "default_true")]
    pub typographer: bool,
    #[serde(default)]
    pub typography: TypographySettings,
}

fn default_true() -> bool {
    true
}

impl Default for MarkdownSettings {
    fn default() -> Self {
        Self {
            task_lists: true,
            typographer: true,
            typography: TypographySettings::default(),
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

