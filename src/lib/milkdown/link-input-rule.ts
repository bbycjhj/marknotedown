import { linkSchema } from '@milkdown/kit/preset/commonmark'
import { markRule } from '@milkdown/kit/prose'
import { $inputRule } from '@milkdown/kit/utils'

const LINK_MARKDOWN_PATTERN = /\[([^\]]+)\]\(([^)]+)\)$/

/** Convert `[text](url)` to a link mark while typing (CommonMark preset has no built-in rule). */
export const linkMarkdownInputRule = $inputRule((ctx) => {
  return markRule(LINK_MARKDOWN_PATTERN, linkSchema.type(ctx), {
    getAttr: (match) => ({ href: match[2] }),
    updateCaptured: ({ fullMatch }) => {
      const m = LINK_MARKDOWN_PATTERN.exec(fullMatch)
      if (!m) return {}
      return { group: m[1] }
    },
  })
})
