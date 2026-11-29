import React from 'react';

/**
 * LanguageToggle - Two-segment pill control.
 * Segments: हिन्दी (hi) and EN (en).
 * Active segment is filled with ink color and white text.
 * No external assets, no emoji.
 */
export default function LanguageToggle({ lang, onToggle }) {
  function handleSegment(selected) {
    if (selected !== lang) {
      onToggle();
    }
  }

  return (
    <div
      className="language-toggle"
      role="group"
      aria-label="Language / भाषा"
    >
      <button
        type="button"
        className={`lang-seg${lang === 'hi' ? ' lang-active' : ''}`}
        onClick={() => handleSegment('hi')}
        aria-pressed={lang === 'hi'}
        lang="hi"
        aria-label="हिन्दी"
      >
        हिन्दी
      </button>
      <button
        type="button"
        className={`lang-seg${lang === 'en' ? ' lang-active' : ''}`}
        onClick={() => handleSegment('en')}
        aria-pressed={lang === 'en'}
        lang="en"
        aria-label="English"
      >
        EN
      </button>
    </div>
  );
}
