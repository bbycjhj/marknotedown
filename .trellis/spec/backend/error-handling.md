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
