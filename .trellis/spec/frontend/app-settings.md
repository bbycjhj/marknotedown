# App Settings

> User preferences persistence and UI (T6 — markdown plugins + toggles).

---

## Overview

App-wide settings stored on disk, edited via a **设置** entry point. Markdown-it optional plugins (**task lists**, **typographer**) are **registered only when enabled** in settings.

---

## Settings Schema (MVP)

File: `{app_data_dir}/settings.json`

```json
{
  "markdown": {
    "taskLists": true,
    "typographer": true
  }
}
```

| Key | Type | Default | Effect |
|-----|------|---------|------|
| `markdown.taskLists` | boolean | `true` | Enable `markdown-it-task-lists` |
| `markdown.typographer` | boolean | `true` | Enable `markdown-it-typographer` |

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

Save on toggle (immediate persist) or「保存」button — prefer **immediate save on toggle** for MVP.

### Applying plugin changes

When settings change:

1. Persist via `save_settings`
2. Rebuild or reconfigure markdown-it instance in `src/lib/markdown/index.ts`
3. **`emit` event** `settings-changed` — all open note windows `listen` and refresh preview

Pattern:

```typescript
// lib/markdown/index.ts
export function createMarkdownIt(options: MarkdownSettings): MarkdownIt {
  const md = new MarkdownIt({ html: false, linkify: true, breaks: true })
  if (options.taskLists) md.use(taskLists)
  if (options.typographer) md.use(typographer)
  return md
}
```

Do not use a static singleton if plugins can change — use `ref`/`computed` factory or recreate on settings update.

Composable: **`useAppSettings()`** — load on mount, expose toggles, call save.

---

## Dependencies (pnpm)

```bash
pnpm add markdown-it-task-lists markdown-it-typographer
pnpm add -D @types/markdown-it
```

Register types if needed for plugin imports.

---

## Anti-Patterns

- Hardcode plugins always on — must respect settings
- Store settings only in memory — persist to `settings.json`
- Per-note plugin prefs in MVP — app-global only

---

## Related

- [Markdown Rendering](./markdown-rendering.md)
- [Localization](./localization.md)
- [Storage Guidelines](../backend/storage-guidelines.md)
