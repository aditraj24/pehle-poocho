/**
 * normalize.test.js - Tests for text normalization, tokenization, aliases, and fuzzy matching
 */

import { describe, it, expect } from 'vitest';
import {
  normalizeText,
  tokenize,
  canonicalizeTokens,
  fuzzyIncludes,
  levenshtein,
  detectUnsupportedScript,
  processText,
} from '../src/normalize.js';

describe('normalizeText', () => {
  it('lowercases and trims', () => {
    expect(normalizeText('  HELLO World  ')).toBe('hello world');
  });

  it('removes punctuation', () => {
    expect(normalizeText('hello, world! how?')).toBe('hello world how');
  });

  it('collapses whitespace', () => {
    expect(normalizeText('hello    world')).toBe('hello world');
  });

  it('converts Devanagari digits to ASCII', () => {
    expect(normalizeText('₹१२३४')).toBe('1234');
  });

  it('collapses 3+ repeated characters to 2', () => {
    expect(normalizeText('hellllo')).toBe('hello');
    expect(normalizeText('noooo')).toBe('noo');
  });

  it('strips Devanagari nukta variants', () => {
    const result = normalizeText('फ़ोन गिरफ़्तार');
    expect(result).not.toContain('\u093C');
    expect(result).toBe('फोन गिरफ्तार');
  });

  it('normalizes Unicode NFC', () => {
    const nfd = 'café'.normalize('NFD');
    expect(normalizeText(nfd)).toBe('café'.normalize('NFC'));
  });

  it('handles empty string, null, and undefined', () => {
    expect(normalizeText('')).toBe('');
    expect(normalizeText(null)).toBe('');
    expect(normalizeText(undefined)).toBe('');
  });

  it('handles mixed-case input', () => {
    expect(normalizeText('PoLiCe CBI eD')).toBe('police cbi ed');
  });
});

describe('levenshtein', () => {
  it('returns 0 for identical strings', () => {
    expect(levenshtein('hello', 'hello')).toBe(0);
  });

  it('returns correct distance for single edit', () => {
    expect(levenshtein('giraftar', 'giraptar')).toBe(1);
  });

  it('returns length when other string is empty', () => {
    expect(levenshtein('', 'abc')).toBe(3);
    expect(levenshtein('abc', '')).toBe(3);
  });
});

describe('fuzzyIncludes', () => {
  it('matches exact tokens first', () => {
    expect(fuzzyIncludes(['police', 'ne', 'kaha'], 'police')).toBe(true);
  });

  it('fuzzy matches single words >= 6 chars within edit distance 1', () => {
    expect(fuzzyIncludes(['giraptar'], 'giraftar')).toBe(true);
    expect(fuzzyIncludes(['warrnt'], 'warrant')).toBe(true);
  });

  it('does not fuzzy match short words (< 6 chars)', () => {
    expect(fuzzyIncludes(['cas'], 'case')).toBe(false);
    expect(fuzzyIncludes(['cbj'], 'cbi')).toBe(false);
  });

  it('does not fuzzy match common false-friend "office" to "officer"', () => {
    expect(fuzzyIncludes(['office'], 'officer')).toBe(false);
    expect(fuzzyIncludes(['oficer'], 'officer')).toBe(true);
  });

  it('matches multi-word terms as consecutive tokens', () => {
    expect(fuzzyIncludes(['safe', 'account'], 'safe account')).toBe(true);
  });

  it('matches multi-word terms with one filler word between them', () => {
    expect(fuzzyIncludes(['account', 'ko', 'band'], 'account band')).toBe(true);
  });

  it('rejects multi-word terms with two filler words between them', () => {
    expect(fuzzyIncludes(['account', 'ko', 'bhi', 'band'], 'account band')).toBe(false);
  });
});

describe('canonicalizeTokens', () => {
  it('maps Roman-Hindi spelling variants to canonical form', () => {
    expect(canonicalizeTokens(['giraftaar', 'hoga'])).toContain('giraftar');
    expect(canonicalizeTokens(['pulis', 'polis'])).toEqual(['police', 'police']);
    expect(canonicalizeTokens(['turant', 'bhejiye'])).toEqual(['abhi', 'bhejo']);
  });

  it('maps Devanagari words to canonical form', () => {
    const result = canonicalizeTokens(tokenize('पुलिस ने कहा'));
    expect(result).toContain('police');
  });

  it('maps multi-word Devanagari phrases and splits multi-word canonicals', () => {
    const result = canonicalizeTokens(tokenize('सेफ अकाउंट में भेज दो'));
    expect(result).toContain('safe');
    expect(result).toContain('account');
    expect(result).toContain('bhejo');
  });

  it('processText normalizes and canonicalizes end-to-end', () => {
    const result = processText('पैसे भेजो अभी!');
    expect(result).toEqual(['paisa', 'bhejo', 'abhi']);
  });
});

describe('detectUnsupportedScript', () => {
  it('returns false for Hindi Devanagari and English/Hinglish', () => {
    expect(detectUnsupportedScript('पुलिस बोल रही है')).toBe(false);
    expect(detectUnsupportedScript('Police called me abhi')).toBe(false);
    expect(detectUnsupportedScript('')).toBe(false);
  });

  it('returns true for Tamil, Bengali, or Arabic scripts', () => {
    expect(detectUnsupportedScript('வணக்கம் நீங்கள் கைது')).toBe(true);
    expect(detectUnsupportedScript('পুলিশ ফোন করেছে')).toBe(true);
    expect(detectUnsupportedScript('مرحبا كيف حالك')).toBe(true);
  });
});
