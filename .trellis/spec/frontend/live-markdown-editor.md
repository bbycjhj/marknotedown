# Milkdown Editor (Crepe)

> Milkdown Crepe + `@milkdown/vue` replaces the former CodeMirror live-preview stack.

---

## Decision

| Aspect | Choice |
|--------|------|
| Input widget | **Milkdown Crepe** (`@milkdown/crepe` + `@milkdown/vue`) |
| Rendering | ProseMirror WYSIWYG (built into Crepe) |
| Typographer in editor | **Off** — settings toggle kept for future export |
| Source mode Cmd+/ | **Deferred** — removed with CM stack; revisit Dual mode post-MVP |
| Task lists | GFM via Crepe; `taskLists` setting remounts editor |
| Typography settings | Applied via CSS variables in note window; live update without remount |
| List marker alignment | Use tokenized sticky CSS overrides; avoid deep per-node magic-number patches |

---

## Components

| File | Role |
|------|------|
| `MilkdownEditor.vue` | `MilkdownProvider`, settings/menu listeners, external content sync |
| `MilkdownEditorSurface.vue` | `useEditor` + Crepe instance, `getContent()` / `dispatchMenuAction()` |
| `src/lib/milkdown/crepe-config.ts` | Minimal Crepe features (no toolbar / AI / tables) |
| `src/lib/milkdown/crepe-sticky-theme.css` | Sticky color token overrides |
| `src/lib/milkdown/menu-commands.ts` | `menu-action` id → Milkdown preset commands |

**Contract** (unchanged from `LiveMarkdownEditor`):

```typescript
getContent(): string   // crepe.getMarkdown()
@input                  // on markdownUpdated
:content                // prop; remount on external sync via :key
```

---

## Menu bridge

Rust `app_menu.rs` emits `menu-action` to the focused note window. `MilkdownEditor` listens for markdown ids; `NoteSticky` handles `close-note` / `toggle-pin`.

`close_note` / `toggle_pin` menu events are dispatched **synchronously** in Rust (same as `fmt_*`) to avoid macOS menu focus races.

Format/paragraph ids map via `dispatchMilkdownMenuAction` → `@milkdown/kit/preset/commonmark` + `preset/gfm` commands.

---

## Keyboard

| Action | Key | Notes |
|--------|-----|-------|
| Close note | Cmd/Ctrl+W | Capture-phase `keydown` in `NoteSticky` + menu accelerator |
| Bold / italic / … | Same as menu | Handled by Crepe / ProseMirror keymaps |

---

## Anti-Patterns

- Re-introducing a hand-rolled Decoration layer on top of Crepe
- Using `listen()` globally for `menu-action` (breaks multi-window isolation)
- Async Rust dispatch for `close_note` (loses target window on macOS)

---

## Related

- [Markdown Rendering](./markdown-rendering.md)
- [Note Title](./note-title.md)
- [Timing](./timing.md)
