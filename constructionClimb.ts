// tslint:disable
/* eslint-disable */
import {THEME} from './constants';
import {HeroKind} from './levelData';
import {
  drawGoldenPencil,
  drawHeroHat,
  hasGoldenPencil,
  HatId,
  HERO_TRAITS,
} from './progression';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {
  playBoulderRoll,
  playConcreteCrunch,
  playLandingThud,
  playStarSparkle,
} from './utils/naturalSfx';
import {
  BrawlerRuntime,
  drawBrawlerEntity,
  drawW2Vfx,
  W2State,
  World2StageId,
} from './world2';

// Exact top-level World 2 stage ID for Construction Site Climb
export const WORLD2_LEVEL3_STAGE_ID: World2StageId = 'world2_level3';

// ============================================================================
// WORLD 2 — LEVEL 3: "CONSTRUCTION SITE CLIMB" (+ BOULDER HILL & WAKING TOWER)
// Self-contained lined-notebook sketchbook stage module matching rooftopScramble.ts
// and sewerSecret.ts so App.tsx edits remain clean and minimal.
// ============================================================================

export const CLIMB_COURSE = {
  worldWidth: 4800,
  spawnX: 170,
  spawnY: 495,
  fallHazardY: 745,
  // Boulder Hill finale (~1120px steadily rising slope + 320px summit concrete plaza)
  hillStartX: 3360,
  hillStartY: 580,
  hillEndX: 4480,
  hillEndY: 350,
  summitTriggerX: 4500,
  boulderSpawnX: 4462,
  boulderSpawnIntervalMin: 2.2,
  boulderSpawnIntervalMax: 2.8,
  boulderWarnSec: 0.62,
  wakingSequenceSec: 3.05,
  mainStarScore: 250,
  bonusStarScore: 100,
  goalScore: 600,
  brawlerCount: 3,
};

/** Exact rocky hillside surface Y for Boulder Hill (linear slope + tiny hand-drawn bumps). */
export function getBoulderHillY(worldX: number): number {
  if (worldX <= CLIMB_COURSE.hillStartX) return CLIMB_COURSE.hillStartY;
  if (worldX >= CLIMB_COURSE.hillEndX) return CLIMB_COURSE.hillEndY;
  const t =
    (worldX - CLIMB_COURSE.hillStartX) /
    (CLIMB_COURSE.hillEndX - CLIMB_COURSE.hillStartX);
  const base =
    CLIMB_COURSE.hillStartY +
    (CLIMB_COURSE.hillEndY - CLIMB_COURSE.hillStartY) * t;
  // Gentle organic bumpiness capped strictly so rolling boulders & feet stay flush
  const edgeFade = Math.sin(t * Math.PI);
  return base + Math.sin(worldX * 0.032) * 3.5 * edgeFade;
}

export type ClimbDeckStyle = 'start' | 'scaffold' | 'cinder' | 'alcove' | 'summit';

export interface ClimbDeck {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  style: ClimbDeckStyle;
  isCheckpoint?: boolean;
}

export interface ClimbRamp {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  hazardKind: 'barrel' | 'hardhat';
  spawnInterval: number;
  spawnTimer: number;
}

export function getRampSurfaceY(ramp: ClimbRamp, wx: number): number {
  const t = Math.max(0, Math.min(1, (wx - ramp.x1) / Math.max(1, ramp.x2 - ramp.x1)));
  return ramp.y1 + (ramp.y2 - ramp.y1) * t;
}

export interface ClimbMovingPlatform {
  id: string;
  kind: 'girder' | 'crane_hook';
  x: number;
  y: number;
  w: number;
  h: number;
  baseX: number;
  baseY: number;
  ampX: number;
  ampY: number;
  freq: number;
  phase: number;
  deltaX: number;
  deltaY: number;
  craneAnchorX?: number;
}

export interface ClimbWetCementPad {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  bounceVel: number;
  squish: number;
  squishVel: number;
  sfxCooldown: number;
  ripplePhase: number;
}

export interface ClimbStar {
  id: number;
  mainIndex: number | null; // 0..2 for the 3 main HUD stars, null for bonus path stars
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
  animState: SpriteAnimationState;
}

export interface ClimbRampHazard {
  id: number;
  rampId: string;
  kind: 'barrel' | 'hardhat';
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  rot: number;
  hopPhase: number;
}

export interface ClimbBoulder {
  id: number;
  x: number;
  y: number;
  r: number;
  vx: number;
  rot: number;
  seed: number;
  dustTimer: number;
}

export interface ClimbLocalParticle {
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
  shape: 'dust' | 'spark' | 'confetti' | 'pebble' | 'splash';
}

export type ClimbPhase = 'playing' | 'waking_tower' | 'complete';

export interface ConstructionClimbState {
  time: number;
  cameraX: number;
  phase: ClimbPhase;
  phaseTimer: number;
  // Safe checkpoint ledge for fall recovery (never erases stars or defeated brawlers!)
  safeX: number;
  safeY: number;
  // Course geometry & interactive platforms
  decks: ClimbDeck[];
  ramps: ClimbRamp[];
  moving: ClimbMovingPlatform[];
  cementPads: ClimbWetCementPad[];
  stars: ClimbStar[];
  mainStarsCollected: [boolean, boolean, boolean];
  brawlers: BrawlerRuntime[];
  // Active construction hazards
  rampHazards: ClimbRampHazard[];
  nextHazardId: number;
  // Boulder Hill finale state
  boulders: ClimbBoulder[];
  nextBoulderId: number;
  boulderSpawnTimer: number;
  boulderWarningTimer: number; // > 0 shows trembling crest & dust puff before spawn
  boulderRollSfxTimer: number; // rhythmic proximity-scaled boulder rumble cooldown
  // Waking skyscraper theatrical finale
  towerAwakeProgress: number; // 0 = asleep, 1 = fully wide-eyed grumpy!
  towerRumblePlayed: boolean;
  towerRoarPlayed: boolean;
  // Phase 3: Hidden Golden Sketch Pencil ('world2_level3')
  goldenPencil: {x: number; y: number; collected: boolean; alreadyFound: boolean};
  // Local VFX
  localParticles: ClimbLocalParticle[];
}

