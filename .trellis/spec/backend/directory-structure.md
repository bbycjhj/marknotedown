# Directory Structure

> How Rust / Tauri code is organized in MarkNoteDown.

---

## Overview

The Tauri backend lives in `src-tauri/`. Business logic and I/O stay in Rust; the Vue layer calls commands via `@tauri-apps/api/core`.

---

## Directory Layout

```
src-tauri/
├── src/
│   ├── main.rs           # Binary entry (minimal; delegates to lib)
│   ├── lib.rs            # Tauri Builder, command registration, app setup
│   ├── commands/         # #[tauri::command] handlers, grouped by domain
│   │   ├── mod.rs
│   │   ├── notes.rs      # list, read, write, delete notes
│   │   └── settings.rs   # get_settings / save_settings
│   ├── models/           # Serde structs shared by commands (Note, NoteMeta)
│   └── storage/          # Filesystem helpers (paths, atomic writes)
├── capabilities/         # Tauri 2 capability JSON (permissions)
├── Cargo.toml
└── tauri.conf.json
```

Adjust names after scaffold if `create-tauri-app` differs; keep the **separation**: `commands/` = IPC boundary, `storage/` = file I/O, `models/` = serializable types.

---

## Module Organization

| Module | Responsibility |
|--------|----------------|
| `commands/` | Thin handlers: validate input → call storage/service → return `Result<T, E>` |
| `storage/` | App data dir, note file paths, read/write with error mapping |
| `models/` | `Note`, `NoteSummary`, etc. — `Serialize` + `Deserialize` for IPC |

Do **not** put markdown rendering or Vue-specific logic in Rust.

---

## Naming Conventions

| Item | Convention | Example |
|------|------------|---------|
| Command functions | `snake_case` verb phrases | `list_notes`, `save_note`, `delete_note` |
| Command modules | plural domain noun | `notes.rs` |
| Model structs | `PascalCase` | `Note`, `NoteMeta` |
| Error enum | `{Domain}Error` | `NoteError` |

Register commands in `lib.rs`:

```rust
.invoke_handler(tauri::generate_handler![
    commands::notes::list_notes,
    commands::notes::read_note,
    commands::notes::save_note,
])
```

---

## Adding a New Command Group

1. Create `src/commands/<domain>.rs` + export in `commands/mod.rs`
2. Add models in `src/models/` if new types are needed
3. Register handlers in `lib.rs`
4. Add capability permissions in `capabilities/` if new fs/dialog APIs are used
5. Expose typed wrapper in frontend `src/lib/tauri/` (see frontend spec)

---

## Anti-Patterns

- **Fat commands** — move file logic to `storage/`, not inside `#[tauri::command]`
- **Stringly-typed IPC** — use serde structs on both sides
- **Global mutable statics** — use Tauri `State<T>` or managed app state when needed

---

## Examples

Reference paths (update after scaffold):

- `src-tauri/src/lib.rs` — builder and handler registration
- `src-tauri/src/commands/notes.rs` — note CRUD commands
- `src-tauri/src/storage/notes.rs` — filesystem layout for notes
