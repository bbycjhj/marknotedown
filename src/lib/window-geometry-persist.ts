import type { StickyColorId } from '@/constants/sticky-colors'
import type { WindowGeometry } from '@/types/window'

const colorByNoteId = new Map<string, StickyColorId>()

export function setPersistedNoteColor(noteId: string, color: StickyColorId): void {
  colorByNoteId.set(noteId, color)
}

export function getPersistedNoteColor(noteId: string): StickyColorId | undefined {
  return colorByNoteId.get(noteId)
}

export function mergeNoteColorIntoGeometry(
  noteId: string,
  geometry: WindowGeometry,
): WindowGeometry {
  const color = colorByNoteId.get(noteId)
  if (!color) return geometry
  return { ...geometry, color }
}
