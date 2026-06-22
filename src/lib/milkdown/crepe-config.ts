import { CrepeFeature, type CrepeConfig } from '@milkdown/crepe'

/** Minimal Crepe feature set for sticky-note editing (no toolbar / AI / tables). */
export function buildStickyCrepeConfig(
  root: HTMLElement,
  defaultValue: string,
  placeholder: string,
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
        text: placeholder,
        mode: 'doc',
      },
    },
  }
}
