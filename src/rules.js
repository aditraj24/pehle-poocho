/**
 * rules.js - Deterministic scam detection rules engine for Pehle Poochho
 * Pure functions, no browser APIs. Intentionally cautious: when unsure, choose safety.
 * NEVER says a payment is safe. NEVER asks for or accepts OTP, PIN, card/account numbers.
 */

import { fuzzyIncludes, normalizeText, tokenize, canonicalizeTokens } from './normalize.js';

/**
 * Four keyword groups with English, Roman Hindi, and Devanagari terms.
 * Terms are stored in their canonical (normalized) form for matching.
 * At least 12 terms per group.
 */
export const KEYWORD_GROUPS = {
  AUTHORITY: {
    label: 'Authority impersonation',
    terms: [
      'police', 'cbi', 'ed', 'income tax', 'customs',
      'court', 'narcotics', 'cyber cell', 'bank manager', 'rbi',
      'trai', 'officer', 'inspector', 'warrant', 'fedex', 'courier',
      'adalat', 'afsar', 'adhikari',
    ],
  },
  THREAT: {
    label: 'Threats and intimidation',
    terms: [
      'giraftar', 'arrest', 'jail', 'case', 'fir',
      'account band', 'account block', 'account freeze', 'frozen',
      'kyc', 'sim band', 'sim block',
      'parcel', 'drugs', 'money laundering', 'digital arrest',
      'legal action', 'legal', 'maamla', 'mukadma',
    ],
  },
  PRESSURE: {
    label: 'Urgency and pressure',
    terms: [
      'abhi', 'turant', 'jaldi', 'immediately', 'urgent', 'foran',
      'kisi ko mat batana', 'secret', 'mat batana',
      'phone mat kaatna', 'line par raho', 'camera on',
      'video call', 'last warning', 'aaj hi', 'deadline',
    ],
  },
  PAYMENT: {
    label: 'Payment or credential demands',
    terms: [
      'paisa bhejo', 'paise bhejo', 'transfer', 'upi', 'gift card', 'otp', 'link',
      'qr', 'scan', 'pin', 'safe account', 'rtgs', 'neft',
      'bitcoin', 'verification fee', 'security deposit', 'refund',
    ],
  },
};

/**
 * Human-readable reasons for each keyword group hit, in Hindi and English.
 */
export const GROUP_REASONS = {
  AUTHORITY: {
    hi: 'उन्होंने पुलिस या CBI का नाम लिया।',
    en: 'They claimed to be from the police or CBI.',
  },
  THREAT: {
    hi: 'उन्होंने गिरफ्तारी या account बंद होने का डर दिखाया।',
    en: 'They threatened you with arrest or closing your account.',
  },
  PRESSURE: {
    hi: 'उन्होंने जल्दी करने को कहा और किसी को बताने से रोका।',
    en: 'They told you to hurry and warned you not to tell anyone.',
  },
  PAYMENT: {
    hi: 'उन्होंने पैसा या OTP माँगा।',
    en: 'They asked for money or an OTP.',
  },
};

/**
 * Analyze a transcript and determine if it's a scam.
 * Note: Intentionally does NOT handle negation (e.g. "not arrested" still matches "arrest")
 * so the engine always errs on the side of caution.
 *
 * @param {string} transcript - Raw transcript text
 * @returns {{ verdict: 'fraud'|'unsure'|'none', groupsHit: string[], termsHit: Object, score: number, reasons: Array<{ group: string, hi: string, en: string }> }}
 */
export function analyze(transcript) {
  if (!transcript || typeof transcript !== 'string') {
    return { verdict: 'none', groupsHit: [], termsHit: {}, score: 0, reasons: [] };
  }

  const rawTokens = tokenize(transcript);
  const tokens = canonicalizeTokens(rawTokens);
  const normalizedFull = normalizeText(transcript);
  const rawNormTokens = rawTokens.map(tok => normalizeText(tok));

  const termsHit = {};
  const groupsHit = [];
  let totalHits = 0;

  // Check each group for keyword matches
  for (const [groupName, group] of Object.entries(KEYWORD_GROUPS)) {
    const matched = [];
    for (const term of group.terms) {
      const termNormalized = normalizeText(term);
      const termTokens = termNormalized.split(' ').filter(Boolean);

      // Check against canonicalized tokens
      if (fuzzyIncludes(tokens, termNormalized)) {
        matched.push(term);
        continue;
      }

      // Also check against raw normalized tokens (for un-aliased variants like "frozen")
      if (fuzzyIncludes(rawNormTokens, termNormalized)) {
        matched.push(term);
        continue;
      }

      // Exact single-token fallback
      if (termTokens.length === 1 && termTokens[0].length >= 3) {
        if (normalizedFull.split(' ').some(w => w === termTokens[0])) {
          matched.push(term);
        }
      }
    }

    if (matched.length > 0) {
      termsHit[groupName] = [...new Set(matched)];
      groupsHit.push(groupName);
      totalHits += termsHit[groupName].length;
    }
  }

  // Determine verdict
  let verdict = 'none';

  // Hard overrides to 'fraud' regardless of group count:
  const hasDigitalArrest = checkDigitalArrest(tokens, normalizedFull);
  const hasOtpOrPin = Boolean(termsHit.PAYMENT && (
    termsHit.PAYMENT.includes('otp') || termsHit.PAYMENT.includes('pin')
  ));
  const hasSafeAccount = Boolean(termsHit.PAYMENT && termsHit.PAYMENT.includes('safe account'));
  const hasVerificationFee = Boolean(termsHit.PAYMENT && termsHit.PAYMENT.includes('verification fee'));
  const otherGroupsExist = groupsHit.some(g => g !== 'PAYMENT');

  if (hasDigitalArrest) {
    verdict = 'fraud';
    if (!groupsHit.includes('THREAT')) {
      groupsHit.push('THREAT');
      termsHit.THREAT = termsHit.THREAT || [];
      termsHit.THREAT.push('digital arrest');
    }
  } else if (hasOtpOrPin && otherGroupsExist) {
    verdict = 'fraud';
  } else if ((hasSafeAccount || hasVerificationFee) && otherGroupsExist) {
    verdict = 'fraud';
  } else if (groupsHit.length >= 2) {
    // Two or more DIFFERENT groups hit -> fraud
    verdict = 'fraud';
  } else if (groupsHit.length === 1) {
    // Exactly one group -> unsure
    verdict = 'unsure';
  }

  const reasons = verdict === 'none'
    ? []
    : groupsHit
      .filter(group => GROUP_REASONS[group])
      .map(group => ({ group, ...GROUP_REASONS[group] }));

  return {
    verdict,
    groupsHit,
    termsHit,
    score: totalHits,
    reasons,
  };
}

