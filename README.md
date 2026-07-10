# MarkNoteDown

Desktop sticky notes — write Markdown in a **Milkdown Crepe** WYSIWYG editor, one floating window per note.

Built entirely with **vibe coding** (AI-assisted development via [Trellis](https://github.com/mindfold-ai/Trellis)).

**Status:** MVP usable on macOS (`v0.1.0`). Active Trellis tasks: none.

## Stack

- **Tauri 2** — native shell, tray, multi-window, filesystem
- **Vue 3 + TypeScript + Vite** — UI
- **Milkdown Crepe** — live Markdown editing (ProseMirror)
- **pnpm** — package manager

## Features

- Multi-window stickies (frameless, pin / always-on-top, geometry restore)
- System tray: 新建便签 / 设置… / 退出
- Milkdown editor with Typora-style menu commands, task lists, hyperlinks
- Note color presets + configurable typography (settings window)
- Local persistence: `{uuid}.md` notes + window/settings JSON (no cloud)
- Browser-only `pnpm dev` preview host for agent visual debugging (`?preview=`)

## Development

```bash
pnpm install
pnpm run tauri dev      # full desktop app
pnpm dev                # Vite only — open http://localhost:1420/?preview=
pnpm run type-check
pnpm test
pnpm run build
```

Conventions live in `.trellis/spec/`. This repo uses [Trellis](https://github.com/mindfold-ai/Trellis) for AI-assisted workflow.

## Project structure

| Path | Purpose |
|------|---------|
| `src/` | Vue frontend (stickies, settings, Milkdown, composables) |
| `src/dev/` | Browser MCP preview pages (`DevPreviewHost`, typography sample) |
| `src-tauri/` | Rust / Tauri backend (notes, windows, tray) |
| `.trellis/` | Tasks, coding specs, developer journal |

See `.trellis/spec/guides/project-overview.md` for architecture details.
