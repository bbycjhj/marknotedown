# Error Handling

> How errors are defined and propagated from Rust to Vue.

---

## Overview

All Tauri commands return `Result<T, E>`. Errors cross the IPC boundary as serialized JSON. The Vue layer maps them to user-visible messages.

---

## Error Types

Define a domain error enum per module:

```rust
#[derive(Debug, serde::Serialize)]
#[serde(tag = "kind", content = "detail")]
pub enum NoteError {
    NotFound { id: String },
    Io { message: String },
    InvalidInput { field: String, message: String },
}
```

Use `serde` tagging so TypeScript can discriminate on `kind`.

---

## Propagation

| Layer | Pattern |
|-------|---------|
| Storage | Return `Result<T, NoteError>` or `Result<T, std::io::Error>` + `?` with `From` |
| Commands | No `.unwrap()` on user-facing paths; map to `NoteError` |
| Frontend wrapper | `try/catch` on `invoke`, narrow by error shape |

### Cross-domain `?` (WindowError → NoteError)

Commands that call window helpers (e.g. `create_note` → `open_note_window`) must convert errors at the command boundary:

```rust
impl From<WindowError> for NoteError {
    fn from(e: WindowError) -> Self {
        match e {
            WindowError::Io { message } | WindowError::Window { message } => {
                NoteError::Io { message }
            }
        }
    }
}
```

Without this, `?` in an async command returning `Result<_, NoteError>` fails to compile.

### Tray / internal helpers using `Box<dyn Error>`

Any error type propagated with `?` into `Result<_, Box<dyn std::error::Error>>` must implement **`Display` + `std::error::Error`**:

```rust
impl std::fmt::Display for WindowError { /* ... */ }
impl std::error::Error for WindowError {}
```

### Tauri trait imports

`AppHandle::get_webview_window` comes from `tauri::Manager`. Import it in every module that resolves windows by label:

```rust
use tauri::Manager;
```

---

## Logging vs User Messages

- **Log** (Rust): full error chain, paths (dev only), I/O details
- **Show** (Vue): short, actionable text — "Note not found", not raw OS error strings

---

## Panics

Forbidden in command handlers. Use `Result`. Reserve `expect` for programmer invariants during startup only.

---

## Frontend Handling

```typescript
try {
  await saveNote(note)
} catch (e) {
  if (isNoteError(e) && e.kind === 'NotFound') {
    // handle
  }
  throw e
}
```

Centralize `isNoteError` in `src/lib/errors.ts`.

---

## Anti-Patterns

- Returning `String` errors only — loses structure
- Silently swallowing errors in composables
- `console.log` instead of user feedback for save failures

---

## Verification

- Unit tests in Rust for error mapping (optional in MVP)
- Manual: trigger not-found and permission errors, confirm UI response
