import React, { useState, useRef } from 'react';
import { t } from '../i18n.js';
import factCards from '../factCards.js';
import BigButton from './BigButton.jsx';

/**
 * FactCardsPanel - 8 swipeable and button-paged "Sach ya Jhooth?" cards.
 * Entirely local, no network calls.
 */
export default function FactCardsPanel({ lang = 'hi', onSpeak, onBack }) {
  const [index, setIndex] = useState(0);
  const touchStartXRef = useRef(null);

  const total = factCards.length;
  const card = factCards[index] || factCards[0];
  const claimText = card.claim[lang] || card.claim.hi;
  const answerText = card.answer[lang] || card.answer.hi;
  const explanationText = card.explanation[lang] || card.explanation.hi;

  function goPrev() {
    setIndex((prev) => (prev - 1 + total) % total);
  }

  function goNext() {
    setIndex((prev) => (prev + 1) % total);
  }

  function handleTouchStart(e) {
    if (e.touches && e.touches.length > 0) {
      touchStartXRef.current = e.touches[0].clientX;
    }
  }

  function handleTouchEnd(e) {
    if (touchStartXRef.current === null || !e.changedTouches || e.changedTouches.length === 0) {
      return;
    }
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (deltaX < -50) {
      goNext();
    } else if (deltaX > 50) {
      goPrev();
    }
  }

  function handleSpeakCard() {
    const fullText = `${claimText} ${answerText}. ${explanationText}`;
    onSpeak?.(fullText);
  }

  return (
    <div className="fact-cards-panel" lang={lang === 'hi' ? 'hi' : 'en'}>
      <h2 className="demo-title">{t('factCardsTitle', lang)}</h2>
      <p className="question-progress">
        {t('factCardLabel', lang)} {index + 1} / {total}
      </p>

      <div
        className={`fact-card ${card.isTrue ? 'fact-card-true' : 'fact-card-false'}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        role="region"
        aria-live="polite"
      >
        <p className="fact-claim">“{claimText}”</p>
        <div className={`fact-answer-badge ${card.isTrue ? 'badge-sach' : 'badge-jhooth'}`}>
          {card.isTrue ? '✅ ' : '❌ '}
          {answerText}
        </div>
        <p className="fact-explanation">{explanationText}</p>
      </div>

      <BigButton
        onClick={handleSpeakCard}
        label={t('factSpeakButton', lang)}
        color="blue"
        icon="🔊"
      />

      <div className="fact-nav-buttons">
        <BigButton
          onClick={goPrev}
          label={t('factPrevButton', lang)}
          color="white"
          icon="⬅️"
        />
        <BigButton
          onClick={goNext}
          label={t('factNextButton', lang)}
          color="green"
          icon="➡️"
        />
      </div>

      <div className="demo-back">
        <BigButton
          onClick={onBack}
          label={t('backButton', lang)}
          color="gray"
          icon="↩️"
        />
      </div>
    </div>
  );
}
