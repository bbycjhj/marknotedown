import type {
  TypographyPreset,
  TypographySettings,
} from '@/types/settings'

export const TYPOGRAPHY_PRESET_VALUES: Record<TypographyPreset, Omit<TypographySettings, 'preset'>> = {
  compact: {
    fontFamily: '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    fontSize: 14,
    lineHeight: 1.5,
    h1Scale: 1.32,
    h2Scale: 1.2,
    h3Scale: 1.08,
    headingWeight: 600,
    paragraphSpacing: 0.28,
    headingSpacing: 0.5,
    editorPadding: 10,
  },
  balanced: {
    fontFamily: '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    fontSize: 15,
    lineHeight: 1.6,
    h1Scale: 1.4,
    h2Scale: 1.25,
    h3Scale: 1.1,
    headingWeight: 600,
    paragraphSpacing: 0.4,
    headingSpacing: 0.6,
    editorPadding: 12,
  },
  spacious: {
    fontFamily: '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    fontSize: 16,
    lineHeight: 1.72,
    h1Scale: 1.5,
    h2Scale: 1.34,
    h3Scale: 1.18,
    headingWeight: 600,
    paragraphSpacing: 0.52,
    headingSpacing: 0.75,
    editorPadding: 14,
  },
}

export function typographyFromPreset(preset: TypographyPreset): TypographySettings {
  return {
    preset,
    ...TYPOGRAPHY_PRESET_VALUES[preset],
  }
}

export function stickyTypographyStyle(typography: TypographySettings): Record<string, string> {
  return {
    '--sticky-editor-font-family': typography.fontFamily,
    '--sticky-editor-font-size': `${typography.fontSize}px`,
    '--sticky-editor-line-height': `${typography.lineHeight}`,
    '--sticky-editor-h1-size': `${typography.h1Scale}em`,
    '--sticky-editor-h2-size': `${typography.h2Scale}em`,
    '--sticky-editor-h3-size': `${typography.h3Scale}em`,
    '--sticky-editor-heading-weight': `${typography.headingWeight}`,
    '--sticky-editor-paragraph-spacing': `${typography.paragraphSpacing}em`,
    '--sticky-editor-heading-spacing': `${typography.headingSpacing}em`,
    '--sticky-editor-padding': `${typography.editorPadding}px`,
  }
}