export interface ClimbPlayerLike {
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

export interface ClimbInput {
  moveAxis: number;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  usingTouch: boolean;
  assistOn: boolean;
}

export interface ClimbHooks {
  playJump: () => void;
  playLanding: () => void;
  playCementBoing: () => void;
  playStomp: () => void;
  playSuperBounce: () => void;
  playStar: (idx: number) => void;
  playBonk: () => void;
  playTowerRumble: () => void;
  playTowerWake: () => void;
  playSummitFanfare: () => void;
  onHeroStompVoice: (isFinal: boolean) => void;
  onPlayerHurt: (fromX: number) => void;
  onFallLoseHeart: () => boolean; // returns true if still alive (>0 hearts)
  onScore: (pts: number) => void;
  onStarsChanged: (stars: [boolean, boolean, boolean]) => void;
  onBrawlersChanged: (defeated: number) => void;
  onPhaseChanged: (phase: ClimbPhase) => void;
  onHitStop: (sec: number, shakeAmp: number, shakeSec: number) => void;
  onPlayerLand?: () => void;
  onStarCollected?: (x: number, y: number, starId?: number) => void;
  onGoldenPencilCollected?: (x: number, y: number) => void;
  onBrawlerDefeated?: (
    b: BrawlerRuntime,
    cx: number,
    cy: number,
    playerGrounded: boolean,
  ) => void;
  onStageClear?: (allBrawlersDefeated: boolean) => void;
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
    scorePerStomp: number;
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function approach(cur: number, target: number, rate: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-rate * dt));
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

function spawnLocal(
  cc: ConstructionClimbState,
  x: number,
  y: number,
  vx: number,
  vy: number,
  size: number,
  color: string,
  maxLife: number,
  shape: ClimbLocalParticle['shape'],
) {
  cc.localParticles.push({
    x,
    y,
    vx,
    vy,
    size,
    color,
    life: 0,
    maxLife,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 9,
    shape,
  });
}

export function createClimbBrawlers(): BrawlerRuntime[] {
  return [
    // Slab Brawler #1 guarding wide Wooden Scaffolding Deck #1 (x: 610..1120, y: 560)
    {
      id: 'cc_slab_1',
      kind: 'slab',
      x: 900,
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
      enterTargetX: 900,
      patrolMinX: 660,
      patrolMaxX: 1095,
      walkSpeed: 84,
      attackRange: 132,
      groundY: 560,
      hasDealtAttackHit: false,
      wobblePhase: 0.3,
      animState: {currentAction: 'walk', currentFrame: 0, timer: 0},
    },
    // Pillar Brawler #2 guarding wide Wooden Scaffolding Deck #2 (x: 2085..2580, y: 525)
    {
      id: 'cc_pillar_2',
      kind: 'pillar',
      x: 2350,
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
      enterTargetX: 2350,
      patrolMinX: 2145,
      patrolMaxX: 2550,
      walkSpeed: 74,
      attackRange: 118,
      groundY: 525,
      hasDealtAttackHit: false,
      wobblePhase: 1.4,
      animState: {currentAction: 'walk', currentFrame: 4, timer: 0},
    },
    // Slab Brawler #3 guarding wide Staging Deck right before Boulder Hill (x: 2930..3360, y: 580)
    {
      id: 'cc_slab_3',
      kind: 'slab',
      x: 3155,
      y: 580 - 76,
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
      enterTargetX: 3155,
      patrolMinX: 2970,
      patrolMaxX: 3340,
      walkSpeed: 88,
      attackRange: 130,
      groundY: 580,
      hasDealtAttackHit: false,
      wobblePhase: 2.2,
      animState: {currentAction: 'walk', currentFrame: 2, timer: 0},
    },
  ];
}

export function createInitialConstructionClimbState(): ConstructionClimbState {
  const decks: ClimbDeck[] = [
    // Opening construction site entrance deck (past checkered finish-flag nod!)
    {id: 'cc_start', x: 0, y: 590, w: 540, h: 210, style: 'start', isCheckpoint: true},
    // Stacked grey cinder block step-up at entrance
    {id: 'cc_cb1', x: 400, y: 524, w: 118, h: 66, style: 'cinder'},

    // Wide Wooden Scaffolding Deck #1 (Slab Brawler #1 patrols here!)
    {id: 'cc_scaff1', x: 610, y: 560, w: 510, h: 36, style: 'scaffold', isCheckpoint: true},

    // Cinder block wet-cement bounce trough #1
    {id: 'cc_cb2', x: 1165, y: 566, w: 150, h: 234, style: 'cinder'},

    // Cinder block deck supporting bounce pad #2 below crane hook
    {id: 'cc_cb3', x: 1805, y: 552, w: 200, h: 248, style: 'cinder'},

    // Wide Wooden Scaffolding Deck #2 (Pillar Brawler #2 patrols here!)
    {id: 'cc_scaff2', x: 2085, y: 525, w: 495, h: 36, style: 'scaffold', isCheckpoint: true},

    // Wide Staging Deck before Boulder Hill (Slab Brawler #3 patrols here!)
    {id: 'cc_scaff3', x: 2930, y: 580, w: 435, h: 220, style: 'scaffold', isCheckpoint: true},

    // 3 Small Flat Dodging Ledges / Side Alcoves tucked along Boulder Hill slope
    {id: 'cc_alcove1', x: 3565, y: 468, w: 130, h: 24, style: 'alcove'},
    {id: 'cc_alcove2', x: 3868, y: 406, w: 132, h: 24, style: 'alcove'},
    {id: 'cc_alcove3', x: 4165, y: 346, w: 130, h: 24, style: 'alcove'},

    // Flat Summit Concrete Plaza (waking skyscraper finale!)
    {
      id: 'cc_summit',
      x: CLIMB_COURSE.hillEndX,
      y: CLIMB_COURSE.hillEndY,
      w: CLIMB_COURSE.worldWidth - CLIMB_COURSE.hillEndX,
      h: 460,
      style: 'summit',
      isCheckpoint: true,
    },
  ];

  // Two slanted wooden ramp decks carrying rolling barrels & bouncing hardhats
  const ramps: ClimbRamp[] = [
    {
      id: 'cc_ramp1',
      x1: 1360,
      y1: 560,
      x2: 1760,
      y2: 488,
      hazardKind: 'barrel',
      spawnInterval: 2.55,
      spawnTimer: 0.7,
    },
    {
      id: 'cc_ramp2',
      x1: 2600,
      y1: 558,
      x2: 2890,
      y2: 500,
      hazardKind: 'hardhat',
      spawnInterval: 2.35,
      spawnTimer: 1.0,
    },
  ];

  // Swaying steel I-beam girders & suspended crane hook platform
  const moving: ClimbMovingPlatform[] = [
    {
      id: 'cc_girder1',
      kind: 'girder',
      x: 750,
      y: 428,
      w: 185,
      h: 24,
      baseX: 845,
      baseY: 428,
      ampX: 90,
      ampY: 12,
      freq: 0.95,
      phase: 0,
      deltaX: 0,
      deltaY: 0,
    },
    {
      id: 'cc_hook1',
      kind: 'crane_hook',
      x: 1900,
      y: 388,
      w: 170,
      h: 24,
      baseX: 1925,
      baseY: 388,
      ampX: 78,
      ampY: 20,
      freq: 0.85,
      phase: 1.2,
      deltaX: 0,
      deltaY: 0,
      craneAnchorX: 1930,
    },
    {
      id: 'cc_girder2',
      kind: 'girder',
      x: 2210,
      y: 382,
      w: 195,
      h: 24,
      baseX: 2285,
      baseY: 382,
      ampX: 82,
      ampY: 16,
      freq: 1.05,
      phase: 2.4,
      deltaX: 0,
      deltaY: 0,
    },
  ];

  // Wet-cement bounce pads (squishy wet grey concrete troughs reusing playLilyPadBoing!)
  const cementPads: ClimbWetCementPad[] = [
    {
      id: 'cc_wet1',
      x: 1185,
      y: 540,
      w: 110,
      h: 28,
      bounceVel: -915,
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
      ripplePhase: 0,
    },
    {
      id: 'cc_wet2',
      x: 1852,
      y: 526,
      w: 104,
      h: 28,
      bounceVel: -905,
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
      ripplePhase: 1.7,
    },
    {
      id: 'cc_wet3',
      x: 3256,
      y: 554,
      w: 94,
      h: 28,
      bounceVel: -860,
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
      ripplePhase: 3.1,
    },
  ];

  const stars: ClimbStar[] = [
    // --- 3 Main HUD Stars (G5 -> B5 -> D6 rising triad!) ---
    {
      id: 0,
      mainIndex: 0,
      x: 1240,
      y: 308,
      collected: false,
      bobOffset: 0,
      animState: {currentAction: 'other', currentFrame: 0, timer: 0},
    },
    {
      id: 1,
      mainIndex: 1,
      x: 2378,
      y: 286,
      collected: false,
      bobOffset: 1.5,
      animState: {currentAction: 'other', currentFrame: 5, timer: 0},
    },
    {
      id: 2,
      mainIndex: 2,
      x: 3934,
      y: 312,
      collected: false,
      bobOffset: 3.0,
      animState: {currentAction: 'other', currentFrame: 10, timer: 0},
    },
    // --- Bonus Stars along alternate low and high paths ---
    {id: 3, mainIndex: null, x: 458, y: 452, collected: false, bobOffset: 0.4, animState: {currentAction: 'other', currentFrame: 2, timer: 0}},
    {id: 4, mainIndex: null, x: 845, y: 350, collected: false, bobOffset: 0.8, animState: {currentAction: 'other', currentFrame: 4, timer: 0}},
    {id: 5, mainIndex: null, x: 1560, y: 438, collected: false, bobOffset: 1.3, animState: {currentAction: 'other', currentFrame: 6, timer: 0}},
    {id: 6, mainIndex: null, x: 1925, y: 308, collected: false, bobOffset: 1.9, animState: {currentAction: 'other', currentFrame: 8, timer: 0}},
    {id: 7, mainIndex: null, x: 2470, y: 454, collected: false, bobOffset: 2.3, animState: {currentAction: 'other', currentFrame: 10, timer: 0}},
    {id: 8, mainIndex: null, x: 2745, y: 446, collected: false, bobOffset: 2.8, animState: {currentAction: 'other', currentFrame: 12, timer: 0}},
    {id: 9, mainIndex: null, x: 3630, y: 400, collected: false, bobOffset: 3.3, animState: {currentAction: 'other', currentFrame: 14, timer: 0}},
    {id: 10, mainIndex: null, x: 4230, y: 278, collected: false, bobOffset: 3.8, animState: {currentAction: 'other', currentFrame: 1, timer: 0}},
  ];

  return {
    time: 0,
    cameraX: 0,
    phase: 'playing',
    phaseTimer: 0,
    safeX: CLIMB_COURSE.spawnX,
    safeY: CLIMB_COURSE.spawnY,
    decks,
    ramps,
    moving,
    cementPads,
    stars,
    mainStarsCollected: [false, false, false],
    brawlers: createClimbBrawlers(),
    rampHazards: [],
    nextHazardId: 1,
    boulders: [],
    nextBoulderId: 1,
    boulderSpawnTimer: 0.9,
    boulderWarningTimer: 0,
    boulderRollSfxTimer: 0,
    towerAwakeProgress: 0,
    towerRumblePlayed: false,
    towerRoarPlayed: false,
    goldenPencil: {
      x: 2165,
      y: 260,
      collected: false,
      alreadyFound: hasGoldenPencil(WORLD2_LEVEL3_STAGE_ID),
    },
    localParticles: [],
  };
}

// ============================================================================
// UPDATE: CONSTRUCTION SITE CLIMB + BOULDER HILL + WAKING SKYSCRAPER FINALE
// ============================================================================

export function updateConstructionClimb(
  cc: ConstructionClimbState,
  w2: W2State,
  p: ClimbPlayerLike,
  input: ClimbInput,
  heroRenderer: SpriteRenderer,
  brawlerSlabRenderer: SpriteRenderer,
  brawlerPillarRenderer: SpriteRenderer,
  starRenderer: SpriteRenderer,
  canvasWidth: number,
  dt: number,
  hooks: ClimbHooks,
  hero: HeroKind = 'potato',
) {
  cc.time += dt;
  const cfg = hooks.config;

  // Tick local particles (dust, pebbles, splashes, sparkles, confetti)
  for (let i = cc.localParticles.length - 1; i >= 0; i--) {
    const pt = cc.localParticles[i];
    pt.life += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.shape === 'dust') {
      pt.vy -= 26 * dt;
      pt.vx *= Math.pow(0.28, dt);
    } else if (pt.shape === 'pebble' || pt.shape === 'splash') {
      pt.vy += 680 * dt;
      pt.rot += pt.vRot * dt;
    } else if (pt.shape === 'confetti') {
      pt.vy += 240 * dt;
      pt.rot += pt.vRot * dt;
    }
    if (pt.life >= pt.maxLife) cc.localParticles.splice(i, 1);
  }

  // Spring-update wet-cement bounce pads
  for (const pad of cc.cementPads) {
    if (pad.sfxCooldown > 0) pad.sfxCooldown = Math.max(0, pad.sfxCooldown - dt);
    pad.ripplePhase += dt * 4.0;
    const f = (0 - pad.squish) * 195 - pad.squishVel * 13;
    pad.squishVel += f * dt;
    pad.squish += pad.squishVel * dt;
  }

  // Animate uncollected stars
  for (const s of cc.stars) {
    if (!s.collected) {
      s.animState = starRenderer.getNextState(s.animState, dt);
    }
  }

  // --- SUMMIT ARRIVAL: WAKING SKYSCRAPER SEQUENCE (~3.05s) ---
  if (cc.phase === 'waking_tower') {
    cc.phaseTimer += dt;
    cc.towerAwakeProgress = clamp(cc.phaseTimer / 2.7, 0, 1);
    p.vx = 0;
    p.vy = 0;
    p.facing = 'right';
    p.y = approach(p.y, CLIMB_COURSE.hillEndY - p.h, 14, dt);
    p.squashX = approach(p.squashX, 1, 14, dt);
    p.squashY = approach(p.squashY, 1, 14, dt);
    if (p.animState.currentAction !== 'idle') {
      p.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
    }
    p.animState = heroRenderer.getNextState(p.animState, dt);

    // Frame giant towering background skyscraper dramatically behind the plaza!
    const targetCam = Math.max(0, CLIMB_COURSE.worldWidth - canvasWidth);
    cc.cameraX = approach(cc.cameraX, targetCam, 3.8, dt);

    if (!cc.towerRumblePlayed && cc.phaseTimer >= 0.12) {
      cc.towerRumblePlayed = true;
      hooks.playTowerRumble();
      hooks.onHitStop(0.01, 4.5, 1.35);
    }

    // Rising sketch dust drifting up behind the skyscraper foundation
    if (cc.phaseTimer < 2.2 && Math.random() < 0.6) {
      spawnLocal(
        cc,
        CLIMB_COURSE.hillEndX - 180 + Math.random() * 520,
        CLIMB_COURSE.hillEndY + 8,
        (Math.random() - 0.5) * 45,
        -55 - Math.random() * 75,
        10 + Math.random() * 8,
        '#e5dfd1',
        0.95,
        'dust',
      );
    }

    // Goofy waking creak + comic exclamation right as eyes pop open!
    if (!cc.towerRoarPlayed && cc.phaseTimer >= 1.85) {
      cc.towerRoarPlayed = true;
      hooks.playTowerWake();
      hooks.onHitStop(0.01, 6.5, 0.36);
    }

    if (cc.phaseTimer >= CLIMB_COURSE.wakingSequenceSec) {
      cc.phase = 'complete';
      cc.phaseTimer = 0;
      hooks.onScore(CLIMB_COURSE.goalScore);
      hooks.onStageClear?.(cc.brawlers.every((br) => br.phase === 'defeated'));
      hooks.playSummitFanfare();
      hooks.onPhaseChanged('complete');
      const colors = [
        THEME.starGold,
        THEME.heartCoral,
        '#4d9bb5',
        THEME.grassSage,
        '#f7b2c9',
      ];
      for (let i = 0; i < 30; i++) {
        const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
        const spd = 120 + Math.random() * 260;
        spawnLocal(
          cc,
          p.x + p.w * 0.5,
          p.y - 20,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 95,
          7 + Math.random() * 5,
          colors[i % colors.length],
          1.4,
          'confetti',
        );
      }
    }
    return;
  }

