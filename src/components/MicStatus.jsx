import React from 'react';
import { MicIcon } from './Icons.jsx';

/**
 * MicStatus — microphone indicator for error / idle states.
 * The active listening visual is handled by the listening-circles
 * in App.jsx; this component is used for error and retry screens.
 */
export default function MicStatus({ isListening = false, hasError = false }) {
  const bgColor = hasError ? 'var(--red-bg)' : isListening ? 'var(--green-soft)' : 'var(--divider)';
  const iconColor = hasError ? 'var(--red)' : isListening ? 'var(--green)' : 'var(--muted)';

  return (
    <div className="mic-status" aria-hidden="true">
      {isListening && !hasError && <span className="mic-pulse" />}
      <div className="mic-bg-circle" style={{ background: bgColor }}>
        <MicIcon
          size={40}
          strokeWidth={2}
          className="mic-svg"
          style={{ color: iconColor }}
        />
      </div>
    </div>
  );
}
