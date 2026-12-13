/**
 * RhythmEvaluator.js - Real-time Rhythm & Melodic Tap Accuracy Engine
 * Evaluates user keypresses/clicks/MIDI against expected musical note timestamps and pitches.
 * Increased generous tolerances for primary school children.
 */

import { toMidi } from './Transport.js';
import { familyForSound } from './PercussionSounds.js';

export class RhythmEvaluator {
  constructor(options = {}) {
    this.bpm = options.bpm || 90;
    // Generous default tolerances for primary school learners (±220ms for perfect, ±360ms for good)
    this.tolerancePerfectMs = options.tolerancePerfectMs !== undefined ? options.tolerancePerfectMs : 220;
    this.toleranceGoodMs = options.toleranceGoodMs !== undefined ? options.toleranceGoodMs : 360;
    this.startTime = 0;
    this.isRunning = false;
    this.expectedBeats = []; // Array of { id, step, timeMs, durationSteps, sound, pitch, accidental, matched, rating, diffMs }
    this.userTaps = [];      // Array of { timeMs, rating, diffMs, matchedId, playedPitch, expectedPitch }
    this.onTapFeedback = options.onTapFeedback || null;
    this.onMissedBeat = options.onMissedBeat || null;
  }

  setTolerances(perfectMs, goodMs) {
    if (perfectMs) this.tolerancePerfectMs = perfectMs;
    if (goodMs) this.toleranceGoodMs = goodMs;
  }

  /**
   * Pre-calculates target timestamps based on BPM and score tracks
   * @param {Array} notes - Array of note objects { id, step, duration, isRest, sound, pitch, accidental }
   * @param {number} bpm - Beats per minute
   * @param {number} countInBeats - Initial metronome count-in beats before playback (default: 4 beats)
   */
  loadScore(notes, bpm = 90, countInBeats = 4) {
    this.bpm = bpm;
    const msPerBeat = (60.0 / this.bpm) * 1000;
    const msPer16th = msPerBeat / 4.0;
    const countInMs = countInBeats * msPerBeat;

    this.msPer16th = msPer16th;
    this.msPerBeat = msPerBeat;
    this.stepsPerBar = countInBeats * 4;
    this.countInMs = countInMs;

    // Filter out rests, keep only playable notes
    this.expectedBeats = notes
      .filter(n => !n.isRest)
      .map((n, idx) => ({
        id: n.id || `beat_${idx}`,
        step: n.step,
        timeMs: countInMs + (n.step * msPer16th),
        durationSteps: n.duration || 4,
        durationMs: (n.duration || 4) * msPer16th,
        sound: n.sound || 'clap',
        pitch: n.pitch || null,
        accidental: n.accidental || 0,
        matched: false,
        rating: null,
        diffMs: null,
        userTapTime: null,
        playedPitch: null,
      }))
      .sort((a, b) => a.timeMs - b.timeMs);

    this.rests = notes.filter(note => note.isRest).map(note => ({
      step: note.step,
      start: countInMs + note.step * msPer16th,
      end: countInMs + (note.step + note.duration) * msPer16th,
    }));
    this.userTaps = [];
    this.isRunning = false;
    this.requiresGesture = new Set(this.expectedBeats.filter(beat => !beat.pitch).map(beat => beat.sound)).size > 1;
  }

  /**
   * Start evaluation timing
   */
  start(startTimeMs = performance.now()) {
    this.startTime = startTimeMs;
    this.isRunning = true;
    this.sungPitch = null;
    this.sungOnset = null;
    this.sungMatched = false;
    this.sungBeat = null;
    this.sungPeak = 0;
    this.sungDipped = false;
    this.userTaps = [];
    // Reset all beats
    this.expectedBeats.forEach(b => {
      b.matched = false;
      b.rating = null;
      b.diffMs = null;
      b.userTapTime = null;
      b.playedPitch = null;
    });
  }

  isInputOpen(timeMs) {
    const first = this.expectedBeats[0];
    return this.isRunning && first != null
      && timeMs - this.startTime >= Math.min(this.countInMs, first.timeMs - this.toleranceGoodMs);
  }

