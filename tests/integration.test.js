/**
 * integration.test.js - End-to-end integration tests for demo scenarios,
 * family alert links, i18n completeness, speech fallback safety, and SSR component rendering.
 */

import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import demoScenarios from '../src/demoScenarios.js';
import { analyze, applyAnswers } from '../src/rules.js';
import {
  buildAlertText,
  normalizePhoneNumber,
  isValidIndianPhone,
  buildWhatsAppLink,
  buildSmsLink,
} from '../src/familyAlert.js';
import strings, { t, getAllKeys } from '../src/i18n.js';
import { createListener, speak, recognitionSupported, ttsSupported } from '../src/speech.js';

import App from '../src/App.jsx';
import VerdictCard from '../src/components/VerdictCard.jsx';
import ReportCard from '../src/components/ReportCard.jsx';
import DemoPanel from '../src/components/DemoPanel.jsx';
import SettingsPanel from '../src/components/SettingsPanel.jsx';
import SpeechTest from '../src/components/SpeechTest.jsx';

describe('Demo scenarios end-to-end pipeline', () => {
  it('has 4 scenarios matching expected verdicts', () => {
    expect(demoScenarios.length).toBe(4);
    for (const scenario of demoScenarios) {
      const result = analyze(scenario.transcript);
      expect(result.verdict).toBe(scenario.expectedVerdict);
    }
  });

  it('scenario 4 (ambiguous) upgrades from unsure to fraud with 2 yes answers', () => {
    const ambiguous = demoScenarios.find(s => s.id === 'ambiguous');
    const result = analyze(ambiguous.transcript);
    expect(result.verdict).toBe('unsure');
    expect(applyAnswers(result.verdict, [true, true, false])).toBe('fraud');
    expect(applyAnswers(result.verdict, [false, false, false])).toBe('unsure');
  });
});

describe('familyAlert.js', () => {
  it('validates 10-digit Indian mobile numbers with optional +91', () => {
    expect(isValidIndianPhone('9876543210')).toBe(true);
    expect(isValidIndianPhone('+919876543210')).toBe(true);
    expect(isValidIndianPhone('919876543210')).toBe(true);
    expect(isValidIndianPhone('12345')).toBe(false);
    expect(isValidIndianPhone('5876543210')).toBe(false);
  });

  it('normalizes phone numbers correctly', () => {
    expect(normalizePhoneNumber('9876543210')).toBe('919876543210');
    expect(normalizePhoneNumber('09876543210')).toBe('919876543210');
    expect(normalizePhoneNumber('+91 98765 43210')).toBe('919876543210');
    expect(normalizePhoneNumber('123')).toBeNull();
  });

  it('builds URL-encoded WhatsApp and SMS alert links', () => {
    const wa = buildWhatsAppLink('9876543210', 'hi');
    const sms = buildSmsLink('9876543210', 'en');
    expect(wa).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
    expect(sms).toMatch(/^sms:\+919876543210\?body=/);
    expect(decodeURIComponent(wa.split('text=')[1])).toBe(buildAlertText('hi'));
    expect(decodeURIComponent(sms.split('body=')[1])).toBe(buildAlertText('en'));
  });
});

describe('i18n completeness', () => {
  it('every i18n entry provides both hi and en (or icon string)', () => {
    for (const key of getAllKeys()) {
      const entry = strings[key];
      if (typeof entry === 'object') {
        expect(entry.hi, `Missing hi for ${key}`).toBeTruthy();
        expect(entry.en, `Missing en for ${key}`).toBeTruthy();
      }
      expect(t(key, 'hi')).toBeTruthy();
      expect(t(key, 'en')).toBeTruthy();
    }
  });
});

describe('speech.js safe fallback without browser APIs', () => {
  it('exposes supported=false and handles calls without crashing', async () => {
    expect(recognitionSupported).toBe(false);
    expect(ttsSupported).toBe(false);

    let err = null;
    let ended = false;
    const listener = createListener({
      onError: (k) => { err = k; },
      onEnd: () => { ended = true; },
    });
    expect(listener.supported).toBe(false);
    listener.start();
    listener.stop();
    listener.abort();
    expect(err).toBe('unsupported');
    expect(ended).toBe(true);

    await expect(speak('नमस्ते', 'hi-IN')).resolves.toBeUndefined();
  });
});

describe('Component SSR render verification', () => {
  it('renders App safely in unsupported-speech environment (defaults to Button Mode)', () => {
    const html = renderToStaticMarkup(React.createElement(App));
    expect(html).toContain('पहले पूछो');
    expect(html).toContain('बटन से जवाब दें');
    expect(html).toContain('दोबारा सुनाओ');
    expect(html).toContain('शुरू से');
  });

  it('renders VerdictCard with icon, label, and aria-live for all verdicts', () => {
    for (const verdict of ['fraud', 'unsure', 'none']) {
      const html = renderToStaticMarkup(
        React.createElement(VerdictCard, { verdict, lang: 'hi' })
      );
      expect(html).toContain('aria-live="assertive"');
      expect(html).toContain('role="alert"');
    }
  });

  it('renders ReportCard with tel:1930 helpline link', () => {
    const html = renderToStaticMarkup(
      React.createElement(ReportCard, { lang: 'hi', onRestart: () => {} })
    );
    expect(html).toContain('href="tel:1930"');
  });

  it('renders DemoPanel with all 4 scenario transcripts', () => {
    const html = renderToStaticMarkup(
      React.createElement(DemoPanel, { lang: 'hi', onPlay: () => {}, onBack: () => {} })
    );
    for (const s of demoScenarios) {
      expect(html).toContain(s.transcript.slice(0, 30));
    }
  });

  it('renders SettingsPanel and SpeechTest without crashing', () => {
    const settingsHtml = renderToStaticMarkup(
      React.createElement(SettingsPanel, { lang: 'en', biggerText: false })
    );
    expect(settingsHtml).toContain('Family phone number');

    const speechTestHtml = renderToStaticMarkup(
      React.createElement(SpeechTest, { onExit: () => {} })
    );
    expect(speechTestHtml).toContain('#/speechtest');
    expect(speechTestHtml).toContain('SpeechRecognition supported');
  });
});