  if (cc.phase === 'complete') {
    if (p.animState.currentAction !== 'idle') {
      p.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
    }
    p.animState = heroRenderer.getNextState(p.animState, dt);
    return;
  }

  // --- 1. UPDATE SWAYING STEEL I-BEAM GIRDERS & CRANE HOOK PLATFORM ---
  for (const m of cc.moving) {
    const oldX = m.x;
    const oldY = m.y;
    const targetX = m.baseX + Math.sin(cc.time * m.freq + m.phase) * m.ampX;
    const targetY =
      m.baseY + Math.cos(cc.time * m.freq * 1.15 + m.phase) * m.ampY;
    m.x = targetX - m.w * 0.5;
    m.y = targetY - m.h * 0.5;
    m.deltaX = m.x - oldX;
    m.deltaY = m.y - oldY;
  }

  // --- 2. HERO PLATFORMING PHYSICS WITH SUBTLE PHASE 3 TRAITS ---
  const traits = HERO_TRAITS[hero];
  const coyoteWindow = input.usingTouch ? cfg.coyoteSec + 0.05 : cfg.coyoteSec;
  const bufferWindow = input.usingTouch ? cfg.bufferSec + 0.05 : cfg.bufferSec;
  const spawnPotatoLandingDust = (lx: number, ly: number) => {
    if (traits.extraLandingDust <= 0) return;
    for (let i = 0; i < traits.extraLandingDust; i++) {
      spawnLocal(
        cc,
        lx + (Math.random() - 0.5) * 44,
        ly - 2,
        (Math.random() - 0.5) * 145,
        -28 - Math.random() * 58,
        5 + Math.random() * 4.5,
        i % 2 === 0 ? '#d8cfbf' : '#7a7165',
        0.42 + Math.random() * 0.18,
        'dust',
      );
    }
  };

  if (p.isGrounded) p.coyoteTimer = 0;
  else p.coyoteTimer += dt;
  if (input.jumpJustPressed) p.jumpBufferTimer = bufferWindow;
  else if (p.jumpBufferTimer > 0) {
    p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
  }

