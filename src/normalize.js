/**
 * normalize.js - Text normalization and fuzzy matching for Pehle Poochho
 * Pure functions, no browser APIs.
 */

/**
 * Roman Hindi alias table: maps common spelling variants to canonical form.
 * Each key is the canonical form; values are variants that should map to it.
 */
const ROMAN_HINDI_ALIASES = {
  giraftar: ['giraftaar', 'giraftari', 'giraphtar', 'giraphtaar', 'girftar', 'girafftar', 'arrest'],
  band: ['bandh', 'block', 'blocked', 'freeze', 'frozen'],
  paisa: ['paise', 'paisey', 'paiso', 'money', 'rupees', 'rupaye', 'rupee'],
  bhejo: ['bhej', 'bhejdo', 'bhej do', 'bhejiye', 'bhejna', 'bhejein', 'send', 'transfer'],
  abhi: ['turant', 'turat', 'foran', 'abhi ke abhi', 'immediately', 'urgent', 'jaldi', 'jaldee'],
  account: ['acount', 'acaunt', 'acountt', 'khata'],
  police: ['pulis', 'polis', 'pulice', 'pulish'],
  otp: ['o t p', 'oo tee pee', 'one time password', 'ooteepee'],
  pin: ['p i n', 'atm pin', 'upi pin'],
  court: ['kort', 'kourt', 'adalat', 'adaalat'],
  bank: ['baink', 'bainq'],
  case: ['kaise', 'kaes', 'kace'],
  sim: ['simm', 'sim card'],
  parcel: ['paarcel', 'parsal', 'parsel'],
  warrant: ['warant', 'warrent', 'varant'],
  officer: ['afsar', 'adhikari', 'officer sahab'],
  inspector: ['inspektor', 'inspektar'],
  phone: ['fone', 'fon'],
  link: ['linnk', 'click link'],
  verify: ['verification', 'verified', 'verifyy'],
  customs: ['custam', 'custams', 'custom'],
  narcotics: ['narcotiks', 'narcotic'],
  camera: ['kamera', 'cam'],
  video: ['vedio', 'vidio'],
  deposit: ['deposite', 'depositt'],
  refund: ['refumd', 'refundd'],
  bitcoin: ['bitcoinn', 'bitcon'],
};

/**
 * Devanagari alias table: maps Devanagari words/phrases to their canonical Roman Hindi form.
 */
const DEVANAGARI_ALIASES = {
  giraftar: ['गिरफ्तार', 'गिरफ़्तार', 'गिरफतार'],
  police: ['पुलिस', 'पोलिस'],
  account: ['खाता', 'अकाउंट', 'एकाउंट', 'अकाउन्ट'],
  band: ['बंद', 'बन्द', 'ब्लॉक', 'फ्रीज़', 'फ्रीज'],
  paisa: ['पैसे', 'पैसा', 'रुपये', 'रुपए', 'पैसो'],
  bhejo: ['भेजो', 'भेज दो', 'भेजिये', 'भेजिए', 'भेजना'],
  abhi: ['अभी', 'तुरंत', 'तुरन्त', 'फ़ौरन', 'फौरन', 'जल्दी'],
  otp: ['ओटीपी', 'ओ टी पी'],
  pin: ['पिन', 'एटीएम पिन', 'यूपीआई पिन'],
  court: ['कोर्ट', 'अदालत', 'कचहरी'],
  bank: ['बैंक', 'बेंक'],
  case: ['केस', 'मामला', 'मुकदमा'],
  sim: ['सिम', 'सिम कार्ड'],
  parcel: ['पार्सल'],
  warrant: ['वारंट', 'वारन्ट'],
  officer: ['अफसर', 'अफ़सर', 'अधिकारी', 'ऑफिसर'],
  inspector: ['इंस्पेक्टर', 'इन्स्पेक्टर'],
  phone: ['फ़ोन', 'फोन'],
  link: ['लिंक'],
  customs: ['कस्टम', 'कस्टम्स'],
  narcotics: ['नारकोटिक्स', 'नारकोटिक'],
  camera: ['कैमरा'],
  video: ['वीडियो', 'विडियो'],
  deposit: ['डिपॉज़िट', 'डिपॉजिट', 'जमा'],
  refund: ['रिफंड', 'रिफ़ंड'],
  bitcoin: ['बिटकॉइन', 'बिटकोइन'],
  'kisi ko mat batana': ['किसी को मत बताना', 'किसी को बताना मत', 'किसी को ना बताना'],
  arrest: ['गिरफ्तारी', 'अरेस्ट'],
  jail: ['जेल', 'कारागार'],
  fir: ['एफआईआर', 'एफ आई आर'],
  drugs: ['ड्रग्स', 'नशा'],
  legal: ['कानूनी', 'लीगल'],
  'safe account': ['सेफ अकाउंट', 'सुरक्षित खाता'],
  'verification fee': ['वेरिफिकेशन फीस', 'सत्यापन शुल्क'],
  'digital arrest': ['डिजिटल अरेस्ट', 'डिजिटल गिरफ्तारी'],
  upi: ['यूपीआई', 'यू पी आई'],
  'gift card': ['गिफ्ट कार्ड'],
  qr: ['क्यूआर', 'क्यू आर'],
  scan: ['स्कैन'],
  neft: ['एनईएफटी', 'नेफ्ट'],
  rtgs: ['आरटीजीएस'],
  cbi: ['सीबीआई', 'सी बी आई'],
  ed: ['ईडी', 'ई डी'],
  'income tax': ['इनकम टैक्स', 'आयकर'],
  rbi: ['आरबीआई', 'आर बी आई'],
  trai: ['ट्राई'],
  'cyber cell': ['साइबर सेल'],
  'money laundering': ['मनी लॉन्ड्रिंग'],
  kyc: ['केवाईसी', 'के वाई सी'],
  fedex: ['फेडेक्स'],
  courier: ['कूरियर', 'कुरियर'],
  'security deposit': ['सिक्योरिटी डिपॉजिट', 'सुरक्षा जमा'],
};

