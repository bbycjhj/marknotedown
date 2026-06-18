# Directory Structure

> How Vue frontend code is organized in MarkNoteDown.

---

## Overview

The UI lives in `src/`, built with Vue 3 Composition API and TypeScript. Feature code is grouped by role, not by note "pages" only.

---

## Directory Layout

```
src/
├── assets/
├── components/
│   └── sticky/          # NoteSticky, StickyTitleBar, LiveMarkdownEditor
├── composables/         # useNoteWindow, useNoteTitle, useWindowPin, useWindowGeometry, useNoteColor
├── lib/
│   ├── codemirror/      # CM6 extensions: facets, live-preview, theme
│   ├── markdown/        # markdown-it helpers (typographer inline)
│   ├── note-title.ts    # deriveTitle() pure function
│   └── tauri/           # notes.ts, windows.ts
├── types/
├── App.vue              # Detect window label → mount sticky for that note
└── main.ts
```

There is **no** sidebar or note-list view in the main layout — MVP tray does **not** list notes (P4); a note manager is post-MVP.

---

## Module Organization

| Folder | Put here |
|--------|----------|
| `components/notes/` | Note-specific UI |
| `components/ui/` | Reusable, domain-agnostic widgets |
| `composables/` | Stateful logic shared across components |
| `lib/codemirror/` | CodeMirror 6 ViewPlugins + theme for live preview |
| `lib/markdown/` | markdown-it configuration (typographer helper) |
| `lib/tauri/` | All `invoke` calls |
| `types/` | Shared TS interfaces |

---

## Naming Conventions

| Item | Convention | Example |
|------|------------|---------|
| Components | `PascalCase.vue` | `NoteEditor.vue` |
| Composables | `use*.ts` | `useNotes.ts` |
| Types | `PascalCase` interfaces | `Note`, `NoteMeta` |
| Tauri wrappers | verb phrases | `listNotes`, `saveNote` |

Use `@/` alias for `src/` imports (Vite default).

---

## Feature Example: Edit + Preview

```
components/notes/NoteEditor.vue    # textarea, emits content
components/notes/NotePreview.vue   # v-html from composable
composables/useMarkdownPreview.ts  # render pipeline
composables/useNotes.ts            # load/save via lib/tauri/notes.ts
```

---

## Anti-Patterns

- `components/` files over ~200 lines — split or extract composable
- Importing `@tauri-apps/api` outside `lib/tauri/`
- Putting markdown-it plugins in every component — single instance in `lib/markdown/`

---

## Examples

Update paths after scaffold:

- `src/lib/tauri/notes.ts`
- `src/composables/useNotes.ts`
- `src/components/notes/NoteEditor.vue`
