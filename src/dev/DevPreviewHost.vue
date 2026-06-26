<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { DEV_PREVIEW_REGISTRY } from '@/dev/preview-registry'

const previewId = ref(readPreviewId())

const ActivePreview = computed(() => {
  const entry = DEV_PREVIEW_REGISTRY[previewId.value]
  if (!entry) return null
  return defineAsyncComponent(entry.load)
})

function readPreviewId(): string {
  return new URLSearchParams(window.location.search).get('preview') ?? ''
}

watch(
  () => window.location.search,
  () => {
    previewId.value = readPreviewId()
  },
)

function previewHref(id: string): string {
  const url = new URL(window.location.href)
  url.searchParams.set('preview', id)
  return url.pathname + url.search
}
</script>

<template>
  <div v-if="!previewId" class="preview-index">
    <h1>MarkNoteDown — browser dev previews</h1>
    <p>Run <code>pnpm dev</code>, then open a preview for agent visual debugging.</p>
    <ul>
      <li v-for="(entry, id) in DEV_PREVIEW_REGISTRY" :key="id">
        <a :href="previewHref(id)">{{ entry.title }}</a>
        <span class="desc">— {{ entry.description }}</span>
      </li>
    </ul>
  </div>
  <component :is="ActivePreview" v-else-if="ActivePreview" />
  <div v-else class="preview-index">
    <h1>Unknown preview: {{ previewId }}</h1>
    <p><a href="?">Back to preview index</a></p>
  </div>
</template>

<style scoped>
.preview-index {
  max-width: 720px;
  margin: 48px auto;
  padding: 0 16px;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

.preview-index h1 {
  font-size: 20px;
  margin-bottom: 8px;
}

.preview-index ul {
  margin-top: 16px;
  padding-left: 20px;
}

.preview-index li {
  margin-bottom: 10px;
}

.desc {
  color: #666;
  font-size: 14px;
}
</style>
