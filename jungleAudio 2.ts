// tslint:disable
/* eslint-disable */
import {gameAudio} from './utils/helper';

// ============================================================================
// jungleAudio.ts — World 3: Dynamic Procedural & Recorded Jungle Audio System
//
// Zero competing AudioContexts, zero storage/slot changes.
// Reuses gameAudio's existing tap-unlocked AudioContext & sfxMaster bus so
// mute toggles, iPad Safari unlock/visibility recovery, and volume scaling work
// seamlessly alongside customAudioManager.ts.
//
// Uses the repository-hosted stereo ambience recording at:
//   ./assets/audio/jungle_ambience.mp3 (relative path for GitHub Pages)
// with AudioContext-scheduled lookahead crossfades and automatic synthesized
// fallback if loading or decoding fails.
// ============================================================================

export type JungleFootstepSurface = 'grass' | 'wood' | 'branch';
export type JungleLandSurface = 'grass' | 'wood' | 'branch' | 'mushroom';

export interface JungleWaterSource {
  id: string;
  kind: 'river' | 'waterfall';
  x: number;
  maxDistance?: number;
  baseGain?: number;
}

export interface JungleAmbienceConfig {
  waterSources?: readonly JungleWaterSource[];
  enableWind?: boolean;
  enableInsects?: boolean;
  enableLeafRustles?: boolean;
  enableBirdChirps?: boolean;
}

export const TANGLEWOOD_WATER_SOURCES: readonly JungleWaterSource[] = [
  {id: 'tanglewood_stream_1', kind: 'river', x: 840, maxDistance: 540, baseGain: 0.74},
  {id: 'tanglewood_stream_2', kind: 'river', x: 2930, maxDistance: 600, baseGain: 0.78},
  {id: 'tanglewood_waterfall_1', kind: 'waterfall', x: 1760, maxDistance: 680, baseGain: 0.66},
  {id: 'tanglewood_waterfall_2', kind: 'waterfall', x: 3640, maxDistance: 720, baseGain: 0.7},
] as const;

const JUNGLE_AMBIENCE_URL = './assets/audio/jungle_ambience.mp3';
// Preserve AMBIENCE_MASTER_GAIN at 0.34 so waterfall/river volume stays unchanged.
// 0.735 * 0.34 ~= 0.2499 (~0.25 combined ambience gain before SFX bus).
const AMBIENCE_MASTER_GAIN = 0.34;
const RECORDED_AMBIENCE_TARGET_GAIN = 0.735;
const RECORDED_CROSSFADE_SEC = 1.6;
const MAX_ONESHOT_VOICES = 6;
const DEFAULT_WATER_MAX_DIST = 680;

interface OneShotHandle {
  stop: () => void;
}

interface RecordedDeck {
  src: AudioBufferSourceNode;
  gain: GainNode;
  cycleId: number;
  startCtxTime: number;
  endCtxTime: number;
  fadeOutStartCtxTime: number;
  nextScheduled: boolean;
}

class JungleAudioEngine {
  private cachedCtx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muteUnsubscribed: (() => void) | null = null;
  private visibilityAttached = false;
  private lastPlayedMs = new Map<string, number>();
  private activeOneShots = new Set<OneShotHandle>();

  private running = false;
  private paused = false;
  private suspendedByVisibility = false;
  private rebuilding = false;
  private config: JungleAmbienceConfig = {};
  private ambienceMaster: GainNode | null = null;
  private riverGain: GainNode | null = null;
  private waterfallGain: GainNode | null = null;
  private ambienceSources: AudioScheduledSourceNode[] = [];
  private ambienceNodes: AudioNode[] = [];
  private schedulerTimer: number | null = null;
  private lastPlayerX = 120;

  // Recorded ambience buffer & AudioContext-scheduled lookahead crossfade state
  private recordedBuffer: AudioBuffer | null = null;
  private recordedBufferCtx: AudioContext | null = null;
  private recordedLoadPromise: Promise<AudioBuffer | null> | null = null;
  private recordedFallbackFailed = false;
  private recordedFallbackActive = false;
  private recordedCycleCounter = 0;
  private recordedPollTimer: number | null = null;
  private recordedActiveDeck: RecordedDeck | null = null;
  private recordedOutgoingDeck: RecordedDeck | null = null;
  private recordedFallbackEl: HTMLAudioElement | null = null;

  // Dynamic velocity-scaled vine swing whoosh
  private swingGain: GainNode | null = null;
  private swingFilter: BiquadFilterNode | null = null;
  private swingSource: AudioBufferSourceNode | null = null;

  constructor() {
    this.ensureSubscriptions();
  }

