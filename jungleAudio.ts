// tslint:disable
/* eslint-disable */
import {gameAudio} from './utils/helper';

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

const MAX_ONESHOT_VOICES = 6;
const AMBIENCE_MASTER_GAIN = 0.34;
const DEFAULT_WATER_MAX_DIST = 680;

interface OneShotHandle {
  stop: () => void;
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
  private windGain: GainNode | null = null;
  private riverGain: GainNode | null = null;
  private waterfallGain: GainNode | null = null;
  private insectGain: GainNode | null = null;
  private ambienceSources: AudioScheduledSourceNode[] = [];
  private ambienceNodes: AudioNode[] = [];
  private schedulerTimer: number | null = null;
  private nextLeafRustleAt = 0;
  private nextBirdChirpAt = 0;
  private lastPlayerX = 120;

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
          } catch {}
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
    } catch {}
  }

  private handleVisibilityChange = (): void => {
    try {
      if (this.isHidden()) {
        this.suspendedByVisibility = this.running && !this.paused;
        this.stopAllActiveEffects();
      } else if (this.suspendedByVisibility && this.running && !this.paused && !this.isMuted()) {
        this.suspendedByVisibility = false;
        this.rebuildAmbienceGraph();
      }
    } catch {}
  };

  private handlePageHide = (): void => {
    try {
      this.suspendedByVisibility = this.running && !this.paused;
      this.stopAllActiveEffects();
    } catch {}
  };

  private handlePageShow = (): void => {
    try {
      if (this.suspendedByVisibility && this.running && !this.paused && !this.isMuted() && !this.isHidden()) {
        this.suspendedByVisibility = false;
        this.rebuildAmbienceGraph();
      }
    } catch {}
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

  private acquireBus(): {ctx: AudioContext; out: AudioNode; now: number} | null {
    this.ensureSubscriptions();
    if (this.isMuted() || this.isHidden()) return null;
    try {
      const ctx = gameAudio.getContext();
      const out = gameAudio.getSfxDestination();
      if (!ctx || !out || ctx.state !== 'running') return null;
      const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      return {ctx, out, now};
    } catch {
      return null;
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.cachedCtx === ctx && this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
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
        try { n.disconnect(); } catch {}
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
        } catch {}
        for (const s of sources) {
          try { s.stop(ctx.state === 'running' ? t + 0.015 : t); } catch {}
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
    } catch {}
  }

  public pauseAmbience(): void {
    try {
      this.paused = true;
      this.suspendedByVisibility = false;
      this.stopAllActiveEffects();
    } catch {}
  }

  public resumeAmbience(playerX?: number): void {
    try {
      if (typeof playerX === 'number' && Number.isFinite(playerX)) this.lastPlayerX = playerX;
      this.paused = false;
      this.suspendedByVisibility = false;
      if (!this.running) this.running = true;
      if (this.isMuted() || this.isHidden()) return;
      if (!this.ambienceMaster) this.rebuildAmbienceGraph();
      else this.updateAmbience(this.lastPlayerX);
    } catch {}
  }

  public resetVineWhoosh(): void {
    try {
      if (!this.swingGain) return;
      const ctx = gameAudio.getContext();
      if (!ctx || ctx.state === 'closed') return;
      const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      this.swingGain.gain.cancelScheduledValues(now);
      this.swingGain.gain.setValueAtTime(0.0001, now);
    } catch {}
  }

  public onRespawn(playerX: number): void {
    try {
      this.lastPlayerX = playerX;
      this.resetVineWhoosh();
      if (this.running && !this.paused && !this.isHidden() && !this.isMuted()) {
        this.updateAmbience(playerX);
      }
    } catch {}
  }

  private rebuildAmbienceGraph(): void {
    if (this.rebuilding) return;
    this.rebuilding = true;
    try {
      this.teardownNodesOnly();
      const bus = this.acquireBus();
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

      if (this.config.enableWind) {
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
        wGain.gain.setValueAtTime(0.18, now);
        wSrc.connect(wFilter);
        wFilter.connect(wGain);
        wGain.connect(master);
        wSrc.start(now, Math.random());
        wLfo.start(now);
        this.windGain = wGain;
        this.ambienceSources.push(wSrc, wLfo);
        this.ambienceNodes.push(wSrc, wFilter, wLfo, wLfoAmt, wGain);
      }

      if (this.config.enableInsects) {
        const iSrc = ctx.createBufferSource();
        iSrc.buffer = noiseBuf;
        iSrc.loop = true;
        const iFilter = ctx.createBiquadFilter();
        iFilter.type = 'bandpass';
        iFilter.frequency.setValueAtTime(4600, now);
        iFilter.Q.setValueAtTime(4.2, now);
        const iLfo = ctx.createOscillator();
        iLfo.type = 'sine';
        iLfo.frequency.setValueAtTime(6.2, now);
        const iLfoAmt = ctx.createGain();
        iLfoAmt.gain.setValueAtTime(0.018, now);
        const iGain = ctx.createGain();
        iGain.gain.setValueAtTime(0.022, now);
        iLfo.connect(iLfoAmt);
        iLfoAmt.connect(iGain.gain);
        iSrc.connect(iFilter);
        iFilter.connect(iGain);
        iGain.connect(master);
        iSrc.start(now, Math.random());
        iLfo.start(now);
        this.insectGain = iGain;
        this.ambienceSources.push(iSrc, iLfo);
        this.ambienceNodes.push(iSrc, iFilter, iLfo, iLfoAmt, iGain);
      }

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

      const tMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.nextLeafRustleAt = tMs + 1800 + Math.random() * 2600;
      this.nextBirdChirpAt = tMs + 2400 + Math.random() * 3800;

      if (typeof window !== 'undefined' && this.schedulerTimer === null) {
        this.schedulerTimer = window.setInterval(() => this.tickRandomAmbience(), 400);
      }
      this.updateAmbience(this.lastPlayerX);
    } catch {
      this.teardownNodesOnly();
    } finally {
      this.rebuilding = false;
    }
  }

  private tickRandomAmbience(): void {
    try {
      if (!this.running || this.paused || this.isMuted() || this.isHidden()) return;
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (this.config.enableLeafRustles && nowMs >= this.nextLeafRustleAt) {
        this.nextLeafRustleAt = nowMs + 2600 + Math.random() * 3600;
        this.playLeafRustle(0.55 + Math.random() * 0.35);
      }
      if (this.config.enableBirdChirps && nowMs >= this.nextBirdChirpAt) {
        this.nextBirdChirpAt = nowMs + 4200 + Math.random() * 5800;
        this.playDistantBirdChirp();
      }
    } catch {}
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
      if (this.riverGain) this.riverGain.gain.setTargetAtTime(Math.max(0.0001, maxRiver * 0.36), now, 0.14);
      if (this.waterfallGain) this.waterfallGain.gain.setTargetAtTime(Math.max(0.0001, maxWaterfall * 0.44), now, 0.16);
    } catch {}
  }

  public updateVineSwingWhoosh(absAngularVel: number): void {
    try {
      if (!this.running || this.paused || !this.swingGain || !this.swingFilter || this.isMuted() || this.isHidden()) return;
      const ctx = gameAudio.getContext();
      if (!ctx || ctx.state === 'closed') return;
      const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      const intensity = Math.max(0, Math.min(1, (absAngularVel - 0.35) / 2.2));
      this.swingGain.gain.setTargetAtTime(Math.max(0.0001, intensity * 0.19), now, 0.08);
      this.swingFilter.frequency.setTargetAtTime(460 + intensity * 1350, now, 0.08);
    } catch {}
  }

  public stopAmbience(): void {
    try {
      this.running = false;
      this.paused = false;
      this.suspendedByVisibility = false;
      this.stopAllActiveEffects();
    } catch {}
  }

  public stopAllActiveEffects(): void {
    try {
      this.teardownNodesOnly();
      const list = Array.from(this.activeOneShots);
      this.activeOneShots.clear();
      for (const h of list) {
        try { h.stop(); } catch {}
      }
    } catch {}
  }

  private teardownNodesOnly(): void {
    if (this.schedulerTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    for (const src of this.ambienceSources) {
      try { src.stop(); } catch {}
    }
    for (const node of this.ambienceNodes) {
      try { node.disconnect(); } catch {}
    }
    this.ambienceSources = [];
    this.ambienceNodes = [];
    this.ambienceMaster = null;
    this.windGain = null;
    this.riverGain = null;
    this.waterfallGain = null;
    this.insectGain = null;
    this.swingGain = null;
    this.swingFilter = null;
    this.swingSource = null;
  }

  private playLeafRustle(intensity = 0.7): void {
    try {
      const bus = this.acquireBus();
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
    } catch {}
  }

  private playDistantBirdChirp(): void {
    try {
      const bus = this.acquireBus();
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
    } catch {}
  }

  public playFootstep(surface: JungleFootstepSurface = 'grass'): void {
    try {
      if (!this.checkCooldown('footstep', 235)) return;
      const bus = this.acquireBus();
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
      filter.frequency.setValueAtTime((surface === 'grass' ? 1400 : surface === 'wood' ? 540 : 720) * v, now);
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
    } catch {}
  }

  public playLand(surface: JungleLandSurface = 'grass'): void {
    try {
      if (!this.checkCooldown('land', 120)) return;
      const bus = this.acquireBus();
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
    } catch {}
  }

  public playVineGrab(): void {
    try {
      if (!this.checkCooldown('vineGrab', 140)) return;
      this.playLeafRustle(0.85);
      const bus = this.acquireBus();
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
    } catch {}
  }

  public playVineClimb(): void {
    try {
      if (!this.checkCooldown('vineClimb', 220)) return;
      this.playLeafRustle(0.42);
    } catch {}
  }

  public playVineRelease(): void {
    try {
      if (!this.checkCooldown('vineRelease', 150)) return;
      this.resetVineWhoosh();
      this.playLeafRustle(0.6);
    } catch {}
  }

  public playWaterSplash(intensity = 1): void {
    try {
      const scale = Math.max(0.3, Math.min(1.2, Number.isFinite(intensity) ? intensity : 1));
      if (!this.checkCooldown('waterSplash', 240)) return;
      const bus = this.acquireBus();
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
    } catch {}
  }

  public playWaterBubbles(): void {
    try {
      if (!this.checkCooldown('waterBubbles', 420)) return;
      const bus = this.acquireBus();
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
    } catch {}
  }

  public playQuicksandEnter(): void {
    try {
      if (!this.checkCooldown('quicksandEnter', 320)) return;
      const bus = this.acquireBus();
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
    } catch {}
  }

  public playMonkeyFoliageRustle(): void {
    if (!this.checkCooldown('monkeyRustle', 900)) return;
    this.playLeafRustle(0.9);
  }

  public playButterflyFlutter(): void {
    try {
      if (!this.checkCooldown('butterflyFlutter', 1100)) return;
      const bus = this.acquireBus();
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
    } catch {}
  }
}

