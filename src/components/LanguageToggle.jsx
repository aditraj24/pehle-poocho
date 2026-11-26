import React from 'react';
import { t } from '../i18n.js';

/**
 * LanguageToggle - Switches between Hindi and English.
 */
export default function LanguageToggle({ lang, onToggle }) {
  return (
    <button
      className="language-toggle"
      onClick={onToggle}
      aria-label={lang === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
      title={lang === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
    >
      {lang === 'hi' ? 'En' : 'हि'}
    </button>
  );
}
