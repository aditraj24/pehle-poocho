import React, { useState } from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';
import {
  buildWhatsAppLink,
  buildSmsLink,
  loadFamilyContact,
} from '../familyAlert.js';

/**
 * FamilyCard - Asks "Parivaar ko batayein?" with Haan/Nahi first.
 * If Haan, shows WhatsApp / SMS alert links (or demo card if no number saved).
 * Never sends automatically - user must tap the link.
 */
export default function FamilyCard({ lang = 'hi', onDone, onSettings }) {
  const [confirmed, setConfirmed] = useState(false);
  const contact = loadFamilyContact();
  const hasContact = contact && contact.phone;

  const whatsappLink = hasContact ? buildWhatsAppLink(contact.phone, lang) : null;
  const smsLink = hasContact ? buildSmsLink(contact.phone, lang) : null;

  if (!confirmed) {
    return (
      <div className="family-card" lang={lang === 'hi' ? 'hi' : 'en'}>
        <h2 className="family-title">👨‍👩‍👧 {t('familyAsk', lang)}</h2>
        <div className="confirm-buttons">
          <BigButton
            onClick={() => setConfirmed(true)}
            label={t('yesButton', lang)}
            color="green"
            icon="✅"
          />
          <BigButton
            onClick={onDone}
            label={t('noButton', lang)}
            color="red"
            icon="❌"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="family-card" lang={lang === 'hi' ? 'hi' : 'en'}>
      <h2 className="family-title">👨‍👩‍👧 {t('familyAsk', lang)}</h2>

      {hasContact ? (
        <div className="family-contact-info">
          <p className="family-name">
            {t('familyNameLabel', lang)}: <strong>{contact.name || '—'}</strong>
          </p>
          <p className="family-alert-info">{t('familyAlertSent', lang)}</p>

          <div className="family-links">
            {whatsappLink && (
              <BigButton
                href={whatsappLink}
                label={t('whatsappButton', lang)}
                color="green"
                icon="💬"
              />
            )}
            {smsLink && (
              <BigButton
                href={smsLink}
                label={t('smsButton', lang)}
                color="blue"
                icon="📱"
              />
            )}
          </div>
        </div>
      ) : (
        <div className="family-no-contact">
          <p className="family-demo-notice">{t('familyAlertDemo', lang)}</p>
          <div className="family-demo-card">
            <p><strong>{t('familyDemoName', lang)}</strong></p>
            <p>{t('familyDemoPhone', lang)}</p>
            <p className="family-demo-msg">{t('familyDemoMsg', lang)}</p>
          </div>
          <BigButton
            onClick={onSettings}
            label={t('noNumberSet', lang)}
            color="orange"
            icon="⚙️"
          />
        </div>
      )}

      <div className="family-done">
        <BigButton
          onClick={onDone}
          label={t('nextButton', lang)}
          color="gray"
          icon="➡️"
        />
      </div>
    </div>
  );
}
