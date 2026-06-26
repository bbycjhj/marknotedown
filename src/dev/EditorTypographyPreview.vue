<script setup lang="ts">
import { computed, ref } from 'vue'
import { MilkdownProvider } from '@milkdown/vue'
import MilkdownEditorSurface from '@/components/sticky/MilkdownEditorSurface.vue'
import {
  stickyTypographyStyle,
  typographyFromPreset,
} from '@/constants/sticky-typography'
import type { TypographyPreset } from '@/types/settings'
import '@/assets/sticky-theme.css'

const PRESETS: TypographyPreset[] = ['compact', 'balanced', 'spacious']

const preset = ref<TypographyPreset>('balanced')
const surfaceKey = ref(0)

const sampleMarkdown = `# 标题对齐检查

有序列表与中文混排：

1. 第一项说明文字
2. 第二项带 **粗体** 与 \`code\`
3. 第三项较长内容用于观察 marker 与首行基线是否一致

无序列表：

- Alpha bullet
- 中文条目
- 嵌套示例
  - 子项 A
  - 子项 B
    1. 嵌套有序
    2. 第二行

段落间距与行高也应随 preset 变化。
`

const editorStyle = computed(() =>
  stickyTypographyStyle(typographyFromPreset(preset.value)),
)

function setPreset(next: TypographyPreset) {
  if (preset.value === next) return
  preset.value = next
  surfaceKey.value += 1
}
</script>

<template>
  <div class="preview-root" :style="editorStyle">
    <header class="preview-toolbar">
      <span class="preview-label">Typography preset</span>
      <div class="preview-presets">
        <button
          v-for="item in PRESETS"
          :key="item"
          type="button"
          class="preset-btn"
          :class="{ active: preset === item }"
          @click="setPreset(item)"
        >
          {{ item }}
        </button>
      </div>
    </header>
    <main class="preview-editor">
      <MilkdownProvider>
        <MilkdownEditorSurface
          :key="surfaceKey"
          :content="sampleMarkdown"
          :task-lists="true"
        />
      </MilkdownProvider>
    </main>
  </div>
</template>

<style scoped>
.preview-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  background: var(--sticky-bg, #fff9c4);
  color: var(--sticky-fg, #333);
}

.preview-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.35);
}

.preview-label {
  font-size: 13px;
  opacity: 0.75;
}

.preview-presets {
  display: flex;
  gap: 6px;
}

.preset-btn {
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.6);
  cursor: pointer;
}

.preset-btn.active {
  border-color: rgba(0, 0, 0, 0.35);
  background: #fff;
  font-weight: 600;
}

.preview-editor {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
</style>
