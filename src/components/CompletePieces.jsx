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
  PartyPopper,
  Play,
  Sparkles,
  Square,
  Star,
  Target,
  Timer,
  Users,
} from 'lucide-react';
import { audioEngine } from '../engine/AudioEngine';
import { piecesProgress } from '../engine/PiecesProgress';
import { badgesManager } from '../engine/Badges';
import {
  COMPLETE_PIECE,
  CONCERT_CHECKLIST,
  FAMILIES,
  FAMILY_ORDER,
  LAYERS,
  LESSONS,
  PHASES,
  buildFullScore,
  buildLessonParts,
  buildLessonScore,
  familiesOfLayers,
  layersOfFamily,
  sectionStartBars,
} from '../data/completePieces';
import RhythmTapGame from './RhythmTapGame';
import EnsembleScore from './EnsembleScore';
import { scoreFromBar } from '../engine/Theatre';
import ConcertEditor, { useConcert } from './ConcertEditor';
import { formatClock } from '../engine/audio/audioFormat';
import ArrangementChecklist, { ArrangementControls, groupTask, lessonInstructions, useArrangement } from './ArrangementChecklist';
import { arrange, arrangementLesson } from '../data/arrangements';
import { withMixer } from '../engine/ScoreMixer';
import TempoControl from './TempoControl';
import MusicWorld from './MusicWorld';

const LESSON_TABS = [
  { id: 'piano', label: 'Il piano della lezione', icon: Flag },
  { id: 'partitura', label: 'Partitura e ascolto', icon: Music2 },
  { id: 'esegui', label: 'Esegui la parte', icon: Target },
];

function FamilyChip({ familyId }) {
  const family = FAMILIES[familyId];
  if (!family) return null;
  return (
    <span className={`pieces-chip is-${family.tone}`} title={family.detail}>
      <span aria-hidden="true">{family.icon}</span>
      {family.label}
    </span>
  );
}

function Stars({ stars = 0 }) {
  return (
    <span className="pieces-stars" aria-label={`${stars} ${stars === 1 ? 'stella' : 'stelle'} su 3`}>
      {[1, 2, 3].map(index => (
        <Star key={index} size={13} aria-hidden="true" className={index <= stars ? 'is-on' : 'is-off'} />
      ))}
    </span>
  );
}

