# Tauri Commands

> IPC between Vue and Rust — design and implementation rules.

---

## Overview

The frontend calls Rust via `invoke` from `@tauri-apps/api/core`. Each command is a function annotated with `#[tauri::command]` and registered in `lib.rs`.

---

## Command Design

### Shape

```rust
#[tauri::command]
pub async fn save_note(
    app: tauri::AppHandle,
    note: Note,
) -> Result<NoteMeta, NoteError> {
    storage::notes::save(&app, &note).await
}
```

Rules:

- Return `Result<T, E>` where `E: Serialize` so the frontend gets structured errors
- Prefer async commands when doing I/O
- Pass `AppHandle` or `State<>` when you need paths or shared services — not raw path strings from the frontend for writes

### Naming (JS ↔ Rust)

Tauri converts snake_case Rust names to camelCase in JavaScript by default. Pick one style per command and document it:

| Rust | JS invoke |
|------|-----------|
| `list_notes` | `invoke('list_notes')` or configure rename in frontend wrapper |

**Prefer a typed frontend wrapper** in `src/lib/tauri/notes.ts` so components never spell command names as raw strings.

---

## Frontend Wrapper Pattern

```typescript
// src/lib/tauri/notes.ts
import { invoke } from '@tauri-apps/api/core'
import type { Note, NoteMeta } from '@/types/note'

export function listNotes(): Promise<NoteMeta[]> {
  return invoke('list_notes')
}

export function saveNote(note: Note): Promise<NoteMeta> {
  return invoke('save_note', { note })
}
```

Components import wrappers, not `invoke` directly.

---

## Serialization Contract

- Types in `src-tauri/src/models/` mirror TypeScript types in `src/types/`
- Field names: **camelCase in TS**, serde `#[serde(rename_all = "camelCase")]` on Rust structs
- Dates: ISO 8601 strings (`String`), not Rust `SystemTime` over IPC without conversion

When changing a model, update **both** Rust and TS in the same task.

---

## Permissions (Tauri 2)

Filesystem access requires explicit capabilities. Before adding commands that read/write:

1. Edit `src-tauri/capabilities/default.json` (or project-specific capability file)
2. Grant scoped paths (app data dir), not blanket `$HOME/**`

Never disable security checks globally to "make it work".

---

## Error Mapping

Map storage/OS errors to domain errors before returning:

```rust
impl From<std::io::Error> for NoteError {
    fn from(e: std::io::Error) -> Self {
        NoteError::Io { message: e.to_string() }
    }
}
```

Frontend should handle known error codes (e.g. `NOT_FOUND`) for user messages.

---

## Window / Pin Commands

Window chrome uses both frontend window API and optional Rust persistence:

| Action | Where | API |
|--------|-------|-----|
| Toggle pin | Frontend | `getCurrentWindow().setAlwaysOnTop(bool)` |
| Persist pin + geometry | Rust command | `save_window_state(note_id, { x, y, width, height, alwaysOnTop })` |
| Restore on open | Rust | Read `window-state.json` when building `WebviewWindow` |

Frontend wrapper example:

```typescript
// src/lib/tauri/window-state.ts
export function saveWindowState(state: WindowState): Promise<void> {
  return invoke('save_window_state', { noteId: state.noteId, state })
}
```

Pin toggle flow: update window → call `saveWindowState` (debounced with geometry saves).

---

## Anti-Patterns

- Exposing full filesystem paths to Vue for write operations
- Large payloads over IPC (e.g. entire note history in one call) — paginate or stream
- Panicking in commands — always return `Result`

---

## Verification

```bash
cd src-tauri && cargo check
# Manual: call wrapper from Vue devtools or a smoke component
```
