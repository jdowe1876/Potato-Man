// tslint:disable
/* eslint-disable */
import {THEME} from './constants';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {
  playConcreteCrunch,
  playLandingThud,
  playManholeClang,
} from './utils/naturalSfx';

/** Metallic manhole clang when entering or exiting the Secret Sewer cover. */
export function triggerManholeEntryClang(): void {
  playManholeClang();
}

/** Crisp concrete landing thud for City Entrance sidewalk when landing from a real fall. */
export function triggerCityConcreteLand(prevVy: number): void {
  if (prevVy > 160) {
    playLandingThud('concrete');
  }
}

/** Soft dry concrete crunch layered softly beneath brawler stomp bop! and hero voice. */
export function triggerBrawlerCrunch(intensity = 1): void {
  playConcreteCrunch(intensity);
}

/** Playable surface bounds keeping defeated brawler loot drops on their own deck. */
export function getBrawlerDropBounds(
  b: BrawlerRuntime,
  topY = 96,
): {minX: number; maxX: number; topY: number; floorY: number} {
  return {
    minX: b.patrolMinX,
    maxX: b.patrolMaxX,
    topY,
    floorY: b.groundY,
  };
}

// ============================================================================
// WORLD 2 — "WORLD 2 — LEVEL 1: CITY ENTRANCE" & ROOFTOPS
// Clean self-contained module keeping App.tsx edits minimal and surgical.
// ============================================================================

export type World2StageId =
  | 'world2_level1'
  | 'world2_level2'
  | 'world2_level3'
  | 'world2_level4';
export type World2Stage = World2StageId | null;
export type BrawlerKind = 'slab' | 'pillar';
export type BrawlerPhase =
  | 'waiting'
  | 'entering'
  | 'walk'
  | 'windup'
  | 'attack'
  | 'recover'
  | 'hurt'
  | 'defeated';

export const W2_ENTRANCE = {
  sidewalkY: 632,
  leftBound: 68,
  rightBoundOpen: 1126,
  spawnX: 205,
  // Arched stone tunnel opening in bg_city_entrance.png (1376x768)
  door: {
    x: 978,
    y: 344,
    w: 194,
    h: 212,
    archR: 96,
    barrierX: 936, // solid boundary while either brawler is still alive
    triggerX: 966, // walking past here when open enters Part B: Rooftop Scramble inside 'world2_level1'
  },
};

export const W2_LEVEL1 = {
  worldWidth: 4680,
  catchFloorY: 660,
  spawnX: 140,
  spawnY: 500,
  goalX: 4380,
  goalY: 560,
  goalPlatformX: 4160,
  goalPlatformW: 480,
};

export interface BrawlerRuntime {
  id: string;
  kind: BrawlerKind;
  x: number; // hitbox left X
  y: number; // hitbox top Y
  hitW: number;
  hitH: number;
  vx: number;
  hp: number;
  maxHp: number;
  facing: 'right' | 'left';
  phase: BrawlerPhase;
  phaseTimer: number;
  stompInvulnTimer: number;
  hitFlashTimer: number;
  enterDelay: number;
  enterTriggerX: number;
  enterTargetX: number;
  patrolMinX: number;
  patrolMaxX: number;
  walkSpeed: number;
  attackRange: number;
  groundY: number;
  hasDealtAttackHit: boolean;
  wobblePhase: number;
  animState: SpriteAnimationState;
}

export interface W2LedgeDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  style: 'brick' | 'concrete' | 'start' | 'goal';
  accent?: string;
  hasChimney?: boolean;
  hasVent?: boolean;
  hasClotheslineTo?: number;
}

export interface W2CloudRuntime {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  moveMinX?: number;
  moveMaxX?: number;
  moveSpeed?: number;
  moveDir: number;
  grinTimer: number;
  squish: number;
  squishVel: number;
  animState: SpriteAnimationState;
}

export interface W2SpringAwningRuntime {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  bounceVelocity: number;
  color: string;
  squish: number;
  squishVel: number;
  sfxCooldown: number;
}

export interface W2StarRuntime {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
  animState: SpriteAnimationState;
}

export interface W2RubbleParticle {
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
  shape: 'chunk' | 'dust' | 'spark' | 'confetti';
}

export interface W2State {
  stage: World2Stage;
  // Separate internal sub-states inside 'world2_level1' so Secret Sewer &
  // Rooftop Scramble never override or masquerade as top-level stage IDs.
  inSewerSecret: boolean;
  inRooftopScramble: boolean;
  time: number;
  // Transition curtain fade (0 = clear, 1 = opaque warm paper)
  fadeAlpha: number;
  fadeMode: 'none' | 'in' | 'out_to_rooftops';
  fadeTimer: number;
  arriveSparkleDone: boolean;
  // City Entrance state ('world2_level1')
  brawlers: BrawlerRuntime[];
  doorState: 'locked' | 'opening' | 'open';
  doorOpenProgress: number; // 0..1
  doorCreakPlayed: boolean;
  // World 2 — Level 1 state
  cameraX: number;
  ledges: W2LedgeDef[];
  clouds: W2CloudRuntime[];
  springs: W2SpringAwningRuntime[];
  stars: W2StarRuntime[];
  level1Brawlers: BrawlerRuntime[];
  goalPhase: 'playing' | 'planting' | 'complete';
  goalTimer: number;
  goalUnfurl: number;
  goalFlagAnim: SpriteAnimationState;
  goalMoundAnim: SpriteAnimationState;
  // Shared local VFX
  particles: W2RubbleParticle[];
  texts: Array<{
    x: number;
    y: number;
    vy: number;
    text: string;
    color: string;
    life: number;
    maxLife: number;
  }>;
  poofs: Array<{
    x: number;
    y: number;
    age: number;
    maxAge: number;
    scale: number;
    animState: SpriteAnimationState;
  }>;
}

