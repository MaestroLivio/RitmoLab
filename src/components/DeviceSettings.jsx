import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, Headphones, Mic, RefreshCw, Speaker, Usb,
} from 'lucide-react';
import {
  AUDIO_LATENCY_MODES, applySinkId, audioErrorMessage, canPromptForAudioOutput,
  canSelectAudioOutput, listAudioDevices, nativeAudioInfo, promptForAudioOutput,
  requestMicrophone,
} from '../engine/AudioDevices';
import { audioEngine } from '../engine/AudioEngine';
import { midiManager } from '../engine/MidiManager';
import { settingsManager } from '../engine/SettingsManager';

function SelectRow({ icon, label, hint, value, onChange, children, disabled = false }) {
  return (
    <label className="device-setting-row">
      <span className="device-setting-label">
        {icon}
        <span>
          <strong>{label}</strong>
          {hint && <small>{hint}</small>}
        </span>
      </span>
      <select value={value || ''} onChange={event => onChange(event.target.value)} disabled={disabled}>
        {children}
      </select>
    </label>
  );
}

export default function DeviceSettings({ compact = false }) {
  const native = nativeAudioInfo();
  const [devices, setDevices] = useState({ inputs: [], outputs: [], labelsAvailable: false, supported: true });
  const [ports, setPorts] = useState({
    inputs: midiManager.getConnectedDevices(),
    outputs: midiManager.getOutputDevices(),
  });
  const [settings, setSettings] = useState(settingsManager.getAll());
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(null);

  const refreshAudio = useCallback(async () => {
    try {
      setDevices(await listAudioDevices());
    } catch (error) {
      setMessage({ tone: 'error', text: audioErrorMessage(error) });
    }
  }, []);

  useEffect(() => {
    refreshAudio();
    const unsubscribeSettings = settingsManager.subscribe(next => setSettings(next));
    const unsubscribePorts = midiManager.onPortsChange(setPorts);
    const onDeviceChange = () => refreshAudio();
    navigator.mediaDevices?.addEventListener?.('devicechange', onDeviceChange);
    return () => {
      unsubscribeSettings();
      unsubscribePorts();
      navigator.mediaDevices?.removeEventListener?.('devicechange', onDeviceChange);
    };
  }, [refreshAudio]);

  const update = (key, value) => {
    settingsManager.set(key, value);
    setSettings(settingsManager.getAll());
  };

  const grantMicrophone = async () => {
    setBusy('mic');
    setMessage(null);
    let stream;
    try {
      stream = await requestMicrophone();
      const label = stream.getAudioTracks()[0]?.label;
      stream.getTracks().forEach(track => track.stop());
      await refreshAudio();
      setMessage({ tone: 'ok', text: label ? `Microfono pronto: ${label}` : 'Microfono pronto.' });
    } catch (error) {
      setMessage({ tone: 'error', text: audioErrorMessage(error) });
    } finally {
      stream?.getTracks().forEach(track => track.stop());
      setBusy('');
    }
  };

  const chooseOutput = async () => {
    setBusy('output');
    setMessage(null);
    const result = await promptForAudioOutput();
    if (!result.supported) {
      setMessage({
        tone: 'info',
        text: 'Questo browser non offre il selettore delle uscite. Puoi cambiare uscita dalle impostazioni del sistema operativo.',
      });
    } else if (result.device?.deviceId) {
      update('audioOutputDeviceId', result.device.deviceId);
      const applied = await audioEngine.applyOutputDevice(result.device.deviceId);
      await refreshAudio();
      setMessage(applied.applied
        ? { tone: 'ok', text: `Uscita impostata: ${result.device.label || 'dispositivo scelto'}.` }
        : { tone: 'error', text: 'Il browser ha identificato l’uscita ma non ha potuto applicarla. Riprova dopo aver avviato un suono.' });
    } else if (result.error) {
      setMessage({ tone: 'error', text: audioErrorMessage(result.error) });
    }
    setBusy('');
  };

  const changeOutput = async (deviceId) => {
    update('audioOutputDeviceId', deviceId || null);
    setMessage(null);
    const result = await audioEngine.applyOutputDevice(deviceId);
    if (result.supported && !result.applied) {
      setMessage({ tone: 'error', text: 'Uscita non applicata. Concedi il permesso “selezione altoparlante” e riprova.' });
    } else if (!result.supported) {
      setMessage({ tone: 'info', text: 'La scelta dell’uscita è disponibile solo nei browser Chromium (Chrome, Edge, Electron).' });
    }
  };

  const testAudio = async () => {
    setMessage(null);
    const result = await audioEngine.applyOutputDevice(settings.audioOutputDeviceId);
    if (result.supported && !result.applied) {
      setMessage({ tone: 'error', text: 'Non riesco a raggiungere l’uscita scelta. Verifica che sia ancora collegata.' });
      return;
    }
    try {
      await audioEngine.prepare();
      audioEngine.playNote('DO', 0.45);
      audioEngine.playNote('SOL', 0.45, audioEngine.ctx.currentTime + 0.2);
      setMessage({ tone: 'ok', text: 'Ho inviato due note all’uscita scelta.' });
    } catch (error) {
      setMessage({ tone: 'error', text: audioErrorMessage(error) });
    }
  };

  const testMidi = () => {
    midiManager.setOutputDevice(settings.midiOutputId || null);
    if (midiManager.testOutput(60)) {
      setMessage({ tone: 'ok', text: 'Nota Do inviata all’uscita MIDI scelta.' });
    } else {
      setMessage({ tone: 'error', text: 'Nessuna uscita MIDI disponibile. Collega un modulo sonoro o una tastiera con uscita MIDI.' });
    }
  };

  const selectedInputMissing = settings.audioInputDeviceId
    && !devices.inputs.some(device => device.id === settings.audioInputDeviceId);
  const selectedOutputMissing = settings.audioOutputDeviceId
    && !devices.outputs.some(device => device.id === settings.audioOutputDeviceId);
  const selectedMidiInputMissing = settings.midiInputId
    && !ports.inputs.some(device => device.id === settings.midiInputId);
  const selectedMidiOutputMissing = settings.midiOutputId
    && !ports.outputs.some(device => device.id === settings.midiOutputId);

  return (
    <section className={`device-settings ${compact ? 'is-compact' : ''}`} aria-labelledby="device-settings-title">
      <header>
        <div>
          <h4 id="device-settings-title" className="flex items-center gap-2">
            <Usb className="w-4 h-4" aria-hidden="true" />
            Dispositivi audio e MIDI
          </h4>
          <p>
            Scegli microfono, altoparlanti e porte MIDI. Le scelte valgono per esercizi,
            registrazione e studio audio.
          </p>
        </div>
        <button type="button" className="editor-icon" onClick={refreshAudio}>
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Aggiorna
        </button>
      </header>

      <fieldset>
        <legend>Ingresso e uscita audio</legend>
        <SelectRow
          icon={<Mic className="w-4 h-4 text-rose-600" aria-hidden="true" />}
          label="Microfono / ingresso"
          hint="Usato per canto, percussione e registrazioni"
          value={settings.audioInputDeviceId}
          onChange={value => update('audioInputDeviceId', value || null)}
          disabled={!devices.supported}
        >
          <option value="">Predefinito del sistema</option>
          {devices.inputs.map(device => <option key={device.id} value={device.id}>{device.label}</option>)}
          {selectedInputMissing && <option value={settings.audioInputDeviceId}>Microfono scelto (non collegato)</option>}
        </SelectRow>
        <div className="device-setting-actions">
          <button type="button" className="editor-icon" onClick={grantMicrophone} disabled={busy === 'mic'}>
            <Mic className="w-4 h-4" aria-hidden="true" />
            {busy === 'mic' ? 'Chiedo il permesso…' : 'Consenti microfono'}
          </button>
          {!devices.labelsAvailable && <small>I nomi compaiono dopo il primo permesso.</small>}
        </div>

        <SelectRow
          icon={<Speaker className="w-4 h-4 text-sky-600" aria-hidden="true" />}
          label="Uscita audio"
          hint={canSelectAudioOutput() ? 'Casse, cuffie o scheda audio' : 'Non selezionabile in questo browser'}
          value={settings.audioOutputDeviceId}
          onChange={changeOutput}
          disabled={!canSelectAudioOutput()}
        >
          <option value="">Predefinito del sistema</option>
          {devices.outputs.map(device => <option key={device.id} value={device.id}>{device.label}</option>)}
          {selectedOutputMissing && <option value={settings.audioOutputDeviceId}>Uscita scelta (non collegata)</option>}
        </SelectRow>
        <div className="device-setting-actions">
          {canPromptForAudioOutput() && (
            <button type="button" className="editor-icon" onClick={chooseOutput} disabled={busy === 'output'}>
              <Headphones className="w-4 h-4" aria-hidden="true" />
              {busy === 'output' ? 'Apro il selettore…' : 'Scegli uscita dal sistema'}
            </button>
          )}
          <button type="button" className="editor-icon" onClick={testAudio}>Prova audio</button>
          {!canSelectAudioOutput() && (
            <small>Su Safari/iPad l’uscita si sceglie dalle impostazioni del sistema.</small>
          )}
        </div>

        <SelectRow
          icon={<span aria-hidden="true">⏱️</span>}
          label="Latenza dello studio"
          hint="Si applica quando apri lo Studio audio"
          value={settings.audioLatencyMode}
          onChange={value => update('audioLatencyMode', value)}
        >
          {Object.entries(AUDIO_LATENCY_MODES).map(([id, mode]) => (
            <option key={id} value={id}>{mode.label}</option>
          ))}
        </SelectRow>
        <p className="device-setting-note">{AUDIO_LATENCY_MODES[settings.audioLatencyMode]?.description}</p>

        <label className="device-setting-row">
          <span className="device-setting-label">
            <Headphones className="w-4 h-4 text-amber-700" aria-hidden="true" />
            <span>
              <strong>Monitoraggio in registrazione</strong>
              <small>Fai attenzione al ritorno acustico: usa le cuffie</small>
            </span>
          </span>
          <input type="checkbox" checked={Boolean(settings.audioMonitoring)}
            onChange={event => update('audioMonitoring', event.target.checked)} />
        </label>

        <label className="device-setting-row">
          <span className="device-setting-label">
            <span aria-hidden="true">🎯</span>
            <span>
              <strong>Compensazione latenza</strong>
              <small>Anticipo del registrato rispetto al clic, in millisecondi</small>
            </span>
          </span>
          <input type="number" min="0" max="250" step="1"
            value={settings.audioLatencyCompMs ?? 35}
            onChange={event => update('audioLatencyCompMs', Math.max(0, Math.min(250, Number(event.target.value) || 0)))}
            aria-label="Compensazione latenza in millisecondi" />
        </label>
      </fieldset>

      <fieldset>
        <legend>MIDI</legend>
        <SelectRow
          icon={<span aria-hidden="true">🎹</span>}
          label="Ingresso MIDI"
          hint={ports.inputs.length ? 'Tastiera o controller' : 'Nessun ingresso rilevato'}
          value={settings.midiInputId}
          onChange={value => {
            update('midiInputId', value || null);
            midiManager.setInputDevice(value || null);
          }}
        >
          <option value="">Tutti gli ingressi</option>
          {ports.inputs.map(device => <option key={device.id} value={device.id}>{device.name}</option>)}
          {selectedMidiInputMissing && <option value={settings.midiInputId}>Ingresso scelto (non collegato)</option>}
        </SelectRow>

        <SelectRow
          icon={<span aria-hidden="true">🔊</span>}
          label="Uscita MIDI"
          hint={ports.outputs.length ? 'Modulo sonoro, synth o tastiera' : 'Nessuna uscita rilevata'}
          value={settings.midiOutputId}
          onChange={value => {
            update('midiOutputId', value || null);
            midiManager.setOutputDevice(value || null);
          }}
        >
          <option value="">Nessuna uscita</option>
          {ports.outputs.map(device => <option key={device.id} value={device.id}>{device.name}</option>)}
          {selectedMidiOutputMissing && <option value={settings.midiOutputId}>Uscita scelta (non collegata)</option>}
        </SelectRow>
        <div className="device-setting-actions">
          <button type="button" className="editor-icon" onClick={testMidi}>Prova nota MIDI</button>
          <button type="button" className="editor-icon" onClick={() => midiManager.initMidi()}>Cerca porte MIDI</button>
          {!midiManager.isSupported && <small>Questo browser non espone le porte MIDI.</small>}
        </div>
      </fieldset>

      <div className="device-backend-note">
        <strong>Backend audio:</strong> {native.backends.join(', ')}
        {native.packaged ? ' · app installata' : ' · versione web'}.
        {' '}
        <span>
          ASIO {native.asio ? 'disponibile' : 'non disponibile in questa build'}: Chromium usa WASAPI su Windows.
          {' '}VST3/AU {native.pluginHost ? 'disponibili' : 'richiedono un host nativo'}; lo Studio audio offre
          effetti integrati ed esportazione degli stem per lavorare in un DAW.
        </span>
      </div>

      <p className="device-setting-status" role="status" aria-live="polite">
        {message?.tone === 'ok' && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
        {message?.tone === 'error' && <AlertTriangle className="w-4 h-4" aria-hidden="true" />}
        {message?.text}
      </p>
    </section>
  );
}
