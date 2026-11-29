import React from 'react';

/**
 * BigButton — large accessible button for Pehle Poochho.
 *
 * Props:
 *   color      — 'green' | 'red' | 'orange' | 'blue' | 'gray' | 'white' (solid variants)
 *   variant    — 'solid' (default) | 'outline' | 'ghost'
 *   icon       — string (legacy emoji) or React element (SVG icon component)
 *   label      — button text
 *   height     — override min-height in px (number)
 *   fontSize   — override font-size as CSS string e.g. "36px"
 *   href       — renders as <a> if set
 *   ariaLabel  — accessible label override
 *   className  — extra classes
 *   disabled, type, onClick — standard
 */
export default function BigButton({
  onClick,
  label,
  color = 'green',
  variant = 'solid',
  disabled = false,
  icon = null,
  ariaLabel = null,
  className = '',
  type = 'button',
  href = null,
  height = null,
  fontSize = null,
}) {
  /* Build CSS class from color + variant */
  function colorClass() {
    if (variant === 'outline') {
      const outlineMap = {
        green:  'btn-outline-green',
        red:    'btn-outline-red',
        orange: 'btn-outline-orange',
        blue:   'btn-outline-green', // fall back to green outline style (blue outline not in spec)
        gray:   'btn-ghost',
        white:  'btn-white',
      };
      return outlineMap[color] || 'btn-outline-green';
    }
    if (variant === 'ghost') {
      return 'btn-ghost';
    }
    // solid
    const solidMap = {
      green:  'btn-green',
      red:    'btn-red',
      orange: 'btn-orange',
      blue:   'btn-blue',
      gray:   'btn-gray',
      white:  'btn-white',
    };
    return solidMap[color] || 'btn-green';
  }

  const btnClass = `big-button ${colorClass()} ${className}`.trim();

  const inlineStyle = {};
  if (height)   inlineStyle.minHeight = `${height}px`;
  if (fontSize) inlineStyle.fontSize  = fontSize;

  const iconNode = icon ? (
    <span className="btn-icon" aria-hidden="true">{icon}</span>
  ) : null;

  if (href) {
    return (
      <a
        href={href}
        className={btnClass}
        aria-label={ariaLabel || label}
        role="button"
        target="_blank"
        rel="noopener noreferrer"
        style={inlineStyle}
      >
        {iconNode}
        <span className="btn-label">{label}</span>
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={btnClass}
      disabled={disabled}
      aria-label={ariaLabel || label}
      style={inlineStyle}
    >
      {iconNode}
      <span className="btn-label">{label}</span>
    </button>
  );
}
