# Live Markdown Editor

> Native `<textarea>` mirror overlay (T7 — locked).

---

## Decision

| Aspect | Choice |
|--------|------|
| Input widget | **Native `<textarea>`** |
| Layout | Mirror overlay over markdown-it HTML layer |
| Rich editors | **No CodeMirror / Monaco in MVP** |

---

## Component

**`LiveMarkdownEditor.vue`** — single export for note body editing.

```vue
<div class="live-md-editor">
  <div
    ref="previewRef"
    class="live-md-editor__preview markdown-preview"
    v-html="html"
  />
  <textarea
    ref="textareaRef"
    class="live-md-editor__input"
    :value="content"
    :placeholder="UI_ZH.editor.placeholder"
    :aria-label="UI_ZH.editor.aria"
    @input="onInput"
    @scroll="syncScrollFromInput"
  />
</div>
```

---

## CSS Requirements

Both layers **positioned absolutely** (or grid stack) filling parent:

```css
.live-md-editor {
  position: relative;
  flex: 1;
  overflow: hidden;
}

.live-md-editor__preview,
.live-md-editor__input {
  position: absolute;
  inset: 0;
  padding: 12px;
  font-size: 15px;
  line-height: 1.6;
  box-sizing: border-box;
  overflow: auto;
  border: none;
  outline: none;
  font-family: inherit;
}

.live-md-editor__input {
  color: transparent;
  caret-color: var(--sticky-text);
  background: transparent;
  resize: none;
}

.live-md-editor__preview {
  pointer-events: none; /* clicks go to textarea */
}
```

Tune `font-size` / `line-height` until caret aligns with rendered lines on macOS (P7).

---

## Scroll Sync

```typescript
function syncScrollFromInput() {
  if (previewRef.value && textareaRef.value) {
    previewRef.value.scrollTop = textareaRef.value.scrollTop
    previewRef.value.scrollLeft = textareaRef.value.scrollLeft
  }
}
```

Optional: sync on preview ref if ever scrollable independently — MVP input-driven only.

---

## Composable Contract

`useLiveMarkdownPreview(content, settings)` returns:

| Return | Purpose |
|--------|---------|
| `html` | Computed rendered string |
| `onInput` | Update content ref from textarea event |
| `syncScrollFromInput` | Bound to `@scroll` |

---

## Post-MVP Migration Path

Keep props/emits stable on `LiveMarkdownEditor` so **CodeMirror 6** can replace `<textarea>` without changing `NoteSticky.vue`:

```typescript
defineModel<string>('content', { required: true })
```

---

## Anti-Patterns

- CodeMirror in MVP (T7 rejected for now)
- Split pane editor + preview (P6 rejected)
- Mismatched font metrics between layers
- `pointer-events: auto` on preview layer (steals focus)

---

## Related

- [Markdown Rendering](./markdown-rendering.md)
- [Component Guidelines](./component-guidelines.md)
