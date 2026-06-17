import type MarkdownIt from 'markdown-it'

const HEADING = /^(#{1,6})\s/
const BLOCKQUOTE = /^>\s?/
const UNORDERED_LIST = /^[-*+]\s/
const ORDERED_LIST = /^\d+\.\s/
const TASK_LIST = /^-\s+\[[ xX]\]\s/
const CODE_FENCE = /^```/

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function headingLevel(line: string): number | null {
  const match = line.match(HEADING)
  return match ? match[1].length : null
}

function lineClass(line: string, inCodeBlock: boolean): string {
  if (inCodeBlock) return 'mirror-line--code'
  if (line.length === 0) return 'mirror-line--empty'
  if (CODE_FENCE.test(line.trim())) return 'mirror-line--code-fence'
  const level = headingLevel(line)
  if (level) return `mirror-line--h${level}`
  if (BLOCKQUOTE.test(line)) return 'mirror-line--blockquote'
  if (TASK_LIST.test(line)) return 'mirror-line--task'
  if (UNORDERED_LIST.test(line) || ORDERED_LIST.test(line)) return 'mirror-line--list'
  return 'mirror-line--plain'
}

function renderLineContent(line: string, md: MarkdownIt, className: string): string {
  const blockPrefix =
    className.startsWith('mirror-line--h') ||
    className === 'mirror-line--blockquote' ||
    className === 'mirror-line--list' ||
    className === 'mirror-line--task' ||
    className === 'mirror-line--code' ||
    className === 'mirror-line--code-fence'

  if (blockPrefix || line.length === 0) {
    return line.length === 0 ? '<br />' : escapeHtml(line)
  }

  try {
    return md.renderInline(line)
  } catch {
    return escapeHtml(line)
  }
}

/**
 * Line-aligned mirror HTML for transparent textarea overlay.
 * One source line → one `.mirror-line` div so caret tracks rendered text.
 */
export function renderMirrorHtml(content: string, md: MarkdownIt): string {
  const lines = content.split('\n')
  let inCodeBlock = false
  const chunks: string[] = []

  for (const line of lines) {
    const isFence = CODE_FENCE.test(line.trim())
    const className = lineClass(line, inCodeBlock)
    const inner = renderLineContent(line, md, className)
    chunks.push(`<div class="mirror-line ${className}">${inner}</div>`)

    if (!inCodeBlock && isFence) {
      inCodeBlock = true
    } else if (inCodeBlock && isFence) {
      inCodeBlock = false
    }
  }

  return chunks.join('')
}
