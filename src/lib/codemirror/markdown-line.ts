export type LineKind = 'paragraph' | 'heading' | 'blockquote' | 'bullet' | 'ordered' | 'task'

export interface ParsedLine {
  indent: string
  kind: LineKind
  headingLevel: number
  content: string
}

export function parseLine(text: string): ParsedLine {
  const heading = text.match(/^(\s*)(#{1,6})( +)(.*)$/)
  if (heading) {
    return {
      indent: heading[1],
      kind: 'heading',
      headingLevel: heading[2].length,
      content: heading[4],
    }
  }

  const task = text.match(/^(\s*)([-*+]) \[([ xX])\] (.*)$/)
  if (task) {
    return {
      indent: task[1],
      kind: 'task',
      headingLevel: 0,
      content: task[4],
    }
  }

  const bullet = text.match(/^(\s*)([-*+]) (.*)$/)
  if (bullet) {
    return {
      indent: bullet[1],
      kind: 'bullet',
      headingLevel: 0,
      content: bullet[3],
    }
  }

  const ordered = text.match(/^(\s*)(\d+)\. (.*)$/)
  if (ordered) {
    return {
      indent: ordered[1],
      kind: 'ordered',
      headingLevel: 0,
      content: ordered[3],
    }
  }

  const quote = text.match(/^(\s*)> ?(.*)$/)
  if (quote) {
    return {
      indent: quote[1],
      kind: 'blockquote',
      headingLevel: 0,
      content: quote[2],
    }
  }

  const plain = text.match(/^(\s*)(.*)$/)!
  return {
    indent: plain[1],
    kind: 'paragraph',
    headingLevel: 0,
    content: plain[2],
  }
}

export function formatLine(parsed: ParsedLine): string {
  const { indent, kind, headingLevel, content } = parsed
  switch (kind) {
    case 'heading':
      return `${indent}${'#'.repeat(headingLevel)} ${content}`
    case 'blockquote':
      return `${indent}> ${content}`
    case 'bullet':
      return `${indent}- ${content}`
    case 'ordered':
      return `${indent}1. ${content}`
    case 'task':
      return `${indent}- [ ] ${content}`
    default:
      return `${indent}${content}`
  }
}

/** Apply a heading level to a source line (used by heading commands). */
export function applyHeadingLevel(text: string, level: number): string {
  const parsed = parseLine(text)
  parsed.kind = 'heading'
  parsed.headingLevel = level
  return formatLine(parsed)
}

/** Strip block prefix and return plain paragraph line. */
export function applyParagraph(text: string): string {
  const parsed = parseLine(text)
  parsed.kind = 'paragraph'
  parsed.headingLevel = 0
  return formatLine(parsed)
}

/** Toggle a line between `target` kind and paragraph. */
export function toggleLineKind(text: string, target: LineKind): string {
  const parsed = parseLine(text)
  if (parsed.kind === target) {
    parsed.kind = 'paragraph'
    parsed.headingLevel = 0
    return formatLine(parsed)
  }
  const next: ParsedLine = {
    indent: parsed.indent,
    kind: target,
    headingLevel: 0,
    content: parsed.content,
  }
  if (target === 'heading') {
    next.kind = 'heading'
    next.headingLevel = 1
  }
  return formatLine(next)
}
