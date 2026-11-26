/**
 * rules.test.js - Comprehensive tests for scam detection rules engine (35+ cases)
 */

import { describe, it, expect } from 'vitest';
import {
  analyze,
  applyAnswers,
  followUpQuestions,
  getVerdictMessage,
  parseYesNo,
  KEYWORD_GROUPS,
  GROUP_REASONS,
} from '../src/rules.js';

describe('analyze - Fraud verdicts', () => {
  it('detects classic Hinglish police arrest scam (AUTHORITY + THREAT)', () => {
    const result = analyze('Main CBI se bol raha hoon. Aapke khilaf warrant hai, giraftar ho jaoge.');
    expect(result.verdict).toBe('fraud');
    expect(result.groupsHit).toContain('AUTHORITY');
    expect(result.groupsHit).toContain('THREAT');
  });

  it('detects pure Hindi Devanagari scam', () => {
    const result = analyze('पुलिस यहाँ से बोल रहे हैं। आपका खाता बंद हो जाएगा। अभी पैसे भेजो।');
    expect(result.verdict).toBe('fraud');
    expect(result.groupsHit.length).toBeGreaterThanOrEqual(2);
  });

  it('detects pure English scam', () => {
    const result = analyze('This is the police. We have a warrant for your arrest. Transfer money immediately to the safe account.');
    expect(result.verdict).toBe('fraud');
  });

  it('detects Hinglish bank KYC scam (AUTHORITY + THREAT + PRESSURE + PAYMENT)', () => {
    const result = analyze('Main bank manager bol raha hoon. Aapka KYC expire ho gaya hai. Abhi turant OTP batao nahi to account freeze ho jayega.');
    expect(result.verdict).toBe('fraud');
    expect(result.groupsHit.length).toBeGreaterThanOrEqual(3);
  });

  it('detects FedEx parcel/drugs customs scam', () => {
    const result = analyze('FedEx customs se bol raha hoon. Aapke naam pe ek parcel aaya hai jisme drugs mili hain. Case hoga. Immediately pay the fine.');
    expect(result.verdict).toBe('fraud');
  });

  it('detects UPI transfer pressure', () => {
    const result = analyze('Jaldi se UPI se transfer karo. Officer sahab ne kaha hai abhi karna padega.');
    expect(result.verdict).toBe('fraud');
  });

  it('detects TRAI SIM block scam', () => {
    const result = analyze('TRAI se bol rahe hain. Aapka SIM block ho jayega aaj hi. Police case hoga.');
    expect(result.verdict).toBe('fraud');
  });

  it('detects income tax / ED threat with gift card demand', () => {
    const result = analyze('Income tax department se notice hai. Jail jana padega agar gift card nahi diya.');
    expect(result.verdict).toBe('fraud');
  });

  it('detects frozen account threat with payment', () => {
    const result = analyze('Your account is frozen. Pay via RTGS urgently.');
    expect(result.verdict).toBe('fraud');
    expect(result.groupsHit).toContain('THREAT');
    expect(result.groupsHit).toContain('PAYMENT');
  });
});

describe('analyze - Hard overrides', () => {
  it('flags "digital arrest" as fraud even without other groups', () => {
    const result = analyze('Aap digital arrest mein hain.');
    expect(result.verdict).toBe('fraud');
  });

  it('flags Devanagari "डिजिटल अरेस्ट" as fraud', () => {
    const result = analyze('आप डिजिटल अरेस्ट में हैं');
    expect(result.verdict).toBe('fraud');
  });

  it('flags Devanagari "डिजिटल गिरफ्तारी" as fraud', () => {
    const result = analyze('आपकी डिजिटल गिरफ्तारी हुई है');
    expect(result.verdict).toBe('fraud');
  });

  it('flags OTP request + any other group as fraud', () => {
    const result = analyze('Police bol raha hoon. Apna OTP batao.');
    expect(result.verdict).toBe('fraud');
  });

  it('flags PIN request + authority as fraud', () => {
    const result = analyze('Bank manager here. Tell me your ATM PIN for verification.');
    expect(result.verdict).toBe('fraud');
  });

  it('flags "safe account" + any other group as fraud', () => {
    const result = analyze('Transfer to safe account. This is CBI order.');
    expect(result.verdict).toBe('fraud');
  });

  it('flags Devanagari "सेफ अकाउंट" + authority as fraud', () => {
    const result = analyze('सेफ अकाउंट में डालो। आरबीआई का आदेश है।');
    expect(result.verdict).toBe('fraud');
    expect(result.termsHit.PAYMENT).toContain('safe account');
  });

  it('flags "verification fee" + any other group as fraud', () => {
    const result = analyze('Pay verification fee immediately or face arrest.');
    expect(result.verdict).toBe('fraud');
  });
});

