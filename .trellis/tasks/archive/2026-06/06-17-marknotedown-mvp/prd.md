# MarkNoteDown MVP — Scaffold & Sticky Notes

## Goal

Bootstrap Tauri 2 + Vue 3 + TypeScript + markdown-it and deliver **multi-window desktop sticky notes**: each note is a floating window with Markdown editing, live preview, and local persistence.

## Stack

| Layer | Technology |
|-------|------------|
| Shell | Tauri 2 (multi `WebviewWindow` + system tray) |
| UI | Vue 3, TypeScript, Vite |
| Markdown | markdown-it |
| Persistence | Rust → app data dir |

Architecture: `.trellis/spec/guides/project-overview.md`, `.trellis/spec/backend/window-management.md`

---

## Requirements

### 1. Project scaffold

- [ ] Initialize Tauri 2 + Vue 3 + TypeScript template
- [ ] Install `markdown-it`, `markdown-it-task-lists`, `markdown-it-typographer` + types
- [ ] Settings window + `settings.json`; tray「设置…」
- [ ] Plugin toggles refresh preview in all open note windows; tray plugin if not bundled
- [ ] Verify `pnpm run tauri dev` — tray + at least one note window
- [ ] Align layout with spec directory-structure docs

### 2. Multi-window (Rust)

- [ ] `WebviewWindow` per note; label = note UUID
- [ ] Commands: `open_note_window`, `create_note` (file + window), `save_window_geometry`
- [ ] On app quit: persist open window ids + geometry; on launch: restore
- [ ] System tray:「新建便签」「设置…」「退出」
- [ ] Closing a window does not delete the note or quit the app (tray stays)

### 3. Note storage (Rust)

- [ ] Commands: `list_notes`, `read_note`, `save_note`, `delete_note`
- [ ] Store notes as pure `{uuid}.md` (UTF-8 Markdown, no frontmatter)
- [ ] Serde camelCase for frontend; scoped filesystem capabilities

### 4. Per-window UI (Vue)

- [ ] Each window loads one note by id (from window label)
- [ ] Compact sticky layout: **`LiveMarkdownEditor`** — single-pane live preview (Typora-style overlay, **no split columns**)
- [ ] Auto-save debounced **400ms** via `lib/tauri/` wrappers (T9)
- [ ] Window title from derived title (`# H1` → first line → `未命名便签`); live update in title bar
- [ ] Delete note action in window (with confirm)

### 5. Markdown — single-pane live preview

- [ ] `createMarkdownIt(settings)` factory — core + optional plugins per T6
- [ ] `LiveMarkdownEditor.vue`: mirror overlay
- [ ] Debounced render ~80ms; sync scroll
- [ ] Yellow theme per visual-theme spec
- [ ] **No** split panes

### 6. UX baseline

- [ ] Empty first-run: tray visible; creating first note opens a window
- [ ] All UI strings from `src/constants/ui-zh.ts` per localization spec
- [ ] Frameless window + `StickyTitleBar`: drag region, **pin toggle**, close
- [ ] Pin: `setAlwaysOnTop`; persist `alwaysOnTop` in window-state; restore on launch
- [ ] Windows draggable/resizable (native resize edges on frameless window)

---

## Out of scope (later tasks)

- Cloud sync, search, English UI / vue-i18n
- Folders, tags, note categories
- **Note manager / tray list** — reopening closed notes without an open window (post-MVP)
- Full Typora inline syntax hiding — post-MVP
- CodeMirror / rich editor — post-MVP (T7: textarea for MVP)
- Automated test suite (manual smoke OK for MVP)

---

## Acceptance criteria

- [ ] `pnpm run tauri dev` — tray + multiple note windows work
- [ ] Create 2+ stickies, position them, quit, reopen — notes and positions restore
- [ ] Markdown preview works in each window
- [ ] `cargo check` and `pnpm run build` pass

---

## Decisions (locked)

| ID | Topic | Decision |
|----|-------|----------|
| — | Platform | Desktop: macOS, Windows, Linux |
| — | Shell | Tauri 2 |
| — | UI framework | Vue 3 + TypeScript + Vite |
| — | Markdown | markdown-it, `html: false` |
| — | Persistence | Local Rust → app data dir |
| **P1** | **Core UX** | **Multi floating sticky windows — one window per note; tray for create/settings/quit** |
| **P3** | **Window chrome** | **Frameless + custom drag bar; not on top by default; Pin button toggles always-on-top per window** |
| **P2** | **UI language** | **简体中文** — MVP hardcoded in `src/constants/ui-zh.ts`; no vue-i18n |
| **P4** | **Note organization** | **Flat only** — no folders/tags; no tray list of closed notes in MVP |
| **P5** | **Title** | **Derived** — first `# H1`, else first line (≤20 chars), else `未命名便签` |
| **P6** | **Visual + editor UX** | **Classic yellow sticky**; **single-pane Typora-style live preview** (mirror overlay, no split columns) |
| **P7** | **Dev platform** | **macOS first** — full MVP acceptance on macOS; Win/Linux best-effort |
| **T1** | **CSS** | **Scoped CSS** + `src/assets/sticky-theme.css`; no Tailwind |
| **T2** | **State** | **Composables only** — per-window; no Pinia in MVP |
| **T3** | **On-disk note format** | **Pure `{uuid}.md`** — UTF-8 Markdown body only; no frontmatter |
| **T4** | **Note index** | **Scan `notes/` directory** — no `index.json` in MVP; mtime for `updatedAt` |
| **T5** | **Package manager** | **pnpm** + `pnpm-lock.yaml` |
| **T6** | **markdown-it plugins** | **task-lists + typographer**; each **toggleable** in Settings (`settings.json`) |
| **T7** | **Editor input** | **Native `<textarea>`** in mirror overlay; no CodeMirror in MVP |
| **T8** | **HTML sanitization** | **`html: false` only** — no DOMPurify in MVP |
| **T9** | **Auto-save debounce** | **400ms** to disk; preview render **80ms** (separate) |

## Open questions

All product (P1–P7) and tech (T1–T9) decisions **locked** — ready for `task.py start` after your confirmation.

---

## References

- `.trellis/spec/guides/project-overview.md`
- `.trellis/spec/backend/window-management.md`
- `.trellis/spec/frontend/markdown-rendering.md`
