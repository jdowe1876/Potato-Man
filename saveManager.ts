import {
  HERO_STORAGE_KEY,
  MUTE_STORAGE_KEY,
  SECRET_FLAGS_STORAGE_KEY,
  UNLOCKED_LEVEL_STORAGE_KEY,
  WORLD2_SEWER_FOUND_STORAGE_KEY,
} from './constants';

export const SAVE_STORAGE_KEY = 'potato_sketch_save_v1';
const SAVE_CODE_PREFIX = 'PS1-';

export interface PotatoSketchSaveV1 {
  version: 1;
  updatedAt: number;
  selectedHero: 'potato' | 'carrot';
  unlockedLevel: number;
  totalStars: number;
  starsByLevel: Record<string, number>;
  secretFlags: string[];
  world2SewerFound: boolean;
  muted: boolean;
}

export function createDefaultSave(): PotatoSketchSaveV1 {
  return {
    version: 1,
    updatedAt: Date.now(),
    selectedHero: 'potato',
    unlockedLevel: 1,
    totalStars: 0,
    starsByLevel: {},
    secretFlags: [],
    world2SewerFound: false,
    muted: false,
  };
}

function readLegacySave(): PotatoSketchSaveV1 {
  const base = createDefaultSave();
  try {
    const hero = window.localStorage.getItem(HERO_STORAGE_KEY);
    if (hero === 'potato' || hero === 'carrot') base.selectedHero = hero;

    const unlocked = Number(window.localStorage.getItem(UNLOCKED_LEVEL_STORAGE_KEY));
    if (Number.isFinite(unlocked) && unlocked >= 1) base.unlockedLevel = Math.floor(unlocked);

    const muted = window.localStorage.getItem(MUTE_STORAGE_KEY);
    if (muted === 'true' || muted === '1') base.muted = true;

    const sewer = window.localStorage.getItem(WORLD2_SEWER_FOUND_STORAGE_KEY);
    if (sewer === 'true' || sewer === '1') base.world2SewerFound = true;

    const secretsRaw = window.localStorage.getItem(SECRET_FLAGS_STORAGE_KEY);
    if (secretsRaw) {
      const parsed = JSON.parse(secretsRaw);
      if (Array.isArray(parsed)) {
        base.secretFlags = parsed.filter((x): x is string => typeof x === 'string');
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return base;
}

export function sanitizeSave(input: unknown): PotatoSketchSaveV1 | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Partial<PotatoSketchSaveV1>;
  if (raw.version !== 1) return null;

  const base = createDefaultSave();
  if (raw.selectedHero === 'potato' || raw.selectedHero === 'carrot') {
    base.selectedHero = raw.selectedHero;
  }
  if (typeof raw.unlockedLevel === 'number' && Number.isFinite(raw.unlockedLevel)) {
    base.unlockedLevel = Math.max(1, Math.floor(raw.unlockedLevel));
  }
  if (typeof raw.totalStars === 'number' && Number.isFinite(raw.totalStars)) {
    base.totalStars = Math.max(0, Math.floor(raw.totalStars));
  }
  if (raw.starsByLevel && typeof raw.starsByLevel === 'object') {
    for (const [k, v] of Object.entries(raw.starsByLevel)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        base.starsByLevel[k] = Math.floor(v);
      }
    }
  }
  if (Array.isArray(raw.secretFlags)) {
    base.secretFlags = raw.secretFlags.filter((x): x is string => typeof x === 'string');
  }
  base.world2SewerFound = Boolean(raw.world2SewerFound);
  base.muted = Boolean(raw.muted);
  base.updatedAt =
    typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
      ? raw.updatedAt
      : Date.now();
  return base;
}

export function loadSave(): PotatoSketchSaveV1 {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (raw) {
      const parsed = sanitizeSave(JSON.parse(raw));
      if (parsed) return parsed;
    }
  } catch {
    // Fall through to legacy migration
  }
  const migrated = readLegacySave();
  persistSave(migrated);
  return migrated;
}

export function persistSave(save: PotatoSketchSaveV1): void {
  save.updatedAt = Date.now();
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
    // Mirror legacy keys so existing code stays compatible
    window.localStorage.setItem(HERO_STORAGE_KEY, save.selectedHero);
    window.localStorage.setItem(UNLOCKED_LEVEL_STORAGE_KEY, String(save.unlockedLevel));
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(save.muted));
    window.localStorage.setItem(WORLD2_SEWER_FOUND_STORAGE_KEY, String(save.world2SewerFound));
    window.localStorage.setItem(SECRET_FLAGS_STORAGE_KEY, JSON.stringify(save.secretFlags));
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

export function exportSaveCode(save: PotatoSketchSaveV1): string {
  const json = JSON.stringify(save);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `${SAVE_CODE_PREFIX}${btoa(binary)}`;
}

export function parseSaveCode(code: string): {ok: true; save: PotatoSketchSaveV1} | {ok: false; error: string} {
  const trimmed = code.trim().replace(/\s+/g, '');
  if (!trimmed.startsWith(SAVE_CODE_PREFIX)) {
    return {ok: false, error: 'Save code must start with PS1-.'};
  }
  try {
    const b64 = trimmed.slice(SAVE_CODE_PREFIX.length);
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = sanitizeSave(JSON.parse(json));
    if (!parsed) return {ok: false, error: 'Save data is invalid or from an unsupported version.'};
    return {ok: true, save: parsed};
  } catch {
    return {ok: false, error: 'Could not read that save code. Check that the full code was copied.'};
  }
}
