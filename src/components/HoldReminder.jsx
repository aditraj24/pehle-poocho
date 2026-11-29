import React from 'react';
import { t } from '../i18n.js';

/**
 * HoldReminder - Card reminding the user to put the caller on hold first.
 * Blue card per design spec. Phone icon inline SVG (no external assets).
 */
export default function HoldReminder({ lang = 'hi' }) {
  return (
    <div
      className="hold-reminder"
      role="note"
      lang={lang === 'hi' ? 'hi' : 'en'}
    >
      {/* Phone icon — inline SVG, 30px, blue */}
      <span className="hold-reminder-icon" aria-hidden="true">
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.59 1.25h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.81a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.73 16z" />
        </svg>
      </span>

      <div className="hold-reminder-body">
        <p className="hold-title" lang={lang === 'hi' ? 'hi' : 'en'}>
          {lang === 'hi' ? 'Call par hain?' : 'On a call?'}
        </p>
        <p className="hold-text" lang={lang === 'hi' ? 'hi' : 'en'}>
          {lang === 'hi'
            ? 'Caller ko hold par rakhiye, phir yahan bolein.'
            : 'Put the caller on hold, then speak here.'}
        </p>
      </div>
    </div>
  );
}
