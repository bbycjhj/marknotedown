<script setup lang="ts">
import { UI_ZH } from '@/constants/ui-zh'
import type { StickyColorId } from '@/constants/sticky-colors'
import StickyColorPicker from '@/components/sticky/StickyColorPicker.vue'

defineProps<{
  title: string
  pinned: boolean
  sourceMode?: boolean
  colorId: StickyColorId
}>()

const emit = defineEmits<{
  togglePin: []
  close: []
  'update:colorId': [value: StickyColorId]
}>()
</script>

<template>
  <header class="sticky-title-bar">
    <div class="sticky-title-bar__drag" data-tauri-drag-region>
      <span class="sticky-title-bar__title">{{ title }}</span>
      <span v-if="sourceMode" class="sticky-title-bar__mode">{{ UI_ZH.editor.sourceMode }}</span>
    </div>
    <StickyColorPicker
      :model-value="colorId"
      @update:model-value="emit('update:colorId', $event)"
    />
    <button
      type="button"
      class="sticky-title-bar__pin"
      :class="{ 'sticky-title-bar__pin--active': pinned }"
      :aria-pressed="pinned"
      :aria-label="pinned ? UI_ZH.window.unpinAria : UI_ZH.window.pinAria"
      :title="pinned ? UI_ZH.window.unpin : UI_ZH.window.pin"
      @click.stop="emit('togglePin')"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"
        />
      </svg>
    </button>
    <button
      type="button"
      class="sticky-title-bar__close"
      :aria-label="UI_ZH.window.closeAria"
      :title="UI_ZH.window.close"
      @click.stop="emit('close')"
    >
      ×
    </button>
  </header>
</template>

<style scoped>
.sticky-title-bar {
  display: flex;
  align-items: center;
  height: 36px;
  background: var(--sticky-chrome-bg);
  border-radius: var(--sticky-radius) var(--sticky-radius) 0 0;
  flex-shrink: 0;
  user-select: none;
}

.sticky-title-bar__drag {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 8px;
  cursor: default;
  -webkit-app-region: drag;
  app-region: drag;
}

.sticky-title-bar__title {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--sticky-text);
}

.sticky-title-bar__mode {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--sticky-text);
  opacity: 0.55;
}

.sticky-title-bar__pin,
.sticky-title-bar__close {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  margin: 2px;
  border: none;
  background: transparent;
  color: var(--sticky-text);
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  -webkit-app-region: no-drag;
  app-region: no-drag;
}

.sticky-title-bar__close {
  font-size: 20px;
  line-height: 1;
}

.sticky-title-bar__pin:hover,
.sticky-title-bar__close:hover {
  background: rgba(0, 0, 0, 0.08);
}

.sticky-title-bar__pin--active {
  color: var(--sticky-pin-active);
}
</style>
