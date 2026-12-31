// tslint:disable
/* eslint-disable */

// ============================================================================
// economy.ts — Phase 1: Permanent Star-Based Economy (Pure In-Game Stars)
// Dedicated localStorage key: 'potato_sketch_star_wallet_v1'
//
// Strictly SEPARATE from:
//  - Level completion 3-star badges & best times ('potato_sketch_progress_v1')
//  - In-run ★ X/10 shield/heart power-up counter (rewards.ts)
//  - Secret flags, sewer discovery flag, and all audio storage / IndexedDB keys
//
// Pure in-game earned stars only — zero real-money references.
// ============================================================================

export const WALLET_STORAGE_KEY = 'potato_sketch_star_wallet_v1';

export const WALLET_REWARDS = {
  ORDINARY_STAR: 1,
  ENEMY_DEFEAT: 3,
  LEVEL_COMPLETE: 20,
  NO_HEART_LOSS_BONUS: 15,
  BOSS_DEFEAT: 50,
} as const;

export type ShopCategory = 'clothing' | 'merch' | 'vehicle' | 'other';

export type WalletTransactionReason =
  | 'ordinary_star'
  | 'enemy_defeat'
  | 'boss_defeat'
  | 'level_complete'
  | 'no_heart_loss_bonus'
  | 'bonus_star'
  | 'spend'
  | 'other';

export interface StarWalletData {
  version: 1;
  balance: number;                       // Current spendable permanent stars
  lifetimeEarned: number;                // Total ever earned
  lifetimeSpent: number;                 // Reserved for future stores (0 now)
  ownedItems: string[];                  // Reserved for future clothing/merch/vehicles
  equippedItems: Record<string, string>; // Reserved for future store slots
}

export interface RunStarBreakdown {
  ordinaryStarCount: number;
  ordinaryStars: number;       // +1 each
  enemiesDefeatedCount: number;
  enemyStars: number;          // +3 each
  bossDefeatedCount: number;
  bossStars: number;           // +50 each
  levelCompleteStars: number;  // +20 once
  flawlessBonusStars: number;  // +15 once if no heart lost
  totalEarned: number;
  lostHeartThisRun: boolean;
  completionAwarded: boolean;
  walletBalanceAfter: number;
}

export interface WalletGainToast {
  id: number;
  amount: number;
  label: string;
  createdAt: number;
}

const TOAST_TTL_MS = 1450;
const MAX_VISIBLE_TOASTS = 3;

// ----------------------------------------------------------------------------
// Internal State & Safe Persistence (try/catch + in-memory fallback)
// ----------------------------------------------------------------------------

function createDefaultWallet(): StarWalletData {
  return {
    version: 1,
    balance: 0,
    lifetimeEarned: 0,
    lifetimeSpent: 0,
    ownedItems: [],
    equippedItems: {},
  };
}

