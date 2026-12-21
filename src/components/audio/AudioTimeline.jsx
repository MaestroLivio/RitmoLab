import React, { useEffect, useMemo, useRef } from 'react';
import { barSeconds, formatClock, snapSeconds } from '../../engine/audio/audioFormat';
import { clamp } from '../../engine/audio/AudioProject';

const LANE_HEIGHT = 88;
const RULER_HEIGHT = 30;

export function Waveform({ clip, peaks, width }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !peaks?.length) return;
    const height = 58;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pixelWidth = Math.max(1, Math.min(4096, Math.round(width * dpr)));
    canvas.width = pixelWidth;
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const mid = canvas.height / 2;
    const source = Math.max(clip.duration, clip.sourceDuration || clip.duration);
    const startIndex = clamp(Math.floor((clip.offset / source) * peaks.length), 0, peaks.length - 1);
    const endIndex = clamp(Math.ceil(((clip.offset + clip.duration) / source) * peaks.length), startIndex + 1, peaks.length);
    const step = Math.max(1, (endIndex - startIndex) / canvas.width);
    ctx.strokeStyle = 'rgba(255,255,255,.82)';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.beginPath();
    let index = startIndex;
    for (let x = 0; x < canvas.width; x += Math.max(1, dpr)) {
      let peak = 0;
      const until = Math.min(endIndex, index + step);
      while (index < until) {
        peak = Math.max(peak, peaks[Math.floor(index)] || 0);
        index += 1;
      }
      const amplitude = Math.max(0.01, peak) * mid * 0.92;
      ctx.moveTo(x + 0.5, mid - amplitude);
      ctx.lineTo(x + 0.5, mid + amplitude);
    }
    ctx.stroke();
  }, [clip, peaks, width]);
  return <canvas ref={canvasRef} className="audio-clip-canvas" aria-hidden="true" />;
}

function Clip({ clip, track, trackIndex, peaks, pps, selected, playing, bpm, snap, onSelect,
  onGestureStart, onGestureEnd, onPreviewMove, onPreviewTrim, onPreviewFade, onKeyCommand }) {
  const gesture = useRef(null);
  const width = Math.max(10, clip.duration * pps);
  const fadeInWidth = clip.fadeIn * pps;
  const fadeOutWidth = clip.fadeOut * pps;

  const finish = (event) => {
    if (!gesture.current) return;
    gesture.current = null;
    try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* not captured */ }
    onGestureEnd?.();
  };

  const begin = (event, type) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    onSelect(clip.id);
    if (playing) return;
    const lanes = event.currentTarget.closest('.audio-lanes');
    const laneRect = lanes?.getBoundingClientRect();
    gesture.current = {
      type,
      clientX: event.clientX,
      clientY: event.clientY,
      origin: { ...clip },
      laneTop: laneRect?.top ?? 0,
      trackIndex,
      moved: false,
    };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* not captured */ }
    onGestureStart?.();
  };

  const move = (event) => {
    const state = gesture.current;
    if (!state) return;
    const dx = event.clientX - state.clientX;
    if (!state.moved && Math.abs(dx) < 2 && Math.abs(event.clientY - state.clientY) < 3) return;
    state.moved = true;
    const delta = dx / pps;
    if (state.type === 'move') {
      const rawStart = Math.max(0, state.origin.start + delta);
      const start = snap ? snapSeconds(rawStart, bpm, 4) : rawStart;
      const target = clamp(Math.floor((event.clientY - state.laneTop) / LANE_HEIGHT), 0, 99);
      onPreviewMove(clip.id, { start, trackIndex: target });
    } else if (state.type === 'trim-start') {
      const raw = state.origin.start + delta;
      const start = snap ? snapSeconds(raw, bpm, 4) : raw;
      onPreviewTrim(clip.id, 'start', start);
    } else if (state.type === 'trim-end') {
      const rawEnd = state.origin.start + state.origin.duration + delta;
      const end = snap ? snapSeconds(rawEnd, bpm, 4) : rawEnd;
      onPreviewTrim(clip.id, 'end', Math.max(0.05, end - state.origin.start));
    } else if (state.type === 'fade-in') {
      onPreviewFade(clip.id, 'in', clamp(state.origin.fadeIn + delta, 0, state.origin.duration));
    } else if (state.type === 'fade-out') {
      onPreviewFade(clip.id, 'out', clamp(state.origin.fadeOut - delta, 0, state.origin.duration));
    }
  };

  return (
    <div
      className={`audio-clip ${selected ? 'is-selected' : ''}`}
      style={{ left: `${clip.start * pps}px`, width: `${width}px`, '--clip-color': track.color }}
      role="button"
      tabIndex={0}
      aria-label={`Clip ${clip.name}, da ${formatClock(clip.start)} per ${formatClock(clip.duration)}, traccia ${track.name}`}
      aria-pressed={selected}
      onPointerDown={event => begin(event, 'move')}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onKeyDown={event => {
        if (event.key === 'Delete' || event.key === 'Backspace') {
          event.preventDefault();
          onKeyCommand?.('delete', clip);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          const direction = event.key === 'ArrowLeft' ? -1 : 1;
          const step = snap ? (60 / bpm) / 4 : 0.05;
          onKeyCommand?.('nudge', clip, direction * step);
        }
      }}
    >
      <div className="audio-clip-head">
        <strong>{clip.name}</strong>
        <span>{formatClock(clip.duration)}</span>
      </div>
      <Waveform clip={clip} peaks={peaks} width={width} />
      {fadeInWidth > 0 && <div className="audio-clip-fade fade-in" style={{ width: `${fadeInWidth}px` }} />}
      {fadeOutWidth > 0 && <div className="audio-clip-fade fade-out" style={{ width: `${fadeOutWidth}px` }} />}
      <button type="button" className="audio-trim trim-start" aria-label={`Accorcia l’inizio di ${clip.name}`}
        onPointerDown={event => begin(event, 'trim-start')} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} />
      <button type="button" className="audio-trim trim-end" aria-label={`Accorcia la fine di ${clip.name}`}
        onPointerDown={event => begin(event, 'trim-end')} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} />
      <button type="button" className="audio-fade-handle fade-in-handle" aria-label={`Dissolvenza iniziale di ${clip.name}`}
        onPointerDown={event => begin(event, 'fade-in')} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} />
      <button type="button" className="audio-fade-handle fade-out-handle" aria-label={`Dissolvenza finale di ${clip.name}`}
        onPointerDown={event => begin(event, 'fade-out')} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} />
    </div>
  );
}

