import { CrepeFeature, type CrepeConfig } from '@milkdown/crepe'

export interface StickyCrepeOptions {
  placeholder: string
  linkPlaceholder: string
}

/** Minimal Crepe feature set for sticky-note editing (no toolbar / AI / tables). */
export function buildStickyCrepeConfig(
  root: HTMLElement,
  defaultValue: string,
  options: StickyCrepeOptions,
): CrepeConfig {
  return {
    root,
    defaultValue,
    features: {
      [CrepeFeature.Toolbar]: false,
      [CrepeFeature.TopBar]: false,
      [CrepeFeature.AI]: false,
      [CrepeFeature.ImageBlock]: false,
      [CrepeFeature.BlockEdit]: false,
      [CrepeFeature.Table]: false,
      [CrepeFeature.Latex]: false,
    },
    featureConfigs: {
      [CrepeFeature.Placeholder]: {
        text: options.placeholder,
        mode: 'doc',
      },
      [CrepeFeature.LinkTooltip]: {
        inputPlaceholder: options.linkPlaceholder,
        onCopyLink: (link) => {
          void navigator.clipboard?.writeText(link)
        },
      },
    },
  }
}
