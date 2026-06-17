import { invoke } from '@tauri-apps/api/core'
import type { WindowGeometry } from '@/types/window'

export function saveWindowGeometry(
  noteId: string,
  geometry: WindowGeometry,
): Promise<void> {
  return invoke('save_window_geometry', { noteId, geometry })
}

export function noteWindowClosed(noteId: string): Promise<void> {
  return invoke('note_window_closed', { noteId })
}