/**
 * Build a reverse lookup from both alias tables.
 * variant -> canonical
 */
const reverseLookup = new Map();

function buildReverseLookup() {
  if (reverseLookup.size > 0) return;

  for (const [canonical, variants] of Object.entries(ROMAN_HINDI_ALIASES)) {
    reverseLookup.set(canonical, canonical);
    for (const v of variants) {
      reverseLookup.set(v.toLowerCase(), canonical);
    }
  }
  for (const [canonical, variants] of Object.entries(DEVANAGARI_ALIASES)) {
    for (const v of variants) {
      reverseLookup.set(v, canonical);
    }
  }
}

/**
 * Convert Devanagari digits (०-९) to ASCII digits (0-9).
 */
function devanagariDigitsToAscii(str) {
  return str.replace(/[०-९]/g, (ch) => {
    return String.fromCharCode(ch.charCodeAt(0) - 0x0966 + 48);
  });
}

/**
 * Collapse 3+ repeated identical characters to 2.
 * e.g. "helllo" -> "hello", "noooo" -> "noo"
 */
function collapseRepeats(str) {
  return str.replace(/(.)\1{2,}/g, '$1$1');
}

/**
 * Remove common punctuation but keep Devanagari characters.
 * \p{L} = letters, \p{M} = combining marks (vowel signs, virama, nukta, etc.),
 * \p{N} = digits, \s = whitespace.
 */
function removePunctuation(str) {
  return str.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ');
}

/**
 * normalizeText(str): Core normalization function.
 * - lowercase, trim, remove punctuation, collapse whitespace
 * - normalize Unicode (NFC), strip Devanagari nukta variants
 * - convert Devanagari digits to ASCII
 * - collapse 3+ repeated letters to 2
 */
export function normalizeText(str) {
  if (!str || typeof str !== 'string') return '';

  let result = str;

  // Unicode NFC normalization
  result = result.normalize('NFC');

  // Lowercase
  result = result.toLowerCase();

  // Convert Devanagari digits to ASCII
  result = devanagariDigitsToAscii(result);

  // Strip Devanagari nukta (U+093C) - merges nukta variants
  result = result.replace(/\u093C/g, '');

  // Remove punctuation
  result = removePunctuation(result);

  // Collapse 3+ repeated characters
  result = collapseRepeats(result);

  // Collapse whitespace and trim
  result = result.replace(/\s+/g, ' ').trim();

  return result;
}

/**
 * Tokenize a normalized string into words.
 */
export function tokenize(str) {
  const normalized = normalizeText(str);
  if (!normalized) return [];
  return normalized.split(' ').filter(Boolean);
}

/**
 * Canonicalize tokens using the alias tables.
 * Multi-word canonical targets (e.g., "safe account") are expanded into separate tokens
 * so multi-word fuzzy matching works uniformly.
 * Returns an array of canonical tokens.
 */
