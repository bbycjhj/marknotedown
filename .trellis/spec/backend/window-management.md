# Window Management

> Multi-window sticky notes — one Tauri window per note.

---

## Overview

MarkNoteDown uses **multiple floating windows**: each note is an independent, draggable desktop window. This is the primary UX model (not a sidebar + single editor).

---

## Window Model

| Window type | Role | MVP |
|-------------|------|-----|
| **Note window** | Edit + preview one note | Required |
| **Settings window** | Markdown plugin toggles | Required — opened from tray「设置…」 |
| **Launcher / tray** | Create note, settings, quit | Required |

There is **no** single-window sidebar layout in MVP.

---

## Window Chrome (P3 — locked)

| Aspect | Decision |
|--------|----------|
| Decorations | **Frameless** — no native OS title bar |
| Drag | **Custom drag region** in a top bar (`data-tauri-drag-region`) |
| Always-on-top | **Off by default**; user toggles per window via **Pin button** in the drag bar |
| Pin persistence | Save `alwaysOnTop` per note id in `window-state.json`; restore on launch |

### Custom title bar layout

```
┌────────────────────────────────────── [📌] [×] ┐  ← drag region (except buttons)
│  (optional title snippet)                      │
├────────────────────────────────────────────────┤
│  editor / preview                              │
└────────────────────────────────────────────────┘
```

- **Pin button**: toggles `alwaysOnTop` for current window; visual active state when pinned
- **Close button**: closes window (does not delete note); `-webkit-app-region: no-drag` / not in drag region
- Pin and close must sit **outside** the drag region so they remain clickable

### Tauri APIs

**Frontend (preferred for pin toggle)**:

```typescript
import { getCurrentWindow } from '@tauri-apps/api/window'

await getCurrentWindow().setAlwaysOnTop(pinned)
```

**Rust command** (optional wrapper `set_note_always_on_top(note_id, pinned)` if centralizing in backend):

- Resolve window by label (= note id), call `set_always_on_top`
- Persist to `window-state.json`

On `open_note_window`, apply saved `alwaysOnTop` after window creation.

### Window creation

```rust
WebviewWindowBuilder::new(...)
    .decorations(false)
    .always_on_top(false)  // default; apply saved pref after load
    .build()
```

Platform notes:

- **macOS first** (P7): validate frameless drag, pin, tray on macOS before other OS — see [Platform Targets](./platform-targets.md)
- macOS: consider `title_bar_style` / traffic lights placement in a later polish pass; MVP uses fully custom chrome

---

## Tauri Implementation (Tauri 2)

- Create note windows with `WebviewWindow` / `WebviewWindowBuilder`
- **Window label** = note id (UUID) — unique, used for routing and persistence
- Same Vue entry (`index.html`) for all note windows; read `noteId` from:
  - window label via `@tauri-apps/api/window` `getCurrentWindow().label`, or
  - query param injected at window creation
- Rust commands:
  - `open_note_window(note_id, geometry?)` — create or focus existing
  - `close_note_window(note_id)` — close webview (after save flush)
  - `list_open_note_windows()` — optional, for sync
  - `save_window_geometry(note_id, geometry)` — persist on move/resize / pin toggle / color change
  - `get_window_geometry(note_id)` → `Option<WindowGeometry>` — read saved geometry including `color`

Register window event listeners in Rust or frontend for `Moved`, `Resized` → debounced geometry save.

---

## App Lifecycle

### Startup

1. Read persisted note list + last-known window geometries from storage
2. Re-open windows for notes that were open at last quit (stored in `window-state.json`)
3. If no notes exist, optionally open one blank note OR show tray-only until user creates

### Create note

1. Rust: create note file + metadata
2. Rust: spawn new `WebviewWindow` at default size/position (offset from cursor or cascade)
3. Frontend in new window: load note via `read_note`

### Close note window

1. Flush pending save
2. If note content is **non-empty** (after trim): confirm with user
3. On confirm (or empty note): **`delete_note`** — remove `{uuid}.md` and window-state entry, destroy window
4. On cancel: window stays open, file unchanged

**App quit** (tray「退出」): set `app_exiting` flag → windows close with flush only — **do not** confirm or delete files; restore on next launch.

**Cmd+W / Ctrl+W**: when the CodeMirror editor has focus, macOS may not emit `onCloseRequested`; capture `Mod-w` in `NoteSticky` (capture-phase `keydown`) and route to the same close flow as ×.

### Quit app

- Persist which note windows were open + geometries
- Close all windows cleanly

---

## Note Organization (P4 — locked)

| Aspect | Decision |
|--------|----------|
| Structure | **Flat** — all notes are peers; no folders, tags, or categories |
| Discovery | Only **currently open windows**; closing a window **deletes** the note file |
| Tray menu (MVP) | **新建便签** + **设置…** + **退出** — no list of all/closed notes |
| Delete | Same as close — user closes window (× or Cmd+W); non-empty notes require confirm |

### Implications

- `list_notes` Rust command still useful for **future** manager and for dev/debug; MVP UI may not expose full list
- MVP user flow: create → edit in window → close window → note file **deleted** (empty notes close silently)
- Post-MVP task: tray submenu or manager window if notes should persist after close

---

## Launcher / Tray

MVP needs a way to create notes without an existing window:

- **System tray**: **中文** —「**新建便签**」「**设置…**」「**退出**」([Localization](../frontend/localization.md))
- **No** tray submenu listing existing/closed notes (P4)
- Tray icon stays alive while app runs; closing last note window does **not** quit app

---

## Frontend Per-Window Scope

Each note window is self-contained:

- One `NoteSticky.vue` (or similar) root — compact editor + preview
- Composables scoped to **this window's note id** only
- No shared Pinia required across windows for MVP — each window loads its own note

Cross-window updates (rare in MVP): optional `listen` to Tauri events if delete-from-tray is added later.

---

## Z-order & Pin

- Default: normal window stacking (not always on top)
- User clicks **Pin** → `setAlwaysOnTop(true)`; click again → `false`
- Pin state persisted per note and restored when window reopens
- Native OS handles focus when clicking an unpinned sticky

---

## Anti-Patterns

- Single main window with sidebar listing all notes (wrong model for this project)
- Storing note content in window-localStorage only
- Hard-coded single window in `tauri.conf.json` without dynamic `WebviewWindow` creation

---

## Related

- [Storage Guidelines](./storage-guidelines.md) — window geometry + open-state persistence
- [Tauri Commands](./tauri-commands.md)
- [Project Overview](../guides/project-overview.md)
