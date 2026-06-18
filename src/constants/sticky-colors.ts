export const STICKY_COLOR_IDS = [
  'yellow',
  'pink',
  'green',
  'blue',
  'purple',
  'orange',
] as const

export type StickyColorId = (typeof STICKY_COLOR_IDS)[number]

export const DEFAULT_STICKY_COLOR_ID: StickyColorId = 'yellow'

export interface StickyColorTokens {
  bg: string
  chromeBg: string
  pinActive: string
}

export const STICKY_COLORS: Record<StickyColorId, StickyColorTokens> = {
  yellow: { bg: '#fff9c4', chromeBg: '#fff59d', pinActive: '#f9a825' },
  pink: { bg: '#fce4ec', chromeBg: '#f8bbd0', pinActive: '#e91e63' },
  green: { bg: '#e8f5e9', chromeBg: '#c8e6c9', pinActive: '#43a047' },
  blue: { bg: '#e3f2fd', chromeBg: '#bbdefb', pinActive: '#1e88e5' },
  purple: { bg: '#f3e5f5', chromeBg: '#e1bee7', pinActive: '#8e24aa' },
  orange: { bg: '#fff3e0', chromeBg: '#ffe0b2', pinActive: '#fb8c00' },
}

export function isStickyColorId(value: string | undefined | null): value is StickyColorId {
  return value != null && (STICKY_COLOR_IDS as readonly string[]).includes(value)
}

export function stickyColorStyle(id: StickyColorId): Record<string, string> {
  const tokens = STICKY_COLORS[id]
  return {
    '--sticky-bg': tokens.bg,
    '--sticky-chrome-bg': tokens.chromeBg,
    '--sticky-pin-active': tokens.pinActive,
  }
}
