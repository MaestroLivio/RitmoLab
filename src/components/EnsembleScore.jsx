import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { concertParts, ensembleNotes, fillScoreRests } from '../engine/ScoreLayout';
import { channelId } from '../engine/ScoreMixer';
import { getMeter } from '../engine/Transport';
import { ALL_RHYTHMIC_ROWS, PENTAGRAM_ROWS } from './StaffRenderer';
import { ScoreNotes, ScoreStaff } from './ScoreEngraving';
import { StaffGlyph } from './StaffGlyph';

const extendedRows = [...PENTAGRAM_ROWS,
  { id: 'B3', pitch: 'B3', ledgerAbove: [1] },
  { id: 'A3', pitch: 'A3', isLedger: true, ledgerAbove: [2] },
  { id: 'G3', pitch: 'G3', ledgerAbove: [1, 3] },
];
const labels = { voce1: 'Voce 1', voce2: 'Voce 2', xilo: 'Xilofono' };

function scoreLines(parts, barSteps, totalSteps, pulseSteps) {
  return parts.flatMap(part => {
    const notes = ensembleNotes(part, barSteps);
    if (part.section === 'melody') {
      const rows = notes.some(n => ['G3', 'A3', 'B3'].includes(n.rowId)) ? extendedRows : PENTAGRAM_ROWS;
      return [{ id: channelId(part.layerId), label: labels[part.layerId], rows, notes: fillScoreRests(notes, 'SI', barSteps, totalSteps, pulseSteps) }];
    }
    return ALL_RHYTHMIC_ROWS.flatMap(row => {
      const hits = notes.filter(n => n.rowId === row.id);
      if (!hits.length) return [];
      return [{ id: channelId(part.layerId, row.id), label: row.label.split(' (')[0],
        family: part.layerId === 'orff' ? 'Orff' : 'Corpo',
        notes: fillScoreRests(hits, row.id, barSteps, totalSteps, pulseSteps) }];
    });
  });
}

function Channel({ mixer, id, label, family }) {
  const [enabled, setEnabled] = useState(() => !mixer.muted.has(id));
  return <label className="ensemble-channel">
    <input type="checkbox" checked={enabled} aria-label={`Audio ${family ? `${family} ` : ''}${label}`}
      onChange={event => {
        mixer.setMuted(id, !event.target.checked);
        setEnabled(event.target.checked);
      }} />
    <span>{family && <small>{family}</small>}{label}</span>
  </label>;
}

const Sheet = memo(function Sheet({ lines, score, barSteps, stepWidth, blocks }) {
  const { totalSteps, timeSignature: signature } = score;
  const width = totalSteps * stepWidth;
  const { pulseSteps } = getMeter(signature);
  // Allinea tutti i righi alla suddivisione più breve della lezione.
  const slot = lines.reduce((min, line) => line.notes.reduce((size, n) =>
    Math.min(size, n.duration, barSteps - n.step % barSteps), min), pulseSteps);
  const center = step => (step + slot / 2) * stepWidth;
  return <>
    <div className="ensemble-line">
      <strong className="ensemble-name">Battuta · {signature}</strong>
      <div className="ensemble-meter">
        {Array.from({ length: totalSteps / pulseSteps }, (_, i) => {
          const step = i * pulseSteps;
          const first = step % barSteps === 0;
          return <span key={step} className={first ? 'downbeat' : ''}>
            {first ? <><small>B. {step / barSteps + 1}</small> 1</> : step % barSteps / pulseSteps + 1}
          </span>;
        })}
        {score.chords.map(c => <b key={c.step} style={{ position: 'absolute', bottom: 0, left: center(c.step) }}>{c.symbol}</b>)}
      </div>
    </div>
    {lines.map(({ id, label, family, notes, rows }) => {
      const staff = { rows, rowHeight: 6, signature, stepWidth, totalSteps, indent: 0 };
      const lyrics = notes.filter(n => n.lyric && n.lyric !== '_');
      return <div key={id} className="ensemble-line">
        <strong className="ensemble-name">
          <Channel mixer={score.mixer} id={id} family={family} label={label} />
          {rows && !blocks && <span style={{ marginBottom: lyrics.length ? '1.25rem' : 0 }}>
            <ScoreStaff {...staff} totalSteps={0} indent={43} treble />
          </span>}
        </strong>
        <div className="ensemble-music">
          {!rows ? <svg width={width} height="40" aria-label={label}>
            <path d={`M0 26H${width}`} stroke="#8993ab" />
            {notes.map(n => <StaffGlyph key={n.id} duration={n.duration} rest={n.isRest}
              x={n.isRest && n.duration === barSteps ? (n.step + barSteps / 2) * stepWidth : center(n.step)}
              y={n.isRest && n.duration === 16 ? 33 : n.isRest ? 21 : 26}
              scale={0.78} color={n.isRest ? '#626b82' : '#172341'} />)}
          </svg> : blocks ? <div className="ensemble-blocks">
            {notes.filter(n => !n.isRest).map(n => <span key={n.id} style={{
              left: n.step * stepWidth, width: n.duration * stepWidth - 2,
              top: 3 + rows.findIndex(row => row.id === n.rowId) * 2,
            }}>{n.pitch.replace('_HIGH', '↑')}{n.accidental === -1 ? '♭' : n.accidental === 1 ? '♯' : ''}</span>)}
          </div> : <div className="relative">
            <ScoreStaff {...staff} />
            <ScoreNotes {...staff} notes={notes} offsetSteps={slot / 2} />
          </div>}
          {lyrics.length > 0 && <div className="lesson-annotation-row lesson-lyric-row">
            {lyrics.map(n => <span key={n.id} style={{ left: center(n.step) }}>{n.lyric}</span>)}
          </div>}
        </div>
      </div>;
    })}
  </>;
});

