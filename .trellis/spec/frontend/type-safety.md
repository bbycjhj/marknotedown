# Type Safety

> TypeScript conventions for the Vue frontend.

---

## Overview

Strict TypeScript across `src/`. Types for IPC payloads live in `src/types/` and stay aligned with Rust `models/`.

---

## Configuration

Enable in `tsconfig.json` (Vite + Vue template defaults):

- `"strict": true`
- `"noUnusedLocals": true` (recommended)
- Vue: `"moduleResolution": "bundler"`, `"jsx": "preserve"`

Run `vue-tsc --noEmit` via `pnpm run type-check` when script exists.

---

## Type Organization

```
src/types/
├── note.ts       # Note, NoteMeta, NoteError
└── index.ts      # re-exports
```

Mirror Rust:

```typescript
export interface Note {
  id: string
  title: string
  content: string
  updatedAt: string  // ISO 8601
}
```

When Rust models change, update in the **same commit/task**.

---

## IPC Errors

```typescript
export type NoteError =
  | { kind: 'NotFound'; detail: { id: string } }
  | { kind: 'Io'; detail: { message: string } }
```

Use type guards in `lib/errors.ts`.

---

## Vue Typing

- `defineProps<{ ... }>()` and `defineEmits<{ ... }>()`
- Avoid `any`; use `unknown` + narrow in catch blocks
- Template refs: `ref<HTMLTextAreaElement | null>(null)`

---

## Anti-Patterns

- `@ts-ignore` without comment and ticket
- Duplicated inline types in every component
- Casting `invoke` result with `as Note` without validation

---

## Verification

```bash
pnpm run type-check
pnpm run build
```

---

## Related

- [Tauri Commands](../backend/tauri-commands.md)