describe('analyze - Unsure verdicts (single group)', () => {
  it('returns unsure for single authority mention', () => {
    const result = analyze('Main police se bol raha hoon.');
    expect(result.verdict).toBe('unsure');
    expect(result.groupsHit).toEqual(['AUTHORITY']);
  });

  it('returns unsure for single pressure mention', () => {
    const result = analyze('Abhi turant karo jaldi.');
    expect(result.verdict).toBe('unsure');
    expect(result.groupsHit).toEqual(['PRESSURE']);
  });

  it('returns unsure for single payment mention', () => {
    const result = analyze('UPI se transfer karo.');
    expect(result.verdict).toBe('unsure');
    expect(result.groupsHit).toEqual(['PAYMENT']);
  });

  it('returns unsure for single threat mention', () => {
    const result = analyze('Aapka KYC pending hai.');
    expect(result.verdict).toBe('unsure');
    expect(result.groupsHit).toEqual(['THREAT']);
  });
});

describe('analyze - None verdicts', () => {
  it('returns none for a normal call from a relative', () => {
    const result = analyze('Beta ghar kab aa rahe ho? Khana tayyar hai.');
    expect(result.verdict).toBe('none');
  });

  it('returns none for a delivery call', () => {
    const result = analyze('Aapka order aa gaya hai. Gate pe hoon. Bahar aaiye.');
    expect(result.verdict).toBe('none');
  });

  it('returns none for a legitimate bank SMS style sentence', () => {
    const result = analyze('Dear customer, your balance is 5000 rupees. Thank you for banking with us.');
    expect(result.verdict).toBe('none');
  });

  it('returns none for empty string', () => {
    const result = analyze('');
    expect(result.verdict).toBe('none');
    expect(result.groupsHit).toEqual([]);
    expect(result.score).toBe(0);
  });

  it('returns none for undefined', () => {
    const result = analyze(undefined);
    expect(result.verdict).toBe('none');
  });
});

describe('analyze - Spelling variants, typos, edge cases', () => {
  it('catches giraftaar (spelling variant)', () => {
    const result = analyze('Tujhe giraftaar kar lenge. Paise bhejo.');
    expect(result.verdict).toBe('fraud');
  });

  it('catches pulis (variant of police) with threat and payment', () => {
    const result = analyze('Pulis se bol raha hoon. Warrant hai. Giraftaar hoge. Paise bhejo.');
    expect(result.verdict).toBe('fraud');
  });

  it('catches typo within edit distance 1 (inspektor)', () => {
    const result = analyze('Inspektor bol raha hoon. Giraftar hoga.');
    expect(result.verdict).toBe('fraud');
  });

  it('handles mixed-case input', () => {
    const result = analyze('POLICE NE KAHA GIRAFTAR HOGE. PAISE BHEJO TURANT.');
    expect(result.verdict).toBe('fraud');
  });

  it('handles very long input without crashing', () => {
    const longText = 'Main police se bol raha hoon. '.repeat(100) + 'Paise bhejo abhi.';
    const result = analyze(longText);
    expect(result.verdict).toBe('fraud');
  });

  it('intentionally ignores negation (cautious design)', () => {
    const result = analyze('Main police nahi hoon, aap arrest nahi honge.');
    expect(result.verdict).toBe('fraud');
  });
});

describe('analyze - Devanagari specific', () => {
  it('detects Devanagari OTP request with authority', () => {
    const result = analyze('ओटीपी बताओ अभी। पुलिस का आदेश है।');
    expect(result.verdict).toBe('fraud');
  });

  it('detects Devanagari safe account reference with authority', () => {
    const result = analyze('सेफ अकाउंट में पैसे भेजो। सीबीआई का आदेश है।');
    expect(result.verdict).toBe('fraud');
  });

  it('detects Devanagari secret instruction with authority and threat', () => {
    const result = analyze('किसी को मत बताना। पुलिस बोल रही है। गिरफ्तार हो जाओगे।');
    expect(result.verdict).toBe('fraud');
  });
});

