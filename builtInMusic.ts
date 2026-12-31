// tslint:disable
/* eslint-disable */

/**
 * Hand-crafted Web Audio API backup soundtrack for Potato Sketch.
 *
 * Six distinct, warm, chamber/acoustic looping arrangements (ZERO 8-bit square chiptune!)
 * driven by a drift-free lookahead scheduler (`audioContext.currentTime`, ~0.14s ahead
 * every 25ms) routed through the shared music bus so mute, volume scaling, iPad Safari
 * unlock/resume, and voice ducking work seamlessly.
 *
 * Tracks:
 *  - `title`    : Sketchbook Hop Backup (116 BPM, 4/4, sunny F major, 8-bar loop)
 *  - `practice` : Three Smiling Clouds Backup (95 BPM, 4/4, sparse airy G major, 8-bar loop)
 *  - `level1`   : Waving Meadow Backup (118 BPM, 4/4, breezy G major folk, 16-bar A-B loop)
 *  - `level2`   : The Wobbly Orchard Backup (108 BPM, 3/4 swaying waltz, D major, 16-bar loop)
 *  - `level3`   : Crumb Trail Bakery Backup (124 BPM, 4/4 bustling trot, C major, 16-bar loop)
 *  - `level4`   : Captain Cake Battle Backup (132 BPM, 4/4 theatrical march, D minor, 16-bar A-B loop)
 *  - `starTown` : Star Town Village Stroll (112 BPM, 4/4, sunny C major, 16-bar A-B loop)
 */

export type BuiltInTrackId =
  | 'title'
  | 'practice'
  | 'level1'
  | 'level2'
  | 'level3'
  | 'level4'
  | 'starTown';

export interface BuiltInTrackInfo {
  readonly id: BuiltInTrackId;
  readonly title: string;
  readonly subtitle: string;
  readonly bpm: number;
  readonly beatsPerBar: number;
  readonly bars: number;
}

export const BUILT_IN_TRACK_INFO: Record<BuiltInTrackId, BuiltInTrackInfo> = {
  title: {
    id: 'title',
    title: 'Sketchbook Hop',
    subtitle: 'Acoustic guitar, toy piano & whistling flute (F major)',
    bpm: 116,
    beatsPerBar: 4,
    bars: 8,
  },
  practice: {
    id: 'practice',
    title: 'Three Smiling Clouds',
    subtitle: 'Sparse pizzicato & mellow clarinet rising in 3 phrases (G major)',
    bpm: 95,
    beatsPerBar: 4,
    bars: 8,
  },
  level1: {
    id: 'level1',
    title: 'Waving Meadow',
    subtitle: 'Folk guitar bounce, marimba & breezy flute (G major)',
    bpm: 118,
    beatsPerBar: 4,
    bars: 16,
  },
  level2: {
    id: 'level2',
    title: 'The Wobbly Orchard',
    subtitle: 'Swaying 3/4 waltz, pizzicato cello, clarinet & bassoon (D major)',
    bpm: 108,
    beatsPerBar: 3,
    bars: 16,
  },
  level3: {
    id: 'level3',
    title: 'Crumb Trail Bakery',
    subtitle: 'Ticking woodblock, upright bass, accordion & oboe (C major)',
    bpm: 124,
    beatsPerBar: 4,
    bars: 16,
  },
  level4: {
    id: 'level4',
    title: 'Captain Cake March',
    subtitle: '3-accent bassoon march, spiccato strings & muted trombone (D minor)',
    bpm: 132,
    beatsPerBar: 4,
    bars: 16,
  },
  starTown: {
    id: 'starTown',
    title: 'Star Town Stroll',
    subtitle: 'Sunny acoustic pizzicato, warm marimba & gentle flute (C major)',
    bpm: 112,
    beatsPerBar: 4,
    bars: 16,
  },
};

const LOOKAHEAD_SEC = 0.14;
const SCHEDULE_INTERVAL_MS = 25;

// Soft chamber room tone (short lightweight filtered slap delay send)
function createChamberBus(
  ctx: AudioContext,
  destination: AudioNode,
): {input: GainNode; cleanup: () => void} {
  const input = ctx.createGain();
  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();
  const delay = ctx.createDelay(0.5);
  const lp = ctx.createBiquadFilter();
  const fb = ctx.createGain();

  const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
  input.gain.setValueAtTime(1.0, now);
  dryGain.gain.setValueAtTime(0.92, now);
  wetGain.gain.setValueAtTime(0.16, now);
  delay.delayTime.setValueAtTime(0.135, now);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2100, now);
  fb.gain.setValueAtTime(0.24, now);

  input.connect(dryGain);
  dryGain.connect(destination);

  input.connect(delay);
  delay.connect(lp);
  lp.connect(fb);
  fb.connect(delay);
  lp.connect(wetGain);
  wetGain.connect(destination);

  const cleanup = () => {
    for (const node of [input, dryGain, wetGain, delay, lp, fb]) {
      try {
        node.disconnect();
      } catch {
        // Already disconnected
      }
    }
  };
  return {input, cleanup};
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// MIDI note helper constants (C4 = 60)
const N = {
  // Octave 2
  A2: 45, Bb2: 46, B2: 47,
  // Octave 3
  C3: 48, Cs3: 49, D3: 50, Eb3: 51, E3: 52, F3: 53, Fs3: 54, G3: 55, Gs3: 56, Ab3: 56, A3: 57, Bb3: 58, B3: 59,
  // Octave 4
  C4: 60, Cs4: 61, D4: 62, Eb4: 63, E4: 64, F4: 65, Fs4: 66, G4: 67, Gs4: 68, Ab4: 68, A4: 69, Bb4: 70, B4: 71,
  // Octave 5
  C5: 72, Cs5: 73, D5: 74, Eb5: 75, E5: 76, F5: 77, Fs5: 78, G5: 79, Gs5: 80, Ab5: 80, A5: 81, Bb5: 82, B5: 83,
  // Octave 6
  C6: 84, Cs6: 85, D6: 86, E6: 88, F6: 89, Fs6: 90, G6: 91,
} as const;

interface SynthVoiceContext {
  ctx: AudioContext;
  out: AudioNode;
  noiseBuffer: AudioBuffer;
  activeSources: Set<AudioScheduledSourceNode>;
  trackNode: (src: AudioScheduledSourceNode, onDone?: () => void) => void;
}

function trackAndPlay(
  v: SynthVoiceContext,
  src: AudioScheduledSourceNode,
  startAt: number,
  stopAt: number,
  disconnectNodes: AudioNode[],
): void {
  const safeStart = Math.max(0, startAt);
  const safeStop = Math.max(safeStart + 0.01, stopAt);
  v.activeSources.add(src);
  src.onended = () => {
    v.activeSources.delete(src);
    for (const n of disconnectNodes) {
      try {
        n.disconnect();
      } catch {
        // Already disconnected
      }
    }
  };
  try {
    src.start(safeStart);
    src.stop(safeStop);
  } catch {
    v.activeSources.delete(src);
    for (const n of disconnectNodes) {
      try {
        n.disconnect();
      } catch {
        // Ignore
      }
    }
  }
}

// ============================================================================
// ACOUSTIC & CHAMBER INSTRUMENT VOICES (warm, organic, zero chiptune!)
// ============================================================================

/** Plucked nylon/acoustic guitar note with warm lowpass decay envelope. */
function playGuitarPluck(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur: number,
  gain = 0.09,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(f, at);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sawtooth';
  osc2.frequency.setValueAtTime(f, at);
  const osc2Mix = ctx.createGain();
  osc2Mix.gain.setValueAtTime(0.24, at);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.setValueAtTime(1.1, at);
  lp.frequency.setValueAtTime(Math.min(4200, f * 7.5), at);
  lp.frequency.exponentialRampToValueAtTime(Math.max(260, f * 1.9), at + Math.min(dur, 0.5));

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.007);
  env.gain.exponentialRampToValueAtTime(gain * 0.45, at + 0.09);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc1.connect(lp);
  osc2.connect(osc2Mix);
  osc2Mix.connect(lp);
  lp.connect(env);
  env.connect(out);

  trackAndPlay(v, osc1, at, at + dur + 0.03, [osc1, lp, env]);
  trackAndPlay(v, osc2, at, at + dur + 0.03, [osc2, osc2Mix]);
}

