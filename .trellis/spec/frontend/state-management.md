# State Management

> Where state lives in the Vue frontend (T2 — locked).

---

## Decision

| Aspect | Choice |
|--------|--------|
| MVP state | **Composables only** — no Pinia |
| Scope | **Per window** — each note window owns its composable instances |
| Cross-window | No shared frontend store in MVP; Rust filesystem is source of truth |

---

## Overview

Each floating note window is isolated. State does not need to sync across Vue roots in MVP (no tray note list, no manager UI).

---

## State Categories

| State | Location | Example |
|-------|----------|---------|
| UI-only | Component `ref` | CodeMirror view instance, editor focus |
| Note session | Composable | `useNoteWindow` — load/save snapshot; **CodeMirror is edit source** during typing |
| Window chrome | Composable | `useWindowPin`, `useWindowGeometry` |
| Preview | `LiveMarkdownEditor` + `lib/codemirror/` | CM ViewPlugins — live decorations |
| Persisted | Rust via Tauri | `.md` on disk, `window-state.json` |

---

## Composables per Window

```
useNoteWindow(noteId)     → load content, debounced save, delete
useNoteTitle(readContent) → derived title (300ms debounce from editor)
LiveMarkdownEditor        → CodeMirror 6 + live preview plugins
useWindowPin              → pin toggle + persist
useWindowGeometry         → move/resize debounce → Rust
```

No `stores/` directory in MVP. Do **not** add Pinia at scaffold.

---

## Sync with Disk

- **Source of truth**: Rust filesystem
- **Editor buffer**: CodeMirror doc in `LiveMarkdownEditor`; Vue `content` ref is a **load/save snapshot** only
- **On window close**: flush pending save in composable `onBeforeUnmount`

---

## Derived State

Use `computed` inside composables:

- Live preview decorations from CodeMirror ViewPlugins (sync)
- Title from `deriveTitle(readContent())` — editor buffer during typing
- `isSaving`, `isDirty` flags

---

## Anti-Patterns

- Pinia for MVP (T2 rejected)
- `localStorage` for note content
- Global singleton refs shared across windows without Tauri events
- `useNotes` list composable in window UI (no list view in MVP — command exists in Rust for future use only)

---

## Post-MVP

Add Pinia when building **note manager** or tray list — e.g. `useNotesStore` for all note metadata across windows.

---

## Related

- [Composables Guidelines](./composables-guidelines.md)
- [Window Management](../backend/window-management.md)
