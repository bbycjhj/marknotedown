<script setup lang="ts">
import { shallowRef } from 'vue'
import { Crepe } from '@milkdown/crepe'
import { Milkdown, useEditor } from '@milkdown/vue'
import '@milkdown/crepe/theme/common/style.css'
import '@milkdown/crepe/theme/frame.css'
import '@/lib/milkdown/crepe-sticky-theme.css'
import { buildStickyCrepeConfig } from '@/lib/milkdown/crepe-config'
import { linkMarkdownInputRule } from '@/lib/milkdown/link-input-rule'
import {
  dispatchMilkdownMenuAction,
  type MilkdownMenuOptions,
} from '@/lib/milkdown/menu-commands'
import { UI_ZH } from '@/constants/ui-zh'

const props = defineProps<{
  content: string
  taskLists: boolean
}>()

const emit = defineEmits<{
  input: []
}>()

const crepeRef = shallowRef<Crepe | null>(null)

useEditor((root) => {
  const crepe = new Crepe(
    buildStickyCrepeConfig(root, props.content, {
      placeholder: UI_ZH.editor.placeholder,
      linkPlaceholder: UI_ZH.editor.linkPlaceholder,
    }),
  )
  crepe.editor.use(linkMarkdownInputRule)
  crepe.on((listener) => {
    listener.markdownUpdated((_ctx, markdown, prevMarkdown) => {
      if (markdown === prevMarkdown) return
      emit('input')
    })
  })
  crepeRef.value = crepe
  return crepe
})

function getContent(): string {
  return crepeRef.value?.getMarkdown() ?? props.content
}

function dispatchMenuAction(payload: string, options?: MilkdownMenuOptions): boolean {
  return dispatchMilkdownMenuAction(crepeRef.value, payload, {
    taskLists: options?.taskLists ?? props.taskLists,
  })
}

defineExpose({ getContent, dispatchMenuAction })
</script>

<template>
  <div class="milkdown-surface">
    <Milkdown />
  </div>
</template>

<style scoped>
.milkdown-surface {
  height: 100%;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}
</style>
