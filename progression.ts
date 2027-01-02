// tslint:disable
/* eslint-disable */
import {THEME} from './constants';
import {HeroKind} from './levelData';
import {equipOwnedItem, loadWallet} from './economy';
import {LEVEL_STARS_STORAGE_KEY} from './rewards';

// ============================================================================
// progression.ts — Phase 2: Replayability & Progression
// Owns:
//  - Dedicated localStorage store: 'potato_sketch_progress_v1'
//    (every read/write wrapped in try/catch for iPad Safari private mode safety)
//  - Non-destructive migration from legacy 'potato_sketch_level_stars'
//    (never modifies or deletes secret flag keys, sewer keys, or audio keys!)
//  - 3-star level badges (higher rating only) & total earned star count
//  - Best completion times ('M:SS.s') & "NEW RECORD!" detection
//  - Unlockable hand-drawn sketchbook hats:
//      'none' (0★), 'hardhat' (6★), 'crown' (12★), 'sunglasses' (18★)
//  - Single unified drawHeroHat(...) canvas renderer matching Potato & Carrot
// ============================================================================

export const PROGRESS_STORAGE_KEY = 'potato_sketch_progress_v1';

export type HatId = 'none' | 'hardhat' | 'crown' | 'sunglasses' | 'explorer';

export interface HatDef {
  id: HatId;
  name: string;
  shortName: string;
  requiredStars: number;
}

export const HAT_DEFS: HatDef[] = [
  {id: 'none', name: 'None', shortName: 'None', requiredStars: 0},
  {id: 'hardhat', name: 'Construction Hardhat', shortName: 'Hardhat', requiredStars: 6},
  {id: 'crown', name: 'Paper Crown', shortName: 'Crown', requiredStars: 12},
  {id: 'sunglasses', name: 'Cool Sketch Sunglasses', shortName: 'Shades', requiredStars: 18},
  {id: 'explorer', name: 'Explorer Hat', shortName: 'Explorer', requiredStars: 0},
];

export const VALID_HAT_IDS: ReadonlySet<string> = new Set(
  HAT_DEFS.map((h) => h.id),
);

// ============================================================================
// PHASE 3: SUBTLE CHARACTER PERSONALITY (Potato vs. Carrot)
// Balanced so every jump, gap, platform & Golden Sketch Pencil in World 1 & 2
// stays comfortably clearable by either hero!
// ============================================================================

export interface HeroTraits {
  label: string;
  stompBounceMult: number;
  maxSpeedMult: number;
  turnAccelMult: number;
  fallHoldGravityMult: number;
  extraLandingDust: number;
  toughStompShakeAmp: number;
  kartAccelMult: number;
  kartBumpSlowMult: number;
}

export const HERO_TRAITS: Record<HeroKind, HeroTraits> = {
  potato: {
    label: 'Potato — Big Bounce',
    stompBounceMult: 1.09,
    maxSpeedMult: 1.0,
    turnAccelMult: 1.0,
    fallHoldGravityMult: 1.0,
    extraLandingDust: 5,
    toughStompShakeAmp: 2.4,
    kartAccelMult: 0.99,
    kartBumpSlowMult: 0.9,
  },
  carrot: {
    label: 'Carrot — Quick & Floaty',
    stompBounceMult: 1.0,
    maxSpeedMult: 1.085,
    turnAccelMult: 1.12,
    fallHoldGravityMult: 0.88,
    extraLandingDust: 0,
    toughStompShakeAmp: 0,
    kartAccelMult: 1.04,
    kartBumpSlowMult: 1.0,
  },
};

export interface ProgressStore {
  stars: Record<string, number>;
  bestTimes: Record<string, number>;
  selectedHat: HatId;
  goldenPencils: Record<string, boolean>;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function sanitizeStarsMap(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isPlainObject(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) {
      out[k] = clamp(Math.floor(n), 0, 3);
    }
  }
  return out;
}

function sanitizeTimesMap(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isPlainObject(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0 && n < 36000) {
      out[k] = Math.round(n * 100) / 100;
    }
  }
  return out;
}

function sanitizeBooleanMap(raw: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  if (!isPlainObject(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (Boolean(v)) out[k] = true;
  }
  return out;
}

export function getTotalBestStars(stars: Record<string, number>): number {
  let sum = 0;
  for (const v of Object.values(stars)) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) {
      sum += clamp(Math.floor(n), 0, 3);
    }
  }
  return sum;
}