export default function AudioTimeline({
  project, assets, pps, position, selectedClipId, playing, snap,
  onSelectClip, onSeek, onGestureStart, onGestureEnd,
  onPreviewMove, onPreviewTrim, onPreviewFade, onKeyCommand,
}) {
  const innerRef = useRef(null);
  const duration = Math.max(
    barSeconds(project.bpm, project.timeSignature.beats, project.timeSignature.unit) * 8,
    ...project.tracks.map(track => track.clips.reduce((max, clip) => Math.max(max, clip.start + clip.duration), 0)),
  ) + 8;
  const width = Math.max(480, duration * pps);
  const barLength = barSeconds(project.bpm, project.timeSignature.beats, project.timeSignature.unit);
  const beatLength = barLength / project.timeSignature.beats;

  const tickData = useMemo(() => {
    const bars = Math.ceil(duration / barLength) + 1;
    const labelEvery = Math.max(1, Math.ceil(60 / Math.max(1, barLength * pps)));
    const barsList = [];
    for (let bar = 0; bar < bars; bar++) {
      const time = bar * barLength;
      if (time > duration) break;
      barsList.push({ bar, time, label: labelEvery === 1 || bar % labelEvery === 0 });
    }
    const beatsList = [];
    if (beatLength * pps >= 16) {
      for (let beat = 0; beat < bars * project.timeSignature.beats; beat++) {
        const time = beat * beatLength;
        if (time > duration) break;
        if (beat % project.timeSignature.beats !== 0) beatsList.push({ time });
      }
    }
    return { barsList, beatsList, barWidth: barLength * pps, beatWidth: beatLength * pps };
  }, [duration, barLength, beatLength, pps, project.timeSignature.beats]);

  const scrub = (event) => {
    const inner = innerRef.current;
    if (!inner) return;
    const rect = inner.getBoundingClientRect();
    const x = clamp(event.clientX - rect.left, 0, width);
    onSeek?.(Math.max(0, x / pps));
  };

  return (
    <div className="audio-timeline-scroll">
      <div ref={innerRef} className="audio-timeline-inner" style={{
        width: `${width}px`,
        '--audio-beat-width': `${tickData.beatWidth}px`,
        '--audio-bar-width': `${tickData.barWidth}px`,
      }}>
        <div className="audio-ruler" style={{ height: `${RULER_HEIGHT}px` }}
          onPointerDown={event => {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            scrub(event);
          }}
          onPointerMove={event => { if (event.buttons === 1) scrub(event); }}>
          {tickData.barsList.map(tick => (
            <span key={tick.bar} className="audio-ruler-bar" style={{ left: `${tick.time * pps}px` }}>
              {tick.label ? <b>{tick.bar + 1}</b> : null}
            </span>
          ))}
          {tickData.beatsList.map(tick => (
            <span key={`b-${tick.time}`} className="audio-ruler-beat" style={{ left: `${tick.time * pps}px` }} />
          ))}
        </div>

        <div className="audio-lanes">
          {project.tracks.length === 0 && (
            <div className="audio-lane audio-lane-empty">
              <span>Aggiungi una traccia per iniziare.</span>
            </div>
          )}
          {project.tracks.map((track, index) => (
            <div key={track.id} className="audio-lane" data-track-index={index}>
              {track.clips.map(clip => (
                <Clip
                  key={clip.id}
                  clip={clip}
                  track={track}
                  trackIndex={index}
                  peaks={assets[clip.assetId]?.peaks}
                  pps={pps}
                  selected={clip.id === selectedClipId}
                  playing={playing}
                  bpm={project.bpm}
                  snap={snap}
                  onSelect={onSelectClip}
                  onGestureStart={onGestureStart}
                  onGestureEnd={onGestureEnd}
                  onPreviewMove={onPreviewMove}
                  onPreviewTrim={onPreviewTrim}
                  onPreviewFade={onPreviewFade}
                  onKeyCommand={onKeyCommand}
                />
              ))}
            </div>
          ))}
          <div className="audio-playhead" style={{ left: `${position * pps}px` }} aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}

export { LANE_HEIGHT, RULER_HEIGHT };
