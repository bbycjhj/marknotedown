# Note Title

> How note titles are derived and displayed (P5 — locked).

---

## Decision

| Aspect | Rule |
|--------|------|
| Primary | First Markdown **ATX H1** line: `# Title` → `Title` (trimmed) |
| Fallback | First **non-empty line** of body, truncated to **20 characters** (ellipsis `…` if cut) |
| Empty | Display **`未命名便签`** (from [Localization](./localization.md)) |
| Storage | Title is **derived**, not stored separately — recomputed on save/render from Markdown body |
| Window chrome | `StickyTitleBar` title + Tauri `window.setTitle()` use derived title |

---

## Parsing Rules

Apply in **frontend composable** `useNoteTitle(content: Ref<string>)` (computed) or shared util `deriveTitle(markdown: string): string`:

1. Split content by `\n`
2. Scan lines top-to-bottom:
   - If line matches `/^#\s+(.+)$/`, return captured group trimmed
   - Skip empty lines for fallback phase
3. If no H1 found: first non-empty line → trim → if length > 20, `slice(0, 20) + '…'`
4. If still empty: return `UI_ZH.window.untitled` (`未命名便签`)

### Examples

| Content | Title |
|---------|-------|
| `# 购物清单\n- milk` | 购物清单 |
| `## not h1\nhello` | hello |
| `# \n\nbody only` | body only *(no H1 text → fallback first non-empty)* |
| `` *(empty)* `` | 未命名便签 |

Only **single `#`** counts as title source — `##` / `###` are ignored for title (fall through to first non-empty line).

---

## Update Timing

- Recompute on every content change (computed) — title bar updates live while typing
- Debounce **window.setTitle** (e.g. 300ms) to avoid OS thrashing — same debounce as title bar display is OK

---

## Rust / Index

- MVP: no separate `title` field in files (T3 — body-only `.md`)
- Optional `index.json` cache may store derived title for future manager — **post-MVP** (T4: scan-only for now)

---

## Anti-Patterns

- Separate editable title input in MVP (P5 rejected option 3)
- Storing title in frontmatter YAML for MVP — keep body pure Markdown
- Using `##` as document title

---

## Related

- [Localization](./localization.md) — `window.untitled`
- [Component Guidelines](./component-guidelines.md) — `StickyTitleBar` title display
