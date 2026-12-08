import { useState, useEffect, useCallback } from 'react';
import {
  ACCESSIBILITY_STORAGE_KEY,
  FONT_SCALE_MIN,
  FONT_SCALE_MAX,
  FONT_SCALE_STEP,
  LINE_HEIGHT_DEFAULT,
  LINE_HEIGHT_MAX,
  LINE_HEIGHT_STEP,
  LETTER_SPACING_DEFAULT,
  LETTER_SPACING_MAX,
  LETTER_SPACING_STEP,
  DEFAULT_SETTINGS,
  roundTo,
  clamp,
  normalizeAccessibilitySettings,
  AccessibilityContext
} from './accessibilityUtils';

const getInitialSettings = () => {
  try {
    const saved = localStorage.getItem(ACCESSIBILITY_STORAGE_KEY);
    if (!saved) return { ...DEFAULT_SETTINGS };
    return normalizeAccessibilitySettings(JSON.parse(saved));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

const getSystemDarkPreference = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const getSystemReducedMotionPreference = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(getInitialSettings);
  const [systemPrefersDark, setSystemPrefersDark] = useState(getSystemDarkPreference);
  const [systemPrefersReducedMotion, setSystemPrefersReducedMotion] = useState(
    getSystemReducedMotionPreference
  );

  // Listen for OS theme & reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const colorMedia = window.matchMedia('(prefers-color-scheme: dark)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleColorChange = (event) => setSystemPrefersDark(event.matches);
    const handleMotionChange = (event) => setSystemPrefersReducedMotion(event.matches);

    if (colorMedia.addEventListener) {
      colorMedia.addEventListener('change', handleColorChange);
      motionMedia.addEventListener('change', handleMotionChange);
    } else {
      colorMedia.addListener(handleColorChange);
      motionMedia.addListener(handleMotionChange);
    }

    return () => {
      if (colorMedia.removeEventListener) {
        colorMedia.removeEventListener('change', handleColorChange);
        motionMedia.removeEventListener('change', handleMotionChange);
      } else {
        colorMedia.removeListener(handleColorChange);
        motionMedia.removeListener(handleMotionChange);
      }
    };
  }, []);

  const resolvedTheme =
    settings.theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : settings.theme;

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [settings]);

  // Apply CSS variables & data attributes to <html>
  useEffect(() => {
    const root = document.documentElement;

    root.style.setProperty('--a11y-font-scale', String(settings.fontScale));
    root.style.setProperty('--a11y-line-height', String(settings.lineHeight));
    root.style.setProperty('--a11y-letter-spacing', `${settings.letterSpacing}em`);

    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-contrast', settings.highContrast ? 'high' : 'normal');
    root.setAttribute('data-invert', String(settings.invertColors));
    root.setAttribute('data-grayscale', String(settings.grayscale));
    root.setAttribute('data-highlight-links', String(settings.highlightLinks));
    root.setAttribute('data-hide-images', String(settings.removeImages));
    root.setAttribute('data-big-cursor', String(settings.biggerCursor));
    root.setAttribute('data-focus-mode', String(settings.focusMode));
    root.setAttribute('data-reduce-motion', String(settings.hideAnimations));
  }, [settings, resolvedTheme]);

  // Text & spacing actions
  const increaseText = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      fontScale: roundTo(clamp(prev.fontScale + FONT_SCALE_STEP, FONT_SCALE_MIN, FONT_SCALE_MAX), 2)
    }));
  }, []);

  const decreaseText = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      fontScale: roundTo(clamp(prev.fontScale - FONT_SCALE_STEP, FONT_SCALE_MIN, FONT_SCALE_MAX), 2)
    }));
  }, []);

  const resetText = useCallback(() => {
    setSettings((prev) => ({ ...prev, fontScale: DEFAULT_SETTINGS.fontScale }));
  }, []);

  const increaseLineHeight = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      lineHeight: roundTo(
        clamp(prev.lineHeight + LINE_HEIGHT_STEP, LINE_HEIGHT_DEFAULT, LINE_HEIGHT_MAX),
        2
      )
    }));
  }, []);

  const resetLineHeight = useCallback(() => {
    setSettings((prev) => ({ ...prev, lineHeight: LINE_HEIGHT_DEFAULT }));
  }, []);

  const increaseLetterSpacing = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      letterSpacing: roundTo(
        clamp(prev.letterSpacing + LETTER_SPACING_STEP, LETTER_SPACING_DEFAULT, LETTER_SPACING_MAX),
        2
      )
    }));
  }, []);

  const resetLetterSpacing = useCallback(() => {
    setSettings((prev) => ({ ...prev, letterSpacing: LETTER_SPACING_DEFAULT }));
  }, []);

  // Mutually exclusive High Contrast & Invert Colors
  const toggleHighContrast = useCallback(() => {
    setSettings((prev) => {
      const next = !prev.highContrast;
      return {
        ...prev,
        highContrast: next,
        invertColors: next ? false : prev.invertColors
      };
    });
  }, []);

  const toggleInvertColors = useCallback(() => {
    setSettings((prev) => {
      const next = !prev.invertColors;
      return {
        ...prev,
        invertColors: next,
        highContrast: next ? false : prev.highContrast
      };
    });
  }, []);

  // Independent toggles
  const toggleGrayscale = useCallback(() => {
    setSettings((prev) => ({ ...prev, grayscale: !prev.grayscale }));
  }, []);

  const toggleHighlightLinks = useCallback(() => {
    setSettings((prev) => ({ ...prev, highlightLinks: !prev.highlightLinks }));
  }, []);

  const toggleRemoveImages = useCallback(() => {
    setSettings((prev) => ({ ...prev, removeImages: !prev.removeImages }));
  }, []);

  const toggleBiggerCursor = useCallback(() => {
    setSettings((prev) => ({ ...prev, biggerCursor: !prev.biggerCursor }));
  }, []);

  const toggleReadingGuide = useCallback(() => {
    setSettings((prev) => ({ ...prev, readingGuide: !prev.readingGuide }));
  }, []);

  const setTheme = useCallback((themeValue) => {
    if (!['light', 'dark', 'system'].includes(themeValue)) return;
    setSettings((prev) => ({ ...prev, theme: themeValue }));
  }, []);

  const toggleFocusMode = useCallback(() => {
    setSettings((prev) => ({ ...prev, focusMode: !prev.focusMode }));
  }, []);

  const toggleHideAnimations = useCallback(() => {
    setSettings((prev) => ({ ...prev, hideAnimations: !prev.hideAnimations }));
  }, []);

  const resetAll = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS });
  }, []);

  const value = {
    settings,
    resolvedTheme,
    systemPrefersDark,
    systemPrefersReducedMotion,
    increaseText,
    decreaseText,
    resetText,
    increaseLineHeight,
    resetLineHeight,
    increaseLetterSpacing,
    resetLetterSpacing,
    toggleHighContrast,
    toggleInvertColors,
    toggleGrayscale,
    toggleHighlightLinks,
    toggleRemoveImages,
    toggleBiggerCursor,
    toggleReadingGuide,
    setTheme,
    toggleFocusMode,
    toggleHideAnimations,
    resetAll
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}
