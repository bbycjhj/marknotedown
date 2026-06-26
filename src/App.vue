<script setup lang="ts">
import { ref, onMounted, defineAsyncComponent } from 'vue'
import { getCurrentWindow } from '@tauri-apps/api/window'
import NoteSticky from '@/components/sticky/NoteSticky.vue'
import { UI_ZH } from '@/constants/ui-zh'
import { isTauri } from '@/lib/is-tauri'

const SettingsWindow = defineAsyncComponent(
  () => import('@/components/settings/SettingsWindow.vue'),
)
const DevPreviewHost = defineAsyncComponent(
  () => import('@/dev/DevPreviewHost.vue'),
)

const SETTINGS_LABEL = 'settings'
const inTauri = isTauri()

const windowLabel = ref<string | null>(null)
const isSettings = ref(false)

onMounted(async () => {
  if (!inTauri) return
  const label = getCurrentWindow().label
  windowLabel.value = label
  isSettings.value = label === SETTINGS_LABEL
})
</script>

<template>
  <DevPreviewHost v-if="!inTauri" />
  <SettingsWindow v-else-if="isSettings" />
  <NoteSticky v-else-if="windowLabel" :note-id="windowLabel" />
  <div v-else class="tray-only">
    <p>{{ UI_ZH.empty.trayHint }}</p>
  </div>
</template>

<style scoped>
.tray-only {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #666;
  font-size: 14px;
}
</style>
