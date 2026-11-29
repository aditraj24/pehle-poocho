import React from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';
import { ShieldCrossIcon, HelpIcon, CheckIcon, SpeakerIcon } from './Icons.jsx';

/**
 * VerdictCard — shows fraud / unsure / none verdict.
 * Uses SVG icons, badge, reasons card, and action buttons.
 * Never relies on color alone: icon + text label on every verdict.
 */
export default function VerdictCard({
  verdict,
  reasons = [],
  lang = 'hi',
  onFamily,
  onReport,
  onRestart,
  onRepeat,
  onExplain,
}) {
  const configs = {
    fraud: {
      circleClass: 'verdict-circle-red',
      badgeClass:  'verdict-badge-red',
      Icon: ShieldCrossIcon,
      iconSize: 60,
      badgeText: 'FRAUD',
      headline: lang === 'hi' ? 'Yeh fraud hai.' : 'This is fraud.',
      subhead:  lang === 'hi' ? 'Paisa mat bhejiye.\nCall kaat dijiye.' : 'Do not send money.\nHang up the call.',
      messageKey: 'verdictFraud',
    },
    unsure: {
      circleClass: 'verdict-circle-orange',
      badgeClass:  'verdict-badge-orange',
      Icon: HelpIcon,
      iconSize: 52,
      badgeText: 'PAKKA NAHI',
      headline: lang === 'hi' ? 'Pakka nahi hai.' : 'Not sure.',
      subhead:  lang === 'hi' ? 'Abhi paisa mat bhejiye.' : 'Do not send money yet.',
      messageKey: 'verdictUnsure',
    },
    none: {
      circleClass: 'verdict-circle-blue',
      badgeClass:  'verdict-badge-blue',
      Icon: CheckIcon,
      iconSize: 52,
      badgeText: 'SAF',
      headline: lang === 'hi' ? 'Fraud ke nishaan nahi.' : 'No fraud signs.',
      subhead:  lang === 'hi' ? 'Phir bhi OTP ya paisa mat dijiye.' : 'Still never share OTP or money.',
      messageKey: 'verdictNone',
    },
  };

  const c = configs[verdict] || configs.none;
  const { Icon } = c;

  return (
    <div
      className="verdict-card"
      role="alert"
      aria-live="assertive"
      lang={lang === 'hi' ? 'hi' : 'en'}
    >
      {/* Icon circle + badge */}
      <div className="verdict-header">
        <div className={`verdict-circle ${c.circleClass}`} aria-hidden="true">
          <Icon size={c.iconSize} strokeWidth={2} />
        </div>
        <span className={`verdict-badge ${c.badgeClass}`}>{c.badgeText}</span>
        <h2 className="verdict-headline">{c.headline}</h2>
        {c.subhead && (
          <p className="verdict-subhead">
            {c.subhead.split('\n').map((line, i) => (
              <span key={i}>{line}{i === 0 && <br />}</span>
            ))}
          </p>
        )}
      </div>

      {/* Reasons / Kyon card */}
      {reasons.length > 0 && (
        <div className="verdict-kyon-card">
          <p className="verdict-kyon-title">{t('reasonsHeading', lang)}</p>
          <ul className="verdict-reasons">
            {reasons.map((r) => (
              <li key={r.group} className="verdict-reason-item">
                {r[lang] || r.hi}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Rule of thumb for fraud */}
      {verdict === 'fraud' && (
        <p className="verdict-rule-of-thumb">{t('ruleOfThumb', lang)}</p>
      )}

      {/* Action buttons */}
      <div className="verdict-actions">
        {reasons.length > 0 && onExplain && (
          <BigButton
            onClick={onExplain}
            label={t('whyButton', lang)}
            color="gray"
            variant="ghost"
            height={52}
          />
        )}
        {onRepeat && (
          <BigButton
            onClick={onRepeat}
            label={t('repeatButton', lang)}
            color="gray"
            variant="ghost"
            icon={<SpeakerIcon size={20} />}
            height={52}
          />
        )}
        {verdict !== 'none' && onFamily && (
          <BigButton
            onClick={onFamily}
            label={t('familyAsk', lang)}
            color="green"
            height={68}
          />
        )}
        {onReport && (
          <BigButton
            onClick={onReport}
            label={t('reportTitle', lang)}
            color="blue"
            variant="outline"
            height={64}
          />
        )}
        {onRestart && (
          <BigButton
            onClick={onRestart}
            label={t('restartButton', lang)}
            color="gray"
            height={52}
          />
        )}
      </div>
    </div>
  );
}