function createEmptyBreakdown(walletBalanceAfter = 0): RunStarBreakdown {
  return {
    ordinaryStarCount: 0,
    ordinaryStars: 0,
    enemiesDefeatedCount: 0,
    enemyStars: 0,
    bossDefeatedCount: 0,
    bossStars: 0,
    levelCompleteStars: 0,
    flawlessBonusStars: 0,
    totalEarned: 0,
    lostHeartThisRun: false,
    completionAwarded: false,
    walletBalanceAfter,
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function toSafeNonNegInt(v: unknown): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.floor(n);
}

function sanitizeWalletData(raw: unknown): StarWalletData {
  if (!isPlainObject(raw)) return createDefaultWallet();
  const balance = toSafeNonNegInt(raw.balance);
  const lifetimeEarned = Math.max(balance, toSafeNonNegInt(raw.lifetimeEarned));
  const lifetimeSpent = toSafeNonNegInt(raw.lifetimeSpent);

  const ownedItems: string[] = [];
  if (Array.isArray(raw.ownedItems)) {
    const seen = new Set<string>();
    for (const item of raw.ownedItems) {
      if (typeof item === 'string' && item.trim().length > 0 && !seen.has(item)) {
        seen.add(item);
        ownedItems.push(item);
      }
    }
  }

  const equippedItems: Record<string, string> = {};
  if (isPlainObject(raw.equippedItems)) {
    for (const [slot, itemId] of Object.entries(raw.equippedItems)) {
      if (
        typeof slot === 'string' &&
        slot.trim().length > 0 &&
        typeof itemId === 'string' &&
        itemId.trim().length > 0
      ) {
        equippedItems[slot] = itemId;
      }
    }
  }

  return {
    version: 1,
    balance,
    lifetimeEarned,
    lifetimeSpent,
    ownedItems,
    equippedItems,
  };
}

let memoryWallet: StarWalletData | null = null;
const walletListeners = new Set<() => void>();
const toastListeners = new Set<() => void>();

let activeRunId = 'initial';
const awardedKeys = new Set<string>();
let runBreakdown: RunStarBreakdown = createEmptyBreakdown(0);

let toastQueue: WalletGainToast[] = [];
let nextToastId = 1;
let toastPruneTimer: number | null = null;

function notifyWalletListeners(): void {
  walletListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore subscriber errors so economy updates never break gameplay
    }
  });
}

function notifyToastListeners(): void {
  toastListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore subscriber errors
    }
  });
}

function scheduleToastPrune(): void {
  if (typeof window === 'undefined') return;
  if (toastPruneTimer !== null) {
    window.clearTimeout(toastPruneTimer);
    toastPruneTimer = null;
  }
  if (toastQueue.length === 0) return;
  const now = Date.now();
  let earliestRemaining = TOAST_TTL_MS;
  for (const t of toastQueue) {
    const rem = Math.max(0, t.createdAt + TOAST_TTL_MS - now);
    if (rem < earliestRemaining) earliestRemaining = rem;
  }
  toastPruneTimer = window.setTimeout(() => {
    toastPruneTimer = null;
    pruneExpiredWalletToasts();
  }, Math.max(50, earliestRemaining + 25));
}

function pushGainToast(amount: number, label: string): void {
  if (!Number.isFinite(amount) || amount <= 0) return;
  const now = Date.now();
  // Prune stale toasts first
  toastQueue = toastQueue.filter((t) => now - t.createdAt < TOAST_TTL_MS);

  // Coalesce ultra-rapid identical star pickups (e.g. bursts within 260ms)
  const last = toastQueue[toastQueue.length - 1];
  if (
    last &&
    label === 'Star' &&
    last.label === 'Star' &&
    now - last.createdAt < 260
  ) {
    toastQueue[toastQueue.length - 1] = {
      ...last,
      amount: last.amount + amount,
      createdAt: now,
    };
  } else {
    toastQueue.push({
      id: nextToastId++,
      amount,
      label,
      createdAt: now,
    });
    if (toastQueue.length > MAX_VISIBLE_TOASTS) {
      toastQueue = toastQueue.slice(toastQueue.length - MAX_VISIBLE_TOASTS);
    }
  }
  notifyToastListeners();
  scheduleToastPrune();
}

function getToastLabelForReason(reason?: string): string {
  switch (reason) {
    case 'ordinary_star':
    case 'bonus_star':
      return 'Star';
    case 'enemy_defeat':
      return 'Foe';
    case 'boss_defeat':
      return 'Boss!';
    case 'level_complete':
      return 'Clear!';
    case 'no_heart_loss_bonus':
      return 'No Hit!';
    default:
      return 'Stars';
  }
}

// ----------------------------------------------------------------------------
// Public Wallet API
// ----------------------------------------------------------------------------

