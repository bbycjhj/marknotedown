<script setup lang="ts">
import { useAppSettings } from '@/composables/useAppSettings'
import { TYPOGRAPHY_PRESET_IDS } from '@/types/settings'
import { UI_ZH } from '@/constants/ui-zh'

const {
  settings,
  loading,
  saved,
  updateMarkdown,
  updateTypography,
  applyTypographyPreset,
  resetTypography,
} = useAppSettings()

const FONT_FAMILY_OPTIONS = [
  '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  'system-ui, -apple-system, "Segoe UI", sans-serif',
  '"Helvetica Neue", Helvetica, Arial, sans-serif',
]
</script>

<template>
  <div class="settings-window">
    <h1 class="settings-window__title">{{ UI_ZH.settings.title }}</h1>
    <div v-if="loading" class="settings-window__loading">{{ UI_ZH.common.loading }}</div>
    <div v-else class="settings-window__body">
      <section class="settings-window__group">
        <h2 class="settings-window__group-title">{{ UI_ZH.settings.markdownTitle }}</h2>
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
      </section>

      <section class="settings-window__group">
        <h2 class="settings-window__group-title">{{ UI_ZH.settings.typographyTitle }}</h2>
        <div class="settings-window__preset-group">
          <span class="settings-window__label">{{ UI_ZH.settings.typographyPreset }}</span>
          <label
            v-for="preset in TYPOGRAPHY_PRESET_IDS"
            :key="preset"
            class="settings-window__preset-item"
          >
            <input
              type="radio"
              name="typography-preset"
              :checked="settings.markdown.typography.preset === preset"
              @change="applyTypographyPreset(preset)"
            />
            <span>{{ UI_ZH.settings.typographyPresetNames[preset] }}</span>
          </label>
        </div>

        <details class="settings-window__advanced" open>
          <summary>{{ UI_ZH.settings.typographyAdvanced }}</summary>
          <div class="settings-window__control">
            <label>{{ UI_ZH.settings.typographyFontSize }}</label>
            <input
              type="range"
              min="12"
              max="20"
              step="0.5"
              :value="settings.markdown.typography.fontSize"
              @input="
                updateTypography('fontSize', Number(($event.target as HTMLInputElement).value))
              "
            />
            <output>{{ settings.markdown.typography.fontSize.toFixed(1) }}px</output>
          </div>

          <div class="settings-window__control">
            <label>{{ UI_ZH.settings.typographyLineHeight }}</label>
            <input
              type="range"
              min="1.3"
              max="2"
              step="0.05"
              :value="settings.markdown.typography.lineHeight"
              @input="
                updateTypography('lineHeight', Number(($event.target as HTMLInputElement).value))
              "
            />
            <output>{{ settings.markdown.typography.lineHeight.toFixed(2) }}</output>
          </div>

          <div class="settings-window__control">
            <label>{{ UI_ZH.settings.typographyHeadingSpacing }}</label>
            <input
              type="range"
              min="0.3"
              max="1.2"
              step="0.05"
              :value="settings.markdown.typography.headingSpacing"
              @input="
                updateTypography(
                  'headingSpacing',
                  Number(($event.target as HTMLInputElement).value),
                )
              "
            />
            <output>{{ settings.markdown.typography.headingSpacing.toFixed(2) }}em</output>
          </div>

          <div class="settings-window__control">
            <label>{{ UI_ZH.settings.typographyParagraphSpacing }}</label>
            <input
              type="range"
              min="0.2"
              max="1"
              step="0.05"
              :value="settings.markdown.typography.paragraphSpacing"
              @input="
                updateTypography(
                  'paragraphSpacing',
                  Number(($event.target as HTMLInputElement).value),
                )
              "
            />
            <output>{{ settings.markdown.typography.paragraphSpacing.toFixed(2) }}em</output>
          </div>

          <div class="settings-window__control">
            <label>{{ UI_ZH.settings.typographyEditorPadding }}</label>
            <input
              type="range"
              min="8"
              max="24"
              step="1"
              :value="settings.markdown.typography.editorPadding"
              @input="
                updateTypography(
                  'editorPadding',
                  Number(($event.target as HTMLInputElement).value),
                )
              "
            />
            <output>{{ settings.markdown.typography.editorPadding }}px</output>
          </div>

          <div class="settings-window__control">
            <label>{{ UI_ZH.settings.typographyHeadingWeight }}</label>
            <select
              :value="settings.markdown.typography.headingWeight"
              @change="
                updateTypography(
                  'headingWeight',
                  Number(($event.target as HTMLSelectElement).value),
                )
              "
            >
              <option :value="500">500</option>
              <option :value="600">600</option>
              <option :value="700">700</option>
            </select>
          </div>

          <div class="settings-window__control">
            <label>{{ UI_ZH.settings.typographyFontFamily }}</label>
            <select
              :value="settings.markdown.typography.fontFamily"
              @change="
                updateTypography(
                  'fontFamily',
                  ($event.target as HTMLSelectElement).value,
                )
              "
            >
              <option
                v-for="fontFamily in FONT_FAMILY_OPTIONS"
                :key="fontFamily"
                :value="fontFamily"
              >
                {{ fontFamily }}
              </option>
            </select>
          </div>

          <div class="settings-window__scale-grid">
            <div class="settings-window__control">
              <label>{{ UI_ZH.settings.typographyH1Scale }}</label>
              <input
                type="range"
                min="1.15"
                max="1.8"
                step="0.05"
                :value="settings.markdown.typography.h1Scale"
                @input="
                  updateTypography('h1Scale', Number(($event.target as HTMLInputElement).value))
                "
              />
              <output>{{ settings.markdown.typography.h1Scale.toFixed(2) }}em</output>
            </div>
            <div class="settings-window__control">
              <label>{{ UI_ZH.settings.typographyH2Scale }}</label>
              <input
                type="range"
                min="1.05"
                max="1.6"
                step="0.05"
                :value="settings.markdown.typography.h2Scale"
                @input="
                  updateTypography('h2Scale', Number(($event.target as HTMLInputElement).value))
                "
              />
              <output>{{ settings.markdown.typography.h2Scale.toFixed(2) }}em</output>
            </div>
            <div class="settings-window__control">
              <label>{{ UI_ZH.settings.typographyH3Scale }}</label>
              <input
                type="range"
                min="1"
                max="1.4"
                step="0.05"
                :value="settings.markdown.typography.h3Scale"
                @input="
                  updateTypography('h3Scale', Number(($event.target as HTMLInputElement).value))
                "
              />
              <output>{{ settings.markdown.typography.h3Scale.toFixed(2) }}em</output>
            </div>
          </div>
        </details>

        <button
          type="button"
          class="settings-window__reset"
          @click="resetTypography()"
        >
          {{ UI_ZH.settings.typographyReset }}
        </button>
      </section>

      <p v-if="saved" class="settings-window__saved">{{ UI_ZH.settings.saved }}</p>
    </div>
  </div>
