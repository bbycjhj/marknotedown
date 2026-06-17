# Backend Development Guidelines (Tauri / Rust)

> Conventions for `src-tauri/` — Tauri commands, filesystem, and native integration.

**Applies to**: `src-tauri/` (Rust). In this project, "backend" is not a network API.

---

## Guidelines Index

| Guide | Description |
|-------|-------------|
| [Directory Structure](./directory-structure.md) | Module layout under `src-tauri/src/` |
| [Window Management](./window-management.md) | Multi-window model, WebviewWindow, tray |
| [Platform Targets](./platform-targets.md) | macOS-first dev priority, cross-platform notes |
| [Tauri Commands](./tauri-commands.md) | IPC command design, invoke patterns |
| [Storage Guidelines](./storage-guidelines.md) | Note persistence, app data paths |
| [Error Handling](./error-handling.md) | `Result` types, errors returned to Vue |
| [Logging Guidelines](./logging-guidelines.md) | `log` crate, what to log |
| [Quality Guidelines](./quality-guidelines.md) | Clippy, tests, review checklist |

---

## Pre-Development Checklist

Before changing Rust code:

- [ ] Read [Project Overview](../guides/project-overview.md) — confirm the change belongs in Rust, not Vue
- [ ] Read [Window Management](./window-management.md) if adding/changing note windows or tray
- [ ] Read [Storage Guidelines](./storage-guidelines.md) if touching note files
- [ ] Check `tauri.conf.json` for permissions/capabilities needed for new APIs
- [ ] Run `cargo check` in `src-tauri/` after edits

---

## Quality Check

- [ ] `cargo check` passes
- [ ] `cargo clippy` passes (when enabled)
- [ ] New commands registered in `lib.rs` and covered by serde types shared with frontend
- [ ] No filesystem paths hardcoded in Vue — paths resolved in Rust only
- [ ] Errors use structured types, not opaque strings

---

**Language**: English.
