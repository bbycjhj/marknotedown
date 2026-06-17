import { invoke } from '@tauri-apps/api/core'
import type { AppSettings } from '@/types/settings'

export function getSettings(): Promise<AppSettings> {
  return invoke('get_settings')
}

export function saveSettings(settings: AppSettings): Promise<void> {
  return invoke('save_settings', { settings })
}
