<script setup lang="ts">
import { useAppSettings } from '@/composables/useAppSettings'
import { UI_ZH } from '@/constants/ui-zh'

const { settings, loading, saved, updateMarkdown } = useAppSettings()
</script>

<template>
  <div class="settings-window">
    <h1 class="settings-window__title">{{ UI_ZH.settings.title }}</h1>
    <div v-if="loading" class="settings-window__loading">{{ UI_ZH.common.loading }}</div>
    <div v-else class="settings-window__body">
      <label class="settings-window__row">
        <input
          type="checkbox"
          :checked="settings.markdown.taskLists"
          @change="
            updateMarkdown(
              'taskLists',
              ($event.target as HTMLInputElement).checked,
            )
          "
        />
        <span>{{ UI_ZH.settings.taskLists }}</span>
      </label>
      <label class="settings-window__row">
        <input
          type="checkbox"
          :checked="settings.markdown.typographer"
          @change="
            updateMarkdown(
              'typographer',
              ($event.target as HTMLInputElement).checked,
            )
          "
        />
        <span>{{ UI_ZH.settings.typographer }}</span>
      </label>
      <p v-if="saved" class="settings-window__saved">{{ UI_ZH.settings.saved }}</p>
    </div>
  </div>
</template>

<style scoped>
.settings-window {
  padding: 24px;
  font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  color: #333;
}

.settings-window__title {
  margin: 0 0 20px;
  font-size: 20px;
  font-weight: 600;
}

.settings-window__row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 14px;
  cursor: pointer;
  font-size: 14px;
  line-height: 1.5;
}

.settings-window__row input {
  margin-top: 3px;
  flex-shrink: 0;
}

.settings-window__saved {
  margin: 16px 0 0;
  font-size: 13px;
  color: #2e7d32;
}

.settings-window__loading {
  font-size: 14px;
  color: #666;
}
</style>
