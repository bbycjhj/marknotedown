# Visual Theme

> Classic yellow sticky note look (P6 — locked).

---

## Decision

| Aspect | Value |
|--------|--------|
| Style | **Classic yellow sticky note** |
| Background | Warm yellow, e.g. `#FFF9C4` (adjust for contrast in implementation) |
| Chrome bar | Slightly deeper yellow, e.g. `#FFF59D` |
| Shadow | Soft drop shadow on window container — `box-shadow: 0 4px 16px rgba(0,0,0,0.12)` |
| Corners | `border-radius: 8px` on outer sticky container |
| Text | Dark gray body `#333`; headings slightly darker |
| Pin active | Accent, e.g. `#F9A825` (amber) for pinned state icon |

### Note color presets (per note)

| id | bg | chrome |
|----|-----|--------|
| `yellow` (default) | `#fff9c4` | `#fff59d` |
| `pink` | `#fce4ec` | `#f8bbd0` |
| `green` | `#e8f5e9` | `#c8e6c9` |
| `blue` | `#e3f2fd` | `#bbdefb` |
| `purple` | `#f3e5f5` | `#e1bee7` |
| `orange` | `#fff3e0` | `#ffe0b2` |

- UI: `StickyColorPicker` in title bar (left of pin).
- Persistence: `WindowGeometry.color` in `window-state.json` via `get_window_geometry` / `save_window_geometry`.
- Composable: `useNoteColor(noteId)`; geometry saves merge color via `window-geometry-persist.ts`.

Define tokens in `src/assets/sticky-theme.css` as CSS variables — import globally in `main.ts`. Components use `<style scoped>` + vars (**T1**).

Per-note color overrides: `NoteSticky` sets `--sticky-bg`, `--sticky-chrome-bg`, `--sticky-pin-active` inline from `src/constants/sticky-colors.ts` (six presets). Default yellow matches `:root` values below.

```css
:root {
  --sticky-bg: #fff9c4;
  --sticky-chrome-bg: #fff59d;
  --sticky-text: #333333;
  --sticky-pin-active: #f9a825;
  --sticky-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  --sticky-radius: 8px;
}
```

---

## Editor Area

Single-pane live editor fills space below `StickyTitleBar` — see [Markdown Rendering](./markdown-rendering.md) (Typora-inspired, no split columns).

Preview typography inside editor should use same **font-size** and **line-height** as the input layer for overlay alignment.

Recommended font: system UI stack or `"PingFang SC", "Microsoft YaHei", sans-serif` for Chinese; monospace optional for code blocks only in rendered layer.

### Typography tokens

Editor typography is driven by CSS variables from `sticky-theme.css`:

- `--sticky-editor-font-family`
- `--sticky-editor-font-size`
- `--sticky-editor-line-height`
- `--sticky-editor-h1-size` / `--sticky-editor-h2-size` / `--sticky-editor-h3-size`
- `--sticky-editor-heading-weight`
- `--sticky-editor-paragraph-spacing`
- `--sticky-editor-heading-spacing`
- `--sticky-editor-padding`

These tokens are consumed in `src/lib/milkdown/crepe-sticky-theme.css` and can be updated at runtime from app settings.

---

## Dark mode

Out of MVP scope — yellow light theme only.

---

## Related

- [Component Guidelines](./component-guidelines.md)
- [Markdown Rendering](./markdown-rendering.md)