export function canonicalizeTokens(tokens) {
  buildReverseLookup();
  const result = [];
  const len = tokens.length;

  for (let i = 0; i < len; i++) {
    // Try multi-word matches (up to 5 words)
    let matched = false;
    for (let span = Math.min(5, len - i); span >= 2; span--) {
      const phrase = tokens.slice(i, i + span).join(' ');
      if (reverseLookup.has(phrase)) {
        const canon = reverseLookup.get(phrase);
        result.push(...canon.split(' '));
        i += span - 1;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const canon = reverseLookup.get(tokens[i]);
      if (canon) {
        result.push(...canon.split(' '));
      } else {
        result.push(tokens[i]);
      }
    }
  }
  return result;
}

/**
 * Levenshtein distance between two strings.
 */
export function levenshtein(a, b) {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b[i - 1] === a[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

/**
 * Common everyday words that are edit-distance 1 from a keyword and must NOT fuzzy-match it.
 * Maps token -> Set of keywords it must not fuzzy-match.
 */
const FUZZY_EXCLUSIONS = {
  office: new Set(['officer']),
};

function canFuzzyMatch(token, target) {
  if (target.length < 6 || token.length < 5) return false;
  if (FUZZY_EXCLUSIONS[token]?.has(target)) return false;
  return levenshtein(token, target) <= 1;
}

/**
 * fuzzyIncludes(tokens, term):
 * - Exact match first
 * - For single-word terms of length >= 6, allow Levenshtein distance <= 1
 * - Multi-word terms match as consecutive tokens, allowing one filler word between them
 *
 * @param {string[]} tokens - Array of tokens (already normalized)
 * @param {string} term - Term to search for (may be multi-word)
 * @returns {boolean}
 */
export function fuzzyIncludes(tokens, term) {
  const termParts = term.split(' ').filter(Boolean);

  if (termParts.length === 1) {
    // Single word match
    const target = termParts[0];
    for (const token of tokens) {
      if (token === target) return true;
      // Fuzzy: for terms of length >= 6, allow edit distance <= 1
      if (canFuzzyMatch(token, target)) {
        return true;
      }
    }
    return false;
  }

  // Multi-word match: consecutive tokens, allowing one filler word between them
  for (let i = 0; i < tokens.length; i++) {
    if (matchMultiWord(tokens, i, termParts, 0, 0)) {
      return true;
    }
  }
  return false;
}

/**
 * Recursive multi-word match allowing one filler word between parts.
 */
function matchMultiWord(tokens, tokenIdx, parts, partIdx, fillerCount) {
  if (partIdx >= parts.length) return true;
  if (tokenIdx >= tokens.length) return false;

  const target = parts[partIdx];
  const token = tokens[tokenIdx];

  if (token === target || canFuzzyMatch(token, target)) {
    return matchMultiWord(tokens, tokenIdx + 1, parts, partIdx + 1, 0);
  }

  // Allow one filler word between matches (only if we've matched the first part)
  if (partIdx > 0 && fillerCount < 1) {
    return matchMultiWord(tokens, tokenIdx + 1, parts, partIdx, fillerCount + 1);
  }

  return false;
}

/**
 * Detect if a transcript is mostly in a script other than Latin or Devanagari.
 * Used to detect unsupported languages (e.g., Tamil, Bengali, Arabic, CJK).
 *
 * @param {string} str
 * @returns {boolean}
 */
export function detectUnsupportedScript(str) {
  if (!str || typeof str !== 'string') return false;
  const letters = str.match(/\p{L}/gu);
  if (!letters || letters.length === 0) return false;

  let supportedCount = 0;
  for (const ch of letters) {
    const code = ch.codePointAt(0);
    const isLatin = (code >= 0x0041 && code <= 0x005A) ||
                    (code >= 0x0061 && code <= 0x007A) ||
                    (code >= 0x00C0 && code <= 0x024F);
    const isDevanagari = code >= 0x0900 && code <= 0x097F;
    if (isLatin || isDevanagari) {
      supportedCount++;
    }
  }

  // Mostly non-Devanagari non-Latin script
  return (supportedCount / letters.length) < 0.5;
}

/**
 * Process raw text into canonicalized tokens ready for rule matching.
 */
export function processText(rawText) {
  const tokens = tokenize(rawText);
  return canonicalizeTokens(tokens);
}
