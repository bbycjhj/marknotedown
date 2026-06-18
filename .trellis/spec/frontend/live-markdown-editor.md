# Live Markdown Editor

> CodeMirror 6 with conservative single-plugin live preview (方案 A).

---

## Decision

| Aspect | Choice |
|--------|------|
| Input widget | **CodeMirror 6** (`EditorView`) |
| Live preview | **One** `markdownLivePreview()` ViewPlugin |
| Typographer in editor | **Off** — settings toggle kept for future export |
| Task checkboxes | In `live-preview.ts` — `TaskMarker` → checkbox widget on inactive lines |

---

## Component

**`LiveMarkdownEditor.vue`** — props `content`, emit `@input`.

`EditorView` mounts on `onMounted`; `Compartment` reconfigures on `settings-changed` (GFM / taskLists parser only).

---

## Live Preview Rules

| Line state | Behavior |
|------------|----------|
| **Active** (cursor on line) | Raw Markdown — no hide/replace |
| **Inactive** | Hide inline marks; ATX heading styles; list marker → `•` / `1.` widget; task item → checkbox |

Guards:

- **ATX headings only** — `SetextHeading*` ignored (avoids `text\n-` false positives)
- **Closed inline** — bold/italic/strike only when open+close marks present
- **Lists** — `ListMark` + space replaced by widget, not bare hide
- **Task lists** — `ListMark` + `Task`/`TaskMarker` replaced by checkbox widget (GFM / `taskLists` on). `TaskMarker` is a child of `Task`, not `ListItem`.

---

## Extensions (`extensions.ts`)

```typescript
history(), markdown({ extensions: taskLists ? [GFM] : [] }),
stickyEditorTheme, markdownLivePreview(), placeholder(...), keymap(...)
```

No `syntaxHighlighting`, no `typographer-preview`.

---

## Menu Commands & Keymap

Format and paragraph commands live in `markdown-commands.ts`. The Rust app menu (`app_menu.rs`) emits `menu-action` ids (`fmt_*`, `para_*`); `LiveMarkdownEditor.vue` calls `runMarkdownCommand(view, id)` which enters edit mode and dispatches the matching CodeMirror `Command`.

Keymap registered at `Prec.high` in `extensions.ts` (Tab indent stays at `Prec.highest`):

| Action | Key | Menu id |
|--------|-----|---------|
| Bold | Mod-b | `fmt_bold` |
| Italic | Mod-i | `fmt_italic` |
| Inline code | Mod-\` | `fmt_code` |
| Strikethrough | Mod-Shift-\` | `fmt_strike` |
| Link | Mod-k | `fmt_link` |
| Heading 1–6 | Mod-1 … Mod-6 | `para_h1` … `para_h6` |
| Paragraph | Mod-0 | `para_paragraph` |
| Promote heading | Mod-= | `para_promote` |
| Demote heading | Mod-- | `para_demote` |
| Blockquote | Alt-Mod-q | `para_quote` |
| Ordered list | Alt-Mod-o | `para_ordered` |
| Bullet list | Alt-Mod-u | `para_bullet` |
| Task list | Alt-Mod-x | `para_task` |
| Code block | Alt-Mod-c | `para_codeblock` |
| Horizontal rule | Alt-Mod-- | `para_hr` |

`para_task` degrades to bullet list when `markdownTaskListsFacet` is false.

---

## Anti-Patterns

- Multiple decoration ViewPlugins stacking replaces
- `Decoration.replace` on whole `Text` nodes (typographer) — causes double cursor
- Styling `SetextHeading` from incomplete parse

---

## Related

- [Markdown Rendering](./markdown-rendering.md)
- [Timing](./timing.md)
