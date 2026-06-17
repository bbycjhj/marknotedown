use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    AppHandle,
};

use crate::app_state;
use crate::windows::{create_note_from_tray, open_settings_window};

pub fn setup_tray(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let new_note = MenuItem::with_id(app, "new_note", "新建便签", true, None::<&str>)?;
    let settings = MenuItem::with_id(app, "settings", "设置…", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&new_note, &settings, &quit])?;

    let _tray = TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .menu(&menu)
        .on_menu_event(|app, event| {
            let app = app.clone();
            tauri::async_runtime::spawn(async move {
                match event.id.as_ref() {
                    "new_note" => {
                        if let Err(e) = create_note_from_tray(&app).await {
                            eprintln!("create note from tray failed: {e}");
                        }
                    }
                    "settings" => {
                        if let Err(e) = open_settings_window(&app).await {
                            eprintln!("open settings failed: {e}");
                        }
                    }
                    "quit" => {
                        app_state::set_app_exiting(&app);
                        app.exit(0);
                    }
                    _ => {}
                }
            });
        })
        .build(app)?;

    Ok(())
}
