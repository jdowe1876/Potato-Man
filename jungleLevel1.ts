// World 3, Level 1 — Tanglewood Jungle (Phase 1)
// Modular stage state, physics, collision, checkpoints, and hand-drawn canvas renderer.
// Preserves all existing World 1/2 audio, save/sync code, and progression systems.

import type {HeroKind} from './levelData';
import type {HatId} from './progression';
import {drawHeroHat} from './progression';
import type {SpriteRenderer} from './SpriteRenderer';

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
    checkpoints: state.checkpoints.map((c) => ({...c})),
    stars: state.stars.map((s) => ({...s})),
    elapsedSec: state.completed || state.gameOver ? state.elapsedSec : state.elapsedSec + dt,
  };

  if (next.gameOver || next.completed) {
    return next;
  }

  const moveSpeed = 270;
  const gravity = 980;
  const jumpVelocity = -510;
  const playerW = 34;
  const playerH = 44;

  if (input.left && !input.right) {
    next.vx = -moveSpeed;
    next.facing = -1;
  } else if (input.right && !input.left) {
    next.vx = moveSpeed;
    next.facing = 1;
  } else {
    next.vx *= Math.pow(0.001, dt);
    if (Math.abs(next.vx) < 4) next.vx = 0;
  }

  next.coyoteSec = next.onGround ? 0.10 : Math.max(0, next.coyoteSec - dt);
  next.jumpBufferSec = input.jumpPressed ? 0.12 : Math.max(0, next.jumpBufferSec - dt);
  if (next.jumpBufferSec > 0 && next.coyoteSec > 0) {
    next.vy = jumpVelocity;
    next.onGround = false;
    next.coyoteSec = 0;
    next.jumpBufferSec = 0;
  }

  next.vy = Math.min(next.vy + gravity * dt, 760);

  const prevBottom = next.playerY + playerH;
  next.playerX = Math.max(24, Math.min(JUNGLE_WORLD_WIDTH - 64, next.playerX + next.vx * dt));
  next.playerY += next.vy * dt;
  const nextBottom = next.playerY + playerH;

  next.onGround = false;
  if (next.vy >= 0) {
    for (const p of next.platforms) {
      const overlapsX = next.playerX + playerW > p.x + 4 && next.playerX < p.x + p.w - 4;
      if (overlapsX && prevBottom <= p.y + 14 && nextBottom >= p.y) {
        next.playerY = p.y - playerH;
        next.vy = 0;
        next.onGround = true;
        break;
      }
    }
  }

  // Pit fall recovery: deduct 1 heart down to 0, triggering Game Over when depleted
  if (next.playerY > 620) {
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

export function renderJungleLevel1(
  ctx: CanvasRenderingContext2D,
  state: JungleLevel1State,
  width: number,
  height: number,
  timeSec: number,
  options?: JungleRenderOptions,
): void {
  ctx.save();

  // Warm canopy sky & sunbeam backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#cfe8c2');
  sky.addColorStop(0.55, '#eef5d8');
  sky.addColorStop(1, '#fff6dc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Parallax jungle silhouettes
  const parallax = state.cameraX * 0.25;
  ctx.fillStyle = 'rgba(79, 134, 86, 0.24)';
  for (let i = -1; i < 8; i++) {
    const x = i * 240 - (parallax % 240);
    ctx.beginPath();
    ctx.arc(x + 90, 150, 110, 0, Math.PI * 2);
    ctx.fill();
  }

  // Filtered sunlight shafts
  ctx.fillStyle = 'rgba(255, 245, 190, 0.22)';
  for (let i = 0; i < 5; i++) {
    const sx = ((i * 290 - state.cameraX * 0.15) % (width + 200)) - 100;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 85, 0);
    ctx.lineTo(sx + 185, height);
    ctx.lineTo(sx + 65, height);
    ctx.closePath();
    ctx.fill();
  }

  ctx.translate(-state.cameraX, 0);

  // Small streams in ground gaps
  ctx.fillStyle = 'rgba(92, 186, 212, 0.65)';
  ctx.fillRect(760, JUNGLE_GROUND_Y + 26, 160, 134);
  ctx.fillRect(2820, JUNGLE_GROUND_Y + 26, 220, 134);

  // Background vines with subtle hand-drawn leaf clusters
  ctx.strokeStyle = '#3b6e3c';
  ctx.lineWidth = 4;
  for (let x = 220; x < JUNGLE_WORLD_WIDTH; x += 310) {
    const sway = Math.sin(timeSec * 1.6 + x * 0.01) * 12;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + sway, 110, x + sway * 1.4, 220);
    ctx.stroke();

    ctx.fillStyle = '#5a9952';
    ctx.beginPath();
    ctx.ellipse(x + sway * 0.7, 92, 12, 6, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Platforms
  for (const p of state.platforms) {
    if (p.kind === 'ground') {
      ctx.fillStyle = '#6f4e37';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#4e944f';
      ctx.fillRect(p.x, p.y, p.w, 18);
    } else if (p.kind === 'bridge') {
      ctx.fillStyle = '#a47148';
      ctx.fillRect(p.x, p.y, p.w, p.h);
    } else if (p.kind === 'branch') {
      ctx.fillStyle = '#7c5338';
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 10);
      ctx.fill();
    } else {
      ctx.fillStyle = '#8b5e3c';
      ctx.fillRect(p.x + p.w * 0.4, p.y + 10, p.w * 0.2, p.h);
      ctx.fillStyle = p.color ?? '#e55956';
      ctx.beginPath();
      ctx.ellipse(p.x + p.w * 0.5, p.y + 12, p.w * 0.5, 16, 0, Math.PI, 0);
      ctx.fill();
    }
    ctx.strokeStyle = '#2d2822';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
  }

  // Checkpoints
  for (const cp of state.checkpoints) {
    ctx.strokeStyle = '#2d2822';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y);
    ctx.lineTo(cp.x, cp.y - 58);
    ctx.stroke();

    ctx.fillStyle = cp.activated ? '#f7c948' : '#b7c9b0';
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y - 58);
    ctx.lineTo(cp.x + 30, cp.y - 46);
    ctx.lineTo(cp.x, cp.y - 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Stars
  for (const s of state.stars) {
    if (s.collected) continue;
    ctx.fillStyle = '#f7c948';
    ctx.strokeStyle = '#2d2822';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const radius = i % 2 === 0 ? 14 : 6.5;
      const x = s.x + Math.cos(angle) * radius;
      const y = s.y + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Victory flag
  ctx.strokeStyle = '#2d2822';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(state.flagX, state.flagY);
  ctx.lineTo(state.flagX, state.flagY - 115);
  ctx.stroke();
  ctx.fillStyle = '#48a868';
  ctx.fillRect(state.flagX, state.flagY - 115, 48, 30);
  ctx.strokeRect(state.flagX, state.flagY - 115, 48, 30);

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
  const frameIdx = Math.floor(timeSec * (action === 'run' ? 14 : 8)) % 16;

  const renderer = options?.heroRenderer;
  const assets = options?.assets;
  const selectedHat: HatId = options?.selectedHat ?? 'none';

  if (renderer && assets) {
    ctx.save();
    ctx.translate(footX, footY);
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
