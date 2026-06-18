import type { StickyColorId } from '@/constants/sticky-colors'

export interface WindowGeometry {
  x: number
  y: number
  width: number
  height: number
  alwaysOnTop: boolean
  color?: StickyColorId
}