/** Cozy toy-piano / felt-chime note. */
function playToyPiano(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur: number,
  gain = 0.065,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const fund = ctx.createOscillator();
  fund.type = 'sine';
  fund.frequency.setValueAtTime(f, at);

  const over = ctx.createOscillator();
  over.type = 'sine';
  over.frequency.setValueAtTime(f * 2.003, at);
  const overGain = ctx.createGain();
  overGain.gain.setValueAtTime(0.32, at);
  overGain.gain.exponentialRampToValueAtTime(0.02, at + Math.min(dur, 0.28));

  const ping = ctx.createOscillator();
  ping.type = 'triangle';
  ping.frequency.setValueAtTime(f * 3.0, at);
  const pingGain = ctx.createGain();
  pingGain.gain.setValueAtTime(0.08, at);
  pingGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  fund.connect(env);
  over.connect(overGain);
  overGain.connect(env);
  ping.connect(pingGain);
  pingGain.connect(env);
  env.connect(out);

  trackAndPlay(v, fund, at, at + dur + 0.03, [fund, env]);
  trackAndPlay(v, over, at, at + dur + 0.03, [over, overGain]);
  trackAndPlay(v, ping, at, at + 0.1, [ping, pingGain]);
}

/** Gentle whistling flute with subtle vibrato & soft breath attack. */
function playFlute(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur: number,
  gain = 0.085,
  vibrato = true,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f * 0.992, at);
  osc.frequency.exponentialRampToValueAtTime(f, at + 0.035);

  const harm = ctx.createOscillator();
  harm.type = 'sine';
  harm.frequency.setValueAtTime(f * 2, at);
  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.11, at);

  const nodes: AudioNode[] = [osc, harm, harmGain];
  let lfo: OscillatorNode | null = null;
  if (vibrato && dur >= 0.28) {
    lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.1, at);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0, at);
    lfoGain.gain.linearRampToValueAtTime(f * 0.0075, at + Math.min(0.16, dur * 0.45));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    nodes.push(lfo, lfoGain);
  }

  const atk = Math.min(dur * 0.26, 0.055);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + atk);
  env.gain.setValueAtTime(gain * 0.88, Math.max(at + atk, at + dur - 0.06));
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(env);
  harm.connect(harmGain);
  harmGain.connect(env);
  env.connect(out);
  nodes.push(env);

  trackAndPlay(v, osc, at, at + dur + 0.04, nodes);
  trackAndPlay(v, harm, at, at + dur + 0.04, []);
  if (lfo) {
    trackAndPlay(v, lfo, at, at + dur + 0.04, []);
  }

  // Tiny soft breath chiff at onset
  const bSrc = ctx.createBufferSource();
  bSrc.buffer = v.noiseBuffer;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(Math.min(3400, f * 2.2), at);
  bp.Q.setValueAtTime(3.2, at);
  const bGain = ctx.createGain();
  bGain.gain.setValueAtTime(0.0001, at);
  bGain.gain.linearRampToValueAtTime(gain * 0.13, at + 0.02);
  bGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.085);
  bSrc.connect(bp);
  bp.connect(bGain);
  bGain.connect(out);
  trackAndPlay(v, bSrc, at, at + 0.1, [bSrc, bp, bGain]);
}

/** Warm mellow solo clarinet (soft additive odd harmonics — zero harsh square!). */
function playClarinet(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur: number,
  gain = 0.09,
  wobble = false,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  const osc3 = ctx.createOscillator();
  osc3.type = 'sine';
  const osc5 = ctx.createOscillator();
  osc5.type = 'sine';

  if (wobble) {
    // Playful orchard "wobbly" phrasing scoop on entry
    osc1.frequency.setValueAtTime(f * 0.978, at);
    osc1.frequency.exponentialRampToValueAtTime(f, at + 0.055);
    osc3.frequency.setValueAtTime(f * 3 * 0.978, at);
    osc3.frequency.exponentialRampToValueAtTime(f * 3, at + 0.055);
    osc5.frequency.setValueAtTime(f * 5 * 0.978, at);
    osc5.frequency.exponentialRampToValueAtTime(f * 5, at + 0.055);
  } else {
    osc1.frequency.setValueAtTime(f, at);
    osc3.frequency.setValueAtTime(f * 3, at);
    osc5.frequency.setValueAtTime(f * 5, at);
  }

  const g3 = ctx.createGain();
  g3.gain.setValueAtTime(0.28, at);
  const g5 = ctx.createGain();
  g5.gain.setValueAtTime(0.08, at);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(2400, f * 3.8), at);
  lp.Q.setValueAtTime(0.8, at);

  const atk = Math.min(dur * 0.25, 0.048);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + atk);
  env.gain.setValueAtTime(gain * 0.86, Math.max(at + atk, at + dur - 0.055));
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc1.connect(lp);
  osc3.connect(g3);
  g3.connect(lp);
  osc5.connect(g5);
  g5.connect(lp);
  lp.connect(env);
  env.connect(out);

  trackAndPlay(v, osc1, at, at + dur + 0.03, [osc1, lp, env]);
  trackAndPlay(v, osc3, at, at + dur + 0.03, [osc3, g3]);
  trackAndPlay(v, osc5, at, at + dur + 0.03, [osc5, g5]);
}

/** Playful woody bassoon (warm low reed, friendly bouncy character). */
function playBassoon(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur: number,
  gain = 0.11,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(f, at);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sawtooth';
  osc2.frequency.setValueAtTime(f, at);
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.32, at);

  const bp = ctx.createBiquadFilter();
  bp.type = 'lowpass';
  bp.frequency.setValueAtTime(Math.min(1250, f * 5.2), at);
  bp.frequency.exponentialRampToValueAtTime(Math.max(220, f * 2.5), at + dur);
  bp.Q.setValueAtTime(2.2, at);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.018);
  env.gain.setValueAtTime(gain * 0.78, Math.max(at + 0.02, at + dur - 0.045));
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc1.connect(bp);
  osc2.connect(g2);
  g2.connect(bp);
  bp.connect(env);
  env.connect(out);

  trackAndPlay(v, osc1, at, at + dur + 0.03, [osc1, bp, env]);
  trackAndPlay(v, osc2, at, at + dur + 0.03, [osc2, g2]);
}

/** Playful staccato oboe-like reed for bustling bakery melodies. */
function playOboe(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur: number,
  gain = 0.075,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(f, at);

  const formant = ctx.createBiquadFilter();
  formant.type = 'bandpass';
  formant.frequency.setValueAtTime(Math.min(2200, Math.max(900, f * 2.3)), at);
  formant.Q.setValueAtTime(1.8, at);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2600, at);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.014);
  env.gain.exponentialRampToValueAtTime(gain * 0.6, at + dur * 0.55);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(formant);
  formant.connect(lp);
  lp.connect(env);
  env.connect(out);

  trackAndPlay(v, osc, at, at + dur + 0.03, [osc, formant, lp, env]);
}

/** Cozy muted accordion / reed organ chord pad stab. */
function playAccordionChord(
  v: SynthVoiceContext,
  at: number,
  midis: readonly number[],
  dur: number,
  gain = 0.032,
): void {
  const {ctx, out} = v;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1150, at);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.018);
  env.gain.setValueAtTime(gain * 0.72, Math.max(at + 0.02, at + dur - 0.035));
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  lp.connect(env);
  env.connect(out);

  midis.forEach((m, i) => {
    const f = midiToFreq(m);
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f * (i % 2 === 0 ? 0.998 : 1.002), at);
    o.connect(lp);
    trackAndPlay(v, o, at, at + dur + 0.03, i === 0 ? [o, lp, env] : [o]);
  });
}

/** Soft bouncy pizzicato string (strings / cello). */
function playPizzicato(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur = 0.24,
  gain = 0.12,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(f * 1.012, at);
  osc.frequency.exponentialRampToValueAtTime(f, at + 0.022);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(2600, f * 5.2), at);
  lp.frequency.exponentialRampToValueAtTime(Math.max(200, f * 1.6), at + dur);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(lp);
  lp.connect(env);
  env.connect(out);

  trackAndPlay(v, osc, at, at + dur + 0.03, [osc, lp, env]);
}

