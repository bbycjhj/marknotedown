import { UI_ZH } from '@/constants/ui-zh'

export function deriveTitle(markdown: string): string {
  const lines = markdown.split('\n')

  for (const line of lines) {
    const h1 = line.match(/^#\s+(.+)$/)
    if (h1) {
      const heading = h1[1].trim()
      if (heading) {
        return heading
      }
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed) {
      if (trimmed.length > 20) {
        return `${trimmed.slice(0, 20)}…`
      }
      return trimmed
    }
  }

  return UI_ZH.window.untitled
}
