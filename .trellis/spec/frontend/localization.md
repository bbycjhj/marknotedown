# Localization

> User-facing copy for MarkNoteDown — Chinese UI (MVP).

---

## Decision (P2 — locked)

| Aspect | Choice |
|--------|--------|
| MVP UI language | **简体中文** |
| i18n framework | **None for MVP** — hardcoded Chinese strings |
| Spec / code comments | English (Trellis spec convention) |
| Note content | User's language (Markdown body is user-authored) |

Post-MVP: migrate to `vue-i18n` if English or bilingual is needed.

---

## Copy Inventory (MVP)

Use these strings consistently. Place shared strings in `src/constants/ui-zh.ts` (or similar single file).

### System tray

| Key | Text |
|-----|------|
| `tray.newNote` | 新建便签 |
| `tray.settings` | 设置… |
| `tray.quit` | 退出 |
| `tray.showAll` | *(reserved — post-MVP note manager)* |

### Window chrome (`StickyTitleBar`)

| Key | Text |
|-----|------|
| `window.pin` | 置顶 |
| `window.unpin` | 取消置顶 |
| `window.close` | 关闭 |
| `window.close.aria` | 关闭便签窗口 |
| `window.pin.aria` | 置顶便签 |
| `window.unpin.aria` | 取消置顶 |
| `window.untitled` | 未命名便签 |

### Editor / preview

| Key | Text |
|-----|------|
| `editor.placeholder` | 输入 Markdown… |
| `editor.aria` | 便签内容 |

### Actions & dialogs

| Key | Text |
|-----|------|
| `note.delete` | 删除便签 |
| `note.delete.confirm` | 确定删除这条便签吗？此操作无法撤销。 |
| `note.delete.confirm.ok` | 删除 |
| `note.delete.confirm.cancel` | 取消 |

### Errors

| Key | Text |
|-----|------|
| `error.loadNote` | 无法加载便签 |
| `error.saveNote` | 保存失败，请重试 |
| `error.createNote` | 无法创建便签 |
| `error.generic` | 出现错误，请重试 |

### Empty / first run

| Key | Text |
|-----|------|
| `empty.trayHint` | 点击托盘图标新建便签 |

### Settings window

| Key | Text |
|-----|------|
| `settings.title` | 设置 |
| `settings.markdown.taskLists` | 任务列表（`- [ ]` 复选框） |
| `settings.markdown.typographer` | 排版增强（智能引号、省略号等） |
| `settings.saved` | 已保存 |

---

## Implementation Rules

- **One constants file** for MVP strings — no scattered literals in components
- Window title: `{title}` or `未命名便签` — not English "Untitled"
- `document.title` / Tauri window title follows derived note title (P5)
- Do not localize markdown-it output — it renders user content as-is
- Error messages from Rust: return `kind` codes; **map to Chinese in frontend** (see error-handling spec)

---

## Future i18n (out of MVP scope)

If adding English later:

1. Add `vue-i18n`
2. Move `ui-zh.ts` → `locales/zh-CN.json`, add `en-US.json`
3. Tray menu strings in Rust may need `tauri-plugin-i18n` or duplicate locale files — plan when needed

---

## Related

- [Component Guidelines](../frontend/component-guidelines.md) — aria-labels
- [Error Handling](../backend/error-handling.md) — error code → message mapping
