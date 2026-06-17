# Quality Guidelines (Frontend)

> Vue / TypeScript quality standards.

---

## Tooling

| Tool | Command | When |
|------|---------|------|
| Dev | `pnpm run tauri dev` | Manual testing |
| Build | `pnpm run build` | Before task completion |
| Type-check | `pnpm run type-check` | After TS changes |
| Lint | `pnpm run lint` | When ESLint configured at scaffold |

---

## Code Standards

- Composition API + `<script setup lang="ts">` for all new components
- No default export components from composables
- Prefer `const` and immutable patterns
- English for code identifiers; UI strings may be i18n later

---

## Testing (MVP)

Optional early on; add when stable:

- **Vitest** for composables (`useMarkdownPreview` render output)
- **Component tests** for `NotePreview` with fixture markdown

Manual checklist until tests exist:

- [ ] Create, edit, save, reload note
- [ ] Switch notes without data loss
- [ ] Preview matches common Markdown syntax

---

## Accessibility

See [Component Guidelines](./component-guidelines.md). Minimum: labels, focus, contrast.

---

## Performance

- Debounce markdown render and save
- Virtualize note list only if >100 items (unlikely in MVP)

---

## Forbidden Patterns

- Raw `invoke()` in `.vue` files
- `html: true` on markdown-it without sanitization
- Storing rendered HTML as source of truth

---

## Review Checklist

- [ ] Types synced with Rust models
- [ ] Tauri calls only via `lib/tauri/`
- [ ] Build + type-check pass
- [ ] Preview XSS considered

---

## Related

- [Markdown Rendering](./markdown-rendering.md)
- [Backend Quality](../backend/quality-guidelines.md)
