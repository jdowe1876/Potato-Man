// tslint:disable
/* eslint-disable */
import {THEME} from './constants';

// ============================================================================
// rewards.ts — Shared gameplay rewards & progression incentives module
// Owns:
//  - Persistent 3-star level ratings (localStorage key: 'potato_sketch_level_stars')
//  - 10-star power-up (+1 heart when injured, Golden Sketch Shield when full hearts)
//  - Golden Sketch Shield damage absorption & sparkle bursts
//  - Enemy loot drops (2–3 bouncing bonus stars + ~35% Mini Heart when injured)
//  - Stomp combo multiplier (3.5s window OR airborne chain without touching ground)
//  - Clean Sweep (+500) bonus guard
//  - Hand-sketched canvas renderers (shield oval, drops, viewport-clamped popups)
//
// Strictly does NOT touch secret flag keys, sewer keys, or any audio storage keys.
// ============================================================================

export const LEVEL_STARS_STORAGE_KEY = 'potato_sketch_level_stars';
export const COMBO_WINDOW_SEC = 3.5;
export const STARS_PER_POWERUP = 10;
export const CLEAN_SWEEP_BONUS = 500;
export const HEART_DROP_CHANCE = 0.35;
export const SHIELD_BLOCK_INVULN_SEC = 1.2;

export type LevelStarsStore = Record<string, number>;

export interface LootDrop {
  id: number;
  kind: 'star' | 'heart';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxAge: number;
  floorY: number;
  minX: number;
  maxX: number;
  topY: number;
  bounces: number;
  collected: boolean;
  bobPhase: number;
}

export interface ComicPopup {
  id: number;
  x: number;
  y: number;
  vy: number;
  age: number;
  life: number;
  text: string;
  subText?: string;
  color: string;
  scale: number;
}

export interface ShieldSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rot: number;
  vRot: number;
}

export interface RewardState {
  starPowerCounter: number; // wraps modulo 10 toward next power-up
  goldenShieldActive: boolean;
  goldenShieldFlashTimer: number; // sparkle burst / shatter feedback timer
  comboCount: number;
  comboTimer: number; // 3.5s window
  airChainActive: boolean; // chains defeats while staying airborne
  cleanSweepAwarded: boolean; // prevents double-awarding +500
  starsCollectedThisStage: number; // counts placed + bonus/drop/combo stars
  drops: LootDrop[];
  popups: ComicPopup[];
  sparkles: ShieldSparkle[];
  nextId: number;
}