// Per-action visual draw boxes strictly preserving read_assets_metadata contentAspectRatio
// (ZERO squishing or stretching when swapping idle/walk/attack/hurt!)
export function getBrawlerDrawSize(
  kind: BrawlerKind,
  action: string,
): {drawW: number; drawH: number} {
  if (kind === 'slab') {
    switch (action) {
      case 'attack': {
        const h = 84;
        return {drawW: Math.round(h * (397 / 255)), drawH: h}; // ~131x84
      }
      case 'hurt': {
        const h = 82;
        return {drawW: Math.round(h * (325 / 243)), drawH: h}; // ~110x82
      }
      case 'walk': {
        const h = 98;
        return {drawW: Math.round(h * (357 / 336)), drawH: h}; // ~104x98
      }
      default: {
        const h = 96;
        return {drawW: Math.round(h * (351 / 325)), drawH: h}; // ~104x96
      }
    }
  }
  // pillar — tall narrow zigzag column (~136px tall, comfortably jumpable under Potato/Carrot 163px apex!)
  const h = 136;
  switch (action) {
    case 'attack':
      return {drawW: Math.round(h * (323 / 431)), drawH: h}; // ~102x136
    case 'hurt':
      return {drawW: Math.round(h * (231 / 431)), drawH: h}; // ~73x136
    case 'walk':
      return {drawW: Math.round(h * (158 / 432)), drawH: h}; // ~50x136
    default:
      return {drawW: Math.round(h * (143 / 431)), drawH: h}; // ~45x136
  }
}

export function createEntranceBrawlers(): BrawlerRuntime[] {
  const sy = W2_ENTRANCE.sidewalkY;
  return [
    {
      id: 'w2_slab_1',
      kind: 'slab',
      x: 845,
      y: sy - 76,
      hitW: 78,
      hitH: 76,
      vx: 0,
      hp: 3,
      maxHp: 3,
      facing: 'left',
      phase: 'entering',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      hitFlashTimer: 0,
      enterDelay: 0,
      enterTriggerX: 0,
      enterTargetX: 705,
      patrolMinX: 110,
      patrolMaxX: 920,
      walkSpeed: 96,
      attackRange: 132,
      groundY: sy,
      hasDealtAttackHit: false,
      wobblePhase: 0,
      animState: {currentAction: 'walk', currentFrame: 0, timer: 0},
    },
    {
      id: 'w2_pillar_1',
      kind: 'pillar',
      x: 912,
      y: sy - 118,
      hitW: 44,
      hitH: 118,
      vx: 0,
      hp: 3,
      maxHp: 3,
      facing: 'left',
      phase: 'entering',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      hitFlashTimer: 0,
      enterDelay: 0,
      enterTriggerX: 0,
      enterTargetX: 825,
      patrolMinX: 130,
      patrolMaxX: 930,
      walkSpeed: 76,
      attackRange: 120,
      groundY: sy,
      hasDealtAttackHit: false,
      wobblePhase: 1.4,
      animState: {currentAction: 'walk', currentFrame: 4, timer: 0},
    },
  ];
}

