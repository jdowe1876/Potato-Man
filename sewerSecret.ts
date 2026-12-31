// tslint:disable
/* eslint-disable */
import {THEME, WORLD2_SEWER_FOUND_STORAGE_KEY} from './constants';
import {HeroKind} from './levelData';
import {HERO_TRAITS} from './progression';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {
  playLandingThud,
  playManholeClang,
  playSewerDrip,
  playStarSparkle,
  playWaterSplash,
} from './utils/naturalSfx';
import {BrawlerRuntime} from './world2';

// ============================================================================
// WORLD 2 — SECRET SEWER LEVEL (Accessed from World 2 — Level 1: City Entrance)
// Self-contained module keeping App.tsx and world2.ts edits crisp & surgical.
// ============================================================================

export const SEWER_MANHOLE = {
  // Loose rattling manhole cover cleanly placed on the left-mid sidewalk of City Entrance
  entranceX: 355, // center X (well clear of spawn at 205, brawlers at 740/836, door at 978)
  entranceW: 96,
  sidewalkY: 632,
  // Pop-open exit manhole near the arched stone tunnel door
  exitX: 874,
  rattleIntervalSec: 2.9,
  openDurationSec: 0.36,
};

export const SEWER_COURSE = {
  worldWidth: 2760,
  floorY: 642,
  ceilingY: 84,
  spawnX: 162,
  spawnY: 160, // drops smoothly down from ceiling hatch on entry!
  exitLadderX: 2560,
  exitHatchY: 108,
  puddleSlowFactor: 0.64,
  puddleHopVel: -360,
  secretBonusScore: 500,
  allRatsBonusScore: 200,
  ratCount: 5, // 4 scruffy rats + 1 Sewer Rat Leader
};