/**
 * Check for the phrase "digital arrest" or its Hindi equivalents.
 */
function checkDigitalArrest(tokens, normalizedFull) {
  if (fuzzyIncludes(tokens, 'digital arrest')) return true;

  const daVariants = [
    'डिजिटल अरेस्ट', 'डिजिटल गिरफ्तारी', 'डिजिटल गिरफतारी',
    'digital arrest', 'dijital arest', 'digital arest',
  ];
  for (const variant of daVariants) {
    if (normalizedFull.includes(normalizeText(variant))) return true;
  }

  for (let i = 0; i < tokens.length - 1; i++) {
    if ((tokens[i] === 'digital' || tokens[i] === 'dijital') &&
        (tokens[i + 1] === 'arrest' || tokens[i + 1] === 'giraftar')) {
      return true;
    }
  }

  return false;
}

/**
 * Follow-up yes/no questions in both languages.
 * Used when verdict is 'unsure' or when in button mode.
 */
export const followUpQuestions = [
  {
    id: 'asking_money',
    hi: 'क्या वो आपसे पैसे माँग रहे हैं?',
    en: 'Is the person asking you for money?',
  },
  {
    id: 'asking_secret',
    hi: 'क्या उन्होंने कहा कि किसी को बताना मत?',
    en: 'Did they tell you not to tell anyone?',
  },
  {
    id: 'threatening',
    hi: 'क्या वो गिरफ्तारी या खाता बंद होने से डरा रहे हैं?',
    en: 'Are they scaring you with arrest or a blocked account?',
  },
];

/**
 * Apply follow-up question answers to adjust the verdict.
 * Two or more "yes" answers changes 'unsure' to 'fraud'.
 * Otherwise stays 'unsure' (never 'none' - cautious approach).
 *
 * @param {'fraud'|'unsure'|'none'} currentVerdict
 * @param {boolean[]} answers - Array of yes/no answers (true = yes)
 * @returns {'fraud'|'unsure'}
 */
export function applyAnswers(currentVerdict, answers) {
  if (currentVerdict === 'fraud') return 'fraud';

  const yesCount = answers.filter(Boolean).length;

  if (yesCount >= 2) {
    return 'fraud';
  }

  // Cautious: never return 'none' from follow-up questions
  return 'unsure';
}

/**
 * Parse a spoken yes/no response in Hindi, Hinglish, or English.
 * Returns true for yes, false for no, null if unrecognized.
 *
 * @param {string} text
 * @returns {boolean|null}
 */
export function parseYesNo(text) {
  if (!text || typeof text !== 'string') return null;
  const tokens = tokenize(text);
  const yesWords = new Set(['haan', 'ha', 'han', 'yes', 'yeah', 'yep', 'ji', 'हाँ', 'हां', 'हा', 'जी']);
  const noWords = new Set(['nahi', 'nahin', 'na', 'naa', 'no', 'nope', 'नहीं', 'नही', 'ना']);

  let hasYes = false;
  let hasNo = false;
  for (const tok of tokens) {
    if (yesWords.has(tok)) hasYes = true;
    if (noWords.has(tok)) hasNo = true;
  }

  if (hasNo && !hasYes) return false;
  if (hasYes && !hasNo) return true;
  return null;
}

/**
 * Get the verdict message in the specified language.
 */
export function getVerdictMessage(verdict, lang = 'hi') {
  const messages = {
    fraud: {
      hi: 'यह fraud है। पैसा मत भेजिए। Call काट दीजिए।',
      en: 'This is a fraud. Do not send money. Hang up the call.',
    },
    unsure: {
      hi: 'पक्का नहीं कह सकता। अभी कोई पैसा मत भेजिए। परिवार से पूछ लीजिए।',
      en: 'I am not sure. Do not send any money right now. Please ask your family.',
    },
    none: {
      hi: 'इसमें fraud के निशान नहीं दिखे, पर फिर भी OTP, PIN या पैसा किसी को मत दीजिए।',
      en: 'No signs of fraud detected, but still never share OTP, PIN or money with anyone.',
    },
  };
  return messages[verdict]?.[lang] || messages[verdict]?.hi || '';
}
