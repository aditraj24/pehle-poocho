import React, { useState, useRef, useEffect } from 'react';
import {
  createListener,
  speak,
  stopSpeaking,
  recognitionSupported,
  ttsSupported,
  hasHindiVoice,
  initVoices,
} from '../speech.js';
import { analyze } from '../rules.js';

/**
 * SpeechTest - Hidden developer diagnostic route (#/speechtest)
 * Tests Web Speech API listener and TTS synthesis manually.
 */
export default function SpeechTest({ onExit }) {
  const [status, setStatus] = useState('idle');
  const [interim, setInterim] = useState('');
  const [finalResult, setFinalResult] = useState(null);
  const [errorKind, setErrorKind] = useState('');
  const [ttsLang, setTtsLang] = useState('hi-IN');
  const [ttsText, setTtsText] = useState('नमस्ते। क्या हुआ? बताइए, मैं सुन रहा हूँ।');
  const [hindiVoiceAvailable, setHindiVoiceAvailable] = useState(hasHindiVoice());
  const listenerRef = useRef(null);

  useEffect(() => {
    const unsub = initVoices(() => {
      setHindiVoiceAvailable(hasHindiVoice());
    });
    return () => {
      unsub();
      if (listenerRef.current) listenerRef.current.abort();
      stopSpeaking();
    };
  }, []);

  function startListen() {
    setErrorKind('');
    setInterim('');
    setFinalResult(null);
    setStatus('listening');

    const listener = createListener({
      lang: 'hi-IN',
      onInterim: (text) => setInterim(text),
      onFinal: (res) => {
        setFinalResult({
          ...res,
          analysis: analyze(res.text),
        });
        setStatus('done');
      },
      onError: (kind) => {
        setErrorKind(kind);
        setStatus('error');
      },
      onEnd: () => {
        setStatus((prev) => (prev === 'listening' ? 'ended' : prev));
      },
    });
    listenerRef.current = listener;
    listener.start();
  }

  function stopListen() {
    if (listenerRef.current) {
      listenerRef.current.stop();
      listenerRef.current = null;
    }
    setStatus('stopped');
  }

  async function runTts() {
    await speak(ttsText, ttsLang);
  }

  return (
    <div className="speechtest-panel">
      <h2>Speech API Diagnostics (#/speechtest)</h2>

      <div className="speechtest-box">
        <p><strong>SpeechRecognition supported:</strong> {recognitionSupported ? 'Yes' : 'No'}</p>
        <p><strong>speechSynthesis supported:</strong> {ttsSupported ? 'Yes' : 'No'}</p>
        <p><strong>Hindi TTS voice found:</strong> {hindiVoiceAvailable ? 'Yes' : 'No'}</p>
        <p><strong>Listener status:</strong> {status}</p>
      </div>

      <div className="speechtest-box">
        <h3>1. Test Listener</h3>
        <div className="speechtest-row">
          <button className="big-button btn-green" onClick={startListen}>
            Start Listening (hi-IN)
          </button>
          <button className="big-button btn-red" onClick={stopListen}>
            Stop
          </button>
        </div>
        {interim && <p><strong>Interim:</strong> {interim}</p>}
        {errorKind && <p><strong>Error kind:</strong> {errorKind}</p>}
        {finalResult && (
          <div className="speechtest-result">
            <p><strong>Final:</strong> {finalResult.text}</p>
            <p><strong>Confidence:</strong> {finalResult.confidence}</p>
            <p><strong>Alternatives:</strong> {JSON.stringify(finalResult.alternatives)}</p>
            <p><strong>Verdict:</strong> {finalResult.analysis.verdict} (groups: {finalResult.analysis.groupsHit.join(', ') || 'none'})</p>
          </div>
        )}
      </div>

      <div className="speechtest-box">
        <h3>2. Test TTS Speaker</h3>
        <input
          type="text"
          className="settings-input"
          value={ttsText}
          onChange={(e) => setTtsText(e.target.value)}
        />
        <div className="speechtest-row">
          <button className="big-button btn-blue" onClick={() => { setTtsLang('hi-IN'); runTts(); }}>
            Speak (hi-IN)
          </button>
          <button className="big-button btn-orange" onClick={() => { setTtsLang('en-IN'); speak('Hello, this is a test.', 'en-IN'); }}>
            Speak (en-IN)
          </button>
          <button className="big-button btn-gray" onClick={stopSpeaking}>
            Stop TTS
          </button>
        </div>
      </div>

      <button className="big-button btn-gray" onClick={onExit}>
        Back to App
      </button>
    </div>
  );
}
