import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  ListMusic,
  Music2,
  Play,
  Sparkles,
  Square,
  Star,
  Target,
  Timer,
  Users,
} from 'lucide-react';
import { audioEngine } from '../engine/AudioEngine';
import { getMeter } from '../engine/Transport';
import { piecesProgress } from '../engine/PiecesProgress';
import { badgesManager } from '../engine/Badges';
import { COMPLETE_PIECE, FAMILIES, LESSONS, buildLessonParts } from '../data/completePieces';
import {
  SONG_ORDER,
  SONG_PIECES,
  buildSongFullScore,
  buildSongMelodyScore,
  buildSongParts,
  buildSongScore,
} from '../data/songPieces';
import RhythmTapGame from './RhythmTapGame';
import { ScorePreview } from './RepertoireCard';
import { ALL_RHYTHMIC_ROWS, PENTAGRAM_ROWS } from './StaffRenderer';

const LESSON_TABS = [
  { id: 'piano', label: 'Il piano della lezione', icon: Flag },
  { id: 'partitura', label: 'Partitura e ascolto', icon: Music2 },
  { id: 'esegui', label: 'Esegui la parte', icon: Target },
];

function Stars({ stars = 0 }) {
  return (
    <span className="pieces-stars" aria-label={`${stars} ${stars === 1 ? 'stella' : 'stelle'} su 3`}>
      {[1, 2, 3].map(index => (
        <Star key={index} size={13} aria-hidden="true" className={index <= stars ? 'is-on' : 'is-off'} />
      ))}
    </span>
  );
}

function rhythmicRows(part) {
  const rows = ALL_RHYTHMIC_ROWS.filter(row => part.targetNotes.some(note => note.rowId === row.id));
  return rows.length ? rows : ALL_RHYTHMIC_ROWS.filter(row => row.id === 'clap');
}

function partScore(part) {
  return {
    title: part.title,
    timeSignature: part.timeSignature,
    totalSteps: part.totalSteps,
    notes: part.targetNotes.map(note => note.referencePitch
      ? { ...note, pitch: note.referencePitch, rowId: note.referencePitch } : note),
    chords: part.chords,
    bpm: part.bpm,
  };
}

function SongCard({ piece, index, done, total, onOpen }) {
  return (
    <button
      type="button"
      className={`pieces-path-card${done === total && total > 0 ? ' is-complete' : ''}`}
      onClick={onOpen}
      aria-label={`Apri ${piece.song.title}`}
    >
      <span className="pieces-path-top">
        <span className="pieces-path-number">{index + 1}</span>
        <span className="pieces-path-state">
          {done === total && total > 0
            ? <><CheckCircle2 size={13} aria-hidden="true" /> Completo</>
            : `${done}/${total} lezioni`}
        </span>
      </span>
      <strong className="pieces-path-title">{piece.song.title}</strong>
      {piece.italian !== piece.song.title && <span className="pieces-path-focus">{piece.italian}</span>}
      <span className="pieces-path-meta">{piece.lessons.length} lezioni · {piece.bars} battute · {piece.bpm} BPM</span>
      <span className="pieces-path-enter">Apri il brano completo <ArrowRight size={14} aria-hidden="true" /></span>
    </button>
  );
}

