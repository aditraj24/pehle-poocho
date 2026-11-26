/**
 * integration.test.js - End-to-end integration tests for demo scenarios,
 * family alert links, i18n completeness, speech fallback safety, and SSR component rendering.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import demoScenarios from '../src/demoScenarios.js';
import practiceScripts, { getFullScriptText } from '../src/practiceScripts.js';
import factCards from '../src/factCards.js';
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
import {
  PracticeBanner,
  PracticeHome,
  PracticeStep,
  PracticeScoreCard,
} from '../src/components/PracticePanel.jsx';
import InstallHelpCard from '../src/components/InstallHelpCard.jsx';
import FactCardsPanel from '../src/components/FactCardsPanel.jsx';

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

    const fraudHtml = renderToStaticMarkup(
      React.createElement(VerdictCard, {
        verdict: 'fraud',
        reasons: [{ group: 'AUTHORITY', hi: 'उन्होंने पुलिस या CBI का नाम लिया।', en: 'They claimed to be from the police or CBI.' }],
        lang: 'hi',
        onExplain: () => {},
      })
    );
    expect(fraudHtml).toContain('असली पुलिस या बैंक फ़ोन पर पैसा नहीं माँगते।');
    expect(fraudHtml).toContain('उन्होंने पुलिस या CBI का नाम लिया।');
    expect(fraudHtml).toContain('क्यों?');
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

describe('Practice mode (Phase 9)', () => {
  it('provides 3 scenarios with Hindi and English lines', () => {
    expect(practiceScripts.length).toBe(3);
    for (const script of practiceScripts) {
      expect(script.id).toBeTruthy();
      expect(script.title.hi).toBeTruthy();
      expect(script.title.en).toBeTruthy();
      expect(script.lines.length).toBeGreaterThanOrEqual(4);
      for (const line of script.lines) {
        expect(line.hi).toBeTruthy();
        expect(line.en).toBeTruthy();
      }
    }
  });

  it('every practice script passes through rules.analyze as fraud in both hi and en', () => {
    for (const script of practiceScripts) {
      for (const lang of ['hi', 'en']) {
        const fullText = getFullScriptText(script, lang);
        const result = analyze(fullText);
        expect(result.verdict, `${script.id} (${lang}) should be fraud`).toBe('fraud');
      }
    }
  });

  it('renders PracticeBanner, PracticeHome, PracticeStep, and PracticeScoreCard', () => {
    const bannerHtml = renderToStaticMarkup(React.createElement(PracticeBanner, { lang: 'hi' }));
    expect(bannerHtml).toContain('Abhyas');

    const homeHtml = renderToStaticMarkup(
      React.createElement(PracticeHome, { lang: 'hi', onSelectScenario: () => {}, onExit: () => {} })
    );
    expect(homeHtml).toContain('नकली पुलिस');
    expect(homeHtml).toContain('नकली बैंक KYC');
    expect(homeHtml).toContain('नकली कूरियर');

    const stepHtml = renderToStaticMarkup(
      React.createElement(PracticeStep, {
        scenario: practiceScripts[0],
        lineIndex: 0,
        lang: 'hi',
      })
    );
    expect(stepHtml).toContain('यहाँ फ़ोन hold पर रखिए और बोलो दबाइए');

    const scoreHtml = renderToStaticMarkup(
      React.createElement(PracticeScoreCard, { lang: 'hi' })
    );
    expect(scoreHtml).toContain('दोबारा अभ्यास करें');
    expect(scoreHtml).toContain('hold पर रखा');
  });
});

describe('PWA manifest, service worker, and install help (Phase 11)', () => {
  it('has a valid manifest.webmanifest with standalone display and local 192/512 icons', () => {
    const manifestPath = path.resolve(process.cwd(), 'public/manifest.webmanifest');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.name).toBe('Pehle Poochho');
    expect(manifest.short_name).toBe('Pehle Poochho');
    expect(manifest.display).toBe('standalone');
    const sizes = manifest.icons.map(i => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    for (const icon of manifest.icons) {
      expect(icon.src.startsWith('/')).toBe(true);
      const assetPath = path.resolve(process.cwd(), 'public', icon.src.slice(1));
      expect(fs.existsSync(assetPath)).toBe(true);
    }
  });

  it('service worker caches only same-origin files and references no external URLs', () => {
    const swPath = path.resolve(process.cwd(), 'public/sw.js');
    const swSource = fs.readFileSync(swPath, 'utf8');
    expect(swSource).toContain('url.origin !== self.location.origin');
    expect(swSource).toContain("url.pathname === '/sw.js'");
    expect(swSource).not.toMatch(/https?:\/\//i);
  });

  it('nginx.conf prevents long-term caching of sw.js', () => {
    const nginxPath = path.resolve(process.cwd(), 'nginx.conf');
    const nginxConf = fs.readFileSync(nginxPath, 'utf8');
    expect(nginxConf).toContain('location = /sw.js');
    expect(nginxConf).toContain('no-cache, no-store, must-revalidate');
  });

  it('renders InstallHelpCard with Hindi Android Chrome steps', () => {
    const html = renderToStaticMarkup(
      React.createElement(InstallHelpCard, { lang: 'hi', onDismiss: () => {} })
    );
    expect(html).toContain('Home Screen');
    expect(html).toContain('Chrome');
    expect(html).toContain('Add to Home screen');
  });
});

describe('Sach ya Jhooth cards (Phase 12)', () => {
  it('provides 8 bilingual fact cards with claim, answer, and explanation', () => {
    expect(factCards.length).toBe(8);
    for (const card of factCards) {
      expect(card.id).toBeTruthy();
      expect(typeof card.isTrue).toBe('boolean');
      expect(card.claim.hi).toBeTruthy();
      expect(card.claim.en).toBeTruthy();
      expect(card.answer.hi).toBeTruthy();
      expect(card.answer.en).toBeTruthy();
      expect(card.explanation.hi).toBeTruthy();
      expect(card.explanation.en).toBeTruthy();
    }
  });

  it('renders FactCardsPanel with claim, answer, speak button, and navigation', () => {
    const htmlHi = renderToStaticMarkup(
      React.createElement(FactCardsPanel, { lang: 'hi', onSpeak: () => {}, onBack: () => {} })
    );
    expect(htmlHi).toContain('digital arrest');
    expect(htmlHi).toContain('झूठ');
    expect(htmlHi).toContain('इस कार्ड को सुनें');
    expect(htmlHi).toContain('1 / 8');
  });
});
