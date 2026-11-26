import React from 'react';
import { t } from '../i18n.js';

/**
 * HoldReminder - Card reminding the user to put the caller on hold first.
 */
export default function HoldReminder({ lang = 'hi' }) {
  return (
    <div
      className="hold-reminder"
      role="note"
      lang={lang === 'hi' ? 'hi' : 'en'}
    >
      <h3 className="hold-title">{t('holdReminderTitle', lang)}</h3>
      <p className="hold-text">{t('holdReminder', lang)}</p>
    </div>
  );
}