export function loadWorld2SewerFound(): boolean {
  try {
    return window.localStorage.getItem(WORLD2_SEWER_FOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveWorld2SewerFound(found: boolean): void {
  try {
    window.localStorage.setItem(
      WORLD2_SEWER_FOUND_STORAGE_KEY,
      found ? 'true' : 'false',
    );
  } catch {
    // Ignore storage quota/private browsing failures
  }
}

export interface SewerSavedEntranceState {
  brawlers: BrawlerRuntime[];
  doorState: 'locked' | 'opening' | 'open';
  doorOpenProgress: number;
  doorCreakPlayed: boolean;
  hearts: number;
}

export interface SewerPlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  style: 'brick' | 'pipe' | 'crate';
  hasRivets?: boolean;
}

export interface SewerPuddleDef {
  id: string;
  x: number;
  w: number;
  dripX: number;
}

export interface SewerDropRuntime {
  x: number;
  y: number;
  vy: number;
  dripSourceY: number;
  targetY: number;
  splashTimer: number;
  delay: number;
}

export interface SewerStarRuntime {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
  animState: SpriteAnimationState;
}

export interface SewerRatRuntime {
  id: string;
  isLeader: boolean;
  x: number;
  y: number;
  hitW: number;
  hitH: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: 'right' | 'left';
  groundY: number;
  patrolMinX: number;
  patrolMaxX: number;
  walkSpeed: number;
  phase: 'walk' | 'idle' | 'windup' | 'attack' | 'hurt' | 'defeated';
  phaseTimer: number;
  stompInvulnTimer: number;
  stompSfxPlayed: boolean;
  hitFlashTimer: number;
  attackCooldown: number;
  animState: SpriteAnimationState;
}

export interface SewerParticle {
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
  shape: 'drop' | 'spark' | 'dust' | 'steam' | 'confetti';
}

export interface SewerPoof {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  scale: number;
  animState: SpriteAnimationState;
}

export interface SewerFloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface SewerState {
  time: number;
  cameraX: number;
  // Entrance manhole trigger state on City Entrance sidewalk
  manholePhase: 'idle' | 'opening' | 'done';
  manholeTimer: number;
  manholeSteamDone: boolean;
  exitPopTimer: number; // > 0 briefly pops open manhole near tunnel door after exiting
  // Saved snapshot of World 2 — Level 1: City Entrance
  savedEntrance: SewerSavedEntranceState | null;
  // In-sewer level entities
  platforms: SewerPlatformDef[];
  puddles: SewerPuddleDef[];
  drops: SewerDropRuntime[];
  stars: SewerStarRuntime[];
  rats: SewerRatRuntime[];
  ladderUnlocked: boolean;
  ladderDropProgress: number; // 0 = tucked up at ceiling hatch, 1 = lowered to floor
  allClearBonusGiven: boolean;
  enteringDropTimer: number;
  climbingExitTimer: number;
  inPuddleCooldown: number;
  nextDripSfxTimer: number; // randomized ~2.8–4.8s ambient sewer water-drop plip
  toastTimer: number; // "Secret Found!" celebratory banner timer on City Entrance
  // VFX
  particles: SewerParticle[];
  poofs: SewerPoof[];
  texts: SewerFloatingText[];
  // Persistent discovery flag
  secretFoundBefore: boolean;
}

// Per-action aspect-locked sprite sizes strictly honoring read_assets_metadata contentAspectRatio
export function getSewerRatDrawSize(
  isLeader: boolean,
  action: string,
): {drawW: number; drawH: number} {
  if (!isLeader) {
    // Scruffy sewer rat (~50-54px tall, wide adorable teardrop body!)
    switch (action) {
      case 'hurt': {
        const h = 54;
        return {drawW: Math.round(h * (396 / 271)), drawH: h}; // ~79x54
      }
      case 'walk': {
        const h = 52;
        return {drawW: Math.round(h * (407 / 257)), drawH: h}; // ~82x52
      }
      default: {
        const h = 50;
        return {drawW: Math.round(h * (394 / 247)), drawH: h}; // ~80x50
      }
    }
  }
  // Sewer Rat Leader (chubby mini-boss wearing a crooked bottle-cap crown!)
  switch (action) {
    case 'attack': {
      const h = 76;
      return {drawW: Math.round(h * (374 / 201)), drawH: h}; // ~141x76
    }
    case 'hurt': {
      const h = 84;
      return {drawW: Math.round(h * (360 / 261)), drawH: h}; // ~116x84
    }
    case 'walk': {
      const h = 82;
      return {drawW: Math.round(h * (373 / 251)), drawH: h}; // ~122x82
    }
    default: {
      const h = 94;
      return {drawW: Math.round(h * (401 / 321)), drawH: h}; // ~117x94
    }
  }
}

export function cloneBrawlers(list: BrawlerRuntime[]): BrawlerRuntime[] {
  return list.map((b) => ({
    ...b,
    animState: {...b.animState},
  }));
}

export function createInitialSewerState(
  secretFoundBefore = loadWorld2SewerFound(),
): SewerState {
  const fy = SEWER_COURSE.floorY;

  const platforms: SewerPlatformDef[] = [
    // First sturdy crate step-up to pipe #1
    {id: 'sw_crate_1', x: 350, y: fy - 72, w: 88, h: 72, style: 'crate'},
    // Chunky riveted stone pipe #1 (patrolled by Rat 1)
    {id: 'sw_pipe_1', x: 480, y: fy - 122, w: 360, h: 48, style: 'pipe', hasRivets: true},
    // Upper floating crate alcove holding Star 1
    {id: 'sw_crate_2', x: 640, y: fy - 248, w: 94, h: 52, style: 'crate'},

    // Brick underground ledge #1 (patrolled by Rat 2)
    {id: 'sw_brick_1', x: 945, y: fy - 104, w: 330, h: 104, style: 'brick'},
    // High wooden crate step leading to pipe #2 & Star 2
    {id: 'sw_crate_3', x: 1125, y: fy - 230, w: 96, h: 48, style: 'crate'},

    // Chunky riveted stone pipe #2 (high bridge over puddle!)
    {id: 'sw_pipe_2', x: 1330, y: fy - 156, w: 340, h: 48, style: 'pipe', hasRivets: true},
    // Floating wooden crate above pipe #2 holding Star 3
    {id: 'sw_crate_4', x: 1475, y: fy - 282, w: 94, h: 50, style: 'crate'},

    // Brick underground terrace #2 (patrolled by Rat 4)
    {id: 'sw_brick_2', x: 1730, y: fy - 98, w: 290, h: 98, style: 'brick'},
    // Optional wooden crate perched near boss chamber holding Star 4!
    {id: 'sw_crate_5', x: 1945, y: fy - 232, w: 94, h: 48, style: 'crate'},
  ];

  const puddles: SewerPuddleDef[] = [
    {id: 'pd1', x: 520, w: 310, dripX: 670},
    {id: 'pd2', x: 1310, w: 350, dripX: 1480},
    {id: 'pd3', x: 2040, w: 120, dripX: 2095},
  ];

  const drops: SewerDropRuntime[] = [
    {x: 670, y: 126, vy: 220, dripSourceY: 126, targetY: fy - 4, splashTimer: 0, delay: 0.2},
    {x: 1080, y: 118, vy: 240, dripSourceY: 118, targetY: fy - 104, splashTimer: 0, delay: 1.1},
    {x: 1480, y: 124, vy: 230, dripSourceY: 124, targetY: fy - 4, splashTimer: 0, delay: 0.65},
    {x: 1850, y: 120, vy: 215, dripSourceY: 120, targetY: fy - 98, splashTimer: 0, delay: 1.6},
    {x: 2095, y: 122, vy: 250, dripSourceY: 122, targetY: fy - 4, splashTimer: 0, delay: 0.9},
  ];

  const stars: SewerStarRuntime[] = [
    {id: 0, x: 687, y: fy - 305, collected: false, bobOffset: 0, animState: {currentAction: 'other', currentFrame: 0, timer: 0}},
    {id: 1, x: 1173, y: fy - 288, collected: false, bobOffset: 1.2, animState: {currentAction: 'other', currentFrame: 4, timer: 0}},
    {id: 2, x: 1522, y: fy - 340, collected: false, bobOffset: 2.4, animState: {currentAction: 'other', currentFrame: 8, timer: 0}},
    {id: 3, x: 1992, y: fy - 290, collected: false, bobOffset: 3.6, animState: {currentAction: 'other', currentFrame: 12, timer: 0}},
  ];

  const rats: SewerRatRuntime[] = [
    // Rat 1: patrolling stone pipe #1
    {
      id: 'rat_1',
      isLeader: false,
      x: 610,
      y: fy - 122 - 42,
      hitW: 64,
      hitH: 42,
      vx: -68,
      vy: 0,
      hp: 1,
      maxHp: 1,
      facing: 'left',
      groundY: fy - 122,
      patrolMinX: 492,
      patrolMaxX: 828,
      walkSpeed: 68,
      phase: 'walk',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      stompSfxPlayed: false,
      hitFlashTimer: 0,
      attackCooldown: 0,
      animState: {currentAction: 'walk', currentFrame: 0, timer: 0},
    },
    // Rat 2: patrolling brick ledge #1
    {
      id: 'rat_2',
      isLeader: false,
      x: 1090,
      y: fy - 104 - 42,
      hitW: 64,
      hitH: 42,
      vx: 76,
      vy: 0,
      hp: 1,
      maxHp: 1,
      facing: 'right',
      groundY: fy - 104,
      patrolMinX: 958,
      patrolMaxX: 1264,
      walkSpeed: 76,
      phase: 'walk',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      stompSfxPlayed: false,
      hitFlashTimer: 0,
      attackCooldown: 0,
      animState: {currentAction: 'walk', currentFrame: 4, timer: 0},
    },
    // Rat 3: patrolling lower floor puddle tunnel between pipe #1 and brick ledge #1
    {
      id: 'rat_3',
      isLeader: false,
      x: 1460,
      y: fy - 156 - 42,
      hitW: 64,
      hitH: 42,
      vx: -82,
      vy: 0,
      hp: 1,
      maxHp: 1,
      facing: 'left',
      groundY: fy - 156,
      patrolMinX: 1344,
      patrolMaxX: 1656,
      walkSpeed: 82,
      phase: 'walk',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      stompSfxPlayed: false,
      hitFlashTimer: 0,
      attackCooldown: 0,
      animState: {currentAction: 'walk', currentFrame: 8, timer: 0},
    },
    // Rat 4: patrolling brick terrace #2 guarding approach to boss chamber
    {
      id: 'rat_4',
      isLeader: false,
      x: 1840,
      y: fy - 98 - 42,
      hitW: 64,
      hitH: 42,
      vx: 78,
      vy: 0,
      hp: 1,
      maxHp: 1,
      facing: 'right',
      groundY: fy - 98,
      patrolMinX: 1742,
      patrolMaxX: 2008,
      walkSpeed: 78,
      phase: 'walk',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      stompSfxPlayed: false,
      hitFlashTimer: 0,
      attackCooldown: 0,
      animState: {currentAction: 'walk', currentFrame: 12, timer: 0},
    },
    // Sewer Rat Leader (3 HP mini-boss wearing crooked bottle-cap crown!)
    {
      id: 'rat_leader',
      isLeader: true,
      x: 2330,
      y: fy - 68,
      hitW: 88,
      hitH: 68,
      vx: -82,
      vy: 0,
      hp: 3,
      maxHp: 3,
      facing: 'left',
      groundY: fy,
      patrolMinX: 2150,
      patrolMaxX: 2515,
      walkSpeed: 82,
      phase: 'walk',
      phaseTimer: 0,
      stompInvulnTimer: 0,
      stompSfxPlayed: false,
      hitFlashTimer: 0,
      attackCooldown: 1.4,
      animState: {currentAction: 'walk', currentFrame: 2, timer: 0},
    },
  ];

  return {
    time: 0,
    cameraX: 0,
    manholePhase: 'idle',
    manholeTimer: 0,
    manholeSteamDone: false,
    exitPopTimer: 0,
    savedEntrance: null,
    platforms,
    puddles,
    drops,
    stars,
    rats,
    ladderUnlocked: false,
    ladderDropProgress: 0,
    allClearBonusGiven: false,
    enteringDropTimer: 0.42,
    climbingExitTimer: 0,
    inPuddleCooldown: 0,
    nextDripSfxTimer: 1.6 + Math.random() * 1.4,
    toastTimer: 0,
    particles: [],
    poofs: [],
    texts: [],
    secretFoundBefore,
  };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function approach(cur: number, target: number, rate: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-rate * dt));
}

export function spawnSewerParticles(
  sw: SewerState,
  x: number,
  y: number,
  colors: string[],
  count: number,
  shape: SewerParticle['shape'] = 'spark',
  upwardBoost = 80,
) {
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
    const spd = 65 + Math.random() * 145;
    sw.particles.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 10,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - upwardBoost,
      size: shape === 'drop' ? 4 + Math.random() * 3 : 5 + Math.random() * 5,
      color: colors[i % colors.length],
      life: 0,
      maxLife: shape === 'steam' ? 0.85 : 0.55 + Math.random() * 0.25,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 8,
      shape,
    });
  }
}