export function loadWallet(): StarWalletData {
  if (memoryWallet) {
    return {
      ...memoryWallet,
      ownedItems: [...memoryWallet.ownedItems],
      equippedItems: {...memoryWallet.equippedItems},
    };
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(WALLET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        memoryWallet = sanitizeWalletData(parsed);
        return {
          ...memoryWallet,
          ownedItems: [...memoryWallet.ownedItems],
          equippedItems: {...memoryWallet.equippedItems},
        };
      }
    }
  } catch {
    // Gracefully fall back to in-memory wallet (e.g. iPad Safari private mode / quota)
  }
  memoryWallet = createDefaultWallet();
  return {
    ...memoryWallet,
    ownedItems: [],
    equippedItems: {},
  };
}

export function saveWallet(data?: StarWalletData): void {
  const toSave = sanitizeWalletData(data ?? memoryWallet ?? createDefaultWallet());
  memoryWallet = toSave;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(toSave));
    }
  } catch {
    // Ignore storage quota or private browsing errors; in-memory state stays authoritative
  }
}

export function getStarBalance(): number {
  return loadWallet().balance;
}

export function getWalletSnapshot(): Readonly<StarWalletData> {
  if (!memoryWallet) loadWallet();
  const w = memoryWallet!;
  return Object.freeze({
    version: w.version,
    balance: w.balance,
    lifetimeEarned: w.lifetimeEarned,
    lifetimeSpent: w.lifetimeSpent,
    ownedItems: Object.freeze([...w.ownedItems]) as unknown as string[],
    equippedItems: Object.freeze({...w.equippedItems}),
  });
}

export function canAfford(cost: number): boolean {
  if (!Number.isFinite(cost) || cost <= 0 || !Number.isInteger(cost)) {
    return false;
  }
  return getStarBalance() >= cost;
}

export function spendStars(cost: number, itemId?: string): boolean {
  if (!Number.isFinite(cost) || cost <= 0 || !Number.isInteger(cost)) {
    return false;
  }
  const current = loadWallet();
  if (current.balance < cost) {
    return false;
  }
  current.balance -= cost;
  current.lifetimeSpent += cost;
  if (typeof itemId === 'string' && itemId.trim().length > 0) {
    if (!current.ownedItems.includes(itemId)) {
      current.ownedItems.push(itemId);
    }
  }
  saveWallet(current);
  notifyWalletListeners();
  return true;
}

export function earnStars(
  amount: number,
  reason: WalletTransactionReason | string = 'other',
  dedupeKey?: string,
): boolean {
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(amount)) {
    return false;
  }
  if (dedupeKey !== undefined && dedupeKey.length > 0) {
    if (awardedKeys.has(dedupeKey)) {
      return false;
    }
    awardedKeys.add(dedupeKey);
  }
  const current = loadWallet();
  current.balance += amount;
  current.lifetimeEarned += amount;
  saveWallet(current);
  runBreakdown = {
    ...runBreakdown,
    walletBalanceAfter: current.balance,
  };
  pushGainToast(amount, getToastLabelForReason(reason));
  notifyWalletListeners();
  return true;
}

export function subscribeWallet(listener: () => void): () => void {
  walletListeners.add(listener);
  return () => {
    walletListeners.delete(listener);
  };
}

export function getWalletToasts(): ReadonlyArray<WalletGainToast> {
  return toastQueue;
}

