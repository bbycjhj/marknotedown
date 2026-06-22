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

/** Milkdown may serialize hard breaks / empty paragraphs as HTML in markdown output. */
function normalizeMarkdownForTitle(markdown: string): string {
  return markdown.replace(/<br\s*\/?>/gi, '\n')
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, '')
}

function stripInlineMarkdown(text: string): string {
  let plain = stripHtml(text)
  plain = plain.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
  plain = plain.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  plain = plain.replace(/\*\*([^*]+)\*\*/g, '$1')
  plain = plain.replace(/__([^_]+)__/g, '$1')
  plain = plain.replace(/~~([^~]+)~~/g, '$1')
  plain = plain.replace(/`([^`]+)`/g, '$1')
  plain = plain.replace(/\*([^*]+)\*/g, '$1')
  plain = plain.replace(/_([^_]+)_/g, '$1')
  return plain.trim()
}

function stripBlockPrefix(line: string): string {
  const trimmed = line.trim()
  const task = trimmed.match(/^[-*+]\s+\[[ xX]\]\s+(.*)$/)
  if (task) return task[1]
  const bullet = trimmed.match(/^[-*+]\s+(.*)$/)
  if (bullet) return bullet[1]
  const ordered = trimmed.match(/^\d+\.\s+(.*)$/)
  if (ordered) return ordered[1]
  const quote = trimmed.match(/^>\s?(.*)$/)
  if (quote) return quote[1]
  return trimmed
}

function plainLineText(line: string): string {
  return stripInlineMarkdown(stripBlockPrefix(line))
}

function truncateTitle(text: string): string {
  if (text.length > 20) {
    return `${text.slice(0, 20)}…`
  }
  return text
}

function* iterateLines(markdown: string): Generator<string> {
  const normalized = normalizeMarkdownForTitle(markdown)
  let pos = 0
  while (pos < normalized.length) {
    const chunk = readLine(normalized, pos)
    if (!chunk) break
    pos = chunk.next
    yield chunk.line
  }
}

export function deriveTitle(markdown: string): string {
  for (const line of iterateLines(markdown)) {
    const h1 = line.match(/^#\s+(.+)$/)
    if (h1) {
      const heading = plainLineText(h1[1])
      if (heading) {
        return heading
      }
    }
  }

  for (const line of iterateLines(markdown)) {
    if (isAtxHeading(line)) continue
    const plain = plainLineText(line)
    if (plain) {
      return truncateTitle(plain)
    }
  }

  return UI_ZH.window.untitled
}
