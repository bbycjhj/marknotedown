import { ref, onMounted } from 'vue'
import { getSettings, saveSettings } from '@/lib/tauri/settings'
import { DEFAULT_SETTINGS, type AppSettings } from '@/types/settings'

export function useAppSettings() {
  const settings = ref<AppSettings>({ ...DEFAULT_SETTINGS })
  const saved = ref(false)
  const loading = ref(true)

  async function load() {
    loading.value = true
    try {
      settings.value = await getSettings()
    } finally {
      loading.value = false
    }
  }

  async function updateMarkdown(
    key: keyof AppSettings['markdown'],
    value: boolean,
  ) {
    settings.value = {
      ...settings.value,
      markdown: {
        ...settings.value.markdown,
        [key]: value,
      },
    }
    await saveSettings(settings.value)
    saved.value = true
    setTimeout(() => {
      saved.value = false
    }, 1500)
  }

  onMounted(load)

  return { settings, loading, saved, updateMarkdown }
}