// ============================================================================
// UPDATE: SECRET SEWER LEVEL
// ============================================================================

export interface SewerPlayerLike {
  x: number;
  y: number;
  w: number;
  h: number;
  drawW: number;
  drawH: number;
  vx: number;
  vy: number;
  facing: 'right' | 'left';
  isGrounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  invulnTimer: number;
  hurtTimer: number;
  superBounceGraceTimer: number;
  squashX: number;
  squashY: number;
  animState: SpriteAnimationState;
}

export interface SewerInput {
  moveAxis: number;
  upHeld: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  usingTouch: boolean;
  assistOn: boolean;
}

export interface SewerHooks {
  playJump: () => void;
  playLanding: () => void;
  playStomp: () => void;
  playSuperBounce: () => void;
  playStar: (idx: number) => void;
  playLadderUnlock: () => void;
  playSecretWhoosh: () => void;
  playSplash: () => void;
  onHeroStompVoice: (isFinalLeaderKill: boolean) => void;
  onPlayerHurt: (fromX: number) => void;
  onScore: (pts: number) => void;
  onExitToEntrance: () => void;
  onRatsChanged: (defeatedCount: number) => void;
  onPlayerLand?: () => void;
  onToughStompShake?: (amp: number, sec: number) => void;
  onStarCollected?: (x: number, y: number, starId?: number) => void;
  onRatDefeated?: (
    rat: SewerRatRuntime,
    cx: number,
    cy: number,
    playerGrounded: boolean,
  ) => void;
  onAllRatsCleared?: (x: number, y: number) => void;
  config: {
    maxSpeedX: number;
    jumpForce: number;
    stompBounce: number;
    stompBoost: number;
    gravityRising: number;
    gravityApex: number;
    gravityFalling: number;
    apexThreshold: number;
    groundAccel: number;
    groundDecel: number;
    skidDecel: number;
    airAccel: number;
    airDecel: number;
    maxFallSpeed: number;
    jumpCut: number;
    coyoteSec: number;
    bufferSec: number;
    scorePerStar: number;
    scorePerStomp: number;
  };
}

