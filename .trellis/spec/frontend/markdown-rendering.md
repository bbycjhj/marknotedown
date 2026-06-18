# Markdown Rendering

> CodeMirror 6 conservative live preview; markdown-it retained for helpers only.

---

## Overview

Notes are **plain Markdown** on disk. Editor preview uses **CodeMirror decorations** — not `markdown-it.render()` + `v-html`.

**Editor UX (P6)**: Single-pane live preview, no split columns.

**Plugins (T6)**: `taskLists` toggles GFM parser in CM. `typographer` toggle **does not** affect editor display (方案 A).

---

## Preview Pipeline

```
EditorView
  → syntaxTree (Lezer markdown)
  → markdownLivePreview() decorations (sync, no debounce)
```

### Settings

| Setting | Editor effect |
|---------|---------------|
| `taskLists: true` | GFM extensions; inactive task lines show clickable checkbox |
| `taskLists: false` | CommonMark lists only |
| `typographer` | No editor preview (reserved) |

`settings-changed` → `Compartment.reconfigure(buildMarkdownExtensions(...))`.

---

## markdown-it

`src/lib/markdown/index.ts` — factory kept for future export/print. **Not** used in live editor path.

---

## HTML Safety (T8)

No `v-html` in editor. List markers use `WidgetType` with `textContent` only.

---

## Verification

- `- item` on inactive line → `• item`
- `- [ ] todo` / `- [x] done` on inactive line → checkbox + text; click toggles `[ ]` ↔ `[x]`
- `text` + Enter + `-` on active line → not bold/heading
- `**bold**` off active line → bold without visible `**`
- `**open` → no bold until closed
- No double cursor while typing

---

## Related

- [Live Markdown Editor](./live-markdown-editor.md)
- [App Settings](./app-settings.md)
