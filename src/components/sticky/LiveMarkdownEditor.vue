<script setup lang="ts">
import { ref } from 'vue'
import { UI_ZH } from '@/constants/ui-zh'

defineProps<{
  content: string
  html: string
}>()

const emit = defineEmits<{
  input: [value: string]
}>()

const previewRef = ref<HTMLElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)

function onInput(event: Event) {
  const value = (event.target as HTMLTextAreaElement).value
  emit('input', value)
}

function syncScrollFromInput() {
  if (previewRef.value && textareaRef.value) {
    previewRef.value.scrollTop = textareaRef.value.scrollTop
    previewRef.value.scrollLeft = textareaRef.value.scrollLeft
  }
}
</script>

<template>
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
      spellcheck="false"
      @input="onInput"
      @scroll="syncScrollFromInput"
    />
  </div>
</template>

<style scoped>
.live-md-editor {
  --editor-font-size: 15px;
  --editor-line-height: 1.6;
  --editor-padding: 12px;
  --editor-font-family: 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;

  position: relative;
  flex: 1;
  overflow: hidden;
  min-height: 0;
}

.live-md-editor__preview,
.live-md-editor__input {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: var(--editor-padding);
  font-size: var(--editor-font-size);
  line-height: var(--editor-line-height);
  font-family: var(--editor-font-family);
  box-sizing: border-box;
  overflow: auto;
  border: none;
  outline: none;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.live-md-editor__preview::-webkit-scrollbar,
.live-md-editor__input::-webkit-scrollbar {
  display: none;
}

.live-md-editor__input {
  word-wrap: break-word;
  overflow-wrap: break-word;
  white-space: pre-wrap;
  tab-size: 4;
  color: transparent;
  caret-color: var(--sticky-text);
  background: transparent;
  resize: none;
  -webkit-appearance: none;
  appearance: none;
}

.live-md-editor__preview {
  pointer-events: none;
}

.live-md-editor__preview :deep(.mirror-line) {
  margin: 0;
  padding: 0;
  min-height: calc(var(--editor-font-size) * var(--editor-line-height));
  white-space: pre-wrap;
  word-wrap: break-word;
  overflow-wrap: break-word;
  font-size: inherit;
  line-height: inherit;
  font-family: inherit;
}

.live-md-editor__preview :deep(.mirror-line--h1),
.live-md-editor__preview :deep(.mirror-line--h2),
.live-md-editor__preview :deep(.mirror-line--h3),
.live-md-editor__preview :deep(.mirror-line--h4),
.live-md-editor__preview :deep(.mirror-line--h5),
.live-md-editor__preview :deep(.mirror-line--h6) {
  font-weight: 600;
  color: #222;
}

.live-md-editor__preview :deep(.mirror-line--blockquote) {
  color: #555;
}

.live-md-editor__preview :deep(.mirror-line--code),
.live-md-editor__preview :deep(.mirror-line--code-fence) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  background: rgba(0, 0, 0, 0.04);
}

.live-md-editor__preview :deep(.mirror-line--task) {
  color: #333;
}

.live-md-editor__preview :deep(.mirror-line a) {
  color: #1565c0;
}

.live-md-editor__preview :deep(.mirror-line code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.92em;
  background: rgba(0, 0, 0, 0.06);
  padding: 0.1em 0.3em;
  border-radius: 3px;
}

.live-md-editor__preview :deep(.mirror-line strong) {
  font-weight: 600;
}
</style>
