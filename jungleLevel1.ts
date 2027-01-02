// World 3, Level 1 — Tanglewood Jungle (Phase 2 Visual Development)
// Modular stage state, physics, collision, checkpoints, and hand-drawn canvas renderer.
// Preserves all existing World 1/2 audio, save/sync code, and progression systems.

import {drawHeroHat, HERO_TRAITS, type HatId} from './progression';
import {drawPlayerBananas, emptyBananas, type Bananas} from './jungleBananas';
import {getConfig} from './constants';
import {
  drawMonkeyAttack, drawMonkeyWarning, gripOffset, gripY, hangingMonkeys,
  monkeyPose, monkeyScale, type MonkeyAttack,
} from './jungleMonkeys';
import {
  dropWarning, groundPose, jungleGravity, landsOn, lungeWarning, stepBandits,
  type Defeat, type Pursuit,
} from './junglePursuit';
import type {HeroKind} from './levelData';
import {drawShopArtwork, drawTanglewoodTradingPostExterior, TANGLEWOOD_TRADING_POST} from './tanglewoodTradingPost';
import type {SpriteRenderer} from './SpriteRenderer';
import {
  createInitialPlayerVineState, createInitialVineStates,
  renderInteractiveVines, stepInteractiveVines,
  type InteractiveVineRuntime, type PlayerVineState,
} from './jungleVines';

export const WORLD3_STAGE_IDS = {
  level1: 'world3_level1',
  level2: 'world3_level2',
  level3: 'world3_level3',
  level4: 'world3_level4',
} as const;

export type World3StageId = (typeof WORLD3_STAGE_IDS)[keyof typeof WORLD3_STAGE_IDS];

export interface World3ReservedStageMeta {
  id: Exclude<World3StageId, 'world3_level1'>;
  label: string;
  status: 'locked' | 'coming_soon';
}

export const WORLD3_RESERVED_STAGES: readonly World3ReservedStageMeta[] = [
  {id: 'world3_level2', label: 'World 3 - Level 2', status: 'coming_soon'},
  {id: 'world3_level3', label: 'World 3 - Level 3', status: 'locked'},
  {id: 'world3_level4', label: 'World 3 - Level 4', status: 'locked'},
] as const;

export const JUNGLE_STARTING_HEARTS = 5;
export const JUNGLE_WORLD_WIDTH = 4400;
export const JUNGLE_GROUND_Y = 470;

export const JUNGLE_WATER_SOURCES = [
  {id: 'tanglewood_stream_1', kind: 'river' as const, x: 840, maxDistance: 540, baseGain: 0.74},
  {id: 'tanglewood_stream_2', kind: 'river' as const, x: 2930, maxDistance: 600, baseGain: 0.78},
  {id: 'tanglewood_waterfall_1', kind: 'waterfall' as const, x: 1760, maxDistance: 680, baseGain: 0.66},
  {id: 'tanglewood_waterfall_2', kind: 'waterfall' as const, x: 3640, maxDistance: 720, baseGain: 0.7},
] as const;

export interface JungleRectPlatform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'ground' | 'branch' | 'bridge' | 'mushroom';
  color?: string;
}

export interface JungleCheckpoint {
  id: 'cp1' | 'cp2';
  label: string;
  x: number;
  y: number;
  activated: boolean;
}

export interface JungleStar {
  id: string;
  x: number;
  y: number;
  collected: boolean;
}

export interface JungleReservedZone {
  id: string;
  kind: 'quicksand_pit' | 'swinging_vine' | 'jungle_enemy' | 'hidden_treehouse';
  x: number;
  y: number;
  w: number;
  h: number;
  implemented: false;
}

export interface JungleInputState {
  left: boolean;
  right: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  up?: boolean;
  down?: boolean;
  grabPressed?: boolean;
  throwPressed?: boolean;
  throwUp?: boolean;
}

export interface JungleLevel1State {
  stageId: 'world3_level1';
  title: 'Tanglewood Jungle';
  hero: HeroKind;
  playerX: number;
  playerY: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteSec: number;
  jumpBufferSec: number;
  vines: InteractiveVineRuntime[];
  playerVine: PlayerVineState;
  vineAirborne: boolean;
  bananas: Bananas;
  pursuit: Pursuit | null;
  defeats: Defeat[];
  dropNext: boolean;
  monkeyAttack: MonkeyAttack;
  invulnTimer: number;
  monkeyHit: boolean;
  hearts: number;
  maxHearts: number;
  gameOver: boolean;
  elapsedSec: number;
  cameraX: number;
  checkpoints: JungleCheckpoint[];
  activeRespawnX: number;
  activeRespawnY: number;
  stars: JungleStar[];
  flagX: number;
  flagY: number;
  completed: boolean;
  starsEarned: 0 | 1 | 2 | 3;
  enteredFromWorld2Boss: boolean;
  platforms: JungleRectPlatform[];
  reservedZones: JungleReservedZone[];
}

export function computeJungleStarRating(
  starsCollected: number,
  heartsRemaining: number,
  elapsedSec: number,
): 1 | 2 | 3 {
  if (starsCollected >= 3 && heartsRemaining >= 4 && elapsedSec <= 120) return 3;
  if (starsCollected >= 2 || heartsRemaining >= 3) return 2;
  return 1;
}

