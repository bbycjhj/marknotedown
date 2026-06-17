mod commands;
mod models;
mod storage;
mod tray;
mod windows;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let _ = storage::settings::load(app.handle());
            tray::setup_tray(app.handle())?;

            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if let Err(e) = windows::restore_windows(&handle).await {
                    eprintln!("restore_windows failed: {e}");
                }
                if let Err(e) = windows::ensure_initial_note_window(&handle).await {
                    eprintln!("ensure_initial_note_window failed: {e}");
                }
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { .. } = event {
                let label = window.label().to_string();
                if label != windows::SETTINGS_WINDOW_LABEL {
                    let app = window.app_handle().clone();
                    let _ = storage::window_state::mark_closed(&app, &label);
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::notes::list_notes,
            commands::notes::read_note,
            commands::notes::save_note,
            commands::notes::create_note,
            commands::notes::delete_note,
            commands::settings::get_settings,
            commands::settings::save_settings,
            commands::windows::open_note_window,
            commands::windows::save_window_geometry,
            commands::windows::note_window_closed,
        ])
        .build(tauri::generate_context!())
        .expect("error while running tauri application")
        .run(|_app_handle, event| {
            if let tauri::RunEvent::ExitRequested { api, code, .. } = event {
                if code.is_none() {
                    api.prevent_exit();
                }
            }
        });
}
