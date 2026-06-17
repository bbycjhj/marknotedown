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

Define tokens in `src/assets/sticky-theme.css` as CSS variables — import globally in `main.ts`. Components use `<style scoped>` + vars (**T1**).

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

---

## Dark mode

Out of MVP scope — yellow light theme only.

---

## Related

- [Component Guidelines](./component-guidelines.md)
- [Markdown Rendering](./markdown-rendering.md)
