import { useCallback, useEffect, useRef, useState } from 'react';
import {
  pitchDetector,
  MIC_GAIN_MAX,
  MIC_GAIN_MIN,
  MIC_THRESHOLD_MAX,
  MIC_THRESHOLD_MIN,
} from '../engine/PitchDetector';
import { settingsManager } from '../engine/SettingsManager';

const DEFAULTS = {
  microphoneThreshold: 0.025,
  microphoneGain: 1,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function savedNumber(key, min, max) {
  const value = Number(settingsManager.get(key));
  return Number.isFinite(value) && value > 0 ? clamp(value, min, max) : DEFAULTS[key];
}

/**
 * Shared microphone preparation for singing, percussion and concert guidance.
 *
 * The microphone is only opened by an explicit user action (the enable or
 * calibrate button). Gain and noise threshold are persisted and applied to the
 * detector before any activity starts. No audio is recorded or retained.
 */
export function useMicrophoneCalibration({ mode = 'pitch', onPitch } = {}) {
  const [micActive, setMicActive] = useState(false);
  const [livePitch, setLivePitch] = useState(null);
  const [threshold, setThresholdState] = useState(() =>
    savedNumber('microphoneThreshold', MIC_THRESHOLD_MIN, MIC_THRESHOLD_MAX));
  const [gain, setGainState] = useState(() =>
    savedNumber('microphoneGain', MIC_GAIN_MIN, MIC_GAIN_MAX));
  const [level, setLevel] = useState(0);
  const [lastHit, setLastHit] = useState(null);
  const [calibrating, setCalibrating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const thresholdRef = useRef(threshold);
  thresholdRef.current = threshold;
  const gainRef = useRef(gain);
  gainRef.current = gain;
  const activeRef = useRef(micActive);
  activeRef.current = micActive;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const onPitchRef = useRef(onPitch);
  onPitchRef.current = onPitch;
  const levelRef = useRef({ value: 0, at: 0 });
  const runRef = useRef(0);

  const stop = useCallback(() => {
    runRef.current++;
    pitchDetector.stop();
    levelRef.current = { value: 0, at: 0 };
    setMicActive(false);
    setLivePitch(null);
    setLevel(0);
    setLastHit(null);
    setCalibrating(false);
    setMessage('');
    setError('');
  }, []);

  const start = useCallback(async () => {
    setError('');
    const requestedMode = modeRef.current;
    try {
      const started = await pitchDetector.start((pitch) => {
        setLivePitch(pitch);
        const value = Number.isFinite(pitch?.volume) ? pitch.volume : 0;
        const now = performance.now();
        const last = levelRef.current;
        if (now - last.at > 70 || Math.abs(value - last.value) > 0.003) {
          levelRef.current = { value, at: now };
          setLevel(value);
        }
        onPitchRef.current?.(pitch);
      }, {
        mode: requestedMode,
        threshold: thresholdRef.current,
        gain: gainRef.current,
      });
      if (started) {
        setMicActive(true);
        setLastHit(null);
      }
      return started;
    } catch (err) {
      setMicActive(false);
      setError('Microfono non disponibile. Controlla i permessi e il dispositivo scelto.');
      return false;
    }
  }, []);

  const toggle = useCallback(async () => {
    if (activeRef.current) {
      stop();
      return;
    }
    await start();
  }, [start, stop]);

  const changeThreshold = useCallback((value) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return;
    const next = clamp(numeric, MIC_THRESHOLD_MIN, MIC_THRESHOLD_MAX);
    setThresholdState(next);
    settingsManager.set('microphoneThreshold', next);
    pitchDetector.setThreshold(next);
    setMessage('');
  }, []);

  const changeGain = useCallback((value) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return;
    const next = Math.round(clamp(numeric, MIC_GAIN_MIN, MIC_GAIN_MAX) * 100) / 100;
    setGainState(next);
    settingsManager.set('microphoneGain', next);
    pitchDetector.setGain(next);
    setMessage('');
  }, []);

  const calibrate = useCallback(async () => {
    setError('');
    setMessage('');
    if (!pitchDetector.isListening) {
      const opened = await start();
      if (!opened) return;
    }
    const run = ++runRef.current;
    setCalibrating(true);
    const samples = [];
    const startedAt = performance.now();
    await new Promise((resolve) => {
      const timer = setInterval(() => {
        samples.push(pitchDetector.getLevel()?.rms ?? 0);
        if (performance.now() - startedAt >= 1400) {
          clearInterval(timer);
          resolve();
        }
      }, 60);
    });
    if (run !== runRef.current) return;
    setCalibrating(false);
    const sorted = [...samples].sort((a, b) => a - b);
    const noise = sorted[Math.floor(sorted.length * 0.9)] ?? 0;
    const proposed = clamp(Math.round((noise * 2.4 + 0.004) * 1000) / 1000,
      Math.max(0.012, MIC_THRESHOLD_MIN), MIC_THRESHOLD_MAX);
    changeThreshold(proposed);
    setMessage(`Rumore di fondo ${noise.toFixed(3)} con gain ${gainRef.current.toFixed(2)}× · soglia impostata a ${proposed.toFixed(3)}. ${
      modeRef.current === 'percussion' ? 'Batti un colpo per provarla.' : 'Canta una nota per provarla.'}`);
  }, [changeThreshold, start]);

  useEffect(() => {
    if (!micActive || mode !== 'percussion') return undefined;
    return pitchDetector.subscribeHits((hit) => setLastHit(hit));
  }, [micActive, mode]);

  // Switching between singing and percussion (or leaving the activity) always
  // closes the old detector chain. A new activation applies the current settings.
  useEffect(() => {
    if (activeRef.current) stop();
  }, [mode, stop]);

  useEffect(() => () => {
    runRef.current++;
    pitchDetector.stop();
  }, []);

  return {
    micActive, livePitch, threshold, gain, level, lastHit,
    calibrating, message, error,
    start, stop, toggle, changeThreshold, changeGain, calibrate,
  };
}
