import React, { useRef } from 'react';
import { AlertTriangle, ArrowRight, Lock } from 'lucide-react';
import { useModalFocus } from '../hooks/useModalFocus';

/**
 * Shown when a learner opens a lesson that is still locked. It is only an
 * advisory: confirming opens the activity and lets the completion count.
 */
export default function LessonSkipWarning({ level, onConfirm, onCancel }) {
  const dialogRef = useRef(null);
  useModalFocus(true, dialogRef, onCancel);

  if (!level) return null;

  return (
    <div className="studio-overlay fixed inset-0 bg-black/45 backdrop-blur-sm z-[70]" role="presentation">
      <div ref={dialogRef} className="studio-dialog skip-warning-dialog" role="alertdialog"
        aria-modal="true" aria-labelledby="skip-warning-title" aria-describedby="skip-warning-text"
        tabIndex={-1}>
        <span className="skip-warning-icon" aria-hidden="true">
          <Lock className="w-5 h-5" />
        </span>
        <h2 id="skip-warning-title">Questa lezione è ancora bloccata</h2>
        <p id="skip-warning-text">
          <strong>{level.id} · {level.title}</strong>
          <br />
          Puoi aprirla comunque. L’avviso non ti impedisce di svolgere l’attività:
          al termine la lezione risulterà completata e sbloccherai la successiva.
        </p>
        <div className="skip-warning-actions">
          <button type="button" className="btn-playful skip-warning-open" onClick={onConfirm}>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            Apri comunque
          </button>
          <button type="button" className="btn-playful skip-warning-cancel" onClick={onCancel}>
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            Torna indietro
          </button>
        </div>
      </div>
    </div>
  );
}
