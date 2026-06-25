export interface MarkdownSettings {
  taskLists: boolean
  typographer: boolean
  typography: TypographySettings
}

export const TYPOGRAPHY_PRESET_IDS = ['compact', 'balanced', 'spacious'] as const
export type TypographyPreset = (typeof TYPOGRAPHY_PRESET_IDS)[number]

export interface TypographySettings {
  preset: TypographyPreset
  fontFamily: string
  fontSize: number
  lineHeight: number
  h1Scale: number
  h2Scale: number
  h3Scale: number
  headingWeight: number
  paragraphSpacing: number
  headingSpacing: number
  editorPadding: number
}

export interface AppSettings {
  markdown: MarkdownSettings
}

export const DEFAULT_SETTINGS: AppSettings = {
  markdown: {
    taskLists: true,
    typographer: true,
    typography: {
      preset: 'balanced',
      fontFamily: '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
      fontSize: 15,
      lineHeight: 1.6,
      h1Scale: 1.4,
      h2Scale: 1.25,
      h3Scale: 1.1,
      headingWeight: 600,
      paragraphSpacing: 0.4,
      headingSpacing: 0.6,
      editorPadding: 12,
    },
  },
}
