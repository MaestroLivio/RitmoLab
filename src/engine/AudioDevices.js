/**
 * AudioDevices.js - audio and MIDI device discovery for RitmoLab.
 *
 * Browsers only expose device labels after a microphone or speaker-selection
 * permission. The helpers below keep the raw MediaStream constraints in one
 * place so the microphone exercises, the quick recorder and the audio studio
 * all listen to the device chosen in Settings.
 */
import { settingsManager } from './SettingsManager.js';

export const AUDIO_LATENCY_MODES = {
  interactive: {
    label: 'Bassa latenza',
    description: 'Ideale per suonare e registrare con il microfono. Può richiedere più CPU.',
  },
  balanced: {
    label: 'Bilanciata',
    description: 'Compromesso tra latenza e stabilità.',
  },
  playback: {
    label: 'Riproduzione',
    description: 'Massima stabilità, latenza più alta. Consigliata per ascoltare brani lunghi.',
  },
};

export const AUDIO_OUTPUT_KEY = 'ritmolab_audio_output_v1';

export function audioInputConstraints({ deviceId, processing = true } = {}) {
  const selected = deviceId || settingsManager.get('audioInputDeviceId');
  const base = processing
    ? { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    : { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
  return {
    ...base,
    channelCount: { ideal: 2 },
    ...(selected ? { deviceId: { exact: selected } } : {}),
  };
}

export async function requestMicrophone({ deviceId, processing = true } = {}) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Questo ambiente non permette l’accesso al microfono.');
  }
  return navigator.mediaDevices.getUserMedia({ audio: audioInputConstraints({ deviceId, processing }) });
}

function fallbackLabel(device, index, kind) {
  if (device.label) return device.label;
  return kind === 'input' ? `Microfono ${index + 1}` : `Uscita audio ${index + 1}`;
}

/**
 * Lists audio devices. Labels stay generic until the user grants microphone
 * or speaker-selection permission, which is the browser's privacy rule.
 */
export async function listAudioDevices() {
  if (!navigator.mediaDevices?.enumerateDevices) {
    return { inputs: [], outputs: [], labelsAvailable: false, supported: false };
  }
  const devices = await navigator.mediaDevices.enumerateDevices();
  const inputs = [];
  const outputs = [];
  for (const device of devices) {
    if (device.kind === 'audioinput') {
      inputs.push({
        id: device.deviceId,
        label: fallbackLabel(device, inputs.length, 'input'),
        originalLabel: device.label,
      });
    } else if (device.kind === 'audiooutput') {
      outputs.push({
        id: device.deviceId,
        label: fallbackLabel(device, outputs.length, 'output'),
        originalLabel: device.label,
      });
    }
  }
  return {
    inputs,
    outputs,
    labelsAvailable: [...inputs, ...outputs].some(device => Boolean(device.originalLabel)),
    supported: true,
  };
}

export function canSelectAudioOutput() {
  if (typeof AudioContext === 'undefined') return false;
  return typeof AudioContext.prototype.setSinkId === 'function';
}

export function canPromptForAudioOutput() {
  return typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.selectAudioOutput === 'function';
}

/**
 * Routes a Web Audio context to a physical output. Returns a structured result
 * instead of throwing: Safari and some embedded webviews do not implement it.
 */
export async function applySinkId(context, deviceId) {
  if (!context) return { supported: false, applied: false };
  if (typeof context.setSinkId !== 'function') return { supported: false, applied: false };
  try {
    await context.setSinkId(deviceId || '');
    return { supported: true, applied: true };
  } catch (error) {
    return { supported: true, applied: false, error };
  }
}

/**
 * Asks the browser to show its speaker picker. This is the only way Chrome
 * reveals output labels and grants the speaker-selection permission.
 */
export async function promptForAudioOutput() {
  if (!canPromptForAudioOutput()) {
    return { supported: false, device: null, error: null };
  }
  try {
    const device = await navigator.mediaDevices.selectAudioOutput();
    return { supported: true, device, error: null };
  } catch (error) {
    // A cancelled picker is not an application error.
    if (error?.name === 'NotAllowedError' || error?.name === 'AbortError') {
      return { supported: true, device: null, error: null, cancelled: true };
    }
    return { supported: true, device: null, error };
  }
}

export function audioErrorMessage(error) {
  const name = error?.name || '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Permesso negato. Consenti l’accesso al microfono o alle uscite audio nelle impostazioni del sistema.';
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'Il dispositivo scelto non è più disponibile. Scegli un’altra periferica.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Il dispositivo è occupato da un’altra applicazione. Chiudi l’altra app e riprova.';
  }
  return error?.message || 'Dispositivo audio non disponibile.';
}

/**
 * Reports the native audio backends a packaged build could use. The web build
 * always runs on Chromium's Web Audio backend (Core Audio / WASAPI).
 */
export function nativeAudioInfo() {
  const api = globalThis.ritmoLabAPI;
  const platform = api?.platform
    || (typeof navigator !== 'undefined' && /Windows/i.test(navigator.userAgent) ? 'win32'
      : typeof navigator !== 'undefined' && /Mac/i.test(navigator.userAgent) ? 'darwin'
        : typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent) ? 'android'
          : 'web');
  const backends = api?.audio?.backends
    || (platform === 'win32' ? ['wasapi'] : platform === 'darwin' ? ['coreaudio'] : ['webaudio']);
  return {
    platform,
    packaged: Boolean(api?.packaged),
    backends,
    asio: Boolean(api?.audio?.asio),
    pluginHost: Boolean(api?.audio?.pluginHost),
  };
}
