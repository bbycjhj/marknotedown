export interface MarkdownSettings {
  taskLists: boolean
  typographer: boolean
}

export interface AppSettings {
  markdown: MarkdownSettings
}

export const DEFAULT_SETTINGS: AppSettings = {
  markdown: {
    taskLists: true,
    typographer: true,
  },
}
