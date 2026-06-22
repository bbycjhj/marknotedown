use tauri::{
    menu::{
        AboutMetadata, MenuBuilder, MenuItemBuilder, SubmenuBuilder, HELP_SUBMENU_ID,
        WINDOW_SUBMENU_ID,
    },
    App, AppHandle, Emitter,
};

use crate::app_state;
use crate::windows::{create_note_from_tray, open_settings_window, SETTINGS_WINDOW_LABEL};

pub const MENU_ACTION_EVENT: &str = "menu-action";
pub const ACTION_CLOSE_NOTE: &str = "close-note";
pub const ACTION_TOGGLE_PIN: &str = "toggle-pin";

pub fn setup(app: &App) -> Result<(), Box<dyn std::error::Error>> {
    let handle = app.handle();
    let pkg_name = handle.package_info().name.clone();
    let about_metadata = AboutMetadata {
        name: Some(pkg_name.clone()),
        version: Some(handle.package_info().version.to_string()),
        copyright: handle.config().bundle.copyright.clone(),
        ..Default::default()
    };

    let settings = MenuItemBuilder::with_id("settings", "设置…")
        .accelerator("CmdOrCtrl+,")
        .build(handle)?;

    let new_note = MenuItemBuilder::with_id("new_note", "新建便签")
        .accelerator("CmdOrCtrl+N")
        .build(handle)?;

    let close_note = MenuItemBuilder::with_id("close_note", "关闭并删除")
        .accelerator("CmdOrCtrl+W")
        .build(handle)?;

    let toggle_pin = MenuItemBuilder::with_id("toggle_pin", "置顶")
        .build(handle)?;

    // Format menu
    let fmt_bold = MenuItemBuilder::with_id("fmt_bold", "加粗")
        .accelerator("CmdOrCtrl+B")
        .build(handle)?;
    let fmt_italic = MenuItemBuilder::with_id("fmt_italic", "斜体")
        .accelerator("CmdOrCtrl+I")
        .build(handle)?;
    let fmt_code = MenuItemBuilder::with_id("fmt_code", "代码")
        .accelerator("CmdOrCtrl+`")
        .build(handle)?;
    let fmt_strike = MenuItemBuilder::with_id("fmt_strike", "删除线")
        .accelerator("CmdOrCtrl+Shift+`")
        .build(handle)?;
    let fmt_link = MenuItemBuilder::with_id("fmt_link", "超链接")
        .accelerator("CmdOrCtrl+K")
        .build(handle)?;

    let format_submenu = SubmenuBuilder::new(handle, "格式")
        .item(&fmt_bold)
        .item(&fmt_italic)
        .item(&fmt_code)
        .item(&fmt_strike)
        .separator()
        .item(&fmt_link)
        .build()?;

    // Paragraph menu
    let para_h1 = MenuItemBuilder::with_id("para_h1", "一级标题")
        .accelerator("CmdOrCtrl+1")
        .build(handle)?;
    let para_h2 = MenuItemBuilder::with_id("para_h2", "二级标题")
        .accelerator("CmdOrCtrl+2")
        .build(handle)?;
    let para_h3 = MenuItemBuilder::with_id("para_h3", "三级标题")
        .accelerator("CmdOrCtrl+3")
        .build(handle)?;
    let para_h4 = MenuItemBuilder::with_id("para_h4", "四级标题")
        .accelerator("CmdOrCtrl+4")
        .build(handle)?;
    let para_h5 = MenuItemBuilder::with_id("para_h5", "五级标题")
        .accelerator("CmdOrCtrl+5")
        .build(handle)?;
    let para_h6 = MenuItemBuilder::with_id("para_h6", "六级标题")
        .accelerator("CmdOrCtrl+6")
        .build(handle)?;
    let para_paragraph = MenuItemBuilder::with_id("para_paragraph", "段落")
        .accelerator("CmdOrCtrl+0")
        .build(handle)?;
    let para_promote = MenuItemBuilder::with_id("para_promote", "提升标题级别")
        .accelerator("CmdOrCtrl+=")
        .build(handle)?;
    let para_demote = MenuItemBuilder::with_id("para_demote", "降低标题级别")
        .accelerator("CmdOrCtrl+-")
        .build(handle)?;
    let para_quote = MenuItemBuilder::with_id("para_quote", "引用")
        .accelerator("Alt+CmdOrCtrl+Q")
        .build(handle)?;
    let para_ordered = MenuItemBuilder::with_id("para_ordered", "有序列表")
        .accelerator("Alt+CmdOrCtrl+O")
        .build(handle)?;
    let para_bullet = MenuItemBuilder::with_id("para_bullet", "无序列表")
        .accelerator("Alt+CmdOrCtrl+U")
        .build(handle)?;
    let para_task = MenuItemBuilder::with_id("para_task", "任务列表")
        .accelerator("Alt+CmdOrCtrl+X")
        .build(handle)?;
    let para_codeblock = MenuItemBuilder::with_id("para_codeblock", "代码块")
        .accelerator("Alt+CmdOrCtrl+C")
        .build(handle)?;
    let para_hr = MenuItemBuilder::with_id("para_hr", "水平分割线")
        .accelerator("Alt+CmdOrCtrl+-")
        .build(handle)?;
    let para_insert_above = MenuItemBuilder::with_id("para_insert_above", "在上方插入段落")
        .build(handle)?;
    let para_insert_below = MenuItemBuilder::with_id("para_insert_below", "在下方插入段落")
        .build(handle)?;

    let paragraph_submenu = SubmenuBuilder::new(handle, "段落")
        .item(&para_h1)
        .item(&para_h2)
        .item(&para_h3)
        .item(&para_h4)
        .item(&para_h5)
        .item(&para_h6)
        .item(&para_paragraph)
        .separator()
        .item(&para_promote)
        .item(&para_demote)
        .separator()
        .item(&para_quote)
        .item(&para_ordered)
        .item(&para_bullet)
        .item(&para_task)
        .item(&para_codeblock)
        .item(&para_hr)
        .separator()
        .item(&para_insert_above)
        .item(&para_insert_below)
        .build()?;

    #[cfg(target_os = "macos")]
    let app_submenu = SubmenuBuilder::new(handle, &pkg_name)
        .about(Some(about_metadata))
        .separator()
        .item(&settings)
        .separator()
        .services()
        .separator()
        .hide()
        .hide_others()
        .show_all()
        .separator()
        .quit()
        .build()?;

    #[cfg(target_os = "macos")]
    let file_submenu = SubmenuBuilder::new(handle, "文件")
        .item(&new_note)
        .separator()
        .item(&close_note)
        .build()?;

    #[cfg(not(target_os = "macos"))]
    let file_submenu = SubmenuBuilder::new(handle, "文件")
        .item(&new_note)
        .separator()
        .item(&close_note)
        .separator()
        .item(&settings)
        .separator()
        .quit_with_text("退出")
        .build()?;

    let edit_submenu = SubmenuBuilder::new(handle, "编辑")
        .undo_with_text("撤销")
        .redo_with_text("重做")
        .separator()
        .cut_with_text("剪切")
        .copy_with_text("拷贝")
        .paste_with_text("粘贴")
        .select_all_with_text("全选")
        .build()?;

    #[cfg(target_os = "macos")]
    let view_submenu = SubmenuBuilder::new(handle, "显示")
        .fullscreen_with_text("进入全屏")
        .build()?;

    let window_submenu = SubmenuBuilder::with_id(handle, WINDOW_SUBMENU_ID, "窗口")
        .minimize_with_text("最小化")
        .maximize_with_text("缩放")
        .separator()
        .item(&toggle_pin)
        .separator()
        .bring_all_to_front_with_text("全部置于顶层")
        .build()?;

    #[cfg(target_os = "macos")]
    window_submenu.set_as_windows_menu_for_nsapp()?;

    let help_submenu = SubmenuBuilder::with_id(handle, HELP_SUBMENU_ID, "帮助").build()?;

    #[cfg(target_os = "macos")]
    help_submenu.set_as_help_menu_for_nsapp()?;

    let menu = {
        let mut builder = MenuBuilder::new(handle);
        #[cfg(target_os = "macos")]
        {
            builder = builder.item(&app_submenu);
        }
        builder = builder
            .item(&file_submenu)
            .item(&edit_submenu)
            .item(&format_submenu)
            .item(&paragraph_submenu);
        #[cfg(target_os = "macos")]
        {
            builder = builder.item(&view_submenu);
        }
        builder
            .item(&window_submenu)
            .item(&help_submenu)
            .build()?
    };

    app.set_menu(menu)?;

    Ok(())
}