export default function SongPieces({ onOpenTwinkle, onPracticeMeter }) {
  const [songId, setSongId] = useState(null);
  const [lessonId, setLessonId] = useState(null);
  const [tab, setTab] = useState('piano');
  const [lessonTab, setLessonTab] = useState('piano');
  const [partId, setPartId] = useState(null);
  const [version, setVersion] = useState(0);
  const [tempo, setTempo] = useState(84);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [total, setTotal] = useState(1);
  const [status, setStatus] = useState('ready');
  const owner = useRef(false);
  const failed = useRef(false);

  const piece = songId ? SONG_PIECES[songId] : null;
  const repeatsChorus = piece?.verses?.length > 1 && piece.verses[0] === piece.verses[1];
  const barSteps = piece ? getMeter(piece.song.timeSignature).barSteps : 16;
  const lesson = lessonId && piece ? piece.lessons.find(item => item.id === lessonId) || null : null;
  const fullScore = useMemo(() => (songId ? buildSongFullScore(songId) : null), [songId]);
  const melodyScore = useMemo(() => (songId ? buildSongMelodyScore(songId) : null), [songId]);
  const harmonyScore = useMemo(() => {
    const track = fullScore?.tracks.find(item => item.id === 'voce2');
    if (!track || !melodyScore) return null;
    const offset = fullScore.spans.at(-1).first;
    return { ...melodyScore, title: `Armonia · ${melodyScore.title}`,
      totalSteps: fullScore.totalSteps - offset,
      chords: fullScore.chords.filter(chord => chord.step >= offset).map(chord => ({ ...chord, step: chord.step - offset })),
      notes: track.notes.map(note => ({ ...note, step: note.step - offset })) };
  }, [fullScore, melodyScore]);
  const lessonScore = useMemo(
    () => (lesson ? buildSongScore(songId, lesson.play.layers, lesson.play.form) : null),
    [songId, lesson],
  );
  const parts = useMemo(() => (lesson ? buildSongParts(songId, lesson) : []), [songId, lesson]);
  const summary = useMemo(
    () => (lesson ? piecesProgress.summarize(lesson.id, parts) : null),
    [lesson, parts, version],
  );
  const songSummaries = useMemo(() => {
    const map = new Map();
    for (const id of SONG_ORDER) {
      const item = SONG_PIECES[id];
      let done = 0;
      for (const entry of item.lessons) {
        const entryParts = buildSongParts(id, entry);
        if (piecesProgress.summarize(entry.id, entryParts).complete) done++;
      }
      map.set(id, { done, total: item.lessons.length });
    }
    return map;
  }, [version]);
  const activePart = parts.find(part => part.id === partId) || parts[0] || null;
  const practicePart = useMemo(() => activePart && { ...activePart, bpm: tempo }, [activePart, tempo]);
  const activePartIndex = activePart ? parts.findIndex(part => part.id === activePart.id) : -1;
  const nextPart = activePartIndex >= 0 ? parts[activePartIndex + 1] || null : null;
  const lessonIndex = lesson ? piece.lessons.findIndex(item => item.id === lesson.id) : -1;
  const nextLesson = lessonIndex >= 0 ? piece.lessons[lessonIndex + 1] || null : null;

  useEffect(() => () => {
    if (owner.current) audioEngine.stopPlayback();
  }, []);

  const stopPlayback = () => {
    audioEngine.stopPlayback();
    owner.current = false;
    setPlaying(false);
    setPosition(0);
    setStatus('ready');
  };

  const play = score => {
    if (!score) return;
    if (playing) {
      stopPlayback();
      return;
    }
    audioEngine.stopPlayback();
    owner.current = true;
    failed.current = false;
    setPlaying(true);
    setStatus('playing');
    setTotal(score.totalSteps);
    setPosition(0);
    audioEngine.startScorePlayback({ ...score, bpm: tempo, countIn: true }, ({ step }) => {
      setPosition(Math.max(0, step));
    }, () => {
      owner.current = false;
      setPlaying(false);
      setStatus(failed.current ? 'error' : 'ended');
    }, () => { failed.current = true; });
  };

  const openSong = id => {
    stopPlayback();
    setSongId(id);
    setLessonId(null);
    setTab('percorso');
    setLessonTab('piano');
    setPartId(null);
    setTempo(SONG_PIECES[id].bpm);
    setStatus('ready');
  };

  const openLesson = id => {
    stopPlayback();
    setLessonId(id);
    setLessonTab('piano');
    setPartId(null);
    setStatus('ready');
  };

  const backToSongs = () => {
    stopPlayback();
    setSongId(null);
    setLessonId(null);
    setPartId(null);
  };

  const backToSong = () => {
    stopPlayback();
    setLessonId(null);
    setPartId(null);
    setLessonTab('piano');
  };

  const goToLesson = direction => {
    const target = piece.lessons[lessonIndex + direction];
    if (target) openLesson(target.id);
  };

  const handlePartComplete = ({ stars, accuracy, perfect }) => {
    if (!lesson || !activePart) return;
    piecesProgress.recordPart(lesson.id, activePart.id, { stars, accuracy });
    try {
      badgesManager.evaluate({
        completedLevels: 0,
        maxStarsInLevel: stars,
        perfect,
        pieceCompleted: true,
        songsWithProgress: piecesProgress.countStartedSongs(),
      });
    } catch (e) { console.warn('badge eval failed', e); }
    setVersion(value => value + 1);
  };

  const stateLabel = {
    ready: 'Pronto all’ascolto',
    playing: 'In esecuzione',
    ended: 'Fine dell’esecuzione',
    error: 'Audio non disponibile: riprova a far partire la base',
  }[status];

  // --- Biblioteca dei canti -------------------------------------------------
  if (!piece) {
    const twinkleDone = LESSONS.filter(entry => piecesProgress.summarize(entry.id, buildLessonParts(entry)).complete).length;
    return (
      <section className="pieces-panel" aria-labelledby="songs-title">
        <header className="pieces-header">
          <div className="pieces-heading">
            <p className="pieces-eyebrow"><ListMusic size={15} aria-hidden="true" /> Brani completi</p>
            <h1 id="songs-title">Biblioteca di classe</h1>
            <p className="pieces-summary">
              La partitura completa e il percorso di classe per ogni canto del repertorio.
              Scegli un canto per ascoltare, preparare le parti o suonare insieme.
            </p>
          </div>
          <dl className="pieces-facts">
            <div><dt>Brani</dt><dd>{SONG_ORDER.length + 1}</dd></div>
            <div><dt>Lezioni</dt><dd>{SONG_ORDER.length * 9 + LESSONS.length}</dd></div>
          </dl>
        </header>
        <div className="pieces-path">
          <div className="pieces-progress">
            <p>
              <strong>Scegli un canto e apri il percorso</strong>
              <span>Partitura, ascolto, piano della lezione e parti eseguibili. Le stelle restano salvate sul dispositivo.</span>
            </p>
            <progress
              value={[...songSummaries.values()].filter(item => item.done === item.total).length + Number(twinkleDone === LESSONS.length)}
              max={SONG_ORDER.length + 1}
              aria-label="Brani completati"
            />
          </div>
          <div className="pieces-hub-tabs" aria-label="Prove di preparazione">
            <button type="button" onClick={() => onPracticeMeter('3/4')}>Tre passi · 3/4</button>
            <button type="button" onClick={() => onPracticeMeter('6/8')}>Due passi grandi · 6/8</button>
          </div>
          <ul className="pieces-path-grid">
            <li>
              <button type="button" className="pieces-path-card" onClick={onOpenTwinkle}>
                <strong className="pieces-path-title">{COMPLETE_PIECE.title}</strong>
                <span className="pieces-path-meta">{twinkleDone}/{LESSONS.length} lezioni · 4/4</span>
                <span className="pieces-path-enter">Apri il percorso di classe <ArrowRight size={14} aria-hidden="true" /></span>
              </button>
            </li>
            {SONG_ORDER.map(id => {
              const item = SONG_PIECES[id];
              const s = songSummaries.get(id);
              return (
                <li key={id}>
                  <SongCard piece={item} index={SONG_ORDER.indexOf(id)} done={s.done} total={s.total} onOpen={() => openSong(id)} />
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    );
  }

  // --- Lezione --------------------------------------------------------------
  if (lesson) {
    const lessonBars = Math.ceil((lessonScore?.totalSteps || 0) / barSteps);
    return (
      <section className="pieces-panel" aria-labelledby="song-lesson-title">
        <div className="pieces-lessonbar">
          <button type="button" className="pieces-back" onClick={backToSong}>
            <ArrowLeft size={15} aria-hidden="true" /> {piece.song.title}
          </button>
          <div className="pieces-lessonbar-nav">
            <button type="button" onClick={() => goToLesson(-1)} disabled={lessonIndex <= 0}>
              <ChevronLeft size={15} aria-hidden="true" /> Precedente
            </button>
            <button type="button" onClick={() => goToLesson(1)} disabled={!nextLesson}>
              Successiva <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <article className="pieces-lesson">
          <header className="pieces-lesson-header">
            <p className="pieces-lesson-kicker">Lezione {lesson.number} di {piece.lessons.length} · {lesson.phase}</p>
            <h2 id="song-lesson-title">{lesson.title}</h2>
            <p className="pieces-lesson-focus">{lesson.focus} · {piece.song.title}</p>
            <div className="pieces-lesson-meta">
              <span><Clock size={14} aria-hidden="true" /> {lesson.minutes} minuti</span>
              <span><Timer size={14} aria-hidden="true" /> {lesson.bpm} BPM</span>
              <span><Music2 size={14} aria-hidden="true" /> {lessonBars} battute</span>
              <span><Users size={14} aria-hidden="true" /> {parts.length} parti</span>
            </div>
            <div className="pieces-lesson-progress">
              <span>{summary.done} di {summary.total} parti eseguite · {summary.stars} stelle</span>
              <progress value={summary.done} max={summary.total || 1} aria-label="Parti eseguite in questa lezione" />
              {summary.complete && (
                <strong className="pieces-lesson-complete">
                  <CheckCircle2 size={15} aria-hidden="true" /> Lezione completata
                </strong>
              )}
            </div>
          </header>

          <nav className="pieces-subtabs" aria-label="Attività della lezione">
            {LESSON_TABS.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={lessonTab === item.id}
                  className={lessonTab === item.id ? 'is-active' : ''}
                  onClick={() => {
                    if (item.id !== 'partitura') stopPlayback();
                    setLessonTab(item.id);
                  }}
                >
                  <Icon size={15} aria-hidden="true" /> {item.label}
                </button>
              );
            })}
          </nav>

          {lessonTab === 'piano' && (
            <div className="pieces-lesson-body">
              <div className="pieces-goal">
                <Target size={18} aria-hidden="true" />
                <p><strong>Obiettivo</strong>{lesson.goal}</p>
              </div>
              {lesson.verses?.length > 0 && (
                <div className="pieces-lesson-verses">
                  {lesson.verses.map(verse => (
                    <section className="pieces-lesson-verse" key={verse.number} aria-labelledby={`lesson-verse-title-${verse.number}`}>
                      <h3 id={`lesson-verse-title-${verse.number}`}>
                        <Music2 size={15} aria-hidden="true" />
                        {piece.labels?.[verse.number - 1] || (repeatsChorus
                          ? (verse.number === 1 ? 'Coro' : 'Ripresa del coro')
                          : (verse.number === 1 ? 'Prima strofa' : 'Seconda strofa'))}
                        {!piece.labels && !repeatsChorus && verse.number === 2 && lesson.verses.length > 1 ? ' · da leggere' : ''}
                      </h3>
                      <p>{verse.text}</p>
                      {verse.source && <small>Fonte: {verse.source}</small>}
                    </section>
                  ))}
                </div>
              )}
              <section className="pieces-block" aria-labelledby="song-groups-title">
                <h3 id="song-groups-title"><Users size={15} aria-hidden="true" /> Chi fa cosa</h3>
                <div className="pieces-groups">
                  {lesson.groups.map(group => (
                    <div className="pieces-group" key={group.name}>
                      <strong>{group.name}</strong>
                      <small>{group.who}</small>
                      <p>{group.task}</p>
                    </div>
                  ))}
                </div>
              </section>
              <section className="pieces-block" aria-labelledby="song-steps-title">
                <h3 id="song-steps-title"><Flag size={15} aria-hidden="true" /> La lezione, passo per passo</h3>
                <ol className="pieces-steps">
                  {lesson.steps.map((step, index) => (
                    <li key={step.title}>
                      <span className="pieces-step-number" aria-hidden="true">{index + 1}</span>
                      <div>
                        <strong>{step.title}</strong>
                        <p>{step.detail}</p>
                      </div>
                      <em>{step.minutes}′</em>
                    </li>
                  ))}
                </ol>
              </section>
              <div className="pieces-checks">
                <div className="pieces-success">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <p><strong>La lezione riesce se</strong>{lesson.success}</p>
                </div>
                <div className="pieces-tip">
                  <Sparkles size={18} aria-hidden="true" />
                  <p><strong>Consiglio al maestro</strong>{lesson.tip}</p>
                </div>
              </div>
              <p className="pieces-adds"><Flag size={14} aria-hidden="true" /> {lesson.adds}</p>
              <button type="button" className="pieces-play pieces-next-action" onClick={() => setLessonTab('esegui')}>
                <Target size={16} aria-hidden="true" /> Passa all’esecuzione: scegli la parte
              </button>
            </div>
          )}

          {lessonTab === 'partitura' && (
            <div className="pieces-lesson-body">
              <div className="pieces-player">
                <div className="pieces-player-head">
                  <div>
                    <p className="pieces-player-title">{playing ? lessonScore.spans.find(span => position >= span.first && position < span.last)?.title || 'In ascolto' : 'Ascolta la lezione'}</p>
                    <p className="pieces-player-sub" role="status">
                      {stateLabel}
                      {playing && <> · battuta {Math.min(Math.ceil(total / barSteps), Math.floor(position / barSteps) + 1)} di {Math.ceil(total / barSteps)}</>}
                    </p>
                  </div>
                  <label className="pieces-tempo">
                    <span>Tempo</span>
                    <input
                      type="range" min="50" max="108" step="2" value={tempo}
                      disabled={playing}
                      onChange={event => setTempo(Number(event.target.value))}
                      aria-label="Tempo di prova in battiti al minuto"
                    />
                    <output>{tempo} BPM</output>
                  </label>
                  <button type="button" className="pieces-play" onClick={() => play(lessonScore)}>
                    {playing ? <Square size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
                    {playing ? 'Ferma' : 'Ascolta'}
                  </button>
                </div>
                <progress
                  aria-label="Avanzamento dell’ascolto"
                  value={playing ? position : 0}
                  max={playing ? total : lessonScore?.totalSteps || 1}
                />
              </div>

              <div className="pieces-scores">
                {parts.map(part => (
                  <div className="pieces-part-score" key={part.id}>
                    <p className="pieces-part-score-head">
                      <strong>{part.label}</strong>
                      <span>{part.who} · dalla battuta {part.entryBar} · {part.bars} battute</span>
                    </p>
                    <ScorePreview
                      title={`${part.label} · ${piece.song.title}`}
                      score={partScore(part)}
                      rows={part.section === 'melody' ? PENTAGRAM_ROWS : rhythmicRows(part)}
                      treble={part.section === 'melody'}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {lessonTab === 'esegui' && (
            <div className="pieces-lesson-body">
              <div className="pieces-parts" role="group" aria-label="Parti della lezione">
                {parts.map(part => {
                  const result = summary.entries.find(entry => entry.part.id === part.id)?.result;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      aria-pressed={activePart?.id === part.id}
                      className={`pieces-part${activePart?.id === part.id ? ' is-active' : ''}`}
                      onClick={() => setPartId(part.id)}
                    >
                      <span className="pieces-part-family" aria-hidden="true">{FAMILIES[part.family]?.icon}</span>
                      <strong>{part.label}</strong>
                      <small>{part.who}</small>
                      <span className="pieces-part-result">
                        {result ? <Stars stars={result.stars} /> : 'da eseguire'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="pieces-practice-note">
                Ogni gruppo esegue la propria parte con la stessa prova dei livelli: ascolta, prova senza punteggio, poi suona a tempo.
                Le stelle restano salvate in questa lezione.
              </p>

              {activePart && (
                <RhythmTapGame
                  key={activePart.id}
                  level={practicePart}
                  onComplete={handlePartComplete}
                  onBackToEditor={() => setLessonTab('piano')}
                  backLabel="Torna al piano della lezione"
                  onNextLevel={nextPart ? () => setPartId(nextPart.id) : nextLesson ? () => openLesson(nextLesson.id) : null}
                  nextLabel={nextPart ? 'Parte successiva' : nextLesson ? 'Prossima lezione' : 'Avanti'}
                />
              )}

              {summary.complete && (
                <div className="pieces-lesson-done" role="status">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <p><strong>Tutte le parti sono eseguite.</strong> La lezione è completata: passate alla successiva o ripetete la parte più debole.</p>
                  {nextLesson && (
                    <button type="button" className="pieces-play" onClick={() => openLesson(nextLesson.id)}>
                      Prossima lezione <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </article>
      </section>
    );
  }

  // --- Brano ---------------------------------------------------------------
  const completed = piece.lessons.filter(item => {
    const entryParts = buildSongParts(songId, item);
    return piecesProgress.summarize(item.id, entryParts).complete;
  }).length;
  const phases = [...new Set(piece.lessons.map(item => item.phase))];

  return (
    <section className="pieces-panel" aria-labelledby="song-title">
      <div className="pieces-lessonbar">
        <button type="button" className="pieces-back" onClick={backToSongs}>
          <ArrowLeft size={15} aria-hidden="true" /> Tutti i canti
        </button>
        <span className="pieces-lesson-kicker">Brani completi · partitura e lezioni</span>
      </div>

      <header className="pieces-header">
        <div className="pieces-heading">
          <p className="pieces-eyebrow"><ListMusic size={15} aria-hidden="true" /> {piece.italian}</p>
          <h1 id="song-title">{piece.song.title}</h1>
          <p className="pieces-summary">
            La partitura completa del canto, con la melodia, gli accordi, il corpo e lo strumentario.
            {repeatsChorus
              ? 'Nove lezioni portano la classe dall’ascolto all’esecuzione integrale, con l’armonia e il coro.'
              : 'Nove lezioni portano la classe dall’ascolto all’esecuzione integrale, con l’armonia e le strofe.'}
          </p>
        </div>
        <dl className="pieces-facts">
          <div><dt>Lezioni</dt><dd>{piece.lessons.length}</dd></div>
          <div><dt>Battute</dt><dd>{piece.bars}</dd></div>
          <div><dt>Tempo</dt><dd>{piece.bpm}</dd></div>
                      <div><dt>Parti</dt><dd>6</dd></div>
        </dl>
      </header>

      <nav className="pieces-tabs" aria-label="Contenuti del brano">
        <button type="button" aria-pressed={tab === 'percorso'}
          className={tab === 'percorso' ? 'is-active' : ''}
          onClick={() => setTab('percorso')}>
          <ListMusic size={15} aria-hidden="true" /> Percorso in {piece.lessons.length} lezioni
        </button>
        <button type="button" aria-pressed={tab === 'partitura'}
          className={tab === 'partitura' ? 'is-active' : ''}
          onClick={() => { stopPlayback(); setTab('partitura'); }}>
          <Music2 size={15} aria-hidden="true" /> Partitura completa e ascolto
        </button>
      </nav>

      {tab === 'percorso' ? (
        <div className="pieces-path">
          <div className="pieces-progress">
            <p>
              <strong>{completed} di {piece.lessons.length} lezioni completate</strong>
              <span>Si entra in una lezione, si eseguono le parti e le stelle restano salvate sul dispositivo.</span>
            </p>
            <progress value={completed} max={piece.lessons.length} aria-label="Lezioni completate" />
          </div>

          {phases.map(phase => {
            const items = piece.lessons.filter(item => item.phase === phase);
            return (
              <section className="pieces-phase-block" key={phase} aria-labelledby={`song-phase-${phase}`}>
                <div className="pieces-phase-head">
                  <p id={`song-phase-${phase}`}>{phase}</p>
                  <span>{items.length} lezioni</span>
                </div>
                <ul className="pieces-path-grid">
                  {items.map(item => {
                    const entryParts = buildSongParts(songId, item);
                    const itemSummary = piecesProgress.summarize(item.id, entryParts);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`pieces-path-card${itemSummary.complete ? ' is-complete' : ''}`}
                          onClick={() => openLesson(item.id)}
                          aria-label={`Entra nella lezione ${item.number}: ${item.title}`}
                        >
                          <span className="pieces-path-top">
                            <span className="pieces-path-number">{item.number}</span>
                            <span className="pieces-path-state">
                              {itemSummary.complete
                                ? <><CheckCircle2 size={13} aria-hidden="true" /> Completata</>
                                : `${itemSummary.done}/${itemSummary.total} parti`}
                            </span>
                          </span>
                          <strong className="pieces-path-title">{item.title}</strong>
                          <span className="pieces-path-focus">{item.focus}</span>
                          <span className="pieces-path-meta">{item.minutes}′ · {item.bpm} BPM</span>
                          <span className="pieces-path-enter">Entra nella lezione <ArrowRight size={14} aria-hidden="true" /></span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="pieces-path">
          <div className="pieces-player">
            <div className="pieces-player-head">
              <div>
                <p className="pieces-player-title">{playing ? fullScore.spans.find(span => position >= span.first && position < span.last)?.title || 'In ascolto' : 'Ascolta il brano completo'}</p>
                <p className="pieces-player-sub" role="status">
                  {stateLabel}
                  {playing && <> · battuta {Math.min(Math.ceil(total / barSteps), Math.floor(position / barSteps) + 1)} di {Math.ceil(total / barSteps)}</>}
                </p>
              </div>
              <label className="pieces-tempo">
                <span>Tempo</span>
                <input
                  type="range" min="50" max="108" step="2" value={tempo}
                  disabled={playing}
                  onChange={event => setTempo(Number(event.target.value))}
                  aria-label="Tempo di prova in battiti al minuto"
                />
                <output>{tempo} BPM</output>
              </label>
              <button type="button" className="pieces-play" onClick={() => play(fullScore)}>
                {playing ? <Square size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
                {playing ? 'Ferma' : 'Ascolta'}
              </button>
            </div>
            <progress
              aria-label="Avanzamento dell’ascolto"
              value={playing ? position : 0}
              max={playing ? total : fullScore?.totalSteps || 1}
            />
            <div className="pieces-player-layers">
              {['voce', 'voce2', 'xilo', 'orff', 'corpo'].map(id => FAMILIES[id]).filter(Boolean).map(family => (
                <span key={family.label} className={`pieces-chip is-${family.tone}`} title={family.detail}>
                  <span aria-hidden="true">{family.icon}</span> {family.label}
                </span>
              ))}
            </div>
          </div>

          <div className="pieces-scores">
            <div className="pieces-part-score">
              <p className="pieces-part-score-head">
                <strong>Partitura completa · melodia e accordi</strong>
                <span>{piece.bars} battute · {piece.song.timeSignature}</span>
              </p>
              <ScorePreview
                title={`Partitura · ${piece.song.title}`}
                score={melodyScore}
                rows={PENTAGRAM_ROWS}
                treble
              />
            </div>
            {harmonyScore && (
              <div className="pieces-part-score">
                <p className="pieces-part-score-head">
                  <strong>Voce 2 · armonia</strong>
                  <span>{songId === 'jingle' ? 'Ritornello finale · Do sul Fa maggiore' : 'una terza sotto la melodia'}</span>
                </p>
                <ScorePreview
                  title={`Armonia · ${piece.song.title}`}
                  score={harmonyScore}
                  rows={PENTAGRAM_ROWS}
                  treble
                />
              </div>
            )}
            {piece.lessons[0] && (
              <p className="pieces-practice-note">
                La partitura mostra la melodia con gli accordi; l’ascolto fa suonare tutte le voci:
                voce, voce 2, xilofono, corpo e strumentario.
              </p>
            )}
          </div>

          {piece.verses?.length > 0 && (
            <section className="pieces-verses" aria-labelledby="song-verses">
              <h2 id="song-verses">{piece.labels ? 'Strofa e ritornello' : repeatsChorus ? 'Il coro' : 'Le strofe'}</h2>
              <ol>
                {piece.verses.map((verse, index) => (
                  <li key={index}>
                    <strong>{piece.labels?.[index] || (repeatsChorus ? (index === 0 ? 'Coro' : 'Ripresa del coro') : `Strofa ${index + 1}`)}</strong>
                    <p>{verse}</p>
                    {piece.verseSources?.[index] && <small>Fonte: {piece.verseSources[index]}</small>}
                  </li>
                ))}
              </ol>
              {piece.verseNote && <p className="pieces-verses-note">{piece.verseNote}</p>}
            </section>
          )}
        </div>
      )}
    </section>
  );
}
