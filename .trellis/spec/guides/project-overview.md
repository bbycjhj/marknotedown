# MarkNoteDown — Project Overview

> Desktop sticky notes app: write in Markdown, preview rendered output.

---

## Product

**MarkNoteDown** is a lightweight desktop sticky-notes application. Users create, edit, and organize notes as Markdown; the UI renders previews via **markdown-it**.

Each note lives in its **own floating window** on the desktop (draggable, resizable) — similar to classic sticky notes, not a single-window note app with a sidebar.

| Aspect | Choice |
|--------|--------|
| Platform | Desktop (macOS, Windows, Linux) |
| Shell | [Tauri 2](https://v2.tauri.app/) |
| UI | Vue 3 + TypeScript + Vite |
| Markdown | markdown-it |
| Persistence | Local files via Tauri Rust APIs (no remote server) |
| **UX model** | **Multi-window — one sticky per note** |

---

## Repository Layout (planned)

Standard Tauri + Vue layout from `create-tauri-app`:

```
MarkNoteDown/
├── src/                      # Vue frontend (Trellis layer: frontend)
│   ├── assets/
│   ├── components/
│   │   └── sticky/           # NoteSticky — per-window UI
│   ├── composables/          # useNoteWindow, useMarkdownPreview
│   ├── lib/                  # markdown-it, tauri wrappers
│   ├── App.vue               # Routes by window context (note id)
│   └── main.ts
├── src-tauri/                # Rust / Tauri backend (Trellis layer: backend)
│   ├── src/
│   │   ├── commands/         # notes + windows
│   │   └── tray.rs           # Tray menu (create / settings / quit)
│   ├── Cargo.toml
│   └── tauri.conf.json
├── package.json
└── vite.config.ts
```

See [Window Management](../backend/window-management.md) for multi-window behavior.

---

## Layer Boundaries

```
Note window (Vue)  ←→  invoke  ←→  Rust commands  ←→  filesystem + WebviewWindow API
Tray (Rust/Vue)    ←→  create note / open window
```

| Layer | Owns | Must NOT own |
|-------|------|--------------|
| **Frontend** | Per-window editor/preview, geometry event debounce | Direct filesystem access |
| **Backend (Rust)** | WebviewWindow lifecycle, tray, file I/O, geometry persistence | Markdown rendering |

---

## Trellis Spec Map

| Trellis layer | Code location | Index |
|---------------|---------------|-------|
| `frontend` | `src/` | `.trellis/spec/frontend/index.md` |
| `backend` | `src-tauri/` | `.trellis/spec/backend/index.md` |
| Cross-cutting | — | `.trellis/spec/guides/` |

---

## Verification Commands (after scaffold)

```bash
pnpm run tauri dev
cd src-tauri && cargo check
pnpm run build
```

---

## MVP Scope (initial task)

1. Scaffold Tauri 2 + Vue 3 + TypeScript
2. **Multi-window**: each note = floating `WebviewWindow`
3. System tray:「新建便签」「设置…」「退出」; settings window for markdown plugin toggles (T6)
4. Markdown edit + **single-pane live preview** inside each sticky window (P6)
5. Persist note content + window geometry + pin state; restore open windows on launch
6. Delete note via **window UI** (confirm dialog); not via tray list (P4)

Non-goals for MVP: cloud sync, folders/tags, **reopening closed notes via tray/manager**, mobile.

---

## Decisions log

| Date | Decision |
|------|----------|
| 2026-06-17 | **P1** Multi floating sticky windows (not single-window sidebar app) |
| 2026-06-17 | **P3** Frameless + custom drag bar; default not on top; **Pin button** toggles `alwaysOnTop` per window |
| 2026-06-17 | **P2** UI language: **简体中文**; MVP hardcoded strings, no i18n framework |
| 2026-06-17 | **P4** Note organization: **flat only**; no folders/tags; no tray note list in MVP |
| 2026-06-17 | **P5** Title: first `# H1`, fallback first line (≤20 chars), else `未命名便签` |
| 2026-06-17 | **P6** Classic yellow sticky + **single-pane live preview** (Typora-inspired overlay; no split columns) |
| 2026-06-17 | **P7** Dev/test priority: **macOS first**; Win/Linux best-effort for MVP |
| 2026-06-17 | **T1** CSS: **scoped CSS** + `sticky-theme.css`; no Tailwind |
| 2026-06-17 | **T2** State: **composables only** per window; no Pinia |
| 2026-06-17 | **T3** Notes on disk: **pure `{uuid}.md`** Markdown body; title not stored |
| 2026-06-17 | **T4** Index: **scan `notes/*.md`**; mtime as `updatedAt`; no `index.json` |
| 2026-06-17 | **T5** Package manager: **pnpm** |
| 2026-06-17 | **T6** Plugins: **task-lists + typographer**; toggles in Settings window |
| 2026-06-17 | **T7** Editor: **native textarea** mirror overlay; no CodeMirror in MVP |
| 2026-06-17 | **T8** Security: **`html: false` only**; no DOMPurify in MVP |
| 2026-06-17 | **T9** Debounce: preview **80ms**, auto-save **400ms** |

---

**Language**: Spec docs in English. **User-facing UI: 简体中文 (P2).**
