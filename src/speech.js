/**
 * speech.js - Speech recognition and TTS wrappers for Pehle Poochho
 * Uses browser Web Speech API (SpeechRecognition + speechSynthesis).
 * Handles all error cases gracefully.
 */

import { analyze } from './rules.js';

// ==============================
// SPEECH RECOGNITION
// ==============================

const SpeechRecognition = typeof window !== 'undefined'
  ? (window.SpeechRecognition || window.webkitSpeechRecognition)
  : null;

export const recognitionSupported = !!SpeechRecognition;

/**
 * Pick the alternative transcript that contains the most rule-engine keywords
 * before falling back to the first alternative.
 */
function pickBestAlternative(results) {
  if (!results || results.length === 0) return { text: '', confidence: 0, alternatives: [] };

  const lastResult = results[results.length - 1];
  if (!lastResult || lastResult.length === 0) return { text: '', confidence: 0, alternatives: [] };

  const alternatives = [];
  for (let i = 0; i < lastResult.length; i++) {
    alternatives.push({
      text: (lastResult[i].transcript || '').trim(),
      confidence: typeof lastResult[i].confidence === 'number' ? lastResult[i].confidence : 0,
    });
  }

  let bestIdx = 0;
  let bestScore = -1;
  for (let i = 0; i < alternatives.length; i++) {
    const result = analyze(alternatives[i].text);
    if (result.score > bestScore) {
      bestScore = result.score;
      bestIdx = i;
    }
  }

  if (bestScore <= 0) bestIdx = 0;

  return {
    text: alternatives[bestIdx].text,
    confidence: alternatives[bestIdx].confidence,
    alternatives: alternatives.map(a => a.text),
  };
}

/**
 * Create a speech recognition listener.
 *
 * @param {Object} options
 * @param {string} options.lang - Language code (default: 'hi-IN')
 * @param {function} options.onInterim - Called with interim transcript text
 * @param {function} options.onFinal - Called with { text, confidence, alternatives, lowConfidence }
 * @param {function} options.onError - Called with error kind string
 * @param {function} options.onEnd - Called when recognition ends
 * @returns {{ start: function, stop: function, abort: function, supported: boolean }}
 */
export function createListener(options = {}) {
  if (!SpeechRecognition) {
    return {
      supported: false,
      start: () => {
        options.onError?.('unsupported');
        options.onEnd?.();
      },
      stop: () => {},
      abort: () => {},
    };
  }

  const initialLang = options.lang || 'hi-IN';
  let recognition = null;
  let postResultTimer = null;
  let noSpeechTimer = null;
  let speechHeard = false;
  let lastInterim = '';
  let finished = false;
  let retriedEn = false;

  function clearTimers() {
    if (postResultTimer) { clearTimeout(postResultTimer); postResultTimer = null; }
    if (noSpeechTimer) { clearTimeout(noSpeechTimer); noSpeechTimer = null; }
  }

  function detachHandlers() {
    if (recognition) {
      try {
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.onspeechstart = null;
      } catch { /* ignore */ }
    }
  }

  function cleanup() {
    finished = true;
    clearTimers();
    detachHandlers();
  }

  function startWithLang(activeLang) {
    clearTimers();
    detachHandlers();
    finished = false;
    speechHeard = false;
    lastInterim = '';

    try {
      recognition = new SpeechRecognition();
      recognition.lang = activeLang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 3;
    } catch {
      cleanup();
      options.onError?.('unsupported');
      options.onEnd?.();
      return;
    }

    // If no speech starts within 4 seconds, stop and report 'no-speech'
    noSpeechTimer = setTimeout(() => {
      if (!speechHeard && !finished) {
        try { recognition.stop(); } catch { /* ignore */ }
        cleanup();
        options.onError?.('no-speech');
        options.onEnd?.();
      }
    }, 4000);

    recognition.onspeechstart = () => {
      speechHeard = true;
      if (noSpeechTimer) { clearTimeout(noSpeechTimer); noSpeechTimer = null; }
    };

    recognition.onresult = (event) => {
      if (finished) return;
      speechHeard = true;
      if (noSpeechTimer) { clearTimeout(noSpeechTimer); noSpeechTimer = null; }

      let interimText = '';
      let hasFinal = false;

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          hasFinal = true;
        } else {
          interimText += result[0].transcript;
        }
      }

      if (interimText && !hasFinal) {
        lastInterim = interimText.trim();
        options.onInterim?.(lastInterim);

        // Finish 2 seconds after the last result if no further speech arrives
        if (postResultTimer) clearTimeout(postResultTimer);
        postResultTimer = setTimeout(() => {
          if (!finished && recognition) {
            try { recognition.stop(); } catch { /* ignore */ }
          }
        }, 2000);
        return;
      }

      if (hasFinal) {
        const best = pickBestAlternative(event.results);
        try { recognition.stop(); } catch { /* ignore */ }
        cleanup();

        if (!best.text) {
          options.onError?.('low-confidence');
        } else {
          options.onFinal?.({
            ...best,
            lowConfidence: best.confidence > 0 && best.confidence < 0.5,
          });
        }
        options.onEnd?.();
      }
    };

    recognition.onerror = (event) => {
      if (finished) return;

      // Retry once with en-IN if hi-IN is unsupported
      if (event.error === 'language-not-supported' && activeLang === 'hi-IN' && !retriedEn) {
        retriedEn = true;
        startWithLang('en-IN');
        return;
      }

      cleanup();

      const errorMap = {
        'no-speech': 'no-speech',
        'audio-capture': 'audio-capture',
        'not-allowed': 'not-allowed',
        'network': 'network',
        'service-not-allowed': 'not-allowed',
        'aborted': 'other',
      };

      const kind = errorMap[event.error] || 'other';
      options.onError?.(kind);
      options.onEnd?.();
    };

    recognition.onend = () => {
      if (finished) return;

      if (lastInterim) {
        // Post-result 2s stop triggered without browser emitting isFinal: hand off interim with low confidence
        const fallbackText = lastInterim;
        cleanup();
        options.onFinal?.({
          text: fallbackText,
          confidence: 0.4,
          alternatives: [fallbackText],
          lowConfidence: true,
        });
        options.onEnd?.();
        return;
      }

      cleanup();
      if (!speechHeard) {
        options.onError?.('no-speech');
      }
      options.onEnd?.();
    };

    try {
      recognition.start();
    } catch (e) {
      cleanup();
      if (e.message && e.message.includes('already started')) {
        try { recognition.stop(); } catch { /* ignore */ }
        options.onError?.('other');
      } else {
        options.onError?.('unsupported');
      }
      options.onEnd?.();
    }
  }

  function start() {
    retriedEn = false;
    startWithLang(initialLang);
  }

  function stop() {
    if (recognition && !finished) {
      try { recognition.stop(); } catch { /* ignore */ }
    }
    cleanup();
  }

  function abort() {
    if (recognition && !finished) {
      try { recognition.abort(); } catch { /* ignore */ }
    }
    cleanup();
  }

  return { start, stop, abort, supported: true };
}


