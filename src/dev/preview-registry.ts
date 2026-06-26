import type { Component } from 'vue'

export type DevPreviewEntry = {
  title: string
  description: string
  load: () => Promise<{ default: Component }>
}

/** Browser-only previews for agent visual debugging (`pnpm dev` + `?preview=`). */
export const DEV_PREVIEW_REGISTRY: Record<string, DevPreviewEntry> = {
  'editor-typography': {
    title: 'Editor typography & lists',
    description: 'Milkdown Crepe with sticky typography tokens and list marker samples.',
    load: () => import('./EditorTypographyPreview.vue'),
  },
}
