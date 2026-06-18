import { UI_ZH } from '@/constants/ui-zh'

function readLine(markdown: string, start: number): { line: string; next: number } | null {
  if (start >= markdown.length) {
    return null
  }
  let end = start
  while (end < markdown.length && markdown[end] !== '\n') {
    end++
  }
  return {
    line: markdown.slice(start, end),
    next: end < markdown.length ? end + 1 : end,
  }
}

function isAtxHeading(line: string): boolean {
  return /^#{1,6}(\s|$)/.test(line)
}

export function deriveTitle(markdown: string): string {
  let pos = 0
  while (pos < markdown.length) {
    const chunk = readLine(markdown, pos)
    if (!chunk) {
      break
    }
    const h1 = chunk.line.match(/^#\s+(.+)$/)
    if (h1) {
      const heading = h1[1].trim()
      if (heading) {
        return heading
      }
    }
    pos = chunk.next
  }

  pos = 0
  while (pos < markdown.length) {
    const chunk = readLine(markdown, pos)
    if (!chunk) {
      break
    }
    const trimmed = chunk.line.trim()
    if (trimmed && !isAtxHeading(chunk.line)) {
      if (trimmed.length > 20) {
        return `${trimmed.slice(0, 20)}…`
      }
      return trimmed
    }
    pos = chunk.next
  }

  return UI_ZH.window.untitled
}
