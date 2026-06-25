# Milkdown List Item Options

## Current observation

- Crepe list UI comes from `@milkdown/components` list-item-block node view.
- Marker glyph is rendered by component (`renderLabel`) and can be customized.
- Current project issue is primarily visual alignment and spacing drift under variable typography.

## Reuse-oriented direction

1. Keep marker glyph rendering in Milkdown component path.
2. Restrict local overrides to a small token-driven alignment layer.
3. Avoid selectors tied to deep transient DOM where possible.
