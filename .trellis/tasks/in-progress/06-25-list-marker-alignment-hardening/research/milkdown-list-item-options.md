# Milkdown List Item Capability Check

## Candidate reuse points

- `@milkdown/components` list item block uses configurable `renderLabel`.
- Marker glyph style for ordered/bullet can be customized in component config.
- Can potentially align marker behavior upstream from component config instead of pure CSS overrides.

## Current issue summary

- Marker/text alignment currently relies on multiple typography-dependent CSS constants.
- Nested list and bullet glyph metrics differ from ordered numerals, causing repeated special cases.

## Next implementation focus

1. Validate whether `renderLabel` customization can normalize marker box metrics.
2. Keep CSS limited to spacing/line-height tokens, avoid DOM-depth sensitive selectors where possible.
