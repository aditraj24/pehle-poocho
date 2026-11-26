import React, { useState, useEffect } from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';
import {
  loadFamilyContact,
  saveFamilyContact,
  isValidIndianPhone,
} from '../familyAlert.js';

/**
 * SettingsPanel - Family contact, language, and bigger text settings.
 * Only name and phone saved to localStorage.
 */
export default function SettingsPanel({
  lang = 'hi',
  biggerText = false,
  onLangChange,
  onBiggerTextChange,
  onBack,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saved, setSaved] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    const contact = loadFamilyContact();
    if (contact) {
      setName(contact.name || '');
      setPhone(contact.phone || '');
    }
  }, []);

  function handleSave() {
    if (phone && !isValidIndianPhone(phone)) {
      setPhoneError(t('invalidPhone', lang));
      return;
    }
    setPhoneError('');
    saveFamilyContact(name, phone);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="settings-panel" lang={lang === 'hi' ? 'hi' : 'en'}>
      <h2 className="settings-title">⚙️ {t('settingsTitle', lang)}</h2>

      <div className="settings-section">
        <label className="settings-label" htmlFor="family-name">
          {t('familyNameLabel', lang)}
        </label>
        <input
          id="family-name"
          type="text"
          className="settings-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('familyNamePlaceholder', lang)}
        />
      </div>

      <div className="settings-section">
        <label className="settings-label" htmlFor="family-phone">
          {t('familyPhoneLabel', lang)}
        </label>
        <input
          id="family-phone"
          type="tel"
          className="settings-input"
          value={phone}
          onChange={(e) => { setPhone(e.target.value); setPhoneError(''); }}
          placeholder="9876543210"
          inputMode="tel"
        />
        <p className="settings-hint">{t('phoneHint', lang)}</p>
        {phoneError && <p className="settings-error" role="alert">{phoneError}</p>}
      </div>

      <BigButton
        onClick={handleSave}
        label={saved ? t('savedMessage', lang) : t('saveButton', lang)}
        color={saved ? 'green' : 'blue'}
        icon={saved ? '✅' : '💾'}
      />

      <div className="settings-divider" />

      <div className="settings-section">
        <label className="settings-label">{t('languageLabel', lang)}</label>
        <div className="settings-toggle-row">
          <button
            className={`settings-lang-btn ${lang === 'hi' ? 'active' : ''}`}
            onClick={() => onLangChange('hi')}
            aria-pressed={lang === 'hi'}
          >
            हिंदी
          </button>
          <button
            className={`settings-lang-btn ${lang === 'en' ? 'active' : ''}`}
            onClick={() => onLangChange('en')}
            aria-pressed={lang === 'en'}
          >
            English
          </button>
        </div>
      </div>

      <div className="settings-section">
        <label className="settings-label">{t('biggerTextLabel', lang)}</label>
        <div className="settings-toggle-row">
          <button
            className={`settings-lang-btn ${biggerText ? 'active' : ''}`}
            onClick={() => onBiggerTextChange(!biggerText)}
            aria-pressed={biggerText}
          >
            {biggerText ? t('toggleOn', lang) : t('toggleOff', lang)}
          </button>
        </div>
      </div>

      <div className="settings-back">
        <BigButton
          onClick={onBack}
          label={t('backButton', lang)}
          color="gray"
          icon="↩️"
        />
      </div>
    </div>
  );
}
