import React, { useReducer, useEffect, useRef, useState } from 'react';
import { ShieldIcon, MicIcon, StopIcon, SpeakerIcon } from './components/Icons.jsx';
import { t } from './i18n.js';
import { analyze, applyAnswers, followUpQuestions, parseYesNo } from './rules.js';
import { detectUnsupportedScript } from './normalize.js';
import { createListener, speak, stopSpeaking, recognitionSupported, hasHindiVoice, initVoices } from './speech.js';
import {
  loadLanguage,
  saveLanguage,
  loadBiggerText,
  saveBiggerText,
  loadInstallHelpDismissed,
  saveInstallHelpDismissed,
} from './familyAlert.js';

import BigButton from './components/BigButton.jsx';
import Transcript from './components/Transcript.jsx';
import VerdictCard from './components/VerdictCard.jsx';
import QuestionCard from './components/QuestionCard.jsx';
import FamilyCard from './components/FamilyCard.jsx';
import ReportCard from './components/ReportCard.jsx';
import HoldReminder from './components/HoldReminder.jsx';
import LanguageToggle from './components/LanguageToggle.jsx';
import DemoPanel from './components/DemoPanel.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import MicStatus from './components/MicStatus.jsx';
import SpeechTest from './components/SpeechTest.jsx';
import InstallHelpCard from './components/InstallHelpCard.jsx';
import FactCardsPanel from './components/FactCardsPanel.jsx';
import practiceScripts from './practiceScripts.js';
import {
  PracticeBanner,
  PracticeHome,
  PracticeStep,
  PracticeScoreCard,
} from './components/PracticePanel.jsx';

// ==============================
// STATE MACHINE
// ==============================

const STATES = {
  HOME: 'HOME',
  LISTENING: 'LISTENING',
  CONFIRM: 'CONFIRM',
  ANALYZING: 'ANALYZING',
  VERDICT_FRAUD: 'VERDICT_FRAUD',
  VERDICT_UNSURE: 'VERDICT_UNSURE',
  VERDICT_NONE: 'VERDICT_NONE',
  QUESTIONS: 'QUESTIONS',
  FAMILY: 'FAMILY',
  REPORT: 'REPORT',
  RETRY: 'RETRY',
  BUTTON_MODE: 'BUTTON_MODE',
  MIC_ERROR: 'MIC_ERROR',
  SAFE_DEFAULT: 'SAFE_DEFAULT',
  DEMO: 'DEMO',
  SETTINGS: 'SETTINGS',
  PRACTICE_HOME: 'PRACTICE_HOME',
  PRACTICE_STEP: 'PRACTICE_STEP',
  PRACTICE_SCORECARD: 'PRACTICE_SCORECARD',
  FACT_CARDS: 'FACT_CARDS',
};

const initialLang = loadLanguage();

