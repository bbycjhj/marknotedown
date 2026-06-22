mod app_menu;
mod app_state;
mod commands;
mod models;
mod storage;
mod tray;
mod windows;

use app_state::AppState;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            app.manage(AppState::new());
            app.manage(storage::window_state::WindowStateCache::new());
            let _ = storage::settings::load(app.handle());
            tray::setup_tray(app.handle())?;
            app_menu::setup(app)?;

            app.on_menu_event(|app, event| {
                app_menu::handle_menu_event(app, event.id().as_ref());
            });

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
            match event {
                tauri::WindowEvent::Focused(true) => {
                    app_state::set_last_note_menu_target(window.app_handle(), window.label());
                }
                tauri::WindowEvent::CloseRequested { .. } => {
                    let label = window.label().to_string();
                    if label != windows::SETTINGS_WINDOW_LABEL {
                        let app = window.app_handle().clone();
                        let _ = storage::window_state::mark_closed(&app, &label);
                    }
                }
                _ => {}
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::app::is_app_exiting,
            commands::notes::list_notes,
            commands::notes::read_note,
            commands::notes::save_note,
            commands::notes::create_note,
            commands::notes::delete_note,
            commands::settings::get_settings,
            commands::settings::save_settings,
            commands::windows::open_note_window,
            commands::windows::save_window_geometry,
            commands::windows::get_window_geometry,
            commands::windows::note_window_closed,
        ])
        .build(tauri::generate_context!())
        .expect("error while running tauri application")
        .run(|app_handle, event| {
            match event {
                tauri::RunEvent::ExitRequested { api, code, .. } => {
                    if code.is_some() {
                        app_state::set_app_exiting(app_handle);
                    } else {
                        api.prevent_exit();
                    }
                }
                tauri::RunEvent::Exit => {
                    let _ = storage::window_state::flush(app_handle);
                }
                _ => {}
            }
        });
}
