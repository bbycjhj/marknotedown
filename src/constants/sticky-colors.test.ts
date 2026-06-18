import { describe, expect, it } from 'vitest'
import {
  DEFAULT_STICKY_COLOR_ID,
  isStickyColorId,
  stickyColorStyle,
} from '@/constants/sticky-colors'
import { mergeNoteColorIntoGeometry, setPersistedNoteColor } from '@/lib/window-geometry-persist'

describe('sticky-colors', () => {
  it('recognizes valid color ids', () => {
    expect(isStickyColorId('yellow')).toBe(true)
    expect(isStickyColorId('pink')).toBe(true)
    expect(isStickyColorId('red')).toBe(false)
    expect(isStickyColorId(undefined)).toBe(false)
  })

  it('maps color id to css variables', () => {
    expect(stickyColorStyle(DEFAULT_STICKY_COLOR_ID)).toEqual({
      '--sticky-bg': '#fff9c4',
      '--sticky-chrome-bg': '#fff59d',
      '--sticky-pin-active': '#f9a825',
    })
  })
})

describe('mergeNoteColorIntoGeometry', () => {
  it('merges persisted color into geometry', () => {
    setPersistedNoteColor('note-1', 'blue')
    const merged = mergeNoteColorIntoGeometry('note-1', {
      x: 1,
      y: 2,
      width: 320,
      height: 400,
      alwaysOnTop: false,
    })
    expect(merged.color).toBe('blue')
  })
})
