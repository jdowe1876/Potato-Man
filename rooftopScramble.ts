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
import {SR_COURSE} from './streetRace';
import {
  playChuteSlide,
  playConcreteCrunch,
  playLandingThud,
  playStarSparkle,
} from './utils/naturalSfx';
import {
  BrawlerRuntime,
  drawBrawlerEntity,
  drawW2Vfx,
  W2State,
} from './world2';

// ============================================================================
// WORLD 2 — LEVEL 1, PART B: "ROOFTOP SCRAMBLE" (+ CHUTE -> AWNING -> KART)
// Self-contained module imported by world2.ts / App.tsx so App.tsx stays crisp.
// Keeps world2Level1Music playing uninterrupted from Part A (City Entrance).
// ============================================================================

export const ROOFTOP_COURSE = {
  worldWidth: 4080,
  spawnX: 140,
  spawnY: 465,
  fallHazardY: 735,
  goalX: 3745,
  goalDeckX: 3500,
  goalDeckW: 460,
  goalDeckY: 365,
  chuteLipX: 3940,
  chuteLipY: 365,
  flagUnfurlSec: 0.95,
  chuteSlideSec: 0.92,
  awningBoingSec: 0.78,
  kartLandSec: 0.72,
  mainStarScore: 250,
  bonusStarScore: 100,
  goalScore: 500,
};

export type RooftopLedgeStyle = 'start' | 'brick' | 'scaffold' | 'goal';

export interface RooftopLedge {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  style: RooftopLedgeStyle;
  accent: string;
  hasChimney?: boolean;
  hasVent?: boolean;
  hasWaterTower?: boolean;
  hasFireEscape?: 'left' | 'right';
  hasClotheslineTo?: {x: number; y: number};
  isCheckpoint?: boolean;
}

export interface RooftopMovingPlatform {
  id: string;
  kind: 'washer' | 'beam';
  x: number;
  y: number;
  w: number;
  h: number;
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  speed: number;
  dir: number;
  deltaX: number;
  deltaY: number;
}

export interface RooftopAwning {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  bounceVel: number;
  stripeColor: string;
  squish: number;
  squishVel: number;
  sfxCooldown: number;
}

export interface RooftopStar {
  id: number;
  mainIndex: number | null; // 0..2 for the 3 main-path HUD stars, null for bonus trail stars
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
  animState: SpriteAnimationState;
}

export type RooftopPhase =
  | 'playing'
  | 'flag_unfurl'
  | 'chute_slide'
  | 'awning_boing'
  | 'kart_land'
  | 'done';

export interface RooftopParticle {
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
  shape: 'dust' | 'speed' | 'spark' | 'confetti';
}

export interface RooftopState {
  time: number;
  cameraX: number;
  phase: RooftopPhase;
  phaseTimer: number;
  // Saved checkpoint on last safe static rooftop/scaffold deck
  safeX: number;
  safeY: number;
  // Goal flag celebration state
  flagUnfurl: number;
  flagPoofSpawned: boolean;
  flagTapPlayed: boolean;
  flagFrrripPlayed: boolean;
  goalFlagAnim: SpriteAnimationState;
  goalMoundAnim: SpriteAnimationState;
  // Chute -> Awning -> Kart transition state
  chuteSlideSfxPlayed: boolean;
  chuteBoingPlayed: boolean;
  chuteAwningSquish: number;
  chuteAwningSquishVel: number;
  kartSquashX: number;
  kartSquashY: number;
  kartLandPoofDone: boolean;
  musicFadeRequested: boolean;
  kartAnim: SpriteAnimationState;
  onionAnim: SpriteAnimationState;
  buddyAnim: SpriteAnimationState;
  // Course entities
  ledges: RooftopLedge[];
  moving: RooftopMovingPlatform[];
  awnings: RooftopAwning[];
  stars: RooftopStar[];
  mainStarsCollected: [boolean, boolean, boolean];
  brawlers: BrawlerRuntime[];
  // Phase 3: Hidden Golden Sketch Pencil ('world2_level1')
  goldenPencil: {x: number; y: number; collected: boolean; alreadyFound: boolean};
  // Local transition particles
  localParticles: RooftopParticle[];
}

export function createRooftopBrawlers(): BrawlerRuntime[] {
  return [
    // Jagged Slab Brawler on WIDE Brick Rooftop Deck (x: 1120..1700, y: 515)
    {
      id: 'rt_slab',
      kind: 'slab',
      x: 1410,
      y: 515 - 76,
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
      enterTargetX: 1410,
      patrolMinX: 1210,
      patrolMaxX: 1675,
      walkSpeed: 84,
      attackRange: 132,
      groundY: 515,
      hasDealtAttackHit: false,
      wobblePhase: 0.2,
      animState: {currentAction: 'walk', currentFrame: 0, timer: 0},
    },
    // Tall Pillar Brawler on WIDE Sturdy Construction Scaffold Deck (x: 2440..3040, y: 490)
    {
      id: 'rt_pillar',
      kind: 'pillar',
      x: 2770,
      y: 490 - 118,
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
      enterTargetX: 2770,
      patrolMinX: 2545,
      patrolMaxX: 3010,
      walkSpeed: 70,
      attackRange: 118,
      groundY: 490,
      hasDealtAttackHit: false,
      wobblePhase: 1.5,
      animState: {currentAction: 'walk', currentFrame: 4, timer: 0},
    },
  ];
}