  private ensureSubscriptions(): void {
    try {
      if (!this.muteUnsubscribed && typeof gameAudio.onMuteChange === 'function') {
        const unsub = gameAudio.onMuteChange((muted) => {
          try {
            if (muted) {
              this.stopAllActiveEffects();
            } else if (this.running && !this.paused && !this.isHidden()) {
              this.rebuildAmbienceGraph();
            }
          } catch {
            // Audio failures must never interrupt gameplay
          }
        });
        if (typeof unsub === 'function') {
          this.muteUnsubscribed = unsub;
        }
      }
      if (
        !this.visibilityAttached &&
        typeof document !== 'undefined' &&
        typeof document.addEventListener === 'function'
      ) {
        document.addEventListener('visibilitychange', this.handleVisibilityChange);
        if (typeof window !== 'undefined') {
          window.addEventListener('pagehide', this.handlePageHide);
          window.addEventListener('pageshow', this.handlePageShow);
        }
        this.visibilityAttached = true;
      }
    } catch {
      // Ignore subscription errors
    }
  }

  private handleVisibilityChange = (): void => {
    try {
      if (this.isHidden()) {
        this.suspendedByVisibility = this.running && !this.paused;
        this.stopActiveOneShots();
        this.teardownNodesOnly();
      } else if (
        this.suspendedByVisibility &&
        this.running &&
        !this.paused &&
        !this.isMuted()
      ) {
        this.suspendedByVisibility = false;
        this.rebuildAmbienceGraph();
      }
    } catch {
      // Ignore visibility recovery errors
    }
  };

  private handlePageHide = (): void => {
    try {
      this.suspendedByVisibility = this.running && !this.paused;
      this.stopActiveOneShots();
      this.teardownNodesOnly();
    } catch {
      // Ignore
    }
  };

  private handlePageShow = (): void => {
    try {
      if (
        this.suspendedByVisibility &&
        this.running &&
        !this.paused &&
        !this.isMuted() &&
        !this.isHidden()
      ) {
        this.suspendedByVisibility = false;
        this.rebuildAmbienceGraph();
      }
    } catch {
      // Ignore
    }
  };

  private isHidden(): boolean {
    try {
      return typeof document !== 'undefined' && document.hidden;
    } catch {
      return false;
    }
  }

  private isMuted(): boolean {
    try {
      if (typeof gameAudio.isSfxMuted === 'function') return gameAudio.isSfxMuted();
      return gameAudio.getMuteState();
    } catch {
      return false;
    }
  }

  private checkCooldown(key: string, cooldownMs: number): boolean {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this.lastPlayedMs.get(key);
    if (prev !== undefined && now - prev < cooldownMs) return false;
    this.lastPlayedMs.set(key, now);
    return true;
  }

  private acquireBus(requireActiveJungle = false): {ctx: AudioContext; out: AudioNode; now: number} | null {
    this.ensureSubscriptions();
    if (this.isMuted() || this.isHidden()) return null;
    if (requireActiveJungle && (!this.running || this.paused || this.suspendedByVisibility)) {
      return null;
    }
    try {
      const ctx = gameAudio.getContext();
      const out = gameAudio.getSfxDestination();
      if (!ctx || !out || ctx.state === 'closed') return null;
      const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      return {ctx, out, now};
    } catch {
      return null;
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (
      this.cachedCtx === ctx &&
      this.noiseBuffer &&
      this.noiseBuffer.sampleRate === ctx.sampleRate
    ) {
      return this.noiseBuffer;
    }
    try {
      const len = Math.max(1, Math.floor(ctx.sampleRate * 2.0));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.cachedCtx = ctx;
      this.noiseBuffer = buf;
      return buf;
    } catch {
      return null;
    }
  }

  private vary(amount = 0.08): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  private registerOneShot(
    ctx: AudioContext,
    sources: AudioScheduledSourceNode[],
    nodes: AudioNode[],
    busGain: GainNode,
    anchor: AudioScheduledSourceNode,
  ): void {
    if (this.activeOneShots.size >= MAX_ONESHOT_VOICES) {
      const oldest = this.activeOneShots.values().next().value;
      oldest?.stop();
    }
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
    const handle: OneShotHandle = {
      stop: () => {
        if (cleaned) return;
        cleaned = true;
        this.activeOneShots.delete(handle);
        const t = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
        try {
          busGain.gain.cancelScheduledValues(t);
          busGain.gain.setValueAtTime(0.0001, t);
        } catch {
          // Ignore closing context errors
        }
        for (const s of sources) {
          try {
            s.stop(ctx.state === 'running' ? t + 0.015 : t);
          } catch {
            // Already stopped
          }
        }
        if (ctx.state !== 'running' || typeof window === 'undefined') disconnectAll();
        else window.setTimeout(disconnectAll, 40);
      },
    };
    this.activeOneShots.add(handle);
    anchor.onended = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeOneShots.delete(handle);
      disconnectAll();
    };
  }

  // --------------------------------------------------------------------------
  // 1. CONTINUOUS ENVIRONMENTAL AMBIENCE & LIFECYCLE
  // --------------------------------------------------------------------------

  public startAmbience(config: JungleAmbienceConfig = {}): void {
    try {
      this.ensureSubscriptions();
      this.config = {
        waterSources: config.waterSources ?? TANGLEWOOD_WATER_SOURCES,
        enableWind: config.enableWind ?? true,
        enableInsects: config.enableInsects ?? true,
        enableLeafRustles: config.enableLeafRustles ?? true,
        enableBirdChirps: config.enableBirdChirps ?? true,
      };
      this.paused = false;
      this.suspendedByVisibility = false;
      if (this.running && this.ambienceMaster) {
        this.updateAmbience(this.lastPlayerX);
        return;
      }
      this.running = true;
      if (this.isMuted() || this.isHidden()) return;
      this.rebuildAmbienceGraph();
    } catch {
      // Never block gameplay
    }
  }