export function createW2Level1Course(): {
  ledges: W2LedgeDef[];
  clouds: W2CloudRuntime[];
  springs: W2SpringAwningRuntime[];
  stars: W2StarRuntime[];
  brawlers: BrawlerRuntime[];
} {
  const ledges: W2LedgeDef[] = [
    // Opening rooftop apron
    {
      id: 'w2l1_start',
      x: 0,
      y: 585,
      w: 760,
      h: 220,
      style: 'start',
      accent: '#d8b79d',
      hasChimney: true,
    },
    // First brick apartment roof (easy hop over street gap!)
    {
      id: 'w2l1_b1',
      x: 910,
      y: 530,
      w: 440,
      h: 280,
      style: 'brick',
      accent: '#c98873',
      hasVent: true,
    },
    // Mid-low concrete roof patio + patrolling Slab brawler
    {
      id: 'w2l1_b2',
      x: 1520,
      y: 560,
      w: 620,
      h: 250,
      style: 'concrete',
      accent: '#b6bfc4',
      hasClotheslineTo: 2330,
    },
    // High penthouse terrace reached by striped spring awning!
    {
      id: 'w2l1_b3_high',
      x: 2310,
      y: 355,
      w: 460,
      h: 455,
      style: 'brick',
      accent: '#cf977a',
      hasChimney: true,
    },
    // Mid-skyline balcony
    {
      id: 'w2l1_b4',
      x: 3000,
      y: 525,
      w: 580,
      h: 285,
      style: 'concrete',
      accent: '#b8c3c9',
      hasVent: true,
    },
    // Upper awning lookout ledge
    {
      id: 'w2l1_b5',
      x: 3730,
      y: 455,
      w: 300,
      h: 355,
      style: 'brick',
      accent: '#c48d7a',
    },
    // Goal plaza rooftop
    {
      id: 'w2l1_goal',
      x: W2_LEVEL1.goalPlatformX,
      y: W2_LEVEL1.goalY,
      w: W2_LEVEL1.goalPlatformW,
      h: 250,
      style: 'goal',
      accent: '#d6ccb8',
      hasChimney: true,
    },
  ];

  const clouds: W2CloudRuntime[] = [
    {
      id: 'w2c1',
      x: 690,
      y: 430,
      w: 190,
      h: 40,
      moveDir: 1,
      grinTimer: 0,
      squish: 0,
      squishVel: 0,
      animState: {currentAction: 'idle', currentFrame: 0, timer: 0},
    },
    {
      id: 'w2c2',
      x: 1320,
      y: 420,
      w: 190,
      h: 40,
      moveDir: 1,
      grinTimer: 0,
      squish: 0,
      squishVel: 0,
      animState: {currentAction: 'idle', currentFrame: 4, timer: 0},
    },
    {
      id: 'w2c3',
      x: 2785,
      y: 415,
      w: 195,
      h: 40,
      moveMinX: 2740,
      moveMaxX: 2925,
      moveSpeed: 74,
      moveDir: 1,
      grinTimer: 0,
      squish: 0,
      squishVel: 0,
      animState: {currentAction: 'idle', currentFrame: 8, timer: 0},
    },
  ];

  const springs: W2SpringAwningRuntime[] = [
    // Bouncy red-and-cream striped shop awning lifting hero from b2 (560) cleanly onto b3_high (355)!
    {
      id: 'w2s1',
      x: 2015,
      y: 528,
      w: 120,
      h: 28,
      bounceVelocity: -890,
      color: '#e0675e',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
    // Second bouncy blue-and-cream awning between b4 (525) and b5 (455) + high Star 3!
    {
      id: 'w2s2',
      x: 3480,
      y: 493,
      w: 118,
      h: 28,
      bounceVelocity: -860,
      color: '#6ca0c9',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
  ];

  const stars: W2StarRuntime[] = [
    // Star 1: above the first rooftop brick jump (clearly visible from opening street!)
    {
      id: 0,
      x: 1130,
      y: 405,
      collected: false,
      bobOffset: 0,
      animState: {currentAction: 'other', currentFrame: 0, timer: 0},
    },
    // Star 2: above the high penthouse reached via the striped bouncy awning!
    {
      id: 1,
      x: 2540,
      y: 255,
      collected: false,
      bobOffset: 1.5,
      animState: {currentAction: 'other', currentFrame: 5, timer: 0},
    },
    // Star 3: soaring arc above the second bouncy awning leading to the final goal flag!
    {
      id: 2,
      x: 3860,
      y: 318,
      collected: false,
      bobOffset: 3.0,
      animState: {currentAction: 'other', currentFrame: 10, timer: 0},
    },
  ];

  const brawlers: BrawlerRuntime[] = [
    {
      id: 'w2l1_slab',
      kind: 'slab',
      x: 1790,
      y: 560 - 76,
      hitW: 78,
      hitH: 76,
      vx: 0,
      hp: 3,
      maxHp: 3,
      facing: 'left',
      phase: 'walk',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      hitFlashTimer: 0,
      enterDelay: 0,
      enterTriggerX: 0,
      enterTargetX: 1790,
      patrolMinX: 1540,
      patrolMaxX: 1990,
      walkSpeed: 84,
      attackRange: 128,
      groundY: 560,
      hasDealtAttackHit: false,
      wobblePhase: 0,
      animState: {currentAction: 'walk', currentFrame: 0, timer: 0},
    },
    {
      id: 'w2l1_pillar',
      kind: 'pillar',
      x: 3260,
      y: 525 - 118,
      hitW: 44,
      hitH: 118,
      vx: 0,
      hp: 3,
      maxHp: 3,
      facing: 'left',
      phase: 'walk',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      hitFlashTimer: 0,
      enterDelay: 0,
      enterTriggerX: 0,
      enterTargetX: 3260,
      patrolMinX: 3035,
      patrolMaxX: 3440,
      walkSpeed: 68,
      attackRange: 116,
      groundY: 525,
      hasDealtAttackHit: false,
      wobblePhase: 1.2,
      animState: {currentAction: 'walk', currentFrame: 4, timer: 0},
    },
  ];

  return {ledges, clouds, springs, stars, brawlers};
}

export function createInitialWorld2State(stage: World2Stage = null): W2State {
  const course = createW2Level1Course();
  return {
    stage,
    inSewerSecret: false,
    inRooftopScramble: false,
    time: 0,
    fadeAlpha: stage === null ? 0 : 0.72,
    fadeMode: stage === null ? 'none' : 'in',
    fadeTimer: 0,
    arriveSparkleDone: false,
    brawlers: createEntranceBrawlers(),
    doorState: 'locked',
    doorOpenProgress: 0,
    doorCreakPlayed: false,
    cameraX: 0,
    ledges: course.ledges,
    clouds: course.clouds,
    springs: course.springs,
    stars: course.stars,
    level1Brawlers: course.brawlers,
    goalPhase: 'playing',
    goalTimer: 0,
    goalUnfurl: 0,
    goalFlagAnim: {currentAction: 'other', currentFrame: 0, timer: 0},
    goalMoundAnim: {currentAction: 'other', currentFrame: 0, timer: 0},
    particles: [],
    texts: [],
    poofs: [],
  };
}

export function spawnW2RubbleBurst(
  w2: W2State,
  x: number,
  y: number,
  count: number,
  big = false,
) {
  const colors = ['#a8a6a1', '#87857f', '#c9c5bd', '#5e5b56', '#7b6b5d'];
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
    const spd = (big ? 130 : 80) + Math.random() * (big ? 230 : 140);
    w2.particles.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y + (Math.random() - 0.5) * 18,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - (big ? 95 : 55),
      size: (big ? 6 : 4) + Math.random() * (big ? 8 : 5),
      color: colors[i % colors.length],
      life: 0,
      maxLife: (big ? 0.85 : 0.48) + Math.random() * 0.25,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 10,
      shape: i % 3 === 0 ? 'dust' : 'chunk',
    });
  }
}

export function spawnW2Sparkles(
  w2: W2State,
  x: number,
  y: number,
  colors: string[],
  count = 14,
) {
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const spd = 75 + Math.random() * 140;
    w2.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 60,
      size: 5 + Math.random() * 5,
      color: colors[i % colors.length],
      life: 0,
      maxLife: 0.58 + Math.random() * 0.26,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 7,
      shape: i % 2 === 0 ? 'spark' : 'confetti',
    });
  }
}

export function tickW2Vfx(
  w2: W2State,
  poofRenderer: SpriteRenderer,
  dt: number,
) {
  for (let i = w2.particles.length - 1; i >= 0; i--) {
    const pt = w2.particles[i];
    pt.life += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += (pt.shape === 'dust' ? 80 : 420) * dt;
    pt.rot += pt.vRot * dt;
    if (pt.life >= pt.maxLife) w2.particles.splice(i, 1);
  }
  for (let i = w2.texts.length - 1; i >= 0; i--) {
    const tx = w2.texts[i];
    tx.life += dt;
    tx.y += tx.vy * dt;
    tx.vy *= 0.94;
    if (tx.life >= tx.maxLife) w2.texts.splice(i, 1);
  }
  for (let i = w2.poofs.length - 1; i >= 0; i--) {
    const pf = w2.poofs[i];
    pf.age += dt;
    pf.animState = poofRenderer.getNextState(pf.animState, dt);
    if (pf.age >= pf.maxAge) w2.poofs.splice(i, 1);
  }
}

