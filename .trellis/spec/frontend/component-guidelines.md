# Component Guidelines

> Vue SFC patterns for MarkNoteDown.

---

## Overview

Use Vue 3 **Composition API** with `<script setup lang="ts">`. Each note window is a compact sticky: custom chrome + editor + preview.

---

## Sticky Window Chrome (required)

Every note window uses **`StickyTitleBar.vue`** (or equivalent):

| Zone | Behavior |
|------|----------|
| Drag bar | `data-tauri-drag-region` — user drags window |
| Pin button | Toggle `alwaysOnTop`; **not** in drag region |
| Close button | Close window only; **not** in drag region |
| Title snippet | Derived via `useNoteTitle` — see [Note Title](./note-title.md) |

```vue
<!-- StickyTitleBar.vue — structure sketch -->
<template>
  <header class="sticky-title-bar">
    <div class="sticky-title-bar__drag" data-tauri-drag-region>
      <span class="sticky-title-bar__title">{{ title }}</span>
    </div>
    <button
      type="button"
      class="sticky-title-bar__pin"
      :aria-pressed="pinned"
      :title="pinned ? 'Unpin' : 'Pin'"
      @click="togglePin"
    >
      <!-- pin icon -->
    </button>
    <button type="button" class="sticky-title-bar__close" @click="closeWindow">
      ×
    </button>
  </header>
</template>
```

CSS: buttons use `app-region: no-drag` (WebKit) so clicks work inside a drag region.

Pin logic lives in composable **`useWindowPin`** — calls `getCurrentWindow().setAlwaysOnTop()` and persists via `save_window_geometry` / dedicated command.

---

## Note Body Layout

`NoteSticky.vue` composes:

1. `StickyTitleBar`
2. **`LiveMarkdownEditor`** — single-pane Typora-style live preview (no split columns)

Do **not** use side-by-side `NoteEditor` + `NotePreview` for MVP.

---

## Props Conventions

- Use `defineProps<{ ... }>()` with TypeScript types
- Emit events for content changes; window chrome actions use composables + Tauri APIs

---

## Styling (T1 — locked)

- **Scoped CSS** in SFCs: `<style scoped>`
- Import shared tokens from **`src/assets/sticky-theme.css`** in `main.ts`
- Use `var(--sticky-*)` — see [Visual Theme](./visual-theme.md)
- **No** Tailwind / UnoCSS in MVP

Chrome requirements:

- Drag bar visually distinct from content
- Pin **active** state clearly visible (filled icon / accent color)
- Hit targets ≥ 28px for pin and close

---

## Accessibility

- Pin: `aria-pressed` + `aria-label` from [Localization](./localization.md) (`置顶` / `取消置顶`)
- Close: `aria-label="关闭便签窗口"`
- Editor: `aria-label` on textarea
- Preview: semantic HTML from markdown-it

---

## Anti-Patterns

- Putting pin/close inside `data-tauri-drag-region` (clicks won't fire)
- Native title bar + custom pin (conflicts with P3 frameless decision)
- `invoke` for pin in every click without debouncing persistence — batch geometry + pin saves

---

## Related

- [Window Management](../backend/window-management.md)
- [Composables Guidelines](./composables-guidelines.md)
- [Markdown Rendering](./markdown-rendering.md)
