import React from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';

/**
 * VerdictCard - Shows the scam verdict with appropriate color, icon, and text.
 * Never relies on color alone: always includes icon + text label.
 */
export default function VerdictCard({
  verdict,
  lang = 'hi',
  onFamily,
  onReport,
  onRestart,
  onRepeat,
}) {
  const configs = {
    fraud: {
      className: 'verdict-fraud',
      icon: '🚨',
      labelKey: 'verdictFraudLabel',
      messageKey: 'verdictFraud',
    },
    unsure: {
      className: 'verdict-unsure',
      icon: '⚠️',
      labelKey: 'verdictUnsureLabel',
      messageKey: 'verdictUnsure',
    },
    none: {
      className: 'verdict-none',
      icon: 'ℹ️',
      labelKey: 'verdictNoneLabel',
      messageKey: 'verdictNone',
    },
  };

  const config = configs[verdict] || configs.none;

  return (
    <div
      className={`verdict-card ${config.className}`}
      role="alert"
      aria-live="assertive"
      lang={lang === 'hi' ? 'hi' : 'en'}
    >
      <div className="verdict-icon" aria-hidden="true">{config.icon}</div>
      <h2 className="verdict-label">{t(config.labelKey, lang)}</h2>
      <p className="verdict-message">{t(config.messageKey, lang)}</p>

      <div className="verdict-actions">
        {onRepeat && (
          <BigButton
            onClick={onRepeat}
            label={t('repeatButton', lang)}
            color="white"
            icon="🔊"
          />
        )}
        {verdict !== 'none' && onFamily && (
          <BigButton
            onClick={onFamily}
            label={t('familyAsk', lang)}
            color="blue"
            icon="👨‍👩‍👧"
          />
        )}
        {onReport && (
          <BigButton
            onClick={onReport}
            label={t('reportTitle', lang)}
            color="orange"
            icon="📋"
          />
        )}
        {onRestart && (
          <BigButton
            onClick={onRestart}
            label={t('restartButton', lang)}
            color="gray"
            icon="↩️"
          />
        )}
      </div>
    </div>
  );
}