// Small deterministic pencil wobble
function wboil(time: number, seed: number, amp = 1.1): number {
  return Math.sin(Math.floor(time * 6) * 2.13 + seed * 4.71) * amp;
}

// ============================================================================
// RENDERING: "WORLD 2-1: CITY ENTRANCE"
// ============================================================================

export function drawCityEntranceBackdrop(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null | undefined,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  // Warm lined-notebook paper fallback base
  ctx.fillStyle = '#f6eedc';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Aspect-safe cover rendering of bg_city_entrance.png (1376x768) — zero sidebars or stretching
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    const imgAspect = bgImg.naturalWidth / bgImg.naturalHeight;
    const viewAspect = canvasWidth / canvasHeight;
    let dw = canvasWidth;
    let dh = canvasHeight;
    let dx = 0;
    let dy = 0;
    if (viewAspect > imgAspect) {
      dh = canvasWidth / imgAspect;
      dy = (canvasHeight - dh) * 0.5;
    } else {
      dw = canvasHeight * imgAspect;
      dx = (canvasWidth - dw) * 0.5;
    }
    ctx.drawImage(bgImg, dx, dy, dw, dh);
  } else {
    // Styled fallback sketchbook horizon & hillside
    ctx.strokeStyle = 'rgba(130, 172, 204, 0.25)';
    ctx.lineWidth = 1.2;
    for (let y = 78; y < canvasHeight; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#c4bfae';
    ctx.beginPath();
    ctx.arc(1080, 560, 290, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#3d3935';
    ctx.beginPath();
    ctx.arc(1075, 480, 100, Math.PI, 0);
    ctx.lineTo(1175, 565);
    ctx.lineTo(975, 565);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle warm notebook horizontal guidelines reinforcing cohesive sketchbook framing
  ctx.strokeStyle = 'rgba(128, 168, 200, 0.12)';
  ctx.lineWidth = 1;
  for (let y = 84; y < canvasHeight; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvasWidth, y);
    ctx.stroke();
  }

  // Soft reinforced sidewalk plane line & sketched pebbles/seams at W2_ENTRANCE.sidewalkY
  // so hero and brawlers read as firmly grounded on the cracked grey concrete!
  const sy = W2_ENTRANCE.sidewalkY;
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.34)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(220, sy + 2);
  ctx.lineTo(canvasWidth - 40, sy + 2);
  ctx.stroke();

  // Gentle crack & tiny pebble accents along the foreground sidewalk curb
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.25)';
  ctx.lineWidth = 1.6;
  for (const cx of [385, 560, 745, 895]) {
    ctx.beginPath();
    ctx.moveTo(cx, sy + 4);
    ctx.lineTo(cx - 8, sy + 14);
    ctx.lineTo(cx + 4, sy + 22);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(108, 104, 96, 0.42)';
  for (const [px, py, pr] of [
    [320, sy + 9, 2.5],
    [475, sy + 12, 3.0],
    [665, sy + 8, 2.2],
    [840, sy + 14, 2.8],
    [940, sy + 6, 3.1],
  ]) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle ambient warm dust motes drifting across the entrance
  ctx.fillStyle = 'rgba(255, 245, 210, 0.45)';
  for (let i = 0; i < 6; i++) {
    const mx = (120 + i * 210 + Math.sin(time * 0.6 + i * 1.7) * 28) % canvasWidth;
    const my = 180 + (i % 3) * 110 + Math.cos(time * 0.9 + i * 2.1) * 16;
    ctx.beginPath();
    ctx.arc(mx, my, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawTunnelDoor(
  ctx: CanvasRenderingContext2D,
  openProgress: number,
  locked: boolean,
  time: number,
) {
  const d = W2_ENTRANCE.door;
  const cx = d.x + d.w * 0.5;
  const ease =
    openProgress < 0.5
      ? 2 * openProgress * openProgress
      : 1 - Math.pow(-2 * openProgress + 2, 2) / 2;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft gravel ramp / threshold stone linking tunnel mouth neatly to sidewalk level
  ctx.fillStyle = 'rgba(138, 132, 120, 0.35)';
  ctx.beginPath();
  ctx.moveTo(d.x - 16, d.y + d.h + 4);
  ctx.lineTo(d.x + d.w + 16, d.y + d.h + 4);
  ctx.lineTo(d.x + d.w + 26, W2_ENTRANCE.sidewalkY);
  ctx.lineTo(d.x - 58, W2_ENTRANCE.sidewalkY);
  ctx.closePath();
  ctx.fill();

  // Clip arched tunnel interior opening
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(d.x, d.y, d.w, d.h, [d.archR, d.archR, 2, 2]);
  ctx.clip();

  // Dark cave rock interior behind door
  ctx.fillStyle = '#25201c';
  ctx.fillRect(d.x, d.y, d.w, d.h);

  // Warm golden lantern glow revealed once unlocked & swinging open!
  if (ease > 0.04) {
    const glowGrad = ctx.createRadialGradient(
      cx,
      d.y + d.h * 0.48,
      10,
      cx,
      d.y + d.h * 0.52,
      Math.max(20, 142 * (0.45 + ease * 0.55)),
    );
    glowGrad.addColorStop(0, `rgba(255, 228, 128, ${0.95 * ease})`);
    glowGrad.addColorStop(0.5, `rgba(242, 178, 72, ${0.58 * ease})`);
    glowGrad.addColorStop(1, 'rgba(65, 42, 18, 0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(d.x, d.y, d.w, d.h);

    // Cute tiny hanging lantern swinging softly inside the golden tunnel!
    const swing = Math.sin(time * 2.5) * 0.09;
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.translate(cx, d.y + 18);
    ctx.rotate(swing);
    ctx.strokeStyle = '#3d2c1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.fillStyle = '#fff5b8';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-14, 26, 28, 34, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5a623';
    ctx.beginPath();
    ctx.arc(0, 44, 6 + Math.sin(time * 9) * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Faint cobblestone curving tunnel path beckoning inside
  if (ease > 0.2) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.65, ease);
    ctx.fillStyle = '#756652';
    ctx.beginPath();
    ctx.moveTo(cx - 28, d.y + d.h);
    ctx.quadraticCurveTo(cx - 10, d.y + d.h * 0.68, cx - 8, d.y + d.h * 0.52);
    ctx.lineTo(cx + 12, d.y + d.h * 0.52);
    ctx.quadraticCurveTo(cx + 16, d.y + d.h * 0.68, cx + 36, d.y + d.h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // end interior clip

  // Warm golden light spilling onto the gravel apron & sidewalk when open!
  if (ease > 0.12) {
    ctx.save();
    ctx.globalAlpha = ease * 0.34;
    const spill = ctx.createRadialGradient(
      cx - 16,
      d.y + d.h - 4,
      14,
      cx - 16,
      W2_ENTRANCE.sidewalkY - 20,
      190,
    );
    spill.addColorStop(0, 'rgba(255, 224, 118, 0.95)');
    spill.addColorStop(1, 'rgba(255, 224, 118, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.ellipse(cx - 14, d.y + d.h + 24, 150, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Heavy arched wooden door leaf swinging open around RIGHT hinge (x = d.x + d.w)
  const angle = ease * (Math.PI * 0.62);
  const cosA = Math.cos(angle);
  const leafW = d.w * cosA;
  const hingeX = d.x + d.w;
  const freeEdgeX = hingeX - leafW;

  if (Math.abs(leafW) > 6) {
    ctx.save();
    ctx.translate(hingeX, d.y);
    ctx.scale(cosA, 1);

    // Arched plank door body
    ctx.beginPath();
    ctx.roundRect(-d.w, 0, d.w, d.h, [d.archR, d.archR, 2, 2]);
    ctx.fillStyle = cosA >= 0 ? '#a97447' : '#8a5d38';
    ctx.fill();
    ctx.save();
    ctx.clip();

    // Vertical hand-sketched wooden planks
    ctx.strokeStyle = 'rgba(45, 32, 20, 0.48)';
    ctx.lineWidth = 2.4;
    for (let px = -d.w + 28; px < -10; px += 32) {
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px + wboil(time, px, 0.4), d.h);
      ctx.stroke();
    }

    // Iron cross bands across door
    ctx.fillStyle = '#5c5852';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-d.w, 86, d.w, 16);
    ctx.strokeRect(-d.w, 86, d.w, 16);
    ctx.fillRect(-d.w, 160, d.w, 16);
    ctx.strokeRect(-d.w, 160, d.w, 16);

    // Cute iron rivets along bands
    ctx.fillStyle = '#9e988e';
    for (const ry of [94, 168]) {
      for (let rx = -d.w + 18; rx <= -18; rx += 38) {
        ctx.beginPath();
        ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Heavy iron ring handle on left side
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-d.w + 32, 134, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Crisp outer door graphite contour
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(-d.w, 0, d.w, d.h, [d.archR, d.archR, 2, 2]);
    ctx.stroke();

    // Padlock doodle while locked!
    if (locked && cosA > 0.65) {
      const lx = -d.w + 32;
      const ly = 138;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(lx, ly - 10, 9, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#706a62';
      ctx.beginPath();
      ctx.roundRect(lx - 13, ly - 10, 26, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2d2822';
      ctx.beginPath();
      ctx.arc(lx, ly - 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(lx - 1.4, ly, 2.8, 6);
    }

    ctx.restore();
  } else {
    // Thin edge-on wooden slab while swinging straight out
    ctx.fillStyle = '#8b5e36';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(freeEdgeX - 4, d.y + 8, 8, d.h - 10);
    ctx.strokeRect(freeEdgeX - 4, d.y + 8, 8, d.h - 10);
  }

  // Stone arch inner rim stroke so door fits tightly inside the background tunnel mouth
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(d.x, d.y, d.w, d.h, [d.archR, d.archR, 2, 2]);
  ctx.stroke();

  // Subtle cue sign above tunnel: Locked vs "Through the mountain →"
  const bob = Math.sin(time * 4.5) * 4;
  if (locked) {
    ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(cx - 72, d.y - 44, 144, 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b4738';
    ctx.font = `700 13px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Defeat Brawlers!', cx, d.y - 30);
  } else if (openProgress > 0.72) {
    ctx.fillStyle = '#fff9e2';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(cx - 104, d.y - 54 + bob, 208, 32, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a5300';
    ctx.font = `700 14px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('To the rooftops! →', cx, d.y - 38 + bob);

    // Subtle golden bobbing arrow pointing right into the glowing tunnel arch!
    ctx.strokeStyle = '#d98a16';
    ctx.lineWidth = 3.8;
    const ax = cx - 42 + Math.sin(time * 6) * 6;
    const ay = d.y + d.h + 26;
    ctx.beginPath();
    ctx.moveTo(ax - 24, ay);
    ctx.lineTo(ax + 12, ay);
    ctx.moveTo(ax + 2, ay - 10);
    ctx.lineTo(ax + 12, ay);
    ctx.lineTo(ax + 2, ay + 10);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// RENDERING: BUILDING MATERIAL BRAWLERS (HP pips, hit-flash, windup arcs)
// ============================================================================

export function drawBrawlerEntity(
  ctx: CanvasRenderingContext2D,
  b: BrawlerRuntime,
  renderer: SpriteRenderer,
  assets: Record<string, HTMLImageElement | null>,
  cameraX: number,
  time: number,
) {
  if (b.phase === 'waiting' || b.phase === 'defeated') return;
  const sx = b.x - cameraX;
  const {drawW, drawH} = getBrawlerDrawSize(b.kind, b.animState.currentAction);
  const footX = sx + b.hitW * 0.5;
  const footY = b.y + b.hitH;
  const flipX = b.facing === 'left';

  // Ground contact shadow
  ctx.save();
  ctx.fillStyle = THEME.shadowInk;
  ctx.beginPath();
  ctx.ellipse(
    footX,
    footY + 2,
    Math.max(0, b.hitW * 0.56),
    7,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();

  // Subtle tremble/lean during telegraphed windup!
  const isWindup = b.phase === 'windup';
  const trembleX = isWindup ? Math.sin(time * 48 + b.wobblePhase) * 3.5 : 0;
  const lean = isWindup
    ? (b.facing === 'left' ? 0.1 : -0.1)
    : b.phase === 'attack'
      ? (b.facing === 'left' ? -0.12 : 0.12)
      : b.phase === 'hurt'
        ? (b.facing === 'left' ? 0.14 : -0.14)
        : 0;

  ctx.save();
  ctx.translate(footX + trembleX, footY);
  if (lean !== 0) ctx.rotate(lean);
  if (b.hitFlashTimer > 0) {
    // Crisp safe hit-flash aura & impact blink (zero source-atop background bleed!)
    const flashAlpha = Math.min(1, b.hitFlashTimer / 0.28);
    const glowR = Math.max(drawW, drawH) * 0.58;
    const fg = ctx.createRadialGradient(0, -drawH * 0.5, 6, 0, -drawH * 0.5, glowR);
    fg.addColorStop(0, `rgba(255, 248, 210, ${0.82 * flashAlpha})`);
    fg.addColorStop(1, 'rgba(255, 248, 210, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, -drawH * 0.5, Math.max(0, glowR), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.58 + Math.abs(Math.sin(b.hitFlashTimer * 52)) * 0.4;
  }
  renderer.draw(
    ctx,
    b.animState,
    -drawW * 0.5,
    -drawH + 6,
    drawW,
    drawH,
    assets,
    flipX,
  );
  if (b.hitFlashTimer > 0) {
    ctx.strokeStyle = '#fff5c2';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.3;
      const r0 = Math.max(b.hitW, b.hitH) * 0.42;
      const r1 = r0 + 14;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, -drawH * 0.5 + Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, -drawH * 0.5 + Math.sin(a) * r1);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Wind-up comic graphite motion arcs + "!" warning pill so player can jump cleanly!
  if (isWindup) {
    const pulse = Math.sin(time * 28);
    ctx.save();
    ctx.strokeStyle = '#c94139';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    const side = b.facing === 'left' ? -1 : 1;
    ctx.beginPath();
    ctx.arc(
      footX + side * (b.hitW * 0.65),
      b.y + b.hitH * 0.4,
      18,
      side < 0 ? Math.PI * 0.65 : -Math.PI * 0.35,
      side < 0 ? Math.PI * 1.35 : Math.PI * 0.35,
    );
    ctx.stroke();

    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(footX, b.y - 42 - Math.abs(pulse) * 4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c94139';
    ctx.font = `700 16px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', footX, b.y - 41 - Math.abs(pulse) * 4);
    ctx.restore();
  }

  // 3 tiny hand-drawn pebble/heart HP pips directly above each living brawler!
  const pipGap = 17;
  const pipY = b.y - 18;
  const startX = footX - ((b.maxHp - 1) * pipGap) / 2;
  ctx.save();
  for (let i = 0; i < b.maxHp; i++) {
    const px = startX + i * pipGap;
    const alive = i < b.hp;
    ctx.fillStyle = alive ? '#e85d56' : '#ddd5c8';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    if (alive) {
      // Cute hand-drawn pebble/heart hybrid pip
      ctx.arc(px, pipY, 5.8, 0, Math.PI * 2);
    } else {
      ctx.arc(px, pipY, 4.6, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    if (alive) {
      ctx.fillStyle = '#fff5ee';
      ctx.beginPath();
      ctx.arc(px - 1.8, pipY - 1.8, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ============================================================================
// RENDERING: "WORLD 2 — LEVEL 1" CITY ROOFTOPS STAGE
// ============================================================================

export function drawWorld2Level1Backdrop(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm cream/ivory paper sky
  const sky = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  sky.addColorStop(0, '#d5e6f0');
  sky.addColorStop(0.55, '#eef1e6');
  sky.addColorStop(1, '#faf1dc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Faint pale-blue horizontal notebook guidelines
  ctx.strokeStyle = 'rgba(130, 172, 204, 0.19)';
  ctx.lineWidth = 1;
  for (let y = 78; y < canvasHeight; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvasWidth, y);
    ctx.stroke();
  }

  // Soft sketched clouds drifting gently
  for (let i = 0; i < 6; i++) {
    const cx =
      (((i * 310 + 120 - cameraX * 0.14 + time * 8) % (canvasWidth + 280)) +
        (canvasWidth + 280)) %
        (canvasWidth + 280) -
      140;
    const cy = 96 + (i % 3) * 58;
    const r = 24 + (i % 2) * 8;
    ctx.fillStyle = 'rgba(255, 252, 244, 0.85)';
    ctx.strokeStyle = 'rgba(65, 62, 58, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - r * 0.8, cy + 4, r * 0.65, Math.PI * 0.85, Math.PI * 2.05);
    ctx.arc(cx, cy - 4, r * 0.9, Math.PI * 0.95, Math.PI * 2.05);
    ctx.arc(cx + r * 0.85, cy + 4, r * 0.7, Math.PI * 1.05, Math.PI * 2.15);
    ctx.quadraticCurveTo(cx, cy + r * 0.65, cx - r * 1.35, cy + r * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Distant sketched skyline towers & water towers (parallax 0.28)
  const parX = -(cameraX * 0.28) % 920;
  const towers = [
    {x: 0, w: 140, h: 250, col: '#ced9e0', tower: true},
    {x: 130, w: 120, h: 330, col: '#c1cdd6', antenna: true},
    {x: 245, w: 165, h: 220, col: '#ded5c4'},
    {x: 400, w: 135, h: 365, col: '#c7d2d9', step: true},
    {x: 530, w: 140, h: 270, col: '#dcd4c5', tower: true},
    {x: 660, w: 155, h: 310, col: '#c4d0d9'},
    {x: 800, w: 125, h: 240, col: '#dfd5c6', antenna: true},
  ];
  for (let rep = -1; rep <= 2; rep++) {
    const base = parX + rep * 920;
    for (let ti = 0; ti < towers.length; ti++) {
      const t = towers[ti];
      const tx = base + t.x;
      if (tx + t.w < -60 || tx > canvasWidth + 60) continue;
      const ty = canvasHeight - 90 - t.h;
      ctx.fillStyle = t.col;
      ctx.strokeStyle = 'rgba(58, 58, 62, 0.36)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(tx, ty, t.w, t.h + 90);
      ctx.fill();
      ctx.stroke();

      if (t.tower) {
        const wtx = tx + t.w * 0.5;
        ctx.strokeStyle = 'rgba(58, 58, 62, 0.42)';
        ctx.beginPath();
        ctx.moveTo(wtx - 16, ty);
        ctx.lineTo(wtx - 10, ty - 28);
        ctx.moveTo(wtx + 16, ty);
        ctx.lineTo(wtx + 10, ty - 28);
        ctx.stroke();
        ctx.fillStyle = '#c9b399';
        ctx.fillRect(wtx - 18, ty - 54, 36, 26);
        ctx.strokeRect(wtx - 18, ty - 54, 36, 26);
        ctx.beginPath();
        ctx.moveTo(wtx - 22, ty - 54);
        ctx.lineTo(wtx, ty - 68);
        ctx.lineTo(wtx + 22, ty - 54);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (t.antenna) {
        ctx.strokeStyle = 'rgba(58, 58, 62, 0.48)';
        ctx.beginPath();
        ctx.moveTo(tx + t.w * 0.5, ty);
        ctx.lineTo(tx + t.w * 0.5, ty - 48);
        ctx.stroke();
      }

      // Soft twinkling window doodles
      const cols = 3;
      const rows = Math.floor(t.h / 46);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lit = (ti * 7 + r * 5 + c * 3) % 4 !== 0;
          const tw = lit ? 0.68 + 0.18 * Math.sin(time * 1.5 + ti + r + c) : 0.25;
          ctx.fillStyle = lit
            ? `rgba(255, 232, 148, ${tw})`
            : 'rgba(130, 148, 164, 0.22)';
          ctx.fillRect(tx + 18 + c * 32, ty + 18 + r * 38, 16, 20);
        }
      }
    }
  }

  // Gentle lower street haze so rooftop gaps feel clear & safe
  const street = ctx.createLinearGradient(0, W2_LEVEL1.catchFloorY - 40, 0, canvasHeight);
  street.addColorStop(0, 'rgba(168, 174, 178, 0)');
  street.addColorStop(0.65, 'rgba(154, 158, 160, 0.45)');
  street.addColorStop(1, 'rgba(128, 130, 132, 0.72)');
  ctx.fillStyle = street;
  ctx.fillRect(0, W2_LEVEL1.catchFloorY - 40, canvasWidth, canvasHeight - W2_LEVEL1.catchFloorY + 40);

  // Subtle dashed catch-floor street road line at bottom
  ctx.fillStyle = '#9aa0a4';
  ctx.fillRect(0, W2_LEVEL1.catchFloorY, canvasWidth, canvasHeight - W2_LEVEL1.catchFloorY);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, W2_LEVEL1.catchFloorY);
  ctx.lineTo(canvasWidth, W2_LEVEL1.catchFloorY);
  ctx.stroke();

  ctx.fillStyle = '#fff5cf';
  const roadOff = -(cameraX % 116);
  for (let rx = roadOff; rx < canvasWidth + 116; rx += 116) {
    ctx.fillRect(rx, W2_LEVEL1.catchFloorY + 34, 58, 9);
  }

  ctx.restore();
}

export function drawRooftopLedge(
  ctx: CanvasRenderingContext2D,
  ledge: W2LedgeDef,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = ledge.x - cameraX;
  if (sx + ledge.w < -60 || sx > canvasWidth + 60) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Optional decorative clothesline strung gently between roofs
  if (ledge.hasClotheslineTo !== undefined) {
    const endX = ledge.hasClotheslineTo - cameraX;
    const y0 = ledge.y - 46;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx + ledge.w - 18, ledge.y);
    ctx.lineTo(sx + ledge.w - 18, y0);
    ctx.moveTo(endX + 18, ledge.y);
    ctx.lineTo(endX + 18, y0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx + ledge.w - 18, y0 + 6);
    ctx.quadraticCurveTo((sx + ledge.w + endX) * 0.5, y0 + 28, endX + 18, y0 + 6);
    ctx.stroke();
    const flagCols = ['#f7c948', '#e88b84', '#9ec5e0', '#a3c994'];
    for (let i = 0; i < 4; i++) {
      const fx = sx + ledge.w + 18 + i * ((endX - (sx + ledge.w)) / 4);
      const fy = y0 + 18 + Math.sin(time * 3 + i) * 2;
      ctx.fillStyle = flagCols[i % flagCols.length];
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx - 9, fy);
      ctx.lineTo(fx + 9, fy);
      ctx.lineTo(fx + Math.sin(time * 4 + i) * 3, fy + 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Optional background rooftop chimney or vent (purely decorative)
  if (ledge.hasChimney) {
    const cx = sx + 54;
    ctx.fillStyle = '#b98976';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(cx, ledge.y - 46, 36, 48);
    ctx.strokeRect(cx, ledge.y - 46, 36, 48);
    ctx.fillRect(cx - 4, ledge.y - 54, 44, 10);
    ctx.strokeRect(cx - 4, ledge.y - 54, 44, 10);
  }
  if (ledge.hasVent) {
    const vx = sx + ledge.w - 86;
    ctx.fillStyle = '#adb4b8';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.fillRect(vx, ledge.y - 26, 42, 26);
    ctx.strokeRect(vx, ledge.y - 26, 42, 26);
  }

  // Main building body
  ctx.fillStyle = ledge.accent ?? '#c9b8a4';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.fillRect(sx, ledge.y, ledge.w, ledge.h);
  ctx.strokeRect(sx, ledge.y, ledge.w, ledge.h);

  // Subtle brick/window facade texture
  if (ledge.style === 'brick' || ledge.style === 'start') {
    ctx.strokeStyle = 'rgba(72, 46, 34, 0.22)';
    ctx.lineWidth = 1.6;
    for (let wy = ledge.y + 38; wy < ledge.y + ledge.h - 20; wy += 44) {
      for (let wx = sx + 28; wx < sx + ledge.w - 38; wx += 74) {
        ctx.fillStyle = 'rgba(255, 240, 192, 0.65)';
        ctx.fillRect(wx, wy, 28, 30);
        ctx.strokeRect(wx, wy, 28, 30);
        ctx.beginPath();
        ctx.moveTo(wx + 14, wy);
        ctx.lineTo(wx + 14, wy + 30);
        ctx.stroke();
      }
    }
  } else {
    ctx.strokeStyle = 'rgba(54, 58, 62, 0.2)';
    ctx.lineWidth = 1.8;
    for (let wx = sx + 48; wx < sx + ledge.w - 20; wx += 84) {
      ctx.beginPath();
      ctx.moveTo(wx, ledge.y + 22);
      ctx.lineTo(wx, ledge.y + ledge.h);
      ctx.stroke();
    }
  }

  // Crisp concrete rooftop parapet top rim (high contrast landing surface!)
  ctx.fillStyle = '#e6e0d2';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(sx - 6, ledge.y - 2, ledge.w + 12, 22, 5);
  ctx.fill();
  ctx.stroke();

  // Tiny sidewalk/parapet slab joints
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.3)';
  ctx.lineWidth = 1.8;
  for (let jx = sx + 52; jx < sx + ledge.w - 16; jx += 64) {
    ctx.beginPath();
    ctx.moveTo(jx, ledge.y - 1);
    ctx.lineTo(jx - 6, ledge.y + 19);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawSpringAwning(
  ctx: CanvasRenderingContext2D,
  sp: W2SpringAwningRuntime,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = sp.x - cameraX;
  if (sx + sp.w < -40 || sx > canvasWidth + 40) return;

  ctx.save();
  ctx.translate(sx + sp.w * 0.5, sp.y + sp.h * 0.5 + sp.squish);
  const scaleX = 1 + sp.squish * 0.012;
  const scaleY = Math.max(0.68, 1 - sp.squish * 0.02);
  ctx.scale(scaleX, scaleY);

  // Scalloped striped bouncy awning top!
  const hw = sp.w * 0.5;
  const hh = sp.h * 0.5;
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-hw, -hh, sp.w, sp.h, [10, 10, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Bright stripes
  const stripes = 5;
  const sw = sp.w / stripes;
  for (let i = 0; i < stripes; i += 2) {
    ctx.fillStyle = sp.color;
    ctx.fillRect(-hw + i * sw + 2, -hh + 2, sw - 2, sp.h - 4);
  }
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-hw, -hh, sp.w, sp.h, [10, 10, 4, 4]);
  ctx.stroke();

  // Tiny bobbing "BOING ↑" arrow inviting players to hop on!
  const arrowY = -hh - 26 + Math.sin(time * 5.2) * 5;
  ctx.strokeStyle = sp.color;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, arrowY + 14);
  ctx.lineTo(0, arrowY);
  ctx.moveTo(-7, arrowY + 7);
  ctx.lineTo(0, arrowY);
  ctx.lineTo(7, arrowY + 7);
  ctx.stroke();

  ctx.restore();
}

export function drawW2Vfx(
  ctx: CanvasRenderingContext2D,
  w2: W2State,
  poofRenderer: SpriteRenderer,
  assets: Record<string, HTMLImageElement | null>,
  cameraX: number,
) {
  // Pencil dust poofs
  for (const pf of w2.poofs) {
    const alpha = Math.max(0, Math.min(1, 1 - pf.age / pf.maxAge));
    ctx.save();
    ctx.globalAlpha = alpha;
    const rw = 120 * pf.scale;
    const rh = Math.round(rw / (397 / 279));
    poofRenderer.draw(
      ctx,
      pf.animState,
      pf.x - cameraX - rw * 0.5,
      pf.y - rh * 0.5,
      rw,
      rh,
      assets,
      false,
    );
    ctx.restore();
  }

  // Rubble chunks, pencil dust, sparks & confetti
  for (const pt of w2.particles) {
    const alpha = Math.max(0, Math.min(1, 1 - pt.life / pt.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pt.x - cameraX, pt.y);
    ctx.rotate(pt.rot);
    if (pt.shape === 'chunk') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-pt.size * 0.6, -pt.size * 0.4);
      ctx.lineTo(pt.size * 0.5, -pt.size * 0.55);
      ctx.lineTo(pt.size * 0.65, pt.size * 0.45);
      ctx.lineTo(-pt.size * 0.45, pt.size * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pt.shape === 'dust') {
      ctx.fillStyle = 'rgba(218, 212, 200, 0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, pt.size * 0.72), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'spark') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-pt.size, 0);
      ctx.lineTo(pt.size, 0);
      ctx.moveTo(0, -pt.size);
      ctx.lineTo(0, pt.size);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.3;
      ctx.fillRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
      ctx.strokeRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
    }
    ctx.restore();
  }

  // Floating sketched callouts ("BOP!", "+250", "CRUMBLE!")
  ctx.save();
  ctx.font = `700 22px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff9ea';
  for (const tx of w2.texts) {
    const alpha = Math.max(0, Math.min(1, 1 - tx.life / tx.maxLife));
    ctx.globalAlpha = alpha;
    ctx.strokeText(tx.text, tx.x - cameraX, tx.y);
    ctx.fillStyle = tx.color;
    ctx.fillText(tx.text, tx.x - cameraX, tx.y);
  }
  ctx.restore();
}