// ==============================
// TEXT TO SPEECH (TTS)
// ==============================

let voicesLoaded = false;
let cachedVoices = [];
const voiceListeners = new Set();

function notifyVoiceListeners() {
  for (const cb of voiceListeners) {
    try { cb(cachedVoices); } catch { /* ignore */ }
  }
}

function loadVoices() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve([]);
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      cachedVoices = voices;
      voicesLoaded = true;
      notifyVoiceListeners();
      resolve(voices);
      return;
    }

    const timeout = setTimeout(() => {
      cachedVoices = window.speechSynthesis.getVoices();
      voicesLoaded = true;
      notifyVoiceListeners();
      resolve(cachedVoices);
    }, 1000);

    window.speechSynthesis.onvoiceschanged = () => {
      clearTimeout(timeout);
      cachedVoices = window.speechSynthesis.getVoices();
      voicesLoaded = true;
      notifyVoiceListeners();
      resolve(cachedVoices);
    };
  });
}

function findVoice(lang) {
  const langLower = lang.toLowerCase();
  let voice = cachedVoices.find(v => v.lang.toLowerCase() === langLower);
  if (voice) return voice;

  const prefix = langLower.split('-')[0];
  voice = cachedVoices.find(v => v.lang.toLowerCase().startsWith(prefix));
  if (voice) return voice;

  if (prefix !== 'en') {
    voice = cachedVoices.find(v => v.lang.toLowerCase().startsWith('en-in'));
    if (voice) return voice;
    voice = cachedVoices.find(v => v.lang.toLowerCase().startsWith('en'));
  }

  return null;
}

/**
 * Check if a Hindi voice is available.
 */
export function hasHindiVoice() {
  if (!voicesLoaded || typeof window === 'undefined' || !window.speechSynthesis) return false;
  return cachedVoices.some(v => v.lang.toLowerCase().startsWith('hi'));
}

/**
 * Speak text using the browser's speech synthesis.
 * Returns a Promise that resolves when speech ends.
 * Cancels any speech in progress first.
 *
 * @param {string} text - Text to speak
 * @param {string} lang - Language code (default: 'hi-IN')
 * @param {{ rate?: number, pitch?: number }} [options] - Optional voice rate/pitch overrides
 * @returns {Promise<void>}
 */
export function speak(text, lang = 'hi-IN', options = {}) {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();

    if (!text || text.trim() === '') {
      resolve();
      return;
    }

    const startSpeech = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = typeof options.rate === 'number' ? options.rate : 0.85;
      utterance.pitch = typeof options.pitch === 'number' ? options.pitch : 1;

      const voice = findVoice(lang);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = lang;
      }

      let resolved = false;

      const safetyTimeout = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
          resolve();
        }
      }, 30000);

      utterance.onend = () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(safetyTimeout);
          resolve();
        }
      };

      utterance.onerror = () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(safetyTimeout);
          resolve();
        }
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        if (!resolved) {
          resolved = true;
          clearTimeout(safetyTimeout);
          resolve();
        }
      }
    };

    if (!voicesLoaded) {
      loadVoices().then(startSpeech);
    } else {
      startSpeech();
    }
  });
}

/**
 * Stop any currently speaking utterance.
 */
export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch { /* ignore */ }
  }
}

/**
 * Check if speech synthesis is supported.
 */
export const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Initialize voices early and optionally subscribe to voice load completion.
 */
export function initVoices(onReady) {
  if (typeof onReady === 'function') {
    voiceListeners.add(onReady);
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    loadVoices();
  }
  return () => {
    if (typeof onReady === 'function') {
      voiceListeners.delete(onReady);
    }
  };
}
