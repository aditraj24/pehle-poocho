/**
 * familyAlert.js - Alert message builder for family members.
 * Builds WhatsApp (wa.me) and SMS links with pre-filled text.
 * Never sends anything automatically - user must tap the link.
 */

/**
 * Build the alert message text.
 * @param {string} lang - 'hi' or 'en'
 * @returns {string}
 */
export function buildAlertText(lang = 'hi') {
  if (lang === 'en') {
    return 'Papa/Mummy just got a suspected fraud call. They have not sent money. Please call them right away.';
  }
  return 'पापा/मम्मी को अभी एक fraud call आई है। उन्होंने पैसा नहीं भेजा। कृपया उन्हें फ़ोन करें।';
}

/**
 * Normalize a phone number for Indian format.
 * Accepts: 9876543210, +919876543210, 919876543210, 09876543210
 * Returns: 919876543210 (for wa.me) or null if invalid
 */
export function normalizePhoneNumber(phone) {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, '');

  if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  if (digits.length === 10) {
    digits = '91' + digits;
  }

  if (digits.length === 12 && digits.startsWith('91') && /^91[6-9]\d{9}$/.test(digits)) {
    return digits;
  }

  return null;
}

/**
 * Validate a 10-digit Indian mobile number (optional +91).
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidIndianPhone(phone) {
  if (!phone) return false;
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) return true;
  if (digits.length === 12 && /^91[6-9]\d{9}$/.test(digits)) return true;
  return false;
}

/**
 * Build a WhatsApp link.
 * @param {string} phone - Phone number (10 digits or with +91)
 * @param {string} lang - 'hi' or 'en'
 * @returns {string|null}
 */
export function buildWhatsAppLink(phone, lang = 'hi') {
  const normalized = normalizePhoneNumber(phone);
  if (!normalized) return null;
  const text = encodeURIComponent(buildAlertText(lang));
  return `https://wa.me/${normalized}?text=${text}`;
}

/**
 * Build an SMS link.
 * @param {string} phone - Phone number
 * @param {string} lang - 'hi' or 'en'
 * @returns {string|null}
 */
export function buildSmsLink(phone, lang = 'hi') {
  const normalized = normalizePhoneNumber(phone);
  if (!normalized) return null;
  const text = encodeURIComponent(buildAlertText(lang));
  return `sms:+${normalized}?body=${text}`;
}

/**
 * Load saved family contact from localStorage.
 * Only name and phone number are stored - no audio or transcripts.
 * @returns {{ name: string, phone: string } | null}
 */
export function loadFamilyContact() {
  try {
    const data = localStorage.getItem('pehle-poochho-family');
    if (!data) return null;
    const parsed = JSON.parse(data);
    return {
      name: parsed.name || '',
      phone: parsed.phone || '',
    };
  } catch {
    return null;
  }
}

/**
 * Save family contact to localStorage.
 * @param {string} name
 * @param {string} phone
 */
export function saveFamilyContact(name, phone) {
  try {
    localStorage.setItem('pehle-poochho-family', JSON.stringify({ name, phone }));
  } catch {
    // localStorage not available - silently fail
  }
}

/**
 * Load language preference from localStorage.
 * @returns {string} 'hi' or 'en'
 */
export function loadLanguage() {
  try {
    return localStorage.getItem('pehle-poochho-lang') || 'hi';
  } catch {
    return 'hi';
  }
}

/**
 * Save language preference to localStorage.
 * @param {string} lang - 'hi' or 'en'
 */
export function saveLanguage(lang) {
  try {
    localStorage.setItem('pehle-poochho-lang', lang);
  } catch {
    // silently fail
  }
}

/**
 * Load bigger text preference from localStorage.
 * @returns {boolean}
 */
export function loadBiggerText() {
  try {
    return localStorage.getItem('pehle-poochho-bigtext') === 'true';
  } catch {
    return false;
  }
}

/**
 * Save bigger text preference.
 * @param {boolean} enabled
 */
export function saveBiggerText(enabled) {
  try {
    localStorage.setItem('pehle-poochho-bigtext', enabled ? 'true' : 'false');
  } catch {
    // silently fail
  }
}

/**
 * Load whether the one-time "Add to home screen" help card has been dismissed.
 * @returns {boolean}
 */
export function loadInstallHelpDismissed() {
  try {
    return localStorage.getItem('pehle-poochho-install-dismissed') === 'true';
  } catch {
    return false;
  }
}

/**
 * Persist dismissal of the "Add to home screen" help card.
 */
export function saveInstallHelpDismissed() {
  try {
    localStorage.setItem('pehle-poochho-install-dismissed', 'true');
  } catch {
    // silently fail
  }
}