function getInitialState() {
  return {
    screen: recognitionSupported ? STATES.HOME : STATES.BUTTON_MODE,
    lang: initialLang,
    biggerText: loadBiggerText(),
    transcript: '',
    interimText: '',
    confidence: 1,
    analysisResult: null,
    currentQuestion: 0,
    answers: [],
    retryCount: 0,
    lastSpokenMessage: t('welcomeSpeak', initialLang),
    errorKind: recognitionSupported ? null : 'unsupported',
    demoMode: false,
    micBlocked: !recognitionSupported,
    practiceActive: false,
    practiceScenarioId: null,
    practiceLineIndex: 0,
    practiceAccumulatedText: '',
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'GO_HOME':
      return {
        ...getInitialState(),
        screen: STATES.HOME,
        lang: state.lang,
        biggerText: state.biggerText,
        lastSpokenMessage: t('welcomeSpeak', state.lang),
        micBlocked: state.micBlocked,
      };

    case 'START_LISTENING':
      return {
        ...state,
        screen: STATES.LISTENING,
        transcript: '',
        interimText: '',
        confidence: 1,
        analysisResult: null,
        errorKind: null,
        demoMode: false,
      };

    case 'SET_INTERIM':
      return { ...state, interimText: action.text };

    case 'SET_FINAL':
      return {
        ...state,
        transcript: action.text,
        confidence: action.confidence,
        interimText: '',
      };

    case 'GO_CONFIRM':
      return { ...state, screen: STATES.CONFIRM };

    case 'GO_ANALYZING':
      return { ...state, screen: STATES.ANALYZING };

    case 'SET_VERDICT':
      return {
        ...state,
        screen: action.verdict === 'fraud'
          ? STATES.VERDICT_FRAUD
          : action.verdict === 'unsure'
            ? STATES.VERDICT_UNSURE
            : STATES.VERDICT_NONE,
        analysisResult: action.result,
        practiceAccumulatedText: state.practiceActive && action.combinedTranscript
          ? action.combinedTranscript
          : state.practiceAccumulatedText,
      };

    case 'GO_QUESTIONS':
      return {
        ...state,
        screen: STATES.QUESTIONS,
        currentQuestion: 0,
        answers: [],
      };

    case 'ANSWER_QUESTION': {
      const newAnswers = [...state.answers, action.answer];
      if (newAnswers.length >= followUpQuestions.length) {
        const currentVerdict = state.analysisResult?.verdict || 'unsure';
        const finalVerdict = applyAnswers(currentVerdict, newAnswers);
        return {
          ...state,
          answers: newAnswers,
          screen: finalVerdict === 'fraud' ? STATES.VERDICT_FRAUD : STATES.VERDICT_UNSURE,
          analysisResult: {
            ...state.analysisResult,
            verdict: finalVerdict,
          },
        };
      }
      return {
        ...state,
        answers: newAnswers,
        currentQuestion: state.currentQuestion + 1,
      };
    }

    case 'GO_FAMILY':
      return { ...state, screen: STATES.FAMILY };

    case 'GO_REPORT':
      return { ...state, screen: STATES.REPORT };

    case 'GO_RETRY':
      return {
        ...state,
        screen: STATES.RETRY,
        retryCount: state.retryCount + 1,
        errorKind: action.errorKind || null,
      };

    case 'GO_BUTTON_MODE':
      return {
        ...state,
        screen: STATES.BUTTON_MODE,
        currentQuestion: 0,
        answers: [],
        errorKind: action.errorKind ?? state.errorKind,
      };

    case 'GO_MIC_ERROR':
      return {
        ...state,
        screen: STATES.MIC_ERROR,
        errorKind: action.errorKind,
        micBlocked: true,
      };

    case 'GO_SAFE_DEFAULT':
      return { ...state, screen: STATES.SAFE_DEFAULT };

    case 'GO_DEMO':
      return { ...state, screen: STATES.DEMO };

    case 'PLAY_DEMO':
      return {
        ...state,
        screen: STATES.ANALYZING,
        transcript: action.transcript,
        confidence: 1,
        demoMode: true,
      };

    case 'GO_SETTINGS':
      return { ...state, screen: STATES.SETTINGS };

    case 'GO_FACT_CARDS':
      return { ...state, screen: STATES.FACT_CARDS };

    case 'GO_PRACTICE':
      return {
        ...state,
        screen: STATES.PRACTICE_HOME,
        practiceActive: true,
        practiceScenarioId: null,
        practiceLineIndex: 0,
        practiceAccumulatedText: '',
        transcript: '',
        analysisResult: null,
      };

    case 'START_PRACTICE_SCENARIO':
      return {
        ...state,
        screen: STATES.PRACTICE_STEP,
        practiceActive: true,
        practiceScenarioId: action.scenarioId,
        practiceLineIndex: 0,
        practiceAccumulatedText: '',
        transcript: '',
        analysisResult: null,
      };

    case 'PLAY_PRACTICE_LINE':
      return {
        ...state,
        screen: STATES.ANALYZING,
        transcript: action.transcript,
        confidence: 1,
        demoMode: true,
      };

    case 'PRACTICE_NEXT_LINE':
      return {
        ...state,
        screen: STATES.PRACTICE_STEP,
        practiceLineIndex: state.practiceLineIndex + 1,
        transcript: '',
        interimText: '',
        analysisResult: null,
      };

    case 'PRACTICE_FINISH':
      return {
        ...state,
        screen: STATES.PRACTICE_SCORECARD,
        transcript: '',
        interimText: '',
      };

    case 'SET_LANG':
      saveLanguage(action.lang);
      return { ...state, lang: action.lang };

    case 'SET_BIGGER_TEXT':
      saveBiggerText(action.enabled);
      return { ...state, biggerText: action.enabled };

    case 'SET_LAST_SPOKEN':
      return { ...state, lastSpokenMessage: action.message };

    default:
      return state;
  }
}

// ==============================
// APP COMPONENT
// ==============================