  public pauseAmbience(): void {
    try {
      this.paused = true;
      this.suspendedByVisibility = false;
      this.stopAllActiveEffects();
    } catch {
      // Ignore
    }
  }

  public resumeAmbience(playerX?: number): void {
    try {
      if (typeof playerX === 'number' && Number.isFinite(playerX)) {
        this.lastPlayerX = playerX;
      }
      this.paused = false;
      this.suspendedByVisibility = false;
      if (!this.running) this.running = true;
      if (this.isMuted() || this.isHidden()) return;
      if (!this.ambienceMaster) this.rebuildAmbienceGraph();
      else this.updateAmbience(this.lastPlayerX);
    } catch {
      // Ignore
    }
  }

  public resetVineWhoosh(): void {
    try {
      if (!this.swingGain) return;
      const ctx = gameAudio.getContext();
      if (!ctx || ctx.state === 'closed') return;
      const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      this.swingGain.gain.cancelScheduledValues(now);
      this.swingGain.gain.setValueAtTime(0.0001, now);
    } catch {
      // Ignore
    }
  }

  public onRespawn(playerX: number): void {
    try {
      this.lastPlayerX = playerX;
      this.resetVineWhoosh();
      if (this.running && !this.paused && !this.isHidden() && !this.isMuted()) {
        this.updateAmbience(playerX);
      }
    } catch {
      // Ignore
    }
  }

  private async loadRecordedAmbienceBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
    if (this.recordedBuffer && this.recordedBufferCtx === ctx) {
      return this.recordedBuffer;
    }
    if (this.recordedFallbackFailed) return null;
    if (this.recordedLoadPromise) return this.recordedLoadPromise;

    this.recordedLoadPromise = (async () => {
      try {
        if (typeof fetch !== 'function') return null;
        const resolvedUrl =
          typeof document !== 'undefined' && document.baseURI
            ? new URL(JUNGLE_AMBIENCE_URL, document.baseURI).toString()
            : JUNGLE_AMBIENCE_URL;
        const res = await fetch(resolvedUrl, {cache: 'force-cache'});
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const bytes = await res.arrayBuffer();
        if (!bytes || bytes.byteLength < 64) throw new Error('Empty ambience file');
        const decoded = await new Promise<AudioBuffer>((resolve, reject) => {
          const copy = bytes.slice(0);
          const maybePromise = ctx.decodeAudioData(copy, resolve, reject);
          if (maybePromise && typeof maybePromise.then === 'function') {
            maybePromise.then(resolve, reject);
          }
        });
        this.recordedBuffer = decoded;
        this.recordedBufferCtx = ctx;
        this.recordedFallbackFailed = false;
        return decoded;
      } catch {
        this.recordedFallbackFailed = true;
        return null;
      } finally {
        this.recordedLoadPromise = null;
      }
    })();

