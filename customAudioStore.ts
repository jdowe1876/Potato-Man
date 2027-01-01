// tslint:disable
/* eslint-disable */

export type PotatoStompSlot =
  | 'potatoStomp1'
  | 'potatoStomp2'
  | 'potatoStomp3';

export type CarrotStompSlot =
  | 'carrotStomp1'
  | 'carrotStomp2'
  | 'carrotStomp3';

export type HeroStompSlot = PotatoStompSlot | CarrotStompSlot;

export type BossVoiceSlot =
  | 'captainCakeIntro'
  | 'captainCakeChargeWarning'
  | 'captainCakeDizzyVoice'
  | 'captainCakeDefeated';

export type VoiceAudioSlot =
  | 'potatoVoice'
  | 'carrotVoice'
  | HeroStompSlot
  | BossVoiceSlot;

export type SfxAudioSlot = 'flourBagPuff';

export type CustomAudioSlot =
  | 'titleSong'
  | 'level1Music'
  | 'level2Music'
  | 'level3Music'
  | 'level4Music'
  | 'world2Level1Music'
  | 'world2Level2Music'
  | 'bgm_world2_level3'
  | 'bgm_world2_level4'
  | 'bgm_world3_level1'
  | 'starTownMusic'
  | VoiceAudioSlot
  | SfxAudioSlot;

export type LevelMusicSlot =
  | 'level1Music'
  | 'level2Music'
  | 'level3Music'
  | 'level4Music'
  | 'world2Level1Music'
  | 'world2Level2Music'
  | 'bgm_world2_level3'
  | 'bgm_world2_level4'
  | 'bgm_world3_level1'
  | 'starTownMusic';

export const POTATO_STOMP_SLOTS: readonly PotatoStompSlot[] = [
  'potatoStomp1',
  'potatoStomp2',
  'potatoStomp3',
] as const;

export const CARROT_STOMP_SLOTS: readonly CarrotStompSlot[] = [
  'carrotStomp1',
  'carrotStomp2',
  'carrotStomp3',
] as const;

export const HERO_STOMP_SLOTS: readonly HeroStompSlot[] = [
  ...POTATO_STOMP_SLOTS,
  ...CARROT_STOMP_SLOTS,
] as const;

export const BOSS_VOICE_SLOTS: readonly BossVoiceSlot[] = [
  'captainCakeIntro',
  'captainCakeChargeWarning',
  'captainCakeDizzyVoice',
  'captainCakeDefeated',
] as const;

export const VOICE_AUDIO_SLOTS: readonly VoiceAudioSlot[] = [
  'potatoVoice',
  'carrotVoice',
  ...HERO_STOMP_SLOTS,
  ...BOSS_VOICE_SLOTS,
] as const;

export const LEVEL_MUSIC_SLOTS: readonly LevelMusicSlot[] = [
  'level1Music',
  'level2Music',
  'level3Music',
  'level4Music',
  'world2Level1Music',
  'world2Level2Music',
  'bgm_world2_level3',
  'bgm_world2_level4',
  'bgm_world3_level1',
  'starTownMusic',
] as const;

export const SFX_AUDIO_SLOTS: readonly SfxAudioSlot[] = [
  'flourBagPuff',
] as const;

export const CUSTOM_AUDIO_SLOTS: readonly CustomAudioSlot[] = [
  'titleSong',
  'level1Music',
  'level2Music',
  'level3Music',
  'level4Music',
  'world2Level1Music',
  'world2Level2Music',
  'bgm_world2_level3',
  'bgm_world2_level4',
  'bgm_world3_level1',
  'starTownMusic',
  'potatoVoice',
  'carrotVoice',
  ...HERO_STOMP_SLOTS,
  'captainCakeIntro',
  'captainCakeChargeWarning',
  'captainCakeDizzyVoice',
  'captainCakeDefeated',
  ...SFX_AUDIO_SLOTS,
] as const;

export const SLOT_DISPLAY_NAMES: Record<CustomAudioSlot, string> = {
  titleSong: 'Title song',
  level1Music: 'Level 1 music',
  level2Music: 'Level 2 music',
  level3Music: 'Level 3 — Crumb Trail Bakery',
  level4Music: 'Level 4 — Captain Cake Battle',
  world2Level1Music: 'World 2, Level 1',
  world2Level2Music: 'World 2, Level 2',
  bgm_world2_level3: 'World 2 - Level 3 Music (Construction Climb)',
  bgm_world2_level4: 'World 2 - Level 4 Music (Building Boss)',
  bgm_world3_level1: 'World 3 - Level 1 Music (Tanglewood Jungle)',
  starTownMusic: 'Star Town Music',
  potatoVoice: 'Potato voice',
  carrotVoice: 'Carrot voice',
  potatoStomp1: 'Potato stomp 1',
  potatoStomp2: 'Potato stomp 2',
  potatoStomp3: 'Potato stomp 3',
  carrotStomp1: 'Carrot stomp 1',
  carrotStomp2: 'Carrot stomp 2',
  carrotStomp3: 'Carrot stomp 3',
  captainCakeIntro: 'Captain Cake Intro',
  captainCakeChargeWarning: 'Charge Warning',
  captainCakeDizzyVoice: 'Dizzy Voice',
  captainCakeDefeated: 'Captain Cake Defeated',
  flourBagPuff: 'Flour bag puff',
};

