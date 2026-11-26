import React from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';

/**
 * QuestionCard - Shows a single yes/no follow-up question.
 * Big buttons for Haan/Nahi, also accepts voice input.
 */
export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  lang = 'hi',
}) {
  return (
    <div
      className="question-card"
      role="group"
      aria-label={`${t('questionTitle', lang)} ${questionNumber}/${totalQuestions}`}
      lang={lang === 'hi' ? 'hi' : 'en'}
    >
      <div className="question-progress">
        <span aria-hidden="true">{questionNumber} / {totalQuestions}</span>
      </div>
      <h2 className="question-title">{t('questionTitle', lang)}</h2>
      <p className="question-text">{question}</p>
      <div className="question-buttons">
        <BigButton
          onClick={() => onAnswer(true)}
          label={t('yesButton', lang)}
          color="green"
          icon="✅"
          ariaLabel={`${t('yesButton', lang)} - ${question}`}
        />
        <BigButton
          onClick={() => onAnswer(false)}
          label={t('noButton', lang)}
          color="red"
          icon="❌"
          ariaLabel={`${t('noButton', lang)} - ${question}`}
        />
      </div>
    </div>
  );
}
