import { ref, watch, onMounted, onBeforeUnmount, type Ref } from 'vue'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import { getSettings } from '@/lib/tauri/settings'
import { createMarkdownIt } from '@/lib/markdown'
import { renderMirrorHtml } from '@/lib/markdown/mirror-render'
import { debounce } from '@/lib/debounce'
import type { AppSettings } from '@/types/settings'
import type MarkdownIt from 'markdown-it'

export function useLiveMarkdownPreview(content: Ref<string>) {
  const html = ref('')
  const settings = ref<AppSettings['markdown']>({
    taskLists: true,
    typographer: true,
  })
  let md: MarkdownIt = createMarkdownIt(settings.value)

  const render = debounce(() => {
    html.value = renderMirrorHtml(content.value, md)
  }, 80)

  async function loadSettings() {
    const appSettings = await getSettings()
    settings.value = { ...appSettings.markdown }
    md = createMarkdownIt(settings.value)
    render()
  }

  watch(
    () => content.value,
    () => render(),
    { immediate: true },
  )

  let unlisten: UnlistenFn | null = null

  onMounted(async () => {
    await loadSettings()
    unlisten = await listen<AppSettings>('settings-changed', (event) => {
      settings.value = { ...event.payload.markdown }
      md = createMarkdownIt(settings.value)
      render()
    })
  })

  onBeforeUnmount(() => {
    render.cancel()
    unlisten?.()
  })

  return { html }
}