export default function EnsembleScore({ parts, score, position, playing, onPlay }) {
  const sheet = useRef(null);
  const cursor = useRef(null);
  const [bar, setBar] = useState(0);
  const [blocks, setBlocks] = useState(false);
  const [stepWidth, setStepWidth] = useState(13);
  const { barSteps, pulseSteps } = getMeter(score.timeSignature);
  const bars = score.totalSteps / barSteps;
  const barWidth = barSteps * stepWidth;
  const lines = useMemo(() => scoreLines(parts ?? concertParts(score), barSteps, score.totalSteps, pulseSteps), [parts, barSteps, score, pulseSteps]);
  const beat = Math.max(0, Math.min(score.totalSteps - pulseSteps, Math.floor(position / pulseSteps) * pulseSteps));
  const active = playing ? Math.floor(beat / barSteps) : bar;
  useEffect(() => {
    if (!playing) return;
    const el = sheet.current;
    const name = el.querySelector('.ensemble-name');
    const marker = cursor.current;
    score.mixer.follow = step => {
      const visible = el.clientWidth - name.offsetWidth;
      const x = step * stepWidth;
      el.scrollLeft = Math.max(0, x - visible * 0.3);
      marker.style.transform = `translateX(${x}px)`;
    };
    return () => {
      score.mixer.follow = null;
      setBar(Math.floor(el.scrollLeft / (stepWidth * barSteps)));
    };
  }, [playing, score, stepWidth, barSteps]);

  useEffect(() => {
    if (playing) sheet.current.closest('.ensemble').scrollIntoView({ block: 'nearest' });
  }, [playing]);

  return <section className="ensemble" aria-label="Partitura d’insieme">
    <p className="ensemble-help"><strong>Partitura d’insieme</strong> · Spunta i righi da ascoltare. Tutte le parti continuano a scorrere.</p>
    <div className="repertoire-actions">
      <button type="button" className="pieces-play" onClick={onPlay}>{playing ? 'Ferma' : 'Ascolta'}</button>
      <label>Battuta <select value={active} disabled={playing}
        onChange={event => {
          const index = Number(event.target.value);
          setBar(index);
          sheet.current.scrollLeft = index * barWidth;
        }}>
        {Array.from({ length: bars }, (_, i) => <option key={i} value={i}>{i + 1} di {bars}</option>)}
      </select></label>
      <label>Vista <select value={stepWidth} onChange={event => {
        const width = Number(event.target.value);
        setStepWidth(width);
        requestAnimationFrame(() => { if (sheet.current) sheet.current.scrollLeft = active * barSteps * width; });
      }}>
        <option value={13}>Compatta</option><option value={19}>Ingrandita</option>
      </select></label>
      {lines.some(l => l.rows) && <label>Melodia <select value={blocks ? 'blocks' : 'staff'}
        onChange={event => setBlocks(event.target.value === 'blocks')}>
        <option value="staff">Pentagramma</option><option value="blocks">Blocchi</option>
      </select></label>}
    </div>
    <div ref={sheet} className="ensemble-scroll" tabIndex={0} role="region"
      aria-label="Scorri insieme tutte le parti" onScroll={event => {
        const el = event.currentTarget;
        if (playing) return;
        const first = Math.max(0, Math.floor((el.scrollLeft + 1) / barWidth));
        if (el.scrollLeft + el.clientWidth < el.scrollWidth - 1 || bar < first) setBar(first);
      }}>
      <div style={{ '--bar': `${barWidth}px`, '--beat': `${pulseSteps * stepWidth}px`, '--music': `${score.totalSteps * stepWidth}px` }}>
        <Sheet lines={lines} score={score} barSteps={barSteps} stepWidth={stepWidth} blocks={blocks} />
        {playing && <span ref={cursor} className="ensemble-cursor" aria-hidden="true" />}
      </div>
    </div>
  </section>;
}
