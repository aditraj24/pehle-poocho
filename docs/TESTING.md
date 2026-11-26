# Test Matrix - Pehle Poochho

Testing matrix covering automated unit/integration tests and manual browser verification steps.

## Automated Tests (`npm test`)

Verified in Vitest (`tests/normalize.test.js`, `tests/rules.test.js`, `tests/integration.test.js`):
- Text normalization, Devanagari nukta stripping, Devanagari digits, repeated character collapsing, Levenshtein distance, fuzzy matching, unsupported script detection
- Rules engine across Hindi Devanagari, Hinglish, English, hard overrides (`digital arrest`, `OTP`/`PIN` + other group, `safe account`/`verification fee` + other group), single-group `unsure`, zero-group `none`, `applyAnswers`, `parseYesNo`
- All 4 demo scenarios through `analyze()`
- `familyAlert.js` phone validation, normalization, `wa.me` and `sms:` links
- `i18n.js` completeness across `hi` and `en`
- `speech.js` graceful handling when Web Speech API is absent
- React component rendering (`App`, `VerdictCard`, `ReportCard`, `DemoPanel`, `SettingsPanel`, `SpeechTest`)

## Manual Browser Verification Matrix

Run in Chrome/Edge (Desktop & Android) and Firefox:

| # | Case | How to Trigger | Expected Result |
|---|------|---------------|-----------------|
| 1 | Normal speech (Hinglish) | Tap Speak, say "Police ne kaha giraftar karenge paise bhejo" | Transcript appears, verdict: FRAUD |
| 2 | Normal speech (Hindi Devanagari) | Use Demo Scenario 2 or speak in Hindi | Verdict: FRAUD |
| 3 | Normal speech (English) | Speak "This is police we have arrest warrant transfer money" | Verdict: FRAUD |
| 4 | No speech / silence 4s | Open mic, stay silent for 4+ seconds | "Thoda shor hai..." message, auto-retry up to 2x |
| 5 | Low confidence / <3 words | Speak 1-2 words or mumble | CONFIRM screen: "Kya aapne yeh kaha?" with Haan/Nahi (buttons or voice) |
| 6 | Mic permission denied | Deny mic permission in browser | MIC_ERROR screen, offers Button Mode and Demo Mode |
| 7 | No microphone available | Test on machine without mic (`audio-capture`) | MIC_ERROR screen, offers Button Mode and Demo Mode |
| 8 | Unsupported browser (Firefox) | Open app in Firefox (no SpeechRecognition) | Friendly notice, defaults directly to Button Mode |
| 9 | Network error | Disconnect internet during Chrome recognition | Network error message, offers Button Mode |
| 10 | 2 failed retries -> Button Mode | Trigger no-speech twice in a row | Switches to Button Mode with 3 yes/no questions |
| 11 | Other language script | Feed non-Latin/non-Devanagari transcript (e.g. Tamil/Bengali) | "Main abhi Hindi aur English samajhta hoon", switches to Button Mode |
| 12 | No Hindi TTS voice | Browser without `hi-*` voice | Notice bar shown, all text remains visible on screen |
| 13 | Safe default in Button Mode | Tap "Not sure — What should I do?" in Button Mode | Speaks & shows "Koi paisa mat bhejiye. Call kaat dijiye. Parivaar ko phone kijiye." |
| 14 | Demo Mode (all 4 scenarios) | Open Demo -> Play each of 4 scenarios | S1: FRAUD, S2: FRAUD, S3: NONE, S4: UNSURE -> Questions |
| 15 | Family Alert links | Save 10-digit number in Settings, trigger Family alert -> Haan | `wa.me/91...` and `sms:+91...` links rendered, never auto-sent |
| 16 | Report 1930 | Navigate to Report screen | `tel:1930` button and Start Over button |
| 17 | Persistent footer | Visit any screen | "Dobara sunao" (Repeat) and "Shuru se" (Restart) always accessible |
| 18 | 90s inactivity reset | Leave app idle on non-Home screen for 90s | Speaks reset notice and returns to Home |
| 19 | Responsive 360px / 414px | DevTools mobile viewports 360px and 414px | Single column, no horizontal overflow, 72px+ buttons |
| 20 | Speech diagnostics | Open `#/speechtest` | Displays API support, allows manual STT and TTS testing |

## Environment Note
- Automated Vitest suite and Vite production build were executed and passed in this workspace.
- Docker Daemon (`docker compose up --build`) and live Chrome DevTools remote debugging were not active on the host during verification, so live container startup and live browser interaction should be executed on a host with Docker Desktop and Chrome running.
