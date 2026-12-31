// tslint:disable
/* eslint-disable */

import {
  BUILT_IN_TRACK_INFO,
  BuiltInMusicEngine,
  BuiltInTrackId,
} from './builtInMusic';
import {MUSIC_MODE_STORAGE_KEY} from './constants';
import {
  arrayBufferToBase64,
  AUDIO_PACK_FILENAME,
  AUDIO_PACK_FORMAT,
  AUDIO_PACK_VERSION,
  AudioPackFile,
  AudioPackSlotEntry,
  base64ToArrayBuffer,
  BOSS_VOICE_SLOTS,
  BossVoiceSlot,
  CARROT_STOMP_SLOTS,
  CarrotStompSlot,
  CorruptSlotDiagnostic,
  CUSTOM_AUDIO_SLOTS,
  CustomAudioSlot,
  deleteCustomAudio,
  formatFileSize,
  hasPlausibleAudioPayload,
  HERO_STOMP_SLOTS,
  HeroStompSlot,
  LEVEL_MUSIC_SLOTS,
  LevelMusicSlot,
  loadAllCustomAudioWithDiagnostics,
  loadCustomAudioWithDiagnostics,
  mintAudioBlob,
  POTATO_STOMP_SLOTS,
  PotatoStompSlot,
  saveCustomAudio,
  saveCustomAudioBytes,
  SFX_AUDIO_SLOTS,
  SfxAudioSlot,
  SLOT_DISPLAY_NAMES,
  sniffAudioMimeType,
  StoredCustomAudio,
  validateAudioFile,
  VoiceAudioSlot,
} from './customAudioStore';

export type MusicMode = 'automatic' | 'custom' | 'builtin';

export type {BuiltInTrackId};
export {BUILT_IN_TRACK_INFO};