export function createInitialRooftopState(): RooftopState {
  const ledges: RooftopLedge[] = [
    // 1. Opening rooftop terrace with arched tunnel doorway on the far left
    {
      id: 'rt_start',
      x: 0,
      y: 560,
      w: 560,
      h: 240,
      style: 'start',
      accent: '#d6b49c',
      hasChimney: true,
      hasClotheslineTo: {x: 680, y: 520},
      isCheckpoint: true,
    },
    // 2. First brick rooftop (easy 120px gap, 40px step-up)
    {
      id: 'rt_b1',
      x: 680,
      y: 520,
      w: 320,
      h: 280,
      style: 'brick',
      accent: '#c98873',
      hasVent: true,
      hasFireEscape: 'right',
    },
    // 3. WIDE brick brawler rooftop arena #1 (Slab Brawler patrols here!)
    {
      id: 'rt_b2_arena',
      x: 1120,
      y: 515,
      w: 580,
      h: 285,
      style: 'brick',
      accent: '#cf977a',
      hasChimney: true,
      hasFireEscape: 'left',
      isCheckpoint: true,
    },
    // 3b. High wooden construction scaffolding bypass above Slab Brawler
    {
      id: 'rt_scaff_high1',
      x: 1180,
      y: 332,
      w: 390,
      h: 28,
      style: 'scaffold',
      accent: '#c99864',
    },
    // 4. Construction scaffolding deck leading to high penthouse awning!
    {
      id: 'rt_scaff_mid',
      x: 1830,
      y: 495,
      w: 280,
      h: 34,
      style: 'scaffold',
      accent: '#c99864',
    },
    // 5. High brick penthouse with sketched wooden water tower!
    {
      id: 'rt_b3_penthouse',
      x: 2150,
      y: 300,
      w: 250,
      h: 500,
      style: 'brick',
      accent: '#c48a78',
      hasWaterTower: true,
      hasClotheslineTo: {x: 2555, y: 312},
    },
    // 6. WIDE sturdy scaffolding brawler deck #2 (Pillar Brawler patrols here!)
    {
      id: 'rt_scaff_arena',
      x: 2440,
      y: 490,
      w: 600,
      h: 38,
      style: 'scaffold',
      accent: '#c99864',
      isCheckpoint: true,
    },
    // 7. Brick lookout terrace carrying final striped spring awning up to Goal Deck!
    {
      id: 'rt_b4_launch',
      x: 3325,
      y: 510,
      w: 145,
      h: 290,
      style: 'brick',
      accent: '#c88d76',
      hasFireEscape: 'right',
    },
    // 8. TALL FINAL ROOFTOP DECK (Goal mound + waving flag + slanted chute!)
    {
      id: 'rt_goal_deck',
      x: ROOFTOP_COURSE.goalDeckX,
      y: ROOFTOP_COURSE.goalDeckY,
      w: ROOFTOP_COURSE.goalDeckW,
      h: 440,
      style: 'goal',
      accent: '#d49a80',
      hasChimney: true,
      hasVent: true,
      hasFireEscape: 'left',
      isCheckpoint: true,
    },
  ];

  const moving: RooftopMovingPlatform[] = [
    // Low alternate window-washer scaffold bridging Ledge 4 -> Ledge 6
    {
      id: 'rt_washer_1',
      kind: 'washer',
      x: 2120,
      y: 515,
      w: 152,
      h: 22,
      minX: 2085,
      maxX: 2275,
      speed: 68,
      dir: 1,
      deltaX: 0,
      deltaY: 0,
    },
    // High bobbing sketchbook beam skipping cleanly over Pillar Brawler!
    {
      id: 'rt_beam_high',
      kind: 'beam',
      x: 2565,
      y: 312,
      w: 315,
      h: 24,
      minY: 292,
      maxY: 334,
      speed: 36,
      dir: 1,
      deltaX: 0,
      deltaY: 0,
    },
    // Vertically bobbing sketchbook beam between Ledge 6 & Ledge 7
    {
      id: 'rt_beam_gap',
      kind: 'beam',
      x: 3105,
      y: 445,
      w: 162,
      h: 24,
      minY: 392,
      maxY: 486,
      speed: 54,
      dir: -1,
      deltaX: 0,
      deltaY: 0,
    },
  ];

  const awnings: RooftopAwning[] = [
    // Red/cream awning on Ledge 2 edge -> launches up to high scaffold over Slab Brawler
    {
      id: 'rt_aw1',
      x: 896,
      y: 492,
      w: 98,
      h: 26,
      bounceVel: -885,
      stripeColor: '#df5f55',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
    // Teal/cream awning on Ledge 4 -> launches cleanly onto high penthouse (y:300)
    {
      id: 'rt_aw2',
      x: 1972,
      y: 467,
      w: 108,
      h: 26,
      bounceVel: -935,
      stripeColor: '#4d9bb5',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
    // Red/cream bouncy awning on Ledge 6 right side -> fun bounce toward beam
    {
      id: 'rt_aw3',
      x: 2918,
      y: 462,
      w: 104,
      h: 26,
      bounceVel: -855,
      stripeColor: '#df5f55',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
    // Teal/cream launch awning on Ledge 7 -> joyful arc onto tall Goal Deck (y:365)!
    {
      id: 'rt_aw4',
      x: 3342,
      y: 482,
      w: 112,
      h: 26,
      bounceVel: -890,
      stripeColor: '#4d9bb5',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
  ];

  const stars: RooftopStar[] = [
    // --- 3 Main-Path Stars (G5 -> B5 -> D6, persistent HUD outlines!) ---
    {
      id: 0,
      mainIndex: 0,
      x: 830,
      y: 392,
      collected: false,
      bobOffset: 0,
      animState: {currentAction: 'other', currentFrame: 0, timer: 0},
    },
    {
      id: 1,
      mainIndex: 1,
      x: 2275,
      y: 205,
      collected: false,
      bobOffset: 1.5,
      animState: {currentAction: 'other', currentFrame: 5, timer: 0},
    },
    {
      id: 2,
      mainIndex: 2,
      x: 3440,
      y: 256,
      collected: false,
      bobOffset: 3.0,
      animState: {currentAction: 'other', currentFrame: 10, timer: 0},
    },
    // --- Bonus Shimmering Star Trails along higher awning/scaffold routes ---
    {id: 3, mainIndex: null, x: 420, y: 468, collected: false, bobOffset: 0.4, animState: {currentAction: 'other', currentFrame: 2, timer: 0}},
    {id: 4, mainIndex: null, x: 1295, y: 262, collected: false, bobOffset: 0.9, animState: {currentAction: 'other', currentFrame: 4, timer: 0}},
    {id: 5, mainIndex: null, x: 1460, y: 262, collected: false, bobOffset: 1.3, animState: {currentAction: 'other', currentFrame: 6, timer: 0}},
    {id: 6, mainIndex: null, x: 2085, y: 258, collected: false, bobOffset: 1.8, animState: {currentAction: 'other', currentFrame: 8, timer: 0}},
    {id: 7, mainIndex: null, x: 2655, y: 230, collected: false, bobOffset: 2.2, animState: {currentAction: 'other', currentFrame: 10, timer: 0}},
    {id: 8, mainIndex: null, x: 2805, y: 230, collected: false, bobOffset: 2.7, animState: {currentAction: 'other', currentFrame: 12, timer: 0}},
    {id: 9, mainIndex: null, x: 3186, y: 332, collected: false, bobOffset: 3.2, animState: {currentAction: 'other', currentFrame: 14, timer: 0}},
    {id: 10, mainIndex: null, x: 3615, y: 300, collected: false, bobOffset: 3.7, animState: {currentAction: 'other', currentFrame: 1, timer: 0}},
  ];

  return {
    time: 0,
    cameraX: 0,
    phase: 'playing',
    phaseTimer: 0,
    safeX: ROOFTOP_COURSE.spawnX,
    safeY: ROOFTOP_COURSE.spawnY,
    flagUnfurl: 0,
    flagPoofSpawned: false,
    flagTapPlayed: false,
    flagFrrripPlayed: false,
    goalFlagAnim: {currentAction: 'other', currentFrame: 0, timer: 0},
    goalMoundAnim: {currentAction: 'other', currentFrame: 0, timer: 0},
    chuteSlideSfxPlayed: false,
    chuteBoingPlayed: false,
    chuteAwningSquish: 0,
    chuteAwningSquishVel: 0,
    kartSquashX: 1,
    kartSquashY: 1,
    kartLandPoofDone: false,
    musicFadeRequested: false,
    kartAnim: {currentAction: 'idle', currentFrame: 0, timer: 0},
    onionAnim: {currentAction: 'idle', currentFrame: 3, timer: 0},
    buddyAnim: {currentAction: 'idle', currentFrame: 1, timer: 0},
    ledges,
    moving,
    awnings,
    stars,
    mainStarsCollected: [false, false, false],
    brawlers: createRooftopBrawlers(),
    goldenPencil: {
      x: 2970,
      y: 222,
      collected: false,
      alreadyFound: hasGoldenPencil('world2_level1'),
    },
    localParticles: [],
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

export interface RooftopPlayerLike {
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

export interface RooftopInput {
  moveAxis: number;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  usingTouch: boolean;
  assistOn: boolean;
}

export interface RooftopHooks {
  playJump: () => void;
  playLanding: () => void;
  playAwningBoing: () => void;
  playStomp: () => void;
  playSuperBounce: () => void;
  playStar: (idx: number) => void;
  playFallBonk: () => void;
  playFlagTap: () => void;
  playFlagFrrrip: () => void;
  playGoalFanfare: () => void;
  onHeroStompVoice: (isFinal: boolean) => void;
  onPlayerHurt: (fromX: number) => void;
  onFallLoseHeart: () => boolean; // returns true if still alive (>0 hearts)
  onScore: (pts: number) => void;
  onStarsChanged: (stars: [boolean, boolean, boolean]) => void;
  onBrawlersChanged: (defeated: number) => void;
  onFadeOutW2L1Music: () => void;
  onEnterStreetRace: () => void;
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

function spawnLocal(
  rt: RooftopState,
  x: number,
  y: number,
  vx: number,
  vy: number,
  size: number,
  color: string,
  maxLife: number,
  shape: RooftopParticle['shape'],
) {
  rt.localParticles.push({
    x,
    y,
    vx,
    vy,
    size,
    color,
    life: 0,
    maxLife,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 8,
    shape,
  });
}

// ============================================================================
// UPDATE: ROOFTOP SCRAMBLE + CHUTE -> AWNING -> KART TRANSITION
// ============================================================================

export function updateRooftopScramble(
  rt: RooftopState,
  w2: W2State,
  p: RooftopPlayerLike,
  input: RooftopInput,
  hero: HeroKind,
  heroRenderer: SpriteRenderer,
  brawlerSlabRenderer: SpriteRenderer,
  brawlerPillarRenderer: SpriteRenderer,
  starRenderer: SpriteRenderer,
  flagRenderer: SpriteRenderer,
  moundRenderer: SpriteRenderer,
  kartRenderer: SpriteRenderer,
  onionRenderer: SpriteRenderer,
  buddyRenderer: SpriteRenderer,
  canvasWidth: number,
  dt: number,
  hooks: RooftopHooks,
) {
  rt.time += dt;
  const cfg = hooks.config;

  // Tick local particles
  for (let i = rt.localParticles.length - 1; i >= 0; i--) {
    const pt = rt.localParticles[i];
    pt.life += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.shape === 'confetti') {
      pt.vy += 240 * dt;
      pt.rot += pt.vRot * dt;
    } else if (pt.shape === 'dust') {
      pt.vy -= 22 * dt;
      pt.vx *= Math.pow(0.25, dt);
    }
    if (pt.life >= pt.maxLife) rt.localParticles.splice(i, 1);
  }

  // Spring-update awnings
  for (const aw of rt.awnings) {
    if (aw.sfxCooldown > 0) aw.sfxCooldown = Math.max(0, aw.sfxCooldown - dt);
    const f = (0 - aw.squish) * 190 - aw.squishVel * 14;
    aw.squishVel += f * dt;
    aw.squish += aw.squishVel * dt;
  }

  // Spring-update transition awning squish & kart landing squash
  const cf = (0 - rt.chuteAwningSquish) * 195 - rt.chuteAwningSquishVel * 13;
  rt.chuteAwningSquishVel += cf * dt;
  rt.chuteAwningSquish += rt.chuteAwningSquishVel * dt;
  rt.kartSquashX = approach(rt.kartSquashX, 1, 12, dt);
  rt.kartSquashY = approach(rt.kartSquashY, 1, 12, dt);

  rt.goalMoundAnim = moundRenderer.getNextState(rt.goalMoundAnim, dt);
  for (const s of rt.stars) {
    if (!s.collected) {
      s.animState = starRenderer.getNextState(s.animState, dt);
    }
  }

  // --- CELEBRATION & TRANSITION PHASES ---
  if (rt.phase === 'flag_unfurl') {
    rt.phaseTimer += dt;
    rt.flagUnfurl = clamp(rt.phaseTimer / 0.55, 0.15, 1);
    rt.goalFlagAnim = flagRenderer.getNextState(rt.goalFlagAnim, dt);
    p.facing = 'right';
    p.x = approach(p.x, ROOFTOP_COURSE.goalX - p.w - 28, 10, dt);
    p.y = ROOFTOP_COURSE.goalDeckY - p.h;
    p.vx = 0;
    p.vy = 0;
    p.squashX = approach(p.squashX, 1, 12, dt);
    p.squashY = approach(p.squashY, 1, 12, dt);
    if (p.animState.currentAction !== 'plant_flag') {
      p.animState = {currentAction: 'plant_flag', currentFrame: 0, timer: 0};
    }
    p.animState = heroRenderer.getNextState(p.animState, dt);

    if (!rt.flagTapPlayed) {
      rt.flagTapPlayed = true;
      hooks.playFlagTap();
      w2.poofs.push({
        x: ROOFTOP_COURSE.goalX,
        y: ROOFTOP_COURSE.goalDeckY - 26,
        age: 0,
        maxAge: 0.62,
        scale: 1.0,
        animState: {currentAction: 'other', currentFrame: 0, timer: 0},
      });
    }
    if (!rt.flagFrrripPlayed && rt.phaseTimer >= 0.22) {
      rt.flagFrrripPlayed = true;
      hooks.playFlagFrrrip();
      hooks.playGoalFanfare();
      hooks.onScore(ROOFTOP_COURSE.goalScore);
      const allDefeated = rt.brawlers.every((br) => br.phase === 'defeated');
      hooks.onStageClear?.(allDefeated);
      const colors = [
        THEME.starGold,
        THEME.heartCoral,
        '#4d9bb5',
        THEME.grassSage,
        '#f7b2c9',
      ];
      for (let i = 0; i < 28; i++) {
        const ang = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
        const spd = 120 + Math.random() * 260;
        spawnLocal(
          rt,
          ROOFTOP_COURSE.goalX + 10,
          ROOFTOP_COURSE.goalDeckY - 145,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 90,
          7 + Math.random() * 5,
          colors[i % colors.length],
          1.35 + Math.random() * 0.5,
          'confetti',
        );
      }
      w2.texts.push({
        x: ROOFTOP_COURSE.goalX,
        y: ROOFTOP_COURSE.goalDeckY - 190,
        vy: -48,
        text: `+${ROOFTOP_COURSE.goalScore}!`,
        color: THEME.grassSage,
        life: 0,
        maxLife: 1.1,
      });
    }

    const desiredCam = clamp(
      ROOFTOP_COURSE.goalDeckX - 180,
      0,
      Math.max(0, ROOFTOP_COURSE.worldWidth - canvasWidth),
    );
    rt.cameraX = approach(rt.cameraX, desiredCam, 5.0, dt);

    if (rt.phaseTimer >= ROOFTOP_COURSE.flagUnfurlSec) {
      rt.phase = 'chute_slide';
      rt.phaseTimer = 0;
      rt.localParticles = [];
      p.animState = {currentAction: 'jump', currentFrame: 0, timer: 0};
      if (!rt.chuteSlideSfxPlayed) {
        rt.chuteSlideSfxPlayed = true;
        playChuteSlide();
      }
      // Smoothly fade out world2Level1Music right as the hero slides off into the chute!
      if (!rt.musicFadeRequested) {
        rt.musicFadeRequested = true;
        hooks.onFadeOutW2L1Music();
      }
    }
    return;
  }

  if (rt.phase === 'chute_slide') {
    rt.phaseTimer += dt;
    p.animState = heroRenderer.getNextState(
      {...p.animState, currentAction: 'jump'},
      dt,
    );
    const prog = clamp(rt.phaseTimer / ROOFTOP_COURSE.chuteSlideSec, 0, 1);
    if (prog > 0.14 && Math.random() < 0.72) {
      // Sketchy dust puffs & speed lines trailing behind the sliding hero!
      const hx = 430 + (820 - 430) * prog;
      const hy = 152 + (502 - 152) * prog;
      spawnLocal(
        rt,
        hx - 24,
        hy + 8,
        -60 - Math.random() * 60,
        -30 - Math.random() * 40,
        8 + Math.random() * 7,
        '#f4eee0',
        0.48,
        'dust',
      );
      if (Math.random() < 0.55) {
        spawnLocal(
          rt,
          hx - 35,
          hy - 18 + Math.random() * 28,
          -260,
          -190,
          28,
          Math.random() < 0.5 ? '#f7c948' : '#7ec4db',
          0.22,
          'speed',
        );
      }
    }
    if (rt.phaseTimer >= ROOFTOP_COURSE.chuteSlideSec) {
      rt.phase = 'awning_boing';
      rt.phaseTimer = 0;
      rt.chuteAwningSquishVel = 360;
      if (!rt.chuteBoingPlayed) {
        rt.chuteBoingPlayed = true;
        hooks.playAwningBoing(); // STRICTLY ONCE on the striped awning boing!
      }
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
        const spd = 85 + Math.random() * 145;
        spawnLocal(
          rt,
          878,
          535,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 60,
          7,
          i % 2 === 0 ? '#ffe484' : '#df5f55',
          0.55,
          'spark',
        );
      }
    }
    return;
  }

  if (rt.phase === 'awning_boing') {
    rt.phaseTimer += dt;
    p.animState = heroRenderer.getNextState(
      {...p.animState, currentAction: 'jump'},
      dt,
    );
    if (rt.phaseTimer >= ROOFTOP_COURSE.awningBoingSec) {
      rt.phase = 'kart_land';
      rt.phaseTimer = 0;
      rt.localParticles = [];
      rt.kartSquashX = 1.28;
      rt.kartSquashY = 0.74;
      if (!rt.kartLandPoofDone) {
        rt.kartLandPoofDone = true;
        playLandingThud('concrete');
        hooks.playLanding();
        for (let i = 0; i < 12; i++) {
          spawnLocal(
            rt,
            SR_COURSE.startX + 46 + (Math.random() - 0.5) * 70,
            SR_COURSE.roadY + SR_COURSE.playerLaneOffsetY - 8,
            (Math.random() - 0.5) * 180,
            -50 - Math.random() * 85,
            8 + Math.random() * 6,
            '#ece4d6',
            0.55,
            'dust',
          );
        }
      }
    }
    return;
  }

  if (rt.phase === 'kart_land') {
    rt.phaseTimer += dt;
    rt.kartAnim = kartRenderer.getNextState(
      {...rt.kartAnim, currentAction: 'idle'},
      dt,
    );
    rt.onionAnim = onionRenderer.getNextState(
      {...rt.onionAnim, currentAction: 'idle'},
      dt,
    );
    rt.buddyAnim = buddyRenderer.getNextState(
      {...rt.buddyAnim, currentAction: 'idle'},
      dt,
    );
    if (rt.phaseTimer >= ROOFTOP_COURSE.kartLandSec) {
      rt.phase = 'done';
      hooks.onEnterStreetRace();
    }
    return;
  }

  if (rt.phase === 'done') return;

  // --- LIVE ROOFTOP SCRAMBLE PLATFORMING ---
  // 1. Update moving window-washer scaffolds & floating sketchbook beams
  for (const m of rt.moving) {
    const oldX = m.x;
    const oldY = m.y;
    if (m.minX !== undefined && m.maxX !== undefined) {
      m.x += m.dir * m.speed * dt;
      if (m.x <= m.minX) {
        m.x = m.minX;
        m.dir = 1;
      } else if (m.x >= m.maxX) {
        m.x = m.maxX;
        m.dir = -1;
      }
    }
    if (m.minY !== undefined && m.maxY !== undefined) {
      m.y += m.dir * m.speed * dt;
      if (m.y <= m.minY) {
        m.y = m.minY;
        m.dir = 1;
      } else if (m.y >= m.maxY) {
        m.y = m.maxY;
        m.dir = -1;
      }
    }
    m.deltaX = m.x - oldX;
    m.deltaY = m.y - oldY;
  }

  // 2. Hero horizontal/vertical physics with subtle Phase 3 character traits
  const traits = HERO_TRAITS[hero];
  const coyoteWindow = input.usingTouch ? cfg.coyoteSec + 0.05 : cfg.coyoteSec;
  const bufferWindow = input.usingTouch ? cfg.bufferSec + 0.05 : cfg.bufferSec;
  const spawnPotatoLandingDust = (lx: number, ly: number) => {
    if (traits.extraLandingDust <= 0) return;
    for (let i = 0; i < traits.extraLandingDust; i++) {
      spawnLocal(
        rt,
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
  else if (p.jumpBufferTimer > 0) p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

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
  p.x = clamp(p.x + p.vx * dt, 36, ROOFTOP_COURSE.goalDeckX + ROOFTOP_COURSE.goalDeckW - p.w - 30);
  p.y += p.vy * dt;
  p.isGrounded = false;

  // 3. Landing checks: Awnings -> Moving Platforms -> Static Rooftops/Scaffolds
  if (p.vy >= 0) {
    // 3a. Striped Bouncy Storefront Awnings (playLilyPadBoing strictly once!)
    for (const aw of rt.awnings) {
      const withinX = p.x + p.w - 8 > aw.x && p.x + 8 < aw.x + aw.w;
      if (withinX && prevBottom <= aw.y + 28 && p.y + p.h >= aw.y) {
        p.y = aw.y - p.h;
        p.vy = aw.bounceVel;
        p.superBounceGraceTimer = 0.24;
        p.isGrounded = false;
        p.squashX = 0.74;
        p.squashY = 1.34;
        aw.squishVel = 310;
        if (aw.sfxCooldown <= 0) {
          aw.sfxCooldown = 0.14;
          hooks.playAwningBoing();
        }
        for (let i = 0; i < 8; i++) {
          spawnLocal(
            rt,
            aw.x + aw.w * (0.15 + Math.random() * 0.7),
            aw.y,
            (Math.random() - 0.5) * 140,
            -80 - Math.random() * 120,
            6,
            i % 2 === 0 ? aw.stripeColor : '#fff6cc',
            0.48,
            'confetti',
          );
        }
        break;
      }
    }

    // 3b. Moving Window-Washer Scaffolds & Floating Beams (carry deltaX & deltaY!)
    if (!p.isGrounded && p.vy >= 0) {
      for (const m of rt.moving) {
        const withinX = p.x + p.w - 8 > m.x && p.x + 8 < m.x + m.w;
        const tol = 24 + Math.max(0, -m.deltaY);
        if (withinX && prevBottom <= m.y + tol && p.y + p.h >= m.y - Math.abs(m.deltaY) - 6) {
          p.y = m.y - p.h;
          p.x = clamp(p.x + m.deltaX, 36, ROOFTOP_COURSE.worldWidth - p.w - 30);
          if (!wasGrounded && prevVy > 160) {
            p.squashX = 1.2;
            p.squashY = 0.82;
            spawnPotatoLandingDust(p.x + p.w * 0.5, m.y);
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

    // 3c. Static Brick Rooftops & Wooden Construction Scaffolding Decks
    if (!p.isGrounded && p.vy >= 0) {
      for (const l of rt.ledges) {
        const withinX = p.x + p.w - 8 > l.x && p.x + 8 < l.x + l.w;
        if (withinX && prevBottom <= l.y + 24 && p.y + p.h >= l.y) {
          p.y = l.y - p.h;
          if (!wasGrounded && prevVy > 160) {
            p.squashX = 1.22;
            p.squashY = 0.8;
            spawnPotatoLandingDust(p.x + p.w * 0.5, l.y);
            playLandingThud(l.style === 'scaffold' ? 'wood' : 'concrete');
            hooks.playLanding();
          }
          p.vy = 0;
          p.isGrounded = true;
          if (!wasGrounded) hooks.onPlayerLand?.();
          if (l.isCheckpoint && l.x + 48 >= rt.safeX - 20) {
            rt.safeX = clamp(p.x, l.x + 32, l.x + l.w - p.w - 32);
            rt.safeY = l.y - p.h;
          }
          break;
        }
      }
    }
  }

  // 4. Fair Fall-Between-Rooftop Recovery (preserves stars & defeated brawlers!)
  if (p.y > ROOFTOP_COURSE.fallHazardY) {
    hooks.playFallBonk();
    const stillAlive = hooks.onFallLoseHeart();
    if (!stillAlive) return;
    p.x = rt.safeX;
    p.y = rt.safeY - 12;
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

  // 5. Collectible Stars (3 main-path + bonus shimmering star trails!)
  const starPad = input.assistOn ? 20 : 10;
  for (const s of rt.stars) {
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
        rt.mainStarsCollected[s.mainIndex] = true;
        const count = rt.mainStarsCollected.filter(Boolean).length;
        hooks.playStar(count - 1);
        playStarSparkle(count - 1);
        hooks.onScore(ROOFTOP_COURSE.mainStarScore);
        hooks.onStarsChanged([...rt.mainStarsCollected] as [boolean, boolean, boolean]);
        w2.texts.push({
          x: s.x,
          y: s.y - 24,
          vy: -56,
          text: `+${ROOFTOP_COURSE.mainStarScore}`,
          color: '#b87a00',
          life: 0,
          maxLife: 0.95,
        });
      } else {
        const bonusIdx = rt.stars.filter((st) => st.collected && st.mainIndex === null).length - 1;
        hooks.playStar(bonusIdx % 3);
        playStarSparkle(bonusIdx);
        hooks.onScore(ROOFTOP_COURSE.bonusStarScore);
        w2.texts.push({
          x: s.x,
          y: s.y - 20,
          vy: -52,
          text: `+${ROOFTOP_COURSE.bonusStarScore}`,
          color: '#c98e00',
          life: 0,
          maxLife: 0.72,
        });
      }
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10;
        spawnLocal(
          rt,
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
      hooks.onStarCollected?.(s.x, s.y, s.id);
    }
  }

  // 5b. Hidden Golden Sketch Pencil ('world2_level1')
  const gp = rt.goldenPencil;
  if (
    !gp.collected &&
    rectsOverlap(p.x, p.y, p.w, p.h, gp.x - 34, gp.y - 34, 68, 68)
  ) {
    gp.collected = true;
    gp.alreadyFound = true;
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18;
      spawnLocal(
        rt,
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

  // 6. Both Building Material Brawlers (3 HP each, identical rules to Part A!)
  const pCenterX = p.x + p.w * 0.5;
  let defeatedCount = 0;
  for (const b of rt.brawlers) {
    if (b.phase === 'defeated') {
      defeatedCount += 1;
      continue;
    }
    const bRenderer = b.kind === 'slab' ? brawlerSlabRenderer : brawlerPillarRenderer;
    b.phaseTimer += dt;
    b.wobblePhase += dt;
    if (b.stompInvulnTimer > 0) b.stompInvulnTimer = Math.max(0, b.stompInvulnTimer - dt);
    if (b.hitFlashTimer > 0) b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);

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
      const isStomp = p.vy >= -45 && pCurBottom <= bCenterY + b.hitH * (stompTol - 0.14);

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
            rt,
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

        const isLastKill = b.hp === 0 && defeatedCount + 1 >= rt.brawlers.length;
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

  // 7. Reach the Tall Rooftop Deck Goal Flag -> Celebrate & launch Chute Transition!
  if (
    pCenterX >= ROOFTOP_COURSE.goalX - 58 &&
    p.y + p.h <= ROOFTOP_COURSE.goalDeckY + 24 &&
    p.y + p.h >= ROOFTOP_COURSE.goalDeckY - 120
  ) {
    rt.phase = 'flag_unfurl';
    rt.phaseTimer = 0;
    rt.flagUnfurl = 0.16;
    p.vx = 0;
    p.vy = 0;
    p.animState = {currentAction: 'plant_flag', currentFrame: 0, timer: 0};
    return;
  }

  // 8. Smooth forward-looking horizontal camera clamped to rooftop course bounds
  const lead = p.facing === 'right' ? 140 : -75;
  const targetCam = clamp(
    p.x - canvasWidth * 0.36 + lead,
    0,
    Math.max(0, ROOFTOP_COURSE.worldWidth - canvasWidth),
  );
  rt.cameraX = approach(rt.cameraX, targetCam, 6.2, dt);
}

// ============================================================================
// RENDERING: LINED-NOTEBOOK SKYLINE, PLATFORMS, AWNINGS, CHUTE & TRANSITION
// ============================================================================

function drawRooftopSkylineBackdrop(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm cream/ivory ruled notebook sky wash
  const sky = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  sky.addColorStop(0, '#dae9f2');
  sky.addColorStop(0.55, '#f4efe0');
  sky.addColorStop(1, '#faf2df');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Faint pale-blue horizontal ruled notebook guidelines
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
    const span = canvasWidth + 300;
    const cx = (((i * 295 + 110 - cameraX * 0.14 + time * 9) % span) + span) % span - 150;
    const cy = 94 + (i % 3) * 56;
    const r = 24 + (i % 2) * 9;
    ctx.fillStyle = 'rgba(255, 252, 244, 0.88)';
    ctx.strokeStyle = 'rgba(62, 58, 52, 0.36)';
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

  // Distant desaturated skyscraper silhouettes, water towers & antennas (parallax 0.24)
  const parX = -(cameraX * 0.24) % 940;
  const towers = [
    {x: 0, w: 145, h: 265, col: '#d2dce3', waterTower: true},
    {x: 138, w: 118, h: 355, col: '#c5d0d8', antenna: true},
    {x: 250, w: 162, h: 225, col: '#e2dac9'},
    {x: 405, w: 138, h: 380, col: '#cad5dc', antenna: true},
    {x: 536, w: 146, h: 278, col: '#dfd6c5', waterTower: true},
    {x: 676, w: 152, h: 325, col: '#c8d4dc'},
    {x: 822, w: 124, h: 252, col: '#e0d6c7', antenna: true},
  ];
  for (let rep = -1; rep <= 2; rep++) {
    const base = parX + rep * 940;
    for (let ti = 0; ti < towers.length; ti++) {
      const t = towers[ti];
      const tx = base + t.x;
      if (tx + t.w < -60 || tx > canvasWidth + 60) continue;
      const ty = canvasHeight - 75 - t.h;
      ctx.fillStyle = t.col;
      ctx.strokeStyle = 'rgba(58, 56, 54, 0.34)';
      ctx.lineWidth = 2;
      ctx.fillRect(tx, ty, t.w, t.h + 80);
      ctx.strokeRect(tx, ty, t.w, t.h + 80);

      if (t.waterTower) {
        const wx = tx + t.w * 0.5;
        ctx.strokeStyle = 'rgba(62, 56, 50, 0.44)';
        ctx.beginPath();
        ctx.moveTo(wx - 15, ty);
        ctx.lineTo(wx - 10, ty - 26);
        ctx.moveTo(wx + 15, ty);
        ctx.lineTo(wx + 10, ty - 26);
        ctx.stroke();
        ctx.fillStyle = '#c8b094';
        ctx.fillRect(wx - 19, ty - 52, 38, 26);
        ctx.strokeRect(wx - 19, ty - 52, 38, 26);
        ctx.beginPath();
        ctx.moveTo(wx - 22, ty - 52);
        ctx.lineTo(wx, ty - 68);
        ctx.lineTo(wx + 22, ty - 52);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (t.antenna) {
        ctx.strokeStyle = 'rgba(62, 58, 54, 0.45)';
        ctx.beginPath();
        ctx.moveTo(tx + t.w * 0.5, ty);
        ctx.lineTo(tx + t.w * 0.5, ty - 48);
        ctx.stroke();
      }
      const rows = Math.floor(t.h / 46);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < 3; c++) {
          const lit = (ti * 5 + r * 3 + c) % 4 === 0;
          ctx.fillStyle = lit ? 'rgba(255, 232, 152, 0.65)' : 'rgba(130, 146, 160, 0.2)';
          ctx.fillRect(tx + 20 + c * 32, ty + 18 + r * 38, 15, 19);
        }
      }
    }
  }

  // Soft distant alley mist along bottom edge indicating rooftop drop zone
  const mist = ctx.createLinearGradient(0, canvasHeight - 150, 0, canvasHeight);
  mist.addColorStop(0, 'rgba(235, 228, 212, 0)');
  mist.addColorStop(1, 'rgba(136, 142, 148, 0.52)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, canvasHeight - 150, canvasWidth, 150);

  ctx.restore();
}

function drawFireEscape(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  bottomY: number,
  side: 'left' | 'right',
) {
  const dir = side === 'left' ? -1 : 1;
  ctx.save();
  ctx.strokeStyle = 'rgba(48, 46, 44, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const w = 44;
  const rx = side === 'left' ? x - w : x;
  let fy = topY + 58;
  while (fy < bottomY - 30) {
    // Balcony rail
    ctx.fillStyle = 'rgba(84, 88, 92, 0.22)';
    ctx.fillRect(rx, fy, w, 6);
    ctx.strokeRect(rx, fy, w, 6);
    ctx.strokeRect(rx, fy - 18, w, 18);
    // Zigzag stair diagonal to next floor
    ctx.beginPath();
    ctx.moveTo(dir > 0 ? rx + 6 : rx + w - 6, fy + 6);
    ctx.lineTo(dir > 0 ? rx + w - 6 : rx + 6, fy + 64);
    ctx.stroke();
    fy += 70;
  }
  ctx.restore();
}

function drawRooftopLedge(
  ctx: CanvasRenderingContext2D,
  l: RooftopLedge,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = l.x - cameraX;
  if (sx + l.w < -120 || sx > canvasWidth + 140) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Fluttering pennant clothesline between roofs!
  if (l.hasClotheslineTo) {
    const endX = l.hasClotheslineTo.x - cameraX;
    const y0 = l.y - 46;
    const y1 = l.hasClotheslineTo.y - 46;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(sx + l.w - 16, l.y);
    ctx.lineTo(sx + l.w - 16, y0);
    ctx.moveTo(endX + 16, l.hasClotheslineTo.y);
    ctx.lineTo(endX + 16, y1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx + l.w - 16, y0 + 6);
    ctx.quadraticCurveTo((sx + l.w + endX) * 0.5, (y0 + y1) * 0.5 + 32, endX + 16, y1 + 6);
    ctx.stroke();
    const cols = ['#f7c948', '#e8827a', '#6eb1cc', '#88ba7a'];
    for (let i = 0; i < 4; i++) {
      const t = (i + 0.5) / 4;
      const fx = sx + l.w - 16 + (endX + 16 - (sx + l.w - 16)) * t;
      const fy = (y0 + 6) * (1 - t) + (y1 + 6) * t + Math.sin(t * Math.PI) * 18;
      ctx.fillStyle = cols[i % cols.length];
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx - 9, fy);
      ctx.lineTo(fx + 9, fy);
      ctx.lineTo(fx + Math.sin(time * 4.5 + i) * 3.5, fy + 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Wooden scaffolding cross-bracing deck!
  if (l.style === 'scaffold') {
    // Vertical steel/timber poles dropping below deck
    ctx.strokeStyle = '#6c5a46';
    ctx.lineWidth = 5;
    for (let px = sx + 22; px < sx + l.w - 12; px += Math.max(120, (l.w - 44) / Math.max(1, Math.floor(l.w / 140)))) {
      ctx.beginPath();
      ctx.moveTo(px, l.y + l.h);
      ctx.lineTo(px, 820);
      ctx.stroke();
    }
    // Diagonal X cross-bracing between outer poles
    ctx.strokeStyle = 'rgba(108, 90, 70, 0.55)';
    ctx.lineWidth = 2.6;
    const bays = Math.max(1, Math.floor(l.w / 140));
    const bw = l.w / bays;
    for (let b = 0; b < bays; b++) {
      const bx0 = sx + b * bw + 14;
      const bx1 = sx + (b + 1) * bw - 14;
      for (let by = l.y + l.h; by < 780; by += 90) {
        ctx.beginPath();
        ctx.moveTo(bx0, by);
        ctx.lineTo(bx1, by + 90);
        ctx.moveTo(bx1, by);
        ctx.lineTo(bx0, by + 90);
        ctx.stroke();
      }
    }
    // Sturdy wooden plank deck surface (double-stroke graphite!)
    ctx.fillStyle = l.accent;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(sx - 4, l.y, l.w + 8, l.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e5be8a';
    ctx.fillRect(sx, l.y + 3, l.w, 10);
    ctx.strokeStyle = 'rgba(45,40,34,0.35)';
    ctx.lineWidth = 1.8;
    for (let jx = sx + 48; jx < sx + l.w - 18; jx += 56) {
      ctx.beginPath();
      ctx.moveTo(jx, l.y + 2);
      ctx.lineTo(jx, l.y + l.h - 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Optional decorative fire escape mounted on building side wall
  if (l.hasFireEscape) {
    drawFireEscape(
      ctx,
      l.hasFireEscape === 'left' ? sx : sx + l.w,
      l.y,
      l.y + l.h,
      l.hasFireEscape,
    );
  }

  // Optional rooftop water tower, chimney, or vent
  if (l.hasWaterTower) {
    const wx = sx + 74;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx - 22, l.y);
    ctx.lineTo(wx - 14, l.y - 36);
    ctx.moveTo(wx + 22, l.y);
    ctx.lineTo(wx + 14, l.y - 36);
    ctx.moveTo(wx - 19, l.y - 16);
    ctx.lineTo(wx + 19, l.y - 16);
    ctx.stroke();
    ctx.fillStyle = '#b9936d';
    ctx.fillRect(wx - 28, l.y - 82, 56, 46);
    ctx.strokeRect(wx - 28, l.y - 82, 56, 46);
    ctx.fillStyle = '#9c7858';
    ctx.beginPath();
    ctx.moveTo(wx - 34, l.y - 82);
    ctx.lineTo(wx, l.y - 108);
    ctx.lineTo(wx + 34, l.y - 82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (l.hasChimney) {
    const cx = sx + 48;
    ctx.fillStyle = '#b67d6a';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.fillRect(cx, l.y - 46, 36, 48);
    ctx.strokeRect(cx, l.y - 46, 36, 48);
    ctx.fillRect(cx - 4, l.y - 54, 44, 10);
    ctx.strokeRect(cx - 4, l.y - 54, 44, 10);
  }
  if (l.hasVent) {
    const vx = sx + l.w - 86;
    ctx.fillStyle = '#b0b8bd';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(vx, l.y - 26, 42, 26);
    ctx.strokeRect(vx, l.y - 26, 42, 26);
  }

  // Arched stone tunnel exit facade on opening rooftop terrace
  if (l.style === 'start') {
    ctx.fillStyle = '#9e978b';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(sx + 16, l.y - 150, 118, 152, [60, 60, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2d2620';
    ctx.beginPath();
    ctx.roundRect(sx + 34, l.y - 122, 82, 124, [42, 42, 0, 0]);
    ctx.fill();
    const g = ctx.createRadialGradient(sx + 75, l.y - 52, 8, sx + 75, l.y - 52, 60);
    g.addColorStop(0, 'rgba(255, 224, 126, 0.72)');
    g.addColorStop(1, 'rgba(255, 224, 126, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx + 34, l.y - 122, 82, 124);
  }

  // Main brick building wall body
  ctx.fillStyle = l.accent;
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.fillRect(sx, l.y, l.w, l.h);
  ctx.strokeRect(sx, l.y, l.w, l.h);

  // Hand-drawn subtle brick hatching + warm glowing apartment windows
  ctx.strokeStyle = 'rgba(72, 46, 34, 0.22)';
  ctx.lineWidth = 1.6;
  for (let by = l.y + 38; by < l.y + l.h; by += 26) {
    ctx.beginPath();
    ctx.moveTo(sx + 6, by);
    ctx.lineTo(sx + l.w - 6, by);
    ctx.stroke();
  }
  for (let wy = l.y + 42; wy < l.y + l.h - 24; wy += 52) {
    for (let wx = sx + 30; wx < sx + l.w - 44; wx += 78) {
      ctx.fillStyle = 'rgba(255, 240, 192, 0.72)';
      ctx.fillRect(wx, wy, 28, 32);
      ctx.strokeRect(wx, wy, 28, 32);
      ctx.beginPath();
      ctx.moveTo(wx + 14, wy);
      ctx.lineTo(wx + 14, wy + 32);
      ctx.moveTo(wx, wy + 16);
      ctx.lineTo(wx + 28, wy + 16);
      ctx.stroke();
    }
  }

  // Crisp concrete rooftop parapet cornice rim (high-contrast landing plane!)
  ctx.fillStyle = '#ece5d6';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(sx - 6, l.y - 2, l.w + 12, 22, 5);
  ctx.fill();
  ctx.stroke();

  // Slanted cardboard/wooden construction chute peeking off the Goal Deck right edge!
  if (l.style === 'goal') {
    const lx = ROOFTOP_COURSE.chuteLipX - cameraX;
    const ly = ROOFTOP_COURSE.chuteLipY;
    ctx.fillStyle = '#d3a56f';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(lx - 12, ly + 8);
    ctx.lineTo(lx + 150, ly + 178);
    ctx.lineTo(lx + 150, ly + 210);
    ctx.lineTo(lx - 12, ly + 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Playful "TO RACE ↓" sketched arrow
    ctx.fillStyle = '#fff9ea';
    ctx.font = `700 13px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.fillText('CHUTE ↘', lx + 64, ly - 10 + Math.sin(time * 4.5) * 4);
  }

  ctx.restore();
}

function drawMovingPlatform(
  ctx: CanvasRenderingContext2D,
  m: RooftopMovingPlatform,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = m.x - cameraX;
  if (sx + m.w < -40 || sx > canvasWidth + 40) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (m.kind === 'washer') {
    // Hanging ropes from top edge of sketchbook page!
    ctx.strokeStyle = 'rgba(54, 48, 42, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx + 16, 0);
    ctx.lineTo(sx + 16, m.y);
    ctx.moveTo(sx + m.w - 16, 0);
    ctx.lineTo(sx + m.w - 16, m.y);
    ctx.stroke();
    // Metal/wood window-washer basket
    ctx.fillStyle = '#b4c2cb';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(sx, m.y, m.w, m.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 4, m.y - 18, m.w - 8, 18);
  } else {
    // Floating sketchbook timber beam with diagonal pencil accents!
    ctx.fillStyle = '#e0b878';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(sx, m.y, m.w, m.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(45,40,34,0.32)';
    ctx.lineWidth = 2;
    for (let x = sx + 22; x < sx + m.w - 16; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, m.y + 4);
      ctx.lineTo(x + 10, m.y + m.h - 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawStripedAwning(
  ctx: CanvasRenderingContext2D,
  aw: RooftopAwning,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = aw.x - cameraX;
  if (sx + aw.w < -40 || sx > canvasWidth + 40) return;

  ctx.save();
  ctx.translate(sx + aw.w * 0.5, aw.y + aw.h * 0.5 + aw.squish);
  ctx.scale(1 + aw.squish * 0.014, Math.max(0.65, 1 - aw.squish * 0.02));
  const hw = aw.w * 0.5;
  const hh = aw.h * 0.5;

  // Striped scalloped storefront awning
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-hw, -hh, aw.w, aw.h, [10, 10, 4, 4]);
  ctx.fill();
  ctx.stroke();

  const stripes = 5;
  const sw = aw.w / stripes;
  for (let i = 0; i < stripes; i += 2) {
    ctx.fillStyle = aw.stripeColor;
    ctx.fillRect(-hw + i * sw + 2, -hh + 2, sw - 2, aw.h - 4);
  }
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-hw, -hh, aw.w, aw.h, [10, 10, 4, 4]);
  ctx.stroke();

  // Upward boing arrow cue
  const ay = -hh - 24 + Math.sin(time * 5.6) * 5;
  ctx.strokeStyle = aw.stripeColor;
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

// ============================================================================
// RENDERING: CHUTE SLIDE -> STRIPED AWNING BOING -> GO-KART LANDING SEQUENCE
// ============================================================================

function drawChuteAndAwningTransition(
  ctx: CanvasRenderingContext2D,
  rt: RooftopState,
  hero: HeroKind,
  heroRenderer: SpriteRenderer,
  assets: Record<string, HTMLImageElement | null>,
  canvasWidth: number,
  canvasHeight: number,
  selectedHat: HatId = 'none',
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm lined-notebook city sky backdrop
  drawRooftopSkylineBackdrop(ctx, 2600, canvasWidth, canvasHeight, rt.time);

  // Tall brick building side wall on the left framing the chute!
  ctx.fillStyle = '#cf8f78';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.5;
  ctx.fillRect(-20, 40, 455, canvasHeight);
  ctx.strokeRect(-20, 40, 455, canvasHeight);
  ctx.fillStyle = '#ece5d6';
  ctx.fillRect(-20, 40, 465, 24);
  ctx.strokeRect(-20, 40, 465, 24);

  // Sketched warm apartment windows on the tall brick wall
  ctx.strokeStyle = 'rgba(72,46,34,0.28)';
  ctx.lineWidth = 2;
  for (let wy = 110; wy < canvasHeight - 90; wy += 95) {
    for (let wx = 70; wx < 360; wx += 130) {
      ctx.fillStyle = 'rgba(255, 240, 192, 0.78)';
      ctx.fillRect(wx, wy, 56, 62);
      ctx.strokeRect(wx, wy, 56, 62);
    }
  }

  // City street below at bottom
  ctx.fillStyle = '#9aa0a4';
  ctx.fillRect(0, canvasHeight - 96, canvasWidth, 96);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, canvasHeight - 96);
  ctx.lineTo(canvasWidth, canvasHeight - 96);
  ctx.stroke();

  // Slanted cardboard/wooden construction chute angled down-right!
  ctx.fillStyle = '#d3a56f';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(410, 140);
  ctx.lineTo(845, 504);
  ctx.lineTo(845, 558);
  ctx.lineTo(410, 198);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Inner cardboard ribs
  ctx.strokeStyle = 'rgba(72,46,34,0.35)';
  ctx.lineWidth = 2.4;
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const rx = 410 + (845 - 410) * t;
    const ry = 140 + (504 - 140) * t;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx, ry + 54);
    ctx.stroke();
  }

  // Striped red-and-cream bouncy storefront awning directly beneath the chute lip!
  const awX = 805;
  const awY = 562;
  const awW = 190;
  const awH = 44;
  ctx.save();
  ctx.translate(awX + awW * 0.5, awY + awH * 0.5 + rt.chuteAwningSquish);
  ctx.scale(
    1 + rt.chuteAwningSquish * 0.012,
    Math.max(0.62, 1 - rt.chuteAwningSquish * 0.022),
  );
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-awW * 0.5, -awH * 0.5, awW, awH, [14, 14, 6, 6]);
  ctx.fill();
  ctx.stroke();
  const sw = awW / 5;
  for (let i = 0; i < 5; i += 2) {
    ctx.fillStyle = '#df5f55';
    ctx.fillRect(-awW * 0.5 + i * sw + 2, -awH * 0.5 + 2, sw - 2, awH - 4);
  }
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-awW * 0.5, -awH * 0.5, awW, awH, [14, 14, 6, 6]);
  ctx.stroke();
  ctx.restore();

  // Compute hero arc position during chute slide or awning boing!
  const isPotato = hero === 'potato';
  const hDrawH = isPotato ? 96 : 102;
  const hDrawW = Math.round(hDrawH * (isPotato ? 278 / 384 : 202 / 402)) + 10;
  let hx = 430;
  let hy = 152;
  let hRot = 0.62;

  if (rt.phase === 'chute_slide') {
    const t = clamp(rt.phaseTimer / ROOFTOP_COURSE.chuteSlideSec, 0, 1);
    const e = t * t * (3 - 2 * t);
    hx = 430 + (830 - 430) * e;
    hy = 132 + (504 - 132) * e;
    hRot = 0.58 + Math.sin(t * 14) * 0.05;
  } else {
    const t = clamp(rt.phaseTimer / ROOFTOP_COURSE.awningBoingSec, 0, 1);
    hx = 865 + (canvasWidth + 60 - 865) * t;
    hy = 528 - Math.sin(t * Math.PI) * 280 + t * 80;
    hRot = -0.3 + t * 0.9;
  }

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(hRot);
  heroRenderer.draw(
    ctx,
    {currentAction: 'jump', currentFrame: 2, timer: 0},
    -hDrawW * 0.5,
    -hDrawH * 0.5,
    hDrawW,
    hDrawH,
    assets,
    false,
  );
  drawHeroHat(
    ctx,
    selectedHat,
    0,
    -hDrawH * 0.5,
    hDrawW,
    hDrawH,
    1,
    false,
    rt.time,
    hero,
  );
  ctx.restore();

  // Sketchy banner pill framing the joyful transition!
  ctx.fillStyle = '#fff9e2';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(canvasWidth * 0.5 - 165, 28, 330, 44, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8a5300';
  ctx.font = `700 20px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    rt.phase === 'chute_slide'
      ? 'Down the Chute!'
      : 'BOING to the Street Race!',
    canvasWidth * 0.5,
    50,
  );

  // Local dust/speed/spark particles
  for (const pt of rt.localParticles) {
    const a = clamp(1 - pt.life / pt.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    if (pt.shape === 'dust') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, pt.size), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'speed') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-pt.size * 0.5, 0);
      ctx.lineTo(pt.size * 0.5, 0);
      ctx.stroke();
    } else {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-pt.size, 0);
      ctx.lineTo(pt.size, 0);
      ctx.moveTo(0, -pt.size);
      ctx.lineTo(0, pt.size);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawKartLandingScene(
  ctx: CanvasRenderingContext2D,
  rt: RooftopState,
  hero: HeroKind,
  kartRenderer: SpriteRenderer,
  onionRenderer: SpriteRenderer,
  buddyRenderer: SpriteRenderer,
  assets: Record<string, HTMLImageElement | null>,
  canvasWidth: number,
  canvasHeight: number,
) {
  ctx.save();
  // Frame the starting line of Onion Jim's Street Race!
  const bg = assets['bg_street_race'];
  if (bg && bg.complete && bg.naturalWidth > 0) {
    const scale = canvasHeight / bg.naturalHeight;
    const dw = Math.round(bg.naturalWidth * scale);
    ctx.drawImage(bg, 0, 0, Math.max(canvasWidth, dw), canvasHeight);
  } else {
    ctx.fillStyle = '#faf3e3';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // Cheering off-duty buddy hero on sidewalk
  const isCarrotBuddy = hero === 'potato';
  const bH = isCarrotBuddy ? 82 : 76;
  const bW = Math.round(bH * (isCarrotBuddy ? 202 / 402 : 278 / 384)) + 8;
  const cheerHop = Math.abs(Math.sin(rt.time * 8)) * 12;
  buddyRenderer.draw(
    ctx,
    rt.buddyAnim,
    SR_COURSE.startX + 42,
    SR_COURSE.sidewalkY - bH - cheerHop,
    bW,
    bH,
    assets,
    false,
  );

  // Onion Jim revving right beside the player kart!
  const rY = SR_COURSE.roadY + SR_COURSE.rivalLaneOffsetY;
  onionRenderer.draw(ctx, rt.onionAnim, SR_COURSE.startX + 12, rY - 92 + 6, 118, 92, assets, false);

  // Player kart landing squash-bounce!
  const pY = SR_COURSE.roadY + SR_COURSE.playerLaneOffsetY;
  ctx.save();
  ctx.translate(SR_COURSE.startX + 44, pY);
  ctx.scale(rt.kartSquashX, rt.kartSquashY);
  kartRenderer.draw(ctx, rt.kartAnim, -54, -104 + 6, 108, 104, assets, false);
  ctx.restore();

  // Dust puff cloud
  for (const pt of rt.localParticles) {
    const a = clamp(1 - pt.life / pt.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, Math.max(0, pt.size), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#ffe899';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(canvasWidth * 0.5 - 175, 42, 350, 48, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2d2822';
  ctx.font = `700 22px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("Onion Jim's Street Race!", canvasWidth * 0.5, 66);

  ctx.restore();
}

export function drawRooftopScramble(
  ctx: CanvasRenderingContext2D,
  rt: RooftopState,
  w2: W2State,
  p: RooftopPlayerLike,
  hero: HeroKind,
  heroRenderer: SpriteRenderer,
  brawlerSlabRenderer: SpriteRenderer,
  brawlerPillarRenderer: SpriteRenderer,
  starRenderer: SpriteRenderer,
  flagRenderer: SpriteRenderer,
  moundRenderer: SpriteRenderer,
  poofRenderer: SpriteRenderer,
  kartRenderer: SpriteRenderer,
  onionRenderer: SpriteRenderer,
  buddyRenderer: SpriteRenderer,
  assets: Record<string, HTMLImageElement | null>,
  canvasWidth: number,
  canvasHeight: number,
  selectedHat: HatId = 'none',
) {
  if (rt.phase === 'chute_slide' || rt.phase === 'awning_boing') {
    drawChuteAndAwningTransition(
      ctx,
      rt,
      hero,
      heroRenderer,
      assets,
      canvasWidth,
      canvasHeight,
      selectedHat,
    );
    return;
  }
  if (rt.phase === 'kart_land' || rt.phase === 'done') {
    drawKartLandingScene(
      ctx,
      rt,
      hero,
      kartRenderer,
      onionRenderer,
      buddyRenderer,
      assets,
      canvasWidth,
      canvasHeight,
    );
    return;
  }

  drawRooftopSkylineBackdrop(ctx, rt.cameraX, canvasWidth, canvasHeight, rt.time);

  // Rooftop ledges & scaffolding decks
  for (const l of rt.ledges) {
    drawRooftopLedge(ctx, l, rt.cameraX, canvasWidth, rt.time);
  }
  // Moving window-washer scaffolds & floating beams
  for (const m of rt.moving) {
    drawMovingPlatform(ctx, m, rt.cameraX, canvasWidth);
  }
  // Striped bouncy storefront awnings
  for (const aw of rt.awnings) {
    drawStripedAwning(ctx, aw, rt.cameraX, canvasWidth, rt.time);
  }

  // Goal mound + pocket flag on the tall final rooftop deck!
  const gx = ROOFTOP_COURSE.goalX - rt.cameraX;
  if (gx > -200 && gx < canvasWidth + 200) {
    const mw = 148;
    const mh = Math.round(mw / (425 / 185));
    moundRenderer.draw(
      ctx,
      rt.goalMoundAnim,
      gx - mw * 0.5,
      ROOFTOP_COURSE.goalDeckY - mh + 10,
      mw,
      mh,
      assets,
      false,
    );
    if (rt.phase === 'flag_unfurl') {
      const fh = 215;
      const fw = Math.round(fh * (207 / 431));
      const fx = gx - fw * 0.25;
      const fy = ROOFTOP_COURSE.goalDeckY - fh - 10;
      ctx.save();
      ctx.beginPath();
      ctx.rect(fx - 8, fy - 12, fw * (0.28 + 0.78 * rt.flagUnfurl) + 16, fh + 24);
      ctx.clip();
      flagRenderer.draw(ctx, rt.goalFlagAnim, fx, fy, fw, fh, assets, false);
      ctx.restore();
    }
  }

  // Collectible Stars (main-path golden glow + bonus shimmer!)
  for (const s of rt.stars) {
    if (s.collected) continue;
    const sx = s.x - rt.cameraX;
    if (sx < -60 || sx > canvasWidth + 60) continue;
    const isMain = s.mainIndex !== null;
    const size = isMain ? 60 : 42;
    const bobY = Math.sin(rt.time * 3.1 + s.bobOffset) * 6.5;
    const g = ctx.createRadialGradient(sx, s.y + bobY, 4, sx, s.y + bobY, size * 0.8);
    g.addColorStop(0, isMain ? 'rgba(255, 224, 115, 0.62)' : 'rgba(255, 236, 155, 0.42)');
    g.addColorStop(1, 'rgba(255, 224, 115, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, s.y + bobY, Math.max(0, size * 0.8), 0, Math.PI * 2);
    ctx.fill();
    starRenderer.draw(ctx, s.animState, sx - size * 0.5, s.y + bobY - size * 0.5, size, size, assets, false);
  }

  // Hidden Golden Sketch Pencil ('world2_level1')
  const gp = rt.goldenPencil;
  if (!gp.collected) {
    const gpx = gp.x - rt.cameraX;
    if (gpx > -70 && gpx < canvasWidth + 70) {
      drawGoldenPencil(ctx, gpx, gp.y, rt.time, 1.0, {dimmed: gp.alreadyFound});
    }
  }

  // Building Material Brawlers
  for (const b of rt.brawlers) {
    drawBrawlerEntity(
      ctx,
      b,
      b.kind === 'slab' ? brawlerSlabRenderer : brawlerPillarRenderer,
      assets,
      rt.cameraX,
      rt.time,
    );
  }

  // Active Hero (Potato or Carrot)
  const psx = p.x - rt.cameraX;
  const blinkSkip = p.invulnTimer > 0 && Math.floor(p.invulnTimer * 12) % 2 === 1;
  if (p.isGrounded) {
    ctx.save();
    ctx.fillStyle = THEME.shadowInk;
    ctx.beginPath();
    ctx.ellipse(psx + p.w * 0.5, p.y + p.h + 2, Math.max(0, p.w * 0.5), 6, 0, 0, Math.PI * 2);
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
    rt.time,
    hero,
  );
  ctx.restore();

  // Shared VFX + local sparkles/confetti
  drawW2Vfx(ctx, w2, poofRenderer, assets, rt.cameraX);
  for (const pt of rt.localParticles) {
    const a = clamp(1 - pt.life / pt.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(pt.x - rt.cameraX, pt.y);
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
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, pt.size), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