export function updateSewerLevel(
  sw: SewerState,
  p: SewerPlayerLike,
  input: SewerInput,
  heroRenderer: SpriteRenderer,
  ratRenderer: SpriteRenderer,
  leaderRenderer: SpriteRenderer,
  starRenderer: SpriteRenderer,
  poofRenderer: SpriteRenderer,
  hooks: SewerHooks,
  canvasWidth: number,
  dt: number,
  hero: HeroKind = 'potato',
) {
  sw.time += dt;
  const cfg = hooks.config;

  // Tick VFX & water drips
  for (let i = sw.particles.length - 1; i >= 0; i--) {
    const pt = sw.particles[i];
    pt.life += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += (pt.shape === 'steam' ? -40 : pt.shape === 'drop' ? 420 : 280) * dt;
    pt.rot += pt.vRot * dt;
    if (pt.life >= pt.maxLife) sw.particles.splice(i, 1);
  }
  for (let i = sw.poofs.length - 1; i >= 0; i--) {
    const pf = sw.poofs[i];
    pf.age += dt;
    pf.animState = poofRenderer.getNextState(pf.animState, dt);
    if (pf.age >= pf.maxAge) sw.poofs.splice(i, 1);
  }
  for (let i = sw.texts.length - 1; i >= 0; i--) {
    const tx = sw.texts[i];
    tx.life += dt;
    tx.y += tx.vy * dt;
    tx.vy *= 0.94;
    if (tx.life >= tx.maxLife) sw.texts.splice(i, 1);
  }
  for (const s of sw.stars) {
    if (!s.collected) {
      s.animState = starRenderer.getNextState(s.animState, dt);
    }
  }
  // Animated dripping sketchbook water droplets
  for (const dr of sw.drops) {
    if (dr.splashTimer > 0) {
      dr.splashTimer = Math.max(0, dr.splashTimer - dt);
      if (dr.splashTimer <= 0) {
        dr.delay = 0.8 + Math.random() * 1.1;
        dr.y = dr.dripSourceY;
      }
    } else if (dr.delay > 0) {
      dr.delay = Math.max(0, dr.delay - dt);
    } else {
      dr.y += dr.vy * dt;
      if (dr.y >= dr.targetY) {
        dr.y = dr.targetY;
        dr.splashTimer = 0.34;
      }
    }
  }

  // Occasional soft ambient sewer drip while actively inside the Secret Sewer
  sw.nextDripSfxTimer -= dt;
  if (sw.nextDripSfxTimer <= 0) {
    playSewerDrip();
    sw.nextDripSfxTimer = 2.8 + Math.random() * 2.0;
  }

  // Smoothly lower exit ladder once Sewer Rat Leader is defeated!
  if (sw.ladderUnlocked && sw.ladderDropProgress < 1) {
    sw.ladderDropProgress = Math.min(1, sw.ladderDropProgress + dt / 0.85);
  }

  // Brief exit ladder climb-up animation straight back onto City Entrance sidewalk!
  if (sw.climbingExitTimer > 0) {
    sw.climbingExitTimer += dt;
    p.x = approach(p.x, SEWER_COURSE.exitLadderX - p.w * 0.5, 14, dt);
    p.y -= 520 * dt;
    p.animState = heroRenderer.getNextState({...p.animState, currentAction: 'jump'}, dt);
    if (sw.climbingExitTimer >= 0.62) {
      playManholeClang();
      hooks.onExitToEntrance();
    }
    return;
  }

  // Drop-in from ceiling hatch on spawn (~0.4s playful fall onto left dry stone floor!)
  if (sw.enteringDropTimer > 0) {
    sw.enteringDropTimer = Math.max(0, sw.enteringDropTimer - dt);
  }

  // Check if hero is splashing inside a shallow pale-blue puddle
  const pCenterX = p.x + p.w * 0.5;
  const inPuddle =
    p.isGrounded &&
    p.y + p.h >= SEWER_COURSE.floorY - 8 &&
    sw.puddles.some((pd) => pCenterX >= pd.x + 12 && pCenterX <= pd.x + pd.w - 12);

  if (sw.inPuddleCooldown > 0) sw.inPuddleCooldown = Math.max(0, sw.inPuddleCooldown - dt);
  if (inPuddle && sw.inPuddleCooldown <= 0 && Math.abs(p.vx) > 35) {
    sw.inPuddleCooldown = 0.26;
    spawnSewerParticles(sw, pCenterX, SEWER_COURSE.floorY - 2, ['#8fd1ea', '#e6f7fc'], 4, 'drop', 70);
    playWaterSplash(0.55);
    hooks.playSplash();
  }

  // Hero physics with subtle Phase 3 traits
  const traits = HERO_TRAITS[hero];
  const coyoteWindow = input.usingTouch ? cfg.coyoteSec + 0.05 : cfg.coyoteSec;
  const bufferWindow = input.usingTouch ? cfg.bufferSec + 0.05 : cfg.bufferSec;
  const spawnPotatoLandingDust = (lx: number, ly: number) => {
    if (traits.extraLandingDust <= 0) return;
    spawnSewerParticles(
      sw,
      lx,
      ly - 2,
      ['#d8cfbf', '#7a7165'],
      traits.extraLandingDust,
      'dust',
      45,
    );
  };

  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);
  if (p.superBounceGraceTimer > 0) p.superBounceGraceTimer = Math.max(0, p.superBounceGraceTimer - dt);

  if (p.isGrounded) p.coyoteTimer = 0;
  else p.coyoteTimer += dt;
  if (input.jumpJustPressed) p.jumpBufferTimer = bufferWindow;
  else if (p.jumpBufferTimer > 0) p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

  const speedScale = (inPuddle ? SEWER_COURSE.puddleSlowFactor : 1.0) * traits.maxSpeedMult;
  if (p.hurtTimer <= 0) {
    if (Math.abs(input.moveAxis) > 0.01) {
      const targetVx = input.moveAxis * cfg.maxSpeedX * speedScale;
      const reversing =
        p.isGrounded && Math.sign(input.moveAxis) !== Math.sign(p.vx) && Math.abs(p.vx) > 65;
      const accel = reversing
        ? cfg.skidDecel * traits.turnAccelMult
        : p.isGrounded
          ? cfg.groundAccel * traits.turnAccelMult
          : cfg.airAccel;
      if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
      else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
      p.facing = input.moveAxis > 0 ? 'right' : 'left';
    } else {
      const decel = p.isGrounded ? cfg.groundDecel * traits.turnAccelMult : cfg.airDecel;
      if (Math.abs(p.vx) <= decel * dt) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * decel * dt;
    }
  }

  if (p.jumpBufferTimer > 0 && p.coyoteTimer <= coyoteWindow && p.hurtTimer <= 0.15) {
    p.vy = cfg.jumpForce;
    p.isGrounded = false;
    p.coyoteTimer = coyoteWindow + 1;
    p.jumpBufferTimer = 0;
    p.squashX = 0.8;
    p.squashY = 1.24;
    if (inPuddle) {
      spawnSewerParticles(sw, pCenterX, SEWER_COURSE.floorY - 2, ['#8fd1ea', '#e6f7fc'], 7, 'drop', 105);
      playWaterSplash(0.85);
      hooks.playSplash();
    }
    hooks.playJump();
  }
  if (input.jumpJustReleased && p.vy < -140 && p.superBounceGraceTimer <= 0) {
    p.vy *= cfg.jumpCut;
  }

  let grav = cfg.gravityFalling;
  if (p.vy < 0) {
    grav = Math.abs(p.vy) < cfg.apexThreshold ? cfg.gravityApex : cfg.gravityRising;
  } else if (Math.abs(p.vy) < cfg.apexThreshold) {
    grav = cfg.gravityApex;
  } else if (input.jumpHeld) {
    grav = cfg.gravityFalling * traits.fallHoldGravityMult;
  }
  p.vy = Math.min(cfg.maxFallSpeed, p.vy + grav * dt);

  const prevBottom = p.y + p.h;
  const wasGrounded = p.isGrounded;
  const prevVy = p.vy;
  p.x = clamp(p.x + p.vx * dt, 48, SEWER_COURSE.worldWidth - p.w - 48);
  p.y += p.vy * dt;
  if (p.y < SEWER_COURSE.ceilingY + 14) {
    p.y = SEWER_COURSE.ceilingY + 14;
    p.vy = Math.max(0, p.vy);
  }

  p.isGrounded = false;
  if (p.vy >= 0) {
    for (const plat of sw.platforms) {
      const withinX = p.x + p.w - 8 > plat.x && p.x + 8 < plat.x + plat.w;
      if (withinX && prevBottom <= plat.y + 22 && p.y + p.h >= plat.y) {
        p.y = plat.y - p.h;
        if (!wasGrounded && prevVy > 160) {
          p.squashX = 1.2;
          p.squashY = 0.82;
          spawnPotatoLandingDust(p.x + p.w * 0.5, plat.y);
          playLandingThud(plat.style === 'crate' ? 'wood' : 'concrete');
          hooks.playLanding();
        }
        p.vy = 0;
        p.isGrounded = true;
        if (!wasGrounded) hooks.onPlayerLand?.();
        break;
      }
    }
  }
  if (!p.isGrounded && p.y + p.h >= SEWER_COURSE.floorY) {
    const landingInPuddle = sw.puddles.some(
      (pd) => pCenterX >= pd.x + 12 && pCenterX <= pd.x + pd.w - 12,
    );
    if (!wasGrounded && prevVy > 160) {
      p.squashX = 1.2;
      p.squashY = 0.82;
      if (landingInPuddle) {
        // Playful splash + tiny joyful hop-out bounce when landing inside a shallow puddle!
        spawnSewerParticles(sw, pCenterX, SEWER_COURSE.floorY - 2, ['#8fd1ea', '#ffffff'], 9, 'drop', 110);
        playWaterSplash(1.0);
        hooks.playSplash();
        p.y = SEWER_COURSE.floorY - p.h;
        p.vy = sw.enteringDropTimer > 0 ? 0 : SEWER_COURSE.puddleHopVel * 0.55;
        p.isGrounded = sw.enteringDropTimer > 0;
      } else {
        spawnPotatoLandingDust(pCenterX, SEWER_COURSE.floorY);
        playLandingThud('concrete');
        hooks.playLanding();
        p.y = SEWER_COURSE.floorY - p.h;
        p.vy = 0;
        p.isGrounded = true;
      }
    } else {
      p.y = SEWER_COURSE.floorY - p.h;
      p.vy = 0;
      p.isGrounded = true;
    }
    if (!wasGrounded && p.isGrounded) hooks.onPlayerLand?.();
  }

  p.squashX = approach(p.squashX, 1, 14, dt);
  p.squashY = approach(p.squashY, 1, 14, dt);
  const nextAct =
    p.hurtTimer > 0.05
      ? 'hurt'
      : !p.isGrounded
        ? 'jump'
        : Math.abs(p.vx) > 22
          ? 'run'
          : 'idle';
  if (p.animState.currentAction !== nextAct) {
    p.animState = {currentAction: nextAct, currentFrame: 0, timer: 0};
  }
  p.animState = heroRenderer.getNextState(p.animState, dt);

  // Bonus Stars (4 tucked on upper crate alcoves, ascending chimes G5 -> B5 -> D6!)
  const starPad = input.assistOn ? 18 : 8;
  for (const s of sw.stars) {
    if (s.collected) continue;
    if (
      rectsOverlap(
        p.x,
        p.y,
        p.w,
        p.h,
        s.x - 30 - starPad,
        s.y - 30 - starPad,
        60 + starPad * 2,
        60 + starPad * 2,
      )
    ) {
      s.collected = true;
      const got = sw.stars.filter((st) => st.collected).length;
      hooks.playStar((got - 1) % 3);
      playStarSparkle((got - 1) % 3);
      hooks.onScore(cfg.scorePerStar);
      spawnSewerParticles(sw, s.x, s.y, [THEME.starGold, '#fff6cc'], 12, 'spark', 90);
      sw.texts.push({
        x: s.x,
        y: s.y - 24,
        vy: -56,
        text: `+${cfg.scorePerStar}`,
        color: '#c98e00',
        life: 0,
        maxLife: 0.9,
      });
      hooks.onStarCollected?.(s.x, s.y, s.id);
    }
  }

  // Rats & Sewer Rat Leader AI + Forgiving Stomp Hitbox + Audio Separation!
  let defeatedCount = 0;
  for (const rat of sw.rats) {
    if (rat.phase === 'defeated') {
      defeatedCount += 1;
      continue;
    }
    const rRenderer = rat.isLeader ? leaderRenderer : ratRenderer;
    rat.phaseTimer += dt;
    if (rat.stompInvulnTimer > 0) rat.stompInvulnTimer = Math.max(0, rat.stompInvulnTimer - dt);
    if (rat.hitFlashTimer > 0) rat.hitFlashTimer = Math.max(0, rat.hitFlashTimer - dt);
    if (rat.attackCooldown > 0) rat.attackCooldown = Math.max(0, rat.attackCooldown - dt);

    const rCenterX = rat.x + rat.hitW * 0.5;
    const rCenterY = rat.y + rat.hitH * 0.5;
    const distX = pCenterX - rCenterX;

    if (rat.phase === 'walk') {
      const spd = rat.walkSpeed * (input.assistOn ? 0.85 : 1.0);
      rat.x += (rat.facing === 'right' ? 1 : -1) * spd * dt;
      if (rat.x <= rat.patrolMinX) {
        rat.x = rat.patrolMinX;
        rat.facing = 'right';
        if (!rat.isLeader && Math.random() < 0.55) {
          rat.phase = 'idle';
          rat.phaseTimer = 0;
          rat.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
        }
      } else if (rat.x + rat.hitW >= rat.patrolMaxX) {
        rat.x = rat.patrolMaxX - rat.hitW;
        rat.facing = 'left';
        if (!rat.isLeader && Math.random() < 0.55) {
          rat.phase = 'idle';
          rat.phaseTimer = 0;
          rat.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
        }
      }
      // Sewer Rat Leader telegraphed short hop/lunge when hero is nearby!
      if (
        rat.isLeader &&
        rat.attackCooldown <= 0 &&
        Math.abs(distX) < 260 &&
        Math.abs(p.y + p.h - rat.groundY) < 130
      ) {
        rat.facing = distX >= 0 ? 'right' : 'left';
        rat.phase = 'windup';
        rat.phaseTimer = 0;
        rat.vx = 0;
        rat.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
      }
      if (rat.animState.currentAction !== 'walk' && rat.phase === 'walk') {
        rat.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
      }
    } else if (rat.phase === 'idle') {
      if (rat.phaseTimer >= 0.72) {
        rat.phase = 'walk';
        rat.phaseTimer = 0;
        rat.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
      }
    } else if (rat.phase === 'windup') {
      rat.facing = distX >= 0 ? 'right' : 'left';
      const windupDur = input.assistOn ? 0.68 : 0.54;
      if (rat.phaseTimer >= windupDur) {
        rat.phase = 'attack';
        rat.phaseTimer = 0;
        rat.vx = (rat.facing === 'right' ? 1 : -1) * (input.assistOn ? 205 : 240);
        rat.vy = -340;
        rat.animState = {currentAction: 'attack', currentFrame: 0, timer: 0};
      }
    } else if (rat.phase === 'attack') {
      rat.x = clamp(rat.x + rat.vx * dt, rat.patrolMinX, rat.patrolMaxX - rat.hitW);
      rat.y += rat.vy * dt;
      rat.vy += 1280 * dt;
      if (rat.y + rat.hitH >= rat.groundY) {
        rat.y = rat.groundY - rat.hitH;
        rat.vy = 0;
        rat.vx = 0;
        rat.phase = 'walk';
        rat.phaseTimer = 0;
        rat.attackCooldown = input.assistOn ? 2.1 : 1.65;
        rat.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
      }
    } else if (rat.phase === 'hurt') {
      rat.x = clamp(rat.x + rat.vx * dt, rat.patrolMinX, rat.patrolMaxX - rat.hitW);
      rat.vx *= Math.pow(0.08, dt);
      if (rat.phaseTimer >= 0.44) {
        rat.phase = 'walk';
        rat.phaseTimer = 0;
        rat.vx = 0;
        rat.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
      }
    }

    if (rat.phase !== 'attack') {
      rat.y = rat.groundY - rat.hitH;
    }
    rat.animState = rRenderer.getNextState(rat.animState, dt);

    // Player vs Rat collision (generous stomp top hitbox, exact audio separation!)
    if (rectsOverlap(p.x, p.y, p.w, p.h, rat.x, rat.y, rat.hitW, rat.hitH)) {
      const pCurBottom = p.y + p.h;
      const stompTol = input.assistOn ? 0.46 : 0.36;
      const isStomp = p.vy >= -45 && pCurBottom <= rCenterY + rat.hitH * stompTol;

      if (isStomp && rat.stompInvulnTimer <= 0 && !rat.stompSfxPlayed) {
        rat.hp = Math.max(0, rat.hp - 1);
        rat.hitFlashTimer = 0.28;
        if (rat.isLeader) {
          // ~0.42s guard on leader so one jump never double-hits!
          rat.stompInvulnTimer = 0.42;
          if (traits.toughStompShakeAmp > 0) {
            hooks.onToughStompShake?.(4.5 + traits.toughStompShakeAmp, 0.16);
          }
        } else {
          rat.stompSfxPlayed = true;
        }

        const pushDir = pCenterX <= rCenterX ? 1 : -1;
        rat.vx = pushDir * 145;
        p.y = rat.y - p.h;
        p.isGrounded = false;
        hooks.playStomp();

        sw.poofs.push({
          x: rCenterX,
          y: rCenterY - 4,
          age: 0,
          maxAge: 0.56,
          scale: rat.isLeader ? (rat.hp === 0 ? 1.3 : 1.0) : 0.86,
          animState: {currentAction: 'other', currentFrame: 0, timer: 0},
        });
        spawnSewerParticles(
          sw,
          rCenterX,
          rCenterY,
          rat.isLeader ? ['#f7c948', '#b5ada0', '#fff4c2'] : ['#b5ada0', '#d8d2c6'],
          rat.hp === 0 ? 16 : 8,
          rat.hp === 0 ? 'confetti' : 'dust',
          90,
        );

        const isLeaderDefeatedNow = rat.isLeader && rat.hp === 0;
        // Exact existing hero stomp voice helper (potatoStomp1..3 / carrotStomp1..3!)
        hooks.onHeroStompVoice(isLeaderDefeatedNow);

        if (rat.hp <= 0) {
          rat.phase = 'defeated';
          defeatedCount += 1;
          hooks.onScore(rat.isLeader ? cfg.scorePerStomp * 2 : cfg.scorePerStomp);
          hooks.onRatDefeated?.(rat, rCenterX, rCenterY, wasGrounded);
          sw.texts.push({
            x: rCenterX,
            y: rat.y - 22,
            vy: -60,
            text: rat.isLeader ? 'BOSS DOWN!' : 'SQUEAK!',
            color: rat.isLeader ? '#c98e00' : '#5e564e',
            life: 0,
            maxLife: 1.05,
          });
          if (rat.isLeader && !sw.ladderUnlocked) {
            sw.ladderUnlocked = true;
            hooks.playLadderUnlock();
            spawnSewerParticles(
              sw,
              SEWER_COURSE.exitLadderX,
              210,
              [THEME.starGold, '#fff6cc', '#8fd1ea'],
              18,
              'spark',
              60,
            );
            sw.texts.push({
              x: SEWER_COURSE.exitLadderX,
              y: SEWER_COURSE.floorY - 190,
              vy: -36,
              text: 'Ladder lowered!',
              color: '#3f7539',
              life: 0,
              maxLife: 1.8,
            });
          }
          if (defeatedCount >= sw.rats.length && !sw.allClearBonusGiven) {
            sw.allClearBonusGiven = true;
            hooks.onScore(SEWER_COURSE.allRatsBonusScore);
            hooks.onAllRatsCleared?.(pCenterX, p.y - 44);
            spawnSewerParticles(
              sw,
              pCenterX,
              p.y,
              [THEME.starGold, '#8fd1ea', '#e85d56', '#789e64'],
              22,
              'confetti',
              130,
            );
            sw.texts.push({
              x: pCenterX,
              y: p.y - 38,
              vy: -52,
              text: 'All 5 Rats! +200',
              color: '#3f7539',
              life: 0,
              maxLife: 1.5,
            });
          }
        } else {
          rat.phase = 'hurt';
          rat.phaseTimer = 0;
          rat.animState = {currentAction: 'hurt', currentFrame: 0, timer: 0};
          sw.texts.push({
            x: rCenterX,
            y: rat.y - 18,
            vy: -52,
            text: `${rat.hp} HP`,
            color: '#c94139',
            life: 0,
            maxLife: 0.72,
          });
        }

        if (input.jumpHeld) {
          p.vy = cfg.stompBoost;
          p.superBounceGraceTimer = 0.22;
          p.squashX = 0.72;
          p.squashY = 1.38;
          hooks.playSuperBounce();
        } else {
          p.vy = cfg.stompBounce * traits.stompBounceMult;
          p.superBounceGraceTimer = 0;
          p.squashX = 1.28;
          p.squashY = 0.74;
        }
      } else if (!isStomp && rat.phase !== 'hurt' && p.invulnTimer <= 0) {
        // Side bump -> -1 heart & bonk SFX, ZERO stomp voice!
        hooks.onPlayerHurt(rCenterX);
        return;
      }
    }
  }
  hooks.onRatsChanged(defeatedCount);

  // Climb exit ladder once Sewer Rat Leader is defeated!
  if (sw.ladderUnlocked && sw.ladderDropProgress > 0.78) {
    const nearLadder = Math.abs(pCenterX - SEWER_COURSE.exitLadderX) < 46;
    if (nearLadder && (input.upHeld || input.jumpJustPressed || p.x + p.w * 0.5 > SEWER_COURSE.exitLadderX - 18)) {
      sw.climbingExitTimer = 0.01;
      p.vx = 0;
      p.vy = -120;
      hooks.playSecretWhoosh();
      return;
    }
  }

  // Smooth horizontal camera follow clamped inside sewer bounds
  const lead = p.facing === 'right' ? 130 : -70;
  const targetCam = clamp(
    p.x - canvasWidth * 0.38 + lead,
    0,
    Math.max(0, SEWER_COURSE.worldWidth - canvasWidth),
  );
  sw.cameraX = approach(sw.cameraX, targetCam, 6.2, dt);
}

