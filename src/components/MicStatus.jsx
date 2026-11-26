import React from 'react';

/**
 * MicStatus - Shows microphone status indicator with pulsing animation.
 * Respects prefers-reduced-motion.
 */
export default function MicStatus({ isListening = false, hasError = false }) {
  if (hasError) {
    return (
      <div className="mic-status mic-error" aria-hidden="true">
        <span className="mic-icon">🎤❌</span>
      </div>
    );
  }

  return (
    <div
      className={`mic-status ${isListening ? 'mic-listening' : 'mic-idle'}`}
      aria-hidden="true"
    >
      <span className="mic-icon">{isListening ? '🎤' : '🎤'}</span>
      {isListening && <span className="mic-pulse" />}
    </div>
  );
}
