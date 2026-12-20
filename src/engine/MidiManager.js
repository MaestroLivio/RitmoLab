/**
 * MidiManager.js - Web MIDI API Integration for External MIDI Keyboards
 * Connects physical electronic pianos / USB MIDI keyboards to RitmoLab and
 * sends notes to hardware sound modules or synths.
 */
import { settingsManager } from './SettingsManager.js';

// MIDI Note number to Solfege & Scientific Pitch
export const MIDI_NOTE_MAP = {
  // Octave 3
  48: { pitch: 'C3', solfege: 'DO', label: 'Do³' },
  50: { pitch: 'D3', solfege: 'RE', label: 'Re³' },
  52: { pitch: 'E3', solfege: 'MI', label: 'Mi³' },
  53: { pitch: 'F3', solfege: 'FA', label: 'Fa³' },
  55: { pitch: 'G3', solfege: 'SOL', label: 'Sol³' },
  57: { pitch: 'A3', solfege: 'LA', label: 'La³' },
  59: { pitch: 'B3', solfege: 'SI', label: 'Si³' },

  // Octave 4 (Middle C)
  60: { pitch: 'C4', solfege: 'DO', label: 'Do' },
  61: { pitch: 'C#4', solfege: 'DO', label: 'Do♯', accidental: 1 },
  62: { pitch: 'D4', solfege: 'RE', label: 'Re' },
  63: { pitch: 'D#4', solfege: 'RE', label: 'Re♯', accidental: 1 },
  64: { pitch: 'E4', solfege: 'MI', label: 'Mi' },
  65: { pitch: 'F4', solfege: 'FA', label: 'Fa' },
  66: { pitch: 'F#4', solfege: 'FA', label: 'Fa♯', accidental: 1 },
  67: { pitch: 'G4', solfege: 'SOL', label: 'Sol' },
  68: { pitch: 'G#4', solfege: 'SOL', label: 'Sol♯', accidental: 1 },
  69: { pitch: 'A4', solfege: 'LA', label: 'La' },
  70: { pitch: 'A#4', solfege: 'SI', label: 'Si♭', accidental: -1 },
  71: { pitch: 'B4', solfege: 'SI', label: 'Si' },

  // Octave 5
  72: { pitch: 'C5', solfege: 'DO_HIGH', label: 'Do²' },
  74: { pitch: 'D5', solfege: 'RE', label: 'Re²' },
  76: { pitch: 'E5', solfege: 'MI', label: 'Mi²' },
  77: { pitch: 'F5', solfege: 'FA', label: 'Fa²' },
  79: { pitch: 'G5', solfege: 'SOL', label: 'Sol²' },
};

export class MidiManager {
  constructor() {
    this.midiAccess = null;
    this.connectedDevices = [];
    this.connectedOutputs = [];
    this.noteListeners = new Set();
    this.eventListeners = new Set();
    this.held = new Map();
    this.statusListeners = new Set();
    this.portListeners = new Set();
    this.selectedInputId = settingsManager.get('midiInputId') || null;
    this.selectedOutputId = settingsManager.get('midiOutputId') || null;
    this.nativeInput = globalThis.RitmoLabMidi;
    this.isSupported = !!this.nativeInput || typeof navigator !== 'undefined' && !!navigator.requestMIDIAccess;
    this.initMidi();
  }

