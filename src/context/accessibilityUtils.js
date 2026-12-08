import { createContext, useContext } from 'react';

export const ACCESSIBILITY_STORAGE_KEY = 'civicconnect_accessibility_settings';

export const FONT_SCALE_MIN = 0.8;
export const FONT_SCALE_MAX = 1.4;
export const FONT_SCALE_STEP = 0.1;

export const LINE_HEIGHT_DEFAULT = 1.6;
export const LINE_HEIGHT_MAX = 2.35;
export const LINE_HEIGHT_STEP = 0.25;

export const LETTER_SPACING_DEFAULT = 0;
export const LETTER_SPACING_MAX = 0.12;
export const LETTER_SPACING_STEP = 0.03;

export const DEFAULT_SETTINGS = {
  fontScale: 1,
  lineHeight: LINE_HEIGHT_DEFAULT,
  letterSpacing: LETTER_SPACING_DEFAULT,
  highContrast: false,
  invertColors: false,
  grayscale: false,
  highlightLinks: false,
  removeImages: false,
  biggerCursor: false,
  readingGuide: false,
  theme: 'light', // 'light' | 'dark' | 'system'
  focusMode: false,
  hideAnimations: false
};

export const roundTo = (num, decimals = 2) => {
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
};

export const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

export function normalizeAccessibilitySettings(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }

  const fontScale =
    typeof raw.fontScale === 'number' && Number.isFinite(raw.fontScale)
      ? roundTo(clamp(raw.fontScale, FONT_SCALE_MIN, FONT_SCALE_MAX), 2)
      : DEFAULT_SETTINGS.fontScale;

  const lineHeight =
    typeof raw.lineHeight === 'number' && Number.isFinite(raw.lineHeight)
      ? roundTo(clamp(raw.lineHeight, LINE_HEIGHT_DEFAULT, LINE_HEIGHT_MAX), 2)
      : DEFAULT_SETTINGS.lineHeight;

  const letterSpacing =
    typeof raw.letterSpacing === 'number' && Number.isFinite(raw.letterSpacing)
      ? roundTo(clamp(raw.letterSpacing, LETTER_SPACING_DEFAULT, LETTER_SPACING_MAX), 2)
      : DEFAULT_SETTINGS.letterSpacing;

  const validThemes = ['light', 'dark', 'system'];
  const theme = validThemes.includes(raw.theme) ? raw.theme : DEFAULT_SETTINGS.theme;

  // Enforce mutual exclusivity between highContrast and invertColors
  const highContrast = Boolean(raw.highContrast);
  const invertColors = highContrast ? false : Boolean(raw.invertColors);

  return {
    fontScale,
    lineHeight,
    letterSpacing,
    highContrast,
    invertColors,
    grayscale: Boolean(raw.grayscale),
    highlightLinks: Boolean(raw.highlightLinks),
    removeImages: Boolean(raw.removeImages),
    biggerCursor: Boolean(raw.biggerCursor),
    readingGuide: Boolean(raw.readingGuide),
    theme,
    focusMode: Boolean(raw.focusMode),
    hideAnimations: Boolean(raw.hideAnimations)
  };
}

export const AccessibilityContext = createContext(null);

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}
