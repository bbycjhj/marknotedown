# Typography Baseline (Milkdown)

## Current style source

- `@milkdown/crepe/theme/common/style.css`
- `@milkdown/crepe/theme/frame.css`
- `src/lib/milkdown/crepe-sticky-theme.css` (project overrides)

## Current problems

1. Headings still follow Crepe document defaults (`h1` up to `42px`), oversized for sticky notes.
2. Paragraph style remains Crepe explicit defaults (`16px/24px`), partially overriding current root tweaks.
3. Editor font tokens use Crepe defaults (`Noto Sans/Serif`), inconsistent with app Chinese font stack.
4. Legacy `.markdown-preview` rules in `src/assets/sticky-theme.css` are no longer used by Milkdown.

## Existing useful overrides

- `ProseMirror` padding already compacted to `12px`.
- Sticky color token mapping (`--crepe-color-* -> --sticky-*`) is already stable and should be preserved.

## Baseline for new design

- Introduce dedicated `--sticky-editor-*` CSS variables in global theme.
- Override `p` and `h1~h3` explicitly in `crepe-sticky-theme.css`.
- Keep typography relative (scale-based) for better behavior when users tune base size.
