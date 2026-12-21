import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { concertParts, ensembleNotes, fillScoreRests } from '../engine/ScoreLayout';
import { channelId } from '../engine/ScoreMixer';
import { getMeter } from '../engine/Transport';
import { ALL_RHYTHMIC_ROWS, PENTAGRAM_ROWS } from './StaffRenderer';
import { ScoreNotes, ScoreStaff } from './ScoreEngraving';
import { StaffGlyph } from './StaffGlyph';
import ConcertGuide from './ConcertGuide';
import { concertBar } from '../gym/phrases';
import { lessonExercise } from '../gym/lessons';
import { layers } from '../data/concertForm';
import { stagePlan } from '../engine/Theatre';
import { readGym, profile, personal } from '../engine/Profile';
import Session from '../gym/Session';
import { useScoreSettings } from '../hooks/useScoreSettings';
import { blockColors } from '../engine/NoteColors';

const extendedRows = [...PENTAGRAM_ROWS,
  { id: 'B3', pitch: 'B3', ledgerAbove: [1] },
  { id: 'A3', pitch: 'A3', isLedger: true, ledgerAbove: [2] },
  { id: 'G3', pitch: 'G3', ledgerAbove: [1, 3] },
];
const labels = { voce1: 'Voce 1', voce2: 'Voce 2', xilo: 'Xilofono' };
const lowNotes = { G3: 'SOL↓', A3: 'LA↓', B3: 'SI↓' };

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
      return [{ id: channelId(part.layerId, row.id), label: row.label.split(' (')[0], icon: row.icon,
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

const Sheet = memo(function Sheet({ lines, score, barSteps, stepWidth, blocks, palette }) {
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
    {lines.map(({ id, label, family, notes, rows, icon }) => {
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
          {blocks && !rows ? <div className="ensemble-hits" data-family={family} aria-label={label}>
            {notes.filter(n => !n.isRest).map(n => <span key={n.id}
              style={{ left: n.step * stepWidth, width: n.duration * stepWidth - 2 }}>{icon}</span>)}
          </div> : !rows ? <svg width={width} height="40" aria-label={label}>
            <path d={`M0 26H${width}`} stroke="#8993ab" />
            {notes.map(n => <StaffGlyph key={n.id} duration={n.duration} rest={n.isRest}
              x={n.isRest && n.duration === barSteps ? (n.step + barSteps / 2) * stepWidth : center(n.step)}
              y={n.isRest && n.duration === 16 ? 33 : n.isRest ? 21 : 26}
              scale={0.78} color={n.isRest ? '#626b82' : '#172341'} />)}
          </svg> : blocks ? <div className="ensemble-blocks">
            {notes.map((n, i) => !n.isRest && <span key={n.id} style={{
              ...blockColors(n.pitch, palette),
              left: n.step * stepWidth, width: n.duration * stepWidth - 2,
              top: notes[i - 1]?.step === n.step ? 1 : notes[i + 1]?.step === n.step ? 26
                : 3 + rows.findIndex(row => row.id === n.rowId) * 2,
              fontSize: n.duration === 1 ? '0.6rem' : undefined,
            }}>{lowNotes[n.pitch] || n.pitch.replace('_HIGH', '↑')}{n.accidental === -1 ? '♭' : n.accidental === 1 ? '♯' : ''}</span>)}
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

export default function EnsembleScore({ parts, score, position, playing, onPlay, title, tempo }) {
  const [practice,setPractice]=useState(null);
  const [feedback,setFeedback]=useState('');
  const stage = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [count, setCount] = useState(0);
  const [fontSize, setFontSize] = useState(() => {
    try { return Math.min(60, Math.max(16, Number(localStorage.getItem(personal('ritmolab.lyricSize'))) || 32)); }
    catch { return 32; }
  });
  const sheet = useRef(null);
  const cursor = useRef(null);
  // The mixer belongs to this arrangement only and is never exported.
  const [bar, setBar] = useState(()=>score.mixer.resumeBar??0);
  const { blocks, setBlocks, palette, colorNoteheads } = useScoreSettings();
  const [zoom, setZoom] = useState(13);
  const stepWidth = blocks ? zoom * 2 : zoom;
  const { barSteps, pulseSteps } = getMeter(score.timeSignature);
  const bars = score.totalSteps / barSteps;
  const barWidth = barSteps * stepWidth;
  const lines = useMemo(() => scoreLines(parts ?? concertParts(score), barSteps, score.totalSteps, pulseSteps), [parts, barSteps, score, pulseSteps]);
  const beat = Math.max(0, Math.min(score.totalSteps - pulseSteps, Math.floor(position / pulseSteps) * pulseSteps));
  const active = playing ? Math.floor(beat / barSteps) : bar;
  const plan=useMemo(()=>stagePlan(score),[score]);
  const here=plan[active];
  const next=plan[active+1];
  const entering=next?[...next.attacks].filter(id=>!here.attacks.has(id)&&!here.held.has(id)):[];
  const partNames=ids=>[...ids].map(id=>layers[id]??id).join(', ');
  const [lyricPart,setLyricPart]=useState('voce1');
  const playable=useMemo(()=>concertBar(score,bar+1),[score,bar]);
  useEffect(()=>{
    sheet.current.scrollLeft=(score.mixer.resumeBar??0)*barWidth;
  },[score,barWidth]);
  useEffect(()=>{
    if(!playing)score.mixer.resumeBar=bar;
  },[score,playing,bar]);
  function rehearse(game){
    const options={...readGym()[profile]?.options,mode:'Allenamento',click:true,
      bpm:Math.round((tempo||score.bpm||84)*4/pulseSteps),stage:game.kind==='staff'?6:2,
      orchestra:false,stations:false,teams:false,second:false};
    if(game.part==='xilo')options.instrument='xylophone';
    const exercise=lessonExercise(game,options);
    exercise.phrase=true;
    exercise.events.forEach(e=>{e.vocal=false;});
    setPractice({options,exercise});
  }
  useEffect(() => {
    if (!expanded) return;
    const root = stage.current;
    const el = sheet.current;
    const music = el.firstElementChild;
    const controls = [...root.children].filter(child => child !== el && !child.classList.contains('floating-mixer'));
    // Zoom sul contenitore: cursore e scrollLeft restano nelle stesse unità.
    const fit = () => {
      const available = root.clientHeight - controls.reduce((h, child) => h + child.offsetHeight, 0);
      const ratio = (available - 4) / (music.offsetHeight + 16);
      el.style.zoom = Math.max(0.78, Math.min(1.7, ratio)).toFixed(2);
    };
    fit();
    const observer = new ResizeObserver(fit);
    [root, music, ...controls].forEach(child => observer.observe(child));
    return () => {
      observer.disconnect();
      el.style.zoom = '';
    };
  }, [expanded]);
  useEffect(() => {
    if (!playing) return;
    const el = sheet.current;
    const name = el.querySelector('.ensemble-name');
    const marker = cursor.current;
    let last=active;
    score.mixer.follow = (step, remaining) => {
      last=Math.min(bars-1,Math.floor(step/barSteps));
      setCount(remaining);
      const visible = el.clientWidth - name.offsetWidth;
      const x = step * stepWidth;
      el.scrollLeft = Math.max(0, x - visible * 0.3);
      marker.style.transform = `translateX(${x}px)`;
    };
    return () => {
      score.mixer.follow = null;
      score.mixer.resumeBar=last;
      setBar(last);
      setCount(0);
      el.scrollLeft=last*barSteps*stepWidth;
    };
  }, [playing, score, stepWidth, barSteps, bars]);

  useEffect(() => {
    if (playing && !stage.current.classList.contains('is-stage')) stage.current.scrollIntoView({ block: 'nearest' });
  }, [playing]);

  useEffect(() => {
    if (!expanded) return;
    const exit = () => { if (!document.fullscreenElement) setExpanded(false); };
    const escape = event => { if (event.key === 'Escape') exit(); };
    document.addEventListener('fullscreenchange', exit);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('fullscreenchange', exit);
      document.removeEventListener('keydown', escape);
    };
  }, [expanded]);

  const toggleScreen = async () => {
    if (expanded) {
      if (document.fullscreenElement === stage.current) await document.exitFullscreen();
      setExpanded(false);
      return;
    }
    setExpanded(true);
    // Anche nelle WebView senza Fullscreen API il concerto occupa la finestra.
    try { await stage.current.requestFullscreen?.(); } catch { /* vista estesa CSS */ }
  };

  return <section ref={stage} className={`ensemble${expanded ? ' is-stage' : ''}`} aria-label="Partitura d’insieme">
    {!expanded && <p className="ensemble-help"><strong>Partitura d’insieme</strong> · Spunta i righi da ascoltare. Tutte le parti continuano a scorrere.</p>}
    <div className="repertoire-actions">
      <button type="button" className="pieces-play" disabled={!!practice} onClick={()=>onPlay(bar)}>{playing ? 'Ferma' : `Ascolta dalla battuta ${bar+1}`}</button>
      <button type="button" onClick={toggleScreen} aria-pressed={expanded}>
        {expanded ? 'Esci da schermo intero' : 'Schermo intero'}
      </button>
      <div role="group" aria-label="Notazione" className="concert-notation">
        {[false, true].map(next => <button key={String(next)} type="button" aria-pressed={blocks === next}
          onClick={() => {
            setBlocks(next);
            if (!playing) requestAnimationFrame(() => { if (sheet.current) sheet.current.scrollLeft = active * barSteps * zoom * (next ? 2 : 1); });
          }}>{next ? 'Non convenzionale · Blocchi e simboli' : 'Convenzionale · Pentagramma'}</button>)}
      </div>
      <label>Battuta <select value={active} disabled={playing||!!practice}
        onChange={event => {
          const index = Number(event.target.value);
          setBar(index);
          setFeedback('');
          sheet.current.scrollLeft = index * barWidth;
        }}>
        {Array.from({ length: bars }, (_, i) => <option key={i} value={i}>{i + 1} di {bars}</option>)}
      </select></label>
      <label>Vista <select value={zoom} onChange={event => {
        const width = Number(event.target.value);
        setZoom(width);
        if (!playing) requestAnimationFrame(() => { if (sheet.current) sheet.current.scrollLeft = active * barSteps * width * (blocks ? 2 : 1); });
      }}>
        <option value={13}>Compatta</option><option value={19}>Ingrandita</option>
      </select></label>
      {title && <label>Testo <input type="range" min="16" max="60" step="2" value={fontSize}
        aria-label="Dimensione del testo" aria-valuetext={`${fontSize} px`} onChange={event => {
          setFontSize(Number(event.target.value));
          try { localStorage.setItem(personal('ritmolab.lyricSize'), event.target.value); } catch { /* solo per questa sessione */ }
        }} /> {fontSize} px</label>}
    </div>
    <div className="theatre-cue" aria-label="Guida per il gruppo">
      <strong>{here.title} · battuta {here.local} · {parts?'Attività':'Concerto'} {here.number}/{bars}</strong>
      <span>{count>0?`Preparati · ${count}`:playing?`Pulsazione ${1+beat%barSteps/pulseSteps}`:'Prima di iniziare'}</span>
      <span>{here.attacks.size?`Parti scritte: ${partNames(here.attacks)}`:here.held.size?'Continua il suono':'Pausa di tutti'}</span>
      {here.held.size>0&&<span>Suono dalla battuta precedente: {partNames(here.held)}</span>}
      {entering.length>0&&<strong>Alla prossima entrano: {partNames(entering)}</strong>}
      {!next&&<strong>Ultima battuta · chiudiamo insieme</strong>}
      {score.spans[0]?.id==='canon'&&<label>Segui il testo
        <select value={lyricPart} onChange={event=>setLyricPart(event.target.value)}>
          <option value="voce1">Voce 1</option><option value="voce2">Voce 2</option>
        </select>
      </label>}
    </div>
    {!expanded&&!playing&&!practice&&<div className="repertoire-actions">
      <strong>Prova battuta {bar+1}</strong>
      {playable.map(game=><button key={game.part} onClick={()=>rehearse(game)}>{layers[game.part]}</button>)}
      {!playable.length&&<span>Nessun nuovo attacco</span>}
      <span role="status">{feedback}</span>
    </div>}
    {practice&&<div className="gym"><Session {...practice} mic={false} onExit={()=>setPractice(null)}
      onEnd={r=>{setPractice(null);setFeedback(`Battuta ${bar+1} · ${layers[practice.exercise.game.part]} · ${r.hit}%`);}}/></div>}
    {title && !practice&& <ConcertGuide title={title} score={score} lyricPart={lyricPart} step={playing ? position : bar * barSteps}
      count={playing ? count : 0} playing={playing} expanded={expanded} fontSize={fontSize} />}
    <div ref={sheet} className="ensemble-scroll" tabIndex={0} role="region"
      aria-label="Scorri insieme tutte le parti" onScroll={event => {
        const el = event.currentTarget;
        if (playing||practice) return;
        const first = Math.max(0, Math.floor((el.scrollLeft + 1) / barWidth));
        if (el.scrollLeft + el.clientWidth < el.scrollWidth - 1 || bar < first) {
          if(first!==bar)setFeedback('');
          setBar(first);
        }
      }}>
      <div style={{ '--bar': `${barWidth}px`, '--beat': `${pulseSteps * stepWidth}px`, '--music': `${score.totalSteps * stepWidth}px` }}>
        <Sheet lines={lines} score={score} barSteps={barSteps} stepWidth={stepWidth} blocks={blocks}
          palette={palette} colorNoteheads={colorNoteheads} />
        {playing && <span ref={cursor} className="ensemble-cursor" aria-hidden="true" />}
      </div>
    </div>
  </section>;
}