export interface StoredCustomAudio {
  slot: CustomAudioSlot;
  blob: Blob;
  bytes: ArrayBuffer;
  fileName: string;
  mimeType: string;
  size: number;
  byteLength: number;
  updatedAt: number;
  migrated?: boolean;
}

export interface CorruptSlotDiagnostic {
  slot: CustomAudioSlot;
  fileName: string | null;
  reason: string;
}

export interface LoadAllCustomAudioResult {
  records: Partial<Record<CustomAudioSlot, StoredCustomAudio>>;
  errors: Partial<Record<CustomAudioSlot, string>>;
  corruptMeta: Partial<Record<CustomAudioSlot, CorruptSlotDiagnostic>>;
  migratedSlots: CustomAudioSlot[];
  dbReadFailed?: boolean;
  dbError?: string;
}

export interface LoadSingleCustomAudioResult {
  record: StoredCustomAudio | null;
  error: string | null;
  fileName: string | null;
  migrated: boolean;
}

export interface AudioSlotMetaBackupEntry {
  fileName: string;
  mimeType: string;
  byteLength: number;
  updatedAt: number;
}

export const AUDIO_META_BACKUP_KEY = 'potato_sketch_audio_meta';

export const AUDIO_PACK_FORMAT = 'potato-sketch-audio-pack';
export const AUDIO_PACK_VERSION = 1;
export const AUDIO_PACK_FILENAME = 'Potato-Sketch-Audio-Pack.json';

export interface AudioPackSlotEntry {
  fileName: string;
  mimeType: string;
  byteLength: number;
  dataBase64: string;
  updatedAt?: number;
}

export interface AudioPackFile {
  format: typeof AUDIO_PACK_FORMAT;
  version: typeof AUDIO_PACK_VERSION;
  exportedAt: string;
  slots: Partial<Record<CustomAudioSlot, AudioPackSlotEntry>>;
}

interface RawDbRecord {
  slot: CustomAudioSlot;
  /** Canonical owned raw bytes field (new writes & migrated records). */
  data?: unknown;
  /** Legacy raw bytes field (Turn 6–12) — lazily migrated in-place to `data`. */
  bytes?: unknown;
  /** Legacy / alternate raw buffer fields — lazily migrated in-place to `data`. */
  buffer?: unknown;
  arrayBuffer?: unknown;
  audioData?: unknown;
  audioBuffer?: unknown;
  /** Legacy Blob/File fields — lazily migrated in-place to `data`. */
  blob?: unknown;
  file?: unknown;
  /** Legacy temporary URL string (never written by new code!). */
  url?: string;
  objectUrl?: string;
  audioUrl?: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  byteLength?: number;
  updatedAt?: number;
}

// Keep exact existing DB name, version, and object store name untouched so ALL
// existing user selections saved on-device are preserved across updates.
export const CUSTOM_AUDIO_DB_NAME = 'potato-sketch-audio';
export const CUSTOM_AUDIO_DB_VERSION = 1;
export const CUSTOM_AUDIO_STORE_NAME = 'clips';

const DB_NAME = CUSTOM_AUDIO_DB_NAME;
const DB_VERSION = CUSTOM_AUDIO_DB_VERSION;
const STORE_NAME = CUSTOM_AUDIO_STORE_NAME;

const MAX_RECOMMENDED_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB safety cap

function isIndexedDbAvailable(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.indexedDB !== 'undefined' &&
      window.indexedDB !== null
    );
  } catch {
    return false;
  }
}

/**
 * Safely asks iPadOS Safari / Chromium for persistent storage so IndexedDB
 * recordings are retained across Preview close/reopen cycles.
 */
