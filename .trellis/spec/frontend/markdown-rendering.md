# Markdown Rendering

> markdown-it configuration and **single-pane live preview** (Typora-inspired).

---

## Overview

Notes are authored as **Markdown source**. Rendering uses **markdown-it** in the frontend; Rust stores raw `.md` only.

**Editor UX (P6 — locked)**: **Single-pane live preview** — **no split columns**.

**Plugins (T6 — locked)**: Core + optional **task lists** + **typographer**, each **toggleable in Settings** — see [App Settings](./app-settings.md).

---

## Markdown-it Factory

Do **not** use a fixed singleton — build from current settings:

```typescript
// src/lib/markdown/index.ts
import MarkdownIt from 'markdown-it'
import taskLists from 'markdown-it-task-lists'
import typographer from 'markdown-it-typographer'
import type { MarkdownSettings } from '@/types/settings'

export function createMarkdownIt(opts: MarkdownSettings): MarkdownIt {
  const md = new MarkdownIt({
    html: false,
    linkify: true,
    breaks: true,
  })
  if (opts.taskLists) md.use(taskLists, { enabled: true })
  if (opts.typographer) md.use(typographer)
  return md
}
```

`useLiveMarkdownPreview` holds `md` in a ref; rebuild when `settings-changed` event fires.

---

## Single-Pane Live Preview (MVP)

### Implementation: mirror overlay

Component: **`LiveMarkdownEditor.vue`**

- **Layer back** — `v-html="html"` from `md.render(content)`
- **Layer front** — native **`<textarea>`** (T7); transparent text, visible caret — see [Live Markdown Editor](./live-markdown-editor.md)
- Debounce render ~**80ms**

See prior spec sections for overlay CSS and Typora MVP limitations.

---

## Preview Pipeline

```
content + markdown settings
  → debounce **80ms** (preview)
  → createMarkdownIt(settings).render(source)
  → back layer v-html
```

### HTML safety (T8 — locked)

| Layer | MVP |
|-------|-----|
| markdown-it | **`html: false`** — raw HTML in source is escaped, not rendered |
| DOMPurify | **Not used in MVP** |
| `v-html` | Only on preview back layer; never on user-controlled attrs |

Rules:

- Do **not** set `html: true` without revisiting T8 and adding DOMPurify
- Do **not** add plugins that emit raw HTML from user input without review
- Task-list plugin outputs `<input type="checkbox">` — from plugin, not user HTML; acceptable with `html: false`

Post-MVP: add DOMPurify if enabling `html: true` or untrusted paste becomes a requirement.

---

## Plugin Styling

When `taskLists` enabled, style in `.markdown-preview`:

```css
.markdown-preview :deep(input[type='checkbox']) { /* align with yellow theme */ }
```

Typographer output uses standard punctuation — no extra CSS required.

---

## Verification

- With task lists **on**: `- [ ] item` renders checkbox
- With task lists **off**: renders as plain list text
- With typographer **on**: `"quote"` → smart quotes (verify sample)
- Toggle in Settings → all open note previews refresh
- Single pane, no split columns

---

## Anti-Patterns

- Plugins always enabled ignoring settings (T6)
- Static singleton `md` that never rebuilds after settings change
- Split column editor + preview (P6 rejected)
- `html: true` or DOMPurify in MVP (T8 — use `html: false` only)

---

## Related

- [App Settings](./app-settings.md)
- [Visual Theme](./visual-theme.md)
- [Live Markdown Editor](./live-markdown-editor.md) — textarea overlay (T7)