export interface DropBounds {
  minX: number;
  maxX: number;
  topY: number;
  floorY: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

// ----------------------------------------------------------------------------
// 1. PERSISTENT 3-STAR LEVEL RATINGS (localStorage)
// ----------------------------------------------------------------------------

export function getWorld1RewardLevelId(
  mode: 'practice' | 'regular',
  regularIndex?: number,
): string {
  if (mode === 'practice') return 'practice';
  const idx = clamp(Math.floor(regularIndex ?? 1), 1, 4);
  return `world1_level${idx}`;
}

export function loadLevelStars(): LevelStarsStore {
  try {
    const raw = window.localStorage.getItem(LEVEL_STARS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: LevelStarsStore = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      const n = Number(v);
      if (Number.isFinite(n)) {
        clean[k] = clamp(Math.floor(n), 0, 3);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveLevelStarTier(
  levelId: string,
  tier: number,
): LevelStarsStore {
  const safeTier = clamp(Math.floor(tier), 0, 3);
  const current = loadLevelStars();
  const prev = current[levelId] ?? 0;
  current[levelId] = Math.max(prev, safeTier);
  try {
    window.localStorage.setItem(
      LEVEL_STARS_STORAGE_KEY,
      JSON.stringify(current),
    );
  } catch {
    // Ignore storage quota or private-mode failures cleanly
  }
  return current;
}

export function computeStarTier(
  collected: number,
  total: number,
  cleared: boolean,
  heartsRemaining?: number,
): number {
  if (!cleared) return 0;
  if (total <= 0) {
    // Boss-only arenas with no placed stars: reward surviving hearts!
    if (heartsRemaining !== undefined) {
      if (heartsRemaining >= 3) return 3;
      if (heartsRemaining >= 2) return 2;
    }
    return 1;
  }
  const ratio = collected / total;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

// ----------------------------------------------------------------------------
// 2. ACTIVE RUN REWARD STATE & HELPERS
// ----------------------------------------------------------------------------

export function createInitialRewardState(): RewardState {
  return {
    starPowerCounter: 0,
    goldenShieldActive: false,
    goldenShieldFlashTimer: 0,
    comboCount: 0,
    comboTimer: 0,
    airChainActive: false,
    cleanSweepAwarded: false,
    starsCollectedThisStage: 0,
    drops: [],
    popups: [],
    sparkles: [],
    nextId: 1,
  };
}

export function resetRunRewards(rs: RewardState): void {
  rs.starPowerCounter = 0;
  rs.goldenShieldActive = false;
  rs.goldenShieldFlashTimer = 0;
  rs.comboCount = 0;
  rs.comboTimer = 0;
  rs.airChainActive = false;
  rs.cleanSweepAwarded = false;
  rs.starsCollectedThisStage = 0;
  rs.drops = [];
  rs.popups = [];
  rs.sparkles = [];
  rs.nextId = 1;
}

export function spawnComicPopup(
  rs: RewardState,
  x: number,
  y: number,
  text: string,
  color: string,
  opts?: {subText?: string; life?: number; scale?: number; vy?: number},
): void {
  rs.popups.push({
    id: rs.nextId++,
    x,
    y,
    vy: opts?.vy ?? -58,
    age: 0,
    life: opts?.life ?? 1.25,
    text,
    subText: opts?.subText,
    color,
    scale: opts?.scale ?? 1.0,
  });
  // Cap active popups so bursts remain crisp and legible
  if (rs.popups.length > 10) {
    rs.popups.splice(0, rs.popups.length - 10);
  }
}

export function spawnShieldSparkles(
  rs: RewardState,
  cx: number,
  cy: number,
  count = 16,
  big = false,
): void {
  const colors = ['#f7c948', '#ffe994', '#fff9db', '#f5a623'];
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const spd = (big ? 110 : 72) + Math.random() * (big ? 190 : 120);
    rs.sparkles.push({
      x: cx + Math.cos(ang) * 16,
      y: cy + Math.sin(ang) * 20,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - (big ? 60 : 30),
      size: (big ? 8 : 6) + Math.random() * 5,
      color: colors[i % colors.length],
      life: 0,
      maxLife: (big ? 0.65 : 0.5) + Math.random() * 0.22,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 8,
    });
  }
}

export function onPlayerLand(rs: RewardState): void {
  // Keep comboTimer ticking smoothly for 3.5s, only clear airborne chain flag
  rs.airChainActive = false;
}

export function registerStarCollected(
  rs: RewardState,
  opts: {
    heroCx: number;
    heroCy: number;
    hearts: number;
    maxHearts: number;
    onHeal: (amount: number) => void;
    onShieldActivated?: () => void;
    onPowerupChime?: () => void;
  },
): void {
  rs.starsCollectedThisStage += 1;
  rs.starPowerCounter += 1;

  if (rs.starPowerCounter >= STARS_PER_POWERUP) {
    rs.starPowerCounter -= STARS_PER_POWERUP;
    if (opts.hearts < opts.maxHearts) {
      opts.onHeal(1);
      opts.onPowerupChime?.();
      spawnComicPopup(rs, opts.heroCx, opts.heroCy - 56, '+1 HEART!', '#d93832', {
        life: 1.35,
        scale: 1.12,
      });
      spawnShieldSparkles(rs, opts.heroCx, opts.heroCy, 12, false);
    } else {
      rs.goldenShieldActive = true;
      rs.goldenShieldFlashTimer = 0.65;
      opts.onShieldActivated?.();
      opts.onPowerupChime?.();
      spawnComicPopup(rs, opts.heroCx, opts.heroCy - 60, 'SHIELD!', '#c48300', {
        subText: 'Golden Sketch Shield',
        life: 1.45,
        scale: 1.16,
      });
      spawnShieldSparkles(rs, opts.heroCx, opts.heroCy, 18, true);
    }
  }
}

export function tryConsumeGoldenShield(
  rs: RewardState,
  heroCx: number,
  heroCy: number,
  onShieldBlock?: () => void,
): boolean {
  if (!rs.goldenShieldActive) return false;
  rs.goldenShieldActive = false;
  rs.goldenShieldFlashTimer = 0.72;
  spawnShieldSparkles(rs, heroCx, heroCy, 22, true);
  spawnComicPopup(rs, heroCx, heroCy - 58, 'SHIELD BLOCK!', '#c48300', {
    life: 1.25,
    scale: 1.15,
  });
  onShieldBlock?.();
  return true;
}

export function spawnEnemyLootDrops(
  rs: RewardState,
  cx: number,
  cy: number,
  dropCount: number,
  hearts: number,
  maxHearts: number,
  bounds: DropBounds,
): void {
  const safeMinX = bounds.minX + 20;
  const safeMaxX = Math.max(safeMinX + 4, bounds.maxX - 20);
  const safeFloorY = bounds.floorY;
  const safeTopY = bounds.topY;

  const starCount = clamp(Math.round(dropCount), 2, 3);
  for (let i = 0; i < starCount; i++) {
    const spreadIdx = starCount === 2 ? (i === 0 ? -1 : 1) : i - 1;
    const vx = spreadIdx * (95 + Math.random() * 55) + (Math.random() - 0.5) * 35;
    const vy = -(340 + Math.random() * 95 + (spreadIdx === 0 ? 45 : 0));
    const sx = clamp(cx + spreadIdx * 10, safeMinX, safeMaxX);
    const sy = clamp(cy - 12, safeTopY + 18, safeFloorY - 18);
    rs.drops.push({
      id: rs.nextId++,
      kind: 'star',
      x: sx,
      y: sy,
      vx,
      vy,
      radius: 17,
      age: 0,
      maxAge: 16,
      floorY: safeFloorY,
      minX: bounds.minX,
      maxX: bounds.maxX,
      topY: safeTopY,
      bounces: 0,
      collected: false,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  // ~35% chance to drop a bouncing Mini Heart pickup when injured
  if (hearts < maxHearts && Math.random() < HEART_DROP_CHANCE) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    const hx = clamp(cx + dir * 16, safeMinX, safeMaxX);
    const hy = clamp(cy - 20, safeTopY + 18, safeFloorY - 18);
    rs.drops.push({
      id: rs.nextId++,
      kind: 'heart',
      x: hx,
      y: hy,
      vx: dir * (68 + Math.random() * 44),
      vy: -(415 + Math.random() * 65),
      radius: 17,
      age: 0,
      maxAge: 18,
      floorY: safeFloorY,
      minX: bounds.minX,
      maxX: bounds.maxX,
      topY: safeTopY,
      bounces: 0,
      collected: false,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }
}

export function registerEnemyDefeated(
  rs: RewardState,
  opts: {
    enemyCx: number;
    enemyCy: number;
    dropCount: 2 | 3;
    bounds: DropBounds;
    heroCx: number;
    heroCy: number;
    playerGrounded: boolean;
    hearts: number;
    maxHearts: number;
    onHeal: (amount: number) => void;
    onBonusScore: (pts: number) => void;
    onShieldActivated?: () => void;
    onPowerupChime?: () => void;
  },
): {comboCount: number; comboBonus: number} {
  if (rs.comboTimer > 0 || rs.airChainActive) {
    rs.comboCount += 1;
  } else {
    rs.comboCount = 1;
  }
  rs.comboTimer = COMBO_WINDOW_SEC;
  rs.airChainActive = !opts.playerGrounded;

  spawnEnemyLootDrops(
    rs,
    opts.enemyCx,
    opts.enemyCy,
    opts.dropCount,
    opts.hearts,
    opts.maxHearts,
    opts.bounds,
  );

  let comboBonus = 0;
  if (rs.comboCount >= 2) {
    comboBonus = 100 * rs.comboCount;
    opts.onBonusScore(comboBonus);
    spawnComicPopup(
      rs,
      opts.enemyCx,
      opts.enemyCy - 56,
      `${rs.comboCount}x COMBO!`,
      '#c47a1c',
      {
        subText: `+${comboBonus} +★`,
        life: 1.35,
        scale: Math.min(1.32, 1.04 + rs.comboCount * 0.05),
      },
    );
    // Physically spawn 1 extra bonus star arcing gently inside playable bounds
    // (increments starPowerCounter strictly once when picked up — no silent double-award!).
    const safeMinX = opts.bounds.minX + 20;
    const safeMaxX = Math.max(safeMinX + 4, opts.bounds.maxX - 20);
    const dir = opts.enemyCx >= opts.heroCx ? -1 : 1;
    rs.drops.push({
      id: rs.nextId++,
      kind: 'star',
      x: clamp(opts.enemyCx, safeMinX, safeMaxX),
      y: clamp(
        opts.enemyCy - 24,
        opts.bounds.topY + 18,
        opts.bounds.floorY - 18,
      ),
      vx: dir * (48 + Math.random() * 28),
      vy: -435,
      radius: 17,
      age: 0,
      maxAge: 16,
      floorY: opts.bounds.floorY,
      minX: opts.bounds.minX,
      maxX: opts.bounds.maxX,
      topY: opts.bounds.topY,
      bounces: 0,
      collected: false,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  return {comboCount: rs.comboCount, comboBonus};
}

export function awardCleanSweepBonus(
  rs: RewardState,
  x: number,
  y: number,
  onBonusScore: (pts: number) => void,
): boolean {
  if (rs.cleanSweepAwarded) return false;
  rs.cleanSweepAwarded = true;
  onBonusScore(CLEAN_SWEEP_BONUS);
  spawnComicPopup(rs, x, y, 'Clean Sweep! +500', '#2d6e32', {
    subText: 'All foes defeated!',
    life: 2.1,
    scale: 1.2,
    vy: -36,
  });
  return true;
}

export function updateRewards(
  rs: RewardState,
  dt: number,
  playerBox: {x: number; y: number; w: number; h: number},
  callbacks: {
    hearts: number;
    maxHearts: number;
    getFloorY?: (x: number, fallbackFloorY: number) => number;
    onCollectDropStar: (x: number, y: number, dropId: number) => void;
    onCollectDropHeart: (x: number, y: number) => void;
  },
): void {
  // 1. Combo window timer
  if (rs.comboTimer > 0) {
    rs.comboTimer = Math.max(0, rs.comboTimer - dt);
    if (rs.comboTimer <= 0 && !rs.airChainActive) {
      rs.comboCount = 0;
    }
  }

  // 2. Shield flash timer
  if (rs.goldenShieldFlashTimer > 0) {
    rs.goldenShieldFlashTimer = Math.max(0, rs.goldenShieldFlashTimer - dt);
  }

  // 3. Shield sparkle particles
  for (let i = rs.sparkles.length - 1; i >= 0; i--) {
    const sp = rs.sparkles[i];
    sp.life += dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 260 * dt;
    sp.vx *= Math.pow(0.28, dt);
    sp.rot += sp.vRot * dt;
    if (sp.life >= sp.maxLife) rs.sparkles.splice(i, 1);
  }

  // 4. Floating comic popups
  for (let i = rs.popups.length - 1; i >= 0; i--) {
    const pop = rs.popups[i];
    pop.age += dt;
    pop.y += pop.vy * dt;
    pop.vy *= Math.pow(0.28, dt);
    if (pop.age >= pop.life) rs.popups.splice(i, 1);
  }

  // 5. Bouncing loot drops (strictly clamped within playable horizontal & vertical bounds!)
  const pCx = playerBox.x + playerBox.w * 0.5;
  const pCy = playerBox.y + playerBox.h * 0.5;
  const pRadX = playerBox.w * 0.5 + 14;
  const pRadY = playerBox.h * 0.5 + 14;

  for (let i = rs.drops.length - 1; i >= 0; i--) {
    const d = rs.drops[i];
    if (d.collected) {
      rs.drops.splice(i, 1);
      continue;
    }
    d.age += dt;
    if (d.age >= d.maxAge) {
      rs.drops.splice(i, 1);
      continue;
    }

    const r = d.radius;
    d.vy += 1180 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;

    // Horizontal bounce & strict clamp inside playable bounds
    const minX = d.minX + r + 4;
    const maxX = Math.max(minX + 1, d.maxX - r - 4);
    if (d.x < minX) {
      d.x = minX;
      d.vx = Math.abs(d.vx) * 0.55;
    } else if (d.x > maxX) {
      d.x = maxX;
      d.vx = -Math.abs(d.vx) * 0.55;
    }

    // Ceiling clamp
    const minY = d.topY + r + 4;
    if (d.y < minY) {
      d.y = minY;
      d.vy = Math.max(40, Math.abs(d.vy) * 0.4);
    }

    // Floor bounce & settle strictly on dynamic terrain or deck floorY
    const floorY = callbacks.getFloorY
      ? callbacks.getFloorY(d.x, d.floorY)
      : d.floorY;
    const restY = Math.max(minY, floorY - r - 3);
    if (d.y >= restY) {
      d.y = restY;
      if (d.bounces < 3 && Math.abs(d.vy) > 95) {
        d.vy = -Math.abs(d.vy) * 0.48;
        d.vx *= 0.72;
        d.bounces += 1;
      } else {
        d.vy = 0;
        d.vx *= Math.pow(0.06, dt);
      }
    }

    // Collect pickup after brief spawn scatter (0.14s) so hero visibly sees drops burst!
    if (
      d.age >= 0.14 &&
      Math.abs(d.x - pCx) <= pRadX + r &&
      Math.abs(d.y - pCy) <= pRadY + r
    ) {
      d.collected = true;
      if (d.kind === 'star') {
        callbacks.onCollectDropStar(d.x, d.y, d.id);
      } else {
        callbacks.onCollectDropHeart(d.x, d.y);
      }
      rs.drops.splice(i, 1);
    }
  }
}

// ----------------------------------------------------------------------------
// 3. HAND-SKETCHED RENDERING HELPERS
// ----------------------------------------------------------------------------

function drawSketchStarShape(
  ctx: CanvasRenderingContext2D,
  outerR: number,
  innerR: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI * 0.5 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawSketchHeartShape(
  ctx: CanvasRenderingContext2D,
  size: number,
): void {
  ctx.beginPath();
  ctx.moveTo(0, size * 0.85);
  ctx.bezierCurveTo(
    -size * 1.25,
    size * 0.1,
    -size * 1.15,
    -size * 0.95,
    0,
    -size * 0.25,
  );
  ctx.bezierCurveTo(
    size * 1.15,
    -size * 0.95,
    size * 1.25,
    size * 0.1,
    0,
    size * 0.85,
  );
  ctx.closePath();
}

/**
 * Draws the warm glowing golden double-stroke hand-drawn pencil oval +
 * tiny twinkling star ticks orbiting softly around Potato or Carrot.
 */
export function drawGoldenSketchShield(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  time: number,
): void {
  const safeRx = Math.max(8, rx);
  const safeRy = Math.max(8, ry);
  const pulse = 1 + Math.sin(time * 5.2) * 0.045;
  const boil = Math.sin(Math.floor(time * 7) * 2.13) * 1.4;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft warm golden paper halo
  const glowR = Math.max(safeRx, safeRy) * 1.25;
  const grad = ctx.createRadialGradient(0, 0, safeRx * 0.35, 0, 0, glowR);
  grad.addColorStop(0, 'rgba(255, 232, 130, 0.26)');
  grad.addColorStop(0.72, 'rgba(247, 201, 72, 0.18)');
  grad.addColorStop(1, 'rgba(247, 201, 72, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, glowR, Math.max(8, safeRy * 1.28), 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer warm golden hand-drawn pencil oval (stroke #1)
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.ellipse(
    boil * 0.4,
    -boil * 0.3,
    safeRx * pulse,
    safeRy * pulse,
    Math.sin(time * 2.2) * 0.03,
    0,
    Math.PI * 2,
  );
  ctx.stroke();

  // Inner crisp double-stroke sketchbook highlight oval (stroke #2)
  ctx.strokeStyle = '#fff5c2';
  ctx.lineWidth = 2.0;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.ellipse(
    -boil * 0.35,
    boil * 0.35,
    Math.max(4, safeRx * pulse - 4),
    Math.max(4, safeRy * pulse - 4),
    -Math.sin(time * 2.2) * 0.03,
    0,
    Math.PI * 2,
  );
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle dark graphite accent rim so shield reads clearly on bright paper
  ctx.strokeStyle = 'rgba(130, 86, 12, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, safeRx * pulse + 2.2, safeRy * pulse + 2.2, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 4 tiny twinkling star ticks orbiting softly around the oval!
  for (let i = 0; i < 4; i++) {
    const ang = time * 1.85 + (i * Math.PI) / 2;
    const tx = Math.cos(ang) * (safeRx * pulse + 3);
    const ty = Math.sin(ang) * (safeRy * pulse + 2);
    const twinkle = 0.65 + 0.35 * Math.sin(time * 9 + i * 2.1);
    const tick = 6.5 * twinkle;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.strokeStyle = '#ffe994';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-tick, 0);
    ctx.lineTo(tick, 0);
    ctx.moveTo(0, -tick);
    ctx.lineTo(0, tick);
    ctx.stroke();
    ctx.strokeStyle = '#9a6800';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-tick * 0.8, 0);
    ctx.lineTo(tick * 0.8, 0);
    ctx.moveTo(0, -tick * 0.8);
    ctx.lineTo(0, tick * 0.8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawShieldSparkles(
  ctx: CanvasRenderingContext2D,
  rs: RewardState,
  camX = 0,
  camY = 0,
): void {
  if (rs.sparkles.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (const sp of rs.sparkles) {
    const a = clamp(1 - sp.life / sp.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(sp.x - camX, sp.y - camY);
    ctx.rotate(sp.rot);
    ctx.strokeStyle = '#9a6800';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-sp.size, 0);
    ctx.lineTo(sp.size, 0);
    ctx.moveTo(0, -sp.size);
    ctx.lineTo(0, sp.size);
    ctx.stroke();
    ctx.strokeStyle = sp.color;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-sp.size * 0.85, 0);
    ctx.lineTo(sp.size * 0.85, 0);
    ctx.moveTo(0, -sp.size * 0.85);
    ctx.lineTo(0, sp.size * 0.85);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draws chunky hand-sketched sunny yellow bonus stars and coral-red Mini Heart
 * pickups bobbing/bouncing softly on surfaces.
 */
export function drawLootDrops(
  ctx: CanvasRenderingContext2D,
  drops: LootDrop[],
  time: number,
  camX = 0,
  camY = 0,
): void {
  if (drops.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const d of drops) {
    if (d.collected) continue;
    const sx = d.x - camX;
    // Blink softly in final 3 seconds before despawning
    const fading = d.maxAge - d.age < 3.0;
    if (fading && Math.floor(d.age * 10) % 2 === 0) continue;

    const bob = d.bounces >= 2 ? Math.sin(time * 5.2 + d.bobPhase) * 4.5 : 0;
    const sy = d.y - camY + bob;

    // Tiny ground contact shadow on surface directly beneath pickup
    const floorDist = Math.max(0, d.floorY - d.y);
    if (floorDist < 120) {
      const shScale = clamp(1 - floorDist / 130, 0.25, 1);
      ctx.fillStyle = THEME.shadowInk;
      ctx.beginPath();
      ctx.ellipse(
        sx,
        d.floorY - camY + 2,
        Math.max(0, 12 * shScale),
        3.5,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    ctx.save();
    ctx.translate(sx, sy);

    if (d.kind === 'star') {
      // Soft golden shimmer halo
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      grad.addColorStop(0, 'rgba(255, 224, 115, 0.62)');
      grad.addColorStop(1, 'rgba(255, 224, 115, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(Math.sin(time * 3.8 + d.bobPhase) * 0.16);
      drawSketchStarShape(ctx, 16, 7.2);
      ctx.fillStyle = THEME.starGold;
      ctx.fill();
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Tiny cream pencil highlight tick
      ctx.strokeStyle = '#fff9d6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -3);
      ctx.lineTo(0, -10);
      ctx.lineTo(3, -3);
      ctx.stroke();
    } else {
      // Soft coral glow halo
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      grad.addColorStop(0, 'rgba(232, 93, 86, 0.48)');
      grad.addColorStop(1, 'rgba(232, 93, 86, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();

      const beat = 1 + Math.sin(time * 7 + d.bobPhase) * 0.08;
      ctx.scale(beat, beat);
      drawSketchHeartShape(ctx, 14.5);
      ctx.fillStyle = THEME.heartCoral;
      ctx.fill();
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Glossy highlight dot
      ctx.fillStyle = '#fff5ee';
      ctx.beginPath();
      ctx.ellipse(-5.2, -3.6, 3.1, 1.9, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws bold hand-drawn comic sketchbook popups clamped cleanly inside the
 * visible viewport so text never clips off-screen!
 */
export function drawComicPopups(
  ctx: CanvasRenderingContext2D,
  popups: ComicPopup[],
  camX: number,
  camY: number,
  viewportW: number,
  viewportH: number,
): void {
  if (popups.length === 0) return;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  for (const pop of popups) {
    const t = clamp(pop.age / pop.life, 0, 1);
    const popIn = t < 0.14 ? 0.65 + (t / 0.14) * 0.45 : t < 0.24 ? 1.1 - ((t - 0.14) / 0.1) * 0.1 : 1.0;
    const alpha = t > 0.72 ? clamp((1 - t) / 0.28, 0, 1) : 1;

    const mainFontSize = Math.round(24 * pop.scale);
    ctx.font = `700 ${mainFontSize}px ${THEME.fontDisplay}`;
    const mainW = ctx.measureText(pop.text).width;
    const subW = pop.subText ? mainW * 0.85 : 0;
    const halfBoxW = Math.max(mainW, subW) * 0.5 + 24;
    const padX = Math.max(halfBoxW, 88);
    const minX = Math.min(viewportW * 0.5, padX);
    const maxX = Math.max(viewportW * 0.5, viewportW - padX);
    const sx = clamp(pop.x - camX, minX, maxX);
    const sy = clamp(pop.y - camY, 58, Math.max(64, viewportH - 54));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy);
    ctx.scale(popIn, popIn);

    // Paper pill backdrop behind bold comic text for crisp contrast over any sky/brick!
    const pillW = Math.max(108, mainW + 30);
    const pillH = pop.subText ? 48 : 34;
    ctx.fillStyle = 'rgba(255, 250, 240, 0.94)';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, 14);
    ctx.fill();
    ctx.stroke();

    // Main bold comic title
    ctx.font = `700 ${mainFontSize}px ${THEME.fontDisplay}`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fffaf0';
    const textY = pop.subText ? -7 : 1;
    ctx.strokeText(pop.text, 0, textY);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, 0, textY);

    // Optional compact sub-text (e.g., "+200 ★")
    if (pop.subText) {
      ctx.font = `700 14px ${THEME.fontDisplay}`;
      ctx.fillStyle = '#4c443b';
      ctx.fillText(pop.subText, 0, 13);
    }

    ctx.restore();
  }

  ctx.restore();
}