    return this.recordedLoadPromise;
  }

  private disposeDeck(deck: RecordedDeck | null, stopNow = true): void {
    if (!deck) return;
    deck.src.onended = null;
    if (stopNow) {
      try {
        deck.src.stop();
      } catch {
        // Already stopped
      }
    }
    try {
      deck.src.disconnect();
      deck.gain.disconnect();
    } catch {
      // Already disconnected
    }
  }

  private stopRecordedCrossfadeLoop(): void {
    this.recordedCycleCounter += 1;
    if (this.recordedPollTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.recordedPollTimer);
      this.recordedPollTimer = null;
    }
    this.disposeDeck(this.recordedOutgoingDeck, true);
    this.disposeDeck(this.recordedActiveDeck, true);
    this.recordedOutgoingDeck = null;
    this.recordedActiveDeck = null;
    this.recordedFallbackActive = false;
    if (this.recordedFallbackEl) {
      try {
        this.recordedFallbackEl.pause();
        this.recordedFallbackEl.src = '';
      } catch {
        // Ignore
      }
      this.recordedFallbackEl = null;
    }
  }

  private scheduleRecordedCrossfadeCycle(
    ctx: AudioContext,
    master: GainNode,
    buffer: AudioBuffer,
    startCtxTime: number,
    cycleId: number,
    isFirstDeck: boolean,
  ): RecordedDeck | null {
    if (
      cycleId !== this.recordedCycleCounter ||
      !this.running ||
      this.paused ||
      this.isMuted() ||
      this.isHidden() ||
      this.ambienceMaster !== master
    ) {
      return null;
    }

    const durSec = Math.max(2, buffer.duration);
    const crossfadeSec = Math.min(RECORDED_CROSSFADE_SEC, durSec * 0.25);
    const effectiveStart = Math.max(startCtxTime, ctx.currentTime);
    const endCtxTime = effectiveStart + durSec;
    const fadeOutStartCtxTime = Math.max(effectiveStart, endCtxTime - crossfadeSec);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = false;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, effectiveStart);
    gain.gain.linearRampToValueAtTime(
      RECORDED_AMBIENCE_TARGET_GAIN,
      effectiveStart + (isFirstDeck ? Math.min(0.45, crossfadeSec) : crossfadeSec),
    );
    gain.gain.setValueAtTime(RECORDED_AMBIENCE_TARGET_GAIN, fadeOutStartCtxTime);
    gain.gain.linearRampToValueAtTime(0.0001, endCtxTime);

    src.connect(gain);
    gain.connect(master);

    const deck: RecordedDeck = {
      src,
      gain,
      cycleId,
      startCtxTime: effectiveStart,
      endCtxTime,
      fadeOutStartCtxTime,
      nextScheduled: false,
    };

    const prevOutgoing = this.recordedOutgoingDeck;
    this.recordedOutgoingDeck = this.recordedActiveDeck;
    this.recordedActiveDeck = deck;

    if (prevOutgoing && prevOutgoing !== deck) {
      const cleanupDelayMs = Math.max(
        50,
        Math.ceil((prevOutgoing.endCtxTime - ctx.currentTime) * 1000) + 120,
      );
      if (typeof window !== 'undefined') {
        window.setTimeout(() => {
          this.disposeDeck(prevOutgoing, false);
        }, cleanupDelayMs);
      } else {
        this.disposeDeck(prevOutgoing, false);
      }
    }

    src.onended = () => {
      this.disposeDeck(deck, false);
      if (this.recordedActiveDeck === deck) {
        this.recordedActiveDeck = null;
      }
      if (this.recordedOutgoingDeck === deck) {
        this.recordedOutgoingDeck = null;
      }
      if (
        cycleId === this.recordedCycleCounter &&
        this.running &&
        !this.paused &&
        !this.isMuted() &&
        !this.isHidden() &&
        this.ambienceMaster === master &&
        !deck.nextScheduled
      ) {
        const activeCtx = gameAudio.getContext();
        if (activeCtx && activeCtx.state === 'running') {
          deck.nextScheduled = true;
          this.scheduleRecordedCrossfadeCycle(
            activeCtx,
            master,
            buffer,
            activeCtx.currentTime,
            cycleId,
            false,
          );
        }
      }
    };

    src.start(effectiveStart);
    return deck;
  }

  private startRecordedCrossfadeScheduler(
    ctx: AudioContext,
    master: GainNode,
    buffer: AudioBuffer,
    cycleId: number,
  ): void {
    const durSec = Math.max(2, buffer.duration);
    const crossfadeSec = Math.min(RECORDED_CROSSFADE_SEC, durSec * 0.25);
    const lookaheadSec = Math.max(0.4, crossfadeSec * 0.65);

    const initial = this.scheduleRecordedCrossfadeCycle(
      ctx,
      master,
      buffer,
      ctx.currentTime,
      cycleId,
      true,
    );
    if (!initial) return;

    if (this.recordedPollTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.recordedPollTimer);
      this.recordedPollTimer = null;
    }

    if (typeof window !== 'undefined') {
      this.recordedPollTimer = window.setInterval(() => {
        try {
          if (cycleId !== this.recordedCycleCounter) return;
          if (!this.running || this.paused || this.isMuted() || this.isHidden()) return;
          if (this.ambienceMaster !== master) return;
          const activeCtx = gameAudio.getContext();
          if (!activeCtx || activeCtx.state !== 'running') return;
          const currentDeck = this.recordedActiveDeck;
          if (!currentDeck || currentDeck.nextScheduled) return;
          if (activeCtx.currentTime >= currentDeck.fadeOutStartCtxTime - lookaheadSec) {
            currentDeck.nextScheduled = true;
            this.scheduleRecordedCrossfadeCycle(
              activeCtx,
              master,
              buffer,
              currentDeck.fadeOutStartCtxTime,
              cycleId,
              false,
            );
          }
        } catch {
          // Audio failures must never interrupt gameplay
        }
      }, 150);
    }
  }

  private startSynthesizedFallbackAmbience(
    ctx: AudioContext,
    master: GainNode,
    noiseBuf: AudioBuffer,
    now: number,
  ): void {
    if (this.recordedFallbackActive) return;
    this.recordedFallbackActive = true;

    if (this.config.enableWind !== false) {
      const wSrc = ctx.createBufferSource();
      wSrc.buffer = noiseBuf;
      wSrc.loop = true;
      const wFilter = ctx.createBiquadFilter();
      wFilter.type = 'bandpass';
      wFilter.frequency.setValueAtTime(340, now);
      wFilter.Q.setValueAtTime(0.85, now);
      const wLfo = ctx.createOscillator();
      wLfo.type = 'sine';
      wLfo.frequency.setValueAtTime(0.11, now);
      const wLfoAmt = ctx.createGain();
      wLfoAmt.gain.setValueAtTime(140, now);
      wLfo.connect(wLfoAmt);
      wLfoAmt.connect(wFilter.frequency);
      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(0.16, now);
      wSrc.connect(wFilter);
      wFilter.connect(wGain);
      wGain.connect(master);
      wSrc.start(now, Math.random());
      wLfo.start(now);
      this.ambienceSources.push(wSrc, wLfo);
      this.ambienceNodes.push(wSrc, wFilter, wLfo, wLfoAmt, wGain);
    }

    if (this.config.enableInsects !== false) {
      const iSrc = ctx.createBufferSource();
      iSrc.buffer = noiseBuf;
      iSrc.loop = true;
      const iFilter = ctx.createBiquadFilter();
      iFilter.type = 'bandpass';
      iFilter.frequency.setValueAtTime(4600, now);
      iFilter.Q.setValueAtTime(4.2, now);
      const iGain = ctx.createGain();
      iGain.gain.setValueAtTime(0.02, now);
      iSrc.connect(iFilter);
      iFilter.connect(iGain);
      iGain.connect(master);
      iSrc.start(now, Math.random());
      this.ambienceSources.push(iSrc);
      this.ambienceNodes.push(iSrc, iFilter, iGain);
    }

    if (this.config.enableLeafRustles !== false || this.config.enableBirdChirps !== false) {
      if (typeof window !== 'undefined' && this.schedulerTimer === null) {
        let nextLeafAt =
          (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 2200;
        let nextBirdAt =
          (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 3400;
        this.schedulerTimer = window.setInterval(() => {
          try {
            if (!this.running || this.paused || this.isMuted() || this.isHidden()) return;
            const nowMs =
              typeof performance !== 'undefined' ? performance.now() : Date.now();
            if (this.config.enableLeafRustles !== false && nowMs >= nextLeafAt) {
              nextLeafAt = nowMs + 3000 + Math.random() * 3500;
              this.playLeafRustle(0.5);
            }
            if (this.config.enableBirdChirps !== false && nowMs >= nextBirdAt) {
              nextBirdAt = nowMs + 4800 + Math.random() * 5500;
              this.playDistantBirdChirp();
            }
          } catch {
            // Ignore
          }
        }, 450);
      }
    }
  }

  private rebuildAmbienceGraph(): void {
    if (this.rebuilding) return;
    this.rebuilding = true;
    try {
      this.teardownNodesOnly();
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const noiseBuf = this.getNoiseBuffer(ctx);
      if (!noiseBuf) return;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(AMBIENCE_MASTER_GAIN, now + 0.45);
      master.connect(out);
      this.ambienceMaster = master;
      this.ambienceNodes.push(master);

      // Distance-attenuated flowing rivers (preserved)
      const rSrc = ctx.createBufferSource();
      rSrc.buffer = noiseBuf;
      rSrc.loop = true;
      const rFilter = ctx.createBiquadFilter();
      rFilter.type = 'bandpass';
      rFilter.frequency.setValueAtTime(920, now);
      rFilter.Q.setValueAtTime(0.65, now);
      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(0.0001, now);
      rSrc.connect(rFilter);
      rFilter.connect(rGain);
      rGain.connect(master);
      rSrc.start(now, Math.random());
      this.riverGain = rGain;
      this.ambienceSources.push(rSrc);
      this.ambienceNodes.push(rSrc, rFilter, rGain);

      // Distance-attenuated rushing waterfalls (preserved)
      const wfSrc = ctx.createBufferSource();
      wfSrc.buffer = noiseBuf;
      wfSrc.loop = true;
      const wfFilter = ctx.createBiquadFilter();
      wfFilter.type = 'lowpass';
      wfFilter.frequency.setValueAtTime(1450, now);
      wfFilter.Q.setValueAtTime(0.7, now);
      const wfGain = ctx.createGain();
      wfGain.gain.setValueAtTime(0.0001, now);
      wfSrc.connect(wfFilter);
      wfFilter.connect(wfGain);
      wfGain.connect(master);
      wfSrc.start(now, Math.random());
      this.waterfallGain = wfGain;
      this.ambienceSources.push(wfSrc);
      this.ambienceNodes.push(wfSrc, wfFilter, wfGain);

      // Velocity-scaled vine swing air whoosh loop (preserved)
      const swSrc = ctx.createBufferSource();
      swSrc.buffer = noiseBuf;
      swSrc.loop = true;
      const swFilter = ctx.createBiquadFilter();
      swFilter.type = 'bandpass';
      swFilter.frequency.setValueAtTime(520, now);
      swFilter.Q.setValueAtTime(1.1, now);
      const swGain = ctx.createGain();
      swGain.gain.setValueAtTime(0.0001, now);
      swSrc.connect(swFilter);
      swFilter.connect(swGain);
      swGain.connect(out);
      swSrc.start(now, Math.random());
      this.swingSource = swSrc;
      this.swingFilter = swFilter;
      this.swingGain = swGain;
      this.ambienceSources.push(swSrc);
      this.ambienceNodes.push(swSrc, swFilter, swGain);

      const expectedMaster = master;
      const cycleId = ++this.recordedCycleCounter;
      void this.loadRecordedAmbienceBuffer(ctx).then((buf) => {
        if (
          cycleId !== this.recordedCycleCounter ||
          !this.running ||
          this.paused ||
          this.isMuted() ||
          this.isHidden() ||
          this.ambienceMaster !== expectedMaster
        ) {
          return;
        }
        const activeCtx = gameAudio.getContext();
        if (!activeCtx || activeCtx.state === 'closed') return;
        const tNow = Number.isFinite(activeCtx.currentTime)
          ? Math.max(0, activeCtx.currentTime)
          : 0;
        if (buf) {
          this.startRecordedCrossfadeScheduler(activeCtx, expectedMaster, buf, cycleId);
        } else {
          this.startSynthesizedFallbackAmbience(activeCtx, expectedMaster, noiseBuf, tNow);
        }
      });

      this.updateAmbience(this.lastPlayerX);
    } catch {
      this.teardownNodesOnly();
    } finally {
      this.rebuilding = false;
    }
  }

  public updateAmbience(playerX: number): void {
    try {
      if (Number.isFinite(playerX)) this.lastPlayerX = playerX;
      if (!this.running || this.paused || this.isMuted() || this.isHidden()) return;
      if (!this.ambienceMaster) {
        this.rebuildAmbienceGraph();
        return;
      }
      const ctx = gameAudio.getContext();
      if (!ctx || ctx.state === 'closed') return;
      const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;

      let maxRiver = 0;
      let maxWaterfall = 0;
      const sources = this.config.waterSources ?? TANGLEWOOD_WATER_SOURCES;
      for (const ws of sources) {
        const maxD = ws.maxDistance ?? DEFAULT_WATER_MAX_DIST;
        const dist = Math.abs(this.lastPlayerX - ws.x);
        if (dist >= maxD) continue;
        const falloff = Math.pow(1 - dist / maxD, 1.6) * (ws.baseGain ?? 0.7);
        if (ws.kind === 'river') maxRiver = Math.max(maxRiver, falloff);
        else maxWaterfall = Math.max(maxWaterfall, falloff);
      }
      if (this.riverGain) {
        this.riverGain.gain.setTargetAtTime(Math.max(0.0001, maxRiver * 0.36), now, 0.14);
      }
      if (this.waterfallGain) {
        this.waterfallGain.gain.setTargetAtTime(Math.max(0.0001, maxWaterfall * 0.44), now, 0.16);
      }
    } catch {
      // Ignore automation errors
    }
  }

  public updateVineSwingWhoosh(absAngularVel: number): void {
    try {
      if (
        !this.running ||
        this.paused ||
        this.suspendedByVisibility ||
        !this.swingGain ||
        !this.swingFilter ||
        this.isMuted() ||
        this.isHidden()
      ) {
        return;
      }
      const ctx = gameAudio.getContext();
      if (!ctx || ctx.state === 'closed') return;
      const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      const intensity = Math.max(0, Math.min(1, (absAngularVel - 0.35) / 2.2));
      this.swingGain.gain.setTargetAtTime(Math.max(0.0001, intensity * 0.19), now, 0.08);
      this.swingFilter.frequency.setTargetAtTime(460 + intensity * 1350, now, 0.08);
    } catch {
      // Ignore automation errors
    }
  }

  public stopAmbience(): void {
    try {
      this.running = false;
      this.paused = false;
      this.suspendedByVisibility = false;
      this.stopAllActiveEffects();
    } catch {
      // Ignore
    }
  }

  public stopActiveOneShots(): void {
    try {
      const list = Array.from(this.activeOneShots);
      this.activeOneShots.clear();
      for (const h of list) {
        try {
          h.stop();
        } catch {
          // Ignore teardown errors
        }
      }
    } catch {
      // Ignore
    }
  }

  public stopAllActiveEffects(): void {
    try {
      this.teardownNodesOnly();
      this.stopActiveOneShots();
    } catch {
      // Ignore
    }
  }

  private teardownNodesOnly(): void {
    this.stopRecordedCrossfadeLoop();
    if (this.schedulerTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    for (const src of this.ambienceSources) {
      try {
        src.stop();
      } catch {
        // Already stopped
      }
    }
    for (const node of this.ambienceNodes) {
      try {
        node.disconnect();
      } catch {
        // Already disconnected
      }
    }
    this.ambienceSources = [];
    this.ambienceNodes = [];
    this.ambienceMaster = null;
    this.riverGain = null;
    this.waterfallGain = null;
    this.swingGain = null;
    this.swingFilter = null;
    this.swingSource = null;
  }

  // --------------------------------------------------------------------------
  // 2. PROCEDURAL ONE-SHOT INTERACTIVE SFX & FALLBACK AMBIENCE BURSTS
  // --------------------------------------------------------------------------

  private playLeafRustle(intensity = 0.7): void {
    try {
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const noiseBuf = this.getNoiseBuffer(ctx);
      if (!noiseBuf) return;
      const dur = 0.28 + Math.random() * 0.34;
      const v = this.vary(0.14);
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.14 * intensity, now);
      voiceGain.connect(out);
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      nSrc.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.8, now);
      filter.frequency.setValueAtTime(2200 * v, now);
      filter.frequency.exponentialRampToValueAtTime(3400 * v, now + dur * 0.45);
      filter.frequency.exponentialRampToValueAtTime(1800 * v, now + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.32, now + dur * 0.28);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      nSrc.connect(filter);
      filter.connect(g);
      g.connect(voiceGain);
      nSrc.start(now, Math.random());
      nSrc.stop(now + dur + 0.03);
      this.registerOneShot(ctx, [nSrc], [nSrc, filter, g, voiceGain], voiceGain, nSrc);
    } catch {
      // Ignore
    }
  }

  private playDistantBirdChirp(): void {
    try {
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const baseFreq = 1850 + Math.random() * 750;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.055, now);
      voiceGain.connect(out);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.28, now + 0.09);
      osc.frequency.setValueAtTime(baseFreq * 1.12, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.25);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.55, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      g.gain.setValueAtTime(0.0001, now + 0.14);
      g.gain.linearRampToValueAtTime(0.45, now + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);
      osc.connect(g);
      g.connect(voiceGain);
      osc.start(now);
      osc.stop(now + 0.3);
      this.registerOneShot(ctx, [osc], [osc, g, voiceGain], voiceGain, osc);
    } catch {
      // Ignore
    }
  }

  public playFootstep(surface: JungleFootstepSurface = 'grass'): void {
    try {
      if (!this.checkCooldown('footstep', 235)) return;
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const noiseBuf = this.getNoiseBuffer(ctx);
      if (!noiseBuf) return;
      const v = this.vary(0.1);
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(surface === 'wood' ? 0.19 : 0.14, now);
      voiceGain.connect(out);
      const sources: AudioScheduledSourceNode[] = [];
      const nodes: AudioNode[] = [voiceGain];
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = surface === 'grass' ? 'highpass' : 'bandpass';
      filter.frequency.setValueAtTime(
        (surface === 'grass' ? 1400 : surface === 'wood' ? 540 : 720) * v,
        now,
      );
      filter.Q.setValueAtTime(surface === 'wood' ? 2.1 : 1.0, now);
      const nGain = ctx.createGain();
      const dur = surface === 'grass' ? 0.065 : 0.055;
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.32, now + 0.006);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);
      nSrc.start(now, Math.random());
      nSrc.stop(now + dur + 0.02);
      sources.push(nSrc);
      nodes.push(nSrc, filter, nGain);
      if (surface === 'wood' || surface === 'branch') {
        const thump = ctx.createOscillator();
        thump.type = 'triangle';
        thump.frequency.setValueAtTime((surface === 'wood' ? 175 : 140) * v, now);
        thump.frequency.exponentialRampToValueAtTime(68 * v, now + 0.055);
        const tGain = ctx.createGain();
        tGain.gain.setValueAtTime(0.0001, now);
        tGain.gain.linearRampToValueAtTime(0.28, now + 0.004);
        tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        thump.connect(tGain);
        tGain.connect(voiceGain);
        thump.start(now);
        thump.stop(now + 0.07);
        sources.push(thump);
        nodes.push(thump, tGain);
      }
      this.registerOneShot(ctx, sources, nodes, voiceGain, nSrc);
    } catch {
      // Ignore
    }
  }

  public playLand(surface: JungleLandSurface = 'grass'): void {
    try {
      if (!this.checkCooldown('land', 120)) return;
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const v = this.vary(0.06);
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(surface === 'mushroom' ? 0.24 : 0.2, now);
      voiceGain.connect(out);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const startF = surface === 'mushroom' ? 185 : surface === 'wood' ? 160 : 125;
      const endF = surface === 'mushroom' ? 245 : 48;
      osc.frequency.setValueAtTime(startF * v, now);
      osc.frequency.exponentialRampToValueAtTime(endF * v, now + 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.45, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(g);
      g.connect(voiceGain);
      osc.start(now);
      osc.stop(now + 0.15);
      this.registerOneShot(ctx, [osc], [osc, g, voiceGain], voiceGain, osc);
    } catch {
      // Ignore
    }
  }

  public playVineGrab(): void {
    try {
      if (!this.checkCooldown('vineGrab', 140)) return;
      this.playLeafRustle(0.85);
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210 * this.vary(0.05), now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.065);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.09);
      this.registerOneShot(ctx, [osc], [osc, g], g, osc);
    } catch {
      // Ignore
    }
  }

  public playVineClimb(): void {
    try {
      if (!this.checkCooldown('vineClimb', 220)) return;
      this.playLeafRustle(0.42);
    } catch {
      // Ignore
    }
  }

  public playVineRelease(): void {
    try {
      if (!this.checkCooldown('vineRelease', 150)) return;
      this.resetVineWhoosh();
      this.playLeafRustle(0.6);
    } catch {
      // Ignore
    }
  }

  public playWaterSplash(intensity = 1): void {
    try {
      const scale = Math.max(0.3, Math.min(1.2, Number.isFinite(intensity) ? intensity : 1));
      if (!this.checkCooldown('waterSplash', 240)) return;
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const noiseBuf = this.getNoiseBuffer(ctx);
      if (!noiseBuf) return;
      const dur = 0.28 + scale * 0.08;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.28 * scale, now);
      voiceGain.connect(out);
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.4, now);
      filter.frequency.setValueAtTime(1850, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + dur * 0.6);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.4, now + 0.012);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);
      nSrc.start(now, Math.random());
      nSrc.stop(now + dur + 0.03);
      this.registerOneShot(ctx, [nSrc], [nSrc, filter, nGain, voiceGain], voiceGain, nSrc);
      this.playWaterBubbles();
    } catch {
      // Ignore
    }
  }

  public playWaterBubbles(): void {
    try {
      if (!this.checkCooldown('waterBubbles', 420)) return;
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.14, now);
      voiceGain.connect(out);
      const sources: AudioScheduledSourceNode[] = [];
      const nodes: AudioNode[] = [voiceGain];
      let lastOsc: OscillatorNode | null = null;
      for (let i = 0; i < 3; i++) {
        const start = now + 0.08 + i * 0.095 + Math.random() * 0.03;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        const f0 = 320 + Math.random() * 140;
        osc.frequency.setValueAtTime(f0, start);
        osc.frequency.exponentialRampToValueAtTime(f0 * 2.1, start + 0.075);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.4, start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);
        osc.connect(g);
        g.connect(voiceGain);
        osc.start(start);
        osc.stop(start + 0.1);
        sources.push(osc);
        nodes.push(osc, g);
        lastOsc = osc;
      }
      if (lastOsc) this.registerOneShot(ctx, sources, nodes, voiceGain, lastOsc);
    } catch {
      // Ignore
    }
  }

  public playQuicksandEnter(): void {
    try {
      if (!this.checkCooldown('quicksandEnter', 320)) return;
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const noiseBuf = this.getNoiseBuffer(ctx);
      if (!noiseBuf) return;
      const dur = 0.34;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.2, now);
      voiceGain.connect(out);
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + dur);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.42, now + 0.03);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceGain);
      nSrc.start(now, Math.random());
      nSrc.stop(now + dur + 0.03);
      this.registerOneShot(ctx, [nSrc], [nSrc, filter, nGain, voiceGain], voiceGain, nSrc);
    } catch {
      // Ignore
    }
  }

  public playMonkeyFoliageRustle(): void {
    if (!this.checkCooldown('monkeyRustle', 900)) return;
    this.playLeafRustle(0.9);
  }

  public playButterflyFlutter(): void {
    try {
      if (!this.checkCooldown('butterflyFlutter', 1100)) return;
      const bus = this.acquireBus(true);
      if (!bus) return;
      const {ctx, out, now} = bus;
      const noiseBuf = this.getNoiseBuffer(ctx);
      if (!noiseBuf) return;
      const dur = 0.16;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.06, now);
      voiceGain.connect(out);
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(3600, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.45, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      nSrc.connect(filter);
      filter.connect(g);
      g.connect(voiceGain);
      nSrc.start(now, Math.random());
      nSrc.stop(now + dur + 0.02);
      this.registerOneShot(ctx, [nSrc], [nSrc, filter, g, voiceGain], voiceGain, nSrc);
    } catch {
      // Ignore
    }
  }
}