  if (p.hurtTimer <= 0) {
    if (Math.abs(input.moveAxis) > 0.01) {
      const targetVx = input.moveAxis * cfg.maxSpeedX * traits.maxSpeedMult;
      const reversing =
        p.isGrounded &&
        Math.sign(input.moveAxis) !== Math.sign(p.vx) &&
        Math.abs(p.vx) > 65;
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

  if (
    p.jumpBufferTimer > 0 &&
    p.coyoteTimer <= coyoteWindow &&
    p.hurtTimer <= 0.15
  ) {
    p.vy = cfg.jumpForce;
    p.isGrounded = false;
    p.coyoteTimer = coyoteWindow + 1;
    p.jumpBufferTimer = 0;
    p.squashX = 0.8;
    p.squashY = 1.24;
    hooks.playJump();
  }
  if (input.jumpJustReleased && p.vy < -140 && p.superBounceGraceTimer <= 0) {
    p.vy *= cfg.jumpCut;
  }

  let grav = cfg.gravityFalling;
  if (p.vy < 0) {
    grav =
      Math.abs(p.vy) < cfg.apexThreshold ? cfg.gravityApex : cfg.gravityRising;
  } else if (Math.abs(p.vy) < cfg.apexThreshold) {
    grav = cfg.gravityApex;
  } else if (input.jumpHeld) {
    grav = cfg.gravityFalling * traits.fallHoldGravityMult;
  }
  p.vy = Math.min(cfg.maxFallSpeed, p.vy + grav * dt);

  const prevBottom = p.y + p.h;
  const wasGrounded = p.isGrounded;
  const prevVy = p.vy;
  p.x = clamp(p.x + p.vx * dt, 38, CLIMB_COURSE.worldWidth - p.w - 38);
  p.y += p.vy * dt;
  p.isGrounded = false;

  // --- 3. COLLISIONS: Wet-Cement Pads -> Moving Girders/Hooks -> Ramps -> Decks -> Boulder Hill ---
  if (p.vy >= 0) {
    // 3a. Wet-cement bounce pads (playLilyPadBoing strictly once per bounce!)
    for (const pad of cc.cementPads) {
      const withinX = p.x + p.w - 8 > pad.x && p.x + 8 < pad.x + pad.w;
      if (withinX && prevBottom <= pad.y + 30 && p.y + p.h >= pad.y) {
        p.y = pad.y - p.h;
        p.vy = pad.bounceVel;
        p.superBounceGraceTimer = 0.24;
        p.isGrounded = false;
        p.squashX = 0.74;
        p.squashY = 1.34;
        pad.squishVel = 315;
        if (pad.sfxCooldown <= 0) {
          pad.sfxCooldown = 0.14;
          hooks.playCementBoing();
        }
        // Wet cement splash droplets & tiny sparkles!
        for (let i = 0; i < 10; i++) {
          spawnLocal(
            cc,
            pad.x + pad.w * (0.15 + Math.random() * 0.7),
            pad.y + 4,
            (Math.random() - 0.5) * 190,
            -120 - Math.random() * 190,
            5 + Math.random() * 4,
            i % 3 === 0 ? '#fff6cc' : '#a9aeb2',
            0.55,
            'splash',
          );
        }
        break;
      }
    }

    // 3b. Swaying steel I-beam girders & crane hook (smoothly carries hero by delta!)
    if (!p.isGrounded && p.vy >= 0) {
      for (const m of cc.moving) {
        const withinX = p.x + p.w - 8 > m.x && p.x + 8 < m.x + m.w;
        const tol = 24 + Math.max(0, -m.deltaY);
        if (
          withinX &&
          prevBottom <= m.y + tol &&
          p.y + p.h >= m.y - Math.abs(m.deltaY) - 6
        ) {
          p.y = m.y - p.h;
          p.x = clamp(p.x + m.deltaX, 38, CLIMB_COURSE.worldWidth - p.w - 38);
          if (!wasGrounded && prevVy > 160) {
            p.squashX = 1.2;
            p.squashY = 0.82;
            spawnPotatoLandingDust(p.x + p.w * 0.5, m.y);
            playLandingThud(m.kind === 'crane_hook' ? 'wood' : 'concrete');
            hooks.playLanding();
          }
          p.vy = 0;
          p.isGrounded = true;
          if (!wasGrounded) hooks.onPlayerLand?.();
          break;
        }
      }
    }

    // 3c. Slanted wooden ramp decks
    const pCenterX = p.x + p.w * 0.5;
    if (!p.isGrounded && p.vy >= 0) {
      for (const ramp of cc.ramps) {
        if (pCenterX >= ramp.x1 - 10 && pCenterX <= ramp.x2 + 10) {
          const ry = getRampSurfaceY(ramp, pCenterX);
          const stickTol = wasGrounded ? 20 : 0;
          if (prevBottom <= ry + 26 + stickTol && p.y + p.h >= ry - stickTol) {
            p.y = ry - p.h;
            if (!wasGrounded && prevVy > 160) {
              p.squashX = 1.2;
              p.squashY = 0.82;
              spawnPotatoLandingDust(p.x + p.w * 0.5, ry);
              playLandingThud('wood');
              hooks.playLanding();
            }
            p.vy = 0;
            p.isGrounded = true;
            if (!wasGrounded) hooks.onPlayerLand?.();
            break;
          }
        }
      }
    }

    // 3d. Static decks (entrance, scaffolds, cinder blocks, Boulder Hill alcoves, summit plaza)
    if (!p.isGrounded && p.vy >= 0) {
      for (const d of cc.decks) {
        const withinX = p.x + p.w - 8 > d.x && p.x + 8 < d.x + d.w;
        if (withinX && prevBottom <= d.y + 24 && p.y + p.h >= d.y) {
          p.y = d.y - p.h;
          if (!wasGrounded && prevVy > 160) {
            p.squashX = 1.22;
            p.squashY = 0.8;
            spawnPotatoLandingDust(p.x + p.w * 0.5, d.y);
            playLandingThud(
              d.style === 'scaffold' || d.style === 'alcove'
                ? 'wood'
                : 'concrete',
            );
            hooks.playLanding();
          }
          p.vy = 0;
          p.isGrounded = true;
          if (!wasGrounded) hooks.onPlayerLand?.();
          if (d.isCheckpoint && d.x + 48 >= cc.safeX - 24) {
            cc.safeX = clamp(p.x, d.x + 28, d.x + d.w - p.w - 28);
            cc.safeY = d.y - p.h;
          }
          break;
        }
      }
    }

    // 3e. Boulder Hill steady rocky slope surface
    if (
      !p.isGrounded &&
      p.vy >= 0 &&
      pCenterX >= CLIMB_COURSE.hillStartX - 10 &&
      pCenterX <= CLIMB_COURSE.hillEndX + 12
    ) {
      const hy = getBoulderHillY(pCenterX);
      const stickTol = wasGrounded ? 22 : 6;
      if (p.y + p.h >= hy - stickTol) {
        if (!wasGrounded && prevVy > 160) {
          p.squashX = 1.22;
          p.squashY = 0.8;
          spawnPotatoLandingDust(p.x + p.w * 0.5, hy);
          playLandingThud('ground');
          hooks.playLanding();
        }
        p.y = hy - p.h;
        p.vy = 0;
        p.isGrounded = true;
        if (!wasGrounded) hooks.onPlayerLand?.();
      }
    }
  }

  // --- 4. FAIR FALL RECOVERY (costs 1 heart, respawns on last checkpoint ledge!) ---
  if (p.y > CLIMB_COURSE.fallHazardY) {
    hooks.playBonk();
    const stillAlive = hooks.onFallLoseHeart();
    if (!stillAlive) return;
    p.x = cc.safeX;
    p.y = cc.safeY - 12;
    p.vx = 0;
    p.vy = -120;
    p.isGrounded = false;
    p.invulnTimer = 1.85;
    p.hurtTimer = 0.25;
    w2.texts.push({
      x: p.x + p.w * 0.5,
      y: p.y - 26,
      vy: -48,
      text: 'Oops!',
      color: '#c94139',
      life: 0,
      maxLife: 0.9,
    });
    return;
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

  // --- 5. COLLECTIBLE STARS (3 main HUD stars + bonus high/low path stars!) ---
  const starPad = input.assistOn ? 20 : 10;
  for (const s of cc.stars) {
    if (s.collected) continue;
    if (
      rectsOverlap(
        p.x,
        p.y,
        p.w,
        p.h,
        s.x - 28 - starPad,
        s.y - 28 - starPad,
        56 + starPad * 2,
        56 + starPad * 2,
      )
    ) {
      s.collected = true;
      if (s.mainIndex !== null) {
        cc.mainStarsCollected[s.mainIndex] = true;
        const count = cc.mainStarsCollected.filter(Boolean).length;
        hooks.playStar(count - 1);
        playStarSparkle(count - 1);
        hooks.onScore(CLIMB_COURSE.mainStarScore);
        hooks.onStarsChanged([
          ...cc.mainStarsCollected,
        ] as [boolean, boolean, boolean]);
        w2.texts.push({
          x: s.x,
          y: s.y - 24,
          vy: -56,
          text: `+${CLIMB_COURSE.mainStarScore}`,
          color: '#b87a00',
          life: 0,
          maxLife: 0.95,
        });
      } else {
        const bonusIdx =
          cc.stars.filter((st) => st.collected && st.mainIndex === null).length -
          1;
        hooks.playStar(bonusIdx % 3);
        playStarSparkle(bonusIdx);
        hooks.onScore(CLIMB_COURSE.bonusStarScore);
        w2.texts.push({
          x: s.x,
          y: s.y - 20,
          vy: -52,
          text: `+${CLIMB_COURSE.bonusStarScore}`,
          color: '#c98e00',
          life: 0,
          maxLife: 0.72,
        });
      }
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10;
        spawnLocal(
          cc,
          s.x,
          s.y,
          Math.cos(ang) * 145,
          Math.sin(ang) * 145 - 40,
          6,
          i % 2 === 0 ? THEME.starGold : '#fff6cc',
          0.52,
          'spark',
        );
      }
      hooks.onStarCollected?.(s.x, s.y);
    }
  }

  // --- 5b. HIDDEN GOLDEN SKETCH PENCIL ('world2_level3') ---
  const gp = cc.goldenPencil;
  if (
    !gp.collected &&
    rectsOverlap(p.x, p.y, p.w, p.h, gp.x - 34, gp.y - 34, 68, 68)
  ) {
    gp.collected = true;
    gp.alreadyFound = true;
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18;
      spawnLocal(
        cc,
        gp.x,
        gp.y,
        Math.cos(ang) * (105 + Math.random() * 80),
        Math.sin(ang) * (105 + Math.random() * 80) - 55,
        7 + Math.random() * 4,
        i % 2 === 0 ? THEME.starGold : '#fff6cc',
        0.68,
        'spark',
      );
    }
    hooks.onGoldenPencilCollected?.(gp.x, gp.y);
  }

  // --- 6. BUILDING MATERIAL BRAWLERS (3 HP each, exact combat feel & voices!) ---
  const pCenterX = p.x + p.w * 0.5;
  let defeatedCount = 0;
  for (const b of cc.brawlers) {
    if (b.phase === 'defeated') {
      defeatedCount += 1;
      continue;
    }
    const bRenderer =
      b.kind === 'slab' ? brawlerSlabRenderer : brawlerPillarRenderer;
    b.phaseTimer += dt;
    b.wobblePhase += dt;
    if (b.stompInvulnTimer > 0) {
      b.stompInvulnTimer = Math.max(0, b.stompInvulnTimer - dt);
    }
    if (b.hitFlashTimer > 0) {
      b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);
    }

    const bCenterX = b.x + b.hitW * 0.5;
    const bCenterY = b.y + b.hitH * 0.5;
    const dx = pCenterX - bCenterX;
    const dist = Math.abs(dx);
    const dirToHero = dx >= 0 ? 1 : -1;

    if (b.phase === 'walk') {
      if (dist <= b.attackRange && Math.abs(p.y + p.h - b.groundY) < 95) {
        b.phase = 'windup';
        b.phaseTimer = 0;
        b.vx = 0;
        b.facing = dirToHero >= 0 ? 'right' : 'left';
        b.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
      } else {
        const patrolTarget =
          Math.abs(p.y + p.h - b.groundY) < 120 && dist < 340
            ? dirToHero
            : b.facing === 'right'
              ? 1
              : -1;
        b.vx = patrolTarget * b.walkSpeed * (input.assistOn ? 0.85 : 1.0);
        b.x += b.vx * dt;
        if (b.x <= b.patrolMinX) {
          b.x = b.patrolMinX;
          b.facing = 'right';
        } else if (b.x + b.hitW >= b.patrolMaxX) {
          b.x = b.patrolMaxX - b.hitW;
          b.facing = 'left';
        } else if (Math.abs(p.y + p.h - b.groundY) < 120 && dist < 340) {
          b.facing = dirToHero >= 0 ? 'right' : 'left';
        }
        if (b.animState.currentAction !== 'walk') {
          b.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
        }
        b.animState = bRenderer.getNextState(b.animState, dt);
      }
    } else if (b.phase === 'windup') {
      b.facing = dirToHero >= 0 ? 'right' : 'left';
      b.animState = bRenderer.getNextState(b.animState, dt);
      if (b.phaseTimer >= (input.assistOn ? 0.68 : 0.56)) {
        b.phase = 'attack';
        b.phaseTimer = 0;
        b.vx = (b.facing === 'right' ? 1 : -1) * (input.assistOn ? 124 : 146);
        b.animState = {currentAction: 'attack', currentFrame: 0, timer: 0};
      }
    } else if (b.phase === 'attack') {
      b.x = clamp(b.x + b.vx * dt, b.patrolMinX, b.patrolMaxX - b.hitW);
      b.vx *= Math.pow(0.25, dt);
      b.animState = bRenderer.getNextState(b.animState, dt);
      if (b.phaseTimer >= 0.56) {
        b.phase = 'recover';
        b.phaseTimer = 0;
        b.vx = 0;
        b.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
      }
    } else if (b.phase === 'recover') {
      b.animState = bRenderer.getNextState(b.animState, dt);
      if (b.phaseTimer >= 0.48) {
        b.phase = 'walk';
        b.phaseTimer = 0;
        b.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
      }
    } else if (b.phase === 'hurt') {
      b.x = clamp(b.x + b.vx * dt, b.patrolMinX, b.patrolMaxX - b.hitW);
      b.vx *= Math.pow(0.08, dt);
      b.animState = bRenderer.getNextState(b.animState, dt);
      if (b.phaseTimer >= 0.44) {
        b.phase = 'walk';
        b.phaseTimer = 0;
        b.vx = 0;
        b.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
      }
    }

    b.y = b.groundY - b.hitH;

    const attackPad =
      b.phase === 'attack'
        ? b.facing === 'left'
          ? {x: b.x - 22, w: b.hitW + 22}
          : {x: b.x, w: b.hitW + 22}
        : {x: b.x, w: b.hitW};

    if (
      rectsOverlap(p.x, p.y, p.w, p.h, attackPad.x, b.y, attackPad.w, b.hitH)
    ) {
      const pCurBottom = p.y + p.h;
      const stompTol = input.assistOn ? 0.45 : 0.35;
      const isStomp =
        p.vy >= -45 && pCurBottom <= bCenterY + b.hitH * (stompTol - 0.14);

      if (isStomp && b.stompInvulnTimer <= 0) {
        b.hp = Math.max(0, b.hp - 1);
        b.stompInvulnTimer = 0.42;
        b.hitFlashTimer = 0.28;
        b.vx = (pCenterX <= bCenterX ? 1 : -1) * 145;
        hooks.onHitStop(
          0.045,
          (input.jumpHeld ? 6.5 : 5) + traits.toughStompShakeAmp,
          input.jumpHeld ? 0.2 : 0.16,
        );

        p.y = b.y - p.h;
        p.isGrounded = false;
        hooks.playStomp();
        playConcreteCrunch(b.hp === 0 ? 1.0 : 0.78);

        w2.poofs.push({
          x: bCenterX,
          y: bCenterY - 8,
          age: 0,
          maxAge: 0.6,
          scale: b.hp === 0 ? 1.28 : 0.95,
          animState: {currentAction: 'other', currentFrame: 0, timer: 0},
        });
        for (let i = 0; i < (b.hp === 0 ? 16 : 8); i++) {
          const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
          const spd = 90 + Math.random() * 180;
          spawnLocal(
            cc,
            bCenterX,
            bCenterY,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd - 65,
            6 + Math.random() * 5,
            i % 2 === 0 ? '#a8a6a1' : '#dcd4c4',
            0.65,
            'dust',
          );
        }

        const isLastKill =
          b.hp === 0 && defeatedCount + 1 >= cc.brawlers.length;
        hooks.onHeroStompVoice(isLastKill);

        if (b.hp <= 0) {
          b.phase = 'defeated';
          defeatedCount += 1;
          hooks.onScore(cfg.scorePerStomp);
          hooks.onBrawlerDefeated?.(b, bCenterX, bCenterY, wasGrounded);
          w2.texts.push({
            x: bCenterX,
            y: b.y - 24,
            vy: -58,
            text: 'CRUMBLE!',
            color: '#6b655c',
            life: 0,
            maxLife: 1.0,
          });
        } else {
          b.phase = 'hurt';
          b.phaseTimer = 0;
          b.animState = {currentAction: 'hurt', currentFrame: 0, timer: 0};
          w2.texts.push({
            x: bCenterX,
            y: b.y - 20,
            vy: -54,
            text: `${b.hp} HP`,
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
      } else if (!isStomp && b.phase !== 'hurt' && p.invulnTimer <= 0) {
        hooks.onPlayerHurt(bCenterX);
        return;
      }
    }
  }
  hooks.onBrawlersChanged(defeatedCount);

  // --- 7. ROLLING BARRELS & BOUNCING HARDHATS ON SLANTED RAMPS ---
  for (const ramp of cc.ramps) {
    // Only spawn hazards when camera is reasonably close to keep playfield lively & clean
    const nearCam = ramp.x2 > cc.cameraX - 180 && ramp.x1 < cc.cameraX + canvasWidth + 240;
    if (!nearCam) continue;
    ramp.spawnTimer -= dt;
    if (ramp.spawnTimer <= 0) {
      ramp.spawnTimer = ramp.spawnInterval * (input.assistOn ? 1.2 : 1.0);
      cc.rampHazards.push({
        id: cc.nextHazardId++,
        rampId: ramp.id,
        kind: ramp.hazardKind,
        x: ramp.x2 - 14,
        y: ramp.y2 - 20,
        radius: ramp.hazardKind === 'barrel' ? 20 : 18,
        vx: ramp.hazardKind === 'barrel' ? -155 : -138,
        vy: 0,
        rot: 0,
        hopPhase: 0,
      });
    }
  }

  for (let i = cc.rampHazards.length - 1; i >= 0; i--) {
    const hz = cc.rampHazards[i];
    const ramp = cc.ramps.find((r) => r.id === hz.rampId);
    if (!ramp) {
      cc.rampHazards.splice(i, 1);
      continue;
    }
    hz.x += hz.vx * dt;
    hz.rot -= dt * (hz.kind === 'barrel' ? 6.5 : 3.2);
    if (hz.kind === 'barrel') {
      hz.y = getRampSurfaceY(ramp, hz.x) - hz.radius;
    } else {
      // Cheerful bouncing yellow construction hardhat!
      hz.hopPhase += dt * 7.2;
      const bounceOffset = Math.abs(Math.sin(hz.hopPhase)) * 34;
      hz.y = getRampSurfaceY(ramp, hz.x) - hz.radius - bounceOffset;
    }
    if (hz.x < ramp.x1 - 24) {
      for (let k = 0; k < 5; k++) {
        spawnLocal(
          cc,
          hz.x + 10,
          hz.y,
          (Math.random() - 0.5) * 90,
          -40 - Math.random() * 60,
          5 + Math.random() * 4,
          hz.kind === 'barrel' ? '#e59a55' : '#f7d458',
          0.45,
          'dust',
        );
      }
      cc.rampHazards.splice(i, 1);
      continue;
    }
    // Fair side-bump hazard collision (ZERO stomp/defeat voice trigger!)
    const hitPad = 4;
    if (
      p.invulnTimer <= 0 &&
      rectsOverlap(
        p.x + 6,
        p.y + 6,
        p.w - 12,
        p.h - 10,
        hz.x - hz.radius + hitPad,
        hz.y - hz.radius + hitPad,
        hz.radius * 2 - hitPad * 2,
        hz.radius * 2 - hitPad * 2,
      )
    ) {
      hooks.onPlayerHurt(hz.x);
      return;
    }
  }

  // --- 8. BOULDER HILL FINALE: WARNING RUMBLE + ROLLING LUMPY BOULDERS ---
  const heroNearHill = pCenterX >= 2960 && pCenterX < CLIMB_COURSE.summitTriggerX;
  if (heroNearHill) {
    if (cc.boulderWarningTimer > 0) {
      cc.boulderWarningTimer -= dt;
      // Puff warning dirt dust at the crest before rolling down!
      if (Math.random() < 0.45) {
        spawnLocal(
          cc,
          CLIMB_COURSE.boulderSpawnX - 6 + (Math.random() - 0.5) * 28,
          CLIMB_COURSE.hillEndY - 8,
          -35 - Math.random() * 45,
          -45 - Math.random() * 75,
          7 + Math.random() * 5,
          '#c9bfb0',
          0.55,
          'dust',
        );
      }
      if (cc.boulderWarningTimer <= 0) {
        const radius = 28 + Math.random() * 6;
        cc.boulders.push({
          id: cc.nextBoulderId++,
          x: CLIMB_COURSE.boulderSpawnX,
          y: CLIMB_COURSE.hillEndY - radius,
          r: radius,
          vx: -(245 + Math.random() * 55) * (input.assistOn ? 0.86 : 1.0),
          rot: 0,
          seed: Math.random() * 100,
          dustTimer: 0.08,
        });
        const spawnDist = Math.abs(CLIMB_COURSE.boulderSpawnX - pCenterX);
        playBoulderRoll(clamp(1 - spawnDist / 1200, 0.35, 1.0));
        cc.boulderRollSfxTimer = 0.48;
        cc.boulderSpawnTimer =
          CLIMB_COURSE.boulderSpawnIntervalMin +
          Math.random() *
            (CLIMB_COURSE.boulderSpawnIntervalMax -
              CLIMB_COURSE.boulderSpawnIntervalMin);
        if (input.assistOn) cc.boulderSpawnTimer += 0.45;
      }
    } else {
      cc.boulderSpawnTimer -= dt;
      if (cc.boulderSpawnTimer <= 0) {
        cc.boulderWarningTimer = CLIMB_COURSE.boulderWarnSec;
        hooks.onHitStop(0.0, 2.2, 0.22);
      }
    }
  }

  if (cc.boulders.length > 0 && heroNearHill) {
    cc.boulderRollSfxTimer -= dt;
    if (cc.boulderRollSfxTimer <= 0) {
      let minDist = Infinity;
      for (const bl of cc.boulders) {
        minDist = Math.min(minDist, Math.abs(bl.x - pCenterX));
      }
      if (minDist < 960) {
        playBoulderRoll(clamp(1 - minDist / 960, 0.25, 0.88));
      }
      cc.boulderRollSfxTimer = 0.46;
    }
  }

  for (let i = cc.boulders.length - 1; i >= 0; i--) {
    const bl = cc.boulders[i];
    bl.x += bl.vx * dt;
    bl.rot += (bl.vx / Math.max(12, bl.r)) * dt;
    bl.y = getBoulderHillY(bl.x) - bl.r;
    bl.dustTimer -= dt;
    if (bl.dustTimer <= 0) {
      bl.dustTimer = 0.09;
      spawnLocal(
        cc,
        bl.x + 8,
        bl.y + bl.r - 4,
        25 + Math.random() * 45,
        -25 - Math.random() * 45,
        5 + Math.random() * 5,
        '#c2b49a',
        0.48,
        'dust',
      );
      if (Math.random() < 0.55) {
        spawnLocal(
          cc,
          bl.x + 6,
          bl.y + bl.r - 4,
          40 + Math.random() * 80,
          -120 - Math.random() * 110,
          4 + Math.random() * 3.5,
          '#7a7266',
          0.52,
          'pebble',
        );
      }
    }
    if (bl.x < CLIMB_COURSE.hillStartX - 36) {
      for (let k = 0; k < 10; k++) {
        spawnLocal(
          cc,
          bl.x + 12,
          bl.y + 8,
          (Math.random() - 0.5) * 140,
          -80 - Math.random() * 110,
          5 + Math.random() * 5,
          k % 2 === 0 ? '#a89f92' : '#7a7266',
          0.55,
          'pebble',
        );
      }
      cc.boulders.splice(i, 1);
      continue;
    }

    // Generous circular hitbox so dodging leaps feel crisp & fair
    const cx = clamp(bl.x, p.x + 6, p.x + p.w - 6);
    const cy = clamp(bl.y, p.y + 6, p.y + p.h - 6);
    const d2 = (bl.x - cx) * (bl.x - cx) + (bl.y - cy) * (bl.y - cy);
    const safeR = bl.r * 0.78;
    if (p.invulnTimer <= 0 && d2 < safeR * safeR) {
      hooks.onPlayerHurt(bl.x);
      return;
    }
  }

  // --- 9. SUMMIT ARRIVAL: CROSS ONTO CONCRETE PLAZA -> WAKE SKYSCRAPER! ---
  if (
    pCenterX >= CLIMB_COURSE.summitTriggerX &&
    p.y + p.h <= CLIMB_COURSE.hillEndY + 26
  ) {
    // Clear/shatter all active rolling boulders into playful dust puffs!
    for (const bl of cc.boulders) {
      for (let k = 0; k < 10; k++) {
        spawnLocal(
          cc,
          bl.x,
          bl.y,
          (Math.random() - 0.5) * 180,
          -90 - Math.random() * 140,
          6 + Math.random() * 5,
          k % 2 === 0 ? '#b6aba0' : '#7e766b',
          0.65,
          'pebble',
        );
      }
    }
    cc.boulders = [];
    cc.boulderWarningTimer = 0;
    cc.rampHazards = [];
    cc.phase = 'waking_tower';
    cc.phaseTimer = 0;
    cc.towerAwakeProgress = 0;
    p.vx = 0;
    p.vy = 0;
    hooks.onPhaseChanged('waking_tower');
    return;
  }

  // --- 10. SMOOTH FORWARD-LOOKING CAMERA ---
  const lead = p.facing === 'right' ? 145 : -75;
  const targetCam = clamp(
    p.x - canvasWidth * 0.36 + lead,
    0,
    Math.max(0, CLIMB_COURSE.worldWidth - canvasWidth),
  );
  cc.cameraX = approach(cc.cameraX, targetCam, 6.2, dt);
}

// ============================================================================
// RENDERING: LINED-NOTEBOOK SKY, CRANES, FENCE, SCAFFOLDS, BOULDER HILL, TOWER
// ============================================================================

function drawConstructionBackdrop(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm cream/ivory ruled lined-notebook sketchbook sky
  const sky = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  sky.addColorStop(0, '#dae9f2');
  sky.addColorStop(0.56, '#f6f0e1');
  sky.addColorStop(1, '#faf2df');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Faint pale-blue horizontal ruled guidelines
  ctx.strokeStyle = 'rgba(128, 170, 204, 0.22)';
  ctx.lineWidth = 1.1;
  for (let y = 76; y < canvasHeight; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvasWidth, y);
    ctx.stroke();
  }

  // Soft drifting sketched clouds
  for (let i = 0; i < 6; i++) {
    const span = canvasWidth + 320;
    const cx =
      (((i * 305 + 115 - cameraX * 0.14 + time * 8.5) % span) + span) % span -
      160;
    const cy = 92 + (i % 3) * 56;
    const r = 24 + (i % 2) * 8;
    ctx.fillStyle = 'rgba(255, 252, 244, 0.88)';
    ctx.strokeStyle = 'rgba(62, 58, 52, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - r * 0.82, cy + 4, r * 0.65, Math.PI * 0.85, Math.PI * 2.05);
    ctx.arc(cx, cy - 5, r * 0.92, Math.PI * 0.95, Math.PI * 2.05);
    ctx.arc(cx + r * 0.86, cy + 4, r * 0.7, Math.PI * 1.05, Math.PI * 2.15);
    ctx.quadraticCurveTo(cx, cy + r * 0.68, cx - r * 1.35, cy + r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Distant desaturated city skyline silhouettes (parallax 0.22)
  const parX = -(cameraX * 0.22) % 960;
  const towers = [
    {x: 0, w: 140, h: 255, col: '#d4dde3'},
    {x: 132, w: 120, h: 335, col: '#c7d2da'},
    {x: 245, w: 162, h: 215, col: '#e3dacb'},
    {x: 400, w: 142, h: 365, col: '#ccd6dd'},
    {x: 535, w: 148, h: 268, col: '#e0d6c6'},
    {x: 678, w: 150, h: 315, col: '#cad5dc'},
    {x: 822, w: 130, h: 240, col: '#e2d8c9'},
  ];
  for (let rep = -1; rep <= 2; rep++) {
    const base = parX + rep * 960;
    for (const t of towers) {
      const tx = base + t.x;
      if (tx + t.w < -60 || tx > canvasWidth + 60) continue;
      const ty = canvasHeight - 60 - t.h;
      ctx.fillStyle = t.col;
      ctx.strokeStyle = 'rgba(58, 56, 54, 0.30)';
      ctx.lineWidth = 1.9;
      ctx.fillRect(tx, ty, t.w, t.h + 70);
      ctx.strokeRect(tx, ty, t.w, t.h + 70);
      const rows = Math.floor(t.h / 48);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillStyle =
            (r * 3 + c + t.x) % 4 === 0
              ? 'rgba(255, 232, 152, 0.52)'
              : 'rgba(130, 146, 160, 0.16)';
          ctx.fillRect(tx + 20 + c * 32, ty + 18 + r * 38, 14, 18);
        }
      }
    }
  }

  // Soft lower construction dust mist
  const mist = ctx.createLinearGradient(0, canvasHeight - 135, 0, canvasHeight);
  mist.addColorStop(0, 'rgba(235, 224, 200, 0)');
  mist.addColorStop(1, 'rgba(148, 138, 120, 0.45)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, canvasHeight - 135, canvasWidth, 135);

  ctx.restore();
}

function drawYellowCrane(
  ctx: CanvasRenderingContext2D,
  worldX: number,
  topY: number,
  armDir: 1 | -1,
  armLen: number,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  const sx = worldX - cameraX;
  if (sx < -armLen - 160 || sx > canvasWidth + armLen + 160) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const mastW = 34;

  // Vertical lattice mast
  ctx.fillStyle = 'rgba(242, 201, 76, 0.72)';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.fillRect(sx - mastW * 0.5, topY, mastW, canvasHeight - topY + 20);
  ctx.strokeRect(sx - mastW * 0.5, topY, mastW, canvasHeight - topY + 20);

  // Diagonal X-bracing down the yellow mast
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.65)';
  ctx.lineWidth = 2.1;
  for (let y = topY; y < canvasHeight; y += 36) {
    ctx.beginPath();
    ctx.moveTo(sx - mastW * 0.5, y);
    ctx.lineTo(sx + mastW * 0.5, y + 36);
    ctx.moveTo(sx + mastW * 0.5, y);
    ctx.lineTo(sx - mastW * 0.5, y + 36);
    ctx.stroke();
  }

  // Operator cab
  ctx.fillStyle = '#f2c94c';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.fillRect(sx - 20, topY + 28, 42, 34);
  ctx.strokeRect(sx - 20, topY + 28, 42, 34);
  ctx.fillStyle = '#c9e4f2';
  ctx.fillRect(sx + (armDir > 0 ? 4 : -14), topY + 34, 14, 16);
  ctx.strokeRect(sx + (armDir > 0 ? 4 : -14), topY + 34, 14, 16);

  // Horizontal jib boom + counterweight
  const jibY = topY + 12;
  const counterLen = 84;
  ctx.fillStyle = '#f2c94c';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  const startX = armDir > 0 ? sx - counterLen : sx - armLen;
  const totalW = armLen + counterLen;
  ctx.fillRect(startX, jibY, totalW, 20);
  ctx.strokeRect(startX, jibY, totalW, 20);

  for (let x = startX; x < startX + totalW - 22; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, jibY);
    ctx.lineTo(x + 26, jibY + 20);
    ctx.moveTo(x + 26, jibY);
    ctx.lineTo(x, jibY + 20);
    ctx.stroke();
  }

  // Concrete counterweight block
  const cwX = armDir > 0 ? sx - counterLen - 6 : sx + counterLen - 34;
  ctx.fillStyle = '#a8aeb3';
  ctx.fillRect(cwX, jibY + 12, 40, 26);
  ctx.strokeRect(cwX, jibY + 12, 40, 26);

  // Peak apex triangle + suspension cables
  ctx.beginPath();
  ctx.moveTo(sx - 18, jibY);
  ctx.lineTo(sx, topY - 42);
  ctx.lineTo(sx + 18, jibY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(45,40,34,0.5)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(sx, topY - 42);
  ctx.lineTo(sx + armDir * armLen * 0.72, jibY);
  ctx.moveTo(sx, topY - 42);
  ctx.lineTo(sx - armDir * counterLen * 0.85, jibY);
  ctx.stroke();

  // Decorative gently swaying hook cable at far jib tip
  const hx = sx + armDir * (armLen - 40);
  const sway = Math.sin(time * 1.6 + worldX * 0.01) * 10;
  ctx.strokeStyle = 'rgba(45,40,34,0.6)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(hx, jibY + 20);
  ctx.lineTo(hx + sway, jibY + 112);
  ctx.stroke();
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(hx + sway, jibY + 122, 9, -Math.PI * 0.5, Math.PI * 0.95);
  ctx.stroke();

  ctx.restore();
}

function drawEntranceGateAndFlagNod(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  time: number,
) {
  const gx = 0 - cameraX;
  if (gx > 640 || gx + 540 < 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const gy = 590;

  // Tiny checkered finish-flag nod to Onion Jim's Street Race on far left!
  const fx = gx + 68;
  ctx.strokeStyle = '#6c5a46';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(fx, gy);
  ctx.lineTo(fx, gy - 98);
  ctx.stroke();
  const fw = 52;
  const fh = 32;
  const fy = gy - 96;
  ctx.save();
  ctx.translate(fx + 2, fy);
  ctx.rotate(Math.sin(time * 4.5) * 0.06);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#2d2822' : '#fffaf0';
      ctx.fillRect(c * (fw / 4), r * (fh / 2), fw / 4, fh / 2);
    }
  }
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(0, 0, fw, fh);
  ctx.restore();

  // Chain-link construction site fence + open gateway behind hero spawn
  const fenceX = gx + 120;
  const fenceW = 240;
  const fenceH = 112;
  const topY = gy - fenceH;
  ctx.strokeStyle = 'rgba(72, 76, 80, 0.55)';
  ctx.lineWidth = 1.6;
  for (let x = fenceX; x < fenceX + fenceW; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + 22, gy);
    ctx.moveTo(x + 22, topY);
    ctx.lineTo(x, gy);
    ctx.stroke();
  }
  // Steel frame rails & posts
  ctx.strokeStyle = '#5a6066';
  ctx.lineWidth = 4;
  ctx.strokeRect(fenceX, topY, fenceW, fenceH);

