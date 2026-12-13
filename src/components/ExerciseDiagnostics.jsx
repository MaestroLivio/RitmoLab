import { useEffect, useRef } from 'react';
import { audioEngine } from '../engine/AudioEngine';
import { pitchDetector } from '../engine/PitchDetector';

// Enabled only by ?diagnostica=1. Samples timing and layout, never audio.
export default function ExerciseDiagnostics({ stageRef, running }) {
  const samples = useRef([]);
  useEffect(() => {
    if (!running) return;
    samples.current = [];
    const timer = setInterval(() => {
      const stage = stageRef.current;
      const rail = stage?.querySelector('.practice-rail');
      const marker = rail?.querySelector('[style*="translate3d"], svg[style*="left"], .exercise-duration-block');
      const context = audioEngine.ctx;
      const timestamp = context?.getOutputTimestamp?.();
      samples.current.push({
        ms: Math.round(performance.now()),
        page: document.visibilityState,
        online: navigator.onLine,
        audio: context?.state,
        audioTime: context?.currentTime,
        outputTime: timestamp?.contextTime,
        outputTimestampMs: timestamp?.performanceTime,
        audibleTime: audioEngine.audibleTime(),
        count: stage?.querySelector('.count-dial')?.textContent,
        position: stage?.querySelector('progress')?.value,
        railWidth: rail?.clientWidth,
        markerX: marker && Math.round(marker.getBoundingClientRect().left),
        lastMicSampleMs: pitchDetector.isListening ? pitchDetector.getLevel().at : null,
      });
      if (samples.current.length > 240) samples.current.shift();
    }, 500);
    return () => clearInterval(timer);
  }, [running, stageRef]);

  if (running) return null;
  return <details className="lesson-practice">
    <summary>Diagnostica dell’esercizio</summary>
    <label className="block">
      Traccia locale (fino a due minuti, senza audio)
      <textarea className="block w-full" readOnly rows={5} value={JSON.stringify({
        version: typeof __APP_VERSION__ === 'undefined' ? null : __APP_VERSION__,
        standalone: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
        viewport: [window.innerWidth, window.innerHeight],
        samples: samples.current,
      }, null, 2)} />
    </label>
  </details>;
}
