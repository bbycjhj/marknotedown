# App Settings

> User preferences persistence and UI (T6 — markdown plugins + toggles).

---

## Overview

App-wide settings stored on disk, edited via a **设置** entry point.
Current settings cover:

- Markdown behavior toggles (`taskLists`, `typographer`)
- Sticky editor typography (`preset` + advanced size/spacing/font knobs)

---

## Settings Schema

File: `{app_data_dir}/settings.json`

```json
{
  "markdown": {
    "taskLists": true,
    "typographer": true,
    "typography": {
      "preset": "balanced",
      "fontFamily": "\"PingFang SC\", \"Microsoft YaHei\", system-ui, sans-serif",
      "fontSize": 15,
      "lineHeight": 1.6,
      "h1Scale": 1.4,
      "h2Scale": 1.25,
      "h3Scale": 1.1,
      "headingWeight": 600,
      "paragraphSpacing": 0.4,
      "headingSpacing": 0.6,
      "editorPadding": 12
    }
  }
}
```

| Key | Type | Default | Effect |
|-----|------|---------|------|
| `markdown.taskLists` | boolean | `true` | Enable GFM task list behavior in Crepe |
| `markdown.typographer` | boolean | `true` | Reserved for future export/print pipeline |
| `markdown.typography` | object | see JSON above | Controls editor font/size/spacing via CSS variables |

Defaults match user choice (2 + 3) — both on initially; user can disable either.

Future keys append here without breaking parse (ignore unknown fields).

---

## Rust API

Commands in `commands/settings.rs`:

- `get_settings() -> Settings`
- `save_settings(settings: Settings) -> Result<()>`

Load on app start; create `settings.json` with defaults if missing.

---

## Frontend

### Settings UI (MVP)

Entry point: **system tray submenu** —「设置…」opens a small **`SettingsWindow`** (single Tauri window, or dialog-style webview).

Controls (Chinese labels per [Localization](./localization.md)):

| Setting | Label |
|---------|--------|
| `markdown.taskLists` | 任务列表（`- [ ]` 复选框） |
| `markdown.typographer` | 排版增强（智能引号、省略号等） |
| `markdown.typography.preset` | 便签排版预设（紧凑/均衡/宽松） |
| `markdown.typography.*` | 高级排版微调（字号/行高/标题倍率/间距等） |

Save on toggle (immediate persist) or「保存」button — prefer **immediate save on toggle** for MVP.

### Applying settings changes

When settings change:

1. Persist via `save_settings`
2. `save_settings` emits **`settings-changed`** to all open windows
3. Window listeners apply changes:
   - `taskLists`: remount editor surface (existing behavior)
   - `typography`: update CSS variables live (no remount)

Composable: **`useAppSettings()`** — load on mount, expose toggles, call save.

---

## Anti-Patterns

- Hardcode typography constants in multiple files — use settings + shared mapping helper
- Store settings only in memory — persist to `settings.json`
- Per-note plugin prefs in MVP — app-global only

---

## Related

- [Markdown Rendering](./markdown-rendering.md)
- [Localization](./localization.md)
- [Storage Guidelines](../backend/storage-guidelines.md)
