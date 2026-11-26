# Pehle Poochho - पहले पूछो

**Voice-first scam call checker for Indian senior citizens (60+)**

> *"Pehle Poochho" = "Ask first" in Hindi*

## The Problem

Indian seniors receive phone calls from scammers pretending to be police, CBI, or bank officials who threaten arrest or account freezing and pressure them to transfer money via UPI immediately. The senior is scared, rushed, cannot type or navigate menus, and often loses money during a single call.

## The Solution

A voice-first app where the senior:
1. Puts the caller on **hold**
2. Opens this app and **speaks** what happened (Hindi, English, or Hinglish)
3. Gets a **spoken and visual verdict** in simple Hindi
4. Can **alert a family member** with one tap
5. Gets the **1930 cyber crime helpline** number

Voice is the primary interface, not an add-on. Every piece of text is also spoken aloud.

## Why Voice-First?

- Seniors often have weak eyesight and shaky hands
- They cannot type Hindi on a phone keyboard quickly
- They may not read English
- In a moment of panic, speaking is natural; navigating menus is not

## Quick Start

```bash
# One command to build and run
docker compose up --build

# Open in browser
# http://localhost:3000
```

That's it. **No API keys. No environment variables. No secrets.**

To stop:
```bash
docker compose down
```

### Local Development

```bash
npm install
npm run dev    # Start Vite dev server
npm test       # Run tests
npm run build  # Production build
```

## No Keys Required

This app requires **ZERO secret keys and ZERO environment variables**. It makes **no external network calls** at runtime — no CDN fonts, no analytics, no external scripts. Everything runs locally in the browser.

## Supported Browsers

| Browser | Speech Recognition | TTS | Button Mode |
|---------|-------------------|-----|-------------|
| **Chrome (Android/Desktop)** | ✅ Full | ✅ | ✅ |
| **Edge (Android/Desktop)** | ✅ Full | ✅ | ✅ |
| **Firefox** | ❌ | ✅ | ✅ (default) |
| **Safari/iOS** | ⚠️ Partial | ✅ | ✅ |

> **Note:** Speech recognition requires internet access (Chrome sends audio to Google servers for processing). The app itself makes no network calls — only the browser's built-in speech API does.

> **Firefox and other browsers** without SpeechRecognition automatically fall back to Button Mode, where users answer yes/no questions to get a verdict.

## Demo Mode

For judges testing on machines without a microphone: tap **"Demo"** on the home screen to try four pre-built scenarios that run through the full pipeline without needing a mic.

## New Features (Phases 8–12)

- **"Why I Think So" Explanations**: Each verdict lists plain-language Hindi/English reasons for every matched signal group, a rule-of-thumb reminder on fraud verdicts (*"Asli police ya bank phone par paisa nahi maangte"*), and a **"क्यों? / Why?"** button to read the reasons aloud on demand.
- **Practice Mode (Abhyas)**: A guided family practice mode with 3 scripted scam scenarios (`src/practiceScripts.js`: police/CBI arrest, bank KYC, courier parcel) in Hindi and English. The fake caller speaks at a different voice rate/pitch, a clear **"Abhyas"** banner stays visible on every screen, and a 3-habit scorecard celebrates putting the phone on hold, checking with Pehle Poochho, and sending no money.
- **Installable PWA**: Includes `public/manifest.webmanifest`, locally generated 192×192 and 512×512 PNG icons plus SVG icon, a same-origin-only service worker (`public/sw.js`, served with `Cache-Control: no-cache, no-store, must-revalidate` in `nginx.conf`) for offline screens/rules/demo/practice, an offline indicator (*"Awaaz pehchaan ke liye internet chahiye"*), and a one-time dismissible Android Chrome *"Add to home screen"* help card.
- **Sach ya Jhooth? Cards**: 8 local swipeable and button-paged True/False awareness cards (`src/factCards.js`) in Hindi and English, each with a speak button.

## Architecture

