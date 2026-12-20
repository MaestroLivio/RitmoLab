import React, { useId } from 'react';
import { Activity, AlertTriangle, Mic, MicOff, SlidersHorizontal, Volume2 } from 'lucide-react';
import { FAMILY_SHORT, familyForSound } from '../engine/PercussionSounds';
import { MIC_GAIN_MAX, MIC_GAIN_MIN, MIC_THRESHOLD_MAX, MIC_THRESHOLD_MIN } from '../engine/PitchDetector';

/**
 * Pre-flight microphone setup shared by singing, percussion and concert guide.
 * Gain and noise threshold are adjusted here before a microphone activity
 * starts. The live meter uses the amplified signal so both controls can be
 * checked without beginning the exercise.
 */
export default function MicrophonePanel({
  mode = 'pitch',
  title,
  description,
  micActive,
  onToggle,
  threshold,
  onThresholdChange,
  gain = 1,
  onGainChange,
  level = 0,
  lastHit = null,
  expectedSounds = [],
  onCalibrate,
  calibrating = false,
  calibrationMessage = '',
  error = '',
  children,
}) {
  const titleId = useId();
  const scaleMax = Math.max(0.06, threshold * 2.5);
  const levelPercent = Math.min(100, (level / scaleMax) * 100);
  const thresholdPercent = Math.min(100, (threshold / scaleMax) * 100);
  const percussion = mode === 'percussion';
  const heading = title || (percussion ? 'Microfono per la percussione' : 'Microfono per il canto');
  const intro = description || (percussion
    ? 'Prima di iniziare regola il gain e la soglia del rumore. Batti mani, piedi o cosce vicino al microfono: il computer riconosce la famiglia del suono.'
    : 'Prima di iniziare regola il gain e la soglia del rumore. Misura il silenzio dell’aula, prova una nota e poi attiva il microfono.');

  const families = percussion
    ? [...new Set(expectedSounds.map(row => familyForSound(row.sound)))]
    : [];
  const grouped = families.map(family => ({
    family,
    sounds: [...new Set(expectedSounds
      .filter(row => familyForSound(row.sound) === family)
      .map(row => (row.label || row.sound).split(' (')[0]))],
  }));

  return (
    <section className="percussion-mic microphone-panel" aria-labelledby={titleId}>
      <header className="percussion-mic-header">
        <div>
          <h3 id={titleId}>
            <Mic className="w-4 h-4" aria-hidden="true" />
            {heading}
          </h3>
          <p>{intro}</p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={`btn-playful percussion-mic-toggle ${micActive ? 'is-on' : ''}`}
          aria-pressed={!!micActive}
        >
          {micActive ? <MicOff className="w-4 h-4" aria-hidden="true" /> : <Mic className="w-4 h-4" aria-hidden="true" />}
          {micActive ? 'Spegni microfono' : 'Attiva microfono'}
        </button>
      </header>

      {grouped.length > 0 && (
        <ul className="percussion-mic-families" aria-label="Famiglie di suono richieste">
          {grouped.map(group => (
            <li key={group.family} className={`family-${group.family}`}>
              <strong>{FAMILY_SHORT[group.family]}</strong>
              <span>{group.sounds.join(' · ')}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="percussion-mic-controls">
        <label className="percussion-mic-threshold percussion-mic-gain">
          <span>
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            Guadagno (gain)
          </span>
          <input
            type="range"
            min={MIC_GAIN_MIN}
            max={MIC_GAIN_MAX}
            step="0.05"
            value={gain}
            aria-valuetext={`${gain.toFixed(2)} volte`}
            onChange={event => onGainChange?.(Number(event.target.value))}
          />
          <output>{gain.toFixed(2)}×</output>
        </label>
        <label className="percussion-mic-threshold">
          <span>
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            {percussion ? 'Soglia di attacco' : 'Soglia del rumore'}
          </span>
          <input
            type="range"
            min={MIC_THRESHOLD_MIN}
            max={MIC_THRESHOLD_MAX}
            step="0.001"
            value={threshold}
            aria-valuetext={`${threshold.toFixed(3)}`}
            onChange={event => onThresholdChange?.(Number(event.target.value))}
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
        <div className="percussion-mic-meter-threshold" style={{ left: `${thresholdPercent}%` }} title="Soglia del rumore" />
      </div>
      <div className="percussion-mic-hint">
        <span>Silenzio</span>
        <span>Soglia</span>
        <span>{percussion ? 'Colpo' : 'Voce'}</span>
      </div>

      <p className="percussion-mic-status" aria-live="polite">
        {error ? <><AlertTriangle className="w-4 h-4" aria-hidden="true" /> {error}</> : null}
        {!error && calibrating && 'Resta in silenzio: sto misurando il rumore di fondo…'}
        {!error && !calibrating && calibrationMessage}
        {!error && !calibrating && !calibrationMessage && (
          micActive
            ? (percussion && lastHit
              ? `Ultimo colpo: ${FAMILY_SHORT[lastHit.family] || 'non riconosciuto'} · livello ${lastHit.level.toFixed(3)}`
              : percussion
                ? 'In ascolto: prova a battere le mani.'
                : 'In ascolto: canta o suona una nota per provare il livello.')
            : 'Microfono spento. Regola gain e rumore, poi premi Attiva microfono.'
        )}
      </p>
      {children}
      <p className="percussion-mic-note">
        {percussion
          ? 'Il microfono distingue basso, medio e acuto: per esempio non può separare un battimani da uno schiocco. Per questo la missione verifica la famiglia del gesto. '
          : 'Il gain amplifica il segnale in ingresso, non l’altoparlante. La soglia esclude il rumore di fondo: regolala sul suono più piano che vuoi riconoscere. '}
        Usa le cuffie se tieni attiva la base di accompagnamento. Nessuna registrazione viene salvata.
      </p>
    </section>
  );
}
