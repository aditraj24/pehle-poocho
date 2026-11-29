import React from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';
import { HelpIcon } from './Icons.jsx';

/**
 * QuestionCard — yes/no follow-up question for UNSURE/QUESTIONS screens.
 * Orange card, progress pills, big Haan/Nahi buttons (92px, 34px text).
 */
export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  lang = 'hi',
}) {
  // Build progress pills
  const pills = Array.from({ length: totalQuestions }, (_, i) => (
    <span
      key={i}
      className={`progress-pill${i < questionNumber ? ' pill-done' : ''}`}
      aria-hidden="true"
    />
  ));

  return (
    <div
      className="question-card"
      role="group"
      aria-label={`${t('questionTitle', lang)} ${questionNumber} / ${totalQuestions}`}
      lang={lang === 'hi' ? 'hi' : 'en'}
    >
      {/* Header row */}
      <div className="unsure-header">
        <div className="unsure-icon-circle" aria-hidden="true">
          <HelpIcon size={40} strokeWidth={2} />
        </div>
        <div className="unsure-header-right">
          <span className="verdict-badge verdict-badge-orange" style={{ alignSelf: 'flex-start' }}>
            PAKKA NAHI
          </span>
          <p className="unsure-hint">
            {lang === 'hi' ? 'Abhi koi paisa mat bhejiye.' : 'Do not send money yet.'}
          </p>
        </div>
      </div>

      <p className="question-title">{t('questionTitle', lang)}</p>
      <p className="question-text">{question}</p>

      {/* Progress pills */}
      <div className="question-progress-pills">{pills}</div>

      {/* Haan / Nahi */}
      <div className="question-buttons">
        <BigButton
          onClick={() => onAnswer(true)}
          label={t('yesButton', lang)}
          color="orange"
          ariaLabel={`${t('yesButton', lang)} — ${question}`}
        />
        <BigButton
          onClick={() => onAnswer(false)}
          label={t('noButton', lang)}
          color="orange"
          variant="outline"
          ariaLabel={`${t('noButton', lang)} — ${question}`}
        />
      </div>

      {/* Voice hint */}
      <p className="listening-hint" style={{ fontSize: '15px', marginTop: 4 }}>
        {t('speakYesNoHint', lang)}
      </p>
    </div>
  );
}
