import {
  HERO_STORAGE_KEY,
  MUTE_STORAGE_KEY,
  SECRET_FLAGS_STORAGE_KEY,
  TOTAL_REGULAR_LEVELS,
  UNLOCKED_LEVEL_STORAGE_KEY,
  WORLD2_SEWER_FOUND_STORAGE_KEY,
} from './constants';
import {loadWallet, WALLET_STORAGE_KEY, type StarWalletData} from './economy';
import {
  getTotalBestStars,
  loadProgress,
  PROGRESS_STORAGE_KEY,
  validateSelectedHat,
  type ProgressStore,
} from './progression';
import {LEVEL_STARS_STORAGE_KEY} from './rewards';
import {loadSecretFlags} from './secretRooms';

export const SAVE_STORAGE_KEY = 'potato_sketch_save_v1';
export const PRE_IMPORT_BACKUP_KEY = 'potato_sketch_save_before_import_v1';
const SAVE_CODE_PREFIX = 'PS1-';
const SECRET_KEYS = ['firefly', 'apple', 'flourSack', 'crown'] as const;
const EXPLORER_HAT_ITEM_ID = 'hat_explorer';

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
  // Optional for older PS1 codes; included in all newly exported codes.
  progress?: ProgressStore;
  wallet?: StarWalletData;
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

const isObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
const isCount = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const safeKey = (k: string) =>
  k !== '__proto__' && k !== 'constructor' && k !== 'prototype';

function readStars(v: unknown): Record<string, number> | null {
  if (!isObject(v)) return null;
  const out: Record<string, number> = {};
  for (const [key, n] of Object.entries(v)) {
    if (!safeKey(key) || !isCount(n) || n > 3) return null;
    out[key] = n;
  }
  return out;
}

function readProgress(
  v: unknown,
  walletOwnedItems?: readonly string[],
): ProgressStore | null {
  if (!isObject(v) || !isObject(v.bestTimes) || !isObject(v.goldenPencils))
    return null;
  const stars = readStars(v.stars);
  if (!stars) return null;
  const bestTimes: Record<string, number> = {};
  const goldenPencils: Record<string, boolean> = {};
  for (const [key, n] of Object.entries(v.bestTimes)) {
    if (
      !safeKey(key) ||
      typeof n !== 'number' ||
      !Number.isFinite(n) ||
      n <= 0 ||
      n >= 36000
    )
      return null;
    bestTimes[key] = n;
  }
  for (const [key, found] of Object.entries(v.goldenPencils)) {
    if (!safeKey(key) || typeof found !== 'boolean') return null;
    goldenPencils[key] = found;
  }
  if (
    !['none', 'hardhat', 'crown', 'sunglasses', 'explorer'].includes(
      String(v.selectedHat),
    )
  )
    return null;
  const candidateHat = String(v.selectedHat) as ProgressStore['selectedHat'];
  const ownsExplorer = Array.isArray(walletOwnedItems)
    ? walletOwnedItems.includes(EXPLORER_HAT_ITEM_ID)
    : false;
  const selectedHat =
    candidateHat === 'explorer'
      ? ownsExplorer
        ? 'explorer'
        : 'none'
      : validateSelectedHat(candidateHat, getTotalBestStars(stars));
  return {stars, bestTimes, goldenPencils, selectedHat};
}

// Legacy saves kept the active hat in progress, including badge rewards.
function syncHatSlot(wallet: StarWalletData, progress: ProgressStore) {
  if (progress.selectedHat === 'explorer') wallet.equippedItems.hat = EXPLORER_HAT_ITEM_ID;
  else if (wallet.equippedItems.hat === EXPLORER_HAT_ITEM_ID) delete wallet.equippedItems.hat;
}

function readWallet(v: unknown): StarWalletData | null {
  if (
    !isObject(v) ||
    v.version !== 1 ||
    !isCount(v.balance) ||
    !isCount(v.lifetimeEarned) ||
    !isCount(v.lifetimeSpent) ||
    !Array.isArray(v.ownedItems) ||
    !v.ownedItems.every((x) => typeof x === 'string' && x.length > 0) ||
    !isObject(v.equippedItems)
  )
    return null;
  const quantities: Record<string, number> = {};
  if (v.quantities !== undefined) {
    if (!isObject(v.quantities)) return null;
    for (const [id, count] of Object.entries(v.quantities)) {
      if (!safeKey(id) || !id.trim() || !isCount(count) || !count || v.ownedItems.includes(id)) return null;
      quantities[id] = count;
    }
  }
  const equippedItems: Record<string, string> = {};
  for (const [key, item] of Object.entries(v.equippedItems)) {
    if (!safeKey(key) || typeof item !== 'string' || !item) return null;
    equippedItems[key] = item;
  }
  return {
    version: 1,
    balance: v.balance,
    lifetimeEarned: Math.max(v.balance, v.lifetimeEarned),
    lifetimeSpent: v.lifetimeSpent,
    ownedItems: [...new Set<string>(v.ownedItems)],
    equippedItems,
    quantities,
  };
}

