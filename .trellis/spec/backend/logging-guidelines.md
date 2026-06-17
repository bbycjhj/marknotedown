# Logging Guidelines

> Structured logging from the Tauri/Rust side.

---

## Overview

Use the `log` crate (Tauri default) for Rust logging. Frontend uses `console` in dev sparingly; prefer Rust logs for persistence operations.

---

## Log Levels

| Level | Use |
|-------|-----|
| `error!` | Command failures, unrecoverable I/O |
| `warn!` | Recoverable issues (corrupt index entry skipped) |
| `info!` | App start, migration complete, note dir initialized |
| `debug!` | Command entry/exit, paths (dev builds) |
| `trace!` | Verbose — avoid in hot paths |

---

## What to Log

**Do log**:

- App data directory resolution (once)
- Save/delete failures with note id (not full content)
- Migration steps

**Do not log**:

- Full note body (privacy)
- Secrets or tokens (N/A for MVP)

---

## Configuration

Follow Tauri / `tauri-plugin-log` setup when added. Dev: stdout; release: file or OS log per platform policy.

---

## Frontend

- Use `console.error` only for unexpected invoke failures in dev
- No remote logging service in MVP

---

## Anti-Patterns

- `println!` in library code — use `log` macros
- Logging inside tight loops (e.g. per keystroke sync)

---

## Verification

Run `pnpm run tauri dev` and confirm log output on save/load operations.
