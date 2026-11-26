import React from 'react';
import { t } from '../i18n.js';
import practiceScripts from '../practiceScripts.js';
import BigButton from './BigButton.jsx';

/**
 * PracticeBanner - Shown on every screen while Practice Mode (Abhyas) is active
 * so it is never confused with a real check.
 */
export function PracticeBanner({ lang = 'hi' }) {
  return (
    <div className="practice-banner" role="status" aria-live="polite">
      {t('practiceBanner', lang)}
    </div>
  );
}

/**
 * PracticeHome - Choose one of the 3 guided practice scenarios.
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
              icon="🎓"
            />
          </div>
        ))}
      </div>

      <div className="demo-back">
        <BigButton
          onClick={onExit}
          label={t('backButton', lang)}
          color="gray"
          icon="↩️"
        />
      </div>
    </div>
  );
}

/**
 * PracticeStep - Plays one caller line with a distinct voice and guides the user
 * to put the phone on hold and tap Bolo (or test without mic).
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
      <p className="question-progress">
        {t('practiceLineProgress', lang)} {lineIndex + 1} / {lines.length}
      </p>

      <div className="practice-caller-card">
        <p className="practice-caller-label">{t('practiceCallerLabel', lang)}</p>
        <p className="practice-caller-text" lang={lang === 'hi' ? 'hi' : 'en'}>
          “{lineText}”
        </p>
      </div>

      <div className="hold-reminder" role="note">
        <p className="hold-text">{promptText}</p>
      </div>

      <div className="home-main-action">
        <BigButton
          onClick={onSpeak}
          label={t('boloButton', lang)}
          color="green"
          icon="🎤"
          className="bolo-button"
        />
      </div>

      <div className="practice-step-actions">
        <BigButton
          onClick={onReplayCaller}
          label={t('practiceHearAgain', lang)}
          color="white"
          icon="🔊"
        />
        <BigButton
          onClick={() => onSimulateSpeak(lineText)}
          label={t('practiceCheckWithoutMic', lang)}
          color="blue"
          icon="💬"
        />
        <BigButton
          onClick={onExit}
          label={t('practiceExitButton', lang)}
          color="gray"
          icon="↩️"
        />
      </div>
    </div>
  );
}

/**
 * PracticeScoreCard - End-of-practice checklist of 3 good habits.
 */
export function PracticeScoreCard({ lang = 'hi', onPracticeAgain, onHome }) {
  return (
    <div className="practice-scorecard" role="region" aria-label={t('practiceScoreTitle', lang)}>
      <div className="verdict-icon" aria-hidden="true">🏅</div>
      <h2 className="practice-score-title">{t('practiceScoreTitle', lang)}</h2>
      <p className="practice-score-summary">{t('practiceScoreSummary', lang)}</p>

      <ul className="practice-habits">
        <li className="practice-habit-item">{t('practiceHabit1', lang)}</li>
        <li className="practice-habit-item">{t('practiceHabit2', lang)}</li>
        <li className="practice-habit-item">{t('practiceHabit3', lang)}</li>
      </ul>

      <div className="verdict-actions">
        <BigButton
          onClick={onPracticeAgain}
          label={t('practiceAgainButton', lang)}
          color="green"
          icon="🔄"
        />
        <BigButton
          onClick={onHome}
          label={t('goHomeButton', lang)}
          color="gray"
          icon="🏠"
        />
      </div>
    </div>
  );
}