```
┌──────────────────────────────────────────────────┐
│                     Browser                       │
│                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────┐ │
│  │  Web Speech  │  │   Speech    │  │   TTS    │ │
│  │  Recognition │──│   speech.js │──│  Wrapper │ │
│  │  API         │  │             │  │          │ │
│  └──────┬───────┘  └──────┬──────┘  └──────────┘ │
│         │                 │                       │
│         ▼                 ▼                       │
│  ┌─────────────┐  ┌─────────────┐                │
│  │ normalize.js │  │  rules.js   │                │
│  │ Text cleanup │──│ Scam rules  │                │
│  │ Alias tables │  │ 4 keyword   │                │
│  │ Fuzzy match  │  │ groups      │                │
│  └──────────────┘  └──────┬──────┘                │
│                           │                       │
│                    ┌──────▼──────┐                 │
│                    │   App.jsx   │                 │
│                    │ State       │                 │
│                    │ Machine     │                 │
│                    └──────┬──────┘                 │
│                           │                       │
│         ┌─────────────────┼─────────────────┐     │
│         ▼                 ▼                 ▼     │
│  ┌────────────┐  ┌──────────────┐  ┌──────────┐ │
│  │ Verdict    │  │ Family Alert │  │ Report   │ │
│  │ Card       │  │ WhatsApp/SMS │  │ 1930     │ │
│  └────────────┘  └──────────────┘  └──────────┘ │
└──────────────────────────────────────────────────┘
```

## Rules Engine

The verdict logic is **deterministic rules, not an AI model**. It is intentionally cautious: when in doubt, it errs on the side of safety.

### Four Keyword Groups

| Group | Purpose | Example Terms |
|-------|---------|---------------|
| **AUTHORITY** | Impersonating officials | police, CBI, ED, income tax, court, bank manager, RBI, officer, warrant |
| **THREAT** | Threats and intimidation | arrest/giraftar, jail, FIR, account band/freeze, drugs, digital arrest, money laundering |
| **PRESSURE** | Urgency and secrecy | abhi/turant/jaldi, immediately, kisi ko mat batana, phone mat kaatna, deadline |
| **PAYMENT** | Money or credential demands | paise bhejo, UPI, OTP, PIN, safe account, gift card, QR, verification fee |

Each group contains 12+ terms in English, Roman Hindi, and Devanagari.

### Verdict Logic

| Condition | Verdict |
|-----------|---------|
| 2+ different groups hit | **FRAUD** 🚨 |
| 1 group hit | **UNSURE** ⚠️ |
| 0 groups hit | **NONE** ℹ️ (still warns about OTP/PIN) |

### Hard Overrides (always FRAUD)

- "Digital arrest" phrase (English or Hindi) — regardless of other groups
- OTP or PIN request + any other group
- "Safe account" or "verification fee" + any other group

### Follow-up Questions

For UNSURE verdicts, three yes/no questions narrow the verdict:
1. Is the person asking for money?
2. Did they tell you not to tell anyone?
3. Are they scaring you with arrest or a blocked account?

Two or more "yes" answers → upgrades to FRAUD. Otherwise stays UNSURE (never downgrades to NONE).

### Text Processing

- Normalizes text: lowercase, remove punctuation, collapse whitespace
- Canonicalizes spelling variants (e.g., giraftaar/giraphtar → giraftar)
- Maps Devanagari words to canonical Roman Hindi forms
- Fuzzy matching: words ≥ 6 chars with Levenshtein distance ≤ 1
- Multi-word phrase matching allowing one filler word

## Failure Handling

| Failure | Response |
|---------|----------|
| No speech / silence 4s | "Phone closer, speak again." Auto-retry up to 2x |
| Low confidence / empty | CONFIRM screen: "Did you say this?" |
| 2 failed retries | Switch to Button Mode with yes/no questions |
| Mic permission denied | Explain how to fix, offer Button Mode + Demo |
| No microphone | Offer Button Mode + Demo Mode |
| Unsupported browser | Friendly notice, default to Button Mode |
| No Hindi TTS voice | Small notice, keep all text visible on screen |
| Network error | Explain, offer Button Mode |
| 90s inactivity | Reset to Home screen |

## Running Tests

```bash
npm test
npm run eval
```