  closestAttack(elapsedMs, accepts, matches) {
    let closest = null;
    let distance = this.toleranceGoodMs;
    let attackTime = null;
    for (const beat of this.expectedBeats) {
      if (!accepts(beat)) continue;
      const diff = Math.abs(elapsedMs - beat.timeMs);
      if (diff < distance || (diff === distance && attackTime === null)) {
        distance = diff;
        attackTime = beat.timeMs;
        closest = null;
      }
      if (beat.timeMs !== attackTime || beat.matched || beat.rating === 'missed') continue;
      // Physical arrival order must not decide which of two simultaneous
      // voices receives a correctly played note or gesture.
      if (!closest || (!matches(closest) && matches(beat))) closest = beat;
    }
    return closest;
  }

  /**
   * Records a user tap (spacebar, touch/click on specific pitch, computer keyboard, or MIDI)
   * @param {number} tapTimeMs - Timestamp in ms
   * @param {string|null} playedPitch - Optional pitch played (e.g. 'DO', 'RE', 'MI', 'SOL', 'LA')
   */
  registerTap(tapTimeMs = performance.now(), playedPitch = null) {
    if (!this.isInputOpen(tapTimeMs)) return null;

    const elapsedMs = tapTimeMs - this.startTime;

    const matches = beat => beat.pitch
      ? playedPitch != null && toMidi(beat.pitch, beat.accidental) === toMidi(playedPitch)
      : !playedPitch || beat.sound === playedPitch;
    const closestBeat = this.closestAttack(elapsedMs, () => true, matches);
    const minDiff = closestBeat ? elapsedMs - closestBeat.timeMs : null;

    let rating = 'extra';
    let isPitchCorrect = true;

    if (closestBeat) {
      closestBeat.matched = true;
      closestBeat.userTapTime = elapsedMs;
      closestBeat.diffMs = minDiff;
      closestBeat.playedPitch = playedPitch;

      isPitchCorrect = matches(closestBeat);

      if (!isPitchCorrect) {
        rating = 'wrong_pitch'; // Nota errata
        closestBeat.rating = 'wrong_pitch';
      } else if (Math.abs(minDiff) <= this.tolerancePerfectMs) {
        rating = 'perfect'; // Perfetto!
        closestBeat.rating = 'perfect';
      } else {
        rating = 'good'; // Impreciso ma a tempo
        closestBeat.rating = 'good';
      }
    } else {
      rating = 'extra'; // Pressione a vuoto / fuori tempo
    }

    const tapRecord = {
      timeMs: elapsedMs,
      diffMs: closestBeat ? minDiff : null,
      rating,
      isPitchCorrect,
      matchedId: closestBeat?.id || null,
      expectedPitch: closestBeat?.pitch || closestBeat?.sound || null,
      playedPitch: playedPitch?.label ?? playedPitch ?? closestBeat?.sound ?? 'clap',
      timingText: minDiff === null ? '' : `${minDiff > 0 ? '+' : ''}${Math.round(minDiff)}ms`,
    };

    this.userTaps.push(tapRecord);

    if (this.onTapFeedback) {
      this.onTapFeedback(tapRecord);
    }

    return tapRecord;
  }