export async function requestPersistentAudioStorage(): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.persist === 'function'
    ) {
      if (typeof navigator.storage.persisted === 'function') {
        const already = await navigator.storage.persisted();
        if (already) return true;
      }
      return await navigator.storage.persist();
    }
  } catch {
    // Safari may reject or not expose persist(); safely ignore
  }
  return false;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    let settled = false;
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, {keyPath: 'slot'});
        }
      };
      request.onsuccess = () => {
        if (settled) return;
        settled = true;
        resolve(request.result);
      };
      request.onerror = () => {
        if (settled) return;
        settled = true;
        reject(request.error ?? new Error('Failed to open audio database'));
      };
      request.onblocked = () => {
        if (settled) return;
        settled = true;
        reject(new Error('Audio database blocked'));
      };
    } catch (err) {
      if (!settled) {
        settled = true;
        reject(
          err instanceof Error ? err : new Error('Failed to open audio database'),
        );
      }
    }
  });
}

function mimeFromExtension(fileName?: string): string | null {
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.m4a') || lower.endsWith('.mp4')) return 'audio/mp4';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.ogg') || lower.endsWith('.oga')) return 'audio/ogg';
  if (lower.endsWith('.aac')) return 'audio/aac';
  if (lower.endsWith('.caf')) return 'audio/x-caf';
  if (lower.endsWith('.webm')) return 'audio/webm';
  if (lower.endsWith('.flac')) return 'audio/flac';
  return null;
}

function isUsableAudioMime(mime?: string): boolean {
  if (!mime) return false;
  const clean = mime.trim().toLowerCase();
  if (!clean || clean === 'application/octet-stream') return false;
  return clean.startsWith('audio/') || clean === 'video/mp4';
}

/**
 * Sniffs common audio container/frame headers so iPadOS Safari Blob/ObjectURL
 * playback always gets a valid MIME type even when `file.type` is empty `""`
 * or `application/octet-stream` (common from the iPad Files app).
 */
export function sniffAudioMimeType(
  bytes: ArrayBuffer,
  fileName?: string,
  declaredMime?: string,
): string {
  try {
    const view = new Uint8Array(bytes, 0, Math.min(16, bytes.byteLength));
    if (view.length >= 4) {
      // ID3v2 tag ("ID3") -> MP3
      if (view[0] === 0x49 && view[1] === 0x44 && view[2] === 0x33) {
        return 'audio/mpeg';
      }
      // RIFF....WAVE -> WAV
      if (
        view.length >= 12 &&
        view[0] === 0x52 &&
        view[1] === 0x49 &&
        view[2] === 0x46 &&
        view[3] === 0x46 &&
        view[8] === 0x57 &&
        view[9] === 0x41 &&
        view[10] === 0x56 &&
        view[11] === 0x45
      ) {
        return 'audio/wav';
      }
      // MP4 / M4A ("ftyp" at offset 4)
      if (
        view.length >= 8 &&
        view[4] === 0x66 &&
        view[5] === 0x74 &&
        view[6] === 0x79 &&
        view[7] === 0x70
      ) {
        return 'audio/mp4';
      }
      // Ogg ("OggS")
      if (
        view[0] === 0x4f &&
        view[1] === 0x67 &&
        view[2] === 0x67 &&
        view[3] === 0x53
      ) {
        return 'audio/ogg';
      }
      // FLAC ("fLaC")
      if (
        view[0] === 0x66 &&
        view[1] === 0x4c &&
        view[2] === 0x61 &&
        view[3] === 0x43
      ) {
        return 'audio/flac';
      }
      // Apple Core Audio Format ("caff")
      if (
        view[0] === 0x63 &&
        view[1] === 0x61 &&
        view[2] === 0x66 &&
        view[3] === 0x66
      ) {
        return 'audio/x-caf';
      }
      // WebM / Matroska EBML
      if (
        view[0] === 0x1a &&
        view[1] === 0x45 &&
        view[2] === 0xdf &&
        view[3] === 0xa3
      ) {
        return 'audio/webm';
      }
      // Raw MPEG Audio / ADTS AAC frame sync (0xFF 0xE0..0xFF)
      if (view[0] === 0xff && (view[1] & 0xe0) === 0xe0) {
        const layerBits = (view[1] >> 1) & 0x03;
        if (layerBits === 0) {
          return 'audio/aac';
        }
        return 'audio/mpeg';
      }
    }
  } catch {
    // Fall through to metadata/extension heuristics
  }

  if (isUsableAudioMime(declaredMime)) {
    const clean = declaredMime!.trim().toLowerCase();
    // Normalize non-standard mp3 aliases for Safari
    if (clean === 'audio/mp3' || clean === 'audio/x-mpeg') {
      return 'audio/mpeg';
    }
    if (clean === 'audio/x-m4a') {
      return 'audio/mp4';
    }
    return clean;
  }

  return mimeFromExtension(fileName) ?? 'audio/mpeg';
}

/**
 * Checks that saved bytes are not trivially empty/truncated or all-zero garbage
 * (which can occur if an iPadOS WebKit file backing reference broke mid-copy).
 */
