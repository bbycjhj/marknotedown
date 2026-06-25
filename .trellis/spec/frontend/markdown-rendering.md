# Markdown Rendering

> Milkdown Crepe WYSIWYG editor; plain Markdown on disk.

---

## Overview

Notes are **plain Markdown** on disk. The note window renders and edits via **Milkdown Crepe** (ProseMirror) — not CodeMirror decorations or `markdown-it.render()` + `v-html`.

**Editor UX (P6)**: Single-pane WYSIWYG, no split columns.

**Plugins (T6)**: `taskLists` toggles GFM task-list behavior in Crepe. `typographer` toggle **does not** affect editor display (reserved for future export).

---

## Pipeline

```
MilkdownEditorSurface (Crepe)
  → ProseMirror document model
  → getMarkdown() for save / deriveTitle()
```

### Settings

| Setting | Editor effect |
|---------|---------------|
| `taskLists: true` | GFM task lists; menu `para_task` wraps as checkbox list |
| `taskLists: false` | `para_task` degrades to bullet list |
| `typographer` | No editor effect (reserved) |
| `typography.*` | Live updates editor font/size/spacing via CSS variables |

`settings-changed` behavior:

- `taskLists` → remount `MilkdownEditorSurface` (`:key` increment)
- `typography.*` → update note-level CSS variables (no remount)

---

## Title derivation

`deriveTitle(getMarkdown())` strips inline Markdown / HTML artifacts (e.g. `**bold**`, `<br />`) before showing the window title. See [Note Title](./note-title.md).

---

## Export / print (future)

No `markdown-it` in MVP bundle. Re-add when export/print needs server-style HTML rendering.

---

## HTML Safety (T8)

No `v-html` in editor. ProseMirror renders structured DOM; disk format remains Markdown text.

---

## Theme

Crepe `frame` theme CSS is overridden by `src/lib/milkdown/crepe-sticky-theme.css` to map `--crepe-color-*` tokens to `--sticky-bg`, `--sticky-chrome-bg`, `--sticky-text`, `--sticky-pin-active` from [sticky-colors](../../src/constants/sticky-colors.ts).

---

## Verification

- Bold / italic / lists / blockquote / code block via menu and shortcuts
- Task list checkbox toggles when `taskLists` enabled
- Save/reopen preserves `.md` body
- Editor background matches sticky color (not Crepe default white)
- Empty note (`<br />` only) → untitled title, close without confirm

---

## Related

- [Live Markdown Editor](./live-markdown-editor.md) — component & menu bridge
- [App Settings](./app-settings.md)