/** Warm upright plucked acoustic bass. */
function playUprightBass(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur = 0.34,
  gain = 0.16,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f * 1.015, at);
  osc.frequency.exponentialRampToValueAtTime(f, at + 0.025);

  const body = ctx.createOscillator();
  body.type = 'triangle';
  body.frequency.setValueAtTime(f, at);
  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.28, at);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(480, at);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(env);
  body.connect(bodyGain);
  bodyGain.connect(lp);
  lp.connect(env);
  env.connect(out);

  trackAndPlay(v, osc, at, at + dur + 0.03, [osc, env]);
  trackAndPlay(v, body, at, at + dur + 0.03, [body, bodyGain, lp]);
}

/** Clipped upper spiccato strings on playful off-beats. */
function playSpiccatoChord(
  v: SynthVoiceContext,
  at: number,
  midis: readonly number[],
  dur = 0.13,
  gain = 0.04,
): void {
  const {ctx, out} = v;
  const lp = ctx.createBiquadFilter();
  lp.type = 'bandpass';
  lp.frequency.setValueAtTime(1450, at);
  lp.Q.setValueAtTime(0.85, at);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  lp.connect(env);
  env.connect(out);

  midis.forEach((m, i) => {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(midiToFreq(m), at);
    o.connect(lp);
    trackAndPlay(v, o, at, at + dur + 0.025, i === 0 ? [o, lp, env] : [o]);
  });
}

/** Goofy theatrical muted trombone / brass swell for Captain Cake! */
function playMutedTrombone(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur: number,
  gain = 0.09,
  slideFromSemi = 0,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);
  const fStart = slideFromSemi !== 0 ? midiToFreq(midi + slideFromSemi) : f;

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(fStart, at);
  if (slideFromSemi !== 0) {
    osc.frequency.exponentialRampToValueAtTime(f, at + Math.min(0.11, dur * 0.4));
  }

  // Harmon mute bandpass wah character
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(2.6, at);
  bp.frequency.setValueAtTime(Math.max(380, f * 2.2), at);
  bp.frequency.exponentialRampToValueAtTime(Math.max(520, f * 4.2), at + Math.min(0.16, dur * 0.5));
  bp.frequency.exponentialRampToValueAtTime(Math.max(340, f * 2.1), at + dur);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.032);
  env.gain.setValueAtTime(gain * 0.85, Math.max(at + 0.04, at + dur - 0.06));
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(bp);
  bp.connect(env);
  env.connect(out);

  trackAndPlay(v, osc, at, at + dur + 0.03, [osc, bp, env]);
}

/** Bright wooden marimba mallet hit. */
function playMarimba(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur = 0.22,
  gain = 0.075,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f, at);

  const mallet = ctx.createOscillator();
  mallet.type = 'sine';
  mallet.frequency.setValueAtTime(f * 3.98, at);
  const mGain = ctx.createGain();
  mGain.gain.setValueAtTime(0.22, at);
  mGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(env);
  mallet.connect(mGain);
  mGain.connect(env);
  env.connect(out);

  trackAndPlay(v, osc, at, at + dur + 0.02, [osc, env]);
  trackAndPlay(v, mallet, at, at + 0.06, [mallet, mGain]);
}

/** Delicate celesta sparkle note (apple drops / storybook twinkle). */
function playCelesta(
  v: SynthVoiceContext,
  at: number,
  midi: number,
  dur = 0.42,
  gain = 0.048,
): void {
  const {ctx, out} = v;
  const f = midiToFreq(midi);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f, at);

  const chime = ctx.createOscillator();
  chime.type = 'sine';
  chime.frequency.setValueAtTime(f * 2, at);
  const cGain = ctx.createGain();
  cGain.gain.setValueAtTime(0.24, at);
  cGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(env);
  chime.connect(cGain);
  cGain.connect(env);
  env.connect(out);

  trackAndPlay(v, osc, at, at + dur + 0.03, [osc, env]);
  trackAndPlay(v, chime, at, at + 0.22, [chime, cGain]);
}

/** Soft brushed shaker grain. */
function playShaker(
  v: SynthVoiceContext,
  at: number,
  gain = 0.028,
  bright = false,
): void {
  const {ctx, out} = v;
  const src = ctx.createBufferSource();
  src.buffer = v.noiseBuffer;

  const bp = ctx.createBiquadFilter();
  bp.type = 'highpass';
  bp.frequency.setValueAtTime(bright ? 5600 : 4100, at);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, at + (bright ? 0.07 : 0.055));

  src.connect(bp);
  bp.connect(env);
  env.connect(out);

  trackAndPlay(v, src, at, at + 0.085, [src, bp, env]);
}

/** Light brushed snare shuffle (bakery & gentle bounce). */
function playBrushSnare(
  v: SynthVoiceContext,
  at: number,
  gain = 0.038,
): void {
  const {ctx, out} = v;
  const src = ctx.createBufferSource();
  src.buffer = v.noiseBuffer;

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1900, at);
  bp.Q.setValueAtTime(0.9, at);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, at + 0.095);

  src.connect(bp);
  bp.connect(env);
  env.connect(out);

  trackAndPlay(v, src, at, at + 0.11, [src, bp, env]);
}

/** Crisp wooden temple-block / whisk tick. */
function playWoodblock(
  v: SynthVoiceContext,
  at: number,
  pitchHz = 760,
  gain = 0.055,
): void {
  const {ctx, out} = v;
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(pitchHz, at);
  osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.78, at + 0.032);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(pitchHz * 1.15, at);
  bp.Q.setValueAtTime(3.6, at);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.003);
  env.gain.exponentialRampToValueAtTime(0.0001, at + 0.052);

  osc.connect(bp);
  bp.connect(env);
  env.connect(out);

  trackAndPlay(v, osc, at, at + 0.065, [osc, bp, env]);
}

// ============================================================================
// SIX DISTINCT MUSICAL SCORES (step resolution = eighth note = 0.5 beat)
// ============================================================================

type MelodyEvent = readonly [note: number, durBeats: number];

