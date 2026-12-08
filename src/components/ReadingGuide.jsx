import { useState, useEffect } from 'react';
import { useAccessibility } from '../context/accessibilityUtils';

const checkIsTouchOnly = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
};

function ReadingGuide() {
  const { settings } = useAccessibility();
  const [isTouchOnly, setIsTouchOnly] = useState(checkIsTouchOnly);
  const [cursorY, setCursorY] = useState(null);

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
    if (!settings.readingGuide || isTouchOnly) return;

    let frameId = null;
    const handleMouseMove = (event) => {
      const nextY = event.clientY;
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        setCursorY(nextY);
      });
    };

    const handleMouseLeave = () => {
      setCursorY(null);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [settings.readingGuide, isTouchOnly]);

  if (!settings.readingGuide || isTouchOnly || cursorY === null) {
    return null;
  }

  return (
    <div
      className="a11y-reading-guide"
      style={{ transform: `translate3d(0, ${cursorY}px, 0)` }}
      aria-hidden="true"
    >
      <div className="a11y-reading-guide-line" />
    </div>
  );
}

export default ReadingGuide;
