/**
 * Disable WKWebView default context menu in production builds.
 * Dev builds keep the menu for Inspect Element debugging.
 */
export function setupContextMenuPolicy(): void {
  if (!import.meta.env.PROD) return

  document.addEventListener(
    'contextmenu',
    (event) => {
      event.preventDefault()
    },
    { capture: true },
  )
}