/** 1. Title Screen — Sketchbook Hop Backup (116 BPM, 4/4, F major, 8 bars) */
function scheduleTitleStep(
  v: SynthVoiceContext,
  step: number,
  at: number,
  beatSec: number,
): void {
  const bar = Math.floor(step / 8); // 0..7
  const sub = step % 8; // 0..7 (8th notes in 4/4)

  // Chord progression: F – C/E – Dm7 – Bb | F – Dm7 – Gm7 – C7
  const chords = [
    {bass: N.F3, arp: [N.F4, N.A4, N.C5, N.A4], pad: [N.F4, N.A4, N.C5]},
    {bass: N.E3, arp: [N.G4, N.C5, N.E5, N.C5], pad: [N.E4, N.G4, N.C5]},
    {bass: N.D3, arp: [N.F4, N.A4, N.C5, N.A4], pad: [N.F4, N.A4, N.C5]},
    {bass: N.Bb2, arp: [N.F4, N.Bb4, N.D5, N.Bb4], pad: [N.F4, N.Bb4, N.D5]},
    {bass: N.F3, arp: [N.F4, N.A4, N.C5, N.A4], pad: [N.F4, N.A4, N.C5]},
    {bass: N.D3, arp: [N.F4, N.A4, N.C5, N.A4], pad: [N.F4, N.A4, N.C5]},
    {bass: N.G3, arp: [N.Bb4, N.D5, N.F5, N.D5], pad: [N.F4, N.Bb4, N.D5]},
    {bass: N.C3, arp: [N.E4, N.Bb4, N.C5, N.G4], pad: [N.E4, N.G4, N.Bb4]},
  ] as const;

  const ch = chords[bar];

  // Warm plucked acoustic guitar bass + arpeggio pattern
  if (sub === 0) {
    playGuitarPluck(v, at, ch.bass, beatSec * 1.6, 0.115);
  } else if (sub === 4) {
    playGuitarPluck(v, at, ch.bass + 7 === ch.arp[0] ? ch.bass + 12 : ch.bass + 7, beatSec * 1.2, 0.085);
  }
  if (sub === 1 || sub === 3 || sub === 5 || sub === 7) {
    const arpNote = ch.arp[Math.floor(sub / 2)];
    playGuitarPluck(v, at, arpNote, beatSec * 0.85, 0.068);
  }

  // Cozy toy-piano chord hits on beat 2 & beat 4 (light bounce!)
  if (sub === 2 || sub === 6) {
    ch.pad.forEach((m, i) => {
      playToyPiano(v, at + i * 0.012, m, beatSec * 0.72, 0.036);
    });
  }

  // Gentle brushed shaker on off-beats
  if (sub === 2 || sub === 6) {
    playShaker(v, at, 0.026, true);
  } else if (sub === 3 || sub === 7) {
    playShaker(v, at, 0.014, false);
  }

  // Sunny whistling flute melody (8 bars, welcoming sketchbook tune)
  const melody: Record<number, MelodyEvent> = {
    0: [N.A5, 0.8], 2: [N.G5, 0.45], 3: [N.F5, 0.45], 4: [N.C5, 0.85], 6: [N.F5, 0.8],
    8: [N.G5, 1.3], 11: [N.A5, 0.45], 12: [N.G5, 0.8], 14: [N.E5, 0.75],
    16: [N.F5, 0.8], 18: [N.G5, 0.45], 19: [N.A5, 0.45], 20: [N.D5, 0.85], 22: [N.F5, 0.75],
    24: [N.Bb5, 1.15], 27: [N.A5, 0.45], 28: [N.G5, 0.85], 30: [N.F5, 0.65],
    32: [N.A5, 0.85], 34: [N.Bb5, 0.45], 35: [N.C6, 0.45], 36: [N.A5, 0.8], 38: [N.F5, 0.75],
    40: [N.D5, 0.85], 42: [N.F5, 0.45], 43: [N.A5, 0.45], 44: [N.G5, 0.75], 46: [N.F5, 0.75],
    48: [N.G5, 0.85], 50: [N.A5, 0.45], 51: [N.Bb5, 0.45], 52: [N.D5, 0.9], 54: [N.F5, 0.7],
    56: [N.G5, 1.0], 58: [N.A5, 0.45], 59: [N.G5, 0.45], 60: [N.E5, 0.85], 62: [N.G5, 0.65],
  };
  const note = melody[step];
  if (note) {
    playFlute(v, at, note[0], beatSec * note[1], 0.088, true);
  }
}

/** 2. Practice — The Three Smiling Clouds Backup (95 BPM, 4/4, sparse airy G major, 8 bars) */
function schedulePracticeStep(
  v: SynthVoiceContext,
  step: number,
  at: number,
  beatSec: number,
): void {
  const bar = Math.floor(step / 8); // 0..7
  const sub = step % 8;

  // Sparse airy G – Em7 – Cmaj7 – D6 (x2)
  const chords = [
    {bass: N.G3, pluck: [N.D4, N.B4]},
    {bass: N.E3, pluck: [N.B3, N.G4]},
    {bass: N.C3, pluck: [N.G3, N.E4]},
    {bass: N.D3, pluck: [N.A3, N.Fs4]},
    {bass: N.G3, pluck: [N.D4, N.B4]},
    {bass: N.E3, pluck: [N.B3, N.G4]},
    {bass: N.C3, pluck: [N.G3, N.E4]},
    {bass: N.D3, pluck: [N.A3, N.Fs4]},
  ] as const;

  const ch = chords[bar];

  // Very sparse bouncy pizzicato strings so star chimes ring crystal clear!
  if (sub === 0) {
    playPizzicato(v, at, ch.bass, beatSec * 0.52, 0.135);
  } else if (sub === 2) {
    playPizzicato(v, at, ch.pluck[0], beatSec * 0.38, 0.075);
  } else if (sub === 4) {
    playPizzicato(v, at, ch.bass + 7, beatSec * 0.42, 0.085);
  } else if (sub === 6) {
    playPizzicato(v, at, ch.pluck[1], beatSec * 0.36, 0.072);
  }

  // Curious solo clarinet melody rising in THREE little ascending phrases
  // (like hopping Cloud 1 -> Cloud 2 -> Cloud 3!) then settling gently back to beat 1.
  const clarinetMelody: Record<number, MelodyEvent> = {
    // Phrase 1 (low smiling cloud hop)
    2: [N.G4, 0.48], 4: [N.A4, 0.48], 6: [N.B4, 0.88],
    // Phrase 2 (middle smiling cloud hop)
    18: [N.B4, 0.48], 20: [N.C5, 0.48], 22: [N.D5, 0.92],
    // Phrase 3 (high smiling cloud hop!)
    34: [N.D5, 0.48], 36: [N.E5, 0.48], 38: [N.Fs5, 0.52], 40: [N.G5, 1.35],
    // Gentle settle back down to beat 1
    50: [N.E5, 0.65], 52: [N.D5, 0.65], 56: [N.B4, 0.8], 60: [N.A4, 0.9],
  };
  const m = clarinetMelody[step];
  if (m) {
    playClarinet(v, at, m[0], beatSec * m[1], 0.088, false);
  }

  // Tiny soft celesta sparkle echo after each cloud phrase peak
  if (step === 10 || step === 26 || step === 44) {
    const sparkMidi = step === 10 ? N.B5 : step === 26 ? N.D6 : N.G6;
    playCelesta(v, at, sparkMidi, beatSec * 0.9, 0.025);
  }
}