</template>

<style scoped>
.settings-window {
  padding: 20px;
  font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  color: #333;
  max-height: 100vh;
  overflow: auto;
}

.settings-window__title {
  margin: 0 0 16px;
  font-size: 20px;
  font-weight: 600;
}

.settings-window__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.settings-window__group {
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.02);
}

.settings-window__group-title {
  margin: 0 0 10px;
  font-size: 15px;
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

.settings-window__label {
  font-size: 13px;
  color: #666;
}

.settings-window__preset-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.settings-window__preset-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  cursor: pointer;
}

.settings-window__advanced {
  margin-top: 10px;
  border-top: 1px dashed rgba(0, 0, 0, 0.15);
  padding-top: 10px;
}

.settings-window__advanced summary {
  cursor: pointer;
  margin-bottom: 8px;
  font-size: 14px;
  color: #444;
}

.settings-window__control {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.settings-window__control label {
  grid-column: 1 / -1;
  font-size: 12px;
  color: #666;
}

.settings-window__control input[type='range'] {
  width: 100%;
}

.settings-window__control output {
  min-width: 58px;
  text-align: right;
  font-size: 12px;
  color: #444;
}

.settings-window__control select {
  grid-column: 1 / -1;
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 13px;
  background: #fff;
}

.settings-window__scale-grid {
  border-top: 1px dashed rgba(0, 0, 0, 0.15);
  padding-top: 10px;
}

.settings-window__reset {
  margin-top: 8px;
  border: none;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 13px;
  cursor: pointer;
  color: #222;
  background: rgba(0, 0, 0, 0.08);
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
