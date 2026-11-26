import React from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';

/**
 * ReportCard - Shows how to report on the 1930 cyber crime helpline.
 * Provides a tel: link for direct calling.
 */
export default function ReportCard({ lang = 'hi', onRestart }) {
  return (
    <div className="report-card" lang={lang === 'hi' ? 'hi' : 'en'}>
      <h2 className="report-title">📋 {t('reportTitle', lang)}</h2>
      <p className="report-info">{t('reportCall', lang)}</p>
      <p className="report-detail">{t('reportInfo', lang)}</p>

      <div className="report-actions">
        <BigButton
          href="tel:1930"
          label={t('callButton', lang)}
          color="red"
          icon="📞"
        />
        <BigButton
          onClick={onRestart}
          label={t('restartButton', lang)}
          color="gray"
          icon="↩️"
        />
      </div>
    </div>
  );
}
