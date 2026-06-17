<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getCurrentWindow } from '@tauri-apps/api/window'
import NoteSticky from '@/components/sticky/NoteSticky.vue'
import SettingsWindow from '@/components/settings/SettingsWindow.vue'
import { UI_ZH } from '@/constants/ui-zh'

const SETTINGS_LABEL = 'settings'

const windowLabel = ref<string | null>(null)
const isSettings = ref(false)

onMounted(async () => {
  const label = getCurrentWindow().label
  windowLabel.value = label
  isSettings.value = label === SETTINGS_LABEL
})
</script>

<template>
  <SettingsWindow v-if="isSettings" />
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
