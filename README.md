# MarkNoteDown

Desktop sticky notes app — write in **Markdown**, preview with **markdown-it**.

## Stack

- **Tauri 2** — native shell, filesystem, window management
- **Vue 3 + TypeScript + Vite** — UI
- **markdown-it** — Markdown rendering

## Development

This project uses [Trellis](https://github.com/) for AI-assisted workflow. Conventions live in `.trellis/spec/`.

```bash
# After project scaffold (see active task in .trellis/tasks/)
pnpm install
pnpm run tauri dev
```

## Project structure

| Path | Purpose |
|------|---------|
| `src/` | Vue frontend |
| `src-tauri/` | Rust / Tauri backend |
| `.trellis/` | Task workflow, coding specs |

See `.trellis/spec/guides/project-overview.md` for architecture details.