/** 3. Level 1 — Waving Meadow Backup (118 BPM, 4/4, sunny breezy G major folk, 16-bar A-B) */
function scheduleLevel1Step(
  v: SynthVoiceContext,
  step: number,
  at: number,
  beatSec: number,
): void {
  const bar = Math.floor(step / 8); // 0..15
  const sub = step % 8;

  // A: G – D/F# – Em – C | G – D/F# – Em – C
  // B: C – G – Am7 – D7 | G – C – Am7 – D7
  const chords = [
    {bass: N.G3, alt: N.D3, hi: [N.B4, N.D5, N.G5]},
    {bass: N.Fs3, alt: N.D3, hi: [N.A4, N.D5, N.Fs5]},
    {bass: N.E3, alt: N.B3, hi: [N.G4, N.B4, N.E5]},
    {bass: N.C3, alt: N.G3, hi: [N.G4, N.C5, N.E5]},
    {bass: N.G3, alt: N.D3, hi: [N.B4, N.D5, N.G5]},
    {bass: N.Fs3, alt: N.D3, hi: [N.A4, N.D5, N.Fs5]},
    {bass: N.E3, alt: N.B3, hi: [N.G4, N.B4, N.E5]},
    {bass: N.C3, alt: N.G3, hi: [N.G4, N.C5, N.E5]},
    // B section
    {bass: N.C3, alt: N.G3, hi: [N.G4, N.C5, N.E5]},
    {bass: N.G3, alt: N.D3, hi: [N.B4, N.D5, N.G5]},
    {bass: N.A3, alt: N.E3, hi: [N.G4, N.C5, N.E5]},
    {bass: N.D3, alt: N.A3, hi: [N.Fs4, N.C5, N.D5]},
    {bass: N.G3, alt: N.D3, hi: [N.B4, N.D5, N.G5]},
    {bass: N.C3, alt: N.G3, hi: [N.G4, N.C5, N.E5]},
    {bass: N.A3, alt: N.E3, hi: [N.G4, N.C5, N.E5]},
    {bass: N.D3, alt: N.A3, hi: [N.Fs4, N.C5, N.D5]},
  ] as const;

  const ch = chords[bar];

  // Alternating folk guitar bass / chord bounce
  if (sub === 0) {
    playGuitarPluck(v, at, ch.bass, beatSec * 0.9, 0.11);
  } else if (sub === 2 || sub === 6) {
    playGuitarPluck(v, at, ch.hi[0], beatSec * 0.52, 0.056);
    playGuitarPluck(v, at + 0.01, ch.hi[1], beatSec * 0.5, 0.048);
  } else if (sub === 4) {
    playGuitarPluck(v, at, ch.alt, beatSec * 0.85, 0.095);
  }

  // Bright wooden marimba counter-notes skipping along
  if (sub === 1 || sub === 5) {
    playMarimba(v, at, ch.hi[sub === 1 ? 0 : 2] - 12, beatSec * 0.42, 0.052);
  } else if (sub === 3 && bar % 2 === 1) {
    playMarimba(v, at, ch.hi[1] - 12, beatSec * 0.36, 0.045);
  } else if (sub === 7 && bar % 4 === 3) {
    playMarimba(v, at, ch.hi[0], beatSec * 0.34, 0.042);
  }

  // Light brushed shaker / tambourine pulse
  if (sub % 2 === 0) {
    playShaker(v, at, sub === 0 || sub === 4 ? 0.018 : 0.026, sub === 2 || sub === 6);
  } else if (sub === 7) {
    playShaker(v, at, 0.015, true);
  }

  // Breezy hopping flute melody with playful dotted-eighth feel (A-B 16-bar loop)
  const melody: Record<number, MelodyEvent> = {
    // A1
    0: [N.G5, 0.72], 2: [N.B5, 0.48], 3: [N.A5, 0.45], 4: [N.G5, 0.65], 6: [N.D5, 0.75],
    8: [N.Fs5, 0.72], 10: [N.A5, 0.48], 11: [N.G5, 0.45], 12: [N.Fs5, 0.7], 14: [N.D5, 0.65],
    16: [N.E5, 0.72], 18: [N.G5, 0.48], 19: [N.Fs5, 0.45], 20: [N.E5, 0.68], 22: [N.B4, 0.7],
    24: [N.C5, 0.72], 26: [N.E5, 0.55], 28: [N.G5, 0.85], 30: [N.Fs5, 0.6],
    // A2
    32: [N.G5, 0.72], 34: [N.B5, 0.48], 35: [N.C6, 0.45], 36: [N.B5, 0.68], 38: [N.G5, 0.72],
    40: [N.A5, 0.72], 42: [N.Fs5, 0.48], 43: [N.G5, 0.45], 44: [N.A5, 0.75], 46: [N.D5, 0.65],
    48: [N.E5, 0.72], 50: [N.G5, 0.48], 51: [N.A5, 0.45], 52: [N.B5, 0.7], 54: [N.G5, 0.65],
    56: [N.E5, 0.72], 58: [N.G5, 0.52], 60: [N.A5, 0.85], 62: [N.G5, 0.55],
    // B1 (higher meadow breeze!)
    64: [N.E5, 0.65], 66: [N.G5, 0.48], 67: [N.C6, 0.52], 68: [N.B5, 0.72], 70: [N.G5, 0.65],
    72: [N.D5, 0.68], 74: [N.G5, 0.48], 75: [N.B5, 0.5], 76: [N.A5, 0.75], 78: [N.G5, 0.6],
    80: [N.C5, 0.65], 82: [N.E5, 0.48], 83: [N.G5, 0.5], 84: [N.A5, 0.7], 86: [N.E5, 0.65],
    88: [N.Fs5, 0.75], 90: [N.G5, 0.48], 91: [N.A5, 0.48], 92: [N.D5, 0.85], 94: [N.Fs5, 0.55],
    // B2 (cadence home to G)
    96: [N.G5, 0.68], 98: [N.B5, 0.48], 99: [N.D6, 0.52], 100: [N.B5, 0.72], 102: [N.G5, 0.62],
    104: [N.E5, 0.68], 106: [N.G5, 0.48], 107: [N.C6, 0.52], 108: [N.B5, 0.7], 110: [N.A5, 0.6],
    112: [N.G5, 0.65], 114: [N.E5, 0.48], 115: [N.C5, 0.48], 116: [N.E5, 0.75], 118: [N.G5, 0.6],
    120: [N.Fs5, 0.7], 122: [N.A5, 0.55], 124: [N.G5, 0.72], 126: [N.Fs5, 0.55],
  };
  const note = melody[step];
  if (note) {
    playFlute(v, at, note[0], beatSec * note[1], 0.082, true);
  }
}

/** 4. Level 2 — The Wobbly Orchard Backup (108 BPM, 3/4 waltz, D major, 16 bars) */
function scheduleLevel2Step(
  v: SynthVoiceContext,
  step: number,
  at: number,
  beatSec: number,
): void {
  const bar = Math.floor(step / 6); // 0..15 (6 eighth notes per 3/4 bar)
  const sub = step % 6;

  // D – A7/C# – Bm – G | Em7 – A7 – D – A7 (x2)
  const chords = [
    {bass: N.D3, hop: [N.Fs4, N.A4]},
    {bass: N.Cs3, hop: [N.G4, N.A4]},
    {bass: N.B2, hop: [N.Fs4, N.D5]},
    {bass: N.G3, hop: [N.G4, N.B4]},
    {bass: N.E3, hop: [N.G4, N.B4]},
    {bass: N.A2, hop: [N.G4, N.Cs5]},
    {bass: N.D3, hop: [N.Fs4, N.A4]},
    {bass: N.A2, hop: [N.G4, N.Cs5]},
  ] as const;

  const ch = chords[bar % 8];

  // Classic playful 3/4 waltz oom-pah-pah:
  // Beat 1: bouncy pizzicato cello bass
  // Beats 2 & 3: warm acoustic guitar chord hops!
  if (sub === 0) {
    playPizzicato(v, at, ch.bass, beatSec * 0.65, 0.145);
  } else if (sub === 2 || sub === 4) {
    playGuitarPluck(v, at, ch.hop[0], beatSec * 0.62, 0.058);
    playGuitarPluck(v, at + 0.015, ch.hop[1], beatSec * 0.58, 0.052);
  }

  // Gentle sparkling celesta "apple drop" notes near bar ends
  if (sub === 5 && bar % 2 === 1) {
    const dropNotes = [N.Fs6, N.E6, N.D6, N.A5];
    playCelesta(v, at, dropNotes[Math.floor(bar / 2) % dropNotes.length], beatSec * 0.9, 0.032);
  }

  // Quirky clarinet melody (bars 0..7) & duet with friendly bassoon (bars 8..15)
  const clarinet: Record<number, MelodyEvent> = {
    // First 8 bars: quirky wobbly waltz lead
    0: [N.Fs5, 1.4], 3: [N.G5, 0.45], 4: [N.A5, 0.85],
    6: [N.G5, 1.4], 9: [N.Fs5, 0.45], 10: [N.E5, 0.85],
    12: [N.D5, 0.9], 14: [N.Fs5, 0.9], 16: [N.B4, 0.9],
    18: [N.G5, 1.4], 21: [N.Fs5, 0.45], 22: [N.E5, 0.8],
    24: [N.B4, 0.9], 26: [N.D5, 0.9], 28: [N.G5, 0.9],
    30: [N.A5, 1.35], 33: [N.G5, 0.45], 34: [N.E5, 0.8],
    36: [N.Fs5, 1.9], 40: [N.D5, 0.8],
    42: [N.E5, 1.35], 46: [N.A4, 0.75],
    // Second 8 bars: higher playful call-and-response with bassoon
    48: [N.A5, 0.9], 50: [N.Fs5, 0.9], 52: [N.D5, 0.9],
    54: [N.E5, 1.35], 58: [N.G5, 0.85],
    60: [N.Fs5, 0.9], 62: [N.D5, 0.9], 64: [N.B4, 0.9],
    66: [N.G5, 0.9], 68: [N.A5, 0.9], 70: [N.B5, 0.9],
    72: [N.G5, 1.35], 76: [N.E5, 0.85],
    78: [N.A5, 0.9], 80: [N.G5, 0.9], 82: [N.Cs5, 0.9],
    84: [N.D5, 1.9], 88: [N.Fs5, 0.85],
    90: [N.E5, 1.35], 94: [N.Cs5, 0.8],
  };
  const cm = clarinet[step];
  if (cm) {
    playClarinet(v, at, cm[0], beatSec * cm[1], 0.082, true);
  }

  // Friendly wobbly bassoon counter-melody (subtle in bars 0..7, playful duet in bars 8..15!)
  const bassoon: Record<number, MelodyEvent> = {
    12: [N.D4, 0.8], 16: [N.Fs4, 0.8],
    36: [N.D4, 1.2], 42: [N.A3, 0.8], 44: [N.Cs4, 0.8],
    48: [N.Fs4, 0.8], 52: [N.A4, 0.8],
    56: [N.G4, 0.8], 58: [N.E4, 0.8],
    62: [N.D4, 0.8], 64: [N.Fs4, 0.8],
    68: [N.D4, 0.8], 70: [N.B3, 0.8],
    74: [N.E4, 0.8], 76: [N.G4, 0.8],
    80: [N.E4, 0.8], 82: [N.A3, 0.8],
    86: [N.A3, 0.8], 88: [N.D4, 0.8],
    92: [N.Cs4, 0.8], 94: [N.A3, 0.8],
  };
  const bm = bassoon[step];
  if (bm) {
    playBassoon(v, at, bm[0], beatSec * bm[1], 0.072);
  }
}

