import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SlidersHorizontal } from 'lucide-react';
import { audioEngine } from '../engine/AudioEngine';
import { settingsManager } from '../engine/SettingsManager';
import { audioErrorMessage } from '../engine/AudioDevices';
import { audioProjectStore } from '../engine/audio/AudioProjectStore';
import { channelNames } from '../engine/audio/PerformanceMixer';
import { formatClock } from '../engine/audio/audioFormat';

function Fader({ name, value, max = 1, change }) {
  return <label className="mix-fader">
    <span>{name}</span>
    <input type="range" min="0" max={max} step=".01" value={value} aria-label={`Volume ${name}`}
      onChange={event => change(Number(event.target.value))} />
    <output>{Math.round(value * 100)}%</output>
  </label>;
}

export default function FloatingMixer({ onBusy, openStudio, tracks, changeTrack }) {
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState(document.fullscreenElement);
  const [settings, setSettings] = useState(() => settingsManager.getAll());
  const [position, setPosition] = useState(null);
  const [mic, setMic] = useState(false);
  const [phase, setPhase] = useState('idle');
  const [message, setMessage] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const drag = useRef(null);
  const pending = useRef(null);
  const recording = phase === 'recording';
  const levels = settings.instrumentLevels ?? {};

  useEffect(() => settingsManager.subscribe(setSettings), []);
  useEffect(() => {
    if (phase === 'idle' || phase === 'saved') return;
    const warn = event => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [phase]);
  useEffect(() => {
    const update = () => { setHost(document.fullscreenElement); setPosition(null); };
    document.addEventListener('fullscreenchange', update);
    window.addEventListener('resize', update);
    return () => {
      document.removeEventListener('fullscreenchange', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      const mixer = audioEngine.performanceMixer;
      setElapsed((mixer.take?.frames ?? 0) / mixer.ctx.sampleRate);
    }, 300);
    return () => clearInterval(timer);
  }, [recording]);

  async function finish(limit = false) {
    const mixer = audioEngine.performanceMixer;
    pending.current ??= mixer.stop();
    if (!pending.current) return;
    setPhase('saving');
    setOpen(true);
    setPosition(null);
    setMessage('Inserimento nello Studio audio…');
    try {
      const count = await audioProjectStore.savePerformance(pending.current, mixer.ctx);
      pending.current = null;
      setMessage(count ? `${limit ? 'Limite raggiunto. ' : ''}Tracce aggiunte in coda: ${count}.` : 'Nessun suono registrato.');
      setPhase(count ? 'saved' : 'idle');
      onBusy(false);
    } catch (error) {
      setMessage(`Salvataggio non riuscito: ${error.message}`);
      setPhase('retry');
    }
  }

  async function start() {
    setMessage('Preparazione…');
    setPhase('starting');
    onBusy(true);
    try {
      await audioEngine.prepare();
      await audioEngine.performanceMixer.start(mic, () => finish(true));
      setElapsed(0);
      setPhase('recording');
      setMessage('Registrazione attiva. Puoi ridurre il mixer e suonare.');
    } catch (error) {
      setMessage(audioErrorMessage(error));
      setPhase('idle');
      onBusy(false);
    }
  }

  const panel = <aside className={`floating-mixer${open ? ' expanded' : ''}`} aria-label="Mixer flottante"
    style={position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}>
    <div className="mix-head">
      <button type="button" aria-expanded={open} onClick={() => { setPosition(null); setOpen(!open); }}>
        <SlidersHorizontal size={17} aria-hidden="true" /> {open ? 'Riduci mixer' : 'Mixer'}
      </button>
      {recording && <button className="mix-stop" type="button" onClick={() => finish()} aria-label="Ferma e salva registrazione">
        ■ REC {formatClock(elapsed, false)}
      </button>}
      <span className="mix-grip" title="Trascina il mixer"
        onPointerDown={event => {
          const box = event.currentTarget.closest('aside').getBoundingClientRect();
          drag.current = { dx: event.clientX - box.left, dy: event.clientY - box.top };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onLostPointerCapture={() => { drag.current = null; }}
        onPointerMove={event => {
          if (!drag.current) return;
          const box = event.currentTarget.closest('aside');
          setPosition({ x: Math.max(0, Math.min(innerWidth - box.offsetWidth, event.clientX - drag.current.dx)),
            y: Math.max(0, Math.min(innerHeight - box.offsetHeight, event.clientY - drag.current.dy)) });
        }}>⠿</span>
    </div>
    {open && <div className="mix-body">
      {tracks ? tracks.map(track => <Fader key={track.id} name={track.name} value={track.gain} max={1.5}
        change={gain => changeTrack(track, { gain })} />) : <>
        <div className="mix-rec">
          <label><input type="checkbox" checked={mic} disabled={!['idle', 'saved'].includes(phase)}
            onChange={event => setMic(event.target.checked)} /> Includi microfono</label>
          {!recording && <button type="button" disabled={['starting', 'saving'].includes(phase)}
            onClick={() => phase === 'retry' ? finish() : start()}>
            {phase === 'retry' ? 'Riprova a salvare' : '● Registra performance'}
          </button>}
          {phase === 'retry' && <button type="button" onClick={() => {
            if (!window.confirm('Eliminare la registrazione non salvata?')) return;
            pending.current = null;
            setMessage('');
            setPhase('idle');
            onBusy(false);
          }}>Scarta</button>}
          <small role="status">{message || 'Una traccia per strumento · fino a 10 min o 128 MiB.'}</small>
          {phase === 'saved' && <button type="button" onClick={async () => {
            if (document.fullscreenElement) await document.exitFullscreen();
            openStudio();
          }}>Apri Studio audio</button>}
        </div>
        <Fader name="Generale" value={settings.masterVolume} change={value => settingsManager.set('masterVolume', value)} />
        {Object.entries(channelNames).map(([id, name]) =>
          <Fader key={id} name={name} value={levels[id] ?? 1}
            change={value => settingsManager.set('instrumentLevels', { ...levels, [id]: value })} />)}
        <button type="button" onClick={() => settingsManager.set('instrumentLevels', {})}>Ripristina strumenti</button>
      </>}
    </div>}
  </aside>;
  return host && !tracks ? createPortal(panel, host) : panel;
}