export function hasPlausibleAudioPayload(bytes: ArrayBuffer): {
  ok: boolean;
  reason?: string;
} {
  if (!bytes || bytes.byteLength === 0) {
    return {ok: false, reason: '0 bytes saved'};
  }
  if (bytes.byteLength < 64) {
    return {
      ok: false,
      reason: `truncated (${bytes.byteLength} B)`,
    };
  }
  try {
    const sampleLen = Math.min(256, bytes.byteLength);
    const view = new Uint8Array(bytes, 0, sampleLen);
    let anyNonZero = false;
    for (let i = 0; i < view.length; i++) {
      if (view[i] !== 0) {
        anyNonZero = true;
        break;
      }
    }
    if (!anyNonZero) {
      return {ok: false, reason: 'header is empty/all zeroes'};
    }
  } catch {
    // Ignore view error
  }
  return {ok: true};
}

function copyToFreshArrayBuffer(
  input: ArrayBuffer | ArrayBufferView,
): ArrayBuffer {
  if (input instanceof ArrayBuffer) {
    return input.slice(0);
  }
  const view = new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  const out = new Uint8Array(view.byteLength);
  out.set(view);
  return out.buffer;
}

export interface AudioFileValidationResult {
  valid: boolean;
  isMp3: boolean;
  error?: string;
}

/**
 * Validates a user-selected audio file with broad iPad/Safari compatibility
 * while prioritizing MP3 recordings.
 */
export function validateAudioFile(file: File): AudioFileValidationResult {
  if (!file) {
    return {valid: false, isMp3: false, error: 'No file selected.'};
  }
  if (file.size === 0) {
    return {
      valid: false,
      isMp3: false,
      error: `Selected file '${file.name}' is empty (0 B). Please pick another MP3.`,
    };
  }
  if (file.size > MAX_RECOMMENDED_SIZE_BYTES) {
    return {
      valid: false,
      isMp3: false,
      error: `'${file.name}' is larger than 25 MB. Please choose a shorter MP3 clip.`,
    };
  }

  const lowerName = (file.name || '').toLowerCase();
  const mime = (file.type || '').toLowerCase();
  const extMp3 = lowerName.endsWith('.mp3');
  const mimeMp3 =
    mime === 'audio/mpeg' || mime === 'audio/mp3' || mime === 'audio/x-mpeg';
  const isMp3 = extMp3 || mimeMp3;

  // Accept MP3, any audio/* file, or empty/octet-stream from iPad Files app
  const isOtherAudio =
    mime.startsWith('audio/') ||
    /\.(m4a|wav|ogg|oga|aac|caf|webm|flac|mp4)$/i.test(lowerName) ||
    ((mime === '' || mime === 'application/octet-stream') && extMp3);
  if (!isMp3 && !isOtherAudio) {
    return {
      valid: false,
      isMp3: false,
      error: `'${file.name}' is not an MP3/audio file. Please choose an MP3.`,
    };
  }

  return {valid: true, isMp3};
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Safe chunked ArrayBuffer -> Base64 encoder (never spreads large MP3 arrays
 * onto the JS call stack, preventing RangeError on iPad Safari).
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const CHUNK_SIZE = 0x8000; // 32 KB chunks
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    const end = Math.min(i + CHUNK_SIZE, bytes.length);
    let chunk = '';
    for (let j = i; j < end; j++) {
      chunk += String.fromCharCode(bytes[j]);
    }
    parts.push(chunk);
  }
  return btoa(parts.join(''));
}

/**
 * Safe Base64 -> owned ArrayBuffer decoder (strips whitespace and optional data: prefix).
 */
export function base64ToArrayBuffer(input: string): ArrayBuffer {
  if (typeof input !== 'string') {
    throw new Error('audio data is not a Base64 string');
  }
  let clean = input.replace(/\s+/g, '');
  if (!clean) {
    throw new Error('empty Base64 data');
  }
  if (clean.startsWith('data:')) {
    const commaIdx = clean.indexOf(',');
    if (commaIdx !== -1) {
      clean = clean.slice(commaIdx + 1);
    }
  }
  if (!clean) {
    throw new Error('empty Base64 payload');
  }
  const binary = atob(clean);
  if (binary.length === 0) {
    throw new Error('decoded audio is 0 bytes');
  }
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out.buffer;
}

/**
 * Lightweight metadata-only backup in localStorage (zero audio bytes, so it
 * stays tiny under Safari's ~5 MB quota). Used purely for friendly recovery
 * diagnostics if IndexedDB ever drops or corrupts an entry's metadata.
 */
export function loadAudioMetaBackup(): Partial<
  Record<CustomAudioSlot, AudioSlotMetaBackupEntry>
> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(AUDIO_META_BACKUP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Partial<Record<CustomAudioSlot, AudioSlotMetaBackupEntry>> = {};
    for (const slot of CUSTOM_AUDIO_SLOTS) {
      const item = (parsed as Record<string, unknown>)[slot];
      if (!item || typeof item !== 'object') continue;
      const entry = item as Partial<AudioSlotMetaBackupEntry>;
      if (typeof entry.fileName === 'string' && entry.fileName.trim()) {
        out[slot] = {
          fileName: entry.fileName.trim(),
          mimeType:
            typeof entry.mimeType === 'string' ? entry.mimeType : 'audio/mpeg',
          byteLength:
            typeof entry.byteLength === 'number' && Number.isFinite(entry.byteLength)
              ? entry.byteLength
              : 0,
          updatedAt:
            typeof entry.updatedAt === 'number' && Number.isFinite(entry.updatedAt)
              ? entry.updatedAt
              : 0,
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

function updateAudioMetaBackupEntry(
  slot: CustomAudioSlot,
  entry: AudioSlotMetaBackupEntry | null,
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const current = loadAudioMetaBackup();
    if (entry) {
      current[slot] = entry;
    } else {
      delete current[slot];
    }
    window.localStorage.setItem(AUDIO_META_BACKUP_KEY, JSON.stringify(current));
  } catch {
    // Ignore localStorage quota or private-browsing errors
  }
}

/**
 * Mints a brand-new Blob with explicit audio MIME type from owned ArrayBuffer bytes.
 * Always slices so callers never mutate or detach the cached buffer.
 */
export function mintAudioBlob(
  bytes: ArrayBuffer,
  mimeType: string,
  fileName?: string,
): Blob {
  const safeMime = sniffAudioMimeType(bytes, fileName, mimeType);
  return new Blob([bytes.slice(0)], {type: safeMime});
}

function buildCanonicalPayload(record: StoredCustomAudio): RawDbRecord {
  const ownedCopy = record.bytes.slice(0);
  return {
    slot: record.slot,
    data: ownedCopy,
    mimeType: record.mimeType,
    fileName: record.fileName,
    byteLength: ownedCopy.byteLength,
    size: ownedCopy.byteLength,
    updatedAt: record.updatedAt,
  };
}

async function writeCanonicalRecordInPlace(
  db: IDBDatabase,
  record: StoredCustomAudio,
): Promise<boolean> {
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(buildCanonicalPayload(record));
      req.onerror = () => reject(req.error ?? new Error('Failed to migrate clip'));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Migration tx failed'));
      tx.onabort = () => reject(tx.error ?? new Error('Migration tx aborted'));
    });
    return true;
  } catch (err) {
    console.warn(
      `[customAudioStore] In-place migration failed for "${record.slot}":`,
      err,
    );
    return false;
  }
}

/**
 * Persists raw owned ArrayBuffer bytes + metadata for a single slot into IndexedDB
 * (same DB `potato-sketch-audio`, store `clips`, slot key) without touching any other slot.
 */
export async function saveCustomAudioBytes(
  slot: CustomAudioSlot,
  rawBytes: ArrayBuffer,
  meta: {fileName?: string; mimeType?: string; updatedAt?: number},
): Promise<{record: StoredCustomAudio; persisted: boolean}> {
  const fileName =
    meta.fileName && meta.fileName.trim().length > 0
      ? meta.fileName.trim()
      : `${slot}.mp3`;
  if (!rawBytes || rawBytes.byteLength === 0) {
    throw new Error(`Audio data for '${fileName}' is empty (0 B).`);
  }
  const bytes = copyToFreshArrayBuffer(rawBytes);
  const payloadCheck = hasPlausibleAudioPayload(bytes);
  if (!payloadCheck.ok) {
    throw new Error(
      `Audio data for '${fileName}' looks corrupted (${payloadCheck.reason}).`,
    );
  }

  const mimeType = sniffAudioMimeType(bytes, fileName, meta.mimeType);
  const updatedAt =
    typeof meta.updatedAt === 'number' &&
    Number.isFinite(meta.updatedAt) &&
    meta.updatedAt > 0
      ? meta.updatedAt
      : Date.now();
  const blob = mintAudioBlob(bytes, mimeType, fileName);
  const record: StoredCustomAudio = {
    slot,
    blob,
    bytes,
    fileName,
    mimeType,
    size: bytes.byteLength,
    byteLength: bytes.byteLength,
    updatedAt,
  };

  let persisted = false;
  let db: IDBDatabase | null = null;
  try {
    // Request persistent storage (best effort, never blocks or throws)
    void requestPersistentAudioStorage();
    db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(buildCanonicalPayload(record));
      req.onerror = () => reject(req.error ?? new Error('Failed to store clip'));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Transaction failed'));
      tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
    });
    persisted = true;
    updateAudioMetaBackupEntry(slot, {
      fileName,
      mimeType,
      byteLength: bytes.byteLength,
      updatedAt,
    });
  } catch (err) {
    console.warn(`[customAudioStore] Could not persist "${slot}" to IndexedDB:`, err);
    persisted = false;
  } finally {
    try {
      db?.close();
    } catch {
      // Ignore close errors
    }
  }

  return {record, persisted};
}