/** 5. Level 3 — Crumb Trail Bakery Backup (124 BPM, 4/4 bustling trot, C major, 16 bars) */
function scheduleLevel3Step(
  v: SynthVoiceContext,
  step: number,
  at: number,
  beatSec: number,
): void {
  const bar = Math.floor(step / 8); // 0..15
  const sub = step % 8;

  // A: C – G7/B – Am – F | Dm7 – G7 – C – G7
  // B: Em7 – A7 – Dm7 – G7 | Em7 – A7 – Dm7 – G7
  const chords = [
    {walk: [N.C3, N.E3, N.G3, N.E3], pad: [N.E4, N.G4, N.C5]},
    {walk: [N.B2, N.D3, N.G3, N.D3], pad: [N.F4, N.G4, N.B4]},
    {walk: [N.A2, N.C3, N.E3, N.C3], pad: [N.E4, N.A4, N.C5]},
    {walk: [N.F3, N.A3, N.C3, N.A3], pad: [N.F4, N.A4, N.C5]},
    {walk: [N.D3, N.F3, N.A3, N.F3], pad: [N.F4, N.A4, N.C5]},
    {walk: [N.G3, N.F3, N.D3, N.B2], pad: [N.F4, N.G4, N.B4]},
    {walk: [N.C3, N.E3, N.G3, N.E3], pad: [N.E4, N.G4, N.C5]},
    {walk: [N.G3, N.D3, N.F3, N.D3], pad: [N.F4, N.G4, N.B4]},
    // B section (playful harmonic turns!)
    {walk: [N.E3, N.G3, N.B3, N.G3], pad: [N.E4, N.G4, N.B4]},
    {walk: [N.A2, N.Cs3, N.E3, N.G3], pad: [N.G4, N.A4, N.Cs5]},
    {walk: [N.D3, N.F3, N.A3, N.F3], pad: [N.F4, N.A4, N.C5]},
    {walk: [N.G3, N.B2, N.D3, N.F3], pad: [N.F4, N.G4, N.B4]},
    {walk: [N.E3, N.G3, N.B3, N.G3], pad: [N.E4, N.G4, N.B4]},
    {walk: [N.A2, N.Cs3, N.E3, N.G3], pad: [N.G4, N.A4, N.Cs5]},
    {walk: [N.D3, N.F3, N.A3, N.A2], pad: [N.F4, N.A4, N.C5]},
    {walk: [N.G3, N.F3, N.D3, N.B2], pad: [N.F4, N.G4, N.B4]},
  ] as const;

  const ch = chords[bar];

  // Warm upright plucked bass walk on every beat!
  if (sub % 2 === 0) {
    playUprightBass(v, at, ch.walk[sub / 2], beatSec * 0.72, 0.145);
  }

  // Ticking woodblock / whisk rhythm (evoking conveyor belt & flour mill!)
  if (sub === 0) {
    playWoodblock(v, at, 880, 0.044);
  } else if (sub === 2 || sub === 6) {
    playWoodblock(v, at, 1140, 0.036);
  } else if (sub === 4) {
    playWoodblock(v, at, 840, 0.04);
  } else if (sub === 7) {
    playWoodblock(v, at, 1280, 0.025);
  }

  // Light brushed snare shuffle on beats 2 & 4
  if (sub === 2 || sub === 6) {
    playBrushSnare(v, at, 0.028);
  }

  // Cozy muted accordion/reed-organ off-beat stabs
  if (sub === 2 || sub === 6) {
    playAccordionChord(v, at, ch.pad, beatSec * 0.42, 0.028);
  }

  // Bouncy staccato oboe melody rising like dough!
  const oboe: Record<number, MelodyEvent> = {
    // A1
    0: [N.E5, 0.42], 1: [N.G5, 0.42], 2: [N.C6, 0.55], 4: [N.B5, 0.42], 5: [N.A5, 0.42], 6: [N.G5, 0.55],
    8: [N.F5, 0.42], 9: [N.G5, 0.42], 10: [N.A5, 0.55], 12: [N.G5, 0.48], 14: [N.D5, 0.65],
    16: [N.E5, 0.42], 17: [N.F5, 0.42], 18: [N.G5, 0.52], 20: [N.A5, 0.48], 22: [N.E5, 0.62],
    24: [N.F5, 0.45], 26: [N.A5, 0.48], 28: [N.C6, 0.72], 30: [N.A5, 0.48],
    // A2
    32: [N.D5, 0.42], 33: [N.F5, 0.42], 34: [N.A5, 0.55], 36: [N.G5, 0.48], 38: [N.F5, 0.52],
    40: [N.E5, 0.42], 41: [N.G5, 0.42], 42: [N.B5, 0.52], 44: [N.D5, 0.48], 46: [N.F5, 0.58],
    48: [N.E5, 0.48], 50: [N.G5, 0.48], 52: [N.C6, 0.78], 54: [N.G5, 0.48],
    56: [N.D5, 0.48], 58: [N.F5, 0.48], 60: [N.G5, 0.62], 62: [N.B4, 0.5],
    // B1 (playful rising dough turns!)
    64: [N.G5, 0.45], 66: [N.B5, 0.48], 68: [N.E5, 0.45], 70: [N.G5, 0.55],
    72: [N.A5, 0.45], 74: [N.G5, 0.42], 75: [N.E5, 0.42], 76: [N.Cs5, 0.52], 78: [N.A4, 0.55],
    80: [N.D5, 0.45], 82: [N.F5, 0.45], 84: [N.A5, 0.55], 86: [N.F5, 0.48],
    88: [N.G5, 0.45], 90: [N.F5, 0.45], 92: [N.D5, 0.58], 94: [N.G4, 0.55],
    // B2
    96: [N.B4, 0.42], 97: [N.E5, 0.42], 98: [N.G5, 0.55], 100: [N.B5, 0.48], 102: [N.G5, 0.52],
    104: [N.Cs5, 0.45], 106: [N.E5, 0.45], 108: [N.A5, 0.68], 110: [N.G5, 0.45],
    112: [N.F5, 0.42], 113: [N.G5, 0.42], 114: [N.A5, 0.52], 116: [N.C6, 0.58], 118: [N.A5, 0.45],
    120: [N.G5, 0.48], 122: [N.F5, 0.48], 124: [N.D5, 0.58], 126: [N.E5, 0.5],
  };
  const om = oboe[step];
  if (om) {
    playOboe(v, at, om[0], beatSec * om[1], 0.068);
  }
}

