/**
 * Icons.jsx — Inline SVG icon set for Pehle Poochho.
 * Stroke-only, round caps/joins, 24×24 viewBox.
 * All icons are aria-hidden by default (decorative).
 * No external assets, no emoji, no icon libraries.
 */

import React from 'react';

const defaults = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
  focusable: 'false',
};

function Icon({ size = 24, strokeWidth = 2, children, style, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
      className={className}
    >
      {children}
    </svg>
  );
}

/** Microphone */
export function MicIcon({ size = 24, strokeWidth = 2, style, className }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} style={style} className={className}>
      <path d="M12 2a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z" />
      <path d="M19 10a7 7 0 0 1-14 0" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="8"  y1="22" x2="16" y2="22" />
    </Icon>
  );
}

/** Shield with X cross — fraud warning */
export function ShieldCrossIcon({ size = 24, strokeWidth = 2, style, className }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} style={style} className={className}>
      <path d="M12 2l8 3v7c0 5-4 9-8 10C8 21 4 17 4 12V5l8-3z" />
      <line x1="9" y1="9" x2="15" y2="15" />
      <line x1="15" y1="9" x2="9" y2="15" />
    </Icon>
  );
}

/** Phone handset */
export function PhoneIcon({ size = 24, strokeWidth = 2, style, className }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} style={style} className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.59 1.25h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.81a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.73 16z" />
    </Icon>
  );
}

/** Circle with question mark */
export function HelpIcon({ size = 24, strokeWidth = 2, style, className }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} style={style} className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </Icon>
  );
}

/** Rounded square — Stop */
export function StopIcon({ size = 24, strokeWidth = 2, style, className }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} style={style} className={className}>
      <rect x="4" y="4" width="16" height="16" rx="3" ry="3" />
    </Icon>
  );
}

/** Speaker / volume */
export function SpeakerIcon({ size = 24, strokeWidth = 2, style, className }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} style={style} className={className}>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </Icon>
  );
}

/** Shield (simple, no cross — for TopBar) */
export function ShieldIcon({ size = 24, strokeWidth = 2, style, className }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} style={style} className={className}>
      <path d="M12 2l8 3v7c0 5-4 9-8 10C8 21 4 17 4 12V5l8-3z" />
    </Icon>
  );
}

/** Check mark — for VERDICT_NONE */
export function CheckIcon({ size = 24, strokeWidth = 2.5, style, className }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} style={style} className={className}>
      <polyline points="20 6 9 17 4 12" />
    </Icon>
  );
}