export function createInitialJungleLevel1State(
  hero: HeroKind = 'potato',
  enteredFromWorld2Boss = false,
): JungleLevel1State {
  const platforms: JungleRectPlatform[] = [
    // Ground-level jungle paths with gaps for streams / reserved quicksand zones
    {id: 'g1', x: 0, y: JUNGLE_GROUND_Y, w: 760, h: 160, kind: 'ground'},
    {id: 'g2', x: 920, y: JUNGLE_GROUND_Y, w: 820, h: 160, kind: 'ground'},
    {id: 'g3', x: 1960, y: JUNGLE_GROUND_Y, w: 860, h: 160, kind: 'ground'},
    {id: 'g4', x: 3040, y: JUNGLE_GROUND_Y, w: 1360, h: 160, kind: 'ground'},

    // Wooden rope bridges
    {id: 'b1', x: 765, y: JUNGLE_GROUND_Y - 6, w: 150, h: 18, kind: 'bridge'},
    {id: 'b2', x: 2825, y: JUNGLE_GROUND_Y - 6, w: 210, h: 18, kind: 'bridge'},

    // Oversized colorful mushroom platforms
    {id: 'm1', x: 540, y: 385, w: 110, h: 26, kind: 'mushroom', color: '#e55956'},
    {id: 'm2', x: 1360, y: 365, w: 120, h: 26, kind: 'mushroom', color: '#f29f38'},
    {id: 'm3', x: 2420, y: 365, w: 124, h: 26, kind: 'mushroom', color: '#d965a6'},
    {id: 'm4', x: 3520, y: 370, w: 116, h: 26, kind: 'mushroom', color: '#e55956'},

    // Elevated canopy branches
    {id: 'c1', x: 710, y: 295, w: 230, h: 24, kind: 'branch'},
    {id: 'c2', x: 1560, y: 270, w: 290, h: 24, kind: 'branch'},
    {id: 'c3', x: 2580, y: 265, w: 270, h: 24, kind: 'branch'},
    {id: 'c4', x: 3680, y: 285, w: 260, h: 24, kind: 'branch'},
  ];

  // Non-lethal reserved markers for Phase 2+ mechanics (not implemented yet)
  const reservedZones: JungleReservedZone[] = [
    {id: 'rz-qs-1', kind: 'quicksand_pit', x: 1140, y: JUNGLE_GROUND_Y, w: 140, h: 28, implemented: false},
    {id: 'rz-vine-1', kind: 'swinging_vine', x: 1810, y: 120, w: 90, h: 210, implemented: false},
    {id: 'rz-enemy-1', kind: 'jungle_enemy', x: 2220, y: JUNGLE_GROUND_Y - 40, w: 48, h: 40, implemented: false},
    {id: 'rz-treehouse-1', kind: 'hidden_treehouse', x: 3720, y: 155, w: 180, h: 130, implemented: false},
  ];

  return {
    stageId: WORLD3_STAGE_IDS.level1,
    title: 'Tanglewood Jungle',
    hero,
    playerX: 120,
    playerY: JUNGLE_GROUND_Y - 44,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    coyoteSec: 0.10,
    jumpBufferSec: 0,
    vines: createInitialVineStates(),
    playerVine: createInitialPlayerVineState(),
    vineAirborne: false,
    bananas: emptyBananas(),
    pursuit: null,
    defeats: [],
    dropNext: false,
    monkeyAttack: {kind: 'waiting', remaining: 0},
    invulnTimer: 0,
    monkeyHit: false,
    hearts: JUNGLE_STARTING_HEARTS,
    maxHearts: JUNGLE_STARTING_HEARTS,
    gameOver: false,
    elapsedSec: 0,
    cameraX: 0,
    checkpoints: [
      {id: 'cp1', label: 'Mossy Hollow', x: 1460, y: JUNGLE_GROUND_Y, activated: false},
      {id: 'cp2', label: 'Canopy Bridge', x: 3160, y: JUNGLE_GROUND_Y, activated: false},
    ],
    activeRespawnX: 120,
    activeRespawnY: JUNGLE_GROUND_Y - 44,
    stars: [
      {id: 's1', x: 825, y: 245, collected: false},
      {id: 's2', x: 1705, y: 220, collected: false},
      {id: 's3', x: 3810, y: 235, collected: false},
    ],
    flagX: 4220,
    flagY: JUNGLE_GROUND_Y,
    completed: false,
    starsEarned: 0,
    enteredFromWorld2Boss,
    platforms,
    reservedZones,
  };
}

