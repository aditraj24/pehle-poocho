import React from 'react';

/**
 * Transcript - Shows live transcript text in large font.
 * Uses aria-live for accessibility.
 */
export default function Transcript({ text, isInterim = false, lang = 'hi' }) {
  if (!text) return null;

  return (
    <div
      className={`transcript ${isInterim ? 'transcript-interim' : 'transcript-final'}`}
      aria-live="polite"
      aria-atomic="true"
      lang={lang === 'hi' ? 'hi' : 'en'}
      role="status"
    >
      <p className="transcript-text">{text}</p>
      {isInterim && <span className="transcript-dots" aria-hidden="true">...</span>}
    </div>
  );
}
