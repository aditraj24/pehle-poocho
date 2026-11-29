import React from 'react';
import { t } from '../i18n.js';
import practiceScripts from '../practiceScripts.js';
import BigButton from './BigButton.jsx';
import { MicIcon, SpeakerIcon } from './Icons.jsx';

/**
 * PracticeBanner — shown on every screen while Practice Mode is active.
 */
export function PracticeBanner({ lang = 'hi' }) {
  return (
    <div className="practice-banner" role="status" aria-live="polite">
      {t('practiceBanner', lang)}
    </div>
  );
}

/**
 * PracticeHome — choose one of the guided practice scenarios.
 */
export function PracticeHome({ lang = 'hi', onSelectScenario, onExit }) {
  return (
    <div className="practice-home">
      <h2 className="demo-title">{t('practiceTitle', lang)}</h2>
      <p className="practice-intro">{t('practiceIntro', lang)}</p>

      <div className="demo-scenarios">
        {practiceScripts.map((scenario) => (
          <div key={scenario.id} className="demo-scenario-card">
            <h3 className="demo-scenario-title">
              {scenario.title[lang] || scenario.title.hi}
            </h3>
            <p className="demo-scenario-desc">
              {scenario.description[lang] || scenario.description.hi}
            </p>
            <BigButton
              onClick={() => onSelectScenario(scenario)}
              label={t('practiceStartButton', lang)}
              color="green"
              height={56}
            />
          </div>
        ))}
      </div>

      <div className="demo-back">
        <BigButton onClick={onExit} label={t('backButton', lang)} color="gray" variant="ghost" height={52} />
      </div>
    </div>
  );
}

/**
 * PracticeStep — plays one caller line and guides user through analysis.
 */
export function PracticeStep({
  scenario,
  lineIndex,
  lang = 'hi',
  onSpeak,
  onSimulateSpeak,
  onReplayCaller,
  onExit,
}) {
  const lines = scenario?.lines || [];
  const currentLine = lines[lineIndex] || {};
  const lineText = currentLine[lang] || currentLine.hi || '';
  const promptText = lineIndex === 0
    ? t('practicePromptFirst', lang)
    : t('practicePromptNext', lang);

  return (
    <div className="practice-step">
      <p className="question-progress" style={{ color: 'var(--muted)' }}>
        {t('practiceLineProgress', lang)} {lineIndex + 1} / {lines.length}
      </p>

      <div className="practice-caller-card">
        <p className="practice-caller-label">{t('practiceCallerLabel', lang)}</p>
        <p className="practice-caller-text" lang={lang === 'hi' ? 'hi' : 'en'}>
          "{lineText}"
        </p>
      </div>

      <div className="hold-reminder" role="note">
        <p className="hold-text">{promptText}</p>
      </div>

      {/* Bolo circle button */}
      <div style={{ display:'flex', justifyContent:'center', padding:'8px 0' }}>
        <button
          className="bolo-button"
          onClick={onSpeak}
          aria-label={t('boloButton', lang)}
          style={{ width:160, height:160 }}
        >
          <span className="btn-icon" aria-hidden="true">
            <MicIcon size={52} strokeWidth={1.8} />
          </span>
          <span className="bolo-label" style={{ fontSize:28 }}>
            {t('boloButton', lang)}
          </span>
        </button>
      </div>

      <div className="practice-step-actions">
        <BigButton
          onClick={onReplayCaller}
          label={t('practiceHearAgain', lang)}
          color="gray"
          variant="outline"
          icon={<SpeakerIcon size={18} />}
          height={52}
        />
        <BigButton
          onClick={() => onSimulateSpeak(lineText)}
          label={t('practiceCheckWithoutMic', lang)}
          color="blue"
          variant="outline"
          height={56}
        />
        <BigButton onClick={onExit} label={t('practiceExitButton', lang)} color="gray" variant="ghost" height={48} />
      </div>
    </div>
  );
}

/**
 * PracticeScoreCard — end-of-practice checklist of good habits.
 */
export function PracticeScoreCard({ lang = 'hi', onPracticeAgain, onHome }) {
  return (
    <div className="practice-scorecard" role="region" aria-label={t('practiceScoreTitle', lang)}>
      <h2 className="practice-score-title">{t('practiceScoreTitle', lang)}</h2>
      <p className="practice-score-summary">{t('practiceScoreSummary', lang)}</p>

      <ul className="practice-habits">
        <li className="practice-habit-item">{t('practiceHabit1', lang)}</li>
        <li className="practice-habit-item">{t('practiceHabit2', lang)}</li>
        <li className="practice-habit-item">{t('practiceHabit3', lang)}</li>
      </ul>

      <div className="verdict-actions">
        <BigButton onClick={onPracticeAgain} label={t('practiceAgainButton', lang)} color="green" height={64} />
        <BigButton onClick={onHome}          label={t('goHomeButton', lang)}         color="gray"  variant="ghost" height={52} />
      </div>
    </div>
  );
}
