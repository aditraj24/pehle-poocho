import React from 'react';
import { t } from '../i18n.js';
import BigButton from './BigButton.jsx';
import demoScenarios from '../demoScenarios.js';

/**
 * DemoPanel - Shows sample call scenarios with transcripts and Play buttons.
 */
export default function DemoPanel({ lang = 'hi', onPlay, onBack }) {
  return (
    <div className="demo-panel" lang={lang === 'hi' ? 'hi' : 'en'}>
      <h2 className="demo-title">{t('demoTitle', lang)}</h2>

      <div className="demo-scenarios">
        {demoScenarios.map((scenario) => (
          <div key={scenario.id} className="demo-scenario-card">
            <h3 className="demo-scenario-title">{t(scenario.titleKey, lang)}</h3>
            <p className="demo-scenario-desc">
              {scenario.description[lang] || scenario.description.hi}
            </p>
            <blockquote className="demo-scenario-transcript">
              “{scenario.transcript}”
            </blockquote>
            <BigButton
              onClick={() => onPlay(scenario)}
              label={t('playButton', lang)}
              color="green"
              icon="▶️"
            />
          </div>
        ))}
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
