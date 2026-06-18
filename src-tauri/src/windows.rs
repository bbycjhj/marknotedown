use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

use crate::models::window_state::{WindowError, WindowGeometry};
use crate::storage::notes;
use crate::storage::window_state as window_storage;

pub const SETTINGS_WINDOW_LABEL: &str = "settings";

const APP_INDEX_URL: &str = "index.html";

fn app_index_url() -> WebviewUrl {
    WebviewUrl::App(APP_INDEX_URL.into())
}

fn present_window(app: &AppHandle, window: &WebviewWindow) -> Result<(), WindowError> {
    #[cfg(target_os = "macos")]
    {
        let _ = app.set_activation_policy(tauri::ActivationPolicy::Regular);
    }
    window
        .show()
        .map_err(|e| WindowError::Window {
            message: e.to_string(),
        })?;
    window
        .set_focus()
        .map_err(|e| WindowError::Window {
            message: e.to_string(),
        })?;
    Ok(())
}

pub async fn open_note_window(
    app: &AppHandle,
    note_id: &str,
    geometry: Option<WindowGeometry>,
) -> Result<(), WindowError> {
    if !notes::exists(app, note_id) {
        return Err(WindowError::Window {
            message: format!("note not found: {note_id}"),
        });
    }

    if let Some(existing) = app.get_webview_window(note_id) {
        present_window(app, &existing)?;
        return Ok(());
    }

    let state = window_storage::load(app)?;
    let has_saved_geometry =
        geometry.is_some() || state.windows.contains_key(note_id);
    let geo = geometry
        .or_else(|| state.windows.get(note_id).cloned())
        .unwrap_or_default();

    let (x, y) = if has_saved_geometry {
        (geo.x, geo.y)
    } else {
        let offset = state.open_note_ids.len() as f64;
        (geo.x + offset * 24.0, geo.y + offset * 24.0)
    };

    let window = WebviewWindowBuilder::new(app, note_id, app_index_url())
        .title("MarkNoteDown")
        .inner_size(geo.width, geo.height)
        .position(x, y)
        .decorations(false)
        .resizable(true)
        .always_on_top(geo.always_on_top)
        .visible(true)
        .focused(true)
        .build()
        .map_err(|e| WindowError::Window {
            message: e.to_string(),
        })?;

    if geo.always_on_top {
        let _ = window.set_always_on_top(true);
    }

    present_window(app, &window)?;

    window_storage::mark_open(app, note_id)?;
    let persisted = WindowGeometry {
        x,
        y,
        width: geo.width,
        height: geo.height,
        always_on_top: geo.always_on_top,
        color: geo.color.clone(),
    };
    window_storage::save_geometry(app, note_id, persisted)?;

    Ok(())
}

pub async fn open_settings_window(app: &AppHandle) -> Result<(), WindowError> {
    if let Some(existing) = app.get_webview_window(SETTINGS_WINDOW_LABEL) {
        present_window(app, &existing)?;
        return Ok(());
    }

    let window = WebviewWindowBuilder::new(app, SETTINGS_WINDOW_LABEL, app_index_url())
        .title("设置")
        .inner_size(400.0, 280.0)
        .resizable(false)
        .decorations(true)
        .center()
        .visible(true)
        .focused(true)
        .build()
        .map_err(|e| WindowError::Window {
            message: e.to_string(),
        })?;

    present_window(app, &window)?;

    Ok(())
}

pub async fn restore_windows(app: &AppHandle) -> Result<(), WindowError> {
    let state = window_storage::load(app)?;
    for note_id in state.open_note_ids {
        if notes::exists(app, note_id.as_str()) {
            let geo = state.windows.get(&note_id).cloned();
            open_note_window(app, &note_id, geo).await?;
        }
    }
    Ok(())
}

pub async fn ensure_initial_note_window(app: &AppHandle) -> Result<(), WindowError> {
    if !app.webview_windows().is_empty() {
        return Ok(());
    }

    let existing = notes::list(app).map_err(|e| WindowError::Window {
        message: e.to_string(),
    })?;
    if existing.is_empty() {
        create_note_from_tray(app)
            .await
            .map_err(|e| WindowError::Window {
                message: e.to_string(),
            })?;
    }

    Ok(())
}

pub async fn create_note_from_tray(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let note = notes::create(app)?;
    open_note_window(app, &note.id, None).await?;
    Ok(())
}