export function sanitizeSave(input: unknown): PotatoSketchSaveV1 | null {
  if (
    !isObject(input) ||
    input.version !== 1 ||
    (input.selectedHero !== 'potato' && input.selectedHero !== 'carrot') ||
    !isCount(input.unlockedLevel) ||
    input.unlockedLevel < 1 ||
    !isCount(input.totalStars) ||
    !Array.isArray(input.secretFlags) ||
    !input.secretFlags.every(
      (x) => typeof x === 'string' && SECRET_KEYS.some((k) => k === x),
    ) ||
    typeof input.world2SewerFound !== 'boolean' ||
    typeof input.muted !== 'boolean'
  )
    return null;
  const stars = readStars(input.starsByLevel);
  if (!stars) return null;

  let wallet: StarWalletData | undefined;
  if (input.wallet !== undefined) {
    const parsedWallet = readWallet(input.wallet);
    if (!parsedWallet || parsedWallet.balance !== input.totalStars) return null;
    wallet = parsedWallet;
  }

  const clean: PotatoSketchSaveV1 = {
    version: 1,
    updatedAt: isCount(input.updatedAt) ? input.updatedAt : Date.now(),
    selectedHero: input.selectedHero,
    unlockedLevel: Math.min(input.unlockedLevel, TOTAL_REGULAR_LEVELS),
    totalStars: input.totalStars,
    starsByLevel: stars,
    secretFlags: [...new Set<string>(input.secretFlags)],
    world2SewerFound: input.world2SewerFound,
    muted: input.muted,
  };

  if (wallet !== undefined) {
    clean.wallet = wallet;
  }

  if (input.progress !== undefined) {
    const progress = readProgress(input.progress, wallet?.ownedItems);
    if (!progress) return null;
    clean.progress = {
      stars: {...progress.stars},
      bestTimes: {...progress.bestTimes},
      goldenPencils: {...progress.goldenPencils},
      selectedHat: progress.selectedHat,
    };
    clean.starsByLevel = {...progress.stars};
  }

  return clean;
}

// Read the live sources of truth. Exporting never writes over existing saves.
export function loadSave(): PotatoSketchSaveV1 {
  const base = createDefaultSave();
  try {
    const hero = window.localStorage.getItem(HERO_STORAGE_KEY);
    if (hero === 'potato' || hero === 'carrot') base.selectedHero = hero;
    const unlocked = Number(
      window.localStorage.getItem(UNLOCKED_LEVEL_STORAGE_KEY),
    );
    if (Number.isFinite(unlocked) && unlocked >= 1)
      base.unlockedLevel = Math.min(
        TOTAL_REGULAR_LEVELS,
        Math.floor(unlocked),
      );
    base.muted = ['true', '1'].includes(
      window.localStorage.getItem(MUTE_STORAGE_KEY) ?? '',
    );
    base.world2SewerFound = ['true', '1'].includes(
      window.localStorage.getItem(WORLD2_SEWER_FOUND_STORAGE_KEY) ?? '',
    );
    const flags = loadSecretFlags();
    base.secretFlags = SECRET_KEYS.filter((k) => flags[k]);
  } catch {}
  base.progress = loadProgress();
  base.starsByLevel = {...base.progress.stars};
  base.wallet = loadWallet();
  syncHatSlot(base.wallet, base.progress);
  base.totalStars = base.wallet.balance;
  return base;
}