export function hasExplorerHatInWallet(): boolean {
  try { return loadWallet().ownedItems.includes('hat_explorer'); } catch { return false; }
}
export function isHatUnlocked(hatId: HatId, totalBestStars: number): boolean {
  if (hatId === 'explorer') return hasExplorerHatInWallet();
  const def = HAT_DEFS.find((h) => h.id === hatId);
  if (!def) return false;
  return totalBestStars >= def.requiredStars;
}

export function validateSelectedHat(
  candidate: unknown,
  totalBestStars: number,
): HatId {
  if (typeof candidate === 'string' && VALID_HAT_IDS.has(candidate)) {
    const hatId = candidate as HatId;
    if (isHatUnlocked(hatId, totalBestStars)) return hatId;
  }
  return 'none';
}

function readLegacyStars(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(LEVEL_STARS_STORAGE_KEY);
    if (!raw) return {};
    return sanitizeStarsMap(JSON.parse(raw));
  } catch {
    return {};
  }
}

function writeProgress(store: ProgressStore): void {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Gracefully ignore quota / private-browsing errors (e.g., iPad Safari)
  }
}

/**
 * Loads persistent progress from 'potato_sketch_progress_v1'.
 * Non-destructively merges any existing ratings from legacy
 * 'potato_sketch_level_stars' using Math.max(...) without deleting old keys.
 */
export function loadProgress(): ProgressStore {
  let parsed: Record<string, unknown> | null = null;
  let hadProgressKey = false;
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      hadProgressKey = true;
      const obj = JSON.parse(raw) as unknown;
      if (isPlainObject(obj)) parsed = obj;
    }
  } catch {
    // Ignore storage read / JSON errors safely
  }

  const stars = sanitizeStarsMap(parsed?.stars);
  const bestTimes = sanitizeTimesMap(parsed?.bestTimes);
  const goldenPencils = sanitizeBooleanMap(parsed?.goldenPencils);

  // Non-destructive migration merge from legacy key (never deletes legacy key!)
  const legacyStars = readLegacyStars();
  let migrated = false;
  for (const [lvlId, legacyTier] of Object.entries(legacyStars)) {
    const prev = stars[lvlId] ?? 0;
    const merged = Math.max(prev, legacyTier);
    if (merged !== prev || !(lvlId in stars)) {
      stars[lvlId] = merged;
      migrated = true;
    }
  }

  const total = getTotalBestStars(stars);
  const selectedHat = validateSelectedHat(parsed?.selectedHat, total);

  const clean: ProgressStore = {stars, bestTimes, selectedHat, goldenPencils};
  if ((!hadProgressKey && migrated) || migrated) {
    writeProgress(clean);
  }
  return clean;
}

/**
 * Checks whether the hidden Golden Sketch Pencil for a given levelId has been found.
 */
export function hasGoldenPencil(levelId: string): boolean {
  const current = loadProgress();
  return Boolean(current.goldenPencils[levelId]);
}

/**
 * Saves a newly discovered Golden Sketch Pencil into potato_sketch_progress_v1.
 * Returns true if this is the first time the pencil was discovered, false if already saved.
 */
export function saveGoldenPencilFound(levelId: string): boolean {
  const current = loadProgress();
  if (current.goldenPencils[levelId]) return false;
  current.goldenPencils[levelId] = true;
  writeProgress(current);
  return true;
}

/**
 * Saves a 0..3 star rating for a level ONLY if higher than the previous best.
 */
export function saveProgressStarTier(
  levelId: string,
  tier: number,
): ProgressStore {
  const safeTier = clamp(Math.floor(tier), 0, 3);
  const current = loadProgress();
  const prev = current.stars[levelId] ?? 0;
  current.stars[levelId] = Math.max(prev, safeTier);
  current.selectedHat = validateSelectedHat(
    current.selectedHat,
    getTotalBestStars(current.stars),
  );
  writeProgress(current);
  return current;
}

/**
 * Saves a level's completion time ONLY if strictly faster than the saved best
 * (or if no time was saved yet). Returns whether a new record was set.
 */
