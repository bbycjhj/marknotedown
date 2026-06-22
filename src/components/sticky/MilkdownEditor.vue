<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import { MilkdownProvider } from '@milkdown/vue'
import MilkdownEditorSurface from '@/components/sticky/MilkdownEditorSurface.vue'
import { getSettings } from '@/lib/tauri/settings'
import { isMarkdownMenuAction, listenWindowMenuAction } from '@/lib/menu-action'
import { UI_ZH } from '@/constants/ui-zh'
import type { AppSettings } from '@/types/settings'

const props = defineProps<{
  content: string
}>()

const emit = defineEmits<{
  input: []
}>()

const surfaceRef = ref<InstanceType<typeof MilkdownEditorSurface> | null>(null)
const surfaceKey = ref(0)
const surfaceContent = ref(props.content)
const taskLists = ref(true)
let externalContent = props.content
let unlistenSettings: UnlistenFn | null = null
let unlistenMenu: UnlistenFn | null = null

function getContent(): string {
  return surfaceRef.value?.getContent() ?? props.content
}

defineExpose({ getContent })

watch(
  () => props.content,
  (value) => {
    if (value === externalContent) return
    const current = surfaceRef.value?.getContent()
    if (current !== undefined && current === value) {
      externalContent = value
      return
    }
    externalContent = value
    surfaceContent.value = value
    surfaceKey.value += 1
  },
)

onMounted(async () => {
  const settings = await getSettings()
  taskLists.value = settings.markdown.taskLists

  unlistenSettings = await listen<AppSettings>('settings-changed', (event) => {
    const next = event.payload.markdown.taskLists
    if (next === taskLists.value) return
    taskLists.value = next
    surfaceKey.value += 1
  })

  unlistenMenu = await listenWindowMenuAction<string>((payload) => {
    if (!isMarkdownMenuAction(payload)) return
    surfaceRef.value?.dispatchMenuAction(payload, { taskLists: taskLists.value })
  })
})

onBeforeUnmount(() => {
  unlistenSettings?.()
  unlistenMenu?.()
})
</script>

<template>
  <div class="milkdown-editor" :aria-label="UI_ZH.editor.aria">
    <MilkdownProvider>
      <MilkdownEditorSurface
        ref="surfaceRef"
        :key="surfaceKey"
        :content="surfaceContent"
        :task-lists="taskLists"
        @input="emit('input')"
      />
    </MilkdownProvider>
  </div>
</template>

<style scoped>
.milkdown-editor {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: transparent;
}

.milkdown-editor :deep(.milkdown-surface) {
  flex: 1;
  min-height: 0;
}
</style>