  async initMidi() {
    if (this.nativeInput) {
      this.nativeInput.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.type === 'devices') {
          this.connectedDevices = message.data;
          const connected = new Set(this.connectedDevices.map(device => device.id));
          for (const [key, note] of this.held) {
            if (!connected.has(note.inputId)) this.emitRelease(key, performance.now());
          }
          this.notifyStatus();
        } else if (message.type === 'note') {
          const [id, ...bytes] = message.data;
          if (this.connectedDevices.some(device => device.id === id)) this.handleMidiMessage({ data: bytes }, id);
        }
      };
      this.nativeInput.postMessage('listen');
      return;
    }
    if (!this.isSupported) {
      console.info('Web MIDI API not supported in this browser environment.');
      return;
    }
    if (this.midiAccess || this.midiRequest) return;

    try {
      this.midiRequest = navigator.requestMIDIAccess({ sysex: false });
      this.midiAccess = await this.midiRequest;
      this.scanInputs();
      this.midiAccess.onstatechange = ({ port }) => {
        if (port?.type === 'input' && port.state === 'disconnected') {
          for (const [key, note] of this.held) {
            if (note.inputId === port.id) this.emitRelease(key, performance.now());
          }
        }
        this.scanInputs();
      };
    } catch (err) {
      console.warn('MIDI access request rejected or not available:', err);
    } finally {
      this.midiRequest = null;
    }
  }

  scanInputs() {
    if (!this.midiAccess) return;

    this.connectedDevices = [];
    const inputs = this.midiAccess.inputs.values();

    for (const input of inputs) {
      if (input.state === 'disconnected') continue;
      this.connectedDevices.push({
        id: input.id,
        name: input.name || 'Dispositivo MIDI USB',
        manufacturer: input.manufacturer || 'Generico',
        state: input.state,
      });
    }

    this.connectedOutputs = [...this.midiAccess.outputs.values()]
      .filter(output => output.state !== 'disconnected')
      .map(output => ({
        id: output.id,
        name: output.name || 'Uscita MIDI',
        manufacturer: output.manufacturer || 'Generico',
        state: output.state,
      }));

    if (this.selectedInputId && !this.connectedDevices.some(device => device.id === this.selectedInputId)) {
      this.selectedInputId = null;
    }
    if (this.selectedOutputId && !this.connectedOutputs.some(device => device.id === this.selectedOutputId)) {
      this.selectedOutputId = null;
    }

    // Omni when no device is selected; otherwise only the chosen keyboard
    // feeds the exercises, avoiding double notes from a second controller.
    // Assign after the selection check so unplugging the chosen keyboard
    // falls back to the remaining ports instead of muting Web MIDI.
    for (const input of this.midiAccess.inputs.values()) {
      if (input.state === 'disconnected') continue;
      input.onmidimessage = (!this.selectedInputId || input.id === this.selectedInputId)
        ? (event) => this.handleMidiMessage(event, input.id)
        : null;
    }

    this.notifyStatus();
    this.notifyPorts();
  }

  notifyPorts() {
    const ports = { inputs: this.connectedDevices, outputs: this.connectedOutputs };
    this.portListeners.forEach((cb) => {
      try { cb(ports); } catch (error) { console.error('Error in MIDI port listener:', error); }
    });
  }

  getOutputDevices() {
    return this.connectedOutputs;
  }

  onPortsChange(callback) {
    this.portListeners.add(callback);
    return () => this.portListeners.delete(callback);
  }

  setInputDevice(deviceId) {
    for (const key of this.held.keys()) this.emitRelease(key, performance.now());
    this.selectedInputId = deviceId || null;
    settingsManager.set('midiInputId', this.selectedInputId);
    if (this.midiAccess) this.scanInputs();
  }

  setOutputDevice(deviceId) {
    this.selectedOutputId = deviceId || null;
    settingsManager.set('midiOutputId', this.selectedOutputId);
    this.notifyPorts();
  }

  outputPort() {
    if (!this.midiAccess) return null;
    if (this.selectedOutputId) {
      const selected = this.midiAccess.outputs.get(this.selectedOutputId);
      if (selected && selected.state !== 'disconnected') return selected;
    }
    const first = [...this.midiAccess.outputs.values()].find(output => output.state !== 'disconnected');
    return first || null;
  }

  send(message) {
    if (!Array.isArray(message) || message.length < 2) return false;
    const output = this.outputPort();
    if (!output) return false;
    try {
      output.send(message);
      return true;
    } catch (error) {
      console.warn('Invio MIDI non riuscito:', error);
      return false;
    }
  }

  sendNote({ type = 'on', note = 60, velocity = 100, channel = 0 } = {}) {
    const status = (type === 'off' ? 0x80 : 0x90) | (Math.max(0, Math.min(15, channel)) & 0x0f);
    return this.send([status, Math.max(0, Math.min(127, note)) & 0x7f,
      Math.max(0, Math.min(127, velocity)) & 0x7f]);
  }

  testOutput(note = 60) {
    if (!this.sendNote({ type: 'on', note, velocity: 96 })) return false;
    setTimeout(() => this.sendNote({ type: 'off', note }), 350);
    return true;
  }

  allNotesOff() {
    for (let channel = 0; channel < 16; channel++) {
      this.send([0xb0 | channel, 123, 0]);
    }
  }

  handleMidiMessage(event, inputId = '') {
    if (inputId && this.selectedInputId && inputId !== this.selectedInputId) return;
    const [status, noteNumber, velocity] = event.data;
    const command = status >> 4;
    if (![8, 9].includes(command) || !Number.isInteger(noteNumber) || velocity == null) return;
    const key = `${inputId}:${status & 15}:${noteNumber}`;
    const timestamp = event.timeStamp || performance.now();
    this.emitRelease(key, timestamp);

    // Command 9 = Note On (velocity > 0), Command 8 = Note Off
    if (command === 9 && velocity > 0) {
      const mapped = MIDI_NOTE_MAP[noteNumber] || {
        pitch: 'C4',
        solfege: 'DO',
        label: `Nota ${noteNumber}`,
      };

      const noteEvent = {
        type: 'on', key, inputId,
        midiNote: noteNumber,
        velocity: velocity / 127.0,
        pitch: mapped.pitch,
        solfege: mapped.solfege,
        label: mapped.label,
        accidental: mapped.accidental || 0,
        timestamp,
      };
      this.held.set(key, noteEvent);
      this.eventListeners.forEach(listener => listener(noteEvent));

      this.noteListeners.forEach((listener) => {
        try {
          listener(noteEvent);
        } catch (e) {
          console.error('Error in MIDI note listener:', e);
        }
      });
    }
  }

  emitRelease(key, timestamp) {
    const note = this.held.get(key);
    if (!note) return;
    this.held.delete(key);
    this.eventListeners.forEach(listener => listener({ ...note, type: 'off', timestamp }));
  }

  onEvent(callback) {
    this.eventListeners.add(callback);
    return () => this.eventListeners.delete(callback);
  }

  onNote(callback) {
    this.noteListeners.add(callback);
    return () => this.noteListeners.delete(callback);
  }

  onStatusChange(callback) {
    this.statusListeners.add(callback);
    return () => this.statusListeners.delete(callback);
  }

  notifyStatus() {
    this.statusListeners.forEach((cb) => {
      try {
        cb(this.connectedDevices);
      } catch (e) {
        console.error('Error in MIDI status listener:', e);
      }
    });
  }

  getConnectedDevices() {
    return this.connectedDevices;
  }
}

export const midiManager = new MidiManager();