export function recordLevelCompletionTime(
  levelId: string,
  rawSeconds: number,
): {progress: ProgressStore; isNewRecord: boolean; recordedSec: number} {
  const rounded =
    Number.isFinite(rawSeconds) && rawSeconds > 0
      ? Math.max(0.1, Math.round(rawSeconds * 100) / 100)
      : 0.1;
  const current = loadProgress();
  const prev = current.bestTimes[levelId];
  const isNewRecord = prev === undefined || rounded < prev;
  if (isNewRecord) {
    current.bestTimes[levelId] = rounded;
    writeProgress(current);
  }
  return {progress: current, isNewRecord, recordedSec: rounded};
}

/**
 * Persists selected hat if unlocked under current totalBestStars.
 */
export function saveSelectedHat(hatId: HatId): ProgressStore {
  const current = loadProgress();
  const total = getTotalBestStars(current.stars);
  if (isHatUnlocked(hatId, total)) {
    current.selectedHat = hatId;
    equipOwnedItem('hat', hatId === 'explorer' ? 'hat_explorer' : undefined);
    writeProgress(current);
  } else {
    current.selectedHat = validateSelectedHat(current.selectedHat, total);
  }
  return current;
}

/**
 * Computes 1..3 star tier upon clearing any level (Practice, World 1 L1–4, World 2 L1–4).
 *   - 1★: Clear the level.
 *   - 2★: >= 50% of level stars, OR Street Race 1st place, OR Boss cleared with >= 1 heart.
 *   - 3★: >= 85% of level stars, OR Boss cleared with >= 2 hearts, OR Street Race 1st place with stars.
 */