export const jungleAudio = new JungleAudioEngine();

export const startJungleAmbience = (config?: JungleAmbienceConfig): void => jungleAudio.startAmbience(config);
export const pauseJungleAmbience = (): void => jungleAudio.pauseAmbience();
export const resumeJungleAmbience = (playerX?: number): void => jungleAudio.resumeAmbience(playerX);
export const resetJungleVineWhoosh = (): void => jungleAudio.resetVineWhoosh();
export const onJungleRespawn = (playerX: number): void => jungleAudio.onRespawn(playerX);
export const updateJungleAmbience = (playerX: number): void => jungleAudio.updateAmbience(playerX);
export const stopJungleAmbience = (): void => jungleAudio.stopAmbience();
export const playJungleFootstep = (surface: JungleFootstepSurface = 'grass'): void => jungleAudio.playFootstep(surface);
export const playJungleLand = (surface: JungleLandSurface = 'grass'): void => jungleAudio.playLand(surface);
export const playVineGrab = (): void => jungleAudio.playVineGrab();
export const playVineClimb = (): void => jungleAudio.playVineClimb();
export const updateVineSwingWhoosh = (absAngularVel: number): void => jungleAudio.updateVineSwingWhoosh(absAngularVel);
export const playVineRelease = (): void => jungleAudio.playVineRelease();
export const playJungleWaterSplash = (intensity = 1): void => jungleAudio.playWaterSplash(intensity);
export const playJungleWaterBubbles = (): void => jungleAudio.playWaterBubbles();
export const playQuicksandEnter = (): void => jungleAudio.playQuicksandEnter();
export const playMonkeyFoliageRustle = (): void => jungleAudio.playMonkeyFoliageRustle();
export const playButterflyFlutter = (): void => jungleAudio.playButterflyFlutter();