export function stepJungleLevel1(
  state: JungleLevel1State,
  input: JungleInputState,
  dtSec: number,
  viewportWidth = 960,
): JungleLevel1State {
  const dt = Math.min(Math.max(dtSec, 0), 0.05);
  const next: JungleLevel1State = {
    ...state,
    bananas: {...state.bananas},
    vines: state.vines.map(vine => ({...vine})),
    playerVine: {...state.playerVine},
    checkpoints: state.checkpoints.map((c) => ({...c})),
    stars: state.stars.map((s) => ({...s})),
    elapsedSec: state.completed || state.gameOver ? state.elapsedSec : state.elapsedSec + dt,
  };

  if (next.gameOver || next.completed) {
    return next;
  }

  next.monkeyHit = false;
  next.invulnTimer = Math.max(0, state.invulnTimer - dt);
  const moveSpeed = 270;
  const gravity = jungleGravity;
  const jumpVelocity = -510;
  const playerW = 34;
  const playerH = 44;

  const vineStep = stepInteractiveVines(next.vines, next.playerVine, {
    playerX: next.playerX, playerY: next.playerY, vx: next.vx, vy: next.vy,
    facing: next.facing, onGround: next.onGround, playerW, playerH,
  }, {
    left: input.left, right: input.right, up: Boolean(input.up),
    down: Boolean(input.down), grabPressed: Boolean(input.grabPressed),
    jumpPressed: input.jumpPressed,
  }, dt);
  const axis = Number(input.right) - Number(input.left);
  if (vineStep.attached || vineStep.jumpedOff) {
    next.playerX = vineStep.playerX;
    next.playerY = vineStep.playerY;
    next.vx = vineStep.vx;
    next.vy = vineStep.vy;
    next.facing = vineStep.facing;
    next.onGround = false;
    next.coyoteSec = 0;
    next.jumpBufferSec = 0;
    next.vineAirborne = vineStep.jumpedOff;
  }
  if (!vineStep.attached) {
    if (!vineStep.jumpedOff) {
      if (next.vineAirborne) {
        // Preserve the tangential launch velocity, with gentle air steering.
        if (axis) {
          next.vx += (axis * moveSpeed - next.vx) * (1 - Math.exp(-1.8 * dt));
          next.facing = axis < 0 ? -1 : 1;
        } else {
          next.vx *= Math.exp(-0.12 * dt);
        }
      } else {
        if (axis) {
          next.vx = axis * moveSpeed;
          next.facing = axis < 0 ? -1 : 1;
        } else {
          next.vx *= Math.pow(0.001, dt);
          if (Math.abs(next.vx) < 4) next.vx = 0;
        }
      }

      next.coyoteSec = next.onGround ? 0.10 : Math.max(0, next.coyoteSec - dt);
      next.jumpBufferSec = input.jumpPressed ? 0.12 : Math.max(0, next.jumpBufferSec - dt);
      if (next.jumpBufferSec > 0 && next.coyoteSec > 0) {
        next.vy = jumpVelocity;
        next.onGround = false;
        next.coyoteSec = 0;
        next.jumpBufferSec = 0;
      }
    }
    next.vy = Math.min(next.vy + gravity * dt, 760);
    const prevBottom = next.playerY + playerH;
    next.playerX = Math.max(24, Math.min(JUNGLE_WORLD_WIDTH - 64, next.playerX + next.vx * dt));
    next.playerY += next.vy * dt;
    const nextBottom = next.playerY + playerH;
    next.onGround = false;
    if (next.vy >= 0) {
      for (const p of next.platforms) {
        if (landsOn(p, next.playerX, playerW, prevBottom, nextBottom)) {
          next.playerY = p.y - playerH;
          next.vy = 0;
          next.onGround = true;
          next.vineAirborne = false;
          break;
        }
      }
    }
  }

  // Pit fall recovery: deduct 1 heart down to 0, triggering Game Over when depleted
  if (next.playerY > 620) {
    next.pursuit = null;
    next.monkeyAttack = {kind: 'waiting', remaining: 2};
    next.playerVine = {...createInitialPlayerVineState(), grabCooldown: 0.2};
    next.vineAirborne = false;
    next.hearts = Math.max(0, next.hearts - 1);
    if (next.hearts <= 0) {
      next.gameOver = true;
      next.vx = 0;
      next.vy = 0;
      next.onGround = false;
      return next;
    }
    next.coyoteSec = 0;
    next.jumpBufferSec = 0;
    next.playerX = next.activeRespawnX;
    next.playerY = next.activeRespawnY;
    next.vx = 0;
    next.vy = 0;
    next.onGround = false;
  } else {
    const hit = stepBandits(state, next, dt, viewportWidth, input);
    if (next.defeats.length > state.defeats.length && next.defeats[next.defeats.length - 1].cause === 'stomp') {
      next.vy = input.jumpHeld ? getConfig('stompBounceBoostForce') as number
        : (getConfig('stompBounceForce') as number) * HERO_TRAITS[next.hero].stompBounceMult;
      next.onGround = false;
      next.coyoteSec = 0;
      next.jumpBufferSec = 0;
    } else if (next.invulnTimer <= 1e-9 && hit) {
      next.monkeyHit = true;
      next.invulnTimer = getConfig('invulnerabilityDuration') as number;
      next.hearts = Math.max(0, next.hearts - 1);
      if (next.hearts === 0) {
        next.gameOver = true;
        return next;
      }
    }
  }

  // Checkpoints
  for (const cp of next.checkpoints) {
    if (!cp.activated && Math.abs(next.playerX + playerW * 0.5 - cp.x) < 42 && Math.abs(next.playerY + playerH - cp.y) < 125) {
      cp.activated = true;
      next.activeRespawnX = cp.x - playerW * 0.5;
      next.activeRespawnY = cp.y - playerH;
    }
  }

  // Stars
  for (const star of next.stars) {
    if (!star.collected) {
      const dx = next.playerX + playerW * 0.5 - star.x;
      const dy = next.playerY + playerH * 0.5 - star.y;
      if (dx * dx + dy * dy < 34 * 34) {
        star.collected = true;
      }
    }
  }

  // Victory flag
  if (!next.completed && next.playerX + playerW >= next.flagX - 10) {
    next.completed = true;
    const collectedCount = next.stars.filter((s) => s.collected).length;
    next.starsEarned = computeJungleStarRating(collectedCount, next.hearts, next.elapsedSec);
  }

  const targetCam = next.playerX - viewportWidth * 0.35;
  next.cameraX = Math.max(0, Math.min(Math.max(0, JUNGLE_WORLD_WIDTH - viewportWidth), targetCam));
  return next;
}

export interface JungleRenderOptions {
  heroRenderer?: SpriteRenderer | null;
  assets?: Record<string, HTMLImageElement | null>;
  selectedHat?: HatId;
}

function pencilJitter(seed: number, timeSec: number, amp = 1.1): number {
  return Math.sin(Math.floor(timeSec * 6) * 2.13 + seed * 4.71) * amp;
}

function drawHandDrawnStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  timeSec: number,
): void {
  const pulse = 1 + Math.sin(timeSec * 4.2 + x * 0.02) * 0.08;
  ctx.save();
  ctx.translate(x, y + Math.sin(timeSec * 2.8 + x * 0.015) * 4);
  ctx.scale(pulse, pulse);

  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, outerR * 1.9);
  glow.addColorStop(0, 'rgba(255, 234, 128, 0.72)');
  glow.addColorStop(1, 'rgba(255, 234, 128, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI * 0.5 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#f7c948';
  ctx.fill();
  ctx.strokeStyle = '#2d2822';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.fillStyle = '#fff8d4';
  ctx.beginPath();
  ctx.arc(-outerR * 0.22, -outerR * 0.24, outerR * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function jungleNoise(n: number): number {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
}

function drawJungleLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, angle: number, fill: string, ink = 'rgba(40, 79, 42, .65)'): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(size * .15, -size * .48, size * .79, -size * .46, size, 0);
  ctx.bezierCurveTo(size * .68, size * .38, size * .2, size * .42, 0, 0);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * .5, -size * .06, size * .89, 0);
  ctx.stroke();
  ctx.restore();
}

function drawJungleParallaxLayers(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  width: number,
  height: number,
  timeSec: number,
): void {
  // Warm sunlit canopy sky & lined-paper undertone
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#9bd2a6');
  sky.addColorStop(0.45, '#d7edd2');
  sky.addColorStop(0.85, '#f6f2d8');
  sky.addColorStop(1, '#efe4c4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Faint sketchbook ruling lines
  ctx.strokeStyle = 'rgba(72, 118, 92, 0.11)';
  ctx.lineWidth = 1;
  for (let y = 64; y < height; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Far parallax layer: distant misty jungle hills & waterfall silhouettes
  const farShift = -(cameraX * 0.14) % 720;
  ctx.save();
  for (let rep = -1; rep <= 2; rep++) {
    const baseX = farShift + rep * 720;
    ctx.fillStyle = 'rgba(84, 144, 108, 0.34)';
    ctx.beginPath();
    ctx.moveTo(baseX, height);
    ctx.quadraticCurveTo(baseX + 160, 210, baseX + 360, 295);
    ctx.quadraticCurveTo(baseX + 560, 185, baseX + 720, 310);
    ctx.lineTo(baseX + 720, height);
    ctx.closePath();
    ctx.fill();

    // Distant waterfall ribbon
    const wfX = baseX + 490;
    const wfGrad = ctx.createLinearGradient(0, 225, 0, JUNGLE_GROUND_Y + 40);
    wfGrad.addColorStop(0, 'rgba(182, 236, 248, 0.72)');
    wfGrad.addColorStop(1, 'rgba(122, 198, 222, 0.35)');
    ctx.fillStyle = wfGrad;
    ctx.fillRect(wfX, 225, 44, JUNGLE_GROUND_Y - 185);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2.2;
    for (let s = 0; s < 4; s++) {
      const sy = 235 + ((timeSec * 150 + s * 48) % 210);
      ctx.beginPath();
      ctx.moveTo(wfX + 8 + s * 9, sy);
      ctx.lineTo(wfX + 8 + s * 9, sy + 24);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Mid parallax layer: oversized tropical trunks, twisted roots & layered foliage
  const midShift = -(cameraX * 0.32) % 520;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let rep = -1; rep <= 3; rep++) {
    const tx = midShift + rep * 520 + 140;
    const bark = ctx.createLinearGradient(tx - 38, 0, tx + 38, 0);
    bark.addColorStop(0, '#514631');
    bark.addColorStop(.36, '#8b7050');
    bark.addColorStop(.68, '#9a7b56');
    bark.addColorStop(1, '#63503b');
    ctx.fillStyle = bark;
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.52)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tx - 32, height);
    ctx.quadraticCurveTo(tx - 20, 260, tx - 16, 40);
    ctx.lineTo(tx + 22, 40);
    ctx.quadraticCurveTo(tx + 26, 260, tx + 38, height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sketchy bark marks and forked branches.
    ctx.strokeStyle = 'rgba(71, 50, 30, .48)';
    ctx.lineWidth = 1.8;
    for (let k = 0; k < 12; k++) {
      const by = 80 + k * 31;
      const bx = tx - 12 + jungleNoise(k + rep * 31) * 31;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 5, by + 13, bx + 1, by + 25);
      ctx.stroke();
    }
    ctx.strokeStyle = '#6d553b';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(tx, 150);
    ctx.quadraticCurveTo(tx - 45, 93, tx - 106, 73);
    ctx.moveTo(tx + 8, 144);
    ctx.quadraticCurveTo(tx + 50, 90, tx + 115, 68);
    ctx.stroke();

    // Twisting root buttresses
    ctx.beginPath();
    ctx.moveTo(tx - 24, JUNGLE_GROUND_Y - 10);
    ctx.quadraticCurveTo(tx - 64, JUNGLE_GROUND_Y + 24, tx - 86, JUNGLE_GROUND_Y + 72);
    ctx.moveTo(tx + 28, JUNGLE_GROUND_Y - 8);
    ctx.quadraticCurveTo(tx + 68, JUNGLE_GROUND_Y + 26, tx + 92, JUNGLE_GROUND_Y + 76);
    ctx.stroke();

    // Soft colored-pencil canopy clusters
    for (const [ox, oy, r, col] of [
      [-65, 68, 72, 'rgba(72, 148, 86, 0.56)'],
      [0, 44, 88, 'rgba(92, 168, 96, 0.56)'],
      [68, 72, 74, 'rgba(64, 134, 82, 0.56)'],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let j = 0; j < 17; j++) {
        const a = (Math.PI * 2 * j) / 17;
        const rr = r * (.85 + jungleNoise(j + rep * 21 + ox) * .2);
        const lx = tx + ox + Math.cos(a) * rr;
        const ly = oy + Math.sin(a) * rr * .70;
        if (j === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.closePath();
      ctx.fill();
    }
    for (let j = 0; j < 24; j++) {
      const a = jungleNoise(j + rep * 91) * Math.PI * 2;
      const rr = 34 + jungleNoise(j * 3 + rep * 17) * 110;
      const lx = tx + Math.cos(a) * rr;
      const ly = 52 + Math.sin(a) * rr * .47;
      drawJungleLeaf(ctx, lx, ly, 22 + jungleNoise(j * 13 + rep) * 17, a,
        ['#5d9756', '#76a761', '#477a48'][j % 3], 'rgba(48, 94, 53, .32)');
    }
  }
  ctx.restore();

  // Warm sunlight beams filtering through canopy
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const beamX = ((i * 310 - cameraX * 0.16) % (width + 260)) - 120;
    const g = ctx.createLinearGradient(beamX, 0, beamX + 160, height);
    g.addColorStop(0, 'rgba(255, 248, 198, 0.34)');
    g.addColorStop(0.7, 'rgba(255, 244, 176, 0.12)');
    g.addColorStop(1, 'rgba(255, 244, 176, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(beamX, 0);
    ctx.lineTo(beamX + 88, 0);
    ctx.lineTo(beamX + 235, height);
    ctx.lineTo(beamX + 95, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
let porchArt: HTMLImageElement | undefined;

function drawShopPorch(ctx: CanvasRenderingContext2D, platform: JungleRectPlatform): boolean {
  if (typeof Image === 'undefined') return false;
  if (!porchArt) {
    porchArt = new Image();
    porchArt.src = './assets/tanglewood_shop_porch.png';
  }
  if (!porchArt.complete || !porchArt.naturalWidth) return false;

  // Source pixels: deck spans x=60..1442 at y=256, stone feet end at y=970.
  // Stretch only the straight posts so the planks, braces and rocks keep their proportions.
  const scale = platform.w / (1442 - 60);
  const left = platform.x - 60 * scale;
  const width = porchArt.naturalWidth * scale;
  const top = platform.y - 256 * scale;
  const upperJoint = top + 640 * scale;
  const lowerJoint = JUNGLE_GROUND_Y - (970 - 750) * scale;
  const footHeight = porchArt.naturalHeight - 750;
  ctx.drawImage(porchArt, 0, 0, porchArt.naturalWidth, 640, left, top, width, upperJoint - top);
  ctx.drawImage(porchArt, 0, 640, porchArt.naturalWidth, 110, left, upperJoint, width, lowerJoint - upperJoint);
  ctx.drawImage(porchArt, 0, 750, porchArt.naturalWidth, footHeight, left, lowerJoint, width, footHeight * scale);
  return true;
}

let jungleTreeArt: HTMLImageElement | null = null;

function getJungleTreeArt(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (jungleTreeArt === null) {
    jungleTreeArt = new Image();
    jungleTreeArt.src = './assets/jungle_vine_tree.png';
  }
  return jungleTreeArt.complete &&
    jungleTreeArt.naturalWidth > 0 ? jungleTreeArt : null;
}

function loadMonkeyArt(frame: string) {
  const art = new Image();
  art.src = `./assets/spider_monkey_${frame}.png`;
  return art;
}

let monkeyArt: Record<'hanging' | 'windup' | 'release' | 'drop' | 'run_1' | 'run_2' | 'defeated', HTMLImageElement> | undefined;

function drawHangingMonkeys(ctx: CanvasRenderingContext2D, state: JungleLevel1State, width: number): void {
  if (typeof Image === 'undefined') return;
  monkeyArt ??= {
    hanging: loadMonkeyArt('hanging'),
    windup: loadMonkeyArt('windup'),
    release: loadMonkeyArt('release'),
    drop: loadMonkeyArt('drop'),
    run_1: loadMonkeyArt('run_1'),
    run_2: loadMonkeyArt('run_2'),
    defeated: loadMonkeyArt('defeated'),
  };
  const {cameraX, elapsedSec, playerX, monkeyAttack} = state;
  for (let i = 0; i < hangingMonkeys.length; i++) {
    if (state.defeats.some(d => d.index === i)) continue;
    const pursuit = state.pursuit?.index === i ? state.pursuit : null;
    const pose = monkeyPose(i, elapsedSec, playerX + 17, monkeyAttack);
    const {x, dx, dy, tilt, facing} = pose;
    const frame = monkeyArt[pose.frame];
    const art = frame.complete && frame.naturalWidth ? frame : monkeyArt.hanging;
    if (!art.complete || !art.naturalWidth) continue;
    if (x < cameraX - 160 || x > cameraX + width + 160) continue;
    ctx.save();
    ctx.translate(x, 0);
    ctx.lineCap = 'round';
    for (const grip of [-gripOffset, gripOffset]) {
      const climbing = pursuit?.phase === 'climb';
      const handX = climbing ? pursuit.x - x + grip : dx + grip * Math.cos(tilt);
      const handY = climbing ? pursuit.feet - (1208 - gripY) * monkeyScale : dy + grip * Math.sin(tilt);
      ctx.beginPath();
      ctx.moveTo(grip, 0);
      ctx.lineTo(handX, handY);
      ctx.strokeStyle = '#354b27';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = '#779438';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      for (const t of [0.28, 0.63]) {
        drawJungleLeaf(ctx, grip + (handX - grip) * t, handY * t, 13, grip < 0 ? 2.6 : 0.55, '#73a35a');
      }
    }
    if (pursuit && pursuit.phase !== 'warning') {
      ctx.restore();
      continue;
    }
    if (pursuit) drawMonkeyWarning(ctx, dx, dy - 31, dropWarning - pursuit.age);
    ctx.translate(pose.pivotX - x, pose.pivotY);
    ctx.rotate(pose.rotation);
    ctx.scale(facing * monkeyScale, monkeyScale);
    ctx.drawImage(art, art === frame ? -pose.gripX : -967, -gripY);
    ctx.restore();
  }
}

function drawGroundBandits(ctx: CanvasRenderingContext2D, state: JungleLevel1State): void {
  if (!monkeyArt) return;
  const p = state.pursuit;
  if (p && p.phase !== 'warning') {
    const {frame, cx, foot, head} = groundPose(p);
    const art = monkeyArt[frame];
    if (art.complete && art.naturalWidth) {
      ctx.save();
      ctx.translate(p.x, p.feet);
      ctx.scale(p.facing * monkeyScale, monkeyScale);
      ctx.drawImage(art, -cx, -foot);
      ctx.restore();
    }
    if (p.phase === 'prepare') drawMonkeyWarning(ctx, head.x, head.y - 52, lungeWarning - p.age);
  }
  const art = monkeyArt.defeated;
  if (!art.complete || !art.naturalWidth) return;
  for (const defeat of state.defeats) {
    const age = state.elapsedSec - defeat.time;
    if (age > 1.5) continue;
    const fall = Math.max(0, age - 0.32);
    ctx.save();
    ctx.translate(defeat.x, defeat.y + jungleGravity * fall * fall / 2);
    ctx.scale(defeat.facing * monkeyScale, monkeyScale);
    ctx.drawImage(art, -570, -310);
    ctx.restore();
  }
}

function drawBackgroundWildlife(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  width: number,
  timeSec: number,
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tropical birds gliding across the canopy
  for (let i = 0; i < 4; i++) {
    const bx = (((i * 420 + timeSec * 68 - cameraX * 0.35) % (width + 180)) + (width + 180)) % (width + 180) - 90;
    const by = 82 + (i % 2) * 42 + Math.sin(timeSec * 3.4 + i) * 10;
    const flap = Math.sin(timeSec * 12 + i * 2) * 8;
    ctx.strokeStyle = '#2d2822';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 5, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 5, by - 6, bx + 13, by + flap);
    ctx.stroke();
  }

  // Butterflies fluttering near mid-canopy
  const colors = ['#f7b2c9', '#f7c948', '#8ad6e8', '#f29f38'];
  for (let i = 0; i < 6; i++) {
    const fx = (((i * 290 + 140 - cameraX * 0.55) % (width + 120)) + (width + 120)) % (width + 120) - 60;
    const fy = 210 + (i % 3) * 62 + Math.sin(timeSec * 4.5 + i * 1.9) * 14;
    const wing = 0.45 + Math.abs(Math.sin(timeSec * 14 + i)) * 0.65;
    ctx.fillStyle = colors[i % colors.length];
    ctx.strokeStyle = '#2d2822';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(fx - 5 * wing, fy, 6 * wing, 4.2, -0.3, 0, Math.PI * 2);
    ctx.ellipse(fx + 5 * wing, fy, 6 * wing, 4.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHiddenTreehouseProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number,
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Supporting bough
  ctx.fillStyle = '#734d32';
  ctx.strokeStyle = '#2d2822';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - 16, y + 72, 198, 22, 10);
  ctx.fill();
  ctx.stroke();

  // Cozy treehouse cabin
  ctx.fillStyle = '#c8945c';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 18, 124, 58, 8);
  ctx.fill();
  ctx.stroke();

  // Leafy pitched roof
  ctx.fillStyle = '#4c944c';
  ctx.beginPath();
  ctx.moveTo(x - 2, y + 24);
  ctx.lineTo(x + 74, y - 24);
  ctx.lineTo(x + 150, y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm glowing round window & tiny lantern
  ctx.fillStyle = '#ffe588';
  ctx.beginPath();
  ctx.arc(x + 54, y + 48, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const sway = Math.sin(timeSec * 3.1) * 4;
  ctx.strokeStyle = '#2d2822';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 122, y + 24);
  ctx.lineTo(x + 122 + sway, y + 46);
  ctx.stroke();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(x + 122 + sway, y + 51, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function renderJungleLevel1(
  ctx: CanvasRenderingContext2D,
  state: JungleLevel1State,
  width: number,
  height: number,
  timeSec: number,
  options?: JungleRenderOptions,
): void {
  ctx.save();

  drawJungleParallaxLayers(ctx, state.cameraX, width, height, timeSec);
  drawBackgroundWildlife(ctx, state.cameraX, width, timeSec);

  ctx.translate(-state.cameraX, 0);
  const treeArt = getJungleTreeArt();
  if (treeArt) {
    for (const vine of state.vines) {
      if (vine.id === 'vine_gap_2') continue;
      const mirrored = vine.id === 'vine_canopy_high' ||
        vine.id === 'vine_treehouse_route';
      const u = vine.id === 'vine_gap_1' ? 0.45 : 0.65;
      const h = (JUNGLE_GROUND_Y + 8 - vine.anchorY) / 0.68;
      const w = h * treeArt.naturalWidth / treeArt.naturalHeight;
      const x = vine.anchorX - w * (mirrored ? 1 - u : u);
      const y = vine.anchorY - h * 0.30;
      ctx.save();
      ctx.translate(x + (mirrored ? w : 0), y);
      if (mirrored) ctx.scale(-1, 1);
      ctx.drawImage(treeArt, 0, 0, w, h);
      ctx.restore();
    }
  }  // Flowing waterfall & streams in ground gaps
  for (const [gx, gw] of [
    [760, 160],
    [2820, 220],
  ] as const) {
    const streamGrad = ctx.createLinearGradient(0, JUNGLE_GROUND_Y + 18, 0, height);
    streamGrad.addColorStop(0, '#6bc5dc');
    streamGrad.addColorStop(1, '#3b8da8');
    ctx.fillStyle = streamGrad;
    ctx.fillRect(gx, JUNGLE_GROUND_Y + 18, gw, height - JUNGLE_GROUND_Y);

    ctx.strokeStyle = 'rgba(255, 252, 232, 0.78)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const rx = gx + 20 + ((timeSec * 52 + i * 44) % Math.max(40, gw - 36));
      const ry = JUNGLE_GROUND_Y + 34 + (i % 2) * 24;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 12, ry - 4, rx + 24, ry);
      ctx.stroke();
    }
  }

  // Keep the porch behind the shop, ground cover, interactive vines and player.
  const shopPlatform = state.platforms.find(p => p.id === 'c4');
  const porchDrawn = shopPlatform && drawShopPorch(ctx, shopPlatform);

  // Hollow log & reserved Phase 2+ zone visual signifiers (non-lethal)
  for (const rz of state.reservedZones) {
    if (rz.kind === 'hidden_treehouse') {
      const door = TANGLEWOOD_TRADING_POST.entrance;
      const artworkDrawn = drawShopArtwork(ctx, door.doorCenterX, door.doorBottomY);
      if (!artworkDrawn) drawHiddenTreehouseProp(ctx, rz.x, rz.y, timeSec);
      const near = Math.abs(state.playerX + 17 - door.doorCenterX) <= door.interactRadiusX &&
        Math.abs(state.playerY + 44 - door.doorBottomY) <= door.interactRadiusY;
      drawTanglewoodTradingPostExterior(ctx, rz.x, rz.y, timeSec, near, artworkDrawn);
    }
  }

  // Foreground hanging vines with leaves
  ctx.lineCap = 'round';
  for (let x = 180; x < JUNGLE_WORLD_WIDTH; x += 290) {
    if (x < state.cameraX - 50 || x > state.cameraX + width + 50) continue;
    const sway = Math.sin(timeSec * 1.7 + x * 0.012) * 14;
    const len = 145 + (x % 95);
    ctx.strokeStyle = '#366838';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + sway * 0.6, len * 0.5, x + sway, len);
    ctx.stroke();

    for (let ly = 44; ly < len - 12; ly += 36) {
      const lx = x + sway * (ly / len);
      ctx.fillStyle = ly % 72 === 0 ? '#68b056' : '#4d964b';
      ctx.strokeStyle = '#2d2822';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(lx + 8, ly, 9, 4.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  drawHangingMonkeys(ctx, state, width);

  // Organic hand-drawn platforms
  for (const p of state.platforms) {
    if (porchDrawn && p === shopPlatform) continue;
    if (p.x + p.w < state.cameraX - 100 || p.x > state.cameraX + width + 100) continue;
    const j = pencilJitter(p.x * 0.01, 0, 0.8);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (p.kind === 'ground') {
      // Rounded earthy jungle bank with mossy grass cap & root/pebble texture
      const earth = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
      earth.addColorStop(0, '#92704b');
      earth.addColorStop(.38, '#79583d');
      earth.addColorStop(1, '#4e392c');
      ctx.fillStyle = earth;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + p.h);
      ctx.lineTo(p.x, p.y + 10);
      for (let gx = p.x + 48; gx < p.x + p.w; gx += 72) {
        ctx.quadraticCurveTo(gx - 20, p.y + j, gx, p.y + 6);
      }
      ctx.lineTo(p.x + p.w, p.y + 10);
      ctx.lineTo(p.x + p.w, p.y + p.h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#4e964b';
      ctx.beginPath();
      ctx.roundRect(p.x - 2, p.y - 2, p.w + 4, 22, [10, 10, 6, 6]);
      ctx.fill();
      ctx.strokeStyle = '#2d2822';
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Pencil-textured soil, small stones, and roots.
      ctx.save();
      ctx.beginPath();
      ctx.rect(p.x, p.y + 24, p.w, p.h - 24);
      ctx.clip();
      const first = Math.max(p.x + 12, Math.floor((state.cameraX - 32 - p.x) / 24) * 24 + p.x + 12);
      for (let ex = first; ex < Math.min(p.x + p.w, state.cameraX + width + 32); ex += 24) {
        const ey = p.y + 31 + jungleNoise(ex * 3) * (p.h - 44);
        ctx.strokeStyle = 'rgba(52, 36, 24, .38)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(ex, ey + 7);
        ctx.lineTo(ex + 9, ey - 2);
        ctx.moveTo(ex + 4, ey + 12);
        ctx.lineTo(ex + 16, ey + 4);
        ctx.stroke();
        if (Math.floor(ex / 24) % 3 === 0) {
          ctx.fillStyle = 'rgba(214, 180, 127, .30)';
          ctx.beginPath();
          ctx.ellipse(ex + 9, ey + 20, 6, 3.5, -.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Ferns & tiny flowers along the grass top
      for (let fx = p.x + 36; fx < p.x + p.w - 36; fx += 145) {
        ctx.strokeStyle = '#3b7a3d';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(fx, p.y + 2);
        ctx.quadraticCurveTo(fx - 12, p.y - 16, fx - 20, p.y - 12);
        ctx.moveTo(fx, p.y + 2);
        ctx.quadraticCurveTo(fx + 12, p.y - 18, fx + 22, p.y - 12);
        ctx.stroke();
        for (let l = 0; l < 3; l++) {
          drawJungleLeaf(ctx, fx, p.y - 2, 14 + l * 4, -1.3 - l * .42, ['#65a351', '#457f41', '#83ad59'][l]);
          drawJungleLeaf(ctx, fx, p.y - 2, 14 + l * 4, -.2 - l * .38, ['#65a351', '#457f41', '#83ad59'][l]);
        }
        if (fx % 290 < 145) {
          ctx.fillStyle = '#f7c948';
          ctx.beginPath();
          ctx.arc(fx + 28, p.y - 4, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (p.kind === 'bridge') {
      // Rope suspension lines + individual curved wooden planks
      ctx.strokeStyle = '#8b6338';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 16);
      ctx.quadraticCurveTo(p.x + p.w * 0.5, p.y + 18, p.x + p.w, p.y - 16);
      ctx.stroke();

      for (let px = p.x; px < p.x + p.w - 8; px += 24) {
        ctx.fillStyle = '#b47d4b';
        ctx.strokeStyle = '#2d2822';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(px, p.y, 20, p.h, 5);
        ctx.fill();
        ctx.stroke();
      }
    } else if (p.kind === 'branch') {
      // Curved mossy bough with bark ridges
      ctx.fillStyle = '#785035';
      ctx.strokeStyle = '#2d2822';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#68ab54';
      ctx.beginPath();
      ctx.roundRect(p.x + 6, p.y - 3, p.w - 12, 10, 6);
      ctx.fill();
    } else {
      // Oversized colorful mushroom cap with cream spots & stem
      ctx.fillStyle = '#d9c5a3';
      ctx.strokeStyle = '#2d2822';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(p.x + p.w * 0.36, p.y + 10, p.w * 0.28, p.h + 16, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p.color ?? '#e55956';
      ctx.beginPath();
      ctx.ellipse(p.x + p.w * 0.5, p.y + 14, p.w * 0.54, 19, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff9ea';
      for (const ox of [-0.24, 0, 0.24]) {
        ctx.beginPath();
        ctx.arc(p.x + p.w * (0.5 + ox), p.y + 5, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Decorative sand patch only; collision is still solid ground.
  for (const rz of state.reservedZones) {
    if (rz.kind !== 'quicksand_pit') continue;
    ctx.save();
    ctx.fillStyle = '#c6a16c';
    ctx.strokeStyle = '#9b774b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(rz.x + rz.w / 2, rz.y + 4, rz.w / 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Checkpoints
  for (const cp of state.checkpoints) {
    ctx.strokeStyle = '#2d2822';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y);
    ctx.lineTo(cp.x, cp.y - 62);
    ctx.stroke();

    ctx.fillStyle = cp.activated ? '#f7c948' : '#b7c9b0';
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y - 62);
    ctx.lineTo(cp.x + 34, cp.y - 49);
    ctx.lineTo(cp.x, cp.y - 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Stars
  for (const s of state.stars) {
    if (s.collected) continue;
    drawHandDrawnStar(ctx, s.x, s.y, 16, 7.5, timeSec);
  }

  // Victory flag
  ctx.strokeStyle = '#2d2822';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(state.flagX, state.flagY);
  ctx.lineTo(state.flagX, state.flagY - 122);
  ctx.stroke();
  const wave = Math.sin(timeSec * 6) * 5;
  ctx.fillStyle = '#48a868';
  ctx.beginPath();
  ctx.moveTo(state.flagX + 2, state.flagY - 122);
  ctx.quadraticCurveTo(state.flagX + 34, state.flagY - 128 + wave, state.flagX + 60, state.flagY - 108 + wave);
  ctx.lineTo(state.flagX + 2, state.flagY - 84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  renderInteractiveVines(ctx, state.vines, state.playerVine, timeSec);

  drawGroundBandits(ctx, state);
  drawPlayerBananas(ctx, state);
  drawMonkeyAttack(ctx, state.monkeyAttack, state.elapsedSec, state.playerX + 17);
  if (!state.gameOver && state.invulnTimer > 0 && Math.floor(state.invulnTimer * 10) % 2) {
    ctx.globalAlpha *= 0.5;
  }

  // Hero (Potato or Carrot): animated SpriteRenderer + hat when available, fallback silhouette otherwise
  const isCarrot = state.hero === 'carrot';
  const drawH = isCarrot ? 92 : 86;
  const drawW = isCarrot ? 56 : 64;
  const footX = state.playerX + 17;
  const footY = state.playerY + 44;
  const action = state.gameOver
    ? 'hurt'
    : state.completed
      ? 'plant_flag'
      : !state.onGround
        ? 'jump'
        : Math.abs(state.vx) > 22
          ? 'run'
          : 'idle';
  const holdingVine = state.playerVine.activeVineId !== null;
  const frameIdx = holdingVine ? 4 : Math.floor(timeSec * (action === 'run' ? 14 : 8)) % 16;

  const renderer = options?.heroRenderer;
  const assets = options?.assets;
  const selectedHat: HatId = options?.selectedHat ?? 'none';

  if (renderer && assets) {
    ctx.save();
    ctx.translate(footX, footY);
    if (holdingVine) {
      const vine = state.vines.find(v => v.id === state.playerVine.activeVineId);
      if (vine) ctx.rotate(-vine.angle * .22);
    }
    renderer.draw(
      ctx,
      {currentAction: action, currentFrame: frameIdx, timer: timeSec},
      -drawW * 0.5,
      -drawH + 4,
      drawW,
      drawH,
      assets,
      state.facing === -1,
    );
    drawHeroHat(
      ctx,
      selectedHat,
      0,
      -drawH + 4,
      drawW,
      drawH,
      state.facing === -1 ? -1 : 1,
      state.gameOver,
      timeSec,
      state.hero,
    );
    ctx.restore();
  } else {
    ctx.fillStyle = isCarrot ? '#f27d24' : '#d9a463';
    ctx.strokeStyle = '#2d2822';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(state.playerX + 17, state.playerY + 22, 17, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
