# Live Markdown Editor

> CodeMirror 6 with conservative single-plugin live preview (方案 A).

---

## Decision

| Aspect | Choice |
|--------|------|
| Input widget | **CodeMirror 6** (`EditorView`) |
| Live preview | **One** `markdownLivePreview()` ViewPlugin |
| Typographer in editor | **Off** — settings toggle kept for future export |
| Task checkboxes | **Deferred** — `task-widgets.ts` not registered |

---

## Component

**`LiveMarkdownEditor.vue`** — props `content`, emit `@input`.

`EditorView` mounts on `onMounted`; `Compartment` reconfigures on `settings-changed` (GFM / taskLists parser only).

---

## Live Preview Rules

| Line state | Behavior |
|------------|----------|
| **Active** (cursor on line) | Raw Markdown — no hide/replace |
| **Inactive** | Hide inline marks; ATX heading styles; list marker → `•` / `1.` widget |

Guards:

- **ATX headings only** — `SetextHeading*` ignored (avoids `text\n-` false positives)
- **Closed inline** — bold/italic/strike only when open+close marks present
- **Lists** — `ListMark` + space replaced by widget, not bare hide

---

## Extensions (`extensions.ts`)

```typescript
history(), markdown({ extensions: taskLists ? [GFM] : [] }),
stickyEditorTheme, markdownLivePreview(), placeholder(...), keymap(...)
```

No `syntaxHighlighting`, no `typographer-preview`, no `task-widgets`.

---

## Anti-Patterns

- Multiple decoration ViewPlugins stacking replaces
- `Decoration.replace` on whole `Text` nodes (typographer) — causes double cursor
- Styling `SetextHeading` from incomplete parse

---

## Related

- [Markdown Rendering](./markdown-rendering.md)
- [Timing](./timing.md)
