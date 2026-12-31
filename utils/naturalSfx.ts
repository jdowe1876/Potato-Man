// tslint:disable
/* eslint-disable */
import {gameAudio} from './helper';

// ============================================================================
// utils/naturalSfx.ts — Lightweight procedural sketchbook SFX helper
// Zero external files, zero competing AudioContexts.
// Strictly reuses gameAudio's existing tap-unlocked AudioContext & sfxMaster bus.
// ============================================================================

export type LandingSurface = 'wood' | 'concrete' | 'ground';

interface VoiceHandle {
  stop: () => void;
}

const MAX_ACTIVE_VOICES = 7;

class NaturalSfxEngine {
  private cachedCtx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastPlayedMs = new Map<string, number>();
  private activeVoices = new Set<VoiceHandle>();
  private muteUnsubscribed = false;

  constructor() {
    this.ensureMuteSubscription();
  }

  private ensureMuteSubscription(): void {
    if (this.muteUnsubscribed) return;
    if (typeof gameAudio.onMuteChange === 'function') {
      gameAudio.onMuteChange((muted) => {
        if (muted) {
          this.stopAll();
        }
      });
      this.muteUnsubscribed = true;
    }
  }

  private isMuted(): boolean {
    if (typeof gameAudio.isSfxMuted === 'function') {
      return gameAudio.isSfxMuted();
    }
    return gameAudio.getMuteState();
  }

  private checkCooldown(key: string, cooldownMs: number): boolean {
    const now =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this.lastPlayedMs.get(key);
    if (prev !== undefined && now - prev < cooldownMs) {
      return false;
    }
    this.lastPlayedMs.set(key, now);
    return true;
  }

  private acquireBus(): {ctx: AudioContext; out: AudioNode; now: number} | null {
    this.ensureMuteSubscription();
    if (this.isMuted()) return null;
    if (this.activeVoices.size >= MAX_ACTIVE_VOICES) return null;
    const ctx = gameAudio.getContext();
    const out = gameAudio.getSfxDestination();
    if (!ctx || !out || ctx.state === 'closed') return null;
    const now = Number.isFinite(ctx.currentTime)
      ? Math.max(0, ctx.currentTime)
      : 0;
    return {ctx, out, now};
  }

  /** Shared 1.0s mono white-noise buffer created at most once per AudioContext. */
  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (
      this.cachedCtx === ctx &&
      this.noiseBuffer &&
      this.noiseBuffer.sampleRate === ctx.sampleRate
    ) {
      return this.noiseBuffer;
    }
    try {
      const len = Math.max(1, Math.floor(ctx.sampleRate * 1.0));
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.cachedCtx = ctx;
      this.noiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  }