/** 6. Level 4 — Captain Cake Battle Backup (132 BPM, 4/4 theatrical march, D minor, 16 bars) */
function scheduleLevel4Step(
  v: SynthVoiceContext,
  step: number,
  at: number,
  beatSec: number,
): void {
  const bar = Math.floor(step / 8); // 0..15
  const sub = step % 8;

  // A: Dm – Dm/C – Bb – A7 | Gm – Dm – Bb – A7
  // B: Gm – Dm – E7 – A7   | Dm – Gm – Bb – A7
  const chords = [
    {root: N.D3, fifth: N.A3, spiccato: [N.F4, N.A4, N.D5]},
    {root: N.C3, fifth: N.G3, spiccato: [N.F4, N.A4, N.D5]},
    {root: N.Bb2, fifth: N.F3, spiccato: [N.F4, N.Bb4, N.D5]},
    {root: N.A2, fifth: N.E3, spiccato: [N.G4, N.A4, N.Cs5]},
    {root: N.G3, fifth: N.D3, spiccato: [N.G4, N.Bb4, N.D5]},
    {root: N.D3, fifth: N.A3, spiccato: [N.F4, N.A4, N.D5]},
    {root: N.Bb2, fifth: N.F3, spiccato: [N.F4, N.Bb4, N.D5]},
    {root: N.A2, fifth: N.E3, spiccato: [N.G4, N.A4, N.Cs5]},
    // B section (dramatic comedic bridge!)
    {root: N.G3, fifth: N.D3, spiccato: [N.G4, N.Bb4, N.D5]},
    {root: N.D3, fifth: N.A3, spiccato: [N.F4, N.A4, N.D5]},
    {root: N.E3, fifth: N.B3, spiccato: [N.Gs4, N.B4, N.D5]},
    {root: N.A2, fifth: N.E3, spiccato: [N.G4, N.A4, N.Cs5]},
    {root: N.D3, fifth: N.A3, spiccato: [N.F4, N.A4, N.D5]},
    {root: N.G3, fifth: N.D3, spiccato: [N.G4, N.Bb4, N.D5]},
    {root: N.Bb2, fifth: N.F3, spiccato: [N.F4, N.Bb4, N.D5]},
    {root: N.A2, fifth: N.E3, spiccato: [N.G4, N.A4, N.Cs5]},
  ] as const;

  const ch = chords[bar];

  // Signature THREE-ACCENT march phrase: beats 1, 2, 3, REST on beat 4!
  if (sub === 0 || sub === 2 || sub === 4) {
    const bassNote = sub === 2 ? ch.fifth : ch.root;
    playBassoon(v, at, bassNote, beatSec * 0.48, sub === 0 ? 0.13 : 0.105);
    playPizzicato(v, at, bassNote, beatSec * 0.42, 0.105);
    // Dry wooden temple-block / rim march tap
    playWoodblock(v, at, sub === 0 ? 640 : 780, sub === 0 ? 0.055 : 0.042);
  } else if (sub === 1 || sub === 3 || sub === 5) {
    // Clipped upper spiccato strings on off-beats!
    playSpiccatoChord(v, at, ch.spiccato, beatSec * 0.28, 0.04);
  }
  // Beat 4 (sub 6, 7): playful comedic rest (occasional rim pickup on turnarounds)
  if (sub === 7 && (bar === 3 || bar === 7 || bar === 11 || bar === 15)) {
    playWoodblock(v, at, 920, 0.038);
  }

  // Goofy theatrical muted trombone / brass swells (playful, silly, never harsh!)
  const trombone: Record<number, readonly [number, number, number]> = {
    // [midi, durBeats, slideFromSemi]
    0: [N.D4, 0.72, 0], 2: [N.F4, 0.58, 0], 4: [N.A4, 0.65, -2],
    8: [N.A4, 0.7, 0], 10: [N.F4, 0.58, 0], 12: [N.D4, 0.65, 1],
    16: [N.Bb4, 0.75, -1], 18: [N.A4, 0.55, 0], 20: [N.G4, 0.65, 0],
    24: [N.A4, 1.15, -2], 28: [N.E4, 0.75, 0],

    32: [N.Bb4, 0.68, 0], 34: [N.A4, 0.55, 0], 36: [N.G4, 0.68, 0],
    40: [N.F4, 0.68, 0], 42: [N.E4, 0.55, 0], 44: [N.D4, 0.72, 0],
    48: [N.D4, 0.58, 0], 50: [N.F4, 0.58, 0], 52: [N.Bb4, 0.72, -1],
    56: [N.A4, 0.95, 2], 60: [N.Cs4, 0.7, 0],

    // B section: dramatic eyebrows-raised tiptoe swells!
    64: [N.G4, 0.72, -1], 66: [N.Bb4, 0.58, 0], 68: [N.D5, 0.65, 0],
    72: [N.A4, 0.7, 0], 74: [N.F4, 0.58, 0], 76: [N.D4, 0.68, 0],
    80: [N.Gs4, 0.75, -1], 82: [N.B4, 0.55, 0], 84: [N.D5, 0.68, 0],
    88: [N.Cs5, 0.92, -1], 92: [N.A4, 0.68, 0],

    96: [N.D4, 0.48, 0], 98: [N.F4, 0.48, 0], 100: [N.A4, 0.68, 0],
    104: [N.Bb4, 0.58, 0], 106: [N.A4, 0.52, 0], 108: [N.G4, 0.65, 0],
    112: [N.F4, 0.58, 0], 114: [N.G4, 0.52, 0], 116: [N.Bb4, 0.68, -2],
    120: [N.A4, 0.9, 1], 124: [N.E4, 0.65, 0],
  };
  const tm = trombone[step];
  if (tm) {
    playMutedTrombone(v, at, tm[0], beatSec * tm[1], 0.088, tm[2]);
  }
}

