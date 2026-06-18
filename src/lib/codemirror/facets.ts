import { Facet } from '@codemirror/state'

export const markdownTaskListsFacet = Facet.define<boolean, boolean>({
  combine: (values) => values[values.length - 1] ?? false,
})