export function computeProgressStarTier(opts: {
  cleared: boolean;
  collected?: number;
  total?: number;
  isBoss?: boolean;
  heartsRemaining?: number;
  isRace?: boolean;
  raceWon?: boolean;
}): number {
  if (!opts.cleared) return 0;
  const collected = Math.max(0, opts.collected ?? 0);
  const total = Math.max(0, opts.total ?? 0);
  const ratio = total > 0 ? collected / total : 0;

  if (opts.isBoss) {
    const h = opts.heartsRemaining ?? 1;
    if (h >= 2 || (total > 0 && ratio >= 0.85)) return 3;
    if (h >= 1 || (total > 0 && ratio >= 0.5)) return 2;
    return 1;
  }

  if (opts.isRace) {
    if (opts.raceWon) {
      return collected >= 3 || ratio >= 0.5 ? 3 : 2;
    }
    if (total > 0 && ratio >= 0.85) return 3;
    if (total > 0 && ratio >= 0.5) return 2;
    return 1;
  }

  if (total <= 0) return 1;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

/**
 * Formats seconds as M:SS.s (e.g., 0:42.3, 1:18.7).
 */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00.0';
  const tenthsTotal = Math.floor(seconds * 10 + 1e-6);
  const tenths = tenthsTotal % 10;
  const totalSec = Math.floor(tenthsTotal / 10);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}.${tenths}`;
}

/** Extra vertical offset so overhead halos (e.g., Building Boss dizzy halo) clear hats cleanly. */
export function getHatTopClearance(hatId: HatId): number {
  if (hatId === 'hardhat') return 18;
  if (hatId === 'crown') return 20;
  if (hatId === 'explorer') return 18;
  return 0;
}

// ============================================================================
// HAND-DRAWN SKETCHBOOK HAT RENDERER (Potato & Carrot)
// Matches uneven double-stroke graphite ink + cozy colored-pencil wash!
// ============================================================================

export function drawHeroHat(
  ctx: CanvasRenderingContext2D,
  hatId: HatId,
  cx: number,
  topY: number,
  width: number,
  height: number,
  facingDir: 1 | -1,
  isHurt: boolean,
  time: number,
  heroType: HeroKind,
): void {
  if (hatId === 'none') return;

  const isCarrot = heroType === 'carrot';
  const boil = Math.sin(Math.floor(time * 6.5) * 2.17) * 0.7;
  const hurtTilt = isHurt ? -facingDir * 0.16 : 0;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (hatId === 'sunglasses') {
    // Sit cool shades cleanly across Potato's / Carrot's eyes!
    const eyeY = topY + height * (isCarrot ? 0.34 : 0.27);
    const eyeX = cx + facingDir * width * (isCarrot ? 0.1 : 0.12);
    const shadeScale = isCarrot ? 0.88 : 1.0;

    ctx.translate(eyeX, eyeY);
    ctx.scale(facingDir * shadeScale, shadeScale);
    if (hurtTilt !== 0) ctx.rotate(hurtTilt * facingDir * 0.7);

    // Side temple arm reaching back toward ear/side of head
    ctx.strokeStyle = '#1f1c18';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-18, -3);
    ctx.lineTo(-29, -4 + boil * 0.3);
    ctx.stroke();

    // Thick retro dark graphite lenses (front lens slightly wider for 3/4 side view)
    const drawLens = (lx: number, ly: number, lw: number, lh: number) => {
      ctx.fillStyle = '#25221e';
      ctx.strokeStyle = '#181512';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(lx - lw * 0.5, ly - lh * 0.5, lw, lh, [4, 4, 7, 7]);
      ctx.fill();
      ctx.stroke();

      // Double-stroke charcoal sketch accent
      ctx.strokeStyle = 'rgba(20, 18, 16, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(
        lx - lw * 0.5 + 1,
        ly - lh * 0.5 + 0.8,
        lw,
        lh,
        [4, 4, 7, 7],
      );
      ctx.stroke();

      // Crisp diagonal white glossy reflection ticks!
      ctx.strokeStyle = 'rgba(255, 253, 245, 0.9)';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(lx - lw * 0.28, ly + lh * 0.22);
      ctx.lineTo(lx - lw * 0.02, ly - lh * 0.28);
      ctx.moveTo(lx + lw * 0.02, ly + lh * 0.22);
      ctx.lineTo(lx + lw * 0.18, ly - lh * 0.1);
      ctx.stroke();
    };

    // Bridge between lenses
    ctx.strokeStyle = '#181512';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.quadraticCurveTo(2, -6, 8, -3);
    ctx.stroke();

    // Left (rear) lens & Right (front) lens
    drawLens(-10, -1, 16, 11.5);
    drawLens(10, -0.5, 17, 12);

    // Subtle top brow bar line
    ctx.strokeStyle = '#181512';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-18.5, -5.5);
    ctx.lineTo(18.5, -5.5);
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (hatId === 'hardhat') {
    // Perched snugly on head top (slightly lower on Carrot so green tuft peeks playfully!)
    const perchY = topY + height * (isCarrot ? 0.17 : 0.085);
    const scale = isCarrot ? 0.86 : 1.0;

    ctx.translate(cx, perchY);
    ctx.scale(facingDir * scale, scale);
    ctx.rotate(hurtTilt * facingDir + Math.sin(time * 3.8) * 0.02);

    // Bright sunny yellow dome body
    ctx.fillStyle = '#f8d245';
    ctx.beginPath();
    ctx.arc(0, 2 + boil * 0.3, 21, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();

    // Cozy colored-pencil warm golden underside/rear shade
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 2, 21, Math.PI, 0, false);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#dfa320';
    ctx.beginPath();
    ctx.arc(-11, 4, 18, Math.PI * 0.8, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Top central construction ridge crest!
    ctx.fillStyle = '#ffe57a';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-7, -18 + boil * 0.3);
    ctx.quadraticCurveTo(0, -23, 7, -18 + boil * 0.3);
    ctx.lineTo(9, 0);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dome double-stroke graphite outline
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.arc(0, 2 + boil * 0.3, 21, Math.PI, 0, false);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.48)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(1.1, 1.4, 21.4, Math.PI * 1.04, Math.PI * 1.96, false);
    ctx.stroke();

    // Glossy sketchbook highlight tick on upper front dome
    ctx.strokeStyle = 'rgba(255, 252, 230, 0.92)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(2, -1, 15, -Math.PI * 0.42, -Math.PI * 0.16);
    ctx.stroke();

    // Crisp forward-extending hardhat brim!
    ctx.fillStyle = '#e5af25';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-24, 1);
    ctx.quadraticCurveTo(0, -1, 29, 2.5);
    ctx.quadraticCurveTo(30, 7, 24, 7.5);
    ctx.quadraticCurveTo(0, 4.5, -24, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tiny front white badge ridge dot
    ctx.fillStyle = '#fff9e6';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(1.5, -9, 9, 7, 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (hatId === 'explorer') {
    const perchY = topY + height * (isCarrot ? 0.175 : 0.09);
    const scale = isCarrot ? 0.86 : 1.0;
    ctx.translate(cx, perchY);
    ctx.scale(facingDir * scale, scale);
    ctx.rotate(hurtTilt * facingDir + Math.sin(time * 3.4) * 0.02);
    ctx.fillStyle = '#cfa064'; ctx.strokeStyle = THEME.ink; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, 4 + boil * 0.25, 28, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dfb579';
    ctx.beginPath(); ctx.arc(0, 2, 17.5, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5d8c4a'; ctx.fillRect(-17.5, -3.5, 35, 6.5); ctx.strokeRect(-17.5, -3.5, 35, 6.5);
    ctx.restore(); return;
  }
  // 'crown' — Crinkled folded golden-cream sketchbook paper crown!
  const perchY = topY + height * (isCarrot ? 0.155 : 0.065);
  const scale = isCarrot ? 0.88 : 1.0;

  ctx.translate(cx, perchY);
  ctx.scale(facingDir * scale, scale);
  ctx.rotate(0.08 + hurtTilt * facingDir + Math.sin(time * 4.2) * 0.025);

  const traceCrown = (ox: number, oy: number) => {
    ctx.beginPath();
    ctx.moveTo(-19 + ox, 6 + oy);
    ctx.lineTo(-22 + ox, -14 + oy + boil * 0.4);
    ctx.lineTo(-10 + ox, -4 + oy);
    ctx.lineTo(-1 + ox, -20 + oy - boil * 0.4);
    ctx.lineTo(9 + ox, -5 + oy);
    ctx.lineTo(20 + ox, -15 + oy + boil * 0.35);
    ctx.lineTo(18 + ox, 6 + oy);
    ctx.closePath();
  };

  // Golden-cream folded paper wash
  ctx.fillStyle = '#fde694';
  traceCrown(0, 0);
  ctx.fill();

  // Subtle folded shadow facet & inner crinkle band
  ctx.save();
  traceCrown(0, 0);
  ctx.clip();
  ctx.fillStyle = '#e8be4a';
  ctx.beginPath();
  ctx.moveTo(-22, 1);
  ctx.lineTo(-10, -4);
  ctx.lineTo(-1, -20);
  ctx.lineTo(-1, 8);
  ctx.lineTo(-22, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2cc5d';
  ctx.fillRect(-24, 1, 48, 8);
  ctx.restore();

  // Crisp paper-fold crease lines
  ctx.strokeStyle = 'rgba(130, 88, 16, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-8, 5);
  ctx.moveTo(9, -5);
  ctx.lineTo(8, 5);
  ctx.moveTo(-19, 1);
  ctx.lineTo(18, 1);
  ctx.stroke();

  // Little colorful sketchbook jewel dots along base band
  ctx.fillStyle = '#e85d56';
  ctx.beginPath();
  ctx.arc(0, 3, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5da4cc';
  ctx.beginPath();
  ctx.arc(-11, 3, 1.8, 0, Math.PI * 2);
  ctx.arc(11, 3, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Uneven double-stroke charcoal graphite outline
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  traceCrown(0, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.45)';
  ctx.lineWidth = 1.2;
  traceCrown(0.9, -0.7);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// PHASE 3: HAND-DRAWN "GOLDEN SKETCH PENCIL" COLLECTIBLE RENDERER
// Matches sketchbook graphite-and-gold double-stroke outline style!
// ============================================================================

export const GOLDEN_PENCIL_SCORE = 300;
export const GOLDEN_PENCIL_BONUS_STARS = 5;

export function drawGoldenPencil(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  scale = 1,
  opts?: {dimmed?: boolean},
): void {
  const dimmed = Boolean(opts?.dimmed);
  const bob = Math.sin(time * 3.1 + x * 0.01) * 7;
  const tilt = -0.68 + Math.sin(time * 2.2 + y * 0.01) * 0.09;
  const boil = Math.sin(Math.floor(time * 6.5) * 2.13) * 0.55;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  if (dimmed) ctx.globalAlpha = 0.42;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft warm golden aura shimmer behind the pencil
  const auraR = dimmed ? 30 : 42 + Math.sin(time * 4.5) * 4;
  const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, Math.max(4, auraR));
  if (dimmed) {
    aura.addColorStop(0, 'rgba(220, 200, 145, 0.34)');
    aura.addColorStop(1, 'rgba(220, 200, 145, 0)');
  } else {
    aura.addColorStop(0, 'rgba(255, 232, 120, 0.78)');
    aura.addColorStop(0.55, 'rgba(247, 201, 72, 0.34)');
    aura.addColorStop(1, 'rgba(247, 201, 72, 0)');
  }
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0, auraR), 0, Math.PI * 2);
  ctx.fill();

  // Tiny twinkling 4-point star ticks orbiting gently around the pencil
  const tickCount = dimmed ? 2 : 4;
  for (let i = 0; i < tickCount; i++) {
    const ang = time * 1.45 + (i * Math.PI * 2) / tickCount;
    const dist = 29 + Math.sin(time * 4.2 + i * 2.1) * 3.5;
    const tx = Math.cos(ang) * dist;
    const ty = Math.sin(ang) * dist * 0.85;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 8.2 + i * 1.9);
    const tick = (dimmed ? 4.2 : 6.2) * twinkle;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.strokeStyle = dimmed ? '#8f8678' : '#b87a00';
    ctx.lineWidth = dimmed ? 2.0 : 2.8;
    ctx.beginPath();
    ctx.moveTo(-tick, 0);
    ctx.lineTo(tick, 0);
    ctx.moveTo(0, -tick);
    ctx.lineTo(0, tick);
    ctx.stroke();
    ctx.strokeStyle = dimmed ? '#dcd6ca' : '#fff8d4';
    ctx.lineWidth = dimmed ? 1.0 : 1.7;
    ctx.beginPath();
    ctx.moveTo(-tick * 0.82, 0);
    ctx.lineTo(tick * 0.82, 0);
    ctx.moveTo(0, -tick * 0.82);
    ctx.lineTo(0, tick * 0.82);
    ctx.stroke();
    ctx.restore();
  }

  // Rotate pencil body into iconic sketchbook diagonal pose
  ctx.rotate(tilt);

  // Soft coral-pink eraser tip
  ctx.fillStyle = dimmed ? '#d4b8be' : '#f29eb0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(17, -7 + boil * 0.25, 11, 14, [0, 5, 5, 0]);
  ctx.fill();
  ctx.stroke();

  // Ribbed golden-silver ferrule band
  ctx.fillStyle = dimmed ? '#c4c0b8' : '#e0d6c2';
  ctx.fillRect(10, -7.2, 8, 14.4);
  ctx.strokeRect(10, -7.2, 8, 14.4);
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(12.6, -6.5);
  ctx.lineTo(12.6, 6.5);
  ctx.moveTo(15.4, -6.5);
  ctx.lineTo(15.4, 6.5);
  ctx.stroke();

  // Gleaming golden-yellow pencil barrel
  ctx.fillStyle = dimmed ? '#cfc096' : '#f7c948';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.5;
  ctx.fillRect(-19, -7, 29, 14);
  ctx.strokeRect(-19, -7, 29, 14);

  // Shimmering cream facet sheen stripe down barrel
  if (!dimmed) {
    ctx.fillStyle = '#fff3b8';
    ctx.fillRect(-18, -5, 27, 4);
  }
  ctx.strokeStyle = 'rgba(130, 86, 12, 0.52)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-18, -1.6);
  ctx.lineTo(9, -1.6);
  ctx.moveTo(-18, 2.2);
  ctx.lineTo(9, 2.2);
  ctx.stroke();

  // Sharpened pale wood cone
  ctx.fillStyle = dimmed ? '#dfd2ba' : '#f3d7a8';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-33, 0);
  ctx.lineTo(-19, -7);
  ctx.lineTo(-19, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark graphite / burnished gold pencil tip
  ctx.fillStyle = dimmed ? '#5a5248' : '#2d2822';
  ctx.beginPath();
  ctx.moveTo(-33, 0);
  ctx.lineTo(-27.2, -2.9);
  ctx.lineTo(-27.2, 2.9);
  ctx.closePath();
  ctx.fill();

  // Bold double-stroke charcoal outline pass for authentic hand-sketched charm
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.45)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-32.2, 0.8 + boil * 0.25);
  ctx.lineTo(-18.5, -6.2);
  ctx.lineTo(22.5, -6.2);
  ctx.lineTo(28.2, -3.5);
  ctx.lineTo(28.2, 4.5);
  ctx.lineTo(22.5, 7.6);
  ctx.lineTo(-18.5, 7.6);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}