export default function CompletePieces({ openConcert, onPhrase }) {
  const [tab, setTab] = useState(openConcert ? 'forma' : 'percorso');
  const [openLessonId, setOpenLessonId] = useState(null);
  const [lessonTab, setLessonTab] = useState('piano');
  const [partId, setPartId] = useState(null);
  const [progressVersion, setProgressVersion] = useState(0);
  const [tempo, setTempo] = useState(COMPLETE_PIECE.bpm);
  const [playing, setPlaying] = useState(null);
  const [position, setPosition] = useState(0);
  const [total, setTotal] = useState(1);
  const [status, setStatus] = useState('ready');
  const failed = useRef(false);
  const owner = useRef(false);

  const lesson = openLessonId ? LESSONS.find(item => item.id === openLessonId) || null : null;
  const fullScore = useMemo(() => buildFullScore(), []);
  const choice = useArrangement(COMPLETE_PIECE.id);
  const { selected, difficulty, voiceDifficulty, variant } = choice;
  const lessonScore = useMemo(() => lesson ? withMixer(arrange(buildLessonScore(lesson), selected.id, difficulty.id, voiceDifficulty.id)) : null,
    [lesson, selected, difficulty, voiceDifficulty]);
  const parts = useMemo(() => lesson ? lessonInstructions(buildLessonParts(lesson, lessonScore), selected, difficulty, voiceDifficulty) : [],
    [lesson, lessonScore, selected, difficulty, voiceDifficulty]);
  const model = useConcert(fullScore, choice);
  const { concert } = model;
  const sections = useMemo(() => {
    const original = sectionStartBars();
    return concert.spans.map((span, index) => ({
      ...original.find(s => s.id === span.id), ...span, id: `${span.id}-${index}`,
      firstBar: span.first / 16, lastBar: span.last / 16, bars: (span.last - span.first) / 16,
    }));
  }, [concert]);
  const plan = useMemo(() => arrangementLesson(lesson, parts), [lesson, parts]);
  const summary = useMemo(
    () => (lesson ? piecesProgress.summarize(lesson.id, parts) : null),
    [lesson, parts, progressVersion],
  );
  const scoreFamilies = useMemo(
    () => (lessonScore ? familiesOfLayers(lessonScore.tracks.map(track => track.layerId)) : []),
    [lessonScore],
  );
  const pathSummaries = useMemo(() => {
    const map = new Map();
    for (const item of LESSONS) {
      const itemParts = buildLessonParts(item);
      map.set(item.id, { ...piecesProgress.summarize(item.id, itemParts), parts: itemParts });
    }
    return map;
  }, [progressVersion]);
  const completedLessons = LESSONS.filter(item => pathSummaries.get(item.id)?.complete).length;
  const activePart = parts.find(part => part.id === partId) || parts[0] || null;
  const practicePart = useMemo(() => activePart && { ...activePart, bpm: tempo }, [activePart, tempo]);

  useEffect(() => () => {
    if (owner.current) audioEngine.stopPlayback();
  }, []);

  const stopPlayback = () => {
    audioEngine.stopPlayback();
    owner.current = false;
    setPlaying(null);
    setPosition(0);
    setStatus('ready');
  };

  const start = (source, sourceScore, bpm = tempo, index=0) => {
    if (playing === source) {
      stopPlayback();
      return;
    }
    audioEngine.stopPlayback();
    owner.current = true;
    failed.current = false;
    setPlaying(source);
    setStatus('playing');
    setTotal(sourceScore.totalSteps);
    const playback=scoreFromBar(sourceScore,index);
    const origin=playback.concertOffset??0;
    setPosition(origin);
    audioEngine.startScorePlayback({
      ...playback,
      bpm,
      countIn: !sourceScore.preview,
    }, ({ step }) => {
      setPosition(origin+Math.max(0, step));
    }, () => {
      owner.current = false;
      setPlaying(null);
      setStatus(failed.current ? 'error' : 'ended');
    }, () => { failed.current = true; });
  };

  const playLesson = () => {
    if (!lessonScore) return;
    start('lesson', lessonScore);
  };
  const playForm = () => start('form', concert, model.data.tempo);

  const enterLesson = id => {
    const next = LESSONS.find(item => item.id === id);
    if (!next) return;
    stopPlayback();
    setOpenLessonId(id);
    setLessonTab('piano');
    setPartId(null);
    setTempo(next.bpm);
    setStatus('ready');
  };

  const backToPath = () => {
    stopPlayback();
    setOpenLessonId(null);
    setLessonTab('piano');
    setPartId(null);
  };

  const goToLesson = direction => {
    const index = LESSONS.findIndex(item => item.id === openLessonId);
    const target = LESSONS[index + direction];
    if (target) enterLesson(target.id);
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
    setProgressVersion(version => version + 1);
  };

  const lessonIndex = lesson ? LESSONS.findIndex(item => item.id === lesson.id) : -1;
  const nextLesson = lessonIndex >= 0 ? LESSONS[lessonIndex + 1] : null;
  const previousLesson = lessonIndex > 0 ? LESSONS[lessonIndex - 1] : null;
  const partIndex = activePart ? parts.findIndex(part => part.id === activePart.id) : -1;
  const nextStep = partIndex >= 0 && partIndex < parts.length - 1
    ? { label: 'Parte successiva', run: () => setPartId(parts[partIndex + 1].id) }
    : nextLesson ? { label: 'Prossima lezione', run: () => enterLesson(nextLesson.id) } : null;

  const bar = Math.floor(position / 16) + 1;
  const currentSpan = playing === 'form'
    ? sections.find(section => position >= section.first && position < section.last)
    : null;
  const stateLabel = {
    ready: 'Pronto all’ascolto',
    playing: 'In esecuzione',
    ended: 'Fine dell’esecuzione',
    error: 'Audio non disponibile: riprova a far partire la base',
  }[status];

  if (lesson) {
    const lessonBars = Math.ceil((lessonScore?.totalSteps || 0) / 16);
    return (
      <section className="pieces-panel" aria-labelledby="lesson-title">
        <div className="pieces-lessonbar">
          <button type="button" className="pieces-back" onClick={backToPath}>
            <ArrowLeft size={15} aria-hidden="true" /> Tutte le lezioni
          </button>
          <div className="pieces-lessonbar-nav">
            <button type="button" onClick={() => goToLesson(-1)} disabled={!previousLesson}>
              <ChevronLeft size={15} aria-hidden="true" /> Precedente
            </button>
            <button type="button" onClick={() => goToLesson(1)} disabled={!nextLesson}>
              Successiva <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <article className="pieces-lesson">
          <header className="pieces-lesson-header">
            <p className="pieces-lesson-kicker">
              Lezione {lesson.number} di {LESSONS.length} · {lesson.phase}
            </p>
            <h2 id="lesson-title"><MusicWorld world={4} stars={summary.stars}/> {lesson.title}</h2>
            <p className="pieces-lesson-focus">{plan.focus}</p>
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

          {lessonTab !== 'esegui' && <ArrangementControls choice={choice} playing={playing} parts={parts} />}
          {lessonTab === 'piano' && (
            <div className="pieces-lesson-body">
              <div className="pieces-goal">
                <Target size={18} aria-hidden="true" />
                <p><strong>Obiettivo</strong>{plan.goal}</p>
              </div>

              <section className="pieces-block" aria-labelledby="groups-title">
                <h3 id="groups-title"><Users size={15} aria-hidden="true" /> Chi fa cosa</h3>
                <div className="pieces-groups">
                  {lesson.groups.map(group => (
                    <div className="pieces-group" key={group.name}>
                      <strong>{group.name}</strong>
                      <small>{group.who}</small>
                      <p>{groupTask(group, parts)}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="pieces-block" aria-labelledby="steps-title">
                <h3 id="steps-title"><Flag size={15} aria-hidden="true" /> La lezione, passo per passo</h3>
                <ol className="pieces-steps">
                  {plan.steps.map((step, index) => (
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
                  <p><strong>La lezione riesce se</strong>{plan.success}</p>
                </div>
                <div className="pieces-tip">
                  <Sparkles size={18} aria-hidden="true" />
                  <p><strong>Consiglio al maestro</strong>{plan.tip}</p>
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
                    <p className="pieces-player-title">
                      {playing === 'lesson' ? 'In ascolto' : 'Ascolta la lezione'}
                    </p>
                    <p className="pieces-player-sub" role="status">
                      {stateLabel}
                      {playing === 'lesson' && <> · battuta {Math.min(Math.ceil(total / 16), bar)} di {Math.ceil(total / 16)}</>}
                    </p>
                  </div>
                  <TempoControl tempo={tempo} baseBpm={lesson.bpm} onChange={setTempo} disabled={Boolean(playing)} />
                  <button type="button" className="pieces-play" onClick={playLesson}>
                    {playing === 'lesson'
                      ? <Square size={17} aria-hidden="true" />
                      : <Play size={17} aria-hidden="true" />}
                    {playing === 'lesson' ? 'Ferma' : 'Ascolta'}
                  </button>
                </div>
                <div className="pieces-player-layers">
                  {scoreFamilies.map(id => <FamilyChip key={id} familyId={id} />)}
                </div>
                <progress
                  aria-label="Avanzamento dell’ascolto"
                  value={playing === 'lesson' ? position : 0}
                  max={playing === 'lesson' ? total : lessonScore.totalSteps}
                />
              </div>

              <EnsembleScore key={`${lesson.id}-${variant}`} parts={parts} score={lessonScore} title={COMPLETE_PIECE.title}
                position={position} tempo={tempo} playing={playing === 'lesson'} onPlay={index=>start('lesson',lessonScore,tempo,index)} />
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
                  onNextLevel={nextStep ? nextStep.run : null}
                  nextLabel={nextStep?.label || 'Avanti'}
                />
              )}

              {summary.complete && (
                <div className="pieces-lesson-done" role="status">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <p><strong>Tutte le parti sono eseguite.</strong> La lezione è completata: passate alla successiva o ripetete la parte più debole.</p>
                  {nextLesson && (
                    <button type="button" className="pieces-play" onClick={() => enterLesson(nextLesson.id)}>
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

  return (
    <section className="pieces-panel" aria-labelledby="pieces-title">
      <header className="pieces-header">
        <div className="pieces-heading">
          <p className="pieces-eyebrow"><ListMusic size={15} aria-hidden="true" /> Brani completi · percorso di classe</p>
          <h1 id="pieces-title"><MusicWorld world={4} stars={completedLessons}/> {COMPLETE_PIECE.title}</h1>
          <button className="pieces-play" onClick={()=>onPhrase('twinkle',model.data.tempo)}>Prova questa frase</button>
          <p className="pieces-italian">{COMPLETE_PIECE.italianTitle} · {COMPLETE_PIECE.origin}</p>
          <p className="pieces-summary">{COMPLETE_PIECE.summary}</p>
        </div>
        <dl className="pieces-facts">
          <div><dt>Lezioni</dt><dd>{LESSONS.length}</dd></div>
          <div><dt>Battute</dt><dd>{concert.totalSteps / 16}</dd></div>
          <div><dt>Durata</dt><dd>{formatClock(concert.totalSteps * 15 / model.data.tempo, false)}</dd></div>
          <div><dt>Tempo</dt><dd>{COMPLETE_PIECE.bpm}</dd></div>
        </dl>
      </header>

      <nav className="pieces-tabs" aria-label="Contenuti del brano">
        <button type="button" aria-pressed={tab === 'percorso'}
          className={tab === 'percorso' ? 'is-active' : ''}
          onClick={() => { stopPlayback(); setTab('percorso'); }}>
          <ListMusic size={15} aria-hidden="true" /> Percorso in {LESSONS.length} lezioni
        </button>
        <button type="button" aria-pressed={tab === 'forma'}
          className={tab === 'forma' ? 'is-active' : ''}
          onClick={() => setTab('forma')}>
          <Music2 size={15} aria-hidden="true" /> Concerto · Partitura, testo e arrangiamenti
        </button>
      </nav>

      <ArrangementControls choice={choice} playing={playing} />
      {tab === 'percorso' ? (
        <div className="pieces-path">
          <div className="pieces-progress">
            <p>
              <strong>{completedLessons} di {LESSONS.length} lezioni completate</strong>
              <span>Si entra in una lezione, si eseguono le parti e le stelle restano salvate sul dispositivo.</span>
            </p>
            <progress value={completedLessons} max={LESSONS.length} aria-label="Lezioni completate" />
          </div>

          {PHASES.map(phase => (
            <section className="pieces-phase-block" key={phase.name} aria-labelledby={`phase-${phase.name}`}>
              <div className="pieces-phase-head">
                <p id={`phase-${phase.name}`}>{phase.name}</p>
                <span>{phase.lessons.length} lezioni</span>
              </div>
              <ul className="pieces-path-grid">
                {phase.lessons.map(item => {
                  const itemSummary = pathSummaries.get(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`pieces-path-card${itemSummary?.complete ? ' is-complete' : ''}`}
                        onClick={() => enterLesson(item.id)}
                        aria-label={`Entra nella lezione ${item.number}: ${item.title}`}
                      >
                        <span className="pieces-path-top">
                          <span className="pieces-path-number">{item.number}</span>
                          <span className="pieces-path-state">
                            {itemSummary?.complete
                              ? <><CheckCircle2 size={13} aria-hidden="true" /> Completata</>
                              : `${itemSummary?.done || 0}/${itemSummary?.total || 0} parti`}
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
          ))}
        </div>
      ) : (
        <div className="pieces-form">
          <ConcertEditor model={model} score={fullScore} playing={playing} choice={choice} />
          <div className="pieces-form-head">
            <div>
              <h2>La forma del concerto · {choice.selected.name}</h2>
              <p>{sections.map(s => `${s.firstBar + 1}. ${s.title}`).join(' → ')}</p>
            </div>
            <div className="pieces-form-actions">
              <TempoControl tempo={model.data.tempo} baseBpm={COMPLETE_PIECE.bpm} onChange={tempo => choice.save({ tempo })} disabled={Boolean(playing)} />
              <button type="button" className="pieces-play" onClick={playForm}>
                {playing === 'form'
                  ? <Square size={17} aria-hidden="true" />
                  : <Play size={17} aria-hidden="true" />}
                {playing === 'form' ? 'Ferma' : 'Ascolta la forma completa'}
              </button>
            </div>
          </div>

          <div className="pieces-form-status" role="status">
            <span>{playing === 'form' ? currentSpan?.title : playing ? 'Anteprima · tutti' : stateLabel}</span>
            <progress
              aria-label="Avanzamento dell’ascolto"
              value={playing ? position : 0}
              max={playing ? total : concert.totalSteps}
            />
            <span className="pieces-form-clock">
              battuta {playing ? Math.min(total / 16, bar) : 0} di {playing ? total / 16 : concert.totalSteps / 16}
            </span>
          </div>

          <EnsembleScore key={`${variant}-${model.key}`} score={concert} tempo={model.data.tempo} title={COMPLETE_PIECE.title} position={position}
            playing={playing === 'form'} onPlay={index=>start('form',concert,model.data.tempo,index)} />
          <ArrangementChecklist choice={choice} score={fullScore} playing={playing}
            onPreview={score => start(score.preview, score, model.data.tempo)} onStop={stopPlayback} />
          <section className="pieces-ensemble" aria-labelledby="ensemble-title">
            <h3 id="ensemble-title">Organico e forma dell’arrangiamento originale</h3>
            <ul>
              {FAMILY_ORDER.map(id => (
                <li key={id} className={`pieces-ensemble-card is-${FAMILIES[id].tone}`}>
                  <span aria-hidden="true">{FAMILIES[id].icon}</span>
                  <strong>{FAMILIES[id].label}</strong>
                  <small>{FAMILIES[id].detail}</small>
                </li>
              ))}
            </ul>
          </section>

          <ol className="pieces-form-map">
            {sections.map(section => (
              <li key={section.id} className="pieces-form-card">
                <p className="pieces-form-bars">
                  {section.bars} battute · {section.firstBar + 1}–{section.lastBar}
                </p>
                <h3>{section.title}</h3>
                {!choice.form && selected.id === 'original' && difficulty.id === 'base' && <>
                  <p className="pieces-form-kicker">{section.kicker}</p>
                  <p>{section.text}</p>
                  <p className="pieces-form-changes">{section.changes}</p>
                </>}
                <div className="pieces-player-layers">
                  {familiesOfLayers(section.layers).map(id => <FamilyChip key={id} familyId={id} />)}
                </div>
              </li>
            ))}
          </ol>

          <section className="pieces-matrix-wrap" aria-labelledby="matrix-title">
            <h3 id="matrix-title">L’architettura in un colpo d’occhio</h3>
            <p>Ogni famiglia è una voce dell’organico, ogni colonna una sezione. Il segno indica quando la parte suona o canta.</p>
            <div className="pieces-matrix-scroll">
              <table className="pieces-matrix">
                <thead>
                  <tr>
                    <th scope="col">Parte</th>
                    {sections.map(section => <th scope="col" key={section.id}>{section.title.split(' · ')[0]}</th>)}
                  </tr>
                </thead>
                {FAMILY_ORDER.map(familyId => (
                  <tbody key={familyId}>
                    <tr className="pieces-matrix-family">
                      <th scope="rowgroup" colSpan={sections.length + 1}>
                        <span>{FAMILIES[familyId].icon} {FAMILIES[familyId].label}</span>
                        <small>{FAMILIES[familyId].detail}</small>
                      </th>
                    </tr>
                    {layersOfFamily(familyId).map(layerId => (
                      <tr key={layerId}>
                        <th scope="row">{LAYERS[layerId].label}</th>
                        {sections.map(section => {
                          const active = section.layers.includes(layerId);
                          return (
                            <td key={section.id} className={active ? 'is-on' : 'is-off'}
                              aria-label={active ? 'parte attiva' : 'parte a riposo'}>
                              {active ? '●' : '·'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          </section>

          <section className="pieces-checklist" aria-labelledby="checklist-title">
            <h3 id="checklist-title"><PartyPopper size={16} aria-hidden="true" /> Checklist del concerto di Natale</h3>
            <ul>
              {CONCERT_CHECKLIST.map(item => <li key={item}>{item}</li>)}
            </ul>
          </section>
        </div>
      )}
    </section>
  );
}
