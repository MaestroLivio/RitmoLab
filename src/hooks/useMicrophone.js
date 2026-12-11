import { useCallback, useEffect, useState } from 'react';
import { pitchDetector } from '../engine/PitchDetector';

export function useMicrophone() {
  const [micActive, setMicActive] = useState(false);
  const [livePitch, setLivePitch] = useState(null);

  useEffect(() => () => { pitchDetector.stop(); }, []);

  const stop = useCallback(() => {
    pitchDetector.stop();
    setMicActive(false);
    setLivePitch(null);
  }, []);

  const toggle = useCallback(async () => {
    if (micActive) {
      stop();
      return;
    }
    try {
      const started = await pitchDetector.start((pitch) => setLivePitch(pitch));
      if (started) setMicActive(true);
    } catch {
      setMicActive(false);
    }
  }, [micActive, stop]);

  return { micActive, livePitch, toggleMic: toggle, stopMic: stop };
}