// Only called after explicit confirmation. Preserve a pre-import backup and
// write the actual keys read by the game. The caller reloads to reset in-memory caches.
export function persistSave(
  save: PotatoSketchSaveV1,
  before = loadSave(),
): void {
  const clean = sanitizeSave(save);
  if (!clean) throw new Error('Invalid save data.');

  // Older PS1 codes did not capture inventory, times, hats or pencils.
  const currentProgress = before.progress ?? loadProgress();
  const currentWallet = before.wallet ?? loadWallet();

  const wallet: StarWalletData = clean.wallet
    ? {
        version: 1,
        balance: clean.wallet.balance,
        lifetimeEarned: Math.max(
          clean.wallet.balance,
          clean.wallet.lifetimeEarned,
        ),
        lifetimeSpent: clean.wallet.lifetimeSpent,
        ownedItems: [...new Set<string>(clean.wallet.ownedItems)],
        equippedItems: {...clean.wallet.equippedItems},
        quantities: {...clean.wallet.quantities},
      }
    : {
        ...currentWallet,
        balance: clean.totalStars,
        lifetimeEarned: Math.max(currentWallet.lifetimeEarned, clean.totalStars),
        ownedItems: [...currentWallet.ownedItems],
        equippedItems: {...currentWallet.equippedItems},
      };

  const progress: ProgressStore = clean.progress
    ? {
        stars: {...clean.progress.stars},
        bestTimes: {...clean.progress.bestTimes},
        goldenPencils: {...clean.progress.goldenPencils},
        selectedHat: clean.progress.selectedHat,
      }
    : {
        ...currentProgress,
        stars: {...currentProgress.stars, ...clean.starsByLevel},
        bestTimes: {...currentProgress.bestTimes},
        goldenPencils: {...currentProgress.goldenPencils},
      };

  const ownsExplorer = wallet.ownedItems.includes(EXPLORER_HAT_ITEM_ID);
  progress.selectedHat =
    progress.selectedHat === 'explorer'
      ? ownsExplorer
        ? 'explorer'
        : 'none'
      : validateSelectedHat(
          progress.selectedHat,
          getTotalBestStars(progress.stars),
        );

  syncHatSlot(wallet, progress);
  const flags = Object.fromEntries(
    SECRET_KEYS.map((k) => [k, clean.secretFlags.includes(k)]),
  );
  const entries: [string, string][] = [
    [PRE_IMPORT_BACKUP_KEY, exportSaveCode(before)],
    [
      SAVE_STORAGE_KEY,
      JSON.stringify({...clean, updatedAt: Date.now(), progress, wallet}),
    ],
    [HERO_STORAGE_KEY, clean.selectedHero],
    [UNLOCKED_LEVEL_STORAGE_KEY, String(clean.unlockedLevel)],
    [MUTE_STORAGE_KEY, String(clean.muted)],
    [WORLD2_SEWER_FOUND_STORAGE_KEY, String(clean.world2SewerFound)],
    [SECRET_FLAGS_STORAGE_KEY, JSON.stringify(flags)],
    [PROGRESS_STORAGE_KEY, JSON.stringify(progress)],
    [LEVEL_STARS_STORAGE_KEY, JSON.stringify(progress.stars)],
    [WALLET_STORAGE_KEY, JSON.stringify(wallet)],
  ];
  const storage = window.localStorage;
  const previous = entries.map(
    ([key]) => [key, storage.getItem(key)] as const,
  );
  const written: string[] = [];
  try {
    for (const [key, value] of entries) {
      storage.setItem(key, value);
      written.push(key);
    }
  } catch (error) {
    for (const [key, oldValue] of previous) {
      if (!written.includes(key)) continue;
      try {
        if (oldValue === null) storage.removeItem(key);
        else storage.setItem(key, oldValue);
      } catch {}
    }
    throw error;
  }
}

export function exportSaveCode(save: PotatoSketchSaveV1): string {
  const bytes = new TextEncoder().encode(JSON.stringify(save));
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return SAVE_CODE_PREFIX + btoa(binary);
}

export function parseSaveCode(
  code: string,
): {ok: true; save: PotatoSketchSaveV1} | {ok: false; error: string} {
  const trimmed = code.trim().replace(/\s+/g, '');
  if (!trimmed.startsWith(SAVE_CODE_PREFIX))
    return {ok: false, error: 'Save code must start with PS1-.'};
  if (trimmed.length > 1000000)
    return {ok: false, error: 'Save code is too large.'};
  try {
    const binary = atob(trimmed.slice(SAVE_CODE_PREFIX.length));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = sanitizeSave(JSON.parse(new TextDecoder().decode(bytes)));
    if (!parsed)
      return {
        ok: false,
        error: 'Save data is invalid or from an unsupported version.',
      };
    return {ok: true, save: parsed};
  } catch {
    return {
      ok: false,
      error: 'Could not read that save code. Check that the full code was copied.',
    };
  }
}
