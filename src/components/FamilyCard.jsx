import React, { useState } from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';
import { PhoneIcon } from './Icons.jsx';
import {
  buildWhatsAppLink,
  buildSmsLink,
  loadFamilyContact,
} from '../familyAlert.js';

/**
 * FamilyCard — confirm then show WhatsApp / SMS alert links.
 * Never sends automatically. User must tap the link.
 */
export default function FamilyCard({ lang = 'hi', onDone, onSettings }) {
  const [confirmed, setConfirmed] = useState(false);
  const contact = loadFamilyContact();
  const hasContact = contact && contact.phone;

  const whatsappLink = hasContact ? buildWhatsAppLink(contact.phone, lang) : null;
  const smsLink      = hasContact ? buildSmsLink(contact.phone, lang) : null;

  if (!confirmed) {
    return (
      <div className="family-card" lang={lang === 'hi' ? 'hi' : 'en'}>
        <h2 className="family-title">{t('familyAsk', lang)}</h2>
        <div className="confirm-buttons">
          <BigButton onClick={() => setConfirmed(true)} label={t('yesButton', lang)} color="green" height={68} />
          <BigButton onClick={onDone}                   label={t('noButton', lang)}  color="gray"  height={68} variant="outline" />
        </div>
      </div>
    );
  }

  return (
    <div className="family-card" lang={lang === 'hi' ? 'hi' : 'en'}>
      <h2 className="family-title">{t('familyAsk', lang)}</h2>

      {hasContact ? (
        <div className="family-contact-info">
          {/* Message preview */}
          <div className="family-preview-card">
            <p className="family-preview-label">
              {lang === 'hi' ? `MESSAGE — ${contact.name || ''}` : `MESSAGE TO ${contact.name || ''}`}
            </p>
            <p className="family-preview-msg">{t('familyDemoMsg', lang)}</p>
          </div>

          <div className="family-links">
            {whatsappLink && (
              <BigButton
                href={whatsappLink}
                label={t('whatsappButton', lang)}
                color="green"
                height={68}
              />
            )}
            {smsLink && (
              <BigButton
                href={smsLink}
                label={t('smsButton', lang)}
                color="green"
                variant="outline"
                height={68}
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
            color="blue"
            variant="outline"
          />
        </div>
      )}

      <div className="family-done">
        <BigButton onClick={onDone} label={t('nextButton', lang)} color="gray" height={52} />
      </div>
    </div>
  );
}
