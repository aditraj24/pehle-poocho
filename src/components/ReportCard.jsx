import React from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';
import { PhoneIcon } from './Icons.jsx';

/**
 * ReportCard — 1930 cyber crime helpline info card + call button.
 */
export default function ReportCard({ lang = 'hi', onRestart }) {
  return (
    <div className="report-card" lang={lang === 'hi' ? 'hi' : 'en'}>
      <h2 className="report-title">{t('reportTitle', lang)}</h2>

      {/* 1930 info card */}
      <div className="report-1930-card">
        <p className="report-1930-text">
          {lang === 'hi'
            ? 'Shikayat ke liye\n1930 par call karein'
            : 'To report,\ncall 1930'}
        </p>
        <p className="report-detail">{t('reportInfo', lang)}</p>
      </div>

      <div className="report-actions">
        <BigButton
          href="tel:1930"
          label={lang === 'hi' ? 'Call 1930' : 'Call 1930'}
          color="blue"
          icon={<PhoneIcon size={22} />}
          height={72}
          fontSize="26px"
        />
      </div>

      <hr className="section-divider" />

      <div className="report-actions">
        <BigButton
          onClick={onRestart}
          label={t('restartButton', lang)}
          color="gray"
          variant="ghost"
          height={52}
        />
      </div>
    </div>
  );
}
