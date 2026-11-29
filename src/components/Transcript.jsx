import React from 'react';

/**
 * Transcript — live speech transcript card with optional "AAP BOLE" label.
 * Uses aria-live="polite" for accessibility.
 */
export default function Transcript({ text, isInterim = false, lang = 'hi', showLabel = false }) {
  if (!text && !isInterim) return null;

  return (
    <div
      className={`transcript ${isInterim ? 'transcript-interim' : 'transcript-final'}`}
      aria-live="polite"
      aria-atomic="true"
      lang={lang === 'hi' ? 'hi' : 'en'}
      role="status"
    >
      {showLabel && (
        <span className="transcript-label" aria-hidden="true">
          {lang === 'hi' ? 'AAP BOLE' : 'YOU SAID'}
        </span>
      )}
      {text && <p className="transcript-text">{text}</p>}
      {isInterim && (
        <span className="transcript-dots" aria-hidden="true">
          <span /><span /><span />
        </span>
      )}
    </div>
  );
}