pub fn handle_menu_event(app: &AppHandle, id: &str) {
    // Menu accelerators steal webview focus on macOS — emit note actions synchronously.
    if id.starts_with("fmt_") || id.starts_with("para_") {
        if let Err(e) = emit_to_focused_window(app, id) {
            eprintln!("menu action {id} failed: {e}");
        }
        return;
    }

    if id == "close_note" {
        if let Err(e) = emit_to_focused_window(app, ACTION_CLOSE_NOTE) {
            eprintln!("menu action {id} failed: {e}");
        }
        return;
    }

    if id == "toggle_pin" {
        if let Err(e) = emit_to_focused_window(app, ACTION_TOGGLE_PIN) {
            eprintln!("menu action {id} failed: {e}");
        }
        return;
    }

    let app = app.clone();
    let id = id.to_string();
    tauri::async_runtime::spawn(async move {
        if let Err(e) = dispatch_menu_action(&app, &id).await {
            eprintln!("menu action {id} failed: {e}");
        }
    });
}

async fn dispatch_menu_action(
    app: &AppHandle,
    id: &str,
) -> Result<(), Box<dyn std::error::Error>> {
    match id {
        "new_note" => create_note_from_tray(app).await?,
        "settings" => open_settings_window(app).await?,
        "quit" => {
            app_state::set_app_exiting(app);
            app.exit(0);
        }
        _ => {}
    }
    Ok(())
}

fn emit_to_focused_window(app: &AppHandle, action: &str) -> Result<(), Box<dyn std::error::Error>> {
    let Some(window) = crate::app_state::resolve_menu_target_window(app) else {
        return Ok(());
    };

    if window.label() == SETTINGS_WINDOW_LABEL {
        if action == ACTION_CLOSE_NOTE {
            window.close()?;
        }
        return Ok(());
    }

    window.emit(MENU_ACTION_EVENT, action)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    const MARKDOWN_MENU_IDS: &[&str] = &[
        "fmt_bold",
        "fmt_italic",
        "fmt_code",
        "fmt_strike",
        "fmt_link",
        "para_h1",
        "para_h2",
        "para_h3",
        "para_h4",
        "para_h5",
        "para_h6",
        "para_paragraph",
        "para_promote",
        "para_demote",
        "para_quote",
        "para_ordered",
        "para_bullet",
        "para_task",
        "para_codeblock",
        "para_hr",
        "para_insert_above",
        "para_insert_below",
    ];

    #[test]
    fn markdown_menu_ids_use_expected_prefixes() {
        for id in MARKDOWN_MENU_IDS {
            assert!(
                id.starts_with("fmt_") || id.starts_with("para_"),
                "unexpected menu id: {id}"
            );
        }
        assert_eq!(MARKDOWN_MENU_IDS.len(), 22);
    }
}
