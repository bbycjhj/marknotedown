import { ref, onMounted } from 'vue'
import { getSettings, saveSettings } from '@/lib/tauri/settings'
import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type TypographyPreset,
  type TypographySettings,
} from '@/types/settings'
import { typographyFromPreset } from '@/constants/sticky-typography'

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
    if (key === 'typography') return
    settings.value = {
      ...settings.value,
      markdown: {
        ...settings.value.markdown,
        [key]: value,
      },
    }
    await persist()
  }

  async function updateTypography<K extends keyof TypographySettings>(
    key: K,
    value: TypographySettings[K],
  ) {
    settings.value = {
      ...settings.value,
      markdown: {
        ...settings.value.markdown,
        typography: {
          ...settings.value.markdown.typography,
          [key]: value,
        },
      },
    }
    await persist()
  }

  async function applyTypographyPreset(preset: TypographyPreset) {
    settings.value = {
      ...settings.value,
      markdown: {
        ...settings.value.markdown,
        typography: typographyFromPreset(preset),
      },
    }
    await persist()
  }

  async function resetTypography() {
    settings.value = {
      ...settings.value,
      markdown: {
        ...settings.value.markdown,
        typography: { ...DEFAULT_SETTINGS.markdown.typography },
      },
    }
    await persist()
  }

  async function persist() {
    await saveSettings(settings.value)
    saved.value = true
    setTimeout(() => {
      saved.value = false
    }, 1500)
  }

  onMounted(load)

  return {
    settings,
    loading,
    saved,
    updateMarkdown,
    updateTypography,
    applyTypographyPreset,
    resetTypography,
  }
}
