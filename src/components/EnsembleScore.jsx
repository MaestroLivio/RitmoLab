import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ensembleNotes, fillScoreRests } from '../engine/ScoreLayout';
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

function scoreLines(parts, barSteps, totalSteps) {
  return parts.flatMap(part => {
    const notes = ensembleNotes(part, barSteps);
    if (part.section === 'melody') {
      const rows = notes.some(n => ['G3', 'A3', 'B3'].includes(n.rowId)) ? extendedRows : PENTAGRAM_ROWS;
      return [{ id: part.id, label: labels[part.layerId], rows, notes: fillScoreRests(notes, 'SI', barSteps, totalSteps) }];
    }
    return ALL_RHYTHMIC_ROWS.flatMap(row => {
      const hits = notes.filter(n => n.rowId === row.id);
      if (!hits.length) return [];
      return [{ id: `${part.id}-${row.id}`, label: row.label.split(' (')[0],
        family: part.layerId === 'orff' ? 'Orff' : 'Corpo',
        notes: fillScoreRests(hits, row.id, barSteps, totalSteps) }];
    });
  });
}

const Sheet = memo(function Sheet({ lines, score, barSteps, stepWidth, blocks }) {
  const { totalSteps, timeSignature: signature } = score;
  const width = totalSteps * stepWidth;
  const center = step => (step + 2) * stepWidth;
  const chords = new Map(score.chords.map(c => [c.step, c.symbol]));
  return <>
    <div className="ensemble-line">
      <strong className="ensemble-name">Battuta · {signature}</strong>
      <div className="ensemble-meter">
        {Array.from({ length: totalSteps / 4 }, (_, i) => {
          const step = i * 4;
          const first = step % barSteps === 0;
          return <span key={step} className={first ? 'downbeat' : ''}>
            {first ? <><small>B. {step / barSteps + 1}</small> 1</> : step % barSteps / 4 + 1}
            <b>{chords.get(step)}</b>
          </span>;
        })}
      </div>
    </div>
    {lines.map(({ id, label, family, notes, rows }) => {
      const staff = { rows, rowHeight: 6, signature, stepWidth, totalSteps, indent: 0 };
      const lyrics = notes.filter(n => n.lyric && n.lyric !== '_');
      return <div key={id} className="ensemble-line">
        <strong className="ensemble-name">
          {family && <small>{family}</small>}{label}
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
            <ScoreNotes {...staff} notes={notes} beatCentered />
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
  const [bar, setBar] = useState(0);
  const [blocks, setBlocks] = useState(false);
  const [stepWidth, setStepWidth] = useState(13);
  const { barSteps } = getMeter(score.timeSignature);
  const bars = score.totalSteps / barSteps;
  const barWidth = barSteps * stepWidth;
  const lines = useMemo(() => scoreLines(parts, barSteps, score.totalSteps), [parts, barSteps, score.totalSteps]);
  const beat = Math.max(0, Math.min(score.totalSteps - 4, Math.floor(position / 4) * 4));
  const active = playing ? Math.floor(beat / barSteps) : bar;
  useEffect(() => {
    if (!playing) return;
    const el = sheet.current;
    const visible = el.clientWidth - el.querySelector('.ensemble-name').offsetWidth;
    const x = beat * stepWidth;
    if (x < el.scrollLeft || x + stepWidth * 4 > el.scrollLeft + visible + 1) {
      el.scrollLeft = visible >= barWidth ? active * barWidth : x;
    }
  }, [playing, active, barWidth, beat, stepWidth]);

  return <section className="ensemble" aria-label="Partitura d’insieme">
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
        const first = Math.max(0, Math.floor((el.scrollLeft + 1) / barWidth));
        if (el.scrollLeft + el.clientWidth < el.scrollWidth - 1 || bar < first) setBar(first);
      }}>
      <div style={{ '--bar': `${barWidth}px`, '--beat': `${4 * stepWidth}px`, '--music': `${score.totalSteps * stepWidth}px` }}>
        <Sheet lines={lines} score={score} barSteps={barSteps} stepWidth={stepWidth} blocks={blocks} />
        {playing && <span className="ensemble-cursor" aria-hidden="true"
          style={{ left: `calc(var(--name) + ${beat * stepWidth}px)` }} />}
      </div>
    </div>
  </section>;
}