export const jungleAudio = new JungleAudioEngine();

export const startJungleAmbience = (config?: JungleAmbienceConfig): void =>
  jungleAudio.startAmbience(config);
export const pauseJungleAmbience = (): void => jungleAudio.pauseAmbience();
export const resumeJungleAmbience = (playerX?: number): void =>
  jungleAudio.resumeAmbience(playerX);
export const resetJungleVineWhoosh = (): void => jungleAudio.resetVineWhoosh();
export const onJungleRespawn = (playerX: number): void =>
  jungleAudio.onRespawn(playerX);
export const updateJungleAmbience = (playerX: number): void =>
  jungleAudio.updateAmbience(playerX);
export const stopJungleAmbience = (): void => jungleAudio.stopAmbience();
export const playJungleFootstep = (surface: JungleFootstepSurface = 'grass'): void =>
  jungleAudio.playFootstep(surface);
export const playJungleLand = (surface: JungleLandSurface = 'grass'): void =>
  jungleAudio.playLand(surface);
export const playVineGrab = (): void => jungleAudio.playVineGrab();
export const playVineClimb = (): void => jungleAudio.playVineClimb();
export const updateVineSwingWhoosh = (absAngularVel: number): void =>
  jungleAudio.updateVineSwingWhoosh(absAngularVel);
export const playVineRelease = (): void => jungleAudio.playVineRelease();
export const playJungleWaterSplash = (intensity = 1): void =>
  jungleAudio.playWaterSplash(intensity);
export const playJungleWaterBubbles = (): void => jungleAudio.playWaterBubbles();
export const playQuicksandEnter = (): void => jungleAudio.playQuicksandEnter();
export const playMonkeyFoliageRustle = (): void =>
  jungleAudio.playMonkeyFoliageRustle();
export const playButterflyFlutter = (): void => jungleAudio.playButterflyFlutter();