/**
 * Persists an audio recording as raw owned ArrayBuffer bytes (`data`) + metadata
 * inside IndexedDB. Never stores temporary `blob:` URLs or raw `File`/`Blob`
 * objects (which can lose WebKit backing across iPad Safari Preview restarts).
 */
export async function saveCustomAudio(
  slot: CustomAudioSlot,
  file: File,
): Promise<{record: StoredCustomAudio; persisted: boolean}> {
  const rawBytes = await file.arrayBuffer();
  if (!rawBytes || rawBytes.byteLength === 0) {
    throw new Error(`Selected file '${file.name}' contained 0 bytes of audio data.`);
  }
  return saveCustomAudioBytes(slot, rawBytes, {
    fileName: file.name || `${slot}.mp3`,
    mimeType: file.type,
    updatedAt: Date.now(),
  });
}

function formatMissingAudioReason(
  fileName: string | null,
  detail?: string,
): string {
  const reselectHint = fileName
    ? `please reselect ${fileName}`
    : 'please choose the MP3 again';
  if (fileName && detail) {
    return `Missing audio data for '${fileName}' (${detail}) — ${reselectHint}`;
  }
  if (fileName) {
    return `Missing audio data for '${fileName}' — ${reselectHint}`;
  }
  if (detail) {
    return `Saved audio unreadable (${detail}) — ${reselectHint}`;
  }
  return `Saved audio could not be read — ${reselectHint}`;
}

async function extractReadableBytes(
  value: unknown,
  depth = 0,
): Promise<{
  bytes: ArrayBuffer;
  mimeHint?: string;
  fileNameHint?: string;
  fromAlternateFormat: boolean;
} | null> {
  if (!value || depth > 2) return null;

  if (value instanceof ArrayBuffer) {
    return {
      bytes: copyToFreshArrayBuffer(value),
      fromAlternateFormat: depth > 0,
    };
  }
  if (ArrayBuffer.isView(value)) {
    return {
      bytes: copyToFreshArrayBuffer(value),
      fromAlternateFormat: true,
    };
  }
  if (value instanceof Blob) {
    const buf = await value.arrayBuffer();
    const maybeFileName =
      typeof File !== 'undefined' && value instanceof File && value.name
        ? value.name
        : undefined;
    return {
      bytes: copyToFreshArrayBuffer(buf),
      mimeHint: value.type || undefined,
      fileNameHint: maybeFileName,
      fromAlternateFormat: true,
    };
  }
  if (Array.isArray(value) && value.length >= 64) {
    // Plain serialized byte array fallback
    if (typeof value[0] === 'number') {
      const arr = new Uint8Array(value.length);
      for (let i = 0; i < value.length; i++) {
        const n = value[i];
        if (typeof n !== 'number' || !Number.isFinite(n)) return null;
        arr[i] = n & 0xff;
      }
      return {
        bytes: arr.buffer,
        fromAlternateFormat: true,
      };
    }
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    for (const nestedKey of ['data', 'bytes', 'buffer', 'blob', 'file']) {
      if (obj[nestedKey] !== undefined) {
        const nested = await extractReadableBytes(obj[nestedKey], depth + 1);
        if (nested) {
          return {
            ...nested,
            fromAlternateFormat: true,
          };
        }
      }
    }
  }
  return null;
}

