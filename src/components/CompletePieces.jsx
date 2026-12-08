import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  ListMusic,
  Music2,
  PartyPopper,
  Play,
  Sparkles,
  Square,
  Target,
  Timer,
  Users,
} from 'lucide-react';
import { audioEngine } from '../engine/AudioEngine';
import {
  COMPLETE_PIECE,
  CONCERT_CHECKLIST,
  FAMILIES,
  FAMILY_ORDER,
  FORM_TOTAL_BARS,
  LAYERS,
  LESSONS,
  PHASES,
  buildFullScore,
  buildLessonScore,
  familiesOfLayers,
  layersOfFamily,
  sectionStartBars,
} from '../data/completePieces';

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

function TempoControl({ tempo, onChange, disabled }) {
  return (
    <label className="pieces-tempo">
      <span>Tempo</span>
      <input
        type="range" min="50" max="108" step="2" value={tempo}
        disabled={disabled}
        onChange={event => onChange(Number(event.target.value))}
        aria-label="Tempo di prova in battiti al minuto"
      />
      <output>{tempo} BPM</output>
    </label>
  );
}

export default function CompletePieces() {
  const [tab, setTab] = useState('percorso');
  const [lessonId, setLessonId] = useState(LESSONS[0].id);
  const [tempo, setTempo] = useState(LESSONS[0].bpm);
  const [playing, setPlaying] = useState(null);
  const [position, setPosition] = useState(0);
  const [total, setTotal] = useState(1);
  const [status, setStatus] = useState('ready');
  const failed = useRef(false);
  const owner = useRef(false);

  const lesson = LESSONS.find(item => item.id === lessonId) || LESSONS[0];
  const score = useMemo(() => buildLessonScore(lesson), [lesson]);
  const fullScore = useMemo(() => buildFullScore(), []);
  const sections = useMemo(() => sectionStartBars(), []);
  const scoreFamilies = useMemo(
    () => familiesOfLayers(score.tracks.map(track => track.layerId)),
    [score],
  );

  useEffect(() => () => {
    if (owner.current) audioEngine.stopPlayback();
  }, []);

  useEffect(() => {
    audioEngine.stopPlayback();
    owner.current = false;
    setPlaying(null);
    setPosition(0);
    setStatus('ready');
  }, [lessonId, tab]);

  const selectLesson = id => {
    const next = LESSONS.find(item => item.id === id);
    setLessonId(id);
    if (next) setTempo(next.bpm);
  };

  const start = (source, sourceScore) => {
    if (playing) {
      audioEngine.stopPlayback();
      owner.current = false;
      setPlaying(null);
      setStatus('ready');
      setPosition(0);
      return;
    }
    owner.current = true;
    failed.current = false;
    setPlaying(source);
    setStatus('playing');
    setTotal(sourceScore.totalSteps);
    setPosition(0);
    audioEngine.startScorePlayback({
      ...sourceScore,
      bpm: tempo,
      countIn: true,
    }, ({ step }) => {
      setPosition(Math.max(0, step));
    }, () => {
      owner.current = false;
      setPlaying(null);
      setStatus(failed.current ? 'error' : 'ended');
    }, () => { failed.current = true; });
  };

  const playLesson = () => start('lesson', score);
  const playForm = () => start('form', fullScore);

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

  return (
    <section className="pieces-panel" aria-labelledby="pieces-title">
      <header className="pieces-header">
        <div className="pieces-heading">
          <p className="pieces-eyebrow"><ListMusic size={15} aria-hidden="true" /> Brani completi · percorso di classe</p>
          <h1 id="pieces-title">{COMPLETE_PIECE.title}</h1>
          <p className="pieces-italian">{COMPLETE_PIECE.italianTitle} · {COMPLETE_PIECE.origin}</p>
          <p className="pieces-summary">{COMPLETE_PIECE.summary}</p>
        </div>
        <dl className="pieces-facts">
          <div><dt>Lezioni</dt><dd>{LESSONS.length}</dd></div>
          <div><dt>Battute</dt><dd>{FORM_TOTAL_BARS}</dd></div>
          <div><dt>Durata</dt><dd>{COMPLETE_PIECE.durationLabel}</dd></div>
          <div><dt>Tempo</dt><dd>{COMPLETE_PIECE.bpm}</dd></div>
        </dl>
      </header>

      <nav className="pieces-tabs" aria-label="Contenuti del brano">
        <button type="button" aria-pressed={tab === 'percorso'}
          className={tab === 'percorso' ? 'is-active' : ''}
          onClick={() => setTab('percorso')}>
          <ListMusic size={15} aria-hidden="true" /> Percorso in {LESSONS.length} lezioni
        </button>
        <button type="button" aria-pressed={tab === 'forma'}
          className={tab === 'forma' ? 'is-active' : ''}
          onClick={() => setTab('forma')}>
          <Music2 size={15} aria-hidden="true" /> Forma del brano e organico
        </button>
      </nav>

      {tab === 'percorso' ? (
        <div className="pieces-layout">
          <nav className="pieces-index" aria-label="Lezioni del percorso">
            <p className="pieces-index-title">Il percorso, mattone per mattone</p>
            <ol className="pieces-index-list">
              {PHASES.map(phase => (
                <li key={phase.name} className="pieces-phase">
                  <p className="pieces-phase-head">
                    {phase.name}
                    <span>{phase.lessons.length} lezioni</span>
                  </p>
                  <ol>
                    {phase.lessons.map(item => (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-current={item.id === lesson.id ? 'step' : undefined}
                          className={`pieces-index-item ${item.id === lesson.id ? 'is-current' : ''}`}
                          onClick={() => selectLesson(item.id)}
                        >
                          <span className="pieces-index-number">{item.number}</span>
                          <span className="pieces-index-body">
                            <strong>{item.title}</strong>
                            <small>{item.focus} · {item.minutes}′</small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          </nav>

          <article className="pieces-lesson" aria-labelledby="lesson-title">
            <header className="pieces-lesson-header">
              <p className="pieces-lesson-kicker">
                Lezione {lesson.number} di {LESSONS.length} · {lesson.phase}
              </p>
              <h2 id="lesson-title">{lesson.title}</h2>
              <p className="pieces-lesson-focus">{lesson.focus}</p>
              <div className="pieces-lesson-meta">
                <span><Clock size={14} aria-hidden="true" /> {lesson.minutes} minuti</span>
                <span><Timer size={14} aria-hidden="true" /> {lesson.bpm} BPM</span>
                <span><Music2 size={14} aria-hidden="true" /> {score.totalSteps / 16} battute</span>
              </div>
            </header>

            <div className="pieces-goal">
              <Target size={18} aria-hidden="true" />
              <p><strong>Obiettivo</strong>{lesson.goal}</p>
            </div>

            <section className="pieces-block" aria-labelledby="groups-title">
              <h3 id="groups-title"><Users size={15} aria-hidden="true" /> Chi fa cosa</h3>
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

            <section className="pieces-block" aria-labelledby="steps-title">
              <h3 id="steps-title"><Flag size={15} aria-hidden="true" /> La lezione, passo per passo</h3>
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
                <TempoControl tempo={tempo} onChange={setTempo} disabled={Boolean(playing)} />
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
                max={playing === 'lesson' ? total : score.totalSteps}
              />
            </div>
          </article>
        </div>
      ) : (
        <div className="pieces-form">
          <div className="pieces-form-head">
            <div>
              <h2>La forma del concerto</h2>
              <p>{COMPLETE_PIECE.outcome}</p>
            </div>
            <div className="pieces-form-actions">
              <TempoControl tempo={tempo} onChange={setTempo} disabled={Boolean(playing)} />
              <button type="button" className="pieces-play" onClick={playForm}>
                {playing === 'form'
                  ? <Square size={17} aria-hidden="true" />
                  : <Play size={17} aria-hidden="true" />}
                {playing === 'form' ? 'Ferma' : 'Ascolta la forma completa'}
              </button>
            </div>
          </div>

          <div className="pieces-form-status" role="status">
            <span>{playing === 'form' ? currentSpan?.title || 'In esecuzione' : stateLabel}</span>
            <progress
              aria-label="Avanzamento della forma completa"
              value={playing === 'form' ? position : 0}
              max={fullScore.totalSteps}
            />
            <span className="pieces-form-clock">
              battuta {playing === 'form' ? Math.min(FORM_TOTAL_BARS, bar) : 0} di {FORM_TOTAL_BARS}
            </span>
          </div>

          <section className="pieces-ensemble" aria-labelledby="ensemble-title">
            <h3 id="ensemble-title">L’organico: cinque voci, nessun altro strumento</h3>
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
                <p className="pieces-form-kicker">{section.kicker}</p>
                <p>{section.text}</p>
                <p className="pieces-form-changes">{section.changes}</p>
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
