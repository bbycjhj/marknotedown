# Toolchain

> Package manager and frontend tooling conventions.

---

## Package Manager (T5 — locked)

| Aspect | Choice |
|--------|--------|
| Package manager | **pnpm** |
| Lockfile | `pnpm-lock.yaml` — commit to repo |
| Node modules | pnpm default layout — do not mix npm/yarn in same repo |

### Commands

```bash
pnpm install
pnpm run tauri dev
pnpm run build
pnpm run type-check   # when configured
```

Scaffold with pnpm when using `create-tauri-app`:

```bash
pnpm create tauri-app
# or npm create tauri-app@latest then rm package-lock.json && pnpm import
```

### CI / docs

- README and spec examples use `pnpm run …`, not `npm run`
- Add `packageManager` field to `package.json` when scaffold supports it (e.g. `"packageManager": "pnpm@9.x"`)

---

## Related

- [Quality Guidelines](./quality-guidelines.md)
- [Project Overview](../guides/project-overview.md)
