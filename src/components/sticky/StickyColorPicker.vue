<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import {
  STICKY_COLOR_IDS,
  STICKY_COLORS,
  type StickyColorId,
} from '@/constants/sticky-colors'
import { UI_ZH } from '@/constants/ui-zh'

const props = defineProps<{
  modelValue: StickyColorId
}>()

const emit = defineEmits<{
  'update:modelValue': [value: StickyColorId]
}>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)

function togglePanel() {
  open.value = !open.value
}

function selectColor(id: StickyColorId) {
  emit('update:modelValue', id)
  open.value = false
}

function onDocumentPointerDown(event: PointerEvent) {
  if (!open.value) return
  const root = rootRef.value
  if (root && !root.contains(event.target as Node)) {
    open.value = false
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown, true)
})
</script>

<template>
  <div ref="rootRef" class="sticky-color-picker">
    <button
      type="button"
      class="sticky-color-picker__trigger"
      :aria-label="UI_ZH.window.colorAria"
      :aria-expanded="open"
      :title="UI_ZH.window.color"
      @click.stop="togglePanel"
    >
      <span
        class="sticky-color-picker__swatch"
        :style="{ backgroundColor: STICKY_COLORS[props.modelValue].bg }"
      />
    </button>
    <div
      v-if="open"
      class="sticky-color-picker__panel"
      role="listbox"
      :aria-label="UI_ZH.window.colorPickerAria"
    >
      <button
        v-for="id in STICKY_COLOR_IDS"
        :key="id"
        type="button"
        class="sticky-color-picker__option"
        :class="{ 'sticky-color-picker__option--active': id === props.modelValue }"
        role="option"
        :aria-selected="id === props.modelValue"
        :aria-label="UI_ZH.window.colorNames[id]"
        :title="UI_ZH.window.colorNames[id]"
        @click.stop="selectColor(id)"
      >
        <span
          class="sticky-color-picker__option-swatch"
          :style="{ backgroundColor: STICKY_COLORS[id].bg }"
        />
      </button>
    </div>
  </div>
</template>

<style scoped>
.sticky-color-picker {
  position: relative;
  flex-shrink: 0;
}

.sticky-color-picker__trigger {
  width: 32px;
  height: 32px;
  margin: 2px 0 2px 2px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  -webkit-app-region: no-drag;
  app-region: no-drag;
}

.sticky-color-picker__trigger:hover {
  background: rgba(0, 0, 0, 0.08);
}

.sticky-color-picker__swatch {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.18);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}

.sticky-color-picker__panel {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 8px;
  border-radius: 8px;
  background: var(--sticky-chrome-bg);
  box-shadow: var(--sticky-shadow);
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.sticky-color-picker__option {
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sticky-color-picker__option:hover {
  background: rgba(0, 0, 0, 0.06);
}

.sticky-color-picker__option--active {
  outline: 2px solid var(--sticky-pin-active);
  outline-offset: 1px;
}

.sticky-color-picker__option-swatch {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.15);
}
</style>