export default function App() {
  const [state, dispatch] = useReducer(reducer, null, getInitialState);
  const [isSpeechTest, setIsSpeechTest] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#/speechtest'
  );
  const [voicesReady, setVoicesReady] = useState(false);
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [installHelpDismissed, setInstallHelpDismissed] = useState(
    () => loadInstallHelpDismissed()
  );

  const listenerRef = useRef(null);
  const yesNoListenerRef = useRef(null);
  const inactivityTimerRef = useRef(null);
  const mountedRef = useRef(false);

  const {
    screen,
    lang,
    biggerText,
    transcript,
    interimText,
    analysisResult,
    currentQuestion,
    answers,
    retryCount,
    lastSpokenMessage,
    errorKind,
    demoMode,
    micBlocked,
    practiceActive,
    practiceScenarioId,
    practiceLineIndex,
    practiceAccumulatedText,
  } = state;

  const currentPracticeScenario = practiceScripts.find(s => s.id === practiceScenarioId) || null;

  // Listen for hash route changes (#/speechtest)
  useEffect(() => {
    const onHashChange = () => {
      setIsSpeechTest(window.location.hash === '#/speechtest');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Initialize voices early and trigger re-render once voices load
  useEffect(() => {
    const unsub = initVoices(() => setVoicesReady(true));
    return unsub;
  }, []);

  // Track online/offline status
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 90-second inactivity reset back to HOME
  useEffect(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    if (screen === STATES.LISTENING || screen === STATES.HOME) return undefined;

    inactivityTimerRef.current = setTimeout(() => {
      speakAndShow(t('inactivityReset', lang));
      dispatch({ type: 'GO_HOME' });
    }, 90000);

    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [screen, lang]);

  // Speak welcome on HOME (both first open and returning to HOME)
  useEffect(() => {
    if (isSpeechTest) return;
    if (screen === STATES.HOME) {
      speakAndShow(t('welcomeSpeak', lang));
    } else if (!mountedRef.current && screen === STATES.BUTTON_MODE) {
      speakAndShow(t('unsupportedError', lang));
    }
    mountedRef.current = true;
  }, [screen, isSpeechTest]);

  // Auto-analyze after getting transcript
  useEffect(() => {
    if (screen === STATES.ANALYZING && transcript) {
      const combinedTranscript = practiceActive && practiceAccumulatedText
        ? `${practiceAccumulatedText} ${transcript}`
        : transcript;
      const result = analyze(combinedTranscript);
      const timer = setTimeout(() => {
        dispatch({
          type: 'SET_VERDICT',
          verdict: result.verdict,
          result,
          combinedTranscript,
        });
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [screen, transcript]);

  // Speak verdict or practice scorecard when screen changes
  useEffect(() => {
    if (screen === STATES.VERDICT_FRAUD) {
      speakAndShow(t('verdictFraud', lang));
    } else if (screen === STATES.VERDICT_UNSURE) {
      speakAndShow(t('verdictUnsure', lang));
    } else if (screen === STATES.VERDICT_NONE) {
      speakAndShow(t('verdictNone', lang));
    } else if (screen === STATES.SAFE_DEFAULT) {
      speakAndShow(t('safeDefault', lang));
    } else if (screen === STATES.PRACTICE_SCORECARD) {
      speakAndShow(t('practiceScoreSummary', lang));
    }
  }, [screen]);

  // Speak caller line with distinct caller rate/pitch on PRACTICE_STEP, then prompt
  useEffect(() => {
    let cancelled = false;
    if (screen === STATES.PRACTICE_STEP && currentPracticeScenario) {
      const line = currentPracticeScenario.lines[practiceLineIndex];
      if (line) {
        const lineText = line[lang] || line.hi;
        const promptText = practiceLineIndex === 0
          ? t('practicePromptFirst', lang)
          : t('practicePromptNext', lang);
        const speechLang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        dispatch({ type: 'SET_LAST_SPOKEN', message: `${lineText} ${promptText}` });
        speak(lineText, speechLang, { rate: 1.05, pitch: 0.85 }).then(() => {
          if (!cancelled) {
            speak(promptText, speechLang);
          }
        });
      }
    }
    return () => {
      cancelled = true;
    };
  }, [screen, practiceScenarioId, practiceLineIndex]);

  // Speak question and optionally listen for voice yes/no on CONFIRM and QUESTIONS
  useEffect(() => {
    let cancelled = false;

    const cleanupYesNo = () => {
      if (yesNoListenerRef.current) {
        yesNoListenerRef.current.abort();
        yesNoListenerRef.current = null;
      }
    };

    if (screen === STATES.QUESTIONS || screen === STATES.BUTTON_MODE) {
      const qKeys = ['question1', 'question2', 'question3'];
      if (currentQuestion < qKeys.length) {
        speakAndShow(t(qKeys[currentQuestion], lang)).then(() => {
          if (!cancelled && screen === STATES.QUESTIONS && recognitionSupported && !micBlocked && !demoMode) {
            startYesNoVoice((ans) => handleQuestionAnswer(ans));
          }
        });
      }
    } else if (screen === STATES.CONFIRM) {
      speakAndShow(t('confirmQuestion', lang)).then(() => {
        if (!cancelled && recognitionSupported && !micBlocked && !demoMode) {
          startYesNoVoice((ans) => handleConfirm(ans));
        }
      });
    }

    return () => {
      cancelled = true;
      cleanupYesNo();
    };
  }, [screen, currentQuestion]);

  function startYesNoVoice(onAnswer) {
    if (!recognitionSupported || micBlocked) return;
    if (yesNoListenerRef.current) {
      yesNoListenerRef.current.abort();
      yesNoListenerRef.current = null;
    }

    const listener = createListener({
      lang: lang === 'hi' ? 'hi-IN' : 'en-IN',
      onFinal: (res) => {
        yesNoListenerRef.current = null;
        const parsed = parseYesNo(res.text);
        if (parsed !== null) {
          onAnswer(parsed);
        }
      },
      onError: () => {
        yesNoListenerRef.current = null;
      },
    });
    yesNoListenerRef.current = listener;
    listener.start();
  }

  async function speakAndShow(message) {
    dispatch({ type: 'SET_LAST_SPOKEN', message });
    try {
      await speak(message, lang === 'hi' ? 'hi-IN' : 'en-IN');
    } catch {
      // TTS failure does not block UI
    }
  }

  function handleRepeat() {
    if (lastSpokenMessage) {
      speak(lastSpokenMessage, lang === 'hi' ? 'hi-IN' : 'en-IN');
    }
  }

  function processFinalTranscript(text, confidence) {
    if (detectUnsupportedScript(text)) {
      dispatch({ type: 'GO_BUTTON_MODE', errorKind: 'other-language' });
      speakAndShow(t('otherLanguageError', lang));
      return;
    }

    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const isLowConfidence = confidence > 0 && confidence < 0.5;
    if (isLowConfidence || wordCount < 3) {
      dispatch({ type: 'GO_CONFIRM' });
    } else {
      dispatch({ type: 'GO_ANALYZING' });
    }
  }

  function handleStartListening() {
    stopSpeaking();
    dispatch({ type: 'START_LISTENING' });

    if (!recognitionSupported) {
      dispatch({ type: 'GO_MIC_ERROR', errorKind: 'unsupported' });
      speakAndShow(t('unsupportedError', lang));
      return;
    }

    const listener = createListener({
      lang: lang === 'hi' ? 'hi-IN' : 'en-IN',
      onInterim: (text) => {
        dispatch({ type: 'SET_INTERIM', text });
      },
      onFinal: (result) => {
        dispatch({ type: 'SET_FINAL', text: result.text, confidence: result.confidence });
        listenerRef.current = null;
        processFinalTranscript(result.text, result.confidence);
      },
      onError: (kind) => {
        listenerRef.current = null;
        handleSpeechError(kind);
      },
    });

    listenerRef.current = listener;
    listener.start();
  }

  function handleSpeechError(kind) {
    switch (kind) {
      case 'no-speech':
        if (retryCount < 2) {
          dispatch({ type: 'GO_RETRY', errorKind: 'no-speech' });
          speakAndShow(t('noSpeechError', lang));
        } else {
          dispatch({ type: 'GO_BUTTON_MODE', errorKind: 'no-speech' });
          speakAndShow(t('buttonModeInfo', lang));
        }
        break;

      case 'audio-capture':
        dispatch({ type: 'GO_MIC_ERROR', errorKind: 'audio-capture' });
        speakAndShow(t('micNotFoundError', lang));
        break;

      case 'not-allowed':
        dispatch({ type: 'GO_MIC_ERROR', errorKind: 'not-allowed' });
        speakAndShow(t('micPermissionError', lang));
        break;

      case 'network':
        dispatch({ type: 'GO_MIC_ERROR', errorKind: 'network' });
        speakAndShow(t('networkError', lang));
        break;

      case 'unsupported':
        dispatch({ type: 'GO_MIC_ERROR', errorKind: 'unsupported' });
        speakAndShow(t('unsupportedError', lang));
        break;

      case 'low-confidence':
        if (retryCount < 2) {
          dispatch({ type: 'GO_RETRY', errorKind: 'low-confidence' });
          speakAndShow(t('lowConfidenceError', lang));
        } else {
          dispatch({ type: 'GO_BUTTON_MODE', errorKind: 'low-confidence' });
          speakAndShow(t('buttonModeInfo', lang));
        }
        break;

      default:
        if (retryCount < 2) {
          dispatch({ type: 'GO_RETRY', errorKind: 'other' });
          speakAndShow(t('noSpeechError', lang));
        } else {
          dispatch({ type: 'GO_BUTTON_MODE', errorKind: 'other' });
          speakAndShow(t('buttonModeInfo', lang));
        }
    }
  }

  function handleStopListening() {
    if (listenerRef.current) {
      listenerRef.current.stop();
      listenerRef.current = null;
    }
    if (interimText && !transcript) {
      dispatch({ type: 'SET_FINAL', text: interimText, confidence: 0.4 });
      processFinalTranscript(interimText, 0.4);
    } else if (transcript) {
      dispatch({ type: 'GO_ANALYZING' });
    } else {
      dispatch({ type: 'GO_HOME' });
    }
  }

  function handleConfirm(confirmed) {
    if (yesNoListenerRef.current) {
      yesNoListenerRef.current.abort();
      yesNoListenerRef.current = null;
    }
    stopSpeaking();
    if (confirmed) {
      dispatch({ type: 'GO_ANALYZING' });
    } else if (retryCount < 2) {
      dispatch({ type: 'GO_RETRY', errorKind: 'low-confidence' });
      handleStartListening();
    } else {
      dispatch({ type: 'GO_BUTTON_MODE', errorKind: 'low-confidence' });
      speakAndShow(t('buttonModeInfo', lang));
    }
  }

  function handleExplainReasons() {
    const reasons = analysisResult?.reasons || [];
    if (reasons.length === 0) return;
    const text = reasons.map(r => r[lang] || r.hi).join(' ');
    speakAndShow(text);
  }

  function handleVerdictAction(action) {
    stopSpeaking();
    switch (action) {
      case 'family':
        dispatch({ type: 'GO_FAMILY' });
        speakAndShow(t('familyAsk', lang));
        break;
      case 'report':
        dispatch({ type: 'GO_REPORT' });
        speakAndShow(t('reportCall', lang));
        break;
      case 'questions':
        dispatch({ type: 'GO_QUESTIONS' });
        break;
      case 'restart':
        dispatch({ type: 'GO_HOME' });
        break;
    }
  }

  function handleQuestionAnswer(answer) {
    if (yesNoListenerRef.current) {
      yesNoListenerRef.current.abort();
      yesNoListenerRef.current = null;
    }
    stopSpeaking();
    dispatch({ type: 'ANSWER_QUESTION', answer });
  }

  function handlePlayDemo(scenario) {
    stopSpeaking();
    dispatch({ type: 'PLAY_DEMO', transcript: scenario.transcript });
  }

  function handleLangChange(newLang) {
    dispatch({ type: 'SET_LANG', lang: newLang });
  }

  function handleBiggerTextChange(enabled) {
    dispatch({ type: 'SET_BIGGER_TEXT', enabled });
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (listenerRef.current) listenerRef.current.abort();
      if (yesNoListenerRef.current) yesNoListenerRef.current.abort();
      stopSpeaking();
    };
  }, []);

  const appClass = `app-container ${biggerText ? 'bigger-text' : ''}`;

  // Hidden dev route #/speechtest
  if (isSpeechTest) {
    return (
      <div className={appClass}>
        <SpeechTest onExit={() => { window.location.hash = ''; }} />
      </div>
    );
  }

  const showNoHindiNotice =
    voicesReady &&
    typeof window !== 'undefined' &&
    window.speechSynthesis &&
    !hasHindiVoice() &&
    lang === 'hi';

  return (
    <div className={appClass}>
      <header className="app-header">
        <div className="topbar-brand">
          <span className="topbar-shield" aria-hidden="true">
            <ShieldIcon size={30} strokeWidth={2} />
          </span>
          <span className="app-title" lang={lang === 'hi' ? 'hi' : 'en'}>
            {t('appTitle', lang)}
          </span>
        </div>
        <LanguageToggle
          lang={lang}
          onToggle={() => handleLangChange(lang === 'hi' ? 'en' : 'hi')}
        />
      </header>

      {showNoHindiNotice && (
        <div className="notice-bar" role="note">
          {t('noHindiVoice', lang)}
        </div>
      )}

      {isOffline && (
        <div className="offline-line" role="status">
          {t('offlineNotice', lang)}
        </div>
      )}

      <main className="app-main" role="main">
        {practiceActive && <PracticeBanner lang={lang} />}

        {/* HOME SCREEN */}
        {screen === STATES.HOME && (
          <div className="screen screen-home">
            <HoldReminder lang={lang} />

            <div className="home-center">
              <div className="bolo-outer">
                <button
                  className="bolo-button"
                  onClick={handleStartListening}
                  aria-label={lang === 'hi' ? 'बोलो, speak' : 'Bolo, speak'}
                >
                  <span className="btn-icon" aria-hidden="true">
                    <MicIcon size={72} strokeWidth={1.8} />
                  </span>
                  <span className="bolo-label" lang={lang === 'hi' ? 'hi' : 'en'}>
                    {t('boloButton', lang)}
                  </span>
                </button>
              </div>
              <p className="home-caption" lang={lang === 'hi' ? 'hi' : 'en'}>
                {lang === 'hi'
                  ? 'Dabaiye aur bataiye,\nkya hua?'
                  : 'Press and tell us\nwhat happened.'}
              </p>
            </div>

            <div className="home-secondary">
              <BigButton
                onClick={() => dispatch({ type: 'GO_DEMO' })}
                label={lang === 'hi' ? 'Demo' : 'Demo'}
                color="green"
                variant="outline"
              />
              <BigButton
                onClick={() => dispatch({ type: 'GO_PRACTICE' })}
                label={lang === 'hi' ? 'Abhyas' : 'Practice'}
                color="green"
                variant="outline"
              />
            </div>

            <div className="home-extra">
              <BigButton
                onClick={() => dispatch({ type: 'GO_FACT_CARDS' })}
                label={t('factCardsButton', lang)}
                color="white"
              />
              <BigButton
                onClick={() => dispatch({ type: 'GO_SETTINGS' })}
                label={t('settingsButton', lang)}
                color="gray"
              />
            </div>

            {!installHelpDismissed && (
              <InstallHelpCard
                lang={lang}
                onDismiss={() => {
                  saveInstallHelpDismissed();
                  setInstallHelpDismissed(true);
                }}
              />
            )}
          </div>
        )}

        {/* LISTENING SCREEN */}
        {screen === STATES.LISTENING && (
          <div className="screen screen-listening">
            <h2 className="listening-title" lang={lang === 'hi' ? 'hi' : 'en'}>
              {t('listening', lang)}
            </h2>

            <div className="listening-circles" aria-hidden="true">
              <span className="ring ring-outer" />
              <span className="ring ring-mid" />
              <span className="ring ring-inner">
                <MicIcon size={56} strokeWidth={1.8} />
              </span>
            </div>

            <Transcript
              text={interimText || transcript}
              isInterim={!!interimText}
              lang={lang}
              showLabel
            />

            <BigButton
              onClick={handleStopListening}
              label={t('stopButton', lang)}
              color="red"
              icon={<StopIcon size={24} />}
              className="stop-button"
              height={72}
              fontSize="26px"
            />
          </div>
        )}

        {/* CONFIRM SCREEN */}
        {screen === STATES.CONFIRM && (
          <div className="screen screen-confirm">
            <h2 className="confirm-title" lang={lang === 'hi' ? 'hi' : 'en'}>
              {t('confirmQuestion', lang)}
            </h2>
            <p className="listening-hint">{t('speakYesNoHint', lang)}</p>
            <Transcript text={transcript} lang={lang} />
            <div className="confirm-buttons">
              <BigButton onClick={() => handleConfirm(true)}  label={t('yesButton', lang)} color="green" height={68} />
              <BigButton onClick={() => handleConfirm(false)} label={t('noButton', lang)}  color="red"   height={68} />
            </div>
          </div>
        )}

        {/* ANALYZING SCREEN */}
        {screen === STATES.ANALYZING && (
          <div className="screen screen-analyzing">
            <div className="analyzing-ring" role="status" aria-label={t('checkingLabel', lang)} aria-hidden="true" />
            <p className="analyzing-label" lang={lang === 'hi' ? 'hi' : 'en'}>
              {t('checkingLabel', lang)}
            </p>
            {transcript && <Transcript text={transcript} lang={lang} />}
          </div>
        )}

        {/* VERDICT SCREENS */}
        {(screen === STATES.VERDICT_FRAUD || screen === STATES.VERDICT_UNSURE || screen === STATES.VERDICT_NONE) && (
          <div className={`screen ${
            screen === STATES.VERDICT_FRAUD  ? 'screen-verdict-fraud'  :
            screen === STATES.VERDICT_UNSURE ? 'screen-verdict-unsure' :
                                               'screen-verdict-none'
          }`}>
            <VerdictCard
              verdict={analysisResult?.verdict || 'none'}
              reasons={analysisResult?.reasons || []}
              lang={lang}
              onFamily={() => handleVerdictAction('family')}
              onReport={() => handleVerdictAction('report')}
              onRestart={() => handleVerdictAction('restart')}
              onRepeat={handleRepeat}
              onExplain={handleExplainReasons}
            />
            {screen === STATES.VERDICT_UNSURE && answers.length === 0 && (
              <div className="verdict-unsure-next">
                <BigButton
                  onClick={() => handleVerdictAction('questions')}
                  label={t('askMoreQuestions', lang)}
                  color="orange"
                />
              </div>
            )}
            {practiceActive && currentPracticeScenario && (
              <div className="practice-verdict-nav">
                {practiceLineIndex + 1 < currentPracticeScenario.lines.length && (
                  <BigButton
                    onClick={() => { stopSpeaking(); dispatch({ type: 'PRACTICE_NEXT_LINE' }); }}
                    label={t('practiceNextLine', lang)}
                    color="green"
                  />
                )}
                <BigButton
                  onClick={() => { stopSpeaking(); dispatch({ type: 'PRACTICE_FINISH' }); }}
                  label={t('practiceFinish', lang)}
                  color="blue"
                />
              </div>
            )}
          </div>
        )}

        {/* QUESTIONS SCREEN */}
        {screen === STATES.QUESTIONS && (
          <div className="screen screen-questions screen-verdict-unsure">
            {currentQuestion < followUpQuestions.length && (
              <QuestionCard
                question={followUpQuestions[currentQuestion][lang] || followUpQuestions[currentQuestion].hi}
                questionNumber={currentQuestion + 1}
                totalQuestions={followUpQuestions.length}
                onAnswer={handleQuestionAnswer}
                lang={lang}
              />
            )}
          </div>
        )}

        {/* BUTTON MODE */}
        {screen === STATES.BUTTON_MODE && (
          <div className="screen screen-button-mode">
            {errorKind === 'unsupported' && (
              <div className="notice-bar" role="note">{t('unsupportedError', lang)}</div>
            )}
            {errorKind === 'other-language' && (
              <div className="notice-bar" role="note">{t('otherLanguageError', lang)}</div>
            )}
            <h2 className="confirm-title" lang={lang === 'hi' ? 'hi' : 'en'}>{t('buttonModeTitle', lang)}</h2>
            <p className="button-mode-info">{t('buttonModeInfo', lang)}</p>

            {currentQuestion < followUpQuestions.length && (
              <QuestionCard
                question={followUpQuestions[currentQuestion][lang] || followUpQuestions[currentQuestion].hi}
                questionNumber={currentQuestion + 1}
                totalQuestions={followUpQuestions.length}
                onAnswer={handleQuestionAnswer}
                lang={lang}
              />
            )}

            <div className="button-mode-fallback">
              <BigButton onClick={() => dispatch({ type: 'GO_SAFE_DEFAULT' })} label={t('safeDefaultButton', lang)} color="red" />
              <BigButton onClick={() => dispatch({ type: 'GO_DEMO' })}         label={t('demoButton', lang)}        color="blue" />
              <BigButton onClick={() => dispatch({ type: 'GO_PRACTICE' })}     label={t('practiceButton', lang)}    color="orange" />
              <BigButton onClick={() => dispatch({ type: 'GO_FACT_CARDS' })}   label={t('factCardsButton', lang)}   color="white" />
              <BigButton onClick={() => dispatch({ type: 'GO_SETTINGS' })}     label={t('settingsButton', lang)}    color="gray" />
            </div>

            {!installHelpDismissed && (
              <InstallHelpCard
                lang={lang}
                onDismiss={() => { saveInstallHelpDismissed(); setInstallHelpDismissed(true); }}
              />
            )}
          </div>
        )}

        {/* SAFE DEFAULT SCREEN */}
        {screen === STATES.SAFE_DEFAULT && (
          <div className="screen screen-verdict-fraud">
            <div className="verdict-card verdict-fraud" role="alert" aria-live="assertive">
              <div className="verdict-icon" aria-hidden="true" style={{fontSize:'52px'}}>
                <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{color:'var(--red)'}}>
                  <path d="M12 2l8 3v7c0 5-4 9-8 10C8 21 4 17 4 12V5l8-3z"/>
                </svg>
              </div>
              <h2 className="verdict-label" lang={lang === 'hi' ? 'hi' : 'en'}>{t('safeDefaultTitle', lang)}</h2>
              <p className="verdict-message">{t('safeDefault', lang)}</p>
              <div className="verdict-actions">
                <BigButton onClick={() => handleVerdictAction('family')} label={t('familyAsk', lang)}   color="blue" />
                <BigButton onClick={() => handleVerdictAction('report')} label={t('reportTitle', lang)} color="orange" />
              </div>
            </div>
          </div>
        )}

        {/* MIC ERROR SCREEN */}
        {screen === STATES.MIC_ERROR && (
          <div className="screen screen-mic-error">
            <MicStatus hasError={true} />
            <p className="error-title" role="alert">
              {errorKind === 'not-allowed'   && t('micPermissionError', lang)}
              {errorKind === 'audio-capture' && t('micNotFoundError', lang)}
              {errorKind === 'network'       && t('networkError', lang)}
              {errorKind === 'unsupported'   && t('unsupportedError', lang)}
              {!['not-allowed','audio-capture','network','unsupported'].includes(errorKind) && t('noSpeechError', lang)}
            </p>
            <div className="error-actions">
              <BigButton onClick={() => dispatch({ type: 'GO_BUTTON_MODE' })} label={t('useButtonMode', lang)} color="orange" />
              <BigButton onClick={() => dispatch({ type: 'GO_DEMO' })}        label={t('useDemoMode', lang)}   color="blue" />
            </div>
          </div>
        )}

        {/* RETRY SCREEN */}
        {screen === STATES.RETRY && (
          <div className="screen screen-retry">
            <MicStatus isListening={false} />
            <p className="error-title">
              {errorKind === 'no-speech' ? t('noSpeechError', lang) : t('lowConfidenceError', lang)}
            </p>
            <div className="retry-actions">
              <BigButton onClick={handleStartListening}                          label={t('tryAgain', lang)}      color="green" height={68} />
              <BigButton onClick={() => dispatch({ type: 'GO_BUTTON_MODE' })}   label={t('useButtonMode', lang)} color="orange" />
            </div>
          </div>
        )}

        {/* FAMILY SCREEN */}
        {screen === STATES.FAMILY && (
          <div className="screen screen-family">
            <FamilyCard
              lang={lang}
              onDone={() => dispatch({ type: 'GO_REPORT' })}
              onSettings={() => dispatch({ type: 'GO_SETTINGS' })}
            />
          </div>
        )}

        {/* REPORT SCREEN */}
        {screen === STATES.REPORT && (
          <div className="screen screen-report">
            <ReportCard
              lang={lang}
              onRestart={() => dispatch({ type: 'GO_HOME' })}
            />
          </div>
        )}

        {/* DEMO SCREEN */}
        {screen === STATES.DEMO && (
          <div className="screen screen-demo">
            <DemoPanel
              lang={lang}
              onPlay={handlePlayDemo}
              onBack={() => dispatch({ type: 'GO_HOME' })}
            />
          </div>
        )}

        {/* SETTINGS SCREEN */}
        {screen === STATES.SETTINGS && (
          <div className="screen screen-settings">
            <SettingsPanel
              lang={lang}
              biggerText={biggerText}
              onLangChange={handleLangChange}
              onBiggerTextChange={handleBiggerTextChange}
              onBack={() => dispatch({ type: 'GO_HOME' })}
            />
          </div>
        )}

        {/* PRACTICE MODE SCREENS */}
        {screen === STATES.PRACTICE_HOME && (
          <div className="screen screen-practice">
            <PracticeHome
              lang={lang}
              onSelectScenario={(scenario) => {
                stopSpeaking();
                dispatch({ type: 'START_PRACTICE_SCENARIO', scenarioId: scenario.id });
              }}
              onExit={() => {
                stopSpeaking();
                dispatch({ type: 'GO_HOME' });
              }}
            />
          </div>
        )}

        {screen === STATES.PRACTICE_STEP && currentPracticeScenario && (
          <div className="screen screen-practice">
            <PracticeStep
              scenario={currentPracticeScenario}
              lineIndex={practiceLineIndex}
              lang={lang}
              onSpeak={handleStartListening}
              onSimulateSpeak={(lineText) => {
                stopSpeaking();
                dispatch({ type: 'PLAY_PRACTICE_LINE', transcript: lineText });
              }}
              onReplayCaller={() => {
                const line = currentPracticeScenario.lines[practiceLineIndex];
                if (line) {
                  speak(line[lang] || line.hi, lang === 'hi' ? 'hi-IN' : 'en-IN', { rate: 1.05, pitch: 0.85 });
                }
              }}
              onExit={() => {
                stopSpeaking();
                dispatch({ type: 'GO_HOME' });
              }}
            />
          </div>
        )}

        {screen === STATES.PRACTICE_SCORECARD && (
          <div className="screen screen-practice">
            <PracticeScoreCard
              lang={lang}
              onPracticeAgain={() => {
                stopSpeaking();
                dispatch({ type: 'GO_PRACTICE' });
              }}
              onHome={() => {
                stopSpeaking();
                dispatch({ type: 'GO_HOME' });
              }}
            />
          </div>
        )}

        {/* SACH YA JHOOTH CARDS SCREEN */}
        {screen === STATES.FACT_CARDS && (
          <div className="screen screen-fact-cards">
            <FactCardsPanel
              lang={lang}
              onSpeak={(text) => speakAndShow(text)}
              onBack={() => {
                stopSpeaking();
                dispatch({ type: 'GO_HOME' });
              }}
            />
          </div>
        )}
      </main>

      {/* Persistent bottom bar on every screen */}
      <footer className="app-footer">
        <button
          className="footer-btn"
          onClick={handleRepeat}
          aria-label={t('repeatButton', lang)}
        >
          <SpeakerIcon size={18} strokeWidth={2} aria-hidden="true" />
          {t('repeatButton', lang)}
        </button>
        <button
          className="footer-btn"
          onClick={() => {
            stopSpeaking();
            if (listenerRef.current) listenerRef.current.abort();
            if (yesNoListenerRef.current) yesNoListenerRef.current.abort();
            dispatch({ type: 'GO_HOME' });
          }}
          aria-label={t('restartButton', lang)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
          </svg>
          {t('restartButton', lang)}
        </button>
      </footer>
    </div>
  );
}
