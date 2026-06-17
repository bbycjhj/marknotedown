# CodeMirror Live Preview — Known Bugs & Approach A

> Research from session before task split (2026-06-17).

## Parser edge cases (Lezer)

```text
"text\n-"     → SetextHeading2 (WRONG for list intent)
"hello\n- item" → BulletList (OK when space after -)
"**bold"       → no StrongEmphasis until closed
```

## Decoration conflicts

- `stickySyntaxHighlighting` + `markdownLivePreview()` both apply `cm-md-strong` etc.
- `typographer-preview` `Decoration.replace` on `Text` → double cursor
- `ListMark` hidden without bullet widget → invisible lists
- `TaskMarker` hidden in live-preview AND replaced in task-widgets → range conflict

## Approach A (locked for this task)

1. Single live-preview ViewPlugin
2. Remove typographer replace preview
3. Remove duplicate syntax highlighting
4. List: bullet widget for ListMark
5. Setext guard before heading styles
6. Defer task checkbox widgets

## Prior art considered

- Silkdown / cm6-live-preview-core — deferred (方案 B)
