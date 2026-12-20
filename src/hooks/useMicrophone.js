import { useMicrophoneCalibration } from './useMicrophoneCalibration';

// Legacy hook kept for callers that only need the active state, pitch and
// error flags. It delegates to the calibrated microphone flow so gain,
// threshold and explicit activation always apply.
export function useMicrophone() {
  const mic = useMicrophoneCalibration({ mode: 'pitch' });
  return {
    micActive: mic.micActive,
    livePitch: mic.livePitch,
    micError: mic.error,
    toggleMic: mic.toggle,
    stopMic: mic.stop,
  };
}