describe('followUpQuestions & applyAnswers', () => {
  it('has 3 questions with hi and en', () => {
    expect(followUpQuestions.length).toBe(3);
    for (const q of followUpQuestions) {
      expect(q.id).toBeTruthy();
      expect(q.hi).toBeTruthy();
      expect(q.en).toBeTruthy();
    }
  });

  it('keeps fraud as fraud', () => {
    expect(applyAnswers('fraud', [false, false, false])).toBe('fraud');
  });

  it('two or three yes answers upgrade unsure to fraud', () => {
    expect(applyAnswers('unsure', [true, true, false])).toBe('fraud');
    expect(applyAnswers('unsure', [true, true, true])).toBe('fraud');
  });

  it('zero or one yes keeps unsure (never returns none)', () => {
    expect(applyAnswers('unsure', [true, false, false])).toBe('unsure');
    expect(applyAnswers('unsure', [false, false, false])).toBe('unsure');
  });
});

describe('parseYesNo', () => {
  it('recognizes Hindi, Hinglish, and English yes', () => {
    expect(parseYesNo('haan')).toBe(true);
    expect(parseYesNo('ha')).toBe(true);
    expect(parseYesNo('yes')).toBe(true);
    expect(parseYesNo('हाँ')).toBe(true);
  });

  it('recognizes Hindi, Hinglish, and English no', () => {
    expect(parseYesNo('nahi')).toBe(false);
    expect(parseYesNo('nahin')).toBe(false);
    expect(parseYesNo('no')).toBe(false);
    expect(parseYesNo('नहीं')).toBe(false);
  });

  it('returns null for ambiguous or unrecognized words', () => {
    expect(parseYesNo('kya')).toBeNull();
    expect(parseYesNo('haan nahi')).toBeNull();
    expect(parseYesNo('')).toBeNull();
  });
});

describe('getVerdictMessage & KEYWORD_GROUPS', () => {
  it('returns messages in hi and en without ever saying payment is safe', () => {
    for (const v of ['fraud', 'unsure', 'none']) {
      for (const l of ['hi', 'en']) {
        const msg = getVerdictMessage(v, l);
        expect(msg.length).toBeGreaterThan(10);
        expect(msg.toLowerCase()).not.toContain('payment is safe');
      }
    }
  });

  it('has four groups each with at least 12 terms', () => {
    expect(Object.keys(KEYWORD_GROUPS).length).toBe(4);
    for (const group of Object.values(KEYWORD_GROUPS)) {
      expect(group.terms.length).toBeGreaterThanOrEqual(12);
    }
  });
});

describe('analyze - reasons (Phase 8)', () => {
  it('produces the right Hindi and English reason for AUTHORITY', () => {
    const result = analyze('Main CBI se bol raha hoon.');
    expect(result.reasons).toEqual([
      { group: 'AUTHORITY', ...GROUP_REASONS.AUTHORITY },
    ]);
  });

  it('produces the right Hindi and English reason for THREAT', () => {
    const result = analyze('Aapka account freeze ho jayega.');
    expect(result.reasons).toEqual([
      { group: 'THREAT', ...GROUP_REASONS.THREAT },
    ]);
  });

  it('produces the right Hindi and English reason for PRESSURE', () => {
    const result = analyze('Jaldi karo kisi ko mat batana.');
    expect(result.reasons).toEqual([
      { group: 'PRESSURE', ...GROUP_REASONS.PRESSURE },
    ]);
  });

  it('produces the right Hindi and English reason for PAYMENT', () => {
    const result = analyze('UPI se transfer karo.');
    expect(result.reasons).toEqual([
      { group: 'PAYMENT', ...GROUP_REASONS.PAYMENT },
    ]);
  });

  it('produces multiple reasons when multiple groups are hit', () => {
    const result = analyze('Main police se bol raha hoon. Giraftar ho jaoge. Abhi OTP batao.');
    expect(result.verdict).toBe('fraud');
    expect(result.reasons.map(r => r.group)).toEqual([
      'AUTHORITY', 'THREAT', 'PRESSURE', 'PAYMENT',
    ]);
  });

  it('produces a THREAT reason for digital arrest override', () => {
    const result = analyze('Aap digital arrest mein hain.');
    expect(result.verdict).toBe('fraud');
    expect(result.reasons).toEqual([
      { group: 'THREAT', ...GROUP_REASONS.THREAT },
    ]);
  });

  it('produces no reasons for none verdict', () => {
    expect(analyze('Beta ghar kab aa rahe ho?').reasons).toEqual([]);
    expect(analyze('').reasons).toEqual([]);
  });
});