Test suite (`tests/normalize.test.js`, `tests/rules.test.js`, `tests/integration.test.js`) covers:
- Pure Hindi, English, Hinglish, and Devanagari inputs
- Spelling variants, nukta stripping, fuzzy matching, and false-friend guards (e.g., `office` vs `officer`)
- Each hard override rule and per-group human-readable reasons
- Single-group unsure verdicts and zero-keyword normal calls
- Edge cases (empty string, very long input, mixed case, unsupported scripts)
- Follow-up question logic, voice yes/no parsing, demo scenarios, practice scripts, fact cards, PWA manifest/service worker checks, family links, and SSR rendering

## Accuracy (rule-based, on our own 60-sample set)

> **Note:** This 60-sample dataset (`tests/evalSet.json`, evaluated via `npm run eval`) is small and self-written (30 scams, 20 normal calls, 10 ambiguous calls across Hindi, Hinglish, Devanagari, English, and common typos). It measures rule coverage on representative patterns, not real-world call distribution.

| Metric | Value |
|--------|-------|
| **Scam Recall (`fraud` → `fraud`)** | **100.0% (30 / 30)** |
| **Scam Precision** | **100.0% (30 / 30)** |
| **Scam F1 Score** | **100.0%** |
| **Normal calls flagged as `fraud` (FP rate)** | **0.0% (0 / 20)** |
| **Normal calls flagged as `unsure`** | **0.0% (0 / 20)** |
| **Exact 3-class accuracy** | **100.0% (60 / 60)** |

### Confusion Matrix (Actual rows × Predicted columns)

| Actual \ Predicted | `fraud` | `unsure` | `none` |
|--------------------|---------|----------|--------|
| **`fraud` (30)** | 30 | 0 | 0 |
| **`unsure` (10)** | 0 | 10 | 0 |
| **`none` (20)** | 0 | 0 | 20 |

For manual Speech API testing in Chrome, open `#/speechtest`.

## Known Limitations

1. **Cannot put a phone call on hold from the browser.** The app shows a reminder card: "Put the caller on hold first, then speak here."

2. **The rules do not understand negation.** "They did NOT say arrest" would still flag "arrest" as a threat term. The app is intentionally cautious — false positives are better than missed scams.

3. **Browser speech recognition may mishear strong accents.** Hindi speech recognition quality depends on the browser's speech service. The app selects the best alternative and falls back to Button Mode on failure.

4. **Cautious defaults can cause false alarms.** A delivery person saying "jaldi" (urgently) could trigger an UNSURE verdict. This is by design — the app never says a payment is safe.

5. **Speech recognition requires internet.** Chrome's Web Speech API sends audio to Google servers. The app itself makes no network calls.

6. **No audio or transcript storage.** By design, nothing is stored. This means the user cannot review past checks.

## Future Work

- **Bhashini integration** — Use India's national language AI platform for better Hindi/regional language speech recognition
- **More languages** — Tamil, Telugu, Bengali, Marathi, and other Indian languages
- **On-device models** — Run speech recognition locally for privacy
- **Community-reported numbers** — Crowdsourced scam phone number database
- **Regional scam patterns** — Location-specific scam detection rules
- **Family dashboard** — Let family members see alerts remotely

## Competition Theme

**"Everyday access for all"** — This app makes scam protection accessible to the most vulnerable: seniors with weak eyesight, shaky hands, and limited tech literacy. Voice-first design means no typing, no menus, no reading required.

## Privacy

- **No data stored** except family contact name/phone, UI preferences (language, bigger text), and install-help dismissal flag in `localStorage`
- **No audio recorded or saved** — ever
- **No transcripts stored** — ever
- **No external API calls** — no data leaves the device
- **No tracking or analytics**
- **No cookies** (only `localStorage` for settings)

## Tech Stack

- React 18 + Vite (plain JavaScript, no TypeScript)
- Web Speech API (SpeechRecognition + speechSynthesis)
- System fonts only (no external fonts/CDN)
- Docker: multi-stage build (node:20-alpine → nginx:alpine)
- Zero dependencies beyond React, Vite, and vitest

## License

MIT
