# Timing & Debounce

> Debounce intervals for preview, save, and window state (T9 — locked).

---

## Decisions

| Action | Debounce | Composable / location |
|--------|----------|------------------------|
| **Preview render** | **synchronous** (CM ViewPlugins) | `LiveMarkdownEditor` / `src/lib/codemirror/` |
| **Auto-save note** | **400ms** | `useNoteWindow` → `save_note` |
| **Window geometry** | **300ms** | `useWindowGeometry` → `save_window_state` |
| **Window title update** | **300ms** | `useNoteTitle` + `NoteSticky` → `setTitle` |
| **Window state disk write** | **500ms** | Rust `WindowStateCache` — merges geometry/open-state IPC |
| **Pin state persist** | **immediate** on toggle (single bool; cheap) |

Preview and save use **separate timers** — fast preview does not trigger extra disk writes.

---

## Implementation

```typescript
import { useDebounceFn } from '@vueuse/core' // if @vueuse/core added at scaffold
// or a minimal local debounce helper — avoid duplicate implementations
```

Prefer **one debounce helper** in `src/lib/debounce.ts` if not using VueUse.

### Save flush on close

On window `beforeunload` / composable `onBeforeUnmount`:

- **Cancel** pending save debounce
- **Flush** immediately if content dirty

Ensures close window does not lose last 400ms of edits.

---

## Anti-Patterns

- Single debounce for both preview and save
- Save on every `input` event
- No flush on window close

---

## Related

- [Composables Guidelines](./composables-guidelines.md)
- [Live Markdown Editor](./live-markdown-editor.md)