function loadStoredMusicMode(): MusicMode {
  try {
    const raw = window.localStorage.getItem(MUSIC_MODE_STORAGE_KEY);
    if (raw === 'automatic' || raw === 'custom' || raw === 'builtin') {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'automatic';
}

function saveStoredMusicMode(mode: MusicMode): void {
  try {
    window.localStorage.setItem(MUSIC_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage write errors
  }
}

const BUILT_IN_TRACK_GAINS: Record<BuiltInTrackId, number> = {
  title: 0.9,
  practice: 0.78, // Slightly gentler so rising star chimes ring crystal clear!
  level1: 0.88,
  level2: 0.88,
  level3: 0.88,
  level4: 0.86,
  starTown: 0.84, // Cozy gentle balance below SFX and voices
};

export interface PreparedAudioPack {
  fileName: string;
  mimeType: string;
  byteLength: number;
  blob: Blob;
  file: File | null;
  objectUrl: string | null;
  savedSlots: CustomAudioSlot[];
  slotNames: string[];
  exportedAt: string;
  canShareFiles: boolean;
  shareUnavailableReason: string | null;
}

export interface PrepareAudioPackResult {
  ok: boolean;
  pack?: PreparedAudioPack;
  savedSlots: CustomAudioSlot[];
  message: string;
  error?: string;
}

export interface ExportAudioPackResult {
  ok: boolean;
  fileName?: string;
  byteLength?: number;
  savedSlots: CustomAudioSlot[];
  message: string;
  error?: string;
}

export interface ImportAudioPackFailure {
  slot: string;
  label: string;
  reason: string;
}

export interface ImportAudioPackResult {
  ok: boolean;
  restoredSlots: CustomAudioSlot[];
  failedSlots: ImportAudioPackFailure[];
  preservedSlots: CustomAudioSlot[];
  message: string;
  error?: string;
}

export type {
  BossVoiceSlot,
  CarrotStompSlot,
  HeroStompSlot,
  LevelMusicSlot,
  PotatoStompSlot,
  SfxAudioSlot,
  VoiceAudioSlot,
};

export type VoiceEndReason =
  | 'ended'
  | 'stopped'
  | 'error'
  | 'muted'
  | 'missing'
  | 'blocked';

export type PlaybackMethod = 'Web Audio' | 'HTML Audio';

export type SlotReadiness =
  | 'decoding'
  | 'ready'
  | 'fallback'
  | 'empty'
  | 'error';

export interface SlotPlaybackStatus {
  state: 'idle' | 'loading' | 'playing' | 'warn' | 'error';
  message: string;
  method?: PlaybackMethod;
  durationSec?: number;
}

export interface CustomAudioSlotMeta {
  slot: CustomAudioSlot;
  fileName: string;
  mimeType: string;
  size: number;
  updatedAt: number;
  persisted: boolean;
  isMp3: boolean;
  usedFallback: boolean;
}

export interface CustomAudioSnapshot {
  hydrated: boolean;
  unlocked: boolean;
  audioSessionType: string | null;
  contextState: AudioContextState | 'unavailable';
  slots: Partial<Record<CustomAudioSlot, CustomAudioSlotMeta>>;
  slotReadiness: Partial<Record<CustomAudioSlot, SlotReadiness>>;
  slotDurations: Partial<Record<CustomAudioSlot, number>>;
  slotStatus: Partial<Record<CustomAudioSlot, SlotPlaybackStatus>>;
  corruptSlots: Partial<Record<CustomAudioSlot, string>>;
  corruptMeta: Partial<Record<CustomAudioSlot, CorruptSlotDiagnostic>>;
  migratedSlots: CustomAudioSlot[];
  dbReadFailed: boolean;
  dbError: string | null;
  titlePlaying: boolean;
  titleTesting: boolean;
  level1Playing: boolean;
  level1Testing: boolean;
  level1FadingOut: boolean;
  level2Playing: boolean;
  level2Testing: boolean;
  level2FadingOut: boolean;
  level3Playing: boolean;
  level3Testing: boolean;
  level3FadingOut: boolean;
  level4Playing: boolean;
  level4Testing: boolean;
  level4FadingOut: boolean;
  world2Level1Playing: boolean;
  world2Level1Testing: boolean;
  world2Level1FadingOut: boolean;
  world2Level2Playing: boolean;
  world2Level2Testing: boolean;
  world2Level2FadingOut: boolean;
  bgmWorld2Level3Playing: boolean;
  bgmWorld2Level3Testing: boolean;
  bgmWorld2Level3FadingOut: boolean;
  bgmWorld2Level4Playing: boolean;
  bgmWorld2Level4Testing: boolean;
  bgmWorld2Level4FadingOut: boolean;
  starTownMusicPlaying: boolean;
  starTownMusicTesting: boolean;
  starTownMusicFadingOut: boolean;
  musicMode: MusicMode;
  builtInTrack: BuiltInTrackId | null;
  builtInPlaying: boolean;
  builtInTesting: boolean;
  builtInFadingOut: boolean;
  customMusicFailed: Partial<Record<'titleSong' | LevelMusicSlot, boolean>>;
  activeVoice: VoiceAudioSlot | null;
  activeSfx: SfxAudioSlot | null;
  bossVoicePlaying: boolean;
  isDucked: boolean;
  isFadingOut: boolean;
  lastError: Partial<Record<CustomAudioSlot, string>>;
}

interface SlotEntry {
  meta: CustomAudioSlotMeta;
  bytes: ArrayBuffer;
  objectUrl: string | null;
  buffer: AudioBuffer | null;
  bufferCtx: AudioContext | null;
  decodeFailed: boolean;
  decodeError: string | null;
  decodePromise: Promise<AudioBuffer | null> | null;
  decoding: boolean;
  durationSec: number | null;
}

interface LevelTrackState {
  slot: LevelMusicSlot;
  isActiveLevel: boolean;
  shouldPlay: boolean;
  source: AudioBufferSourceNode | null;
  envGain: GainNode | null;
  duckGain: GainNode | null;
  fallbackEl: HTMLAudioElement | null;
  playing: boolean;
  testing: boolean;
  fadingOut: boolean;
  starting: boolean;
  startCtxTime: number;
  startOffsetSec: number;
  pauseOffsetSec: number;
  fadeTimer: number | null;
  fadeInterval: number | null;
  duckRaf: number | null;
  watchdogTimer: number | null;
  activeToken: number;
}

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

interface NavigatorWithAudioSession extends Navigator {
  audioSession?: {type?: string};
}

interface HtmlAudioElementWithPlaysInline extends HTMLAudioElement {
  playsInline?: boolean;
}

// Gentle, balanced volume levels harmonized with bgm_sketchbook and SFX
const DEFAULT_CONFIG_MUSIC_VOLUME = 0.2;
const TITLE_NORMAL_VOLUME = 0.32;
const LEVEL_MUSIC_NORMAL_VOLUME = 0.28;
const TITLE_DUCK_FACTOR = 0.22; // ~22% of normal volume while a character/boss voice plays
const LEVEL_DUCK_FACTOR = 0.22; // ~22% of normal volume while Captain Cake speaks
const VOICE_VOLUME = 0.82;
const SFX_VOLUME = 0.78;
const DUCK_DOWN_SEC = 0.11; // ~110ms smooth duck down
const DUCK_UP_SEC = 0.34; // ~340ms smooth fade back up
const DEFAULT_FADE_OUT_MS = 700; // ~700ms smooth fade-out when a level starts
const LEVEL_FADE_IN_SEC = 0.55; // Gentle cozy fade-in when Level 1–4 starts
const LEVEL_FADE_OUT_MS = 600; // Smooth fade-out when leaving a level
const DECLICK_IN_SEC = 0.035;
const RESUME_FALLBACK_TIMEOUT_MS = 380; // Auto-switch to <audio playsInline> if Web Audio stays stuck

const UNLOCK_EVENTS = [
  'pointerdown',
  'touchstart',
  'touchend',
  'mousedown',
  'click',
  'keydown',
] as const;

// Eagerly decode voices & title song first so first taps on iPad Safari start synchronously!
const HYDRATE_DECODE_ORDER: readonly CustomAudioSlot[] = [
  'potatoVoice',
  'carrotVoice',
  ...HERO_STOMP_SLOTS,
  'titleSong',
  'captainCakeIntro',
  'captainCakeChargeWarning',
  'captainCakeDizzyVoice',
  'captainCakeDefeated',
  'level1Music',
  'level2Music',
  'level3Music',
  'level4Music',
  'world2Level1Music',
  'world2Level2Music',
  'bgm_world2_level3',
  'bgm_world2_level4',
  'starTownMusic',
  ...SFX_AUDIO_SLOTS,
] as const;

function isInterruptedState(state: AudioContextState): boolean {
  return (state as string) === 'interrupted';
}

function isDocumentHidden(): boolean {
  return typeof document !== 'undefined' && document.hidden;
}

/**
 * Tells iOS/iPadOS Safari 16.4+ to treat game audio as `'playback'` so sound
 * works cleanly even when the hardware silent switch is enabled or inside
 * Safari preview frames.
 */
function ensurePlaybackAudioSession(): string | null {
  if (typeof navigator === 'undefined') return null;
  try {
    const nav = navigator as NavigatorWithAudioSession;
    if (nav.audioSession) {
      if (nav.audioSession.type !== 'playback') {
        nav.audioSession.type = 'playback';
      }
      return nav.audioSession.type ?? null;
    }
  } catch {
    // Ignore on browsers that disallow or do not expose navigator.audioSession
  }
  return null;
}

/**
 * Classic iOS WebKit unlock tick: plays a 1-sample silent buffer straight to
 * `ctx.destination` synchronously inside the user gesture.
 */
function kickstartSilentAudio(ctx: AudioContext): void {
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore silent kickstart failures
  }
}

/**
 * WebKit-safe AudioParam helpers: ALWAYS call `cancelScheduledValues(now)` AND
 * `setValueAtTime(safeCurrent, now)` before any ramp or target change so gains
 * never remain stuck at `0` after fades, ducks, stops, or mute toggles.
 */
function setGainImmediate(
  param: AudioParam,
  ctx: AudioContext,
  target: number,
): void {
  const safeTarget = Number.isFinite(target) ? Math.max(0, target) : 0;
  const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
  try {
    param.cancelScheduledValues(now);
    param.setValueAtTime(safeTarget, now);
  } catch {
    try {
      param.value = safeTarget;
    } catch {
      // Ignore gain error
    }
  }
}

function setGainRamped(
  param: AudioParam,
  ctx: AudioContext,
  target: number,
  durSec: number,
  mode: 'linear' | 'target' = 'linear',
  fallbackStart?: number,
): void {
  const safeTarget = Number.isFinite(target) ? Math.max(0.0001, target) : 0.0001;
  const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
  const rawCur = param.value;
  const safeCur = Number.isFinite(rawCur)
    ? Math.max(0.0001, rawCur)
    : Number.isFinite(fallbackStart)
      ? Math.max(0.0001, fallbackStart!)
      : 0.0001;
  try {
    param.cancelScheduledValues(now);
    param.setValueAtTime(safeCur, now);
    if (mode === 'target') {
      param.setTargetAtTime(safeTarget, now, Math.max(0.005, durSec));
    } else {
      param.linearRampToValueAtTime(safeTarget, now + Math.max(0.01, durSec));
    }
  } catch {
    try {
      param.value = safeTarget;
    } catch {
      // Ignore gain error
    }
  }
}

/**
 * Safari-compatible `decodeAudioData` supporting both Promise-returning and
 * legacy callback forms. Always decodes a fresh `.slice(0)` copy so the cached
 * `ArrayBuffer` is never detached.
 */
function decodeAudioDataCompat(
  ctx: AudioContext,
  sourceBuffer: ArrayBuffer,
): Promise<AudioBuffer> {
  if (!sourceBuffer || sourceBuffer.byteLength === 0) {
    return Promise.reject(new Error('Saved audio buffer is empty (0 B)'));
  }
  const copy = sourceBuffer.slice(0);
  return new Promise<AudioBuffer>((resolve, reject) => {
    let settled = false;
    const onSuccess = (buf: AudioBuffer) => {
      if (settled) return;
      settled = true;
      resolve(buf);
    };
    const onError = (err: unknown) => {
      if (settled) return;
      settled = true;
      reject(err ?? new Error('Unable to decode audio data'));
    };
    try {
      const maybePromise = ctx.decodeAudioData(copy, onSuccess, onError);
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(onSuccess, onError);
      }
    } catch (err) {
      onError(err);
    }
  });
}

function formatMediaError(el: HTMLAudioElement | null): string {
  const code = el?.error?.code;
  const msg = el?.error?.message?.trim();
  const label =
    code === 1
      ? 'MEDIA_ERR_ABORTED — playback aborted'
      : code === 2
        ? 'MEDIA_ERR_NETWORK — blob read error'
        : code === 3
          ? 'MEDIA_ERR_DECODE — audio decode failed'
          : code === 4
            ? 'MEDIA_ERR_SRC_NOT_SUPPORTED — format not supported'
            : 'Unknown media error';
  return msg ? `${label} (${msg})` : label;
}

function formatAudioError(err: unknown): string {
  if (!err) return 'Unknown audio error';
  if (err instanceof Error) {
    const name = err.name && err.name !== 'Error' ? err.name : '';
    const msg = err.message?.trim() ?? '';
    if (name && msg) return `${name} — ${msg}`;
    return name || msg || 'Audio error';
  }
  if (typeof err === 'object') {
    const e = err as {name?: string; message?: string};
    const name = e.name?.trim() ?? '';
    const msg = e.message?.trim() ?? '';
    if (name && msg) return `${name} — ${msg}`;
    if (name || msg) return name || msg;
  }
  return String(err);
}

function isAutoplayBlockError(errMsg: string): boolean {
  return /NotAllowedError|autoplay|user gesture|interact|play\(\) request was interrupted/i.test(
    errMsg,
  );
}

function formatDurationLabel(sec: number | null | undefined): string {
  if (typeof sec !== 'number' || !Number.isFinite(sec) || sec <= 0) return '';
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatPlayingLabel(
  method: PlaybackMethod,
  durationSec?: number | null,
): string {
  const durLabel = formatDurationLabel(durationSec);
  return durLabel ? `Playing (${method}, ${durLabel})` : `Playing (${method})`;
}

function configureInlineAudioElement(
  el: HtmlAudioElementWithPlaysInline,
  src: string,
  options: {loop: boolean; muted: boolean; volume: number; offsetSec?: number},
): void {
  el.preload = 'auto';
  el.loop = options.loop;
  el.muted = options.muted;
  el.setAttribute('playsinline', 'true');
  el.setAttribute('webkit-playsinline', 'true');
  el.playsInline = true;
  if (el.src !== src) {
    el.src = src;
  }
  try {
    el.volume = Math.max(0, Math.min(1, options.volume));
  } catch {
    // Read-only volume on iOS Safari — mute still works cleanly via el.muted!
  }
  try {
    el.currentTime = Math.max(0, options.offsetSec ?? 0);
  } catch {
    // May throw before metadata loads on fresh Blob URL
  }
}

function createLevelTrackState(slot: LevelMusicSlot): LevelTrackState {
  return {
    slot,
    isActiveLevel: false,
    shouldPlay: false,
    source: null,
    envGain: null,
    duckGain: null,
    fallbackEl: null,
    playing: false,
    testing: false,
    fadingOut: false,
    starting: false,
    startCtxTime: 0,
    startOffsetSec: 0,
    pauseOffsetSec: 0,
    fadeTimer: null,
    fadeInterval: null,
    duckRaf: null,
    watchdogTimer: null,
    activeToken: 0,
  };
}

/**
 * Unified custom MP3 audio manager for Potato Sketch.
 *
 * All 23 slots (Title song, Level 1–4 music, World 2 Levels 1–4 music, Star Town Music, Potato & Carrot voices, 6 optional Hero Stomp
 * clips, Captain Cake Intro / Charge Warning / Dizzy Voice / Defeated, Flour bag puff SFX) flow through ONE hardened iPad Safari pipeline:
 *  - Sets `navigator.audioSession.type = 'playback'` safely when available.
 *  - Persists & reads raw owned `ArrayBuffer` bytes (never temporary `blob:` URLs).
 *  - Always mints fresh `Blob` + fresh `ObjectURL` on demand from owned bytes.
 *  - Handles `'suspended'`, `'interrupted'`, AND `'closed'` AudioContext states,
 *    recreating the entire graph & re-decoding from `bytes.slice(0)` when needed.
 *  - Clears stuck `playing`/`fadingOut`/`isDucked` flags and anchors every `GainNode`
 *    on `pageshow`, `pagehide`, `visibilitychange`, and mute toggles.
 *  - Automatically falls back to `<audio playsInline>` if Web Audio decode fails OR
 *    `audioCtx.state` refuses to reach `'running'` after resume attempt, surfacing
 *    explicit mute, missing-file (with exact saved filename), and error diagnostics
 *    right beside every `Test` button.
 */
class CustomAudioManager {
  private ctx: AudioContext | null = null;
  private musicMasterGain: GainNode | null = null;
  private voiceMasterGain: GainNode | null = null;
  private musicVolumeScale = 1.0;
  private audioSessionType: string | null = null;
  private ctxStuckNeedsRecreate = false;
  private needsGestureResume = true;

  private entries: Partial<Record<CustomAudioSlot, SlotEntry>> = {};
  private corruptSlots: Partial<Record<CustomAudioSlot, string>> = {};
  private corruptMeta: Partial<Record<CustomAudioSlot, CorruptSlotDiagnostic>> =
    {};
  private migratedSlots: CustomAudioSlot[] = [];
  private dbReadFailed = false;
  private dbError: string | null = null;
  private lastError: Partial<Record<CustomAudioSlot, string>> = {};
  private slotStatus: Partial<Record<CustomAudioSlot, SlotPlaybackStatus>> = {};
  private htmlAudioPool: Partial<
    Record<CustomAudioSlot, HtmlAudioElementWithPlaysInline>
  > = {};

  private hydrated = false;
  private hydratePromise: Promise<void> | null = null;
  private unlocked = false;
  private unlockCleanup: (() => void) | null = null;

  private musicMuted = false;
  private voiceMuted = false;
  private onTitleScreen = true; // App starts on title screen
  private musicMode: MusicMode = loadStoredMusicMode();
  private customMusicFailed: Partial<
    Record<'titleSong' | LevelMusicSlot, boolean>
  > = {};

  // Built-in Web Audio backup soundtrack state (shared AudioContext, musicMasterGain & ducking)
  private builtInEngine = new BuiltInMusicEngine();
  private builtInEnvGain: GainNode | null = null;
  private builtInDuckGain: GainNode | null = null;
  private builtInTrack: BuiltInTrackId | null = null;
  private builtInActiveTrack: BuiltInTrackId | null = null;
  private builtInShouldPlay = false;
  private builtInPlaying = false;
  private builtInTesting = false;
  private builtInFadingOut = false;
  private builtInFadeTimer: number | null = null;
  private builtInToken = 0;

  // Title song playback state
  private titleSource: AudioBufferSourceNode | null = null;
  private titleEnvGain: GainNode | null = null;
  private titleDuckGain: GainNode | null = null;
  private titleFallbackEl: HTMLAudioElement | null = null;
  private titleWatchdogTimer: number | null = null;
  private titlePlaying = false;
  private titleTesting = false;
  private isFadingOut = false;
  private isDucked = false;
  private fadeTimer: number | null = null;
  private fadeRaf: number | null = null;
  private fadeInterval: number | null = null;
  private activeTitleToken = 0;

  // Generalized per-level custom music state (Levels 1–4, World 2 Levels 1–4 & Star Town)
  private levelTracks: Record<LevelMusicSlot, LevelTrackState> = {
    level1Music: createLevelTrackState('level1Music'),
    level2Music: createLevelTrackState('level2Music'),
    level3Music: createLevelTrackState('level3Music'),
    level4Music: createLevelTrackState('level4Music'),
    world2Level1Music: createLevelTrackState('world2Level1Music'),
    world2Level2Music: createLevelTrackState('world2Level2Music'),
    bgm_world2_level3: createLevelTrackState('bgm_world2_level3'),
    bgm_world2_level4: createLevelTrackState('bgm_world2_level4'),
    starTownMusic: createLevelTrackState('starTownMusic'),
  };

  // Voice playback state (single-slot: only one voice line at a time)
  private voiceSource: AudioBufferSourceNode | null = null;
  private voiceClipGain: GainNode | null = null;
  private voiceFallbackEl: HTMLAudioElement | null = null;
  private voiceFallbackTimer: number | null = null;
  private voiceWatchdogTimer: number | null = null;
  private voiceDecoding = false;
  private voiceOnStartedPending: (() => void) | null = null;
  private voiceOnEnded: ((reason: VoiceEndReason) => void) | null = null;
  private activeVoice: VoiceAudioSlot | null = null;
  private activeVoiceToken = 0;

  // Lightweight SFX playback state (non-ducking, never interrupts voices!)
  private sfxSource: AudioBufferSourceNode | null = null;
  private sfxClipGain: GainNode | null = null;
  private sfxFallbackEl: HTMLAudioElement | null = null;
  private sfxTimer: number | null = null;
  private activeSfx: SfxAudioSlot | null = null;
  private activeSfxToken = 0;

  private listeners = new Set<() => void>();
  private boundVisibility = () => this.handleVisibilityChange();
  private boundPageHide = () => this.handlePageHide();
  private boundPageShow = (e: PageTransitionEvent) => this.handlePageShow(e);
  private boundPlatformMute = (e: Event) => {
    const customEvent = e as CustomEvent<{muted?: boolean}>;
    if (typeof customEvent.detail?.muted === 'boolean') {
      this.setMuted(customEvent.detail.muted);
    }
  };
  private globalListenersAttached = false;

  constructor() {
    this.audioSessionType = ensurePlaybackAudioSession();
    this.attachGlobalListeners();
  }

  private attachGlobalListeners() {
    if (this.globalListenersAttached || typeof window === 'undefined') return;
    this.globalListenersAttached = true;
    window.addEventListener('playground-mute', this.boundPlatformMute);
    window.addEventListener('pagehide', this.boundPageHide);
    window.addEventListener('pageshow', this.boundPageShow);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.boundVisibility);
    }
    this.attachUnlockListeners();
  }

  private emit() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch {
        // Ignore subscriber errors
      }
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): CustomAudioSnapshot {
    const slots: Partial<Record<CustomAudioSlot, CustomAudioSlotMeta>> = {};
    const slotReadiness: Partial<Record<CustomAudioSlot, SlotReadiness>> = {};
    const slotDurations: Partial<Record<CustomAudioSlot, number>> = {};

    for (const slot of CUSTOM_AUDIO_SLOTS) {
      const entry = this.entries[slot];
      if (entry) {
        slots[slot] = {...entry.meta};
        if (entry.buffer && entry.bufferCtx === this.ctx) {
          slotReadiness[slot] = 'ready';
        } else if (entry.decodeFailed) {
          slotReadiness[slot] = 'fallback';
        } else if (entry.decoding) {
          slotReadiness[slot] = 'decoding';
        }
        const dur = entry.buffer?.duration ?? entry.durationSec;
        if (typeof dur === 'number' && Number.isFinite(dur) && dur > 0) {
          slotDurations[slot] = dur;
        }
      } else if (this.corruptSlots[slot]) {
        slotReadiness[slot] = 'empty';
      }
    }

    const l1 = this.levelTracks.level1Music;
    const l2 = this.levelTracks.level2Music;
    const l3 = this.levelTracks.level3Music;
    const l4 = this.levelTracks.level4Music;
    const w2l1 = this.levelTracks.world2Level1Music;
    const w2l2 = this.levelTracks.world2Level2Music;
    const w2l3 = this.levelTracks.bgm_world2_level3;
    const w2l4 = this.levelTracks.bgm_world2_level4;
    const stMusic = this.levelTracks.starTownMusic;
    return {
      hydrated: this.hydrated,
      unlocked: this.unlocked,
      audioSessionType: this.audioSessionType,
      contextState: this.ctx ? this.ctx.state : 'unavailable',
      slots,
      slotReadiness,
      slotDurations,
      slotStatus: {...this.slotStatus},
      corruptSlots: {...this.corruptSlots},
      corruptMeta: {...this.corruptMeta},
      migratedSlots: [...this.migratedSlots],
      dbReadFailed: this.dbReadFailed,
      dbError: this.dbError,
      titlePlaying: this.titlePlaying,
      titleTesting: this.titleTesting,
      level1Playing: l1.playing,
      level1Testing: l1.testing,
      level1FadingOut: l1.fadingOut,
      level2Playing: l2.playing,
      level2Testing: l2.testing,
      level2FadingOut: l2.fadingOut,
      level3Playing: l3.playing,
      level3Testing: l3.testing,
      level3FadingOut: l3.fadingOut,
      level4Playing: l4.playing,
      level4Testing: l4.testing,
      level4FadingOut: l4.fadingOut,
      world2Level1Playing: w2l1.playing,
      world2Level1Testing: w2l1.testing,
      world2Level1FadingOut: w2l1.fadingOut,
      world2Level2Playing: w2l2.playing,
      world2Level2Testing: w2l2.testing,
      world2Level2FadingOut: w2l2.fadingOut,
      bgmWorld2Level3Playing: w2l3.playing,
      bgmWorld2Level3Testing: w2l3.testing,
      bgmWorld2Level3FadingOut: w2l3.fadingOut,
      bgmWorld2Level4Playing: w2l4.playing,
      bgmWorld2Level4Testing: w2l4.testing,
      bgmWorld2Level4FadingOut: w2l4.fadingOut,
      starTownMusicPlaying: stMusic.playing,
      starTownMusicTesting: stMusic.testing,
      starTownMusicFadingOut: stMusic.fadingOut,
      musicMode: this.musicMode,
      builtInTrack: this.builtInTrack,
      builtInPlaying: this.builtInPlaying,
      builtInTesting: this.builtInTesting,
      builtInFadingOut: this.builtInFadingOut,
      customMusicFailed: {...this.customMusicFailed},
      activeVoice: this.activeVoice,
      activeSfx: this.activeSfx,
      bossVoicePlaying: this.isBossVoicePlaying(),
      isDucked: this.isDucked,
      isFadingOut: this.isFadingOut,
      lastError: {...this.lastError},
    };
  }

  public getMusicMode(): MusicMode {
    return this.musicMode;
  }

  public setMusicMode(mode: MusicMode): void {
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    saveStoredMusicMode(mode);

    // Stop any conflicting custom/built-in playback cleanly so two tracks never overlap
    if (mode === 'builtin') {
      this.stopTitleSongImmediate();
      this.stopAllLevelMusicImmediate();
    } else if (mode === 'custom') {
      this.stopBuiltInImmediate();
    } else {
      // 'automatic': stop built-in if a playable custom track exists for current screen
      if (
        this.onTitleScreen &&
        this.hasPlayableCustomSlot('titleSong') &&
        !this.builtInTesting
      ) {
        this.stopBuiltInImmediate();
      }
    }

    // Smooth immediate transition on Title screen
    if (this.onTitleScreen && this.unlocked && !this.musicMuted && !isDocumentHidden()) {
      if (mode === 'builtin') {
        this.ensureBuiltInPlaying('title', {restart: false, isTest: false, fadeInSec: 0.25});
      } else if (mode === 'custom') {
        if (this.hasSlot('titleSong')) {
          this.ensureTitleSongPlaying({restart: false, isTest: false, fadeInSec: 0.25});
        } else {
          this.stopTitleSongImmediate();
        }
      } else {
        // 'automatic'
        if (this.hasPlayableCustomSlot('titleSong')) {
          this.ensureTitleSongPlaying({restart: false, isTest: false, fadeInSec: 0.25});
        } else {
          this.stopTitleSongImmediate();
          this.ensureBuiltInPlaying('title', {restart: false, isTest: false, fadeInSec: 0.25});
        }
      }
    }
    this.emit();
  }

  public hasPlayableCustomSlot(slot: 'titleSong' | LevelMusicSlot): boolean {
    return this.hasSlot(slot) && !this.customMusicFailed[slot];
  }

  public isCustomMusicFailed(slot: 'titleSong' | LevelMusicSlot): boolean {
    return Boolean(this.customMusicFailed[slot]);
  }

  public hasSlot(slot: CustomAudioSlot): boolean {
    const entry = this.entries[slot];
    return Boolean(entry && entry.bytes && entry.bytes.byteLength > 0);
  }

  public isBossVoiceSlot(slot: CustomAudioSlot): slot is BossVoiceSlot {
    return (BOSS_VOICE_SLOTS as readonly string[]).includes(slot);
  }

  public isHeroStompSlot(slot: CustomAudioSlot): slot is HeroStompSlot {
    return (HERO_STOMP_SLOTS as readonly string[]).includes(slot);
  }

  public isSlotForHero(
    slot: HeroStompSlot,
    hero: 'potato' | 'carrot',
  ): boolean {
    const pool: readonly string[] =
      hero === 'carrot' ? CARROT_STOMP_SLOTS : POTATO_STOMP_SLOTS;
    return pool.includes(slot);
  }

  public getSavedHeroStompSlots(hero: 'potato' | 'carrot'): HeroStompSlot[] {
    const candidates: readonly HeroStompSlot[] =
      hero === 'carrot' ? CARROT_STOMP_SLOTS : POTATO_STOMP_SLOTS;
    return candidates.filter((slot) => {
      const entry = this.entries[slot];
      return Boolean(entry && hasPlausibleAudioPayload(entry.bytes).ok);
    });
  }

  /**
   * Self-heals `activeVoice` if a Web Audio source was dropped by an
   * interrupted/closed AudioContext, an HTMLAudioElement ended/errored without
   * emitting its callback, or a ghost flag survived with no nodes/timers.
   */
  private reconcileStaleVoiceState(): void {
    if (this.activeVoice === null) return;
    const hasWebAudioSource = this.voiceSource !== null;
    const hasHtmlEl = this.voiceFallbackEl !== null;

    if (
      hasHtmlEl &&
      (this.voiceFallbackEl!.ended || this.voiceFallbackEl!.error !== null)
    ) {
      this.stopVoice();
      return;
    }

    if (
      !hasWebAudioSource &&
      !hasHtmlEl &&
      !this.voiceDecoding &&
      this.voiceFallbackTimer === null &&
      this.voiceWatchdogTimer === null
    ) {
      this.stopVoice();
      return;
    }

    const ctxClosedOrInterrupted =
      !this.ctx ||
      this.ctx.state === 'closed' ||
      isInterruptedState(this.ctx.state);
    if (hasWebAudioSource && !hasHtmlEl && ctxClosedOrInterrupted) {
      this.stopVoice();
    }
  }

  public isAnyVoicePlaying(): boolean {
    this.reconcileStaleVoiceState();
    return this.activeVoice !== null;
  }

  public isLevelMusicSlot(slot: CustomAudioSlot): slot is LevelMusicSlot {
    return (LEVEL_MUSIC_SLOTS as readonly string[]).includes(slot);
  }

  public isMusicSlot(
    slot: CustomAudioSlot,
  ): slot is 'titleSong' | LevelMusicSlot {
    return slot === 'titleSong' || this.isLevelMusicSlot(slot);
  }

  public isSfxSlot(slot: CustomAudioSlot): slot is SfxAudioSlot {
    return (SFX_AUDIO_SLOTS as readonly string[]).includes(slot);
  }

  public isBossVoicePlaying(): boolean {
    return this.activeVoice !== null && this.isBossVoiceSlot(this.activeVoice);
  }

  public getSlotDurationMs(slot: CustomAudioSlot): number | null {
    const entry = this.entries[slot];
    const dur = entry?.buffer?.duration ?? entry?.durationSec;
    if (typeof dur === 'number' && Number.isFinite(dur) && dur > 0) {
      return dur * 1000;
    }
    return null;
  }

  private setSlotStatus(
    slot: CustomAudioSlot,
    status: SlotPlaybackStatus | null,
  ) {
    if (!status || status.state === 'idle') {
      if (this.slotStatus[slot]) {
        delete this.slotStatus[slot];
      }
      if (status?.state === 'idle') {
        this.emit();
        return;
      }
    } else {
      this.slotStatus[slot] = status;
    }
    this.emit();
  }

  private isAnyLevelTrackTesting(): boolean {
    return (
      LEVEL_MUSIC_SLOTS.some((slot) => this.levelTracks[slot].testing) ||
      this.builtInTesting
    );
  }

  private getMuteMessageForSlot(slot: CustomAudioSlot): string {
    if (this.isMusicSlot(slot)) {
      return this.voiceMuted
        ? 'Music is muted — tap Unmute to test'
        : 'Music is muted — unmute to test';
    }
    return this.musicMuted
      ? 'Sound is muted — tap Unmute to test'
      : 'Sound is muted — unmute to test';
  }

  private getMissingMessageForSlot(slot: CustomAudioSlot): string {
    const corrupt = this.corruptMeta[slot];
    if (corrupt) {
      return corrupt.reason;
    }
    if (this.corruptSlots[slot]) {
      return this.corruptSlots[slot]!;
    }
    return `No ${SLOT_DISPLAY_NAMES[slot]} saved — tap Choose MP3`;
  }

  // --- AudioContext lifecycle, recreation & iPadOS Safari recovery ---

  private invalidateBuffersForOldContext() {
    for (const slot of CUSTOM_AUDIO_SLOTS) {
      const entry = this.entries[slot];
      if (!entry) continue;
      entry.buffer = null;
      entry.bufferCtx = null;
      entry.decodePromise = null;
      entry.decoding = false;
      // Preserve entry.bytes and entry.durationSec! Keep decodeFailed only if it was
      // a true format error (not a context-close hiccup).
      if (
        entry.decodeError &&
        /closed|interrupted|unavailable|context/i.test(entry.decodeError)
      ) {
        entry.decodeFailed = false;
        entry.decodeError = null;
      }
    }
  }

  private recreateContext(): AudioContext | null {
    const oldCtx = this.ctx;
    this.ctx = null;
    this.musicMasterGain = null;
    this.voiceMasterGain = null;
    this.ctxStuckNeedsRecreate = false;

    // Reset any stale playing/duck/fade state tied to the old context
    this.clearFadeTimers();
    this.cleanupTitleNodes();
    this.titlePlaying = false;
    this.titleTesting = false;
    this.isFadingOut = false;

    this.clearBuiltInFadeTimer();
    this.cleanupBuiltInNodes();
    this.builtInPlaying = false;
    this.builtInTesting = false;
    this.builtInFadingOut = false;

    for (const slot of LEVEL_MUSIC_SLOTS) {
      const st = this.levelTracks[slot];
      this.clearLevelTrackFadeTimers(st);
      this.cleanupLevelTrackNodes(st);
      st.playing = false;
      st.testing = false;
      st.fadingOut = false;
      st.starting = false;
    }

    this.activeVoiceToken += 1;
    this.voiceOnEnded = null;
    this.cleanupVoiceNodes();
    this.activeVoice = null;
    this.stopSfxImmediate();
    this.isDucked = false;

    if (oldCtx) {
      try {
        oldCtx.onstatechange = null;
        if (oldCtx.state !== 'closed') {
          void oldCtx.close().catch(() => {});
        }
      } catch {
        // Ignore close errors
      }
    }

    this.invalidateBuffersForOldContext();
    return this.createFreshContext();
  }

  private createFreshContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ||
      (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      this.ctx = ctx;
      this.ctxStuckNeedsRecreate = false;
      this.musicMasterGain = null;
      this.voiceMasterGain = null;
      this.ensureMusicDestination(ctx);
      this.ensureVoiceDestination(ctx);
      ctx.onstatechange = () => {
        if (this.ctx !== ctx) return;
        const st = ctx.state;
        if (st === 'closed' || st !== 'running') {
          this.needsGestureResume = true;
          // Clear any stuck Web Audio-only voice immediately on close/interruption
          // so isAnyVoicePlaying() never stays latched true after an iPad Safari event.
          if (
            (st === 'closed' || isInterruptedState(st)) &&
            this.activeVoice !== null &&
            !this.voiceFallbackEl
          ) {
            this.stopVoice();
          }
          this.attachUnlockListeners();
        } else {
          this.needsGestureResume = false;
          this.ctxStuckNeedsRecreate = false;
          this.anchorActiveMasterGains(ctx);
          if (this.voiceSource && this.voiceOnStartedPending) {
            const fn = this.voiceOnStartedPending;
            this.voiceOnStartedPending = null;
            fn();
          }
        }
        this.emit();
      };
      return ctx;
    } catch {
      this.musicMasterGain = null;
      this.voiceMasterGain = null;
      return null;
    }
  }

  private ensureContext(allowRecreateIfStuck = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    this.audioSessionType = ensurePlaybackAudioSession();

    if (
      !this.ctx ||
      this.ctx.state === 'closed' ||
      (allowRecreateIfStuck && this.ctxStuckNeedsRecreate)
    ) {
      if (this.ctx) {
        return this.recreateContext();
      }
      this.invalidateBuffersForOldContext();
      return this.createFreshContext();
    }

    this.ensureMusicDestination(this.ctx);
    this.ensureVoiceDestination(this.ctx);
    return this.ctx;
  }

  private ensureMusicDestination(ctx: AudioContext): AudioNode {
    if (!this.musicMasterGain || this.musicMasterGain.context !== ctx) {
      const gain = ctx.createGain();
      setGainImmediate(
        gain.gain,
        ctx,
        this.musicMuted ? 0 : this.musicVolumeScale,
      );
      gain.connect(ctx.destination);
      this.musicMasterGain = gain;
    }
    return this.musicMasterGain;
  }

  private ensureVoiceDestination(ctx: AudioContext): AudioNode {
    if (!this.voiceMasterGain || this.voiceMasterGain.context !== ctx) {
      const gain = ctx.createGain();
      setGainImmediate(gain.gain, ctx, this.voiceMuted ? 0 : 1.0);
      gain.connect(ctx.destination);
      this.voiceMasterGain = gain;
    }
    return this.voiceMasterGain;
  }

  private anchorActiveMasterGains(ctx: AudioContext): void {
    if (!ctx || ctx.state === 'closed') return;
    if (this.musicMasterGain && this.musicMasterGain.context === ctx) {
      setGainImmediate(
        this.musicMasterGain.gain,
        ctx,
        this.musicMuted ? 0 : this.musicVolumeScale,
      );
    }
    if (this.voiceMasterGain && this.voiceMasterGain.context === ctx) {
      setGainImmediate(
        this.voiceMasterGain.gain,
        ctx,
        this.voiceMuted ? 0 : 1.0,
      );
    }
    if (!this.activeVoice) {
      this.isDucked = false;
      if (this.titleDuckGain && this.titleDuckGain.context === ctx) {
        setGainImmediate(this.titleDuckGain.gain, ctx, 1.0);
      }
      if (this.builtInDuckGain && this.builtInDuckGain.context === ctx) {
        setGainImmediate(this.builtInDuckGain.gain, ctx, 1.0);
      }
      for (const slot of LEVEL_MUSIC_SLOTS) {
        const st = this.levelTracks[slot];
        if (st.duckGain && st.duckGain.context === ctx) {
          setGainImmediate(st.duckGain.gain, ctx, 1.0);
        }
      }
    }
  }

  private applyMusicMasterGain() {
    const target = this.musicMuted ? 0 : this.musicVolumeScale;
    if (this.ctx && this.musicMasterGain && this.ctx.state !== 'closed') {
      if (!this.musicMuted && target > 0) {
        setGainImmediate(this.musicMasterGain.gain, this.ctx, target);
      } else {
        setGainRamped(
          this.musicMasterGain.gain,
          this.ctx,
          target,
          0.015,
          'target',
          this.musicMuted ? this.musicVolumeScale : 0,
        );
      }
    }
    if (this.titleFallbackEl) {
      try {
        this.titleFallbackEl.muted = this.musicMuted;
        if (!this.isFadingOut) {
          this.titleFallbackEl.volume = Math.max(
            0,
            Math.min(
              1,
              TITLE_NORMAL_VOLUME *
                this.musicVolumeScale *
                (this.activeVoice ? TITLE_DUCK_FACTOR : 1.0),
            ),
          );
        }
      } catch {
        // Read-only volume on iOS Safari
      }
    }
    for (const slot of LEVEL_MUSIC_SLOTS) {
      const st = this.levelTracks[slot];
      if (st.fallbackEl) {
        try {
          st.fallbackEl.muted = this.musicMuted;
          if (!st.fadingOut) {
            st.fallbackEl.volume = Math.max(
              0,
              Math.min(
                1,
                LEVEL_MUSIC_NORMAL_VOLUME *
                  this.musicVolumeScale *
                  (this.activeVoice ? LEVEL_DUCK_FACTOR : 1.0),
              ),
            );
          }
        } catch {
          // Read-only volume on iOS Safari
        }
      }
    }
  }

  private applyVoiceMasterGain() {
    const target = this.voiceMuted ? 0 : 1.0;
    if (this.ctx && this.voiceMasterGain && this.ctx.state !== 'closed') {
      setGainImmediate(this.voiceMasterGain.gain, this.ctx, target);
    }
    if (this.voiceFallbackEl) {
      try {
        this.voiceFallbackEl.muted = this.voiceMuted;
      } catch {
        // Ignore mute assignment error
      }
    }
  }

  /**
   * Scales custom music tracks in sync with the game's music volume setting
   * (`defaultMusicVolume`, where 0.2 maps to 1.0x balanced playback level).
   */
  public setMusicVolume(configVolume: number): void {
    if (!Number.isFinite(configVolume)) return;
    const clamped = Math.max(0, Math.min(1, configVolume));
    this.musicVolumeScale =
      DEFAULT_CONFIG_MUSIC_VOLUME > 0
        ? Math.min(2.0, clamped / DEFAULT_CONFIG_MUSIC_VOLUME)
        : clamped;
    this.applyMusicMasterGain();
  }

  private attachUnlockListeners() {
    if (typeof window === 'undefined' || this.unlockCleanup) return;
    const onGesture = () => {
      this.unlock();
    };
    const cleanup = () => {
      for (const ev of UNLOCK_EVENTS) {
        window.removeEventListener(ev, onGesture, true);
      }
      if (this.unlockCleanup === cleanup) {
        this.unlockCleanup = null;
      }
    };
    this.unlockCleanup = cleanup;
    for (const ev of UNLOCK_EVENTS) {
      window.addEventListener(ev, onGesture, {capture: true, passive: true});
    }
  }

  public resumeEligibleMusicAfterUnlock() {
    if (this.musicMuted || isDocumentHidden()) return;
    const allowCustom = this.musicMode !== 'builtin';
    if (
      allowCustom &&
      this.onTitleScreen &&
      this.hasPlayableCustomSlot('titleSong') &&
      !this.titlePlaying &&
      !this.isAnyLevelTrackTesting() &&
      !this.isFadingOut
    ) {
      this.ensureTitleSongPlaying();
    }
    if (allowCustom) {
      for (const slot of LEVEL_MUSIC_SLOTS) {
        const st = this.levelTracks[slot];
        if (
          st.isActiveLevel &&
          st.shouldPlay &&
          this.hasPlayableCustomSlot(slot) &&
          !st.playing &&
          !st.starting &&
          !st.fadingOut
        ) {
          this.ensureLevelTrackPlaying(slot, {restart: false, isTest: false});
        }
      }
    }
    if (
      this.builtInActiveTrack &&
      this.builtInShouldPlay &&
      !this.builtInPlaying &&
      !this.builtInFadingOut &&
      !this.titleTesting &&
      !LEVEL_MUSIC_SLOTS.some((s) => this.levelTracks[s].testing)
    ) {
      this.ensureBuiltInPlaying(this.builtInActiveTrack, {
        restart: false,
        isTest: false,
        fadeInSec: 0.25,
      });
    }
  }

  /**
   * Synchronously unlocks Web Audio & sets iOS `audioSession = 'playback'` inside
   * a user tap gesture. ZERO `await` before `kickstartSilentAudio()` + `ctx.resume()`.
   * Recreates the entire AudioContext graph if `'closed'` or previously stuck.
   */
  public unlock(options?: {
    skipAutoMusic?: boolean;
    forceRecreateIfStuck?: boolean;
  }): AudioContext | null {
    this.audioSessionType = ensurePlaybackAudioSession();
    // Do NOT tear down a live suspended/interrupted context on routine gesture unlocks —
    // rapid close()+new AudioContext() kills in-flight resume() on iPad Safari.
    const ctx = this.ensureContext(options?.forceRecreateIfStuck ?? false);
    const wasUnlocked = this.unlocked;
    this.unlocked = true;

    if (ctx && ctx.state !== 'closed') {
      this.anchorActiveMasterGains(ctx);
      if (ctx.state !== 'running') {
        this.needsGestureResume = true;
        kickstartSilentAudio(ctx);
        try {
          const p = ctx.resume();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (this.ctx !== ctx) return;
              if (ctx.state === 'running') {
                this.needsGestureResume = false;
                this.ctxStuckNeedsRecreate = false;
                this.anchorActiveMasterGains(ctx);
                this.unlockCleanup?.();
              } else {
                this.attachUnlockListeners();
              }
              this.emit();
              if (!options?.skipAutoMusic) {
                this.resumeEligibleMusicAfterUnlock();
              }
            }).catch(() => {
              // Keep listeners attached so the next gesture retries cleanly.
              this.attachUnlockListeners();
            });
          }
        } catch {
          // Keep listeners attached so the next gesture retries cleanly.
          this.attachUnlockListeners();
        }
      } else {
        this.needsGestureResume = false;
        this.ctxStuckNeedsRecreate = false;
        this.unlockCleanup?.();
      }
    } else {
      this.needsGestureResume = true;
      this.attachUnlockListeners();
    }

    if (!wasUnlocked) {
      this.emit();
    }

    if (!options?.skipAutoMusic) {
      this.resumeEligibleMusicAfterUnlock();
    }
    return ctx;
  }

  private resetTransientPlaybackState(revokeUrls: boolean) {
    this.clearFadeTimers();
    this.cleanupTitleNodes();
    this.titlePlaying = false;
    this.titleTesting = false;
    this.isFadingOut = false;

    this.clearBuiltInFadeTimer();
    this.cleanupBuiltInNodes();
    this.builtInPlaying = false;
    this.builtInTesting = false;
    this.builtInFadingOut = false;

    for (const slot of LEVEL_MUSIC_SLOTS) {
      const st = this.levelTracks[slot];
      this.captureLevelTrackOffset(st);
      this.clearLevelTrackFadeTimers(st);
      this.cleanupLevelTrackNodes(st);
      st.playing = false;
      st.testing = false;
      st.fadingOut = false;
      st.starting = false;
    }

    this.activeVoiceToken += 1;
    this.voiceOnEnded = null;
    this.cleanupVoiceNodes();
    this.activeVoice = null;
    this.stopSfxImmediate();
    this.isDucked = false;

    // Clear stale "playing"/"loading" badges so buttons never look stuck
    for (const slot of CUSTOM_AUDIO_SLOTS) {
      const s = this.slotStatus[slot];
      if (s && (s.state === 'playing' || s.state === 'loading')) {
        delete this.slotStatus[slot];
      }
    }

    if (revokeUrls) {
      for (const slot of CUSTOM_AUDIO_SLOTS) {
        this.revokeEntryObjectUrl(this.entries[slot]);
      }
    }
  }

  private handlePageHide() {
    this.resetTransientPlaybackState(true);
    this.needsGestureResume = true;
    this.emit();
  }

  private handlePageShow(e: PageTransitionEvent) {
    // On bfcache restore or Preview reopen, clear any stuck flags/gains, revoke
    // prior-session ObjectURLs, and require a fresh context check on next gesture.
    this.resetTransientPlaybackState(true);
    this.needsGestureResume = true;
    if (e.persisted || !this.ctx || this.ctx.state !== 'running') {
      this.ctxStuckNeedsRecreate =
        e.persisted || Boolean(this.ctx && isInterruptedState(this.ctx.state));
      this.attachUnlockListeners();
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.anchorActiveMasterGains(this.ctx);
      if (this.unlocked && !this.musicMuted && !isDocumentHidden()) {
        this.resumeEligibleMusicAfterUnlock();
      }
    }
    this.emit();
  }

  private handleVisibilityChange() {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      this.resetTransientPlaybackState(true);
      this.needsGestureResume = true;
      this.emit();
      return;
    }

    // Returning to foreground: clear stuck duck/fade/playing flags and re-verify
    this.isDucked = false;
    this.isFadingOut = false;
    this.needsGestureResume = true;
    if (this.ctx && this.ctx.state !== 'closed') {
      this.anchorActiveMasterGains(this.ctx);
      if (this.ctx.state !== 'running') {
        this.attachUnlockListeners();
      }
    } else {
      this.attachUnlockListeners();
    }
    if (this.unlocked && !this.musicMuted) {
      this.resumeEligibleMusicAfterUnlock();
    }
    this.emit();
  }

  // --- Fresh Blob / ObjectURL, Reusable <audio playsInline>, & Decoding ---

  /**
   * Always mints a brand-new `Blob` + fresh `ObjectURL` from owned `ArrayBuffer`
   * bytes so revoked/stale URLs from a prior iPad Safari session are never reused.
   */
  private mintFreshObjectUrl(entry: SlotEntry): string | null {
    if (!entry.bytes || entry.bytes.byteLength === 0) return null;
    if (
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      return null;
    }
    // Release any previous URL first to avoid leaking memory
    this.revokeEntryObjectUrl(entry);
    try {
      const mimeType = sniffAudioMimeType(
        entry.bytes,
        entry.meta.fileName,
        entry.meta.mimeType,
      );
      const typedBlob = mintAudioBlob(
        entry.bytes,
        mimeType,
        entry.meta.fileName,
      );
      entry.meta.mimeType = mimeType;
      entry.objectUrl = URL.createObjectURL(typedBlob);
      return entry.objectUrl;
    } catch {
      return null;
    }
  }

  private revokeEntryObjectUrl(entry: SlotEntry | undefined) {
    if (!entry?.objectUrl) return;
    try {
      URL.revokeObjectURL(entry.objectUrl);
    } catch {
      // Ignore revoke errors
    }
    entry.objectUrl = null;
  }

  private getOrCreateHtmlAudioEl(
    slot: CustomAudioSlot,
  ): HtmlAudioElementWithPlaysInline {
    const existing = this.htmlAudioPool[slot];
    if (existing) return existing;
    const el = new Audio() as HtmlAudioElementWithPlaysInline;
    el.preload = 'auto';
    el.setAttribute('playsinline', 'true');
    el.setAttribute('webkit-playsinline', 'true');
    el.playsInline = true;
    this.htmlAudioPool[slot] = el;
    return el;
  }

  private decodeEntry(entry: SlotEntry): Promise<AudioBuffer | null> {
    const ctx = this.ensureContext();
    if (entry.buffer && entry.bufferCtx === ctx) {
      return Promise.resolve(entry.buffer);
    }
    if (entry.buffer && entry.bufferCtx !== ctx) {
      entry.buffer = null;
      entry.bufferCtx = null;
      entry.decodePromise = null;
    }
    if (entry.decodeFailed) return Promise.resolve(null);
    if (entry.decodePromise) return entry.decodePromise;

    const slot = entry.meta.slot;
    const payloadCheck = hasPlausibleAudioPayload(entry.bytes);
    if (!payloadCheck.ok) {
      entry.decodeFailed = true;
      entry.decodeError = `Missing audio data for '${entry.meta.fileName}' (${payloadCheck.reason}) — please reselect ${entry.meta.fileName}`;
      entry.meta.usedFallback = true;
      this.lastError[slot] = entry.decodeError;
      this.emit();
      return Promise.resolve(null);
    }

    if (!ctx) {
      entry.decodeFailed = true;
      entry.decodeError = 'Web Audio API unavailable';
      entry.meta.usedFallback = true;
      return Promise.resolve(null);
    }

    entry.decoding = true;
    this.emit();

    const p = decodeAudioDataCompat(ctx, entry.bytes)
      .then((decoded) => {
        if (this.entries[slot] === entry && this.ctx === ctx) {
          entry.buffer = decoded;
          entry.bufferCtx = ctx;
          entry.durationSec =
            Number.isFinite(decoded.duration) && decoded.duration > 0
              ? decoded.duration
              : null;
          entry.decodeFailed = false;
          entry.decodeError = null;
          entry.decoding = false;
          entry.decodePromise = null;
          entry.meta.usedFallback = false;
          delete this.lastError[slot];
          this.emit();
        } else if (this.entries[slot] === entry) {
          // Context rotated mid-decode — clear promise so caller re-decodes cleanly
          entry.decoding = false;
          entry.decodePromise = null;
        }
        return decoded;
      })
      .catch((err) => {
        const msg = formatAudioError(err);
        console.warn(
          `[customAudioManager] decodeAudioData failed for "${slot}" (${msg}), will use HTML Audio fallback:`,
          err,
        );
        if (this.entries[slot] === entry) {
          entry.decodeFailed = true;
          entry.decodeError = msg;
          entry.decoding = false;
          entry.decodePromise = null;
          entry.meta.usedFallback = true;
          this.emit();
        }
        return null;
      });

    entry.decodePromise = p;
    return p;
  }

  private eagerPreDecodeHydrated() {
    // Decode voices + title song first, gently serialized to avoid memory spikes on iPad
    const queue = HYDRATE_DECODE_ORDER.map((slot) => this.entries[slot]).filter(
      (e): e is SlotEntry =>
        Boolean(e && (!e.buffer || e.bufferCtx !== this.ctx) && !e.decodeFailed),
    );
    if (!queue.length) return;
    void (async () => {
      for (const entry of queue) {
        if (this.entries[entry.meta.slot] !== entry) continue;
        if ((entry.buffer && entry.bufferCtx === this.ctx) || entry.decodeFailed) {
          continue;
        }
        try {
          await this.decodeEntry(entry);
        } catch {
          // Handled inside decodeEntry
        }
      }
    })();
  }

  // --- Persistence hydration / re-read / save / clear ---

  public async hydrate(): Promise<void> {
    if (this.hydrated && !this.dbReadFailed) return;
    if (this.hydratePromise) return this.hydratePromise;
    this.hydratePromise = (async () => {
      try {
        const {
          records,
          errors,
          corruptMeta,
          migratedSlots,
          dbReadFailed,
          dbError,
        } = await loadAllCustomAudioWithDiagnostics();

        this.dbReadFailed = Boolean(dbReadFailed);
        this.dbError = dbError ?? null;

        if (migratedSlots.length > 0) {
          const merged = new Set([...this.migratedSlots, ...migratedSlots]);
          this.migratedSlots = CUSTOM_AUDIO_SLOTS.filter((s) => merged.has(s));
        }

        for (const slot of CUSTOM_AUDIO_SLOTS) {
          const err = errors[slot];
          const metaDiag = corruptMeta[slot];
          const rec = records[slot];

          if (rec) {
            // Do not overwrite if user picked/imported a new file during hydration
            if (!this.entries[slot]) {
              delete this.corruptSlots[slot];
              delete this.corruptMeta[slot];
              if (this.slotStatus[slot]?.state === 'error') {
                delete this.slotStatus[slot];
              }
              delete this.lastError[slot];
              this.entries[slot] = this.makeEntryFromRecord(rec, true);
            }
            continue;
          }

          if (err && !this.entries[slot]) {
            this.corruptSlots[slot] = err;
            if (metaDiag) {
              this.corruptMeta[slot] = metaDiag;
            }
            this.lastError[slot] = err;
            this.slotStatus[slot] = {state: 'error', message: err};
          } else if (metaDiag && !this.entries[slot] && !this.corruptSlots[slot]) {
            // Metadata backup remembers a filename whose bytes are absent in IndexedDB
            this.corruptMeta[slot] = metaDiag;
          }
        }
      } catch (err) {
        this.dbReadFailed = true;
        this.dbError = err instanceof Error ? err.message : String(err);
        console.warn('[customAudioManager] Hydration failed safely:', err);
      } finally {
        this.hydratePromise = null;
      }
      this.hydrated = true;
      this.emit();

      // Eagerly decode all saved clips into memory so taps never wait on IndexedDB/decoding!
      this.eagerPreDecodeHydrated();

      // If user already tapped/unlocked before IndexedDB finished hydrating, resume eligible music!
      if (this.unlocked) {
        this.resumeEligibleMusicAfterUnlock();
      }
    })();
    return this.hydratePromise;
  }

  /**
   * Safely re-checks IndexedDB without ever wiping or overwriting any slot
   * already loaded in memory (recovers from transient iPad Safari wake errors
   * or catches slots saved earlier before the modal reopened).
   */
  public async rehydrateIfNeeded(): Promise<void> {
    if (!this.hydrated || this.dbReadFailed) {
      await this.hydrate();
      return;
    }
    try {
      const {records, errors, corruptMeta, migratedSlots, dbReadFailed, dbError} =
        await loadAllCustomAudioWithDiagnostics();
      let changed = false;
      if (Boolean(dbReadFailed) !== this.dbReadFailed) {
        this.dbReadFailed = Boolean(dbReadFailed);
        this.dbError = dbError ?? null;
        changed = true;
      }
      if (migratedSlots.length > 0) {
        const merged = new Set([...this.migratedSlots, ...migratedSlots]);
        this.migratedSlots = CUSTOM_AUDIO_SLOTS.filter((s) => merged.has(s));
        changed = true;
      }
      for (const slot of CUSTOM_AUDIO_SLOTS) {
        const rec = records[slot];
        if (rec && !this.entries[slot]) {
          delete this.corruptSlots[slot];
          delete this.corruptMeta[slot];
          delete this.lastError[slot];
          if (this.slotStatus[slot]?.state === 'error') {
            delete this.slotStatus[slot];
          }
          this.entries[slot] = this.makeEntryFromRecord(rec, true);
          changed = true;
        } else if (!rec && !this.entries[slot]) {
          const err = errors[slot];
          const metaDiag = corruptMeta[slot];
          if (err && this.corruptSlots[slot] !== err) {
            this.corruptSlots[slot] = err;
            this.lastError[slot] = err;
            this.slotStatus[slot] = {state: 'error', message: err};
            changed = true;
          }
          if (metaDiag && !this.corruptMeta[slot]) {
            this.corruptMeta[slot] = metaDiag;
            changed = true;
          }
        }
      }
      if (changed) {
        this.emit();
        this.eagerPreDecodeHydrated();
      }
    } catch {
      // Never discard in-memory clips on transient re-read error
    }
  }

  /**
   * Re-reads a single slot straight from IndexedDB if in-memory cache is missing
   * or `byteLength === 0`, migrating legacy Blob/File records in-place when readable.
   */
  private async ensureSlotLoadedFromDb(
    slot: CustomAudioSlot,
  ): Promise<{entry: SlotEntry | null; error: string | null}> {
    const existing = this.entries[slot];
    if (existing && hasPlausibleAudioPayload(existing.bytes).ok) {
      return {entry: existing, error: null};
    }

    const {record, error, fileName} = await loadCustomAudioWithDiagnostics(slot);
    if (record && hasPlausibleAudioPayload(record.bytes).ok) {
      const freshEntry = this.makeEntryFromRecord(record, true);
      this.entries[slot] = freshEntry;
      delete this.corruptSlots[slot];
      delete this.corruptMeta[slot];
      delete this.lastError[slot];
      this.emit();
      return {entry: freshEntry, error: null};
    }

    if (error) {
      this.corruptSlots[slot] = error;
      this.corruptMeta[slot] = {slot, fileName, reason: error};
      this.lastError[slot] = error;
      this.slotStatus[slot] = {state: 'error', message: error};
      this.emit();
      return {entry: null, error};
    }

    return {entry: null, error: null};
  }

  private makeEntryFromRecord(
    rec: StoredCustomAudio,
    persisted: boolean,
  ): SlotEntry {
    const lowerName = (rec.fileName || '').toLowerCase();
    const mime = (rec.mimeType || '').toLowerCase();
    const isMp3 =
      lowerName.endsWith('.mp3') ||
      mime === 'audio/mpeg' ||
      mime === 'audio/mp3' ||
      mime === 'audio/x-mpeg';
    const ownedBytes = rec.bytes.slice(0);
    return {
      meta: {
        slot: rec.slot,
        fileName: rec.fileName,
        mimeType: rec.mimeType,
        size: ownedBytes.byteLength,
        updatedAt: rec.updatedAt,
        persisted,
        isMp3,
        usedFallback: false,
      },
      bytes: ownedBytes,
      objectUrl: null,
      buffer: null,
      bufferCtx: null,
      decodeFailed: false,
      decodeError: null,
      decodePromise: null,
      decoding: false,
      durationSec: null,
    };
  }

  public async setClip(
    slot: CustomAudioSlot,
    file: File,
  ): Promise<{
    ok: boolean;
    error?: string;
    persisted?: boolean;
    warning?: string;
    method?: PlaybackMethod;
    durationSec?: number;
    size?: number;
  }> {
    this.unlock({skipAutoMusic: true});
    const validation = validateAudioFile(file);
    if (!validation.valid) {
      const msg = validation.error ?? 'Invalid audio file.';
      this.lastError[slot] = msg;
      this.slotStatus[slot] = {state: 'error', message: msg};
      this.emit();
      return {ok: false, error: msg};
    }

    try {
      const {record, persisted} = await saveCustomAudio(slot, file);

      // Stop any active playback for this slot and release old ObjectURL
      if (slot === 'titleSong') {
        this.stopTitleSongImmediate();
      } else if (this.isLevelMusicSlot(slot)) {
        this.stopLevelTrackImmediate(slot);
      } else if (this.isSfxSlot(slot)) {
        if (this.activeSfx === slot) this.stopSfxImmediate();
      } else if (this.activeVoice === slot) {
        this.stopVoice();
      }
      this.revokeEntryObjectUrl(this.entries[slot]);

      const entry = this.makeEntryFromRecord(record, persisted);
      this.entries[slot] = entry;
      delete this.corruptSlots[slot];
      delete this.corruptMeta[slot];
      delete this.lastError[slot];
      if (this.isMusicSlot(slot)) {
        delete this.customMusicFailed[slot];
      }
      this.slotStatus[slot] = {
        state: 'loading',
        message: 'Preparing audio...',
      };
      this.emit();

      // Decode immediately right on save so tapping Test works synchronously!
      const decoded = await this.decodeEntry(entry);

      let method: PlaybackMethod = 'Web Audio';
      let warning: string | undefined;
      const sizeLabel = formatFileSize(entry.bytes.byteLength);
      if (decoded) {
        method = 'Web Audio';
        const durLabel = formatDurationLabel(entry.durationSec);
        this.slotStatus[slot] = {
          state: 'idle',
          message: durLabel
            ? `Saved ${sizeLabel} · Ready (${durLabel})`
            : `Saved ${sizeLabel} · Ready`,
          method,
          durationSec: entry.durationSec ?? undefined,
        };
      } else {
        method = 'HTML Audio';
        warning = `Saved ${sizeLabel} · HTML Audio fallback (${entry.decodeError ?? 'decode unavailable'}). Tap Test to verify.`;
        this.slotStatus[slot] = {
          state: 'warn',
          message: warning,
          method,
        };
      }

      if (!persisted && !warning) {
        warning = `Loaded ${sizeLabel} for this session (device storage unavailable).`;
      } else if (!validation.isMp3 && !warning) {
        warning = `Saved ${sizeLabel} (MP3 recommended for best compatibility).`;
      }

      this.emit();
      return {
        ok: true,
        persisted,
        warning,
        method,
        durationSec: entry.durationSec ?? undefined,
        size: entry.bytes.byteLength,
      };
    } catch (err) {
      const msg = `Could not read '${file.name}': ${formatAudioError(err)}`;
      console.warn(`[customAudioManager] setClip failed for "${slot}":`, err);
      this.lastError[slot] = msg;
      this.slotStatus[slot] = {state: 'error', message: msg};
      this.emit();
      return {ok: false, error: msg};
    }
  }

  public async clearClip(slot: CustomAudioSlot): Promise<void> {
    if (slot === 'titleSong') {
      this.stopTitleSongImmediate();
    } else if (this.isLevelMusicSlot(slot)) {
      this.stopLevelTrackImmediate(slot);
    } else if (this.isSfxSlot(slot)) {
      if (this.activeSfx === slot) this.stopSfxImmediate();
    } else if (this.activeVoice === slot) {
      this.stopVoice();
    }
    this.revokeEntryObjectUrl(this.entries[slot]);
    delete this.entries[slot];
    delete this.corruptSlots[slot];
    delete this.corruptMeta[slot];
    delete this.lastError[slot];
    delete this.slotStatus[slot];
    if (this.isMusicSlot(slot)) {
      delete this.customMusicFailed[slot];
    }
    this.migratedSlots = this.migratedSlots.filter((s) => s !== slot);
    await deleteCustomAudio(slot);
    this.emit();
  }

  // --- Audio Pack Export & Import (Single Portable Versioned JSON File) ---

  /**
   * Step 1 of the iPad-safe Prepare -> Share flow:
   * Collects every currently saved slot with valid audio bytes (`byteLength > 0`),
   * encodes safely via chunked Base64 into one portable versioned JSON file,
   * constructs a `Blob`, `File` (`application/json`), and persistent `ObjectURL`,
   * and evaluates `navigator.share` / `navigator.canShare` support WITHOUT
   * auto-triggering a hidden download or revoking the URL.
   *
   * Caller owns revoking `pack.objectUrl` when replacing, dismissing, or unmounting.
   */
  public async prepareAudioPack(): Promise<PrepareAudioPackResult> {
    await this.rehydrateIfNeeded();

    const packedSlots: Partial<Record<CustomAudioSlot, AudioPackSlotEntry>> = {};
    const savedSlots: CustomAudioSlot[] = [];

    for (const slot of CUSTOM_AUDIO_SLOTS) {
      let entry = this.entries[slot];
      if (!entry || !entry.bytes || entry.bytes.byteLength === 0) {
        const dbCheck = await this.ensureSlotLoadedFromDb(slot);
        entry = dbCheck.entry ?? undefined;
      }
      if (!entry || !entry.bytes || entry.bytes.byteLength === 0) continue;

      const bytesCopy = entry.bytes.slice(0);
      if (bytesCopy.byteLength === 0) continue;
      const safeMime = sniffAudioMimeType(
        bytesCopy,
        entry.meta.fileName,
        entry.meta.mimeType,
      );
      packedSlots[slot] = {
        fileName: entry.meta.fileName || `${slot}.mp3`,
        mimeType: safeMime,
        byteLength: bytesCopy.byteLength,
        dataBase64: arrayBufferToBase64(bytesCopy),
        updatedAt: entry.meta.updatedAt || Date.now(),
      };
      savedSlots.push(slot);
    }

    if (savedSlots.length === 0) {
      return {
        ok: false,
        savedSlots: [],
        message: 'No saved recordings to export yet.',
      };
    }

    const exportedAt = new Date().toISOString();
    const pack: AudioPackFile = {
      format: AUDIO_PACK_FORMAT,
      version: AUDIO_PACK_VERSION,
      exportedAt,
      slots: packedSlots,
    };

    try {
      const mimeType = 'application/json';
      const jsonText = JSON.stringify(pack);
      const blob = new Blob([jsonText], {type: mimeType});
      const fileSizeBytes = blob.size;

      let file: File | null = null;
      if (typeof File === 'function') {
        try {
          file = new File([blob], AUDIO_PACK_FILENAME, {
            type: mimeType,
            lastModified: Date.now(),
          });
        } catch {
          file = null;
        }
      }

      let objectUrl: string | null = null;
      if (
        typeof URL !== 'undefined' &&
        typeof URL.createObjectURL === 'function'
      ) {
        try {
          objectUrl = URL.createObjectURL(blob);
        } catch {
          objectUrl = null;
        }
      }

      // Evaluate Web Share API file-sharing support cleanly without awaiting inside tap later
      let canShareFiles = false;
      let shareUnavailableReason: string | null = null;
      if (typeof File !== 'function' || !file) {
        shareUnavailableReason =
          "File sharing isn't available in this preview (File API unavailable).";
      } else if (
        typeof navigator === 'undefined' ||
        typeof navigator.share !== 'function'
      ) {
        shareUnavailableReason =
          "File sharing isn't available in this preview (navigator.share unavailable).";
      } else if (typeof navigator.canShare === 'function') {
        try {
          if (navigator.canShare({files: [file]})) {
            canShareFiles = true;
          } else {
            shareUnavailableReason =
              "This preview browser doesn't allow sharing this file type (canShare returned false).";
          }
        } catch (err) {
          shareUnavailableReason = `File sharing isn't available in this preview (${formatAudioError(err)}).`;
        }
      } else {
        // navigator.share exists without canShare — allow user to try synchronous share call
        canShareFiles = true;
      }

      const slotNames = savedSlots.map((s) => SLOT_DISPLAY_NAMES[s]);
      const countLabel =
        savedSlots.length === 1 ? '1 slot' : `${savedSlots.length} slots`;
      const sizeLabel = formatFileSize(fileSizeBytes);
      return {
        ok: true,
        savedSlots,
        pack: {
          fileName: AUDIO_PACK_FILENAME,
          mimeType,
          byteLength: fileSizeBytes,
          blob,
          file,
          objectUrl,
          savedSlots,
          slotNames,
          exportedAt,
          canShareFiles,
          shareUnavailableReason,
        },
        message: `Ready to save ${countLabel} (${sizeLabel}): ${AUDIO_PACK_FILENAME}.`,
      };
    } catch (err) {
      const msg = formatAudioError(err);
      return {
        ok: false,
        savedSlots: [],
        error: msg,
        message: `Could not prepare audio pack: ${msg}`,
      };
    }
  }

  /**
   * Backward-compatible wrapper that prepares the backup pack without
   * auto-triggering a hidden download (preserves iPad Safari gesture flow).
   */
  public async exportAudioPack(): Promise<ExportAudioPackResult> {
    const res = await this.prepareAudioPack();
    return {
      ok: res.ok,
      fileName: res.pack?.fileName,
      byteLength: res.pack?.byteLength,
      savedSlots: res.savedSlots,
      message: res.message,
      error: res.error,
    };
  }

  /**
   * Imports a portable Audio Pack JSON file in strict MERGE mode:
   * - Validates header/version gracefully (never modifies saved slots on invalid file).
   * - Restores ONLY the valid slots present in the file (partial packs supported!).
   * - STRICTLY preserves every other currently assigned slot in IndexedDB & memory.
   * - Decodes each restored clip right away so Test & Hero Select work immediately.
   */
  public async importAudioPack(file: File): Promise<ImportAudioPackResult> {
    this.unlock({skipAutoMusic: true});
    await this.rehydrateIfNeeded();

    if (!file) {
      return {
        ok: false,
        restoredSlots: [],
        failedSlots: [],
        preservedSlots: [],
        message: 'No backup file selected.',
        error: 'No backup file selected.',
      };
    }
    if (file.size === 0) {
      return {
        ok: false,
        restoredSlots: [],
        failedSlots: [],
        preservedSlots: [],
        message: `'${file.name}' is empty (0 B). No saved slots were changed.`,
        error: 'Empty file',
      };
    }

    let parsed: unknown;
    try {
      const text = await file.text();
      parsed = JSON.parse(text);
    } catch {
      return {
        ok: false,
        restoredSlots: [],
        failedSlots: [],
        preservedSlots: [],
        message: `'${file.name}' is not a valid Potato Sketch Audio Pack JSON file. No saved slots were changed.`,
        error: 'Invalid JSON',
      };
    }

    if (!parsed || typeof parsed !== 'object') {
      return {
        ok: false,
        restoredSlots: [],
        failedSlots: [],
        preservedSlots: [],
        message: `'${file.name}' is not a valid audio pack. No saved slots were changed.`,
        error: 'Invalid pack object',
      };
    }

    const packObj = parsed as Partial<AudioPackFile>;
    if (packObj.format !== AUDIO_PACK_FORMAT) {
      return {
        ok: false,
        restoredSlots: [],
        failedSlots: [],
        preservedSlots: [],
        message: `'${file.name}' is not a Potato Sketch Audio Pack file. No saved slots were changed.`,
        error: 'Invalid format header',
      };
    }
    if (typeof packObj.version !== 'number' || packObj.version > AUDIO_PACK_VERSION) {
      return {
        ok: false,
        restoredSlots: [],
        failedSlots: [],
        preservedSlots: [],
        message: `Unsupported audio pack version (${String(packObj.version)}). No saved slots were changed.`,
        error: 'Unsupported version',
      };
    }
    if (!packObj.slots || typeof packObj.slots !== 'object') {
      return {
        ok: false,
        restoredSlots: [],
        failedSlots: [],
        preservedSlots: [],
        message: `'${file.name}' does not contain a slots list. No saved slots were changed.`,
        error: 'Missing slots map',
      };
    }

    const rawSlots = packObj.slots as Record<string, unknown>;
    const entryKeys = Object.keys(rawSlots);
    if (entryKeys.length === 0) {
      return {
        ok: false,
        restoredSlots: [],
        failedSlots: [],
        preservedSlots: [],
        message: `'${file.name}' contains no audio slots to restore. No saved slots were changed.`,
        error: 'Empty slots map',
      };
    }

    const restoredSlots: CustomAudioSlot[] = [];
    const failedSlots: ImportAudioPackFailure[] = [];

    for (const rawKey of entryKeys) {
      const label = (CUSTOM_AUDIO_SLOTS as readonly string[]).includes(rawKey)
        ? SLOT_DISPLAY_NAMES[rawKey as CustomAudioSlot]
        : rawKey;

      if (!(CUSTOM_AUDIO_SLOTS as readonly string[]).includes(rawKey)) {
        failedSlots.push({
          slot: rawKey,
          label,
          reason: 'unknown slot',
        });
        continue;
      }

      const slot = rawKey as CustomAudioSlot;
      const rawEntry = rawSlots[slot];
      if (!rawEntry || typeof rawEntry !== 'object') {
        failedSlots.push({slot, label, reason: 'invalid entry'});
        continue;
      }

      const entryObj = rawEntry as Partial<AudioPackSlotEntry>;
      if (typeof entryObj.dataBase64 !== 'string' || !entryObj.dataBase64.trim()) {
        failedSlots.push({slot, label, reason: 'empty data'});
        continue;
      }

      let decodedBytes: ArrayBuffer;
      try {
        decodedBytes = base64ToArrayBuffer(entryObj.dataBase64);
      } catch (decodeErr) {
        failedSlots.push({
          slot,
          label,
          reason: `bad encoding (${formatAudioError(decodeErr)})`,
        });
        continue;
      }

      const payloadCheck = hasPlausibleAudioPayload(decodedBytes);
      if (!payloadCheck.ok) {
        failedSlots.push({
          slot,
          label,
          reason: payloadCheck.reason ?? 'empty data',
        });
        continue;
      }

      const fileName =
        typeof entryObj.fileName === 'string' && entryObj.fileName.trim()
          ? entryObj.fileName.trim()
          : `${slot}.mp3`;
      const mimeType = sniffAudioMimeType(
        decodedBytes,
        fileName,
        typeof entryObj.mimeType === 'string' ? entryObj.mimeType : undefined,
      );

      try {
        const {record, persisted} = await saveCustomAudioBytes(
          slot,
          decodedBytes,
          {
            fileName,
            mimeType,
            updatedAt:
              typeof entryObj.updatedAt === 'number' &&
              Number.isFinite(entryObj.updatedAt)
                ? entryObj.updatedAt
                : Date.now(),
          },
        );

        // Stop any active playback for ONLY this slot and release its old ObjectURL
        if (slot === 'titleSong') {
          this.stopTitleSongImmediate();
        } else if (this.isLevelMusicSlot(slot)) {
          this.stopLevelTrackImmediate(slot);
        } else if (this.isSfxSlot(slot)) {
          if (this.activeSfx === slot) this.stopSfxImmediate();
        } else if (this.activeVoice === slot) {
          this.stopVoice();
        }
        this.revokeEntryObjectUrl(this.entries[slot]);

        const freshEntry = this.makeEntryFromRecord(record, persisted);
        this.entries[slot] = freshEntry;
        delete this.corruptSlots[slot];
        delete this.corruptMeta[slot];
        delete this.lastError[slot];
        if (this.isMusicSlot(slot)) {
          delete this.customMusicFailed[slot];
        }
        this.migratedSlots = this.migratedSlots.filter((s) => s !== slot);

        // Decode right away so pressing Test or picking Potato/Carrot plays immediately!
        const audioBuf = await this.decodeEntry(freshEntry);
        const sizeLabel = formatFileSize(freshEntry.bytes.byteLength);
        if (audioBuf) {
          const durLabel = formatDurationLabel(freshEntry.durationSec);
          this.slotStatus[slot] = {
            state: 'idle',
            message: durLabel
              ? `Restored ${sizeLabel} · Ready (${durLabel})`
              : `Restored ${sizeLabel} · Ready`,
            method: 'Web Audio',
            durationSec: freshEntry.durationSec ?? undefined,
          };
        } else {
          this.slotStatus[slot] = {
            state: 'warn',
            message: `Restored ${sizeLabel} · HTML Audio fallback`,
            method: 'HTML Audio',
          };
        }

        restoredSlots.push(slot);
        this.emit();
      } catch (saveErr) {
        failedSlots.push({
          slot,
          label,
          reason: formatAudioError(saveErr),
        });
      }
    }

    const restoredSet = new Set(restoredSlots);
    const preservedSlots = CUSTOM_AUDIO_SLOTS.filter(
      (s) => !restoredSet.has(s) && this.hasSlot(s),
    );

    if (restoredSlots.length === 0) {
      const failText = failedSlots
        .map((f) => `${f.label} (${f.reason})`)
        .join(', ');
      return {
        ok: false,
        restoredSlots: [],
        failedSlots,
        preservedSlots,
        message: `No valid recordings found in '${file.name}'. Failed: ${failText}. Existing slots preserved.`,
        error: failText || 'No valid slots',
      };
    }

    // Resume Title song gently if on title screen and titleSong was restored
    if (
      this.onTitleScreen &&
      restoredSet.has('titleSong') &&
      !this.musicMuted &&
      !isDocumentHidden() &&
      !this.isAnyLevelTrackTesting()
    ) {
      this.ensureTitleSongPlaying({restart: false, isTest: false});
    }

    const restoredNames = restoredSlots
      .map((s) => SLOT_DISPLAY_NAMES[s])
      .join(', ');
    const countLabel =
      restoredSlots.length === 1 ? '1 slot' : `${restoredSlots.length} slots`;
    let message = `Restored ${countLabel}: ${restoredNames}`;
    if (failedSlots.length > 0) {
      const failSummary = failedSlots
        .map((f) => `${f.label} (${f.reason})`)
        .join(', ');
      message += ` • Failed: ${failSummary}`;
    } else if (preservedSlots.length > 0) {
      message += ' (other assigned slots preserved).';
    } else {
      message += '.';
    }

    this.emit();
    return {
      ok: true,
      restoredSlots,
      failedSlots,
      preservedSlots,
      message,
    };
  }

  // --- Screen & mute synchronization ---

  public setOnTitleScreen(isTitle: boolean): void {
    const changed = this.onTitleScreen !== isTitle;
    this.onTitleScreen = isTitle;
    if (isTitle && changed) {
      const wasAnyLevelPlaying = LEVEL_MUSIC_SLOTS.some((slot) => {
        const st = this.levelTracks[slot];
        return st.playing || st.starting;
      });
      for (const slot of LEVEL_MUSIC_SLOTS) {
        const st = this.levelTracks[slot];
        if (st.isActiveLevel || st.playing || st.starting) {
          this.fadeOutLevelTrack(slot, LEVEL_FADE_OUT_MS);
        }
        st.isActiveLevel = false;
        st.shouldPlay = false;
      }
      this.clearFadeTimers();
      this.isFadingOut = false;
      if (
        this.unlocked &&
        !this.musicMuted &&
        !isDocumentHidden() &&
        this.musicMode !== 'builtin' &&
        this.hasPlayableCustomSlot('titleSong') &&
        !this.isAnyLevelTrackTesting()
      ) {
        this.ensureTitleSongPlaying({
          restart: false,
          isTest: false,
          fadeInSec: wasAnyLevelPlaying ? 0.45 : DECLICK_IN_SEC,
        });
      }
      this.emit();
    }
  }

  public setTitleMuted(muted: boolean): void {
    this.setMusicMuted(muted);
  }

  public setMusicMuted(muted: boolean): void {
    this.musicMuted = muted;
    this.applyMusicMasterGain();
    if (muted) {
      this.stopTitleSongImmediate();
      this.pauseBuiltInImmediate();
      for (const slot of LEVEL_MUSIC_SLOTS) {
        this.pauseLevelTrackImmediate(slot);
      }
      return;
    }
    if (!this.unlocked || isDocumentHidden()) return;
    if (this.ctx && this.ctx.state !== 'closed' && this.ctx.state !== 'running') {
      kickstartSilentAudio(this.ctx);
      void this.ctx.resume().catch(() => {});
    }
    this.resumeEligibleMusicAfterUnlock();
  }

  public setVoiceMuted(muted: boolean): void {
    this.voiceMuted = muted;
    this.applyVoiceMasterGain();
    if (muted && this.activeVoice) {
      this.stopVoice();
    }
    if (muted && this.activeSfx) {
      this.stopSfxImmediate();
    }
    if (!muted && this.unlocked && !isDocumentHidden()) {
      if (
        this.ctx &&
        this.ctx.state !== 'closed' &&
        this.ctx.state !== 'running'
      ) {
        kickstartSilentAudio(this.ctx);
        void this.ctx.resume().catch(() => {});
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.setMusicMuted(muted);
    this.setVoiceMuted(muted);
  }

  public isTitleMuted(): boolean {
    return this.musicMuted;
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public isVoiceMuted(): boolean {
    return this.voiceMuted;
  }

  // --- Unified Test Action (All 22 slots use the exact same pipeline!) ---

  /**
   * Synchronously unlocks audio (handling `'suspended'`, `'interrupted'`, `'closed'`),
   * checks mute settings immediately, verifies non-empty saved audio data (awaiting
   * in-flight hydration or re-reading IndexedDB if missing/0 B), and starts dual-path
   * playback with inline diagnostic feedback right beside `Test`.
   */
  public testSlot(slot: CustomAudioSlot): SlotPlaybackStatus {
    // 1. Synchronously unlock & resume/recreate AudioContext BEFORE any await!
    this.unlock({skipAutoMusic: true, forceRecreateIfStuck: true});

    // 2. Check mute settings immediately (respect mute — never play loudly over mute!)
    if (this.isMusicSlot(slot) && this.musicMuted) {
      const status: SlotPlaybackStatus = {
        state: 'warn',
        message: this.getMuteMessageForSlot(slot),
      };
      this.setSlotStatus(slot, status);
      return status;
    }
    if (!this.isMusicSlot(slot) && this.voiceMuted) {
      const status: SlotPlaybackStatus = {
        state: 'warn',
        message: this.getMuteMessageForSlot(slot),
      };
      this.setSlotStatus(slot, status);
      return status;
    }

    // 3. Stop if this exact slot is already playing in Test mode
    if (slot === 'titleSong' && this.titleTesting && this.titlePlaying) {
      this.stopTitleSongImmediate();
      this.setSlotStatus(slot, {state: 'idle', message: ''});
      return {state: 'idle', message: ''};
    }
    if (this.isLevelMusicSlot(slot)) {
      const st = this.levelTracks[slot];
      if (st.testing && (st.playing || st.starting)) {
        this.stopLevelTrackImmediate(slot);
        this.setSlotStatus(slot, {state: 'idle', message: ''});
        return {state: 'idle', message: ''};
      }
    }
    if (this.isSfxSlot(slot) && this.activeSfx === slot) {
      this.stopSfxImmediate();
      this.setSlotStatus(slot, {state: 'idle', message: ''});
      return {state: 'idle', message: ''};
    }
    if (!this.isMusicSlot(slot) && !this.isSfxSlot(slot) && this.activeVoice === slot) {
      this.stopVoice();
      this.setSlotStatus(slot, {state: 'idle', message: ''});
      return {state: 'idle', message: ''};
    }

    // 4. If hydration is still in flight OR cache is missing/empty, re-verify from IndexedDB!
    const cached = this.entries[slot];
    const cacheValid = Boolean(
      cached && hasPlausibleAudioPayload(cached.bytes).ok,
    );
    if (!cacheValid) {
      const loadingStatus: SlotPlaybackStatus = {
        state: 'loading',
        message: 'Checking saved audio...',
      };
      this.setSlotStatus(slot, loadingStatus);
      void this.verifyFromDbAndTest(slot);
      return loadingStatus;
    }

    // 5. Cache valid -> start playback 100% SYNCHRONOUSLY inside this tap gesture!
    return this.startSlotTestImmediate(slot);
  }

  private async verifyFromDbAndTest(slot: CustomAudioSlot): Promise<void> {
    if (!this.hydrated && this.hydratePromise) {
      try {
        await this.hydratePromise;
      } catch {
        // Proceed to direct slot read
      }
    }
    const {entry, error} = await this.ensureSlotLoadedFromDb(slot);
    if (error) {
      this.setSlotStatus(slot, {state: 'error', message: error});
      return;
    }
    if (!entry) {
      this.setSlotStatus(slot, {
        state: 'warn',
        message: this.getMissingMessageForSlot(slot),
      });
      return;
    }
    this.startSlotTestImmediate(slot);
  }

  private startSlotTestImmediate(slot: CustomAudioSlot): SlotPlaybackStatus {
    if (slot === 'titleSong') {
      this.testTitleSong();
      return this.slotStatus[slot] ?? {state: 'loading', message: 'Starting...'};
    }
    if (this.isLevelMusicSlot(slot)) {
      this.testLevelTrack(slot);
      return this.slotStatus[slot] ?? {state: 'loading', message: 'Starting...'};
    }
    if (this.isSfxSlot(slot)) {
      this.playSfxSlot(slot, {isTest: true});
      return this.slotStatus[slot] ?? {state: 'loading', message: 'Starting...'};
    }
    this.playVoiceSlot(slot, {isTest: true});
    return this.slotStatus[slot] ?? {state: 'loading', message: 'Starting...'};
  }

  // --- Shared Music Node Graph & HTMLAudio Fallback Starters ---

  private startWebAudioMusic(params: {
    slot: CustomAudioSlot;
    entry: SlotEntry;
    buffer: AudioBuffer;
    normalVolume: number;
    offsetSec: number;
    fadeInSec: number;
    duckTarget: number;
    onEnded: (src: AudioBufferSourceNode) => void;
    onContextStuck: (state: string) => void;
  }): {
    source: AudioBufferSourceNode;
    envGain: GainNode;
    duckGain: GainNode;
    startCtxTime: number;
    safeOffset: number;
    watchdogTimer: number | null;
  } | null {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === 'closed') {
      return null;
    }

    if (ctx.state !== 'running') {
      kickstartSilentAudio(ctx);
      try {
        void ctx.resume().catch(() => {});
      } catch {
        // Ignore resume sync throw
      }
    }

    this.anchorActiveMasterGains(ctx);

    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    const source = ctx.createBufferSource();
    source.buffer = params.buffer;
    source.loop = true;

    const envGain = ctx.createGain();
    setGainImmediate(envGain.gain, ctx, 0.0001);
    setGainRamped(
      envGain.gain,
      ctx,
      params.normalVolume,
      Math.max(0.02, params.fadeInSec),
      'linear',
      0.0001,
    );

    const duckGain = ctx.createGain();
    setGainImmediate(duckGain.gain, ctx, params.duckTarget);

    source.connect(envGain);
    envGain.connect(duckGain);
    duckGain.connect(this.ensureMusicDestination(ctx));

    source.onended = () => {
      params.onEnded(source);
    };

    const safeOffset =
      params.buffer.duration > 0
        ? Math.max(0, params.offsetSec % params.buffer.duration)
        : 0;

    try {
      source.start(0, safeOffset);
    } catch (err) {
      try {
        source.disconnect();
        envGain.disconnect();
        duckGain.disconnect();
      } catch {
        // Ignore disconnect cleanup
      }
      console.warn(
        `[customAudioManager] source.start failed for "${params.slot}":`,
        err,
      );
      return null;
    }

    let watchdogTimer: number | null = null;
    if (ctx.state !== 'running' && typeof window !== 'undefined') {
      watchdogTimer = window.setTimeout(() => {
        if (this.ctx && this.ctx.state !== 'running' && !this.musicMuted) {
          // Keep the live context intact and ensure capture-phase unlock retries on next tap
          // instead of marking it stuck for destructive teardown on iPad Safari.
          this.attachUnlockListeners();
          params.onContextStuck(this.ctx.state);
        }
      }, RESUME_FALLBACK_TIMEOUT_MS);
    }

    return {
      source,
      envGain,
      duckGain,
      startCtxTime: now,
      safeOffset,
      watchdogTimer,
    };
  }

  private startHtmlAudioMusic(params: {
    slot: CustomAudioSlot;
    entry: SlotEntry;
    normalVolume: number;
    offsetSec: number;
    duckTarget: number;
    isCurrent: () => boolean;
    attemptReason?: string;
    onPlaySuccess: (el: HTMLAudioElement) => void;
    onPlayError: (errMsg: string) => void;
  }): HtmlAudioElementWithPlaysInline | null {
    // Always mint a fresh Blob + fresh ObjectURL from owned bytes!
    const url = this.mintFreshObjectUrl(params.entry);
    if (!url) {
      params.onPlayError(
        `Could not build audio stream for '${params.entry.meta.fileName}'`,
      );
      return null;
    }
    const el = this.getOrCreateHtmlAudioEl(params.slot);
    el.onended = null;
    el.onerror = () => {
      if (!params.isCurrent()) return;
      const errMsg = formatMediaError(el);
      const prefix = params.attemptReason ? `${params.attemptReason}; ` : '';
      params.onPlayError(`${prefix}${errMsg}`);
    };
    const vol = Math.max(
      0,
      Math.min(1, params.normalVolume * this.musicVolumeScale * params.duckTarget),
    );
    configureInlineAudioElement(el, url, {
      loop: true,
      muted: this.musicMuted,
      volume: vol,
      offsetSec: params.offsetSec,
    });

    try {
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (!params.isCurrent()) return;
          if (Number.isFinite(el.duration) && el.duration > 0) {
            params.entry.durationSec = el.duration;
          }
          params.onPlaySuccess(el);
        }).catch((err) => {
          if (!params.isCurrent()) return;
          const prefix = params.attemptReason
            ? `${params.attemptReason}; HTMLAudio error: `
            : params.entry.decodeError
              ? `Decode error: ${params.entry.decodeError}; HTMLAudio error: `
              : 'HTMLAudio error: ';
          params.onPlayError(`${prefix}${formatAudioError(err)}`);
        });
      } else {
        params.onPlaySuccess(el);
      }
    } catch (err) {
      const prefix = params.attemptReason
        ? `${params.attemptReason}; HTMLAudio error: `
        : 'HTMLAudio error: ';
      params.onPlayError(`${prefix}${formatAudioError(err)}`);
      return null;
    }
    return el;
  }

  // --- Title Song Playback, Ducking & Smooth Fade-Out ---

  private clearFadeTimers() {
    if (this.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.fadeRaf !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.fadeRaf);
      this.fadeRaf = null;
    }
    if (this.fadeInterval !== null && typeof window !== 'undefined') {
      window.clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
    if (this.titleWatchdogTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.titleWatchdogTimer);
      this.titleWatchdogTimer = null;
    }
  }

  private cleanupTitleNodes() {
    if (this.titleWatchdogTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.titleWatchdogTimer);
      this.titleWatchdogTimer = null;
    }
    if (this.titleSource) {
      try {
        this.titleSource.onended = null;
        this.titleSource.stop();
        this.titleSource.disconnect();
      } catch {
        // Already stopped/disconnected
      }
      this.titleSource = null;
    }
    if (this.titleEnvGain) {
      try {
        this.titleEnvGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.titleEnvGain = null;
    }
    if (this.titleDuckGain) {
      try {
        this.titleDuckGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.titleDuckGain = null;
    }
    if (this.titleFallbackEl) {
      try {
        this.titleFallbackEl.pause();
        this.titleFallbackEl.currentTime = 0;
        this.titleFallbackEl.onended = null;
        this.titleFallbackEl.onerror = null;
      } catch {
        // Ignore HTMLAudio cleanup errors
      }
      this.titleFallbackEl = null;
    }
  }

  public stopTitleSongImmediate(): void {
    this.activeTitleToken += 1;
    this.clearFadeTimers();
    this.cleanupTitleNodes();
    const wasTesting = this.titleTesting;
    const changed = this.titlePlaying || this.titleTesting || this.isFadingOut;
    this.titlePlaying = false;
    this.titleTesting = false;
    this.isFadingOut = false;
    if (wasTesting && this.slotStatus.titleSong?.state === 'playing') {
      delete this.slotStatus.titleSong;
    }
    if (changed) this.emit();
  }

  public ensureTitleSongPlaying(options?: {
    restart?: boolean;
    isTest?: boolean;
    fadeInSec?: number;
  }): void {
    const entry = this.entries.titleSong;
    if (!entry) return;
    if (this.musicMuted || isDocumentHidden()) return;
    if (!this.unlocked) return;

    const restart = options?.restart ?? false;
    const isTest = options?.isTest ?? false;
    const fadeInSec = options?.fadeInSec ?? DECLICK_IN_SEC;

    if (this.titlePlaying && !restart && !this.isFadingOut) {
      if (isTest !== this.titleTesting) {
        this.titleTesting = isTest;
        this.emit();
      }
      return;
    }

    const token = ++this.activeTitleToken;
    this.clearFadeTimers();
    this.cleanupTitleNodes();
    this.isFadingOut = false;
    this.titleTesting = isTest;

    const runHtmlFallback = (attemptReason?: string) => {
      if (token !== this.activeTitleToken) return;
      if (
        this.musicMuted ||
        isDocumentHidden() ||
        this.entries.titleSong !== entry
      ) {
        return;
      }
      this.cleanupTitleNodes();
      const duckTarget = this.activeVoice ? TITLE_DUCK_FACTOR : 1.0;
      const el = this.startHtmlAudioMusic({
        slot: 'titleSong',
        entry,
        normalVolume: TITLE_NORMAL_VOLUME,
        offsetSec: 0,
        duckTarget,
        attemptReason,
        isCurrent: () => token === this.activeTitleToken,
        onPlaySuccess: () => {
          if (isTest) {
            this.slotStatus.titleSong = {
              state: 'playing',
              message: formatPlayingLabel('HTML Audio', entry.durationSec),
              method: 'HTML Audio',
              durationSec: entry.durationSec ?? undefined,
            };
            this.emit();
          }
        },
        onPlayError: (errMsg) => {
          console.warn('[customAudioManager] Title song play failed:', errMsg);
          this.cleanupTitleNodes();
          this.titlePlaying = false;
          this.titleTesting = false;
          if (isAutoplayBlockError(errMsg)) {
            this.attachUnlockListeners();
          } else {
            this.customMusicFailed.titleSong = true;
          }
          this.lastError.titleSong = errMsg;
          this.slotStatus.titleSong = {
            state: isAutoplayBlockError(errMsg) ? 'warn' : 'error',
            message: isAutoplayBlockError(errMsg)
              ? 'Tap screen to enable audio'
              : errMsg,
            method: 'HTML Audio',
          };
          this.emit();
        },
      });
      if (el) {
        this.titleFallbackEl = el;
        this.isDucked = Boolean(this.activeVoice);
        this.titlePlaying = true;
        this.titleTesting = isTest;
        if (isTest) {
          this.slotStatus.titleSong = {
            state: 'loading',
            message: 'Starting (HTML Audio)...',
            method: 'HTML Audio',
          };
        }
        this.emit();
      }
    };

    const runStart = () => {
      if (token !== this.activeTitleToken) return;
      if (
        this.musicMuted ||
        isDocumentHidden() ||
        this.entries.titleSong !== entry
      ) {
        return;
      }
      if (!isTest && !this.onTitleScreen) return;

      const duckTarget = this.activeVoice ? TITLE_DUCK_FACTOR : 1.0;

      // Path A: Decoded Web Audio buffer tied to current context
      if (entry.buffer && entry.bufferCtx === this.ctx) {
        const started = this.startWebAudioMusic({
          slot: 'titleSong',
          entry,
          buffer: entry.buffer,
          normalVolume: TITLE_NORMAL_VOLUME,
          offsetSec: 0,
          fadeInSec,
          duckTarget,
          onEnded: (src) => {
            if (this.titleSource === src) {
              this.cleanupTitleNodes();
              this.titlePlaying = false;
              this.titleTesting = false;
              this.isFadingOut = false;
              if (this.slotStatus.titleSong?.state === 'playing') {
                delete this.slotStatus.titleSong;
              }
              this.emit();
            }
          },
          onContextStuck: (state) => {
            if (token !== this.activeTitleToken) return;
            runHtmlFallback(`Resume failed (state: ${state})`);
          },
        });

        if (started) {
          this.titleSource = started.source;
          this.titleEnvGain = started.envGain;
          this.titleDuckGain = started.duckGain;
          this.titleWatchdogTimer = started.watchdogTimer;
          this.isDucked = Boolean(this.activeVoice);
          this.titlePlaying = true;
          this.titleTesting = isTest;
          delete this.lastError.titleSong;
          if (isTest) {
            this.slotStatus.titleSong = {
              state: 'playing',
              message: formatPlayingLabel('Web Audio', entry.buffer.duration),
              method: 'Web Audio',
              durationSec: entry.buffer.duration,
            };
          }
          this.emit();
          return;
        }
      }

      // Path B: HTML Audio fallback with fresh Blob + ObjectURL
      runHtmlFallback(
        entry.decodeError ? `Decode error: ${entry.decodeError}` : undefined,
      );
    };

    if (
      (entry.buffer && entry.bufferCtx === this.ctx) ||
      entry.decodeFailed
    ) {
      runStart();
      return;
    }

    if (isTest) {
      this.slotStatus.titleSong = {
        state: 'loading',
        message: 'Decoding audio...',
      };
      this.emit();
    }
    void this.decodeEntry(entry).then(() => runStart());
  }

  public testTitleSong(): boolean {
    this.unlock({skipAutoMusic: true, forceRecreateIfStuck: true});
    if (!this.hasSlot('titleSong')) {
      this.setSlotStatus('titleSong', {
        state: 'warn',
        message: this.getMissingMessageForSlot('titleSong'),
      });
      return false;
    }
    if (this.musicMuted) {
      this.setSlotStatus('titleSong', {
        state: 'warn',
        message: this.getMuteMessageForSlot('titleSong'),
      });
      return false;
    }

    if (this.titleTesting && this.titlePlaying) {
      this.stopTitleSongImmediate();
      return false;
    }

    this.stopBuiltInImmediate();
    this.stopAllLevelMusicImmediate();
    if (this.activeVoice) {
      this.stopVoice();
    }
    this.ensureTitleSongPlaying({restart: true, isTest: true});
    return true;
  }

  /**
   * Smoothly duck Title song and active level tracks (e.g. Level 4 — Captain Cake Battle)
   * down to ~22% over ~110ms while a voice plays, then smoothly restore to 100% over ~340ms.
   */
  private applyMusicDuck(duck: boolean) {
    this.isDucked = duck;
    const titleTarget = duck ? TITLE_DUCK_FACTOR : 1.0;
    const levelTarget = duck ? LEVEL_DUCK_FACTOR : 1.0;
    const durationSec = duck ? DUCK_DOWN_SEC : DUCK_UP_SEC;

    if (this.ctx && this.builtInDuckGain && this.ctx.state !== 'closed') {
      setGainRamped(
        this.builtInDuckGain.gain,
        this.ctx,
        levelTarget,
        durationSec,
        'linear',
        duck ? 1.0 : LEVEL_DUCK_FACTOR,
      );
    }

    if (this.ctx && this.titleDuckGain && this.ctx.state !== 'closed') {
      setGainRamped(
        this.titleDuckGain.gain,
        this.ctx,
        titleTarget,
        durationSec,
        'linear',
        duck ? 1.0 : TITLE_DUCK_FACTOR,
      );
    } else if (this.titleFallbackEl) {
      const el = this.titleFallbackEl;
      const endVol = Math.max(
        0,
        Math.min(1, TITLE_NORMAL_VOLUME * this.musicVolumeScale * titleTarget),
      );
      try {
        const startVol = el.volume;
        const startTime = performance.now();
        const durMs = durationSec * 1000;
        const step = () => {
          if (this.titleFallbackEl !== el) return;
          const p = Math.min(1, (performance.now() - startTime) / durMs);
          try {
            el.volume = startVol + (endVol - startVol) * p;
          } catch {
            return;
          }
          if (p < 1 && typeof window !== 'undefined') {
            this.fadeRaf = window.requestAnimationFrame(step);
          }
        };
        if (this.fadeRaf !== null && typeof window !== 'undefined') {
          window.cancelAnimationFrame(this.fadeRaf);
        }
        if (typeof window !== 'undefined') {
          this.fadeRaf = window.requestAnimationFrame(step);
        }
      } catch {
        // Read-only volume on iPad Safari fallback
      }
    }

    for (const slot of LEVEL_MUSIC_SLOTS) {
      const st = this.levelTracks[slot];
      if (this.ctx && st.duckGain && this.ctx.state !== 'closed') {
        setGainRamped(
          st.duckGain.gain,
          this.ctx,
          levelTarget,
          durationSec,
          'linear',
          duck ? 1.0 : LEVEL_DUCK_FACTOR,
        );
      } else if (st.fallbackEl && !st.fadingOut) {
        const el = st.fallbackEl;
        const endVol = Math.max(
          0,
          Math.min(
            1,
            LEVEL_MUSIC_NORMAL_VOLUME * this.musicVolumeScale * levelTarget,
          ),
        );
        try {
          const startVol = el.volume;
          const startTime = performance.now();
          const durMs = durationSec * 1000;
          const step = () => {
            if (st.fallbackEl !== el || st.fadingOut) return;
            const p = Math.min(1, (performance.now() - startTime) / durMs);
            try {
              el.volume = startVol + (endVol - startVol) * p;
            } catch {
              return;
            }
            if (p < 1 && typeof window !== 'undefined') {
              st.duckRaf = window.requestAnimationFrame(step);
            } else {
              st.duckRaf = null;
            }
          };
          if (st.duckRaf !== null && typeof window !== 'undefined') {
            window.cancelAnimationFrame(st.duckRaf);
            st.duckRaf = null;
          }
          if (typeof window !== 'undefined') {
            st.duckRaf = window.requestAnimationFrame(step);
          }
        } catch {
          // Read-only volume on iPad Safari fallback
        }
      }
    }
  }

  public fadeOutTitleSong(durationMs = DEFAULT_FADE_OUT_MS): void {
    this.onTitleScreen = false;
    if (!this.titlePlaying && !this.titleSource && !this.titleFallbackEl) {
      this.activeTitleToken += 1;
      this.isFadingOut = false;
      this.titleTesting = false;
      return;
    }

    this.clearFadeTimers();
    this.isFadingOut = true;
    this.titleTesting = false;
    const token = ++this.activeTitleToken;
    const safeDurMs = Math.max(150, durationMs);
    const durSec = safeDurMs / 1000;

    if (this.ctx && this.titleEnvGain && this.ctx.state !== 'closed') {
      setGainRamped(
        this.titleEnvGain.gain,
        this.ctx,
        0.0001,
        durSec,
        'linear',
        TITLE_NORMAL_VOLUME,
      );
    } else if (this.titleFallbackEl) {
      const el = this.titleFallbackEl;
      let startVol = TITLE_NORMAL_VOLUME * this.musicVolumeScale;
      try {
        startVol = el.volume;
      } catch {
        // Read-only on iOS Safari
      }
      const startAt = performance.now();
      this.fadeInterval = window.setInterval(() => {
        if (token !== this.activeTitleToken || this.titleFallbackEl !== el) {
          this.clearFadeTimers();
          return;
        }
        const t = Math.min(1, (performance.now() - startAt) / safeDurMs);
        try {
          el.volume = Math.max(0, startVol * (1 - t));
        } catch {
          // Read-only on iOS Safari
        }
      }, 30);
    }

    this.emit();

    if (typeof window !== 'undefined') {
      this.fadeTimer = window.setTimeout(() => {
        if (token !== this.activeTitleToken) return;
        this.fadeTimer = null;
        this.clearFadeTimers();
        this.cleanupTitleNodes();
        this.titlePlaying = false;
        this.titleTesting = false;
        this.isFadingOut = false;
        this.emit();
      }, safeDurMs + 40);
    }
  }

  // --- Generalized Per-Level Music Tracks (Levels 1–4) ---

  private clearLevelTrackFadeTimers(st: LevelTrackState) {
    if (st.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(st.fadeTimer);
      st.fadeTimer = null;
    }
    if (st.fadeInterval !== null && typeof window !== 'undefined') {
      window.clearInterval(st.fadeInterval);
      st.fadeInterval = null;
    }
    if (st.duckRaf !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(st.duckRaf);
      st.duckRaf = null;
    }
    if (st.watchdogTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(st.watchdogTimer);
      st.watchdogTimer = null;
    }
  }

  private captureLevelTrackOffset(st: LevelTrackState) {
    const entry = this.entries[st.slot];
    if (!entry) return;
    if (this.ctx && st.source && entry.buffer && entry.buffer.duration > 0) {
      const elapsed = Math.max(0, this.ctx.currentTime - st.startCtxTime);
      st.pauseOffsetSec = (st.startOffsetSec + elapsed) % entry.buffer.duration;
      return;
    }
    if (st.fallbackEl) {
      try {
        if (Number.isFinite(st.fallbackEl.currentTime)) {
          st.pauseOffsetSec = Math.max(0, st.fallbackEl.currentTime);
        }
      } catch {
        // Ignore read error
      }
    }
  }

  private cleanupLevelTrackNodes(st: LevelTrackState) {
    if (st.watchdogTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(st.watchdogTimer);
      st.watchdogTimer = null;
    }
    if (st.source) {
      try {
        st.source.onended = null;
        st.source.stop();
        st.source.disconnect();
      } catch {
        // Already stopped/disconnected
      }
      st.source = null;
    }
    if (st.envGain) {
      try {
        st.envGain.disconnect();
      } catch {
        // Already disconnected
      }
      st.envGain = null;
    }
    if (st.duckGain) {
      try {
        st.duckGain.disconnect();
      } catch {
        // Already disconnected
      }
      st.duckGain = null;
    }
    if (st.fallbackEl) {
      try {
        st.fallbackEl.pause();
        st.fallbackEl.onended = null;
        st.fallbackEl.onerror = null;
      } catch {
        // Ignore cleanup error
      }
      st.fallbackEl = null;
    }
  }

  public stopLevelTrackImmediate(slot: LevelMusicSlot): void {
    const st = this.levelTracks[slot];
    st.activeToken += 1;
    st.isActiveLevel = false;
    st.shouldPlay = false;
    this.clearLevelTrackFadeTimers(st);
    this.cleanupLevelTrackNodes(st);
    st.startCtxTime = 0;
    st.startOffsetSec = 0;
    st.pauseOffsetSec = 0;
    const wasTesting = st.testing;
    const changed = st.playing || st.testing || st.fadingOut || st.starting;
    st.playing = false;
    st.testing = false;
    st.fadingOut = false;
    st.starting = false;
    if (wasTesting && this.slotStatus[slot]?.state === 'playing') {
      delete this.slotStatus[slot];
    }
    if (changed) this.emit();
  }

  public stopAllLevelMusicImmediate(): void {
    for (const slot of LEVEL_MUSIC_SLOTS) {
      this.stopLevelTrackImmediate(slot);
    }
  }

  public stopLevel1MusicImmediate(): void {
    this.stopLevelTrackImmediate('level1Music');
  }

  public stopLevel2MusicImmediate(): void {
    this.stopLevelTrackImmediate('level2Music');
  }

  public stopLevel3MusicImmediate(): void {
    this.stopLevelTrackImmediate('level3Music');
  }

  public stopLevel4MusicImmediate(): void {
    this.stopLevelTrackImmediate('level4Music');
  }

  public stopWorld2Level1MusicImmediate(): void {
    this.stopLevelTrackImmediate('world2Level1Music');
  }

  public stopWorld2Level2MusicImmediate(): void {
    this.stopLevelTrackImmediate('world2Level2Music');
  }

  public stopBgmWorld2Level3Immediate(): void {
    this.stopLevelTrackImmediate('bgm_world2_level3');
  }

  public stopBgmWorld2Level4Immediate(): void {
    this.stopLevelTrackImmediate('bgm_world2_level4');
  }

  public stopStarTownMusicImmediate(): void {
    this.stopLevelTrackImmediate('starTownMusic');
  }

  public pauseLevelTrackImmediate(slot: LevelMusicSlot): void {
    const st = this.levelTracks[slot];
    this.captureLevelTrackOffset(st);
    st.activeToken += 1;
    this.clearLevelTrackFadeTimers(st);
    this.cleanupLevelTrackNodes(st);
    const changed = st.playing || st.testing || st.fadingOut || st.starting;
    st.playing = false;
    st.testing = false;
    st.fadingOut = false;
    st.starting = false;
    if (changed) this.emit();
  }

  public enterLevelTrack(
    slot: LevelMusicSlot,
    options?: {restart?: boolean},
  ): void {
    this.unlock({skipAutoMusic: true, forceRecreateIfStuck: false});
    for (const other of LEVEL_MUSIC_SLOTS) {
      if (other !== slot) {
        const ost = this.levelTracks[other];
        ost.isActiveLevel = false;
        ost.shouldPlay = false;
        if (ost.playing || ost.starting || ost.source || ost.fallbackEl) {
          this.fadeOutLevelTrack(other, LEVEL_FADE_OUT_MS);
        }
      }
    }

    const st = this.levelTracks[slot];
    st.isActiveLevel = true;
    st.shouldPlay = true;
    const restart = options?.restart ?? true;
    if (restart) {
      st.pauseOffsetSec = 0;
    }
    if (!this.hasSlot(slot) || this.musicMuted || isDocumentHidden()) {
      return;
    }
    this.ensureLevelTrackPlaying(slot, {
      restart,
      isTest: false,
      fadeInSec: LEVEL_FADE_IN_SEC,
    });
  }

  public setLevelMusicPlaybackState(params: {
    activeSlot: LevelMusicSlot | null;
    shouldPlay: boolean;
    fadeOutOnLeave?: boolean;
  }): void {
    const {activeSlot, shouldPlay, fadeOutOnLeave = true} = params;

    for (const slot of LEVEL_MUSIC_SLOTS) {
      const st = this.levelTracks[slot];
      const isThisActive = activeSlot === slot;
      const wasActive = st.isActiveLevel;
      st.isActiveLevel = isThisActive;
      st.shouldPlay = isThisActive && shouldPlay;

      if (!isThisActive) {
        if (
          (wasActive || st.playing || st.starting) &&
          !st.testing &&
          !st.fadingOut
        ) {
          if (fadeOutOnLeave) {
            this.fadeOutLevelTrack(slot, LEVEL_FADE_OUT_MS);
          } else {
            this.stopLevelTrackImmediate(slot);
          }
        }
        continue;
      }

      if (!this.hasSlot(slot)) {
        continue;
      }

      if (!shouldPlay) {
        if (!st.testing) {
          this.pauseLevelTrackImmediate(slot);
        }
        continue;
      }

      if (this.musicMuted || isDocumentHidden()) {
        continue;
      }

      if (!st.playing && !st.starting && !st.fadingOut) {
        this.ensureLevelTrackPlaying(slot, {
          restart: false,
          isTest: false,
          fadeInSec: LEVEL_FADE_IN_SEC,
        });
      }
    }
  }

  public ensureLevelTrackPlaying(
    slot: LevelMusicSlot,
    options?: {
      restart?: boolean;
      isTest?: boolean;
      fadeInSec?: number;
    },
  ): void {
    const entry = this.entries[slot];
    if (!entry) return;
    if (this.musicMuted || isDocumentHidden()) return;
    if (!this.unlocked) return;

    const st = this.levelTracks[slot];
    const restart = options?.restart ?? false;
    const isTest = options?.isTest ?? false;
    const fadeInSec = options?.fadeInSec ?? LEVEL_FADE_IN_SEC;

    if (st.playing && !restart && !st.fadingOut) {
      if (isTest !== st.testing) {
        st.testing = isTest;
        this.emit();
      }
      return;
    }

    const token = ++st.activeToken;
    this.clearLevelTrackFadeTimers(st);
    this.cleanupLevelTrackNodes(st);
    st.fadingOut = false;
    st.testing = isTest;
    st.starting = true;

    const startOffset = restart ? 0 : st.pauseOffsetSec;
    if (restart) {
      st.pauseOffsetSec = 0;
    }

    const runHtmlFallback = (attemptReason?: string) => {
      if (token !== st.activeToken) return;
      if (
        this.musicMuted ||
        isDocumentHidden() ||
        this.entries[slot] !== entry
      ) {
        st.starting = false;
        return;
      }
      this.cleanupLevelTrackNodes(st);
      const duckTarget = this.activeVoice ? LEVEL_DUCK_FACTOR : 1.0;
      const el = this.startHtmlAudioMusic({
        slot,
        entry,
        normalVolume: LEVEL_MUSIC_NORMAL_VOLUME,
        offsetSec: startOffset,
        duckTarget,
        attemptReason,
        isCurrent: () => token === st.activeToken,
        onPlaySuccess: () => {
          if (isTest) {
            this.slotStatus[slot] = {
              state: 'playing',
              message: formatPlayingLabel('HTML Audio', entry.durationSec),
              method: 'HTML Audio',
              durationSec: entry.durationSec ?? undefined,
            };
            this.emit();
          }
        },
        onPlayError: (errMsg) => {
          console.warn(`[customAudioManager] "${slot}" play failed:`, errMsg);
          this.cleanupLevelTrackNodes(st);
          st.playing = false;
          st.testing = false;
          st.starting = false;
          if (isAutoplayBlockError(errMsg)) {
            this.attachUnlockListeners();
          } else {
            this.customMusicFailed[slot] = true;
          }
          this.lastError[slot] = errMsg;
          this.slotStatus[slot] = {
            state: isAutoplayBlockError(errMsg) ? 'warn' : 'error',
            message: isAutoplayBlockError(errMsg)
              ? 'Tap screen to enable audio'
              : errMsg,
            method: 'HTML Audio',
          };
          this.emit();
        },
      });
      if (el) {
        st.fallbackEl = el;
        st.playing = true;
        st.testing = isTest;
        st.starting = false;
        if (isTest) {
          this.slotStatus[slot] = {
            state: 'loading',
            message: 'Starting (HTML Audio)...',
            method: 'HTML Audio',
          };
        }
        this.emit();
      } else {
        st.starting = false;
      }
    };

    const runStart = () => {
      if (token !== st.activeToken) return;
      if (
        this.musicMuted ||
        isDocumentHidden() ||
        this.entries[slot] !== entry
      ) {
        st.starting = false;
        return;
      }
      if (!isTest && (!st.isActiveLevel || !st.shouldPlay)) {
        st.starting = false;
        return;
      }

      const duckTarget = this.activeVoice ? LEVEL_DUCK_FACTOR : 1.0;

      // Path A: Decoded Web Audio buffer tied to current context
      if (entry.buffer && entry.bufferCtx === this.ctx) {
        const started = this.startWebAudioMusic({
          slot,
          entry,
          buffer: entry.buffer,
          normalVolume: LEVEL_MUSIC_NORMAL_VOLUME,
          offsetSec: startOffset,
          fadeInSec: Math.max(0.04, fadeInSec),
          duckTarget,
          onEnded: (src) => {
            if (st.source === src) {
              this.cleanupLevelTrackNodes(st);
              st.playing = false;
              st.testing = false;
              st.fadingOut = false;
              st.starting = false;
              if (this.slotStatus[slot]?.state === 'playing') {
                delete this.slotStatus[slot];
              }
              this.emit();
            }
          },
          onContextStuck: (state) => {
            if (token !== st.activeToken) return;
            runHtmlFallback(`Resume failed (state: ${state})`);
          },
        });

        if (started) {
          st.source = started.source;
          st.envGain = started.envGain;
          st.duckGain = started.duckGain;
          st.watchdogTimer = started.watchdogTimer;
          st.startCtxTime = started.startCtxTime;
          st.startOffsetSec = started.safeOffset;
          st.playing = true;
          st.testing = isTest;
          st.starting = false;
          delete this.lastError[slot];
          if (isTest) {
            this.slotStatus[slot] = {
              state: 'playing',
              message: formatPlayingLabel('Web Audio', entry.buffer.duration),
              method: 'Web Audio',
              durationSec: entry.buffer.duration,
            };
          }
          this.emit();
          return;
        }
      }

      // Path B: HTML Audio fallback with fresh Blob + ObjectURL
      runHtmlFallback(
        entry.decodeError ? `Decode error: ${entry.decodeError}` : undefined,
      );
    };

    if (
      (entry.buffer && entry.bufferCtx === this.ctx) ||
      entry.decodeFailed
    ) {
      runStart();
      return;
    }

    if (isTest) {
      this.slotStatus[slot] = {
        state: 'loading',
        message: 'Decoding audio...',
      };
      this.emit();
    }
    void this.decodeEntry(entry).then(() => runStart());
  }

  public testLevelTrack(slot: LevelMusicSlot): boolean {
    this.unlock({skipAutoMusic: true, forceRecreateIfStuck: true});
    if (!this.hasSlot(slot)) {
      this.setSlotStatus(slot, {
        state: 'warn',
        message: this.getMissingMessageForSlot(slot),
      });
      return false;
    }
    if (this.musicMuted) {
      this.setSlotStatus(slot, {
        state: 'warn',
        message: this.getMuteMessageForSlot(slot),
      });
      return false;
    }

    const st = this.levelTracks[slot];
    if (st.testing && (st.playing || st.starting)) {
      this.stopLevelTrackImmediate(slot);
      return false;
    }

    for (const other of LEVEL_MUSIC_SLOTS) {
      if (other !== slot) {
        this.stopLevelTrackImmediate(other);
      }
    }
    this.stopBuiltInImmediate();
    if (this.titlePlaying) {
      this.stopTitleSongImmediate();
    }
    if (this.activeVoice) {
      this.stopVoice();
    }

    this.ensureLevelTrackPlaying(slot, {
      restart: true,
      isTest: true,
      fadeInSec: 0.12,
    });
    return true;
  }

  // --- Built-In Web Audio Backup Soundtrack Controls (shared bus & ducking!) ---

  private clearBuiltInFadeTimer(): void {
    if (this.builtInFadeTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.builtInFadeTimer);
      this.builtInFadeTimer = null;
    }
  }

  private cleanupBuiltInNodes(): void {
    this.builtInEngine.stop();
    if (this.builtInEnvGain) {
      try {
        this.builtInEnvGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.builtInEnvGain = null;
    }
    if (this.builtInDuckGain) {
      try {
        this.builtInDuckGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.builtInDuckGain = null;
    }
  }

  public stopBuiltInImmediate(): void {
    this.builtInToken += 1;
    this.clearBuiltInFadeTimer();
    this.builtInEngine.clearTrack();
    this.cleanupBuiltInNodes();
    const changed =
      this.builtInPlaying ||
      this.builtInTesting ||
      this.builtInFadingOut ||
      this.builtInTrack !== null;
    this.builtInTrack = null;
    this.builtInActiveTrack = null;
    this.builtInShouldPlay = false;
    this.builtInPlaying = false;
    this.builtInTesting = false;
    this.builtInFadingOut = false;
    if (changed) this.emit();
  }

  public pauseBuiltInImmediate(): void {
    this.builtInToken += 1;
    this.clearBuiltInFadeTimer();
    // Preserve builtInEngine step position so unmute/resume continues seamlessly!
    this.cleanupBuiltInNodes();
    const changed =
      this.builtInPlaying || this.builtInTesting || this.builtInFadingOut;
    this.builtInPlaying = false;
    this.builtInTesting = false;
    this.builtInFadingOut = false;
    if (changed) this.emit();
  }

  public fadeOutBuiltIn(durationMs = 420): void {
    this.builtInShouldPlay = false;
    if (!this.builtInPlaying && !this.builtInEngine.isPlaying()) {
      this.builtInToken += 1;
      this.builtInFadingOut = false;
      this.builtInTesting = false;
      this.builtInTrack = null;
      this.builtInActiveTrack = null;
      return;
    }

    this.clearBuiltInFadeTimer();
    this.builtInFadingOut = true;
    this.builtInTesting = false;
    const token = ++this.builtInToken;
    const safeDurMs = Math.max(120, durationMs);
    const durSec = safeDurMs / 1000;
    const trackGain =
      this.builtInTrack !== null
        ? BUILT_IN_TRACK_GAINS[this.builtInTrack]
        : 0.85;

    if (this.ctx && this.builtInEnvGain && this.ctx.state !== 'closed') {
      setGainRamped(
        this.builtInEnvGain.gain,
        this.ctx,
        0.0001,
        durSec,
        'linear',
        trackGain,
      );
    }
    this.emit();

    if (typeof window !== 'undefined') {
      this.builtInFadeTimer = window.setTimeout(() => {
        if (token !== this.builtInToken) return;
        this.builtInFadeTimer = null;
        this.builtInEngine.clearTrack();
        this.cleanupBuiltInNodes();
        this.builtInTrack = null;
        this.builtInActiveTrack = null;
        this.builtInPlaying = false;
        this.builtInTesting = false;
        this.builtInFadingOut = false;
        this.emit();
      }, safeDurMs + 40);
    }
  }

  public ensureBuiltInPlaying(
    track: BuiltInTrackId,
    options?: {
      restart?: boolean;
      isTest?: boolean;
      fadeInSec?: number;
    },
  ): boolean {
    if (this.musicMuted || isDocumentHidden()) return false;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === 'closed') return false;

    const restart = options?.restart ?? false;
    const isTest = options?.isTest ?? false;
    const fadeInSec = options?.fadeInSec ?? 0.35;

    if (
      this.builtInPlaying &&
      this.builtInTrack === track &&
      !restart &&
      !this.builtInFadingOut &&
      this.builtInEngine.isPlaying()
    ) {
      if (isTest !== this.builtInTesting) {
        this.builtInTesting = isTest;
        this.emit();
      }
      return true;
    }

    if (ctx.state !== 'running') {
      kickstartSilentAudio(ctx);
      try {
        void ctx.resume().catch(() => {});
      } catch {
        // Ignore resume sync throw
      }
    }

    this.builtInToken += 1;
    this.clearBuiltInFadeTimer();
    this.cleanupBuiltInNodes();
    this.anchorActiveMasterGains(ctx);

    const targetVol = BUILT_IN_TRACK_GAINS[track];
    const duckTarget = this.activeVoice ? LEVEL_DUCK_FACTOR : 1.0;

    const envGain = ctx.createGain();
    setGainImmediate(envGain.gain, ctx, 0.0001);
    setGainRamped(
      envGain.gain,
      ctx,
      targetVol,
      Math.max(0.03, fadeInSec),
      'linear',
      0.0001,
    );

    const duckGain = ctx.createGain();
    setGainImmediate(duckGain.gain, ctx, duckTarget);

    envGain.connect(duckGain);
    duckGain.connect(this.ensureMusicDestination(ctx));

    const started = this.builtInEngine.start(ctx, envGain, track, {restart});
    if (!started) {
      try {
        envGain.disconnect();
        duckGain.disconnect();
      } catch {
        // Ignore
      }
      return false;
    }

    this.builtInEnvGain = envGain;
    this.builtInDuckGain = duckGain;
    this.builtInTrack = track;
    if (!isTest) {
      this.builtInActiveTrack = track;
      this.builtInShouldPlay = true;
    }
    this.builtInPlaying = true;
    this.builtInTesting = isTest;
    this.builtInFadingOut = false;
    this.isDucked = Boolean(this.activeVoice);
    this.emit();
    return true;
  }

  public setBuiltInMusicPlaybackState(params: {
    activeTrack: BuiltInTrackId | null;
    shouldPlay: boolean;
    fadeOutOnLeave?: boolean;
  }): void {
    const {activeTrack, shouldPlay, fadeOutOnLeave = true} = params;
    // Never interrupt an active Audio Setup preview button!
    if (this.builtInTesting) return;

    this.builtInActiveTrack = activeTrack;
    this.builtInShouldPlay = Boolean(activeTrack && shouldPlay);

    if (!activeTrack) {
      if (this.builtInPlaying || this.builtInEngine.isPlaying()) {
        if (fadeOutOnLeave) {
          this.fadeOutBuiltIn(420);
        } else {
          this.stopBuiltInImmediate();
        }
      }
      return;
    }

    if (!shouldPlay) {
      if (this.builtInPlaying || this.builtInEngine.isPlaying()) {
        if (fadeOutOnLeave) {
          this.fadeOutBuiltIn(320);
        } else {
          this.pauseBuiltInImmediate();
        }
      }
      return;
    }

    if (this.musicMuted || isDocumentHidden() || !this.unlocked) {
      return;
    }

    if (
      this.builtInTrack !== activeTrack ||
      !this.builtInPlaying ||
      this.builtInFadingOut
    ) {
      this.ensureBuiltInPlaying(activeTrack, {
        restart: this.builtInTrack !== activeTrack,
        isTest: false,
        fadeInSec: 0.42,
      });
    }
  }

  public testBuiltInTrack(track: BuiltInTrackId): boolean {
    this.unlock({skipAutoMusic: true, forceRecreateIfStuck: true});
    if (this.musicMuted) {
      return false;
    }
    if (this.builtInTesting && this.builtInPlaying && this.builtInTrack === track) {
      this.stopBuiltInImmediate();
      return false;
    }
    // Stop any competing custom music preview or voice cleanly
    this.stopTitleSongImmediate();
    for (const slot of LEVEL_MUSIC_SLOTS) {
      this.stopLevelTrackImmediate(slot);
    }
    if (this.activeVoice) {
      this.stopVoice();
    }
    return this.ensureBuiltInPlaying(track, {
      restart: true,
      isTest: true,
      fadeInSec: 0.12,
    });
  }

  public testLevel1Music(): boolean {
    return this.testLevelTrack('level1Music');
  }

  public testLevel2Music(): boolean {
    return this.testLevelTrack('level2Music');
  }

  public testLevel3Music(): boolean {
    return this.testLevelTrack('level3Music');
  }

  public testLevel4Music(): boolean {
    return this.testLevelTrack('level4Music');
  }

  public testWorld2Level1Music(): boolean {
    return this.testLevelTrack('world2Level1Music');
  }

  public testWorld2Level2Music(): boolean {
    return this.testLevelTrack('world2Level2Music');
  }

  public testBgmWorld2Level3(): boolean {
    return this.testLevelTrack('bgm_world2_level3');
  }

  public testBgmWorld2Level4(): boolean {
    return this.testLevelTrack('bgm_world2_level4');
  }

  public testStarTownMusic(): boolean {
    return this.testLevelTrack('starTownMusic');
  }

  public fadeOutLevelTrack(
    slot: LevelMusicSlot,
    durationMs = LEVEL_FADE_OUT_MS,
  ): void {
    const st = this.levelTracks[slot];
    st.shouldPlay = false;
    st.pauseOffsetSec = 0;

    if (!st.playing && !st.starting && !st.source && !st.fallbackEl) {
      st.activeToken += 1;
      st.fadingOut = false;
      st.testing = false;
      st.starting = false;
      return;
    }

    this.clearLevelTrackFadeTimers(st);
    st.fadingOut = true;
    st.testing = false;
    st.starting = false;
    const token = ++st.activeToken;
    const safeDurMs = Math.max(150, durationMs);
    const durSec = safeDurMs / 1000;

    if (this.ctx && st.envGain && this.ctx.state !== 'closed') {
      setGainRamped(
        st.envGain.gain,
        this.ctx,
        0.0001,
        durSec,
        'linear',
        LEVEL_MUSIC_NORMAL_VOLUME,
      );
    } else if (st.fallbackEl) {
      const el = st.fallbackEl;
      let startVol = LEVEL_MUSIC_NORMAL_VOLUME * this.musicVolumeScale;
      try {
        startVol = el.volume;
      } catch {
        // Read-only on iOS Safari
      }
      const startAt = performance.now();
      st.fadeInterval = window.setInterval(() => {
        if (token !== st.activeToken || st.fallbackEl !== el) {
          this.clearLevelTrackFadeTimers(st);
          return;
        }
        const t = Math.min(1, (performance.now() - startAt) / safeDurMs);
        try {
          el.volume = Math.max(0, startVol * (1 - t));
        } catch {
          // Read-only on iOS Safari
        }
      }, 30);
    }

    this.emit();

    if (typeof window !== 'undefined') {
      st.fadeTimer = window.setTimeout(() => {
        if (token !== st.activeToken) return;
        st.fadeTimer = null;
        this.clearLevelTrackFadeTimers(st);
        this.cleanupLevelTrackNodes(st);
        st.playing = false;
        st.testing = false;
        st.fadingOut = false;
        st.starting = false;
        this.emit();
      }, safeDurMs + 40);
    }
  }

  public fadeOutAllLevelMusic(durationMs = LEVEL_FADE_OUT_MS): void {
    for (const slot of LEVEL_MUSIC_SLOTS) {
      this.fadeOutLevelTrack(slot, durationMs);
    }
  }

  public fadeOutLevel1Music(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('level1Music', durationMs);
  }

  public fadeOutLevel2Music(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('level2Music', durationMs);
  }

  public fadeOutLevel3Music(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('level3Music', durationMs);
  }

  public fadeOutLevel4Music(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('level4Music', durationMs);
  }

  public fadeOutWorld2Level1Music(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('world2Level1Music', durationMs);
  }

  public fadeOutWorld2Level2Music(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('world2Level2Music', durationMs);
  }

  public fadeOutBgmWorld2Level3(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('bgm_world2_level3', durationMs);
  }

  public fadeOutBgmWorld2Level4(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('bgm_world2_level4', durationMs);
  }

  public fadeOutStarTownMusic(durationMs = LEVEL_FADE_OUT_MS): void {
    this.fadeOutLevelTrack('starTownMusic', durationMs);
  }

  // --- Character & Captain Cake Voice Playback (UNIFIED SYNCHRONOUS PIPELINE) ---

  private clearVoiceTimers() {
    if (this.voiceFallbackTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.voiceFallbackTimer);
      this.voiceFallbackTimer = null;
    }
    if (this.voiceWatchdogTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.voiceWatchdogTimer);
      this.voiceWatchdogTimer = null;
    }
  }

  private cleanupVoiceNodes() {
    this.clearVoiceTimers();
    this.voiceDecoding = false;
    this.voiceOnStartedPending = null;
    if (this.voiceSource) {
      try {
        this.voiceSource.onended = null;
        this.voiceSource.stop();
        this.voiceSource.disconnect();
      } catch {
        // Already stopped
      }
      this.voiceSource = null;
    }
    if (this.voiceClipGain) {
      try {
        this.voiceClipGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.voiceClipGain = null;
    }
    if (this.voiceFallbackEl) {
      try {
        this.voiceFallbackEl.pause();
        this.voiceFallbackEl.currentTime = 0;
        this.voiceFallbackEl.onended = null;
        this.voiceFallbackEl.onerror = null;
        this.voiceFallbackEl.onloadedmetadata = null;
      } catch {
        // Ignore cleanup errors
      }
      this.voiceFallbackEl = null;
    }
  }

  public stopVoice(): void {
    const prevVoice = this.activeVoice;
    this.activeVoiceToken += 1;
    this.voiceOnEnded = null;
    this.cleanupVoiceNodes();
    this.activeVoice = null;
    if (
      prevVoice &&
      (this.slotStatus[prevVoice]?.state === 'playing' ||
        this.slotStatus[prevVoice]?.state === 'loading')
    ) {
      delete this.slotStatus[prevVoice];
    }
    if (this.isDucked) {
      this.applyMusicDuck(false);
    }
    if (prevVoice !== null) this.emit();
  }

  public stopBossVoices(options?: {preserveDefeated?: boolean}): void {
    if (this.activeVoice === null || !this.isBossVoiceSlot(this.activeVoice)) {
      return;
    }
    if (
      options?.preserveDefeated &&
      this.activeVoice === 'captainCakeDefeated'
    ) {
      return;
    }
    this.stopVoice();
  }

  public stopHeroStompVoices(): void {
    if (this.activeVoice === null || !this.isHeroStompSlot(this.activeVoice)) {
      return;
    }
    this.stopVoice();
  }

  public playCharacterVoice(hero: 'potato' | 'carrot'): boolean {
    const slot: VoiceAudioSlot =
      hero === 'carrot' ? 'carrotVoice' : 'potatoVoice';
    return this.playVoiceSlot(slot);
  }

  public playHeroStompVoice(
    slot: HeroStompSlot,
    options?: {
      hero?: 'potato' | 'carrot';
      onStarted?: () => void;
      onEnded?: (reason: VoiceEndReason) => void;
    },
  ): boolean {
    // Strict defense-in-depth hero separation: never play the other hero's clip
    if (options?.hero && !this.isSlotForHero(slot, options.hero)) {
      console.warn(
        `[customAudioManager] Blocked mismatched stomp voice "${slot}" for hero "${options.hero}"`,
      );
      return false;
    }
    // Self-heal any stale/interrupted activeVoice before checking busy status
    this.reconcileStaleVoiceState();
    // Strictly respect SFX/voice mute and never interrupt another speaking voice or active music preview
    if (
      this.voiceMuted ||
      isDocumentHidden() ||
      this.activeVoice !== null ||
      this.titleTesting ||
      this.isAnyLevelTrackTesting()
    ) {
      return false;
    }
    return this.playVoiceSlot(slot, {
      onStarted: options?.onStarted,
      onEnded: options?.onEnded,
      skipIfBusy: true,
    });
  }

  public playBossVoice(
    slot: BossVoiceSlot,
    onComplete?: (reason: Exclude<VoiceEndReason, 'stopped'>) => void,
  ): boolean {
    return this.playVoiceSlot(slot, {
      onEnded: onComplete
        ? (reason) => {
            if (reason !== 'stopped') {
              onComplete(reason);
            }
          }
        : undefined,
    });
  }

  /**
   * Unified voice player used by Audio Setup `Test`, Hero Select (Potato / Carrot),
   * Hero Stomp clips, and Captain Cake boss voice cues. Starts playback SYNCHRONOUSLY
   * inside user taps whenever decoded (or known HTML Audio fallback) with zero `await`
   * before play! Auto-switches to `<audio playsInline>` with a freshly minted
   * Blob/ObjectURL if Web Audio decode fails OR `audioCtx.state` refuses to reach `'running'`.
   */
  public playVoiceSlot(
    slot: VoiceAudioSlot,
    options?: {
      onStarted?: () => void;
      onEnded?: (reason: VoiceEndReason) => void;
      isTest?: boolean;
      skipIfBusy?: boolean;
    },
  ): boolean {
    if (options?.skipIfBusy) {
      this.reconcileStaleVoiceState();
      if (this.activeVoice !== null) {
        return false;
      }
    }
    if (!options?.isTest && (this.voiceMuted || isDocumentHidden())) {
      options?.onEnded?.('muted');
      return false;
    }
    // Only recreate a stuck AudioContext inside explicit user-gesture Test taps!
    // Automated gameplay voice cues (hero stomp remarks, Captain Cake cues) MUST NOT
    // tear down a live AudioContext, stop level music, or wipe decoded AudioBuffers.
    const ctx = this.unlock({
      skipAutoMusic: true,
      forceRecreateIfStuck: Boolean(options?.isTest),
    });
    const entry = this.entries[slot];
    if (!entry) {
      if (options?.isTest) {
        this.setSlotStatus(slot, {
          state: 'warn',
          message: this.getMissingMessageForSlot(slot),
        });
      }
      options?.onEnded?.('missing');
      return false;
    }

    const payloadCheck = hasPlausibleAudioPayload(entry.bytes);
    if (!payloadCheck.ok) {
      const msg = `Missing audio data for '${entry.meta.fileName}' (${payloadCheck.reason}) — please reselect ${entry.meta.fileName}`;
      this.lastError[slot] = msg;
      this.setSlotStatus(slot, {state: 'error', message: msg});
      options?.onEnded?.('error');
      return false;
    }

    if (this.voiceMuted) {
      if (options?.isTest) {
        this.setSlotStatus(slot, {
          state: 'warn',
          message: this.getMuteMessageForSlot(slot),
        });
      }
      options?.onEnded?.('muted');
      return false;
    }
    if (isDocumentHidden()) {
      options?.onEnded?.('muted');
      return false;
    }

    // Stop any active level music or built-in backup preview so the voice isn't masked
    for (const levelSlot of LEVEL_MUSIC_SLOTS) {
      if (this.levelTracks[levelSlot].testing) {
        this.stopLevelTrackImmediate(levelSlot);
      }
    }
    if (this.builtInTesting) {
      this.stopBuiltInImmediate();
    }

    // Cancel any previously playing voice line immediately so they never overlap
    this.activeVoiceToken += 1;
    const token = this.activeVoiceToken;
    this.voiceOnEnded = null;
    this.cleanupVoiceNodes();
    this.activeVoice = slot;
    this.voiceOnEnded = options?.onEnded ?? null;

    // Ensure voice master gain is unmuted and anchored (never stuck at 0!)
    if (ctx && ctx.state !== 'closed') {
      const voiceDest = this.ensureVoiceDestination(ctx);
      if (this.voiceMasterGain && voiceDest === this.voiceMasterGain) {
        setGainImmediate(this.voiceMasterGain.gain, ctx, 1.0);
      }
    }

    // Duck Title song & active level music (e.g. Level 4 battle track) smoothly (~110ms)
    this.applyMusicDuck(true);

    let startedNotified = false;
    const notifyStarted = () => {
      if (startedNotified || token !== this.activeVoiceToken) return;
      startedNotified = true;
      this.voiceOnStartedPending = null;
      options?.onStarted?.();
    };

    const finishVoice = (
      reason: VoiceEndReason,
      errorMessage?: string,
      method?: PlaybackMethod,
    ) => {
      if (token !== this.activeVoiceToken) return;
      const cb = this.voiceOnEnded;
      this.voiceOnEnded = null;
      this.activeVoiceToken += 1;
      this.cleanupVoiceNodes();
      this.activeVoice = null;
      if (errorMessage) {
        this.lastError[slot] = errorMessage;
        this.slotStatus[slot] = {
          state: 'error',
          message: errorMessage,
          method,
        };
      } else if (
        this.slotStatus[slot]?.state === 'playing' ||
        this.slotStatus[slot]?.state === 'loading'
      ) {
        delete this.slotStatus[slot];
      }
      // Smoothly restore Title song & active level music (~340ms)
      this.applyMusicDuck(false);
      this.emit();
      cb?.(reason);
    };

    const scheduleSafetyEnd = (ms: number) => {
      if (this.voiceFallbackTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(this.voiceFallbackTimer);
        this.voiceFallbackTimer = null;
      }
      if (typeof window === 'undefined') return;
      this.voiceFallbackTimer = window.setTimeout(() => {
        finishVoice('ended');
      }, ms);
    };

    const tryHtmlAudioFallback = (attemptReason?: string) => {
      if (token !== this.activeVoiceToken) return;
      this.cleanupVoiceNodes();

      // Always mint a fresh Blob + ObjectURL from owned bytes!
      const url = this.mintFreshObjectUrl(entry);
      if (!url) {
        const msg =
          attemptReason ??
          `Could not build audio stream for '${entry.meta.fileName}'`;
        finishVoice('error', msg, 'HTML Audio');
        return;
      }

      const el = this.getOrCreateHtmlAudioEl(slot);
      el.onloadedmetadata = () => {
        if (token !== this.activeVoiceToken) return;
        if (Number.isFinite(el.duration) && el.duration > 0) {
          entry.durationSec = el.duration;
          const safetyMs = Math.min(
            24000,
            Math.max(800, Math.ceil(el.duration * 1000) + 600),
          );
          scheduleSafetyEnd(safetyMs);
          if (this.activeVoice === slot) {
            this.slotStatus[slot] = {
              state: 'playing',
              message: formatPlayingLabel('HTML Audio', el.duration),
              method: 'HTML Audio',
              durationSec: el.duration,
            };
            this.emit();
          }
        }
      };
      el.onended = () => finishVoice('ended');
      el.onerror = () => {
        const prefix = attemptReason ? `${attemptReason}; ` : '';
        finishVoice(
          'error',
          `${prefix}${formatMediaError(el)}`,
          'HTML Audio',
        );
      };

      configureInlineAudioElement(el, url, {
        loop: false,
        muted: this.voiceMuted,
        volume: VOICE_VOLUME,
        offsetSec: 0,
      });
      this.voiceFallbackEl = el;
      this.slotStatus[slot] = {
        state: 'loading',
        message: 'Starting (HTML Audio)...',
        method: 'HTML Audio',
      };
      this.emit();
      scheduleSafetyEnd(this.isHeroStompSlot(slot) ? 6000 : 15000);

      try {
        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              if (token !== this.activeVoiceToken) return;
              notifyStarted();
              delete this.lastError[slot];
              const dur =
                Number.isFinite(el.duration) && el.duration > 0
                  ? el.duration
                  : entry.durationSec;
              this.slotStatus[slot] = {
                state: 'playing',
                message: formatPlayingLabel('HTML Audio', dur),
                method: 'HTML Audio',
                durationSec: dur ?? undefined,
              };
              this.emit();
            })
            .catch((err) => {
              if (token !== this.activeVoiceToken) return;
              const detail = formatAudioError(err);
              const prefix = attemptReason
                ? `${attemptReason}; HTMLAudio error: `
                : 'HTMLAudio error: ';
              console.warn(
                `[customAudioManager] Fallback voice play failed for "${slot}":`,
                err,
              );
              finishVoice('blocked', `${prefix}${detail}`, 'HTML Audio');
            });
        } else {
          notifyStarted();
          delete this.lastError[slot];
          this.slotStatus[slot] = {
            state: 'playing',
            message: formatPlayingLabel('HTML Audio', entry.durationSec),
            method: 'HTML Audio',
          };
          this.emit();
        }
      } catch (err) {
        const prefix = attemptReason
          ? `${attemptReason}; HTMLAudio error: `
          : 'HTMLAudio error: ';
        finishVoice('error', `${prefix}${formatAudioError(err)}`, 'HTML Audio');
      }
    };

    const startDecodedWebAudio = (buffer: AudioBuffer): boolean => {
      const audioCtx = this.ensureContext();
      if (!audioCtx || audioCtx.state === 'closed') {
        return false;
      }
      if (audioCtx.state !== 'running') {
        kickstartSilentAudio(audioCtx);
        try {
          void audioCtx.resume().catch(() => {});
        } catch {
          // Ignore resume sync throw
        }
      }

      const source = audioCtx.createBufferSource();
      source.buffer = buffer;

      const clipGain = audioCtx.createGain();
      setGainImmediate(clipGain.gain, audioCtx, 0.0001);
      setGainRamped(
        clipGain.gain,
        audioCtx,
        VOICE_VOLUME,
        0.015,
        'linear',
        0.0001,
      );

      const voiceOut = this.ensureVoiceDestination(audioCtx);
      if (this.voiceMasterGain && voiceOut === this.voiceMasterGain) {
        setGainImmediate(
          this.voiceMasterGain.gain,
          audioCtx,
          this.voiceMuted ? 0 : 1.0,
        );
      }

      source.connect(clipGain);
      clipGain.connect(voiceOut);
      source.onended = () => {
        finishVoice('ended');
      };

      try {
        source.start(0);
      } catch (err) {
        try {
          source.disconnect();
          clipGain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        console.warn(
          `[customAudioManager] Voice source.start failed for "${slot}":`,
          err,
        );
        return false;
      }

      this.voiceSource = source;
      this.voiceClipGain = clipGain;
      delete this.lastError[slot];

      if (audioCtx.state === 'running') {
        notifyStarted();
      } else {
        this.voiceOnStartedPending = notifyStarted;
      }

      const durMs =
        Number.isFinite(buffer.duration) && buffer.duration > 0
          ? buffer.duration * 1000
          : 4000;
      this.slotStatus[slot] = {
        state: 'playing',
        message: formatPlayingLabel('Web Audio', buffer.duration),
        method: 'Web Audio',
        durationSec: buffer.duration,
      };
      this.emit();

      scheduleSafetyEnd(Math.min(24000, Math.max(600, Math.ceil(durMs) + 500)));

      // Watchdog: if iPad Safari keeps AudioContext suspended/interrupted after resume,
      // AUTOMATICALLY fall back to `<audio playsInline>` with a fresh Blob/ObjectURL!
      if (audioCtx.state !== 'running' && typeof window !== 'undefined') {
        this.voiceWatchdogTimer = window.setTimeout(() => {
          if (token !== this.activeVoiceToken) return;
          if (this.ctx && this.ctx.state === 'running') {
            notifyStarted();
            return;
          }
          if (this.ctx && this.ctx.state !== 'running' && !this.voiceMuted) {
            this.attachUnlockListeners();
            tryHtmlAudioFallback(`Resume failed (state: ${this.ctx.state})`);
          }
        }, RESUME_FALLBACK_TIMEOUT_MS);
      }
      return true;
    };

    // === FAST SYNCHRONOUS PATH (ZERO await!) ===
    if (entry.buffer && entry.bufferCtx === ctx) {
      if (startDecodedWebAudio(entry.buffer)) {
        return true;
      }
      tryHtmlAudioFallback('Web Audio start failed');
      return true;
    }

    if (entry.decodeFailed) {
      tryHtmlAudioFallback(
        entry.decodeError
          ? `Decode error: ${entry.decodeError}`
          : 'Decode failed',
      );
      return true;
    }

    // Not decoded yet (e.g. just recreated AudioContext or before eager decode finished):
    // AudioContext was already resumed & silent-ticked synchronously above!
    this.voiceDecoding = true;
    this.slotStatus[slot] = {
      state: 'loading',
      message: 'Decoding audio...',
    };
    this.emit();

    void this.decodeEntry(entry).then((decoded) => {
      if (token === this.activeVoiceToken) {
        this.voiceDecoding = false;
      }
      if (
        token !== this.activeVoiceToken ||
        this.voiceMuted ||
        isDocumentHidden() ||
        this.entries[slot] !== entry
      ) {
        if (token === this.activeVoiceToken) {
          finishVoice(this.voiceMuted ? 'muted' : 'error');
        }
        return;
      }
      if (decoded) {
        if (!startDecodedWebAudio(decoded)) {
          tryHtmlAudioFallback('Web Audio start failed');
        }
      } else {
        tryHtmlAudioFallback(
          entry.decodeError
            ? `Decode error: ${entry.decodeError}`
            : 'Decode failed',
        );
      }
    });

    return true;
  }

  // --- Lightweight Additive Custom SFX Playback (no ducking, never cancels voices!) ---

  private cleanupSfxNodes() {
    if (this.sfxTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.sfxTimer);
      this.sfxTimer = null;
    }
    if (this.sfxSource) {
      try {
        this.sfxSource.onended = null;
        this.sfxSource.stop();
        this.sfxSource.disconnect();
      } catch {
        // Already stopped
      }
      this.sfxSource = null;
    }
    if (this.sfxClipGain) {
      try {
        this.sfxClipGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.sfxClipGain = null;
    }
    if (this.sfxFallbackEl) {
      try {
        this.sfxFallbackEl.pause();
        this.sfxFallbackEl.currentTime = 0;
        this.sfxFallbackEl.onended = null;
        this.sfxFallbackEl.onerror = null;
      } catch {
        // Ignore cleanup errors
      }
      this.sfxFallbackEl = null;
    }
  }

  public stopSfxImmediate(): void {
    const prevSfx = this.activeSfx;
    this.activeSfxToken += 1;
    this.cleanupSfxNodes();
    this.activeSfx = null;
    if (
      prevSfx &&
      (this.slotStatus[prevSfx]?.state === 'playing' ||
        this.slotStatus[prevSfx]?.state === 'loading')
    ) {
      delete this.slotStatus[prevSfx];
    }
    if (prevSfx !== null) this.emit();
  }

  public playSfxSlot(
    slot: SfxAudioSlot,
    options?: {isTest?: boolean},
  ): boolean {
    const isTest = Boolean(options?.isTest);
    if (!isTest && (this.voiceMuted || isDocumentHidden())) {
      return false;
    }
    const ctx = this.unlock({
      skipAutoMusic: true,
      forceRecreateIfStuck: isTest,
    });
    const entry = this.entries[slot];
    if (!entry) {
      if (isTest) {
        this.setSlotStatus(slot, {
          state: 'warn',
          message: this.getMissingMessageForSlot(slot),
        });
      }
      return false;
    }
    const payloadCheck = hasPlausibleAudioPayload(entry.bytes);
    if (!payloadCheck.ok) {
      if (isTest) {
        const msg = `Missing audio data for '${entry.meta.fileName}' (${payloadCheck.reason}) — please reselect ${entry.meta.fileName}`;
        this.lastError[slot] = msg;
        this.setSlotStatus(slot, {state: 'error', message: msg});
      }
      return false;
    }
    if (this.voiceMuted) {
      if (isTest) {
        this.setSlotStatus(slot, {
          state: 'warn',
          message: this.getMuteMessageForSlot(slot),
        });
      }
      return false;
    }
    if (isDocumentHidden()) return false;

    if (isTest) {
      for (const levelSlot of LEVEL_MUSIC_SLOTS) {
        if (this.levelTracks[levelSlot].testing) {
          this.stopLevelTrackImmediate(levelSlot);
        }
      }
      if (this.builtInTesting) {
        this.stopBuiltInImmediate();
      }
      if (this.activeVoice) {
        this.stopVoice();
      }
    }

    this.activeSfxToken += 1;
    const token = this.activeSfxToken;
    this.cleanupSfxNodes();
    this.activeSfx = slot;

    if (ctx && ctx.state !== 'closed') {
      const dest = this.ensureVoiceDestination(ctx);
      if (this.voiceMasterGain && dest === this.voiceMasterGain) {
        setGainImmediate(this.voiceMasterGain.gain, ctx, 1.0);
      }
    }

    const finishSfx = (errorMessage?: string, method?: PlaybackMethod) => {
      if (token !== this.activeSfxToken) return;
      this.activeSfxToken += 1;
      this.cleanupSfxNodes();
      this.activeSfx = null;
      if (errorMessage) {
        this.lastError[slot] = errorMessage;
        this.slotStatus[slot] = {state: 'error', message: errorMessage, method};
      } else if (
        this.slotStatus[slot]?.state === 'playing' ||
        this.slotStatus[slot]?.state === 'loading'
      ) {
        delete this.slotStatus[slot];
      }
      this.emit();
    };

    const scheduleEnd = (ms: number) => {
      if (typeof window === 'undefined') return;
      if (this.sfxTimer !== null) window.clearTimeout(this.sfxTimer);
      this.sfxTimer = window.setTimeout(() => finishSfx(), ms);
    };

    const tryHtmlAudio = (reason?: string) => {
      if (token !== this.activeSfxToken) return;
      this.cleanupSfxNodes();
      const url = this.mintFreshObjectUrl(entry);
      if (!url) {
        finishSfx(
          reason ?? `Could not build audio stream for '${entry.meta.fileName}'`,
          'HTML Audio',
        );
        return;
      }
      const el = this.getOrCreateHtmlAudioEl(slot);
      el.onended = () => finishSfx();
      el.onerror = () => {
        const prefix = reason ? `${reason}; ` : '';
        finishSfx(`${prefix}${formatMediaError(el)}`, 'HTML Audio');
      };
      configureInlineAudioElement(el, url, {
        loop: false,
        muted: this.voiceMuted,
        volume: SFX_VOLUME,
        offsetSec: 0,
      });
      this.sfxFallbackEl = el;
      if (isTest) {
        this.slotStatus[slot] = {
          state: 'loading',
          message: 'Starting (HTML Audio)...',
          method: 'HTML Audio',
        };
        this.emit();
      }
      scheduleEnd(6000);
      try {
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (token !== this.activeSfxToken) return;
            delete this.lastError[slot];
            if (Number.isFinite(el.duration) && el.duration > 0) {
              entry.durationSec = el.duration;
            }
            if (isTest) {
              this.slotStatus[slot] = {
                state: 'playing',
                message: formatPlayingLabel('HTML Audio', entry.durationSec),
                method: 'HTML Audio',
                durationSec: entry.durationSec ?? undefined,
              };
              this.emit();
            }
          }).catch((err) => {
            if (token !== this.activeSfxToken) return;
            const prefix = reason ? `${reason}; HTMLAudio error: ` : 'HTMLAudio error: ';
            finishSfx(`${prefix}${formatAudioError(err)}`, 'HTML Audio');
          });
        }
      } catch (err) {
        const prefix = reason ? `${reason}; HTMLAudio error: ` : 'HTMLAudio error: ';
        finishSfx(`${prefix}${formatAudioError(err)}`, 'HTML Audio');
      }
    };

    const startDecoded = (buffer: AudioBuffer): boolean => {
      const audioCtx = this.ensureContext();
      if (!audioCtx || audioCtx.state === 'closed') return false;
      if (audioCtx.state !== 'running') {
        kickstartSilentAudio(audioCtx);
        try {
          void audioCtx.resume().catch(() => {});
        } catch {
          // Ignore resume sync error
        }
      }
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      const clipGain = audioCtx.createGain();
      setGainImmediate(clipGain.gain, audioCtx, SFX_VOLUME);
      source.connect(clipGain);
      clipGain.connect(this.ensureVoiceDestination(audioCtx));
      source.onended = () => finishSfx();
      try {
        source.start(0);
      } catch {
        try {
          source.disconnect();
          clipGain.disconnect();
        } catch {
          // Ignore
        }
        return false;
      }
      this.sfxSource = source;
      this.sfxClipGain = clipGain;
      delete this.lastError[slot];
      const durMs =
        Number.isFinite(buffer.duration) && buffer.duration > 0
          ? buffer.duration * 1000
          : 1500;
      if (isTest) {
        this.slotStatus[slot] = {
          state: 'playing',
          message: formatPlayingLabel('Web Audio', buffer.duration),
          method: 'Web Audio',
          durationSec: buffer.duration,
        };
        this.emit();
      }
      scheduleEnd(Math.min(10000, Math.max(400, Math.ceil(durMs) + 350)));
      return true;
    };

    if (entry.buffer && entry.bufferCtx === ctx) {
      if (startDecoded(entry.buffer)) return true;
      tryHtmlAudio('Web Audio start failed');
      return true;
    }
    if (entry.decodeFailed) {
      tryHtmlAudio(entry.decodeError ? `Decode error: ${entry.decodeError}` : 'Decode failed');
      return true;
    }
    if (isTest) {
      this.slotStatus[slot] = {state: 'loading', message: 'Decoding audio...'};
      this.emit();
      void this.decodeEntry(entry).then((decoded) => {
        if (token !== this.activeSfxToken || this.voiceMuted || isDocumentHidden()) {
          if (token === this.activeSfxToken) finishSfx();
          return;
        }
        if (decoded) {
          if (!startDecoded(decoded)) tryHtmlAudio('Web Audio start failed');
        } else {
          tryHtmlAudio(entry.decodeError ? `Decode error: ${entry.decodeError}` : 'Decode failed');
        }
      });
      return true;
    }
    // Gameplay call while still decoding -> kick off decode for next bounce and let synthesized fallback play immediately!
    void this.decodeEntry(entry);
    this.activeSfx = null;
    return false;
  }

  public dispose(): void {
    this.resetTransientPlaybackState(true);
    this.unlockCleanup?.();
    if (typeof window !== 'undefined' && this.globalListenersAttached) {
      window.removeEventListener('playground-mute', this.boundPlatformMute);
      window.removeEventListener('pagehide', this.boundPageHide);
      window.removeEventListener('pageshow', this.boundPageShow);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', this.boundVisibility);
      }
      this.globalListenersAttached = false;
    }
    for (const slot of CUSTOM_AUDIO_SLOTS) {
      const el = this.htmlAudioPool[slot];
      if (el) {
        try {
          el.pause();
          el.src = '';
        } catch {
          // Ignore cleanup errors
        }
      }
    }
    this.htmlAudioPool = {};
    if (this.musicMasterGain) {
      try {
        this.musicMasterGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.musicMasterGain = null;
    }
    if (this.voiceMasterGain) {
      try {
        this.voiceMasterGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.voiceMasterGain = null;
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const customAudioManager = new CustomAudioManager();
