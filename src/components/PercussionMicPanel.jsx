import React from 'react';
import { Activity, AlertTriangle, Mic, MicOff, SlidersHorizontal } from 'lucide-react';
import { FAMILY_SHORT, familyForSound } from '../engine/PercussionSounds';

/**
 * PercussionMicPanel - calibration and live feedback for microphone percussion.
 *
 * The microphone can recognise the family of an attack (low / mid / high), so
 * the panel shows the families the current level expects and lets the teacher
 * set the trigger threshold before starting the exercise.
 */
export default function PercussionMicPanel({
  micActive,
  onToggle,
  threshold,
  onThresholdChange,
  level = 0,
  lastHit = null,
  expectedSounds = [],
  onCalibrate,
  calibrating = false,
  calibrationMessage = '',
  error = '',
}) {
  const scaleMax = Math.max(0.06, threshold * 2.5);
  const levelPercent = Math.min(100, (level / scaleMax) * 100);
  const thresholdPercent = Math.min(100, (threshold / scaleMax) * 100);

  const families = [...new Set(expectedSounds.map(row => familyForSound(row.sound)))];
  const grouped = families.map(family => ({
    family,
    sounds: [...new Set(expectedSounds
      .filter(row => familyForSound(row.sound) === family)
      .map(row => row.label.split(' (')[0]))],
  }));

  return (
    <section className="percussion-mic" aria-labelledby="percussion-mic-title">
      <header className="percussion-mic-header">
        <div>
          <h3 id="percussion-mic-title">
            <Mic className="w-4 h-4" aria-hidden="true" />
            Microfono per la percussione
          </h3>
          <p>
            Batti mani, piedi o cosce vicino al microfono. Il computer riconosce la
            famiglia del suono: {families.map(family => FAMILY_SHORT[family]).join(', ')}.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={`btn-playful percussion-mic-toggle ${micActive ? 'is-on' : ''}`}
          aria-pressed={micActive}
        >
          {micActive ? <MicOff className="w-4 h-4" aria-hidden="true" /> : <Mic className="w-4 h-4" aria-hidden="true" />}
          {micActive ? 'Spegni microfono' : 'Attiva microfono'}
        </button>
      </header>

      <ul className="percussion-mic-families" aria-label="Famiglie di suono richieste">
        {grouped.map(group => (
          <li key={group.family} className={`family-${group.family}`}>
            <strong>{FAMILY_SHORT[group.family]}</strong>
            <span>{group.sounds.join(' · ')}</span>
          </li>
        ))}
      </ul>

      <div className="percussion-mic-controls">
        <label className="percussion-mic-threshold">
          <span>
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            Soglia di attacco
          </span>
          <input
            type="range"
            min="0.008"
            max="0.12"
            step="0.001"
            value={threshold}
            onChange={event => onThresholdChange(Number(event.target.value))}
          />
          <output>{threshold.toFixed(3)}</output>
        </label>
        <button
          type="button"
          className="editor-icon"
          onClick={onCalibrate}
          disabled={calibrating}
        >
          <Activity className="w-4 h-4" aria-hidden="true" />
          {calibrating ? 'Ascolto il silenzio…' : 'Calibra il rumore'}
        </button>
      </div>

      <div
        className="percussion-mic-meter"
        role="meter"
        aria-label="Livello del microfono"
        aria-valuemin={0}
        aria-valuemax={Number(scaleMax.toFixed(3))}
        aria-valuenow={Number(level.toFixed(3))}
      >
        <div className="percussion-mic-meter-fill" style={{ width: `${levelPercent}%` }} />
        <div className="percussion-mic-meter-threshold" style={{ left: `${thresholdPercent}%` }} title="Soglia di attacco" />
      </div>
      <div className="percussion-mic-hint">
        <span>Silenzio</span>
        <span>Soglia</span>
        <span>Colpo</span>
      </div>

      <p className="percussion-mic-status" aria-live="polite">
        {error ? <><AlertTriangle className="w-4 h-4" aria-hidden="true" /> {error}</> : null}
        {!error && calibrating && 'Resta in silenzio: sto misurando il rumore di fondo…'}
        {!error && !calibrating && calibrationMessage && calibrationMessage}
        {!error && !calibrating && !calibrationMessage && (
          micActive
            ? (lastHit
              ? `Ultimo colpo: ${FAMILY_SHORT[lastHit.family] || 'non riconosciuto'} · livello ${lastHit.level.toFixed(3)}`
              : 'In ascolto: prova a battere le mani.')
            : 'Microfono spento. Attivalo per sentire i colpi durante la prova.'
        )}
      </p>
      <p className="percussion-mic-note">
        Il microfono distingue basso, medio e acuto: per esempio non può separare
        un battimani da uno schiocco. Per questo la missione verifica la famiglia del gesto.
        Usa le cuffie se tieni attiva la base di accompagnamento.
      </p>
    </section>
  );
}
