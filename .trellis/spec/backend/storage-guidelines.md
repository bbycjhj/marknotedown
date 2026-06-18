# Storage Guidelines

> Local note persistence — no database server; files under the app data directory.

---

## Overview

MarkNoteDown stores notes as **flat** files on disk — no folders or tags. Managed entirely from Rust; Vue receives content via Tauri commands only.

---

## Storage Location

Use Tauri's app data directory API:

```rust
app.path().app_data_dir()  // via tauri::Manager
```

**Path helper return type:** `app.path().app_data_dir()` returns `Result<PathBuf, tauri::Error>`, not `std::io::Error`. When storage helpers standardize on `std::io::Error`, map explicitly:

```rust
app.path()
    .app_data_dir()
    .map_err(|e| std::io::Error::other(e.to_string()))
```

## Note File Format (T3 — locked)

| Aspect | Rule |
|--------|------|
| Path | `{app_data_dir}/notes/{uuid}.md` |
| Content | **Pure UTF-8 Markdown** — body only, no YAML frontmatter, no JSON wrapper |
| ID | UUID v4 as filename stem |
| Title | **Not stored on disk** — derived in frontend (P5) |
| Timestamps | **`updatedAt` from file mtime** — not stored in `.md` (T4) |

---

## Note Index (T4 — locked)

| Aspect | Rule |
|--------|------|
| Discovery | **`list_notes` scans `{app_data}/notes/*.md`** |
| ID | Filename stem (UUID) without `.md` extension |
| Metadata | `updatedAt` = filesystem `mtime` (ISO 8601 in JSON) |
| `index.json` | **Not used in MVP** — no cache file to keep in sync |
| Title in list | Not returned from Rust for MVP — frontend derives when content loaded; optional: read first bytes later |

### `list_notes` implementation sketch

```rust
// Read dir → filter *.md → map to NoteMeta { id, updatedAt }
// Skip invalid UUID filenames or log warn
```

Orphan handling: if `window-state.json` references missing `.md`, drop entry on restore.

---

## Directory Layout

```
{app_data_dir}/
├── notes/
│   └── {uuid}.md
├── window-state.json
└── settings.json              # app prefs incl. markdown plugins (T6)
```

`window-state.json` example:

```json
{
  "openNoteIds": ["uuid-1", "uuid-2"],
  "windows": {
    "uuid-1": {
      "x": 100, "y": 200, "width": 320, "height": 400,
      "alwaysOnTop": false
    }
  }
}
```

---

## Write Semantics

- **Atomic writes**: write to temp file in same directory, then rename
- **Create vs update**: `save_note` upserts by id
- **Delete**: remove `{uuid}.md`; update `window-state.json` if present

### `window-state.json` in-memory cache

Rust keeps a process-wide **`WindowStateCache`** (`storage/window_state.rs`):

- First `load` reads disk once; `mark_open`, `mark_closed`, `save_geometry`, `get_window_geometry` mutate memory
- Disk writes are **debounced 500ms** — rapid geometry/color IPC merges into one `atomic_write`
- **`flush`** on `RunEvent::Exit` — cancels pending debounce and writes immediately (pairs with frontend `useWindowGeometry` flush on unmount)

Crash within the debounce window may lose the last geometry tweak; acceptable for MVP desktop use.

---

## Concurrency

Desktop app, single user — no multi-w in MVP. Still avoid partial writes:

- One command = one logical operation
- Recover stale `window-state.json` entries when `.md` is missing

---

## Migrations

No SQL migrations. For format changes:

- Version field in directory suffix (`notes/v1/`) if format ever changes
- Migration command run once on app start (Rust), not from Vue

---

## Anti-Patterns

- SQLite or embedded DB for MVP unless requirements change — YAGNI
- Storing notes in `localStorage` only — notes must survive reinstall expectations via app data dir
- JSON note files or YAML frontmatter in MVP (T3 rejected)
- Maintaining `index.json` cache in MVP (T4 rejected)

---

## Related

- [Tauri Commands](./tauri-commands.md) — IPC surface for CRUD
- [Error Handling](./error-handling.md) — map I/O errors for UI

---

## Verification

- Create note → restart app → note still listed
- Invalid/corrupt file → command returns structured error, app does not panic