  // Cute yellow diamond construction sign
  const sx = gx + 310;
  const sy = gy - 115;
  ctx.strokeStyle = '#5a6066';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sx, gy);
  ctx.lineTo(sx, sy + 20);
  ctx.stroke();
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#f7c948';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.fillRect(-20, -20, 40, 40);
  ctx.strokeRect(-20, -20, 40, 40);
  ctx.restore();
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 18px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲', sx, sy + 1);

  ctx.restore();
}

function drawClimbDeck(
  ctx: CanvasRenderingContext2D,
  d: ClimbDeck,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  const sx = d.x - cameraX;
  if (sx + d.w < -60 || sx > canvasWidth + 60) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (d.style === 'scaffold' || d.style === 'alcove') {
    // Steel/wooden legs with diagonal X-bracing down below deck
    const legs = d.style === 'alcove' ? 2 : Math.max(2, Math.floor(d.w / 145) + 1);
    ctx.strokeStyle = '#6c5a46';
    ctx.lineWidth = 4.6;
    const stepX = d.w / (legs - 1);
    for (let i = 0; i < legs; i++) {
      const lx = sx + (i === 0 ? 18 : i === legs - 1 ? d.w - 18 : i * stepX);
      ctx.beginPath();
      ctx.moveTo(lx, d.y + d.h - 2);
      ctx.lineTo(lx, canvasHeight + 40);
      ctx.stroke();
    }
    if (d.style === 'scaffold') {
      ctx.strokeStyle = 'rgba(108, 90, 70, 0.52)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < legs - 1; i++) {
        const bx0 = sx + (i === 0 ? 18 : i * stepX);
        const bx1 = sx + (i + 1 === legs - 1 ? d.w - 18 : (i + 1) * stepX);
        for (let by = d.y + d.h; by < canvasHeight; by += 86) {
          ctx.beginPath();
          ctx.moveTo(bx0, by);
          ctx.lineTo(bx1, by + 86);
          ctx.moveTo(bx1, by);
          ctx.lineTo(bx0, by + 86);
          ctx.stroke();
        }
      }
    }
    // Uneven double-stroke wooden plank top!
    ctx.fillStyle = d.style === 'alcove' ? '#c9ad85' : '#cfa06b';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(sx - 4, d.y, d.w + 8, d.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e7c697';
    ctx.fillRect(sx, d.y + 3, d.w, 10);
    ctx.strokeStyle = 'rgba(45,40,34,0.34)';
    ctx.lineWidth = 1.8;
    for (let jx = sx + 44; jx < sx + d.w - 14; jx += 54) {
      ctx.beginPath();
      ctx.moveTo(jx, d.y + 2);
      ctx.lineTo(jx, d.y + d.h - 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (d.style === 'cinder') {
    // Stacked grey cinder blocks!
    ctx.fillStyle = '#b4babf';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.fillRect(sx, d.y, d.w, d.h);
    ctx.strokeRect(sx, d.y, d.w, d.h);
    const bh = 32;
    const bw = 58;
    ctx.strokeStyle = 'rgba(45,40,34,0.38)';
    ctx.lineWidth = 2;
    for (let row = 0; row * bh < d.h; row++) {
      const y = d.y + row * bh;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + d.w, y);
      ctx.stroke();
      const off = row % 2 === 0 ? 0 : bw * 0.5;
      for (let x = sx + off; x < sx + d.w; x += bw) {
        if (x <= sx + 2 || x >= sx + d.w - 2) continue;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, Math.min(d.y + d.h, y + bh));
        ctx.stroke();
      }
    }
    // Crisp light concrete cap rim
    ctx.fillStyle = '#d5dade';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.8;
    ctx.fillRect(sx - 3, d.y, d.w + 6, 12);
    ctx.strokeRect(sx - 3, d.y, d.w + 6, 12);
    ctx.restore();
    return;
  }

  // Opening construction gravel apron & Summit concrete plaza
  ctx.fillStyle = d.style === 'summit' ? '#c9ced1' : '#cbc4b8';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.fillRect(sx, d.y, d.w, d.h);
  ctx.strokeRect(sx, d.y, d.w, d.h);

  // Hazard yellow-black stripe trim along plaza lip
  ctx.fillStyle = '#e6eaec';
  ctx.fillRect(sx - 3, d.y, d.w + 6, 20);
  ctx.strokeRect(sx - 3, d.y, d.w + 6, 20);
  if (d.style === 'summit') {
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, d.y + 1, 56, 18);
    ctx.clip();
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(sx, d.y + 1, 56, 18);
    ctx.fillStyle = '#2d2822';
    for (let hx = sx - 16; hx < sx + 70; hx += 18) {
      ctx.beginPath();
      ctx.moveTo(hx, d.y + 19);
      ctx.lineTo(hx + 9, d.y + 1);
      ctx.lineTo(hx + 18, d.y + 1);
      ctx.lineTo(hx + 9, d.y + 19);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawClimbRamp(
  ctx: CanvasRenderingContext2D,
  r: ClimbRamp,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  const sx1 = r.x1 - cameraX;
  const sx2 = r.x2 - cameraX;
  if (sx2 < -60 || sx1 > canvasWidth + 60) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Timber support struts
  ctx.strokeStyle = '#6c5a46';
  ctx.lineWidth = 4.6;
  for (const t of [0.1, 0.5, 0.9]) {
    const lx = sx1 + (sx2 - sx1) * t;
    const ly = r.y1 + (r.y2 - r.y1) * t;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 18);
    ctx.lineTo(lx, canvasHeight + 40);
    ctx.stroke();
  }

  // Thick slanted wooden ramp deck
  ctx.fillStyle = '#d3a26a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(sx1, r.y1);
  ctx.lineTo(sx2, r.y2);
  ctx.lineTo(sx2, r.y2 + 24);
  ctx.lineTo(sx1, r.y1 + 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plank cross-ticks
  ctx.strokeStyle = 'rgba(45,40,34,0.34)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const px = sx1 + (sx2 - sx1) * t;
    const py = r.y1 + (r.y2 - r.y1) * t;
    ctx.beginPath();
    ctx.moveTo(px, py + 2);
    ctx.lineTo(px, py + 22);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMovingGirderOrHook(
  ctx: CanvasRenderingContext2D,
  m: ClimbMovingPlatform,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = m.x - cameraX;
  if (sx + m.w < -60 || sx > canvasWidth + 60) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Suspension cable extending up to sky / crane boom!
  const midX = sx + m.w * 0.5;
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
  ctx.lineWidth = 2.6;
  if (m.kind === 'crane_hook') {
    const anchorX = (m.craneAnchorX ?? m.baseX) - cameraX;
    ctx.beginPath();
    ctx.moveTo(anchorX, 0);
    ctx.lineTo(midX, m.y - 16);
    ctx.moveTo(midX, m.y - 16);
    ctx.lineTo(sx + 18, m.y);
    ctx.moveTo(midX, m.y - 16);
    ctx.lineTo(sx + m.w - 18, m.y);
    ctx.stroke();
    // Little pulley hook triangle
    ctx.fillStyle = '#f2c94c';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(midX, m.y - 16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Wooden moving scaffold deck
    ctx.fillStyle = '#dfb574';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(sx, m.y, m.w, m.h, 5);
    ctx.fill();
    ctx.stroke();
  } else {
    // Swaying steel I-beam girder hanging from double pencil cables!
    ctx.beginPath();
    ctx.moveTo(sx + 20, 0);
    ctx.lineTo(sx + 20, m.y);
    ctx.moveTo(sx + m.w - 20, 0);
    ctx.lineTo(sx + m.w - 20, m.y);
    ctx.stroke();

    // Red-oxide / slate-grey sketched steel I-beam!
    ctx.fillStyle = '#c46f59';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.fillRect(sx, m.y, m.w, 8);
    ctx.strokeRect(sx, m.y, m.w, 8);
    ctx.fillStyle = '#a4533f';
    ctx.fillRect(sx + 6, m.y + 8, m.w - 12, 9);
    ctx.strokeRect(sx + 6, m.y + 8, m.w - 12, 9);
    ctx.fillStyle = '#c46f59';
    ctx.fillRect(sx, m.y + 17, m.w, 8);
    ctx.strokeRect(sx, m.y + 17, m.w, 8);

    // Steel rivets
    ctx.fillStyle = '#f5e4dc';
    for (let rx = sx + 18; rx < sx + m.w - 12; rx += 32) {
      ctx.beginPath();
      ctx.arc(rx, m.y + 12.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawWetCementPad(
  ctx: CanvasRenderingContext2D,
  pad: ClimbWetCementPad,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = pad.x - cameraX;
  if (sx + pad.w < -40 || sx > canvasWidth + 40) return;

  ctx.save();
  ctx.translate(sx + pad.w * 0.5, pad.y + pad.h * 0.5 + pad.squish);
  ctx.scale(1 + pad.squish * 0.015, Math.max(0.65, 1 - pad.squish * 0.022));
  const hw = pad.w * 0.5;
  const hh = pad.h * 0.5;

  // Wooden concrete trough frame
  ctx.fillStyle = '#8b6844';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-hw - 4, -hh + 4, pad.w + 8, pad.h, 6);
  ctx.fill();
  ctx.stroke();

  // Rippling squishy wet grey concrete surface!
  ctx.fillStyle = '#9aa1a6';
  ctx.beginPath();
  ctx.moveTo(-hw, 6);
  ctx.lineTo(-hw, -hh + 3);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const x = -hw + pad.w * t;
    const y = -hh + 3 + Math.sin(pad.ripplePhase + t * Math.PI * 3) * 3.2;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(hw, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy white wet sheen line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-hw + 14, -hh + 7);
  ctx.quadraticCurveTo(0, -hh + 3 + Math.sin(pad.ripplePhase) * 2.5, hw - 14, -hh + 7);
  ctx.stroke();

  // Upward boing arrow cue
  const ay = -hh - 24 + Math.sin(time * 5.6) * 5;
  ctx.strokeStyle = '#5c7c92';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, ay + 14);
  ctx.lineTo(0, ay);
  ctx.moveTo(-7, ay + 7);
  ctx.lineTo(0, ay);
  ctx.lineTo(7, ay + 7);
  ctx.stroke();

  ctx.restore();
}

function drawBoulderHillTerrain(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  const startX = Math.max(CLIMB_COURSE.hillStartX - 8, cameraX - 24);
  const endX = Math.min(CLIMB_COURSE.hillEndX + 8, cameraX + canvasWidth + 24);
  if (endX <= startX) return;

  const step = 18;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm rocky dirt hillside fill
  ctx.beginPath();
  ctx.moveTo(startX - cameraX, canvasHeight + 40);
  for (let wx = startX; wx <= endX; wx += step) {
    ctx.lineTo(wx - cameraX, getBoulderHillY(wx));
  }
  ctx.lineTo(endX - cameraX, getBoulderHillY(endX));
  ctx.lineTo(endX - cameraX, canvasHeight + 40);
  ctx.closePath();
  ctx.fillStyle = '#c4a178';
  ctx.fill();

  // Top rocky gravel crust band
  ctx.beginPath();
  for (let wx = startX; wx <= endX; wx += step) {
    const sy = getBoulderHillY(wx);
    if (wx === startX) ctx.moveTo(wx - cameraX, sy);
    else ctx.lineTo(wx - cameraX, sy);
  }
  ctx.lineTo(endX - cameraX, getBoulderHillY(endX));
  for (let wx = endX; wx >= startX; wx -= step) {
    ctx.lineTo(wx - cameraX, getBoulderHillY(wx) + 28);
  }
  ctx.closePath();
  ctx.fillStyle = '#9c8e7c';
  ctx.fill();

  // Diagonal pencil hatching inside hill body
  ctx.strokeStyle = 'rgba(65, 48, 32, 0.24)';
  ctx.lineWidth = 1.7;
  for (let wx = Math.floor(startX / 36) * 36; wx <= endX; wx += 36) {
    const topY = getBoulderHillY(wx) + 38;
    ctx.beginPath();
    ctx.moveTo(wx - cameraX, topY);
    ctx.lineTo(wx - cameraX - 18, topY + 34);
    ctx.stroke();
  }

  // Bold uneven graphite hill contour line
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let wx = startX; wx <= endX; wx += step) {
    const sy = getBoulderHillY(wx);
    if (wx === startX) ctx.moveTo(wx - cameraX, sy);
    else ctx.lineTo(wx - cameraX, sy);
  }
  ctx.lineTo(endX - cameraX, getBoulderHillY(endX));
  ctx.stroke();

  ctx.restore();
}

function drawRampHazard(
  ctx: CanvasRenderingContext2D,
  hz: ClimbRampHazard,
  cameraX: number,
) {
  const sx = hz.x - cameraX;
  ctx.save();
  ctx.translate(sx, hz.y);
  ctx.rotate(hz.rot);

  if (hz.kind === 'barrel') {
    // Sketched orange/white striped construction drum barrel!
    ctx.fillStyle = '#e87838';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0, hz.radius), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff9ea';
    ctx.fillRect(-hz.radius + 3, -5, hz.radius * 2 - 6, 10);
    ctx.strokeRect(-hz.radius + 3, -5, hz.radius * 2 - 6, 10);
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#2d2822';
    ctx.fill();
  } else {
    // Bouncing bright yellow construction hardhat!
    ctx.fillStyle = '#f7d448';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 2, hz.radius - 1, Math.PI, 0);
    ctx.lineTo(hz.radius + 4, 6);
    ctx.lineTo(-hz.radius - 4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -hz.radius + 3);
    ctx.lineTo(0, 3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLumpyBoulder(
  ctx: CanvasRenderingContext2D,
  bl: ClimbBoulder,
  cameraX: number,
) {
  const sx = bl.x - cameraX;
  ctx.save();
  ctx.translate(sx, bl.y);
  ctx.rotate(bl.rot);

  // Hand-drawn lumpy sketchy stone polygon!
  const pts = 9;
  ctx.beginPath();
  for (let i = 0; i < pts; i++) {
    const ang = (i / pts) * Math.PI * 2;
    const lump = 0.88 + 0.16 * Math.sin(i * 2.7 + bl.seed);
    const rx = Math.cos(ang) * bl.r * lump;
    const ry = Math.sin(ang) * bl.r * lump;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fillStyle = '#999084';
  ctx.fill();
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Pencil cross-hatch shadow & cracks inside boulder
  ctx.strokeStyle = 'rgba(45,40,34,0.45)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-bl.r * 0.45, -bl.r * 0.25);
  ctx.lineTo(bl.r * 0.1, 0);
  ctx.lineTo(bl.r * 0.42, bl.r * 0.35);
  ctx.moveTo(-bl.r * 0.2, bl.r * 0.48);
  ctx.lineTo(bl.r * 0.18, bl.r * 0.2);
  ctx.stroke();

  ctx.restore();
}

function drawWakingSkyscraper(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  awakeProgress: number,
  time: number,
) {
  const tx = 4520 - cameraX;
  const tw = 248;
  if (tx + tw < -120 || tx > canvasWidth + 160) return;

  const baseY = CLIMB_COURSE.hillEndY;
  const th = 318;
  const topY = baseY - th;
  const rumbleX =
    awakeProgress > 0.02 && awakeProgress < 0.92
      ? Math.sin(time * 52) * 3.8 * (1 - awakeProgress * 0.4)
      : 0;

  ctx.save();
  ctx.translate(rumbleX, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Giant concrete skyscraper tower silhouette behind the summit plaza!
  ctx.fillStyle = '#b4c0c7';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 4;
  ctx.fillRect(tx, topY, tw, th + 20);
  ctx.strokeRect(tx, topY, tw, th + 20);

  // Rooftop stepped crown & spire antenna
  ctx.fillStyle = '#9aa8b0';
  ctx.fillRect(tx + 28, topY - 26, tw - 56, 26);
  ctx.strokeRect(tx + 28, topY - 26, tw - 56, 26);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(tx + tw * 0.5, topY - 26);
  ctx.lineTo(tx + tw * 0.5, topY - 58);
  ctx.stroke();

  // Floor-by-floor windows flicking on warm amber as the tower wakes up!
  const cols = 4;
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const floorOrder = (rows - 1 - r) / rows;
    const lit = awakeProgress > 0.22 + floorOrder * 0.46;
    for (let c = 0; c < cols; c++) {
      // Leave upper middle clear for big goofy cartoon eyes once waking!
      if (r <= 1 && (c === 1 || c === 2)) continue;
      const wx = tx + 24 + c * 52;
      const wy = topY + 26 + r * 54;
      ctx.fillStyle = lit ? '#ffe284' : 'rgba(92, 108, 120, 0.38)';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.2;
      ctx.fillRect(wx, wy, 36, 36);
      ctx.strokeRect(wx, wy, 36, 36);
    }
  }

  // Goofy giant cartoon eyes + grumpy eyebrows opening wide!
  const eyeOpen = clamp((awakeProgress - 0.58) / 0.26, 0, 1);
  const eyeCenterY = topY + 78;
  const leftEyeX = tx + tw * 0.34;
  const rightEyeX = tx + tw * 0.66;

  for (const [ex, side] of [
    [leftEyeX, -1],
    [rightEyeX, 1],
  ] as const) {
    if (eyeOpen <= 0.04) {
      // Sleeping closed curved eyelids
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(ex, eyeCenterY, 20, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
      const ry = Math.max(4, 24 * eyeOpen);
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.ellipse(ex, eyeCenterY, 24, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glaring dark pupil glancing down toward Potato / Carrot!
      ctx.fillStyle = '#2d2822';
      ctx.beginPath();
      ctx.arc(ex - 6, eyeCenterY + 4 * eyeOpen, 9 * eyeOpen, 0, Math.PI * 2);
      ctx.fill();

      // Grumpy angled eyebrow!
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(ex - 26 * side, eyeCenterY - 26 - 8 * eyeOpen);
      ctx.lineTo(ex + 22 * side, eyeCenterY - 12 - 2 * eyeOpen);
      ctx.stroke();
    }
  }

  // Comic exclamation / "GRR..." doodle popping out when wide awake!
  if (awakeProgress > 0.72) {
    const pop = Math.min(1, (awakeProgress - 0.72) / 0.18);
    ctx.save();
    ctx.translate(tx - 16, topY + 20);
    ctx.scale(pop, pop);
    ctx.fillStyle = '#fff9e2';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-72, -32, 92, 42, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c94139';
    ctx.font = `700 20px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GRR..!', -26, -10);
    ctx.restore();
  }

  ctx.restore();
}

export function drawConstructionClimb(
  ctx: CanvasRenderingContext2D,
  cc: ConstructionClimbState,
  w2: W2State,
  p: ClimbPlayerLike,
  heroRenderer: SpriteRenderer,
  brawlerSlabRenderer: SpriteRenderer,
  brawlerPillarRenderer: SpriteRenderer,
  starRenderer: SpriteRenderer,
  poofRenderer: SpriteRenderer,
  assets: Record<string, HTMLImageElement | null>,
  canvasWidth: number,
  canvasHeight: number,
  hero: HeroKind = 'potato',
  selectedHat: HatId = 'none',
) {
  // 1. Lined-notebook sketchbook sky & distant city towers
  drawConstructionBackdrop(ctx, cc.cameraX, canvasWidth, canvasHeight, cc.time);

  // 2. Background tall yellow construction cranes
  drawYellowCrane(ctx, 1020, 62, 1, 310, cc.cameraX, canvasWidth, canvasHeight, cc.time);
  drawYellowCrane(ctx, 2065, 48, -1, 290, cc.cameraX, canvasWidth, canvasHeight, cc.time);
  drawYellowCrane(ctx, 2860, 74, 1, 280, cc.cameraX, canvasWidth, canvasHeight, cc.time);

  // 3. Giant towering skyscraper behind the summit plaza (asleep -> waking!)
  drawWakingSkyscraper(ctx, cc.cameraX, canvasWidth, cc.towerAwakeProgress, cc.time);

  // 4. Boulder Hill rocky dirt slope
  drawBoulderHillTerrain(ctx, cc.cameraX, canvasWidth, canvasHeight);

  // 5. Decks (entrance, scaffolds, cinder blocks, Boulder Hill alcoves, summit plaza)
  for (const d of cc.decks) {
    drawClimbDeck(ctx, d, cc.cameraX, canvasWidth, canvasHeight);
  }

  // 6. Chain-link fenced construction entrance + checkered flag nod to Street Race
  drawEntranceGateAndFlagNod(ctx, cc.cameraX, cc.time);

  // 7. Slanted wooden ramps
  for (const r of cc.ramps) {
    drawClimbRamp(ctx, r, cc.cameraX, canvasWidth, canvasHeight);
  }

  // 8. Swaying steel I-beam girders & crane hook platform
  for (const m of cc.moving) {
    drawMovingGirderOrHook(ctx, m, cc.cameraX, canvasWidth);
  }

  // 9. Wet-cement bounce pads
  for (const pad of cc.cementPads) {
    drawWetCementPad(ctx, pad, cc.cameraX, canvasWidth, cc.time);
  }

  // 10. Boulder crest warning cue before each roll!
  if (cc.boulderWarningTimer > 0) {
    const wx = CLIMB_COURSE.boulderSpawnX - cc.cameraX;
    const wy = CLIMB_COURSE.hillEndY - 58 + Math.sin(cc.time * 40) * 3;
    ctx.save();
    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(wx, wy, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c94139';
    ctx.font = `700 18px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', wx, wy + 1);
    ctx.restore();
  }

  // 11. Collectible Stars (main-path golden glow + bonus shimmer)
  for (const s of cc.stars) {
    if (s.collected) continue;
    const sx = s.x - cc.cameraX;
    if (sx < -60 || sx > canvasWidth + 60) continue;
    const isMain = s.mainIndex !== null;
    const size = isMain ? 60 : 42;
    const bobY = Math.sin(cc.time * 3.1 + s.bobOffset) * 6.5;
    const g = ctx.createRadialGradient(
      sx,
      s.y + bobY,
      4,
      sx,
      s.y + bobY,
      size * 0.8,
    );
    g.addColorStop(
      0,
      isMain ? 'rgba(255, 224, 115, 0.62)' : 'rgba(255, 236, 155, 0.42)',
    );
    g.addColorStop(1, 'rgba(255, 224, 115, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, s.y + bobY, Math.max(0, size * 0.8), 0, Math.PI * 2);
    ctx.fill();
    starRenderer.draw(
      ctx,
      s.animState,
      sx - size * 0.5,
      s.y + bobY - size * 0.5,
      size,
      size,
      assets,
      false,
    );
  }

  // 11b. Hidden Golden Sketch Pencil ('world2_level3')
  const gp = cc.goldenPencil;
  if (!gp.collected) {
    const gpx = gp.x - cc.cameraX;
    if (gpx > -70 && gpx < canvasWidth + 70) {
      drawGoldenPencil(ctx, gpx, gp.y, cc.time, 1.0, {dimmed: gp.alreadyFound});
    }
  }

  // 12. Building Material Brawlers
  for (const b of cc.brawlers) {
    drawBrawlerEntity(
      ctx,
      b,
      b.kind === 'slab' ? brawlerSlabRenderer : brawlerPillarRenderer,
      assets,
      cc.cameraX,
      cc.time,
    );
  }

  // 13. Rolling barrels, bouncing hardhats & lumpy Boulder Hill boulders
  for (const hz of cc.rampHazards) {
    drawRampHazard(ctx, hz, cc.cameraX);
  }
  for (const bl of cc.boulders) {
    drawLumpyBoulder(ctx, bl, cc.cameraX);
  }

  // 14. Active Hero (Potato or Carrot)
  const psx = p.x - cc.cameraX;
  const blinkSkip =
    p.invulnTimer > 0 && Math.floor(p.invulnTimer * 12) % 2 === 1;
  if (p.isGrounded) {
    ctx.save();
    ctx.fillStyle = THEME.shadowInk;
    ctx.beginPath();
    ctx.ellipse(
      psx + p.w * 0.5,
      p.y + p.h + 2,
      Math.max(0, p.w * 0.5),
      6,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  if (blinkSkip) ctx.globalAlpha = 0.35;
  ctx.translate(psx + p.w * 0.5, p.y + p.h);
  ctx.scale(p.squashX, p.squashY);
  heroRenderer.draw(
    ctx,
    p.animState,
    -p.drawW * 0.5,
    -p.drawH + 4,
    p.drawW,
    p.drawH,
    assets,
    p.facing === 'left',
  );
  drawHeroHat(
    ctx,
    selectedHat,
    0,
    -p.drawH + 4,
    p.drawW,
    p.drawH,
    p.facing === 'left' ? -1 : 1,
    p.hurtTimer > 0.05,
    cc.time,
    hero,
  );
  ctx.restore();

  // 15. Shared poofs/texts + local dust, pebbles, wet splashes, sparkles & confetti
  drawW2Vfx(ctx, w2, poofRenderer, assets, cc.cameraX);
  for (const pt of cc.localParticles) {
    const a = clamp(1 - pt.life / pt.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(pt.x - cc.cameraX, pt.y);
    ctx.rotate(pt.rot);
    if (pt.shape === 'confetti') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.4;
      ctx.fillRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
      ctx.strokeRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
    } else if (pt.shape === 'spark') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-pt.size, 0);
      ctx.lineTo(pt.size, 0);
      ctx.moveTo(0, -pt.size);
      ctx.lineTo(0, pt.size);
      ctx.stroke();
    } else if (pt.shape === 'pebble') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.2;
      ctx.fillRect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
      ctx.strokeRect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, pt.size), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
