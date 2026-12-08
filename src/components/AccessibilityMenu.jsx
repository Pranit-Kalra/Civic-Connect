import { useState, useEffect } from 'react';
import {
  useAccessibility,
  FONT_SCALE_MIN,
  FONT_SCALE_MAX,
  LINE_HEIGHT_DEFAULT,
  LINE_HEIGHT_MAX,
  LETTER_SPACING_DEFAULT,
  LETTER_SPACING_MAX
} from '../context/accessibilityUtils';

const checkIsTouchOnly = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
};

function AccessibilityMenu() {
  const {
    settings,
    resolvedTheme,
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
  } = useAccessibility();

  const [isOpen, setIsOpen] = useState(false);
  const [isTouchOnly, setIsTouchOnly] = useState(checkIsTouchOnly);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(hover: none) and (pointer: coarse)');
    const handleChange = (event) => setIsTouchOnly(event.matches);
    if (media.addEventListener) {
      media.addEventListener('change', handleChange);
    } else {
      media.addListener(handleChange);
    }
    return () => {
      if (media.removeEventListener) {
        media.removeEventListener('change', handleChange);
      } else {
        media.removeListener(handleChange);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const activeFeatureCount = [
    settings.fontScale !== 1,
    settings.lineHeight !== LINE_HEIGHT_DEFAULT,
    settings.letterSpacing !== LETTER_SPACING_DEFAULT,
    settings.highContrast,
    settings.invertColors,
    settings.grayscale,
    settings.highlightLinks,
    settings.removeImages,
    settings.biggerCursor,
    settings.readingGuide && !isTouchOnly,
    settings.theme !== 'light',
    settings.focusMode,
    settings.hideAnimations
  ].filter(Boolean).length;

  return (
    <>
      <button
        type="button"
        className="a11y-fab-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="a11y-settings-panel"
        aria-label="Open Visual Accessibility and Display Settings"
      >
        <span className="a11y-preserve-visual" aria-hidden="true">♿</span>
        <span className="a11y-fab-label">Accessibility</span>
        {activeFeatureCount > 0 && (
          <span className="a11y-fab-count" aria-label={`${activeFeatureCount} active settings`}>
            {activeFeatureCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="a11y-panel-backdrop"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {isOpen && (
        <aside
          id="a11y-settings-panel"
          className="a11y-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Visual Accessibility and Display Settings"
        >
          <div className="a11y-panel-header">
            <div>
              <h2>Accessibility & Display</h2>
              <p>Customize readability, contrast, and theme preferences.</p>
            </div>
            <button
              type="button"
              className="a11y-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close accessibility settings"
            >
              ✕
            </button>
          </div>

          <div className="a11y-panel-body">
            {/* Theme & Display Modes */}
            <section className="a11y-section">
              <h3 className="a11y-section-title">Display & Theme</h3>

              <div className="a11y-theme-group" role="group" aria-label="Theme selection">
                <button
                  type="button"
                  className={`a11y-theme-btn ${settings.theme === 'light' ? 'active' : ''}`}
                  onClick={() => setTheme('light')}
                  aria-pressed={settings.theme === 'light'}
                >
                  ☀️ Light
                </button>
                <button
                  type="button"
                  className={`a11y-theme-btn ${settings.theme === 'dark' ? 'active' : ''}`}
                  onClick={() => setTheme('dark')}
                  aria-pressed={settings.theme === 'dark'}
                >
                  🌙 Dark
                </button>
                <button
                  type="button"
                  className={`a11y-theme-btn ${settings.theme === 'system' ? 'active' : ''}`}
                  onClick={() => setTheme('system')}
                  aria-pressed={settings.theme === 'system'}
                >
                  💻 System
                </button>
              </div>
              {settings.theme === 'system' && (
                <p className="a11y-helper-note">
                  Following OS preference (currently <strong>{resolvedTheme}</strong>)
                </p>
              )}

              <div className="a11y-toggle-grid" style={{ marginTop: '0.65rem' }}>
                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.focusMode ? 'active' : ''}`}
                  onClick={toggleFocusMode}
                  aria-pressed={settings.focusMode}
                >
                  <span>🎯 Focus Mode</span>
                  <span className="a11y-state-pill">{settings.focusMode ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.hideAnimations ? 'active' : ''}`}
                  onClick={toggleHideAnimations}
                  aria-pressed={settings.hideAnimations}
                >
                  <span>⏸️ Hide Animations</span>
                  <span className="a11y-state-pill">{settings.hideAnimations ? 'On' : 'Off'}</span>
                </button>
              </div>
              {systemPrefersReducedMotion && (
                <p className="a11y-helper-note">
                  OS reduced-motion preference is active.
                </p>
              )}
            </section>

            {/* Text & Spacing */}
            <section className="a11y-section">
              <h3 className="a11y-section-title">Text & Spacing</h3>

              <div className="a11y-stepper-row">
                <span className="a11y-control-label">
                  Text Size <strong>({Math.round(settings.fontScale * 100)}%)</strong>
                </span>
                <div className="a11y-stepper-actions">
                  <button
                    type="button"
                    className="a11y-step-btn"
                    onClick={decreaseText}
                    disabled={settings.fontScale <= FONT_SCALE_MIN}
                    aria-label="Decrease text size"
                  >
                    -A
                  </button>
                  <button
                    type="button"
                    className="a11y-step-btn"
                    onClick={resetText}
                    disabled={settings.fontScale === 1}
                    aria-label="Reset text size"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    className="a11y-step-btn"
                    onClick={increaseText}
                    disabled={settings.fontScale >= FONT_SCALE_MAX}
                    aria-label="Increase text size"
                  >
                    +A
                  </button>
                </div>
              </div>

              <div className="a11y-stepper-row">
                <span className="a11y-control-label">
                  Line Height <strong>({settings.lineHeight.toFixed(2)})</strong>
                </span>
                <div className="a11y-stepper-actions">
                  <button
                    type="button"
                    className="a11y-step-btn"
                    onClick={increaseLineHeight}
                    disabled={settings.lineHeight >= LINE_HEIGHT_MAX}
                    aria-label="Increase line height"
                  >
                    + Line
                  </button>
                  <button
                    type="button"
                    className="a11y-step-btn"
                    onClick={resetLineHeight}
                    disabled={settings.lineHeight === LINE_HEIGHT_DEFAULT}
                    aria-label="Reset line height"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="a11y-stepper-row">
                <span className="a11y-control-label">
                  Letter Spacing <strong>({settings.letterSpacing.toFixed(2)}em)</strong>
                </span>
                <div className="a11y-stepper-actions">
                  <button
                    type="button"
                    className="a11y-step-btn"
                    onClick={increaseLetterSpacing}
                    disabled={settings.letterSpacing >= LETTER_SPACING_MAX}
                    aria-label="Increase letter spacing"
                  >
                    + Space
                  </button>
                  <button
                    type="button"
                    className="a11y-step-btn"
                    onClick={resetLetterSpacing}
                    disabled={settings.letterSpacing === LETTER_SPACING_DEFAULT}
                    aria-label="Reset letter spacing"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </section>

            {/* Visual & Reading Tools */}
            <section className="a11y-section">
              <h3 className="a11y-section-title">Visual & Reading Tools</h3>

              <div className="a11y-toggle-grid">
                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.highContrast ? 'active' : ''}`}
                  onClick={toggleHighContrast}
                  aria-pressed={settings.highContrast}
                >
                  <span>◐ High Contrast</span>
                  <span className="a11y-state-pill">{settings.highContrast ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.invertColors ? 'active' : ''}`}
                  onClick={toggleInvertColors}
                  aria-pressed={settings.invertColors}
                >
                  <span>🔄 Invert Colors</span>
                  <span className="a11y-state-pill">{settings.invertColors ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.grayscale ? 'active' : ''}`}
                  onClick={toggleGrayscale}
                  aria-pressed={settings.grayscale}
                >
                  <span>🎞️ Grayscale</span>
                  <span className="a11y-state-pill">{settings.grayscale ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.highlightLinks ? 'active' : ''}`}
                  onClick={toggleHighlightLinks}
                  aria-pressed={settings.highlightLinks}
                >
                  <span>🔗 Highlight Links</span>
                  <span className="a11y-state-pill">{settings.highlightLinks ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.removeImages ? 'active' : ''}`}
                  onClick={toggleRemoveImages}
                  aria-pressed={settings.removeImages}
                >
                  <span>🖼️ Remove Images</span>
                  <span className="a11y-state-pill">{settings.removeImages ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.biggerCursor ? 'active' : ''}`}
                  onClick={toggleBiggerCursor}
                  aria-pressed={settings.biggerCursor}
                >
                  <span>🖱️ Bigger Cursor</span>
                  <span className="a11y-state-pill">{settings.biggerCursor ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  className={`a11y-toggle-btn ${settings.readingGuide && !isTouchOnly ? 'active' : ''}`}
                  onClick={toggleReadingGuide}
                  disabled={isTouchOnly}
                  aria-pressed={settings.readingGuide && !isTouchOnly}
                >
                  <span>📏 Reading Guide</span>
                  <span className="a11y-state-pill">
                    {isTouchOnly ? 'N/A' : settings.readingGuide ? 'On' : 'Off'}
                  </span>
                </button>
              </div>

              {(settings.highContrast || settings.invertColors) && (
                <p className="a11y-helper-note">
                  High Contrast and Invert Colors are mutually exclusive.
                </p>
              )}
              {isTouchOnly && (
                <p className="a11y-helper-note">
                  Reading Guide is disabled on touch-only devices.
                </p>
              )}
            </section>
          </div>

          <div className="a11y-panel-footer">
            <button
              type="button"
              className="a11y-reset-all-btn"
              onClick={resetAll}
              disabled={activeFeatureCount === 0}
            >
              ↺ Reset All Accessibility Settings
            </button>
          </div>
        </aside>
      )}
    </>
  );
}

export default AccessibilityMenu;