export function subscribeWalletToasts(listener: () => void): () => void {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

export function pruneExpiredWalletToasts(now = Date.now()): void {
  const next = toastQueue.filter((t) => now - t.createdAt < TOAST_TTL_MS);
  if (next.length !== toastQueue.length) {
    toastQueue = next;
    notifyToastListeners();
  }
  if (toastQueue.length > 0) {
    scheduleToastPrune();
  }
}

// ----------------------------------------------------------------------------
// Per-Run Deduplication & Breakdown Tracker
// ----------------------------------------------------------------------------

/**
 * Resets per-run deduplication keys and breakdown counters when starting or
 * retrying/replaying a level. NEVER resets the persistent wallet balance!
 */
export function beginWalletRun(runId: string): void {
  activeRunId = runId || `run_${Date.now()}`;
  awardedKeys.clear();
  runBreakdown = createEmptyBreakdown(getStarBalance());
}

/**
 * Marks that the player lost >= 1 actual heart in this run.
 * Shield blocks that absorb damage (0 hearts lost) must NOT call this!
 */
export function markHeartLostThisRun(): void {
  if (!runBreakdown.lostHeartThisRun) {
    runBreakdown = {
      ...runBreakdown,
      lostHeartThisRun: true,
    };
  }
}

export function awardOrdinaryStar(starKey: string): boolean {
  const key = `star:${starKey}`;
  if (!earnStars(WALLET_REWARDS.ORDINARY_STAR, 'ordinary_star', key)) {
    return false;
  }
  runBreakdown = {
    ...runBreakdown,
    ordinaryStarCount: runBreakdown.ordinaryStarCount + 1,
    ordinaryStars: runBreakdown.ordinaryStars + WALLET_REWARDS.ORDINARY_STAR,
    totalEarned: runBreakdown.totalEarned + WALLET_REWARDS.ORDINARY_STAR,
    walletBalanceAfter: getStarBalance(),
  };
  return true;
}

export function awardEnemyDefeat(enemyKey: string): boolean {
  const key = `enemy:${enemyKey}`;
  if (!earnStars(WALLET_REWARDS.ENEMY_DEFEAT, 'enemy_defeat', key)) {
    return false;
  }
  runBreakdown = {
    ...runBreakdown,
    enemiesDefeatedCount: runBreakdown.enemiesDefeatedCount + 1,
    enemyStars: runBreakdown.enemyStars + WALLET_REWARDS.ENEMY_DEFEAT,
    totalEarned: runBreakdown.totalEarned + WALLET_REWARDS.ENEMY_DEFEAT,
    walletBalanceAfter: getStarBalance(),
  };
  return true;
}

export function awardBossDefeat(bossKey: string): boolean {
  const key = `boss:${bossKey}`;
  if (!earnStars(WALLET_REWARDS.BOSS_DEFEAT, 'boss_defeat', key)) {
    return false;
  }
  runBreakdown = {
    ...runBreakdown,
    bossDefeatedCount: runBreakdown.bossDefeatedCount + 1,
    bossStars: runBreakdown.bossStars + WALLET_REWARDS.BOSS_DEFEAT,
    totalEarned: runBreakdown.totalEarned + WALLET_REWARDS.BOSS_DEFEAT,
    walletBalanceAfter: getStarBalance(),
  };
  return true;
}

export function awardLevelComplete(stageKey: string): RunStarBreakdown {
  if (runBreakdown.completionAwarded) {
    return {...runBreakdown, walletBalanceAfter: getStarBalance()};
  }

  let levelCompleteStars = 0;
  let flawlessBonusStars = 0;

  if (
    earnStars(
      WALLET_REWARDS.LEVEL_COMPLETE,
      'level_complete',
      `complete:${stageKey}`,
    )
  ) {
    levelCompleteStars = WALLET_REWARDS.LEVEL_COMPLETE;
  }

  if (
    !runBreakdown.lostHeartThisRun &&
    earnStars(
      WALLET_REWARDS.NO_HEART_LOSS_BONUS,
      'no_heart_loss_bonus',
      `flawless:${stageKey}`,
    )
  ) {
    flawlessBonusStars = WALLET_REWARDS.NO_HEART_LOSS_BONUS;
  }

  runBreakdown = {
    ...runBreakdown,
    levelCompleteStars: runBreakdown.levelCompleteStars + levelCompleteStars,
    flawlessBonusStars: runBreakdown.flawlessBonusStars + flawlessBonusStars,
    totalEarned:
      runBreakdown.totalEarned + levelCompleteStars + flawlessBonusStars,
    completionAwarded: true,
    walletBalanceAfter: getStarBalance(),
  };
  return {...runBreakdown};
}

export function getRunBreakdown(): Readonly<RunStarBreakdown> {
  return {
    ...runBreakdown,
    walletBalanceAfter: getStarBalance(),
  };
}

// Unused read helper kept private for debugging visibility if needed
export function getActiveWalletRunId(): string {
  return activeRunId;
}