async function normalizeRecord(raw: RawDbRecord | undefined): Promise<{
  record: StoredCustomAudio | null;
  error?: string;
  fileName: string | null;
  needsMigration: boolean;
}> {
  if (!raw || !raw.slot) {
    return {record: null, fileName: null, needsMigration: false};
  }
  const metaBackup = loadAudioMetaBackup()[raw.slot];
  const savedFileName =
    typeof raw.fileName === 'string' && raw.fileName.trim().length > 0
      ? raw.fileName.trim()
      : metaBackup?.fileName ?? null;

  try {
    let bytes: ArrayBuffer | null = null;
    let needsMigration = false;
    let legacyMimeHint: string | undefined;
    let recoveredFileName: string | null = savedFileName;

    // Try canonical `data` first, then legacy/alternate fields (`bytes`, `buffer`, `blob`, `file`, nested objects)
    const candidateFields: Array<{key: keyof RawDbRecord; isLegacy: boolean}> = [
      {key: 'data', isLegacy: false},
      {key: 'bytes', isLegacy: true},
      {key: 'buffer', isLegacy: true},
      {key: 'arrayBuffer', isLegacy: true},
      {key: 'audioData', isLegacy: true},
      {key: 'audioBuffer', isLegacy: true},
      {key: 'blob', isLegacy: true},
      {key: 'file', isLegacy: true},
    ];

    for (const {key, isLegacy} of candidateFields) {
      const val = raw[key];
      if (val === undefined || val === null) continue;
      const extracted = await extractReadableBytes(val, 0);
      if (extracted && extracted.bytes.byteLength > 0) {
        bytes = extracted.bytes;
        legacyMimeHint = extracted.mimeHint;
        if (!recoveredFileName && extracted.fileNameHint) {
          recoveredFileName = extracted.fileNameHint;
        }
        if (isLegacy || extracted.fromAlternateFormat) {
          needsMigration = true;
        }
        break;
      }
    }

    // Legacy temporary `blob:` URL string -> attempt ONE fetch if still alive!
    if (!bytes) {
      const legacyUrl =
        typeof raw.url === 'string' && raw.url.trim()
          ? raw.url.trim()
          : typeof raw.objectUrl === 'string' && raw.objectUrl.trim()
            ? raw.objectUrl.trim()
            : typeof raw.audioUrl === 'string' && raw.audioUrl.trim()
              ? raw.audioUrl.trim()
              : null;
      if (legacyUrl && legacyUrl.startsWith('blob:')) {
        try {
          const resp = await fetch(legacyUrl);
          if (!resp.ok) {
            throw new Error(`expired link HTTP ${resp.status}`);
          }
          const fetched = await resp.arrayBuffer();
          if (!fetched || fetched.byteLength === 0) {
            throw new Error('expired temporary blob URL (0 B)');
          }
          bytes = copyToFreshArrayBuffer(fetched);
          needsMigration = true;
        } catch (fetchErr) {
          const msg =
            fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
          return {
            record: null,
            fileName: recoveredFileName,
            needsMigration: false,
            error: formatMissingAudioReason(
              recoveredFileName,
              `temporary link expired: ${msg}`,
            ),
          };
        }
      } else {
        return {
          record: null,
          fileName: recoveredFileName,
          needsMigration: false,
          error: formatMissingAudioReason(recoveredFileName, 'no saved audio bytes'),
        };
      }
    }

    const payloadCheck = hasPlausibleAudioPayload(bytes);
    if (!payloadCheck.ok) {
      return {
        record: null,
        fileName: recoveredFileName,
        needsMigration: false,
        error: formatMissingAudioReason(recoveredFileName, payloadCheck.reason),
      };
    }

    const fileName = recoveredFileName ?? `${raw.slot}.mp3`;
    const mimeType = sniffAudioMimeType(
      bytes,
      fileName,
      raw.mimeType || legacyMimeHint || metaBackup?.mimeType,
    );
    // Also normalize old records missing `byteLength` or with stale legacy fields
    if (
      raw.blob !== undefined ||
      raw.file !== undefined ||
      raw.bytes !== undefined ||
      raw.buffer !== undefined ||
      !raw.byteLength
    ) {
      needsMigration = true;
    }

    const blob = mintAudioBlob(bytes, mimeType, fileName);
    const updatedAt = raw.updatedAt || metaBackup?.updatedAt || Date.now();
    // Keep lightweight metadata backup in sync lazily without touching audio bytes
    if (!metaBackup || metaBackup.byteLength !== bytes.byteLength || metaBackup.fileName !== fileName) {
      updateAudioMetaBackupEntry(raw.slot, {
        fileName,
        mimeType,
        byteLength: bytes.byteLength,
        updatedAt,
      });
    }
    return {
      fileName,
      needsMigration,
      record: {
        slot: raw.slot,
        blob,
        bytes,
        fileName,
        mimeType,
        size: bytes.byteLength,
        byteLength: bytes.byteLength,
        updatedAt,
      },
    };
  } catch (err) {
    const name = err instanceof Error && err.name ? err.name : '';
    const msg = err instanceof Error ? err.message : String(err);
    const detail =
      name && name !== 'Error' ? `${name}: ${msg}` : msg || 'read error';
    return {
      record: null,
      fileName: savedFileName,
      needsMigration: false,
      error: formatMissingAudioReason(savedFileName, detail),
    };
  }
}