// ============================================================================
// RENDERING: SIDEWALK MANHOLE COVER ON CITY ENTRANCE
// ============================================================================

export function drawSidewalkManhole(
  ctx: CanvasRenderingContext2D,
  sw: SewerState,
  heroX: number,
  heroW: number,
  time: number,
  isExitFlash = false,
) {
  const cx = isExitFlash ? SEWER_MANHOLE.exitX : SEWER_MANHOLE.entranceX;
  const sy = SEWER_MANHOLE.sidewalkY;
  const hw = SEWER_MANHOLE.entranceW * 0.5;

  // Periodic rattle (~every 2.9s for ~0.55s)
  const cycle = time % SEWER_MANHOLE.rattleIntervalSec;
  const isRattling = !isExitFlash && (sw.manholePhase === 'opening' || cycle > SEWER_MANHOLE.rattleIntervalSec - 0.65);
  const rattlePop =
    sw.manholePhase === 'opening'
      ? Math.min(1, sw.manholeTimer / SEWER_MANHOLE.openDurationSec) * 28
      : isExitFlash
        ? Math.sin(Math.min(1, sw.exitPopTimer / 0.7) * Math.PI) * 32
        : isRattling
          ? Math.abs(Math.sin(time * 28)) * 7.5
          : 0;
  const tilt =
    sw.manholePhase === 'opening'
      ? Math.min(1, sw.manholeTimer / SEWER_MANHOLE.openDurationSec) * -0.58
      : isExitFlash
        ? Math.sin(Math.min(1, sw.exitPopTimer / 0.7) * Math.PI) * 0.42
        : isRattling
          ? Math.sin(time * 36) * 0.06
          : 0;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Dark underground shaft hole underneath the lifted cover
  ctx.fillStyle = '#1f1c18';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(cx, sy + 6, hw - 4, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute peeking sketched rat eyes beneath the rim while rattling open!
  if ((isRattling && rattlePop > 3.5 && sw.manholePhase === 'idle') || sw.manholePhase === 'opening') {
    const eyeY = sy + 2;
    ctx.fillStyle = '#fff9ea';
    ctx.beginPath();
    ctx.ellipse(cx - 10, eyeY, 4.2, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 10, eyeY, 4.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d2822';
    ctx.beginPath();
    ctx.arc(cx - 9, eyeY + 0.4, 2.0, 0, Math.PI * 2);
    ctx.arc(cx + 9, eyeY + 0.4, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Little hand-sketched steam curl drifting up on rattle!
  if (isRattling && !isExitFlash) {
    const steamT =
      sw.manholePhase === 'opening'
        ? sw.manholeTimer / SEWER_MANHOLE.openDurationSec
        : (cycle - (SEWER_MANHOLE.rattleIntervalSec - 0.65)) / 0.65;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 0.72 * (1 - steamT * 0.65));
    ctx.strokeStyle = '#8b959e';
    ctx.lineWidth = 2.2;
    for (const side of [-1, 1]) {
      const sx = cx + side * 18 + Math.sin(time * 9 + side) * 5;
      const baseY = sy - 8 - steamT * 34;
      ctx.beginPath();
      ctx.moveTo(sx, baseY + 12);
      ctx.quadraticCurveTo(sx + side * 9, baseY + 4, sx - side * 4, baseY - 6);
      ctx.quadraticCurveTo(sx - side * 10, baseY - 14, sx + side * 3, baseY - 22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Hand-drawn loose cast-iron manhole cover with storm-drain grate bars!
  ctx.save();
  ctx.translate(cx - hw + 8, sy + 4 - rattlePop);
  ctx.rotate(tilt);
  ctx.translate(hw - 8, 0);

  ctx.fillStyle = sw.secretFoundBefore ? '#7c8287' : '#6f7479';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, hw, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner concentric lip
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, hw - 10, 8.2, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Grate slot hash lines
  for (let gx = -26; gx <= 26; gx += 13) {
    ctx.beginPath();
    ctx.moveTo(gx, -4.5);
    ctx.lineTo(gx, 4.5);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle sketched downward arrow / "↓" pencil hint when hero stands near the entrance!
  if (!isExitFlash && sw.manholePhase === 'idle') {
    const heroCenterX = heroX + heroW * 0.5;
    const near = Math.abs(heroCenterX - cx) < 110;
    if (near) {
      const bob = Math.sin(time * 5.2) * 4;
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(cx - 24, sy - 64 + bob, 48, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2d2822';
      ctx.font = `700 18px ${THEME.fontDisplay}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('↓', cx, sy - 50 + bob);
    } else if (!sw.secretFoundBefore) {
      // Gentle faint sparkle twinkle inviting curious players
      const r = 4 + Math.sin(time * 4.5) * 1.8;
      ctx.strokeStyle = '#ffe28a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + hw - 6 - r, sy - 10);
      ctx.lineTo(cx + hw - 6 + r, sy - 10);
      ctx.moveTo(cx + hw - 6, sy - 10 - r);
      ctx.lineTo(cx + hw - 6, sy - 10 + r);
      ctx.stroke();
    }
  }

  ctx.restore();
}

// ============================================================================
// RENDERING: SECRET SEWER LEVEL
// ============================================================================

export function drawSewerLevel(
  ctx: CanvasRenderingContext2D,
  sw: SewerState,
  bgImg: HTMLImageElement | null | undefined,
  assets: Record<string, HTMLImageElement | null>,
  ratRenderer: SpriteRenderer,
  leaderRenderer: SpriteRenderer,
  starRenderer: SpriteRenderer,
  poofRenderer: SpriteRenderer,
  canvasWidth: number,
  canvasHeight: number,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Seamless horizontally mirrored bg_sewer_secret backdrop (zero hard seams or sidebars!)
  ctx.fillStyle = '#ede6d8';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    const scale = canvasHeight / bgImg.naturalHeight;
    const tileW = Math.round(bgImg.naturalWidth * scale);
    const periodW = tileW * 2;
    const parX = (((sw.cameraX * 0.45) % periodW) + periodW) % periodW;
    for (let i = 0; i <= 2; i++) {
      const dx = Math.round(-parX + i * tileW);
      if (dx >= canvasWidth || dx + tileW <= 0) continue;
      if (i % 2 === 1) {
        ctx.save();
        ctx.translate(dx + tileW + 1, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(bgImg, 0, 0, tileW + 1, canvasHeight);
        ctx.restore();
      } else {
        ctx.drawImage(bgImg, dx, 0, tileW + 1, canvasHeight);
      }
    }
  } else {
    // Styled lined-notebook underground brick fallback
    ctx.strokeStyle = 'rgba(128, 168, 200, 0.2)';
    ctx.lineWidth = 1;
    for (let y = 78; y < canvasHeight; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }
  }

  // Faint cohesive horizontal notebook lines
  ctx.strokeStyle = 'rgba(128, 168, 200, 0.1)';
  ctx.lineWidth = 1;
  for (let y = 84; y < canvasHeight; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvasWidth, y);
    ctx.stroke();
  }

  // 2. Entrance ceiling pipe/hatch on left
  const entX = SEWER_COURSE.spawnX + 18 - sw.cameraX;
  if (entX > -120 && entX < canvasWidth + 120) {
    ctx.fillStyle = '#5c6066';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(entX - 46, 0, 92, 92);
    ctx.strokeRect(entX - 46, 0, 92, 92);
    ctx.fillStyle = '#7c8287';
    ctx.fillRect(entX - 54, 82, 108, 18);
    ctx.strokeRect(entX - 54, 82, 108, 18);
  }

  // 3. Lower solid stone sewer walkway + shallow pale-blue puddle hazards
  ctx.fillStyle = '#c4bcb0';
  ctx.fillRect(0, SEWER_COURSE.floorY, canvasWidth, canvasHeight - SEWER_COURSE.floorY);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, SEWER_COURSE.floorY);
  ctx.lineTo(canvasWidth, SEWER_COURSE.floorY);
  ctx.stroke();

  // Brick/stone joints on lower floor
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.25)';
  ctx.lineWidth = 1.8;
  const fOff = -(sw.cameraX % 86);
  for (let x = fOff; x < canvasWidth + 86; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, SEWER_COURSE.floorY);
    ctx.lineTo(x - 10, SEWER_COURSE.floorY + 34);
    ctx.stroke();
  }

  // Shallow pale-blue puddle hazards
  for (const pd of sw.puddles) {
    const px = pd.x - sw.cameraX;
    if (px + pd.w < -40 || px > canvasWidth + 40) continue;
    const wave = Math.sin(sw.time * 3.5 + pd.x * 0.01) * 2.5;
    ctx.fillStyle = 'rgba(136, 202, 228, 0.78)';
    ctx.strokeStyle = '#3f6d82';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(px, SEWER_COURSE.floorY - 4 + wave * 0.2, pd.w, 22, 10);
    ctx.fill();
    ctx.stroke();
    // Playful ripple sheen lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 28, SEWER_COURSE.floorY + 4 + wave * 0.3);
    ctx.lineTo(px + pd.w * 0.42, SEWER_COURSE.floorY + 4 + wave * 0.3);
    ctx.moveTo(px + pd.w * 0.56, SEWER_COURSE.floorY + 8 - wave * 0.3);
    ctx.lineTo(px + pd.w - 32, SEWER_COURSE.floorY + 8 - wave * 0.3);
    ctx.stroke();
  }

  // 4. Platforms (Brick underground ledges, chunky riveted stone pipes, wooden crates!)
  for (const plat of sw.platforms) {
    const sx = plat.x - sw.cameraX;
    if (sx + plat.w < -40 || sx > canvasWidth + 40) continue;

    if (plat.style === 'pipe') {
      ctx.fillStyle = '#9aa1a6';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(sx, plat.y, plat.w, plat.h, 8);
      ctx.fill();
      ctx.stroke();
      // Subtle top highlight band
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.fillRect(sx + 6, plat.y + 4, plat.w - 12, 10);
      // Chunky riveted pipe collar bands
      for (const rx of [sx + 16, sx + plat.w - 32]) {
        ctx.fillStyle = '#7e868c';
        ctx.fillRect(rx, plat.y - 4, 16, plat.h + 8);
        ctx.strokeRect(rx, plat.y - 4, 16, plat.h + 8);
        ctx.fillStyle = '#cfd4d8';
        ctx.beginPath();
        ctx.arc(rx + 8, plat.y + 10, 2.5, 0, Math.PI * 2);
        ctx.arc(rx + 8, plat.y + plat.h - 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (plat.style === 'crate') {
      ctx.fillStyle = '#c99864';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.8;
      ctx.fillRect(sx, plat.y, plat.w, plat.h);
      ctx.strokeRect(sx, plat.y, plat.w, plat.h);
      ctx.strokeStyle = 'rgba(45, 40, 34, 0.45)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx + 8, plat.y + 8);
      ctx.lineTo(sx + plat.w - 8, plat.y + plat.h - 8);
      ctx.moveTo(sx + plat.w - 8, plat.y + 8);
      ctx.lineTo(sx + 8, plat.y + plat.h - 8);
      ctx.stroke();
    } else {
      // Hand-drawn brick underground ledge
      ctx.fillStyle = '#b98874';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 3;
      ctx.fillRect(sx, plat.y, plat.w, plat.h);
      ctx.strokeRect(sx, plat.y, plat.w, plat.h);
      // Stone cap lip for super clear landing surface
      ctx.fillStyle = '#d8d0c4';
      ctx.fillRect(sx - 4, plat.y, plat.w + 8, 16);
      ctx.strokeRect(sx - 4, plat.y, plat.w + 8, 16);
      ctx.strokeStyle = 'rgba(45, 40, 34, 0.25)';
      ctx.lineWidth = 1.6;
      for (let by = plat.y + 36; by < plat.y + plat.h - 8; by += 24) {
        ctx.beginPath();
        ctx.moveTo(sx, by);
        ctx.lineTo(sx + plat.w, by);
        ctx.stroke();
      }
    }
  }

  // 5. Animated dripping sketchbook water droplets
  for (const dr of sw.drops) {
    const dx = dr.x - sw.cameraX;
    if (dx < -40 || dx > canvasWidth + 40) continue;
    if (dr.splashTimer > 0) {
      const p = 1 - dr.splashTimer / 0.34;
      ctx.strokeStyle = `rgba(92, 166, 206, ${Math.max(0, 1 - p)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(dx, dr.targetY, 6 + p * 18, 2 + p * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (dr.delay <= 0) {
      ctx.fillStyle = '#8fd1ea';
      ctx.strokeStyle = '#3f6d82';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(dx, dr.y - 9);
      ctx.quadraticCurveTo(dx + 6, dr.y, dx, dr.y + 6);
      ctx.quadraticCurveTo(dx - 6, dr.y, dx, dr.y - 9);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 6. Ceiling Exit Hatch & Ladder (tucked up until Sewer Rat Leader is defeated!)
  const lx = SEWER_COURSE.exitLadderX - sw.cameraX;
  if (lx > -160 && lx < canvasWidth + 160) {
    // Ceiling manhole hatch
    ctx.fillStyle = '#5c6066';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(lx - 48, 0, 96, SEWER_COURSE.exitHatchY);
    ctx.strokeRect(lx - 48, 0, 96, SEWER_COURSE.exitHatchY);

    if (sw.ladderUnlocked) {
      // Warm daylight pouring down from open City Entrance manhole!
      const glow = ctx.createLinearGradient(lx, SEWER_COURSE.exitHatchY, lx, SEWER_COURSE.floorY);
      glow.addColorStop(0, 'rgba(255, 240, 168, 0.72)');
      glow.addColorStop(1, 'rgba(255, 240, 168, 0.08)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 44, SEWER_COURSE.exitHatchY, 88, SEWER_COURSE.floorY - SEWER_COURSE.exitHatchY);
    }

    // Wooden exit ladder lowering smoothly from hatch down to floor!
    const fullH = SEWER_COURSE.floorY - SEWER_COURSE.exitHatchY;
    const curLen = sw.ladderUnlocked ? 68 + (fullH - 68) * sw.ladderDropProgress : 56;
    const botY = SEWER_COURSE.exitHatchY + curLen;
    ctx.strokeStyle = '#7b5835';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(lx - 20, SEWER_COURSE.exitHatchY - 8);
    ctx.lineTo(lx - 20, botY);
    ctx.moveTo(lx + 20, SEWER_COURSE.exitHatchY - 8);
    ctx.lineTo(lx + 20, botY);
    ctx.stroke();
    ctx.lineWidth = 4.5;
    for (let ry = SEWER_COURSE.exitHatchY + 18; ry < botY - 8; ry += 32) {
      ctx.beginPath();
      ctx.moveTo(lx - 20, ry);
      ctx.lineTo(lx + 20, ry);
      ctx.stroke();
    }

    const bob = Math.sin(sw.time * 4.8) * 4;
    ctx.fillStyle = sw.ladderUnlocked ? '#fff9e2' : 'rgba(255,250,240,0.9)';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(lx - 86, SEWER_COURSE.exitHatchY + 16 + bob, 172, 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = sw.ladderUnlocked ? '#3f7539' : '#6b4738';
    ctx.font = `700 13px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      sw.ladderUnlocked ? '↑ Climb up!' : '🔒 Defeat Rat Leader!',
      lx,
      SEWER_COURSE.exitHatchY + 30 + bob,
    );
  }

  // 7. Bonus Collectible Stars
  for (const s of sw.stars) {
    if (s.collected) continue;
    const sx = s.x - sw.cameraX;
    if (sx < -60 || sx > canvasWidth + 60) continue;
    const bobY = Math.sin(sw.time * 3.2 + s.bobOffset) * 6;
    const g = ctx.createRadialGradient(sx, s.y + bobY, 4, sx, s.y + bobY, 40);
    g.addColorStop(0, 'rgba(255, 224, 115, 0.56)');
    g.addColorStop(1, 'rgba(255, 224, 115, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, s.y + bobY, 40, 0, Math.PI * 2);
    ctx.fill();
    starRenderer.draw(ctx, s.animState, sx - 28, s.y + bobY - 28, 56, 56, assets, false);
  }

  // 8. Scruffy Sewer Rats & Sewer Rat Leader!
  for (const rat of sw.rats) {
    if (rat.phase === 'defeated') continue;
    const sx = rat.x - sw.cameraX;
    if (sx + rat.hitW < -80 || sx > canvasWidth + 80) continue;
    const {drawW, drawH} = getSewerRatDrawSize(rat.isLeader, rat.animState.currentAction);
    const footX = sx + rat.hitW * 0.5;
    const footY = rat.y + rat.hitH;
    const flipX = rat.facing === 'left';

    // Contact shadow
    ctx.fillStyle = THEME.shadowInk;
    ctx.beginPath();
    ctx.ellipse(footX, rat.groundY + 2, Math.max(0, rat.hitW * 0.48), 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(footX, footY);
    if (rat.hitFlashTimer > 0) {
      ctx.globalAlpha = 0.55 + Math.abs(Math.sin(rat.hitFlashTimer * 48)) * 0.45;
    }
    const rRenderer = rat.isLeader ? leaderRenderer : ratRenderer;
    rRenderer.draw(ctx, rat.animState, -drawW * 0.5, -drawH + 4, drawW, drawH, assets, flipX);
    ctx.restore();

    // Leader wind-up "!" warning cue before hop lunge
    if (rat.phase === 'windup') {
      const pulse = Math.sin(sw.time * 26);
      ctx.fillStyle = '#fff9ea';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(footX, rat.y - 42 - Math.abs(pulse) * 4, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c94139';
      ctx.font = `700 16px ${THEME.fontDisplay}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', footX, rat.y - 41 - Math.abs(pulse) * 4);
    }

    // 3 tiny pebble/heart pips above Sewer Rat Leader!
    if (rat.isLeader) {
      const gap = 17;
      const py = rat.y - 20;
      const startX = footX - ((rat.maxHp - 1) * gap) / 2;
      for (let i = 0; i < rat.maxHp; i++) {
        const px = startX + i * gap;
        const alive = i < rat.hp;
        ctx.fillStyle = alive ? '#e85d56' : '#ddd5c8';
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.arc(px, py, alive ? 5.6 : 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  // 9. Poofs, Particles & Floating Callouts
  for (const pf of sw.poofs) {
    const a = clamp(1 - pf.age / pf.maxAge, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    const rw = 112 * pf.scale;
    const rh = Math.round(rw / (397 / 279));
    poofRenderer.draw(ctx, pf.animState, pf.x - sw.cameraX - rw * 0.5, pf.y - rh * 0.5, rw, rh, assets, false);
    ctx.restore();
  }
  for (const pt of sw.particles) {
    const a = clamp(1 - pt.life / pt.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(pt.x - sw.cameraX, pt.y);
    ctx.rotate(pt.rot);
    if (pt.shape === 'drop') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, pt.size), 0, Math.PI * 2);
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
    } else if (pt.shape === 'confetti') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.4;
      ctx.fillRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
      ctx.strokeRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, pt.size * 0.75), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.font = `700 22px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff9ea';
  for (const tx of sw.texts) {
    ctx.globalAlpha = clamp(1 - tx.life / tx.maxLife, 0, 1);
    ctx.strokeText(tx.text, tx.x - sw.cameraX, tx.y);
    ctx.fillStyle = tx.color;
    ctx.fillText(tx.text, tx.x - sw.cameraX, tx.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}
