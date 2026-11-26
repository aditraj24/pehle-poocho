import React from 'react';
import { t } from '../i18n.js';

/**
 * InstallHelpCard - Simple one-time dismissible Android Chrome "Add to home screen" guide.
 */
export default function InstallHelpCard({ lang = 'hi', onDismiss }) {
  return (
    <aside className="install-help-card" aria-label={t('installHelpTitle', lang)}>
      <h2 className="install-help-title">{t('installHelpTitle', lang)}</h2>
      <ol className="install-help-steps">
        <li>{t('installHelpStep1', lang)}</li>
        <li>{t('installHelpStep2', lang)}</li>
        <li>{t('installHelpStep3', lang)}</li>
      </ol>
      <button
        type="button"
        className="install-help-dismiss"
        onClick={onDismiss}
      >
        {t('installHelpDismiss', lang)}
      </button>
    </aside>
  );
}
