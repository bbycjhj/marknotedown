# Frontend Development Guidelines (Vue)

> Conventions for `src/` — Vue 3 UI, composables, and markdown preview.

**Applies to**: `src/` (Vue + TypeScript + Vite).

---

## Guidelines Index

| Guide | Description |
|-------|-------------|
| [Directory Structure](./directory-structure.md) | Folders under `src/` |
| [Component Guidelines](./component-guidelines.md) | SFC patterns, props, styling |
| [Composables Guidelines](./composables-guidelines.md) | Shared Vue logic (`use*` functions) |
| [Markdown Rendering](./markdown-rendering.md) | Milkdown Crepe WYSIWYG, plugins (T6/T8) |
| [Live Markdown Editor](./live-markdown-editor.md) | MilkdownEditor + menu bridge (T7) |
| [Localization](./localization.md) | Chinese UI copy (MVP) |
| [Note Title](./note-title.md) | Derived title from `# heading` / first line |
| [Visual Theme](./visual-theme.md) | Yellow sticky colors and CSS tokens |
| [Toolchain](./toolchain.md) | pnpm, scripts, lockfile |
| [Timing](./timing.md) | Debounce: preview 80ms, save 400ms (T9) |
| [App Settings](./app-settings.md) | settings.json, plugin toggles, settings window |
| [State Management](./state-management.md) | Composables only — no Pinia (T2) |
| [Type Safety](./type-safety.md) | TypeScript conventions |
| [Quality Guidelines](./quality-guidelines.md) | Lint, a11y, testing, Browser MCP previews |

---

## Pre-Development Checklist

Before changing Vue code:

- [ ] Read [Project Overview](../guides/project-overview.md)
- [ ] Read [Localization](./localization.md) for user-facing strings (简体中文)
- [ ] Read [Tauri Commands](../backend/tauri-commands.md) if calling Rust — use wrappers in `src/lib/tauri/`
- [ ] No direct filesystem access from frontend
- [ ] Run `pnpm run type-check` (when configured) after edits

---

## Quality Check

- [ ] `pnpm run build` succeeds
- [ ] Type-check passes
- [ ] Components stay thin — logic in composables, I/O in Tauri wrappers
- [ ] Markdown preview uses `html: false` (T8 — no DOMPurify in MVP; see markdown-rendering spec)
- [ ] Read [Localization](./localization.md) for user-facing Chinese copy

---

**Language**: English.