export async function loadCustomAudioWithDiagnostics(
  slot: CustomAudioSlot,
): Promise<LoadSingleCustomAudioResult> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDatabase();
    const raw = await new Promise<RawDbRecord | undefined>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(slot);
      req.onsuccess = () => resolve(req.result as RawDbRecord | undefined);
      req.onerror = () => reject(req.error ?? new Error('Failed to load clip'));
    });
    if (!raw) {
      return {record: null, error: null, fileName: null, migrated: false};
    }
    const {record, error, fileName, needsMigration} = await normalizeRecord(raw);
    let migrated = false;
    if (record && needsMigration && db) {
      migrated = await writeCanonicalRecordInPlace(db, record);
      if (migrated) {
        record.migrated = true;
      }
    }
    return {record, error: error ?? null, fileName, migrated};
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.warn(`[customAudioStore] Could not load "${slot}" from IndexedDB:`, err);
    return {
      record: null,
      error: `IndexedDB read error (${detail})`,
      fileName: null,
      migrated: false,
    };
  } finally {
    try {
      db?.close();
    } catch {
      // Ignore close errors
    }
  }
}

export async function loadCustomAudio(
  slot: CustomAudioSlot,
): Promise<StoredCustomAudio | null> {
  const {record} = await loadCustomAudioWithDiagnostics(slot);
  return record;
}

export async function loadAllCustomAudioWithDiagnostics(): Promise<LoadAllCustomAudioResult> {
  const records: Partial<Record<CustomAudioSlot, StoredCustomAudio>> = {};
  const errors: Partial<Record<CustomAudioSlot, string>> = {};
  const corruptMeta: Partial<Record<CustomAudioSlot, CorruptSlotDiagnostic>> = {};
  const migratedSlots: CustomAudioSlot[] = [];
  let dbReadFailed = false;
  let dbError: string | undefined;

  let db: IDBDatabase | null = null;
  try {
    db = await openDatabase();
    const allRaw = await new Promise<RawDbRecord[]>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as RawDbRecord[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('Failed to list clips'));
    });

    const toMigrate: StoredCustomAudio[] = [];
    for (const raw of allRaw) {
      if (raw && CUSTOM_AUDIO_SLOTS.includes(raw.slot)) {
        const {record, error, fileName, needsMigration} =
          await normalizeRecord(raw);
        if (record) {
          records[record.slot] = record;
          if (needsMigration) {
            toMigrate.push(record);
          }
        } else if (error) {
          errors[raw.slot] = error;
          corruptMeta[raw.slot] = {
            slot: raw.slot,
            fileName,
            reason: error,
          };
          console.warn(
            `[customAudioStore] Slot "${raw.slot}" (${fileName ?? 'unknown file'}) needs reselect: ${error}`,
          );
        }
      }
    }

    // Lazily migrate legacy `bytes` / `buffer` / `Blob` / `File` / live `blob:` URL
    // records in-place into owned `data: ArrayBuffer` bytes WITHOUT wiping or altering other slots!
    if (toMigrate.length > 0 && db) {
      for (const rec of toMigrate) {
        const ok = await writeCanonicalRecordInPlace(db, rec);
        if (ok) {
          rec.migrated = true;
          migratedSlots.push(rec.slot);
        }
      }
    }

    // Diagnostic-only check against lightweight localStorage metadata backup:
    // if a slot had saved metadata previously but IndexedDB no longer contains it,
    // surface a friendly note pointing to its filename (never wipes anything!).
    const metaBackup = loadAudioMetaBackup();
    for (const slot of CUSTOM_AUDIO_SLOTS) {
      const meta = metaBackup[slot];
      if (!meta || records[slot] || errors[slot]) continue;
      if (meta.fileName) {
        const msg = formatMissingAudioReason(
          meta.fileName,
          'browser cleared saved bytes',
        );
        corruptMeta[slot] = {
          slot,
          fileName: meta.fileName,
          reason: msg,
        };
      }
    }
  } catch (err) {
    dbReadFailed = true;
    dbError = err instanceof Error ? err.message : String(err);
    console.warn('[customAudioStore] Could not hydrate clips from IndexedDB:', err);
  } finally {
    try {
      db?.close();
    } catch {
      // Ignore close errors
    }
  }
  return {records, errors, corruptMeta, migratedSlots, dbReadFailed, dbError};
}

export async function loadAllCustomAudio(): Promise<
  Partial<Record<CustomAudioSlot, StoredCustomAudio>>
> {
  const {records} = await loadAllCustomAudioWithDiagnostics();
  return records;
}

export async function deleteCustomAudio(slot: CustomAudioSlot): Promise<boolean> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(slot);
      req.onerror = () => reject(req.error ?? new Error('Failed to delete clip'));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Delete transaction failed'));
    });
    updateAudioMetaBackupEntry(slot, null);
    return true;
  } catch (err) {
    console.warn(`[customAudioStore] Could not delete "${slot}" from IndexedDB:`, err);
    return false;
  } finally {
    try {
      db?.close();
    } catch {
      // Ignore close errors
    }
  }
}