  /**
   * Evaluates sung pitch from microphone detection in real time.
   * Specifically tailored for untrained children's choir (duration window, octave invariance, cent tolerance).
   *
   * Two situations used to lose notes completely:
   * - the child starts singing during the count-in, so the pitch onset predates
   *   the note window and was rejected as "too early";
   * - two repeated notes share the same pitch class and are sung legato, so the
   *   old onset was never refreshed.
   * Both are handled below without requiring an artificial silence between notes.
   */
  registerSingingDetection(currentTimeMs = performance.now(), detectedPitch = null) {
    if (!this.isRunning) return null;
    if (!detectedPitch || detectedPitch.isSilent || !detectedPitch.isConfident) {
      this.sungPitch = null;
      this.sungOnset = null;
      this.sungMatched = false;
      this.sungBeat = null;
      this.sungPeak = 0;
      this.sungDipped = false;
      return null;
    }

    const elapsedMs = currentTimeMs - this.startTime;
    const sung = detectedPitch.midi ?? toMidi(detectedPitch.scientific || detectedPitch.solfegeKey);
    if (sung == null) return null;
    const pitchClass = ((Math.round(sung) % 12) + 12) % 12;
    const level = Number.isFinite(detectedPitch.volume) ? detectedPitch.volume : null;

    if (pitchClass !== this.sungPitch) {
      this.sungPitch = pitchClass;
      this.sungOnset = elapsedMs;
      this.sungMatched = false;
      this.sungBeat = null;
      this.sungPeak = level ?? 0;
      this.sungDipped = false;
    } else if (level != null) {
      const peak = Math.max(this.sungPeak || 0, level);
      // A clear dip followed by a new swell means the child re-articulated the
      // same note (e.g. "Do Do" instead of one long "Doo").
      if (this.sungDipped && level >= peak * 0.55) {
        this.sungOnset = elapsedMs;
        this.sungMatched = false;
        this.sungBeat = null;
        this.sungDipped = false;
      }
      if (this.sungPeak > 0 && level < this.sungPeak * 0.5) this.sungDipped = true;
      this.sungPeak = peak;
    }

    if (!this.isInputOpen(currentTimeMs)) return null;
    if (this.sungMatched) {
      // Hold the same pitch into the next repeated note: once its own window
      // opens, the sustained voice is credited as a good (not perfect) attack.
      const previous = this.sungBeat;
      if (previous && !this.sungDipped) {
        const next = this.expectedBeats
          .filter(beat => beat.pitch && !beat.matched && beat.rating !== 'missed'
            && beat.step > previous.step
            && toMidi(beat.pitch, beat.accidental) % 12 === pitchClass
            && this.isBeatWindowOpen(beat, elapsedMs))
          .sort((a, b) => a.timeMs - b.timeMs)[0];
        if (next) {
          this.sungOnset = next.timeMs - this.toleranceGoodMs;
          this.sungMatched = false;
        }
      }
      if (this.sungMatched) return null;
    }

    // If the pitch was already sounding when this note's window opened (for
    // example the child held the first note through the count-in), move the
    // onset to the window start instead of discarding the whole note.
    const earlyMatch = this.expectedBeats
      .filter(beat => beat.pitch && !beat.matched && beat.rating !== 'missed'
        && toMidi(beat.pitch, beat.accidental) % 12 === pitchClass
        && this.isBeatWindowOpen(beat, elapsedMs))
      .sort((a, b) => a.timeMs - b.timeMs)[0];
    if (earlyMatch) {
      const windowStart = earlyMatch.timeMs - this.toleranceGoodMs;
      if (this.sungOnset != null && this.sungOnset < windowStart) this.sungOnset = windowStart;
    }

    // Find candidate beats active in their window (including sustained duration + tolerance)
    const candidateBeats = this.expectedBeats.filter(b => {
      if (!b.pitch || b.matched || b.rating === 'missed') return false;
      const windowStart = b.timeMs - this.toleranceGoodMs;
      const windowEnd = b.timeMs + this.noteDurationMs(b) + this.toleranceGoodMs;
      return this.sungOnset >= windowStart && elapsedMs <= windowEnd;
    });

    if (candidateBeats.length === 0) return null;

    // Sort: prefer unmatched beats first, then closest in time
    candidateBeats.sort((a, b) => {
      return Math.abs(this.sungOnset - a.timeMs) - Math.abs(this.sungOnset - b.timeMs);
    });

    const beat = candidateBeats.find(item => {
      const expected = toMidi(item.pitch, item.accidental);
      return expected != null && expected % 12 === pitchClass;
    });

    if (beat) {
      const diffMs = this.sungOnset - beat.timeMs;
      this.sungMatched = true;
      this.sungBeat = beat;
      beat.matched = true;
      beat.userTapTime = elapsedMs;
      beat.diffMs = diffMs;
      beat.playedPitch = detectedPitch.solfegeLabel || detectedPitch.noteName || beat.pitch;

      const centsAbs = Math.abs(detectedPitch.cents || 0);
      const rating = (Math.abs(diffMs) <= this.tolerancePerfectMs && centsAbs <= 45)
        ? 'perfect'
        : 'good';
      beat.rating = rating;

      const record = {
        timeMs: elapsedMs,
        diffMs,
        rating,
        isPitchCorrect: true,
        matchedId: beat.id,
        expectedPitch: beat.pitch,
        playedPitch: beat.playedPitch,
        timingText: diffMs > 0 ? `+${Math.round(diffMs)}ms` : `${Math.round(diffMs)}ms`,
        isSinging: true,
      };

      this.userTaps.push(record);
      if (this.onTapFeedback) {
        this.onTapFeedback(record);
      }
      return record;
    }

    return null;
  }

