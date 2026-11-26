import React from 'react';

/**
 * BigButton - Large, accessible button for senior citizens.
 * Minimum 72px height, large text, high contrast.
 */
export default function BigButton({
  onClick,
  label,
  color = 'green',
  disabled = false,
  icon = null,
  ariaLabel = null,
  className = '',
  type = 'button',
  href = null,
}) {
  const colorMap = {
    green: 'btn-green',
    red: 'btn-red',
    orange: 'btn-orange',
    blue: 'btn-blue',
    gray: 'btn-gray',
    white: 'btn-white',
  };

  const btnClass = `big-button ${colorMap[color] || 'btn-green'} ${className}`.trim();

  if (href) {
    return (
      <a
        href={href}
        className={btnClass}
        aria-label={ariaLabel || label}
        role="button"
        target="_blank"
        rel="noopener noreferrer"
      >
        {icon && <span className="btn-icon" aria-hidden="true">{icon}</span>}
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
    >
      {icon && <span className="btn-icon" aria-hidden="true">{icon}</span>}
      <span className="btn-label">{label}</span>
    </button>
  );
}
