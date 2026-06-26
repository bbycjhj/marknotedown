# Quality Guidelines (Frontend)

> Vue / TypeScript quality standards.

---

## Tooling

| Tool | Command | When |
|------|---------|------|
| Browser dev | `pnpm dev` | **Agent visual debugging** via Browser MCP (`http://localhost:1420/?preview=…`) |
| Tauri dev | `pnpm run tauri dev` | Native-only: multi-window, tray, menus, FS, geometry |
| Build | `pnpm run build` | Before task completion |
| Type-check | `pnpm run type-check` | After TS changes |
| Lint | `pnpm run lint` | When ESLint configured at scaffold |

### Browser MCP verification (required)

All frontend UI/CSS/editor visual work must be verified by the agent in **browser preview pages**, not by asking the user to eyeball results.

1. Run `pnpm dev`.
2. Open `http://localhost:1420/` (index) or `?preview=<id>` from `src/dev/preview-registry.ts`.
3. Use Browser MCP snapshot/screenshot/CDP measurements to validate layout.
4. Add a new preview under `src/dev/` when no page covers the scenario.

See `.cursor/rules/frontend-browser-debug.mdc`.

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