  noteDurationMs(beat) {
    return beat.durationMs || ((beat.durationSteps || 4) * (this.msPer16th || 150));
  }

  isBeatWindowOpen(beat, elapsedMs) {
    const windowStart = beat.timeMs - this.toleranceGoodMs;
    const windowEnd = beat.timeMs + this.noteDurationMs(beat) + this.toleranceGoodMs;
    return elapsedMs >= windowStart && elapsedMs <= windowEnd;
  }

  /**
   * Evaluates a percussion attack detected by the microphone.
   * The microphone cannot tell a clap from a snap or a stick from a triangle, but
   * it can tell low (feet/drum), mid (thighs) and high (hands/sticks) families.
   * A hit in the wrong family is reported as a wrong gesture instead of a
   * meaningless extra; the beat remains verified so the star rule applies.
   */
  registerPercussionHit(hitTimeMs = performance.now(), family = null) {
    if (!this.isInputOpen(hitTimeMs)) return null;

    const elapsedMs = hitTimeMs - this.startTime;
    const matches = beat => family != null && familyForSound(beat.sound) === family;
    const closestBeat = this.closestAttack(elapsedMs, beat => !beat.pitch, matches);
    const closestMatchesFamily = closestBeat && matches(closestBeat);

    let rating = 'extra';
    if (closestBeat) {
      const diffMs = elapsedMs - closestBeat.timeMs;
      closestBeat.matched = true;
      closestBeat.userTapTime = elapsedMs;
      closestBeat.diffMs = diffMs;
      closestBeat.playedPitch = closestMatchesFamily
        ? closestBeat.sound
        : `microfono:${family || 'ignoto'}`;
      if (closestMatchesFamily) {
        rating = Math.abs(diffMs) <= this.tolerancePerfectMs ? 'perfect' : 'good';
      } else {
        rating = 'wrong_pitch';
      }
      closestBeat.rating = rating;
    }

    const record = {
      timeMs: elapsedMs,
      diffMs: closestBeat ? elapsedMs - closestBeat.timeMs : null,
      rating,
      isPitchCorrect: rating !== 'wrong_pitch',
      matchedId: closestBeat?.id || null,
      expectedPitch: closestBeat?.sound || null,
      playedPitch: closestBeat?.playedPitch || `microfono:${family || 'ignoto'}`,
      timingText: closestBeat
        ? (elapsedMs - closestBeat.timeMs > 0
          ? `+${Math.round(elapsedMs - closestBeat.timeMs)}ms`
          : `${Math.round(elapsedMs - closestBeat.timeMs)}ms`)
        : '',
      isMicrophone: true,
      family,
    };

    this.userTaps.push(record);
    if (this.onTapFeedback) this.onTapFeedback(record);
    return record;
  }

  /**
   * Periodically check for notes that were missed (passed time + full duration + toleranceGoodMs)
   */
  updateCurrentTime(currentTimeMs = performance.now()) {
    if (!this.isRunning) return;
    const elapsedMs = currentTimeMs - this.startTime;

    this.expectedBeats.forEach(beat => {
      if (!beat.matched && !beat.rating) {
        const noteDurationMs = beat.durationMs || ((beat.durationSteps || 4) * (this.msPer16th || 150));
        const expirationTime = beat.timeMs + noteDurationMs + this.toleranceGoodMs;
        if (elapsedMs > expirationTime) {
          beat.rating = 'missed'; // Mancato dopo la fine della durata della nota
          if (this.onMissedBeat) {
            this.onMissedBeat(beat);
          }
        }
      }
    });
  }

