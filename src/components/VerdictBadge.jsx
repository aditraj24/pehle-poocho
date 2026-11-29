import React from 'react';

/**
 * VerdictBadge — pill with uppercase caps label.
 * variant: 'fraud' | 'unsure' | 'none'
 * White text on verdict color background.
 */
export default function VerdictBadge({ variant = 'fraud', label }) {
  const colorClass = {
    fraud:  'verdict-badge-red',
    unsure: 'verdict-badge-orange',
    none:   'verdict-badge-blue',
  }[variant] || 'verdict-badge-red';

  return (
    <span className={`verdict-badge ${colorClass}`}>
      {label}
    </span>
  );
}
