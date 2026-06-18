import { Facet, type StateEffect } from '@codemirror/state'

export const markdownTaskListsFacet = Facet.define<boolean, boolean>({
  combine: (values) => values[values.length - 1] ?? false,
})

/** Registered outside the mode Compartment; used to swap preview/source extensions atomically. */
export const modeCompartmentReconfigure = Facet.define<
  (sourceMode: boolean) => StateEffect<unknown>
>()