/** 7. Star Town — Sunny Strolling Village Theme (112 BPM, 4/4, warm C major, 16-bar A-B loop) */
function scheduleStarTownStep(
  v: SynthVoiceContext,
  step: number,
  at: number,
  beatSec: number,
): void {
  const bar = Math.floor(step / 8); // 0..15 (8 eighth notes per 4/4 bar)
  const sub = step % 8;

  // A: C – G/B – Am7 – F | Dm7 – G7 – C – G7
  // B: F – Em7 – Dm7 – C | F – C/E – Dm7 – G7
  const chords = [
    {bass: N.C3, fifth: N.G3, pluck: [N.E4, N.G4, N.C5]},
    {bass: N.B2, fifth: N.G3, pluck: [N.D4, N.G4, N.B4]},
    {bass: N.A2, fifth: N.E3, pluck: [N.E4, N.A4, N.C5]},
    {bass: N.F3, fifth: N.C3, pluck: [N.F4, N.A4, N.C5]},
    {bass: N.D3, fifth: N.A3, pluck: [N.F4, N.A4, N.C5]},
    {bass: N.G3, fifth: N.D3, pluck: [N.F4, N.G4, N.B4]},
    {bass: N.C3, fifth: N.G3, pluck: [N.E4, N.G4, N.C5]},
    {bass: N.G3, fifth: N.D3, pluck: [N.F4, N.G4, N.B4]},
    // B section (cozy window-shopping breeze!)
    {bass: N.F3, fifth: N.C3, pluck: [N.F4, N.A4, N.C5]},
    {bass: N.E3, fifth: N.B2, pluck: [N.G4, N.B4, N.E5]},
    {bass: N.D3, fifth: N.A3, pluck: [N.F4, N.A4, N.C5]},
    {bass: N.C3, fifth: N.G3, pluck: [N.E4, N.G4, N.C5]},
    {bass: N.F3, fifth: N.C3, pluck: [N.F4, N.A4, N.C5]},
    {bass: N.E3, fifth: N.C3, pluck: [N.G4, N.C5, N.E5]},
    {bass: N.D3, fifth: N.A3, pluck: [N.F4, N.A4, N.C5]},
    {bass: N.G3, fifth: N.D3, pluck: [N.F4, N.G4, N.B4]},
  ] as const;

  const ch = chords[bar];

  // Cozy acoustic pizzicato walking bass (beats 1 & 3) + light guitar comp (beats 2 & 4)
  if (sub === 0) {
    playPizzicato(v, at, ch.bass, beatSec * 0.68, 0.125);
  } else if (sub === 4) {
    playPizzicato(v, at, ch.fifth, beatSec * 0.62, 0.102);
  } else if (sub === 2 || sub === 6) {
    playGuitarPluck(v, at, ch.pluck[0], beatSec * 0.62, 0.048);
    playGuitarPluck(v, at + 0.012, ch.pluck[1], beatSec * 0.58, 0.042);
  } else if (sub === 3 || sub === 7) {
    playGuitarPluck(v, at, ch.pluck[2], beatSec * 0.42, 0.028);
  }

  // Gentle sunny shaker brush pulse
  if (sub === 2 || sub === 6) {
    playShaker(v, at, 0.02, true);
  } else if (sub === 4) {
    playShaker(v, at, 0.013, false);
  }

  // Cheerful marimba / kalimba village strolling melody
  const marimba: Record<number, MelodyEvent> = {
    // A1
    0: [N.E5, 0.72], 2: [N.G5, 0.58], 4: [N.A5, 0.68], 6: [N.G5, 0.6],
    8: [N.F5, 0.68], 10: [N.D5, 0.58], 12: [N.G5, 0.85], 15: [N.F5, 0.45],
    16: [N.E5, 0.72], 18: [N.C5, 0.58], 20: [N.E5, 0.68], 22: [N.G5, 0.58],
    24: [N.A5, 0.9], 27: [N.G5, 0.48], 28: [N.F5, 0.68], 30: [N.E5, 0.55],
    // A2
    32: [N.D5, 0.7], 34: [N.F5, 0.58], 36: [N.A5, 0.7], 38: [N.F5, 0.55],
    40: [N.G5, 0.7], 42: [N.F5, 0.55], 44: [N.E5, 0.72], 46: [N.D5, 0.58],
    48: [N.C5, 0.78], 50: [N.E5, 0.55], 52: [N.G5, 0.82], 54: [N.C6, 0.62],
    56: [N.B5, 0.78], 58: [N.A5, 0.5], 60: [N.G5, 0.85], 62: [N.D5, 0.52],
    // B1 (warm sunlit breeze outside the boutiques!)
    64: [N.A5, 0.78], 66: [N.C6, 0.58], 68: [N.A5, 0.68], 70: [N.F5, 0.58],
    72: [N.G5, 0.78], 74: [N.B5, 0.58], 76: [N.G5, 0.68], 78: [N.E5, 0.58],
    80: [N.F5, 0.7], 82: [N.A5, 0.55], 84: [N.D5, 0.72], 86: [N.F5, 0.55],
    88: [N.E5, 0.82], 90: [N.G5, 0.55], 92: [N.C6, 0.88], 94: [N.G5, 0.52],
    // B2 (sweet turnaround back to beat 1)
    96: [N.A5, 0.72], 98: [N.G5, 0.52], 100: [N.F5, 0.68], 102: [N.A5, 0.55],
    104: [N.G5, 0.78], 106: [N.E5, 0.55], 108: [N.C5, 0.72], 110: [N.G5, 0.55],
    112: [N.F5, 0.7], 114: [N.E5, 0.52], 116: [N.D5, 0.68], 118: [N.F5, 0.55],
    120: [N.G5, 0.9], 122: [N.F5, 0.5], 124: [N.D5, 0.65], 126: [N.G4, 0.55],
  };
  const mm = marimba[step];
  if (mm) {
    playMarimba(v, at, mm[0], beatSec * mm[1], 0.068);
  }

  // Gentle whistling flute countermelody echoing on bars 4–7 and 10–15
  const flute: Record<number, MelodyEvent> = {
    32: [N.F5, 1.3], 36: [N.A5, 1.2],
    40: [N.B5, 1.1], 44: [N.G5, 1.1],
    48: [N.G5, 1.3], 52: [N.E5, 1.2],
    56: [N.G5, 1.4], 60: [N.F5, 0.9],
    80: [N.A5, 1.25], 84: [N.F5, 1.0],
    88: [N.G5, 1.3], 92: [N.E5, 1.1],
    96: [N.C6, 1.2], 100: [N.A5, 1.0],
    104: [N.G5, 1.25], 108: [N.E5, 1.1],
    112: [N.A5, 1.2], 116: [N.F5, 1.1],
    120: [N.B5, 1.25], 124: [N.G5, 0.95],
  };
  const fm = flute[step];
  if (fm) {
    playFlute(v, at, fm[0], beatSec * fm[1], 0.056, true);
  }

  // Soft twinkling celesta glints at phrase peaks (like little shop-window stars!)
  if (step === 24 || step === 54 || step === 92 || step === 120) {
    playCelesta(v, at, step === 24 ? N.C6 : step === 54 ? N.E6 : step === 92 ? N.G6 : N.D6, beatSec * 0.95, 0.028);
  }
}

// ============================================================================
// DRIFT-FREE LOOKAHEAD SCHEDULER ENGINE
// ============================================================================

export class BuiltInMusicEngine {
  private ctx: AudioContext | null = null;
  private destination: AudioNode | null = null;
  private chamberBus: {input: GainNode; cleanup: () => void} | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeSources = new Set<AudioScheduledSourceNode>();

  private activeTrack: BuiltInTrackId | null = null;
  private playing = false;
  private timerId: number | null = null;
  private nextStepTime = 0;
  private nextStepIndex = 0;

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.max(1, Math.floor(ctx.sampleRate * 0.6));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public getActiveTrack(): BuiltInTrackId | null {
    return this.activeTrack;
  }

  public start(
    ctx: AudioContext,
    destination: AudioNode,
    track: BuiltInTrackId,
    options?: {restart?: boolean},
  ): boolean {
    if (!ctx || ctx.state === 'closed') return false;

    const restart = options?.restart ?? false;
    const sameTrack = this.activeTrack === track;
    if (this.playing && sameTrack && !restart && this.ctx === ctx && this.destination === destination) {
      return true;
    }

    const preserveStep = this.activeTrack === track && !restart ? this.nextStepIndex : 0;
    this.stop();

    this.ctx = ctx;
    this.destination = destination;
    this.chamberBus = createChamberBus(ctx, destination);
    this.activeTrack = track;
    this.playing = true;
    this.nextStepIndex = preserveStep;
    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    this.nextStepTime = now + 0.03;

    this.scheduleAhead();
    if (typeof window !== 'undefined') {
      this.timerId = window.setInterval(() => {
        this.scheduleAhead();
      }, SCHEDULE_INTERVAL_MS);
    }
    return true;
  }

  public stop(): void {
    this.playing = false;
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    const ctx = this.ctx;
    const now =
      ctx && Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    for (const src of Array.from(this.activeSources)) {
      try {
        src.onended = null;
        src.stop(now);
      } catch {
        // Already stopped
      }
      try {
        src.disconnect();
      } catch {
        // Already disconnected
      }
    }
    this.activeSources.clear();
    if (this.chamberBus) {
      this.chamberBus.cleanup();
      this.chamberBus = null;
    }
    this.destination = null;
  }

  public clearTrack(): void {
    this.stop();
    this.activeTrack = null;
    this.nextStepIndex = 0;
  }

  private scheduleAhead(): void {
    if (!this.playing || !this.ctx || !this.chamberBus || !this.activeTrack) {
      return;
    }
    const ctx = this.ctx;
    if (ctx.state === 'closed') {
      this.stop();
      return;
    }
    // Pause scheduling safely while iOS Safari context is suspended/interrupted
    if (ctx.state !== 'running') {
      return;
    }

    const info = BUILT_IN_TRACK_INFO[this.activeTrack];
    const beatSec = 60 / info.bpm;
    const stepSec = beatSec * 0.5; // eighth-note grid
    const totalSteps = info.bars * info.beatsPerBar * 2;
    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;

    // Catch up cleanly without burst-firing after tab sleep / interruption
    if (this.nextStepTime < now - 0.15) {
      this.nextStepTime = now + 0.03;
    }

    const voiceCtx: SynthVoiceContext = {
      ctx,
      out: this.chamberBus.input,
      noiseBuffer: this.getNoiseBuffer(ctx),
      activeSources: this.activeSources,
      trackNode: () => {},
    };

    while (this.nextStepTime < now + LOOKAHEAD_SEC) {
      const stepIdx = ((this.nextStepIndex % totalSteps) + totalSteps) % totalSteps;
      const at = Math.max(0, this.nextStepTime);

      switch (this.activeTrack) {
        case 'title':
          scheduleTitleStep(voiceCtx, stepIdx, at, beatSec);
          break;
        case 'practice':
          schedulePracticeStep(voiceCtx, stepIdx, at, beatSec);
          break;
        case 'level1':
          scheduleLevel1Step(voiceCtx, stepIdx, at, beatSec);
          break;
        case 'level2':
          scheduleLevel2Step(voiceCtx, stepIdx, at, beatSec);
          break;
        case 'level3':
          scheduleLevel3Step(voiceCtx, stepIdx, at, beatSec);
          break;
        case 'level4':
          scheduleLevel4Step(voiceCtx, stepIdx, at, beatSec);
          break;
        case 'starTown':
          scheduleStarTownStep(voiceCtx, stepIdx, at, beatSec);
          break;
      }

      this.nextStepIndex = (this.nextStepIndex + 1) % totalSteps;
      this.nextStepTime += stepSec;
    }
  }
}