  /**
   * Finalizes the session and computes overall statistics and stars
   */
  finish() {
    this.isRunning = false;

    // Mark any remaining unmatched as missed
    this.expectedBeats.forEach(beat => {
      if (!beat.matched && !beat.rating) {
        beat.rating = 'missed';
      }
    });

    const total = this.expectedBeats.length;
    if (total === 0) {
      return {
        accuracy: 0,
        stars: 0,
        total: 0,
        perfectCount: 0,
        goodCount: 0,
        wrongPitchCount: 0,
        missedCount: 0,
        extraCount: this.userTaps.filter(t => t.rating === 'extra').length,
        onTimeCount: 0,
        unverifiedGestures: false,
        verdict: 'Non ci sono attacchi da valutare in questo passaggio.',
      };
    }

    const perfectCount = this.expectedBeats.filter(b => b.rating === 'perfect').length;
    const goodCount = this.expectedBeats.filter(b => b.rating === 'good').length;
    const wrongPitchCount = this.expectedBeats.filter(b => b.rating === 'wrong_pitch').length;
    const missedCount = this.expectedBeats.filter(b => b.rating === 'missed').length;
    const extras = this.userTaps.filter(t => t.rating === 'extra');
    const extraCount = extras.length;
    const interruptedRests = this.rests.filter(rest => extras.some(tap => tap.timeMs >= rest.start && tap.timeMs < rest.end));
    const firstIssueStep = Math.min(
      ...this.expectedBeats.filter(beat => beat.rating === 'wrong_pitch' || beat.rating === 'missed').map(beat => beat.step),
      ...extras.map(tap => Math.max(0, Math.floor((tap.timeMs - this.countInMs) / this.msPer16th))),
    );
    const unverifiedGestures = this.requiresGesture && this.expectedBeats.some(
      beat => beat.matched && beat.playedPitch == null,
    );
    const onTimeCount = this.expectedBeats.filter(
      beat => beat.matched && Math.abs(beat.diffMs) <= this.toleranceGoodMs,
    ).length;

    const rawScore = (perfectCount * 100 + goodCount * 70) / (total + extraCount);
    const accuracy = Math.round(Math.min(100, rawScore));

    let stars = 1;
    let verdict = 'Continua a esercitarti! Puoi fare di meglio.';

    if (accuracy >= 80) {
      stars = 3;
      verdict = 'Hai seguito bene la parte.';
    } else if (accuracy >= 60) {
      stars = 2;
      verdict = 'Molto bene! Buon senso del tempo!';
    } else if (accuracy >= 35) {
      stars = 1;
      verdict = 'Buon tentativo. Riprova il passaggio più difficile.';
    } else {
      stars = 0;
      verdict = 'Ascolta la versione corretta e riprova!';
    }

    if (unverifiedGestures) {
      stars = 0;
      verdict = 'Hai provato la pulsazione. Per verificare i gesti, usa i pad indicati.';
    } else if (interruptedRests.length && interruptedRests.length > this.rests.length / 4) {
      stars = 0;
      verdict = 'Hai trovato gli attacchi, ma alcune pause sono diventate colpi. Riprova lasciandole in silenzio.';
    } else if (onTimeCount && extraCount > onTimeCount / 3) {
      stars = 0;
      verdict = 'Hai trovato degli attacchi a tempo. Ora suona soltanto sui segni richiesti.';
    }

    return {
      accuracy,
      stars,
      total,
      perfectCount,
      goodCount,
      wrongPitchCount,
      missedCount,
      extraCount,
      onTimeCount,
      unverifiedGestures,
      restsTotal: this.rests.length,
      restsObserved: this.rests.length - interruptedRests.length,
      firstIssueBar: Number.isFinite(firstIssueStep) ? Math.floor(firstIssueStep / this.stepsPerBar) : null,
      verdict,
      beats: this.expectedBeats,
    };
  }
}