  private vary(amount = 0.05): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  private registerVoice(
    ctx: AudioContext,
    sources: AudioScheduledSourceNode[],
    nodes: AudioNode[],
    busGain: GainNode,
    anchorSource: AudioScheduledSourceNode,
  ): void {
    let cleaned = false;
    const disconnectAll = () => {
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
          // Already disconnected
        }
      }
    };
    const handle: VoiceHandle = {
      stop: () => {
        if (cleaned) return;
        cleaned = true;
        this.activeVoices.delete(handle);
        const t = Number.isFinite(ctx.currentTime)
          ? Math.max(0, ctx.currentTime)
          : 0;
        const immediate = ctx.state !== 'running';
        try {
          busGain.gain.cancelScheduledValues(t);
          busGain.gain.setValueAtTime(0.0001, t);
        } catch {
          // Ignore gain errors on closing context
        }
        for (const s of sources) {
          try {
            s.stop(immediate ? t : t + 0.015);
          } catch {
            // Already stopped
          }
        }
        if (immediate || typeof window === 'undefined') {
          disconnectAll();
        } else {
          window.setTimeout(disconnectAll, 45);
        }
      },
    };
    this.activeVoices.add(handle);
    anchorSource.onended = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeVoices.delete(handle);
      disconnectAll();
    };
  }

  /** Immediately silences and disconnects all active procedural voices. */
  stopAll(): void {
    const voices = Array.from(this.activeVoices);
    this.activeVoices.clear();
    for (const v of voices) {
      try {
        v.stop();
      } catch {
        // Ignore teardown errors
      }
    }
  }

  // --------------------------------------------------------------------------
  // 1. WATER & SEWER
  // --------------------------------------------------------------------------

  /** Filtered white-noise splash + soft bubble upward sine chirp. */
  playWaterSplash(intensity = 1): void {
    const scale = Math.max(0.25, Math.min(1.2, Number.isFinite(intensity) ? intensity : 1));
    if (!this.checkCooldown('waterSplash', 260)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const v = this.vary(0.06);
      const dur = 0.24 + scale * 0.08;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.32 * scale, now);
      voiceGain.connect(out);

      // Splash burst (gentle bandpass sweeping down then slightly up)
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.5, now);
      filter.frequency.setValueAtTime(1850 * v, now);
      filter.frequency.exponentialRampToValueAtTime(520 * v, now + dur * 0.55);
      filter.frequency.exponentialRampToValueAtTime(980 * v, now + dur);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.36, now + 0.012);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);

      // Soft bubble upward pitch chirp
      const bubbleOsc = ctx.createOscillator();
      bubbleOsc.type = 'sine';
      bubbleOsc.frequency.setValueAtTime(340 * v, now + 0.025);
      bubbleOsc.frequency.exponentialRampToValueAtTime(790 * v, now + 0.13);

      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.0001, now + 0.025);
      bGain.gain.linearRampToValueAtTime(0.24, now + 0.04);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.145);

      bubbleOsc.connect(bGain);
      bGain.connect(voiceGain);

      nSrc.start(now, Math.random() * 0.4);
      nSrc.stop(now + dur + 0.02);
      bubbleOsc.start(now + 0.025);
      bubbleOsc.stop(now + 0.16);

      this.registerVoice(
        ctx,
        [nSrc, bubbleOsc],
        [nSrc, filter, nGain, bubbleOsc, bGain, voiceGain],
        voiceGain,
        nSrc,
      );
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  /** Subtle resonant water-drop "plip" for ambient Secret Sewer drips. */
  playSewerDrip(): void {
    if (!this.checkCooldown('sewerDrip', 2200)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;

    try {
      const v = this.vary(0.12);
      const dur = 0.13;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.26, now);
      voiceGain.connect(out);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520 * v, now);
      osc.frequency.exponentialRampToValueAtTime(1180 * v, now + 0.045);
      osc.frequency.exponentialRampToValueAtTime(980 * v, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(g);
      g.connect(voiceGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);

      this.registerVoice(ctx, [osc], [osc, g, voiceGain], voiceGain, osc);
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  // --------------------------------------------------------------------------
  // 2. MOVEMENT & SURFACES
  // --------------------------------------------------------------------------

  /** Light breezy high-pass filtered noise puff layered softly with jump fwip. */
  playJumpWhoosh(): void {
    if (!this.checkCooldown('jumpWhoosh', 120)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const v = this.vary(0.05);
      const dur = 0.14;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.24, now);
      voiceGain.connect(out);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(950 * v, now);
      filter.frequency.exponentialRampToValueAtTime(2600 * v, now + dur);
      filter.Q.setValueAtTime(0.8, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.26, now + 0.022);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      nSrc.connect(filter);
      filter.connect(g);
      g.connect(voiceGain);
      nSrc.start(now, Math.random() * 0.5);
      nSrc.stop(now + dur + 0.02);

      this.registerVoice(ctx, [nSrc], [nSrc, filter, g, voiceGain], voiceGain, nSrc);
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  /** Soft low-pass landing thump tuned for wood, concrete, or soft ground. */
  playLandingThud(surface: LandingSurface = 'ground'): void {
    if (!this.checkCooldown('landingThud', 110)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const v = this.vary(0.04);
      const isWood = surface === 'wood';
      const isConcrete = surface === 'concrete';
      const dur = isWood ? 0.095 : isConcrete ? 0.115 : 0.125;

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(isConcrete ? 0.34 : isWood ? 0.28 : 0.3, now);
      voiceGain.connect(out);

      // Warm body thump
      const osc = ctx.createOscillator();
      osc.type = isWood ? 'triangle' : 'sine';
      const f0 = (isWood ? 195 : isConcrete ? 148 : 122) * v;
      const f1 = (isWood ? 88 : isConcrete ? 52 : 44) * v;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + dur);

      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.0001, now);
      oGain.gain.linearRampToValueAtTime(isWood ? 0.28 : 0.34, now + 0.005);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(oGain);
      oGain.connect(voiceGain);

      // Surface grit / hollow noise puff
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = isConcrete ? 'bandpass' : 'lowpass';
      filter.frequency.setValueAtTime(
        (isWood ? 520 : isConcrete ? 680 : 280) * v,
        now,
      );
      filter.frequency.exponentialRampToValueAtTime(
        (isWood ? 180 : isConcrete ? 190 : 85) * v,
        now + dur * 0.8,
      );
      filter.Q.setValueAtTime(isConcrete ? 1.2 : 0.8, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(isConcrete ? 0.24 : 0.16, now + 0.004);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.78);
      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);

      osc.start(now);
      osc.stop(now + dur + 0.02);
      nSrc.start(now, Math.random() * 0.45);
      nSrc.stop(now + dur + 0.02);

      this.registerVoice(
        ctx,
        [osc, nSrc],
        [osc, oGain, nSrc, filter, nGain, voiceGain],
        voiceGain,
        osc,
      );
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  /** Short hollow metallic clink when entering or exiting the Secret Sewer manhole cover. */
  playManholeClang(): void {
    if (!this.checkCooldown('manholeClang', 350)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const v = this.vary(0.04);
      const dur = 0.28;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.36, now);
      voiceGain.connect(out);

      // Pair of slightly detuned brief metallic partials
      const oscA = ctx.createOscillator();
      oscA.type = 'triangle';
      oscA.frequency.setValueAtTime(492 * v, now);
      oscA.frequency.exponentialRampToValueAtTime(448 * v, now + dur);

      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(758 * v, now);
      oscB.frequency.exponentialRampToValueAtTime(704 * v, now + dur * 0.85);

      const gA = ctx.createGain();
      gA.gain.setValueAtTime(0.0001, now);
      gA.gain.linearRampToValueAtTime(0.28, now + 0.004);
      gA.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const gB = ctx.createGain();
      gB.gain.setValueAtTime(0.0001, now);
      gB.gain.linearRampToValueAtTime(0.18, now + 0.003);
      gB.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.72);

      oscA.connect(gA);
      gA.connect(voiceGain);
      oscB.connect(gB);
      gB.connect(voiceGain);

      // Tiny crisp iron rim click
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2150 * v, now);
      filter.Q.setValueAtTime(2.6, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.22, now + 0.003);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);

      oscA.start(now);
      oscA.stop(now + dur + 0.02);
      oscB.start(now);
      oscB.stop(now + dur + 0.02);
      nSrc.start(now, Math.random() * 0.4);
      nSrc.stop(now + 0.06);

      this.registerVoice(
        ctx,
        [oscA, oscB, nSrc],
        [oscA, gA, oscB, gB, nSrc, filter, nGain, voiceGain],
        voiceGain,
        oscA,
      );
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  /** Brief smooth descending filtered-noise whoosh (~0.75s) for the Rooftop Scramble chute slide. */
  playChuteSlide(): void {
    if (!this.checkCooldown('chuteSlide', 800)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const dur = 0.75;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.36, now);
      voiceGain.connect(out);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.6, now);
      filter.frequency.setValueAtTime(1950, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + dur);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.32, now + 0.06);
      nGain.gain.setValueAtTime(0.26, now + dur * 0.62);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);

      // Gentle falling slide whistle undertone
      const slideOsc = ctx.createOscillator();
      slideOsc.type = 'sine';
      slideOsc.frequency.setValueAtTime(560, now);
      slideOsc.frequency.exponentialRampToValueAtTime(195, now + dur);

      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.0001, now);
      sGain.gain.linearRampToValueAtTime(0.11, now + 0.05);
      sGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      slideOsc.connect(sGain);
      sGain.connect(voiceGain);

      nSrc.start(now, Math.random() * 0.3);
      nSrc.stop(now + dur + 0.03);
      slideOsc.start(now);
      slideOsc.stop(now + dur + 0.03);

      this.registerVoice(
        ctx,
        [nSrc, slideOsc],
        [nSrc, filter, nGain, slideOsc, sGain, voiceGain],
        voiceGain,
        nSrc,
      );
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  // --------------------------------------------------------------------------
  // 3. WORLD 2 HAZARDS & BUILDING BOSS
  // --------------------------------------------------------------------------

  /** Soft low-frequency rumble/thump for lumpy boulders on Boulder Hill. */
  playBoulderRoll(intensity = 1): void {
    const scale = Math.max(0.22, Math.min(1.15, Number.isFinite(intensity) ? intensity : 1));
    if (!this.checkCooldown('boulderRoll', 360)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const v = this.vary(0.07);
      const dur = 0.22;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.32 * scale, now);
      voiceGain.connect(out);

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(92 * v, now);
      osc.frequency.exponentialRampToValueAtTime(42 * v, now + dur);

      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.0001, now);
      oGain.gain.linearRampToValueAtTime(0.36, now + 0.015);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(oGain);
      oGain.connect(voiceGain);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240 * v, now);
      filter.frequency.exponentialRampToValueAtTime(75, now + dur);
      filter.Q.setValueAtTime(1.1, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.26, now + 0.02);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);

      osc.start(now);
      osc.stop(now + dur + 0.02);
      nSrc.start(now, Math.random() * 0.4);
      nSrc.stop(now + dur + 0.02);

      this.registerVoice(
        ctx,
        [osc, nSrc],
        [osc, oGain, nSrc, filter, nGain, voiceGain],
        voiceGain,
        osc,
      );
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  /** Heavy bass thud (110Hz -> 34Hz) + concrete crunch burst for Building Boss fist slams. */
  playBossSlam(enraged = false): void {
    if (!this.checkCooldown('bossSlam', 350)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const v = this.vary(0.03);
      const dur = enraged ? 0.42 : 0.36;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(enraged ? 0.55 : 0.48, now);
      voiceGain.connect(out);

      // Sub-bass sine drop (110Hz -> 34Hz)
      const subOsc = ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime((enraged ? 122 : 110) * v, now);
      subOsc.frequency.exponentialRampToValueAtTime(34, now + dur);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.linearRampToValueAtTime(0.68, now + 0.008);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      subOsc.connect(subGain);
      subGain.connect(voiceGain);

      // Hollow concrete triangle punch
      const bodyOsc = ctx.createOscillator();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime((enraged ? 138 : 118) * v, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(38, now + dur * 0.72);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.0001, now);
      bodyGain.gain.linearRampToValueAtTime(0.32, now + 0.006);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.74);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(voiceGain);

      // Brief bandpass concrete crunch burst
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime((enraged ? 680 : 540) * v, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.22);
      filter.Q.setValueAtTime(1.1, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.42, now + 0.007);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);

      subOsc.start(now);
      subOsc.stop(now + dur + 0.03);
      bodyOsc.start(now);
      bodyOsc.stop(now + dur * 0.76 + 0.02);
      nSrc.start(now, Math.random() * 0.35);
      nSrc.stop(now + 0.26);

      this.registerVoice(
        ctx,
        [subOsc, bodyOsc, nSrc],
        [subOsc, subGain, bodyOsc, bodyGain, nSrc, filter, nGain, voiceGain],
        voiceGain,
        subOsc,
      );
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  /** Short hissing high-pass filtered steam puff during Building Boss angry telegraph. */
  playBossSteam(): void {
    if (!this.checkCooldown('bossSteam', 420)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const v = this.vary(0.05);
      const dur = 0.32;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.32, now);
      voiceGain.connect(out);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2100 * v, now);
      filter.frequency.exponentialRampToValueAtTime(3400 * v, now + dur);
      filter.Q.setValueAtTime(1.4, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.024);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      nSrc.connect(filter);
      filter.connect(g);
      g.connect(voiceGain);

      nSrc.start(now, Math.random() * 0.4);
      nSrc.stop(now + dur + 0.02);

      this.registerVoice(ctx, [nSrc], [nSrc, filter, g, voiceGain], voiceGain, nSrc);
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  /** Gentle cartoon vibrato warble chime when dizzy veggies start orbiting overhead. */
  playDizzySpin(): void {
    if (!this.checkCooldown('dizzySpin', 1200)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;

    try {
      const dur = 0.92;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.28, now);
      voiceGain.connect(out);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(8.5, now);

      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(24, now);
      lfo.connect(lfoGain);

      const freqs = [523.25, 659.25, 783.99]; // soft ascending wobbling C5-E5-G5 triad
      const sources: AudioScheduledSourceNode[] = [lfo];
      const nodes: AudioNode[] = [lfo, lfoGain, voiceGain];
      const noteOscs: OscillatorNode[] = [];

      freqs.forEach((f, idx) => {
        const start = now + idx * 0.14;
        const noteDur = idx === 2 ? 0.62 : 0.42;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, start);
        lfoGain.connect(osc.frequency);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.24 - idx * 0.03, start + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, start + noteDur);

        osc.connect(g);
        g.connect(voiceGain);
        osc.start(start);
        osc.stop(start + noteDur + 0.03);
        sources.push(osc);
        nodes.push(osc, g);
        noteOscs.push(osc);
      });

      lfo.start(now);
      lfo.stop(now + dur + 0.04);

      const anchor = noteOscs.length > 0 ? noteOscs[noteOscs.length - 1] : lfo;
      this.registerVoice(ctx, sources, nodes, voiceGain, anchor);
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  // --------------------------------------------------------------------------
  // 4. PICKUPS & COMBAT HITS
  // --------------------------------------------------------------------------

  /** Crisp soft pitched sparkle chime layered gently beneath existing star pickup chimes. */
  playStarSparkle(comboIndex = 0): void {
    if (!this.checkCooldown('starSparkle', 80)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;

    try {
      const idx = Math.max(0, Math.min(5, Math.floor(comboIndex)));
      const baseFreq = 1318.51 * Math.pow(1.06, idx); // delicate rising high harmonic pair
      const dur = 0.24;

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.2, now);
      voiceGain.connect(out);

      const oscA = ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.setValueAtTime(baseFreq, now);
      const gA = ctx.createGain();
      gA.gain.setValueAtTime(0.0001, now);
      gA.gain.linearRampToValueAtTime(0.22, now + 0.005);
      gA.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(baseFreq * 1.5, now + 0.025);
      const gB = ctx.createGain();
      gB.gain.setValueAtTime(0.0001, now + 0.025);
      gB.gain.linearRampToValueAtTime(0.16, now + 0.032);
      gB.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.03);

      oscA.connect(gA);
      gA.connect(voiceGain);
      oscB.connect(gB);
      gB.connect(voiceGain);

      oscA.start(now);
      oscA.stop(now + dur + 0.02);
      oscB.start(now + 0.025);
      oscB.stop(now + dur + 0.05);

      this.registerVoice(
        ctx,
        [oscA, oscB],
        [oscA, gA, oscB, gB, voiceGain],
        voiceGain,
        oscB,
      );
    } catch {
      // Ignore synthesis errors cleanly
    }
  }

  /** Dull dry filtered-noise concrete crunch layered softly beneath brawler/boss stomps. */
  playConcreteCrunch(intensity = 1): void {
    const scale = Math.max(0.3, Math.min(1.2, Number.isFinite(intensity) ? intensity : 1));
    if (!this.checkCooldown('concreteCrunch', 160)) return;
    const bus = this.acquireBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const noiseBuf = this.getNoiseBuffer(ctx);
    if (!noiseBuf) return;

    try {
      const v = this.vary(0.06);
      const dur = 0.16;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.28 * scale, now);
      voiceGain.connect(out);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.5, now);
      filter.frequency.setValueAtTime(920 * v, now);
      filter.frequency.exponentialRampToValueAtTime(260 * v, now + dur);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.34, now + 0.006);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);

      // Subtle gritty crumble tick
      const gritOsc = ctx.createOscillator();
      gritOsc.type = 'triangle';
      gritOsc.frequency.setValueAtTime(155 * v, now);
      gritOsc.frequency.exponentialRampToValueAtTime(64 * v, now + 0.09);

      const gGain = ctx.createGain();
      gGain.gain.setValueAtTime(0.0001, now);
      gGain.gain.linearRampToValueAtTime(0.18, now + 0.004);
      gGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      gritOsc.connect(gGain);
      gGain.connect(voiceGain);

      nSrc.start(now, Math.random() * 0.45);
      nSrc.stop(now + dur + 0.02);
      gritOsc.start(now);
      gritOsc.stop(now + 0.11);

      this.registerVoice(
        ctx,
        [nSrc, gritOsc],
        [nSrc, filter, nGain, gritOsc, gGain, voiceGain],
        voiceGain,
        nSrc,
      );
    } catch {
      // Ignore synthesis errors cleanly
    }
  }
}

export const naturalSfx = new NaturalSfxEngine();

export const playWaterSplash = (intensity = 1): void =>
  naturalSfx.playWaterSplash(intensity);
export const playSewerDrip = (): void => naturalSfx.playSewerDrip();
export const playJumpWhoosh = (): void => naturalSfx.playJumpWhoosh();
export const playLandingThud = (surface: LandingSurface = 'ground'): void =>
  naturalSfx.playLandingThud(surface);
export const playManholeClang = (): void => naturalSfx.playManholeClang();
export const playChuteSlide = (): void => naturalSfx.playChuteSlide();
export const playBoulderRoll = (intensity = 1): void =>
  naturalSfx.playBoulderRoll(intensity);
export const playBossSlam = (enraged = false): void =>
  naturalSfx.playBossSlam(enraged);
export const playBossSteam = (): void => naturalSfx.playBossSteam();
export const playDizzySpin = (): void => naturalSfx.playDizzySpin();
export const playStarSparkle = (comboIndex = 0): void =>
  naturalSfx.playStarSparkle(comboIndex);
export const playConcreteCrunch = (intensity = 1): void =>
  naturalSfx.playConcreteCrunch(intensity);
export const stopAllNaturalSfx = (): void => naturalSfx.stopAll();
