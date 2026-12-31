// tslint:disable
/* eslint-disable */
import {THEME} from './constants';
import {
  drawGoldenPencil,
  drawHeroHat,
  getHatTopClearance,
  hasGoldenPencil,
  HatId,
  HERO_TRAITS,
} from './progression';
import {HeroKind} from './levelData';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {
  playBossSlam,
  playBossSteam,
  playConcreteCrunch,
  playDizzySpin,
  playLandingThud,
  stopAllNaturalSfx,
} from './utils/naturalSfx';
import {drawW2Vfx, W2State, World2StageId} from './world2';

// Exact top-level World 2 stage ID for Building Boss
export const WORLD2_LEVEL4_STAGE_ID: World2StageId = 'world2_level4';

// ============================================================================
// WORLD 2 — LEVEL 4: "BUILDING BOSS" (5 HP, 2 PHASES)
// Self-contained hand-drawn lined-notebook sketchbook ink-and-wash boss arena
// matching constructionClimb.ts and rooftopScramble.ts.
// ============================================================================

export const BB_ARENA = {
  // Logical playfield uses full 1376x768 canvas with safe 1280px inner plaza
  left: 48,
  right: 1328,
  top: 84,
  floorY: 638,
  // Boss tower geometry (exact match to sketch spec)
  bodyW: 172,
  bodyH: 240,
  legH: 38,
  maxHp: 5,
  // Safe center shuffle bounds so fists NEVER leave screen or wedge into walls
  bossMinCenterX: 430,
  bossMaxCenterX: 946,
  // Player safe spawn on left plaza floor during intro
  playerSpawnX: 196,
  // Two low wooden/steel scaffolding ledges (cleanly inside arena, clear jump reach)
  scaffolds: [
    {id: 'bb_scaff_l', x: 112, y: 498, w: 205, h: 24},
    {id: 'bb_scaff_r', x: 1059, y: 498, w: 205, h: 24},
  ],
  // Timings (balanced slightly harder than 3-HP Captain Cake, yet fair & readable)
  introDurationSec: 2.45,
  phase1WindupSec: 0.85,
  phase2WindupSec: 0.62,
  slamDownDurationSec: 0.24,
  phase1StuckSec: 2.75,
  phase2StuckSec: 2.05,
  yankFreeSec: 0.48,
  phase2RoarSec: 1.15,
  defeatWobbleSec: 1.25,
  defeatDropSec: 0.72,
  // Post-stomp "stay on head" angry throw counterattack
  headStayGraceSec: 1.25,
  angryWarnSec: 0.55,
  throwReachSec: 0.35,
  throwSweepSec: 0.15,
  throwHoldSec: 0.18,
  throwReturnSec: 0.28,
  throwCancelReturnSec: 0.28,
  throwImpactFlashSec: 0.22,
  throwSwoopSec: 0.34,
  angryThrowDamage: 2,
  angryThrowSpeedX: 460,
  angryThrowSpeedY: -540,
  angryThrowFlightInvulnSec: 1.4,
  angryThrowLandInvulnSec: 1.4,
  angryGlareAfterSec: 0,
  headCollisionDisableSec: 0.45,
  dizzyDurationSec: 2.0,
  // Scores
  scorePerStomp: 300,
  scoreVictoryBonus: 1000,
};

export type ThrowArmPhase =
  | 'idle'
  | 'reach'
  | 'sweep'
  | 'hold'
  | 'return'
  | 'cancel_return';

export type BuildingBossPhase =
  | 'intro'
  | 'shuffle'
  | 'windup'
  | 'slam_down'
  | 'fist_stuck'
  | 'yank_free'
  | 'phase2_roar'
  | 'defeat_wobble'
  | 'defeat_drop'
  | 'victory';

export type ArmSide = 'left' | 'right';

export interface BossArmState {
  side: ArmSide;
  // Hand/fist center coordinates (clamped inside arena bounds every tick)
  fistX: number;
  fistY: number;
  fistW: number;
  fistH: number;
  // Elbow/forearm mid-joint for multi-segment concrete arm rendering & walkable ramp
  elbowX: number;
  elbowY: number;
  // Visual raise/slam progress (0 = idle side hang, 1 = high overhead, -1 = planted in floor)
  pose: 'idle' | 'windup' | 'slam' | 'stuck' | 'yank' | 'defeat';
  targetImpactX: number;
  damageActive: boolean;
}

export interface BossShockwave {
  id: number;
  x: number;
  y: number;
  dir: 1 | -1;
  speed: number;
  w: number;
  h: number;
  life: number;
  maxLife: number;
}

export interface BossDebris {
  id: number;
  x: number;
  y: number;
  vy: number;
  r: number;
  rot: number;
  vRot: number;
  warnTimer: number; // > 0 displays faint vertical drop warning ticks before falling
  seed: number;
}

export interface BossParticle {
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
  shape: 'dust' | 'crumb' | 'spark' | 'confetti' | 'sweat' | 'steam';
}

export interface WalkableRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BossCrackLine {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  xm: number;
  ym: number;
  tier: number; // visible when damageTaken >= tier
}

export interface BuildingBossState {
  time: number;
  hp: number;
  maxHp: number;
  enraged: boolean; // true during Phase 2 (HP <= 2)
  phase: BuildingBossPhase;
  phaseTimer: number;
  // Boss body center X & feet/bottom Y
  cx: number;
  baseY: number; // bottom of stick legs (normally BB_ARENA.floorY)
  walkPhase: number;
  shuffleDir: 1 | -1;
  shuffleCooldown: number;
  // Active slamming arm
  activeArm: ArmSide;
  lastArm: ArmSide;
  leftArm: BossArmState;
  rightArm: BossArmState;
  // Intro choreography
  introStepCount: number;
  introAlertPlayed: boolean;
  bossBarVisible: boolean;
  // Reaction juice
  hitFlashTimer: number;
  stompCooldown: number;
  hitConsumedThisWindow: boolean;
  leanAngle: number;
  squashX: number;
  squashY: number;
  eyeTrackX: number; // smoothed -1..1 horizontal pupil tracking toward hero
  eyeOpen: number; // 0 = sleeping/ordinary building, 1 = wide angry eyes
  roarTriggered: boolean;
  defeatSfxPlayed: boolean;
  // Drop offset during defeat_drop (0 -> settles onto concrete)
  defeatDropY: number;
  defeatDustSpawned: boolean;
  // Cracked floor mark left while fist is stuck
  floorCrackX: number | null;
  floorCrackAlpha: number;
  // Hazards
  shockwaves: BossShockwave[];
  nextShockwaveId: number;
  debris: BossDebris[];
  nextDebrisId: number;
  // Pre-seeded deterministic window cracks (progressive HP 5 -> 0)
  cracks: BossCrackLine[];
  // Post-stomp "stay on head" angry throw counterattack state
  postStompWindow: boolean;
  headStayTimer: number;
  angryWarnTimer: number;
  angryWarnSfxPlayed: boolean;
  angryRedEyes: boolean;
  angryGlareTimer: number;
  angrySteamTimer: number;
  throwActive: boolean;
  throwInFlight: boolean;
  throwDamageApplied: boolean;
  throwCooldown: number;
  throwElapsed: number;
  headCollisionDisableTimer: number;
  // Visual free-hand swat / grab-and-throw animation state
  throwArmSide: ArmSide | null;
  throwArmPhase: ThrowArmPhase;
  throwArmTimer: number;
  throwArmDir: 1 | -1;
  throwArmStartX: number;
  throwArmStartY: number;
  throwArmTargetX: number;
  throwArmTargetY: number;
  throwArmCurrentX: number;
  throwArmCurrentY: number;
  throwArmContactX: number;
  throwArmContactY: number;
  throwArmHandOpen: number; // 0 = clenched fist, 1 = splayed open hand
  throwArmCancelStartOpen: number;
  throwArmHandAngle: number;
  throwSwoopTimer: number;
  throwImpactFlashTimer: number;
  // Post-landing character-specific dizzy halo (~2.0s on concrete arena floor)
  dizzyTimer: number;
  dizzyTime: number;
  // Phase 3: Hidden Golden Sketch Pencil ('world2_level4')
  goldenPencil: {x: number; y: number; collected: boolean; alreadyFound: boolean};
  // Local VFX
  particles: BossParticle[];
  dustCrumbsTimer: number;
}

export interface BossPlayerLike {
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

export interface BossInput {
  moveAxis: number;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  usingTouch: boolean;
  assistOn: boolean;
}

export interface BossHooks {
  playJump: () => void;
  playLanding: () => void;
  playStomp: () => void;
  playSuperBounce: () => void;
  playSlamThump: () => void;
  playStepThump: () => void;
  playIntroAlert: () => void;
  playRoar: () => void;
  playYankPop: () => void;
  playDefeatRumble: () => void;
  playVictoryFanfare: () => void;
  playAngryWarn: () => void;
  onHeroStompVoice: () => void;
  onPlayerHurt: (
    fromX: number,
    damage?: number,
    opts?: {
      invulnDuration?: number;
      skipKnockback?: boolean;
      bypassInvuln?: boolean;
    },
  ) => void;
  onScore: (pts: number) => void;
  onHudSync: (info: {
    hp: number;
    phase: BuildingBossPhase;
    bossBarVisible: boolean;
    enraged: boolean;
  }) => void;
  onHitStop: (sec: number, shakeAmp: number, shakeSec: number) => void;
  onPlayerLand?: () => void;
  onGoldenPencilCollected?: (x: number, y: number) => void;
  onBossDefeated?: () => void;
  onStageClear?: () => void;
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

function buildDeterministicCracks(): BossCrackLine[] {
  // Coordinates relative to body center X ([-bodyW/2, bodyW/2]) and body top Y ([0, bodyH])
  const lines: BossCrackLine[] = [
    // Tier 1 (HP 4)
    {x0: -58, y0: 146, xm: -42, ym: 162, x1: -26, y1: 158, tier: 1},
    {x0: -42, y0: 162, xm: -48, ym: 184, x1: -36, y1: 202, tier: 1},
    {x0: 44, y0: 196, xm: 56, ym: 210, x1: 70, y1: 204, tier: 1},
    // Tier 2 (HP 3)
    {x0: 26, y0: 140, xm: 46, ym: 158, x1: 64, y1: 174, tier: 2},
    {x0: 46, y0: 158, xm: 34, ym: 178, x1: 22, y1: 198, tier: 2},
    {x0: -76, y0: 188, xm: -58, ym: 200, x1: -44, y1: 224, tier: 2},
    {x0: -18, y0: 168, xm: -2, ym: 186, x1: 16, y1: 180, tier: 2},
    // Tier 3 (HP 2 - Phase 2!)
    {x0: -72, y0: 28, xm: -50, ym: 44, x1: -64, y1: 68, tier: 3},
    {x0: 66, y0: 36, xm: 48, ym: 54, x1: 68, y1: 82, tier: 3},
    {x0: -16, y0: 120, xm: 0, ym: 138, x1: -12, y1: 162, tier: 3},
    {x0: 12, y0: 204, xm: 32, ym: 218, x1: 58, y1: 236, tier: 3},
    // Tier 4 (HP 1)
    {x0: -40, y0: 8, xm: -24, ym: 36, x1: -8, y1: 24, tier: 4},
    {x0: 14, y0: 10, xm: 28, ym: 38, x1: 52, y1: 28, tier: 4},
    {x0: -68, y0: 112, xm: -38, ym: 128, x1: -18, y1: 114, tier: 4},
    {x0: 26, y0: 118, xm: 54, ym: 128, x1: 78, y1: 108, tier: 4},
    {x0: -42, y0: 206, xm: -20, ym: 226, x1: 4, y1: 236, tier: 4},
    // Tier 5 (HP 0 - heavy shatter)
    {x0: -82, y0: 76, xm: -44, ym: 94, x1: -8, y1: 78, tier: 5},
    {x0: 8, y0: 82, xm: 44, ym: 100, x1: 82, y1: 72, tier: 5},
    {x0: -26, y0: 54, xm: 2, ym: 88, x1: 28, y1: 58, tier: 5},
    {x0: -62, y0: 152, xm: -18, ym: 184, x1: 18, y1: 152, tier: 5},
    {x0: 18, y0: 152, xm: 52, ym: 188, x1: 78, y1: 224, tier: 5},
  ];
  return lines;
}

function makeDefaultArm(side: ArmSide, bossCx: number, bossTopY: number): BossArmState {
  const dir = side === 'left' ? -1 : 1;
  return {
    side,
    fistX: bossCx + dir * (BB_ARENA.bodyW * 0.5 + 98),
    fistY: bossTopY + 148,
    fistW: 78,
    fistH: 64,
    elbowX: bossCx + dir * (BB_ARENA.bodyW * 0.5 + 54),
    elbowY: bossTopY + 108,
    pose: 'idle',
    targetImpactX: bossCx + dir * 210,
    damageActive: false,
  };
}

function getBossTopY(bs: BuildingBossState): number {
  return bs.baseY - BB_ARENA.legH - BB_ARENA.bodyH + bs.defeatDropY;
}

function getShoulderPos(
  bs: BuildingBossState,
  side: ArmSide,
): {x: number; y: number} {
  const dir = side === 'left' ? -1 : 1;
  const topY = getBossTopY(bs);
  return {
    x: bs.cx + dir * (BB_ARENA.bodyW * 0.5 - 6),
    y: topY + 98,
  };
}

/** Clamp any fist center safely inside playable arena bounds every single tick. */
function clampArmToArena(arm: BossArmState) {
  const hw = arm.fistW * 0.5;
  const hh = arm.fistH * 0.5;
  arm.fistX = clamp(
    Number.isFinite(arm.fistX) ? arm.fistX : BB_ARENA.left + hw + 10,
    BB_ARENA.left + hw + 8,
    BB_ARENA.right - hw - 8,
  );
  arm.fistY = clamp(
    Number.isFinite(arm.fistY) ? arm.fistY : BB_ARENA.floorY - hh,
    BB_ARENA.top + hh,
    BB_ARENA.floorY - hh + 4,
  );
  arm.elbowX = clamp(
    Number.isFinite(arm.elbowX) ? arm.elbowX : arm.fistX,
    BB_ARENA.left + 18,
    BB_ARENA.right - 18,
  );
  arm.elbowY = clamp(
    Number.isFinite(arm.elbowY) ? arm.elbowY : arm.fistY - 40,
    BB_ARENA.top,
    BB_ARENA.floorY - 12,
  );
}

/** Exact walkable stepping-arm surfaces exposed while a giant fist is wedged in the floor. */
export function getStuckArmWalkableSurfaces(
  bs: BuildingBossState,
): WalkableRect[] {
  if (bs.phase !== 'fist_stuck') return [];
  const arm = bs.activeArm === 'left' ? bs.leftArm : bs.rightArm;
  const dir = arm.side === 'left' ? -1 : 1;
  const shoulder = getShoulderPos(bs, arm.side);

  // Step 1: Giant rocky fist flat top (generous width, ~62px above concrete floor)
  const fistTopY = arm.fistY - arm.fistH * 0.5;
  const fistRect: WalkableRect = {
    x: arm.fistX - arm.fistW * 0.5 - 8,
    y: fistTopY,
    w: arm.fistW + 16,
    h: 18,
  };

  // Step 2: Bulky concrete forearm stepping block bridging fist toward shoulder
  const midX = (arm.fistX + shoulder.x) * 0.5;
  const midY = Math.min(fistTopY - 62, (fistTopY + shoulder.y) * 0.5 + 8);
  const forearmRect: WalkableRect = {
    x: midX - 52,
    y: midY,
    w: 104,
    h: 18,
  };

  // Step 3: Upper shoulder ledge so Potato/Carrot can hop effortlessly onto head top!
  const shoulderRect: WalkableRect = {
    x: dir < 0 ? shoulder.x - 76 : shoulder.x - 4,
    y: shoulder.y - 6,
    w: 80,
    h: 18,
  };

  return [fistRect, forearmRect, shoulderRect];
}

export function createInitialBuildingBossState(): BuildingBossState {
  const startCx = (BB_ARENA.left + BB_ARENA.right) * 0.5 + 60;
  const startTopY = BB_ARENA.floorY - BB_ARENA.legH - BB_ARENA.bodyH;
  return {
    time: 0,
    hp: BB_ARENA.maxHp,
    maxHp: BB_ARENA.maxHp,
    enraged: false,
    phase: 'intro',
    phaseTimer: 0,
    cx: startCx,
    baseY: BB_ARENA.floorY,
    walkPhase: 0,
    shuffleDir: -1,
    shuffleCooldown: 0.9,
    activeArm: 'left',
    lastArm: 'right',
    leftArm: makeDefaultArm('left', startCx, startTopY),
    rightArm: makeDefaultArm('right', startCx, startTopY),
    introStepCount: 0,
    introAlertPlayed: false,
    bossBarVisible: false,
    hitFlashTimer: 0,
    stompCooldown: 0,
    hitConsumedThisWindow: false,
    leanAngle: 0,
    squashX: 1,
    squashY: 1,
    eyeTrackX: -0.4,
    eyeOpen: 0,
    roarTriggered: false,
    defeatSfxPlayed: false,
    defeatDropY: 0,
    defeatDustSpawned: false,
    floorCrackX: null,
    floorCrackAlpha: 0,
    shockwaves: [],
    nextShockwaveId: 1,
    debris: [],
    nextDebrisId: 1,
    cracks: buildDeterministicCracks(),
    postStompWindow: false,
    headStayTimer: 0,
    angryWarnTimer: 0,
    angryWarnSfxPlayed: false,
    angryRedEyes: false,
    angryGlareTimer: 0,
    angrySteamTimer: 0,
    throwActive: false,
    throwInFlight: false,
    throwDamageApplied: false,
    throwCooldown: 0,
    throwElapsed: 0,
    headCollisionDisableTimer: 0,
    throwArmSide: null,
    throwArmPhase: 'idle',
    throwArmTimer: 0,
    throwArmDir: 1,
    throwArmStartX: 0,
    throwArmStartY: 0,
    throwArmTargetX: 0,
    throwArmTargetY: 0,
    throwArmCurrentX: 0,
    throwArmCurrentY: 0,
    throwArmContactX: 0,
    throwArmContactY: 0,
    throwArmHandOpen: 0,
    throwArmCancelStartOpen: 0,
    throwArmHandAngle: 0,
    throwSwoopTimer: 0,
    throwImpactFlashTimer: 0,
    dizzyTimer: 0,
    dizzyTime: 0,
    goldenPencil: {
      x: 214,
      y: 358,
      collected: false,
      alreadyFound: hasGoldenPencil(WORLD2_LEVEL4_STAGE_ID),
    },
    particles: [],
    dustCrumbsTimer: 0.4,
  };
}

/** Resets all visual free-hand throw animation & VFX fields cleanly. */
export function resetBuildingBossThrowArm(bs: BuildingBossState): void {
  bs.throwArmSide = null;
  bs.throwArmPhase = 'idle';
  bs.throwArmTimer = 0;
  bs.throwArmDir = 1;
  bs.throwArmStartX = 0;
  bs.throwArmStartY = 0;
  bs.throwArmTargetX = 0;
  bs.throwArmTargetY = 0;
  bs.throwArmCurrentX = 0;
  bs.throwArmCurrentY = 0;
  bs.throwArmContactX = 0;
  bs.throwArmContactY = 0;
  bs.throwArmHandOpen = 0;
  bs.throwArmCancelStartOpen = 0;
  bs.throwArmHandAngle = 0;
  bs.throwSwoopTimer = 0;
  bs.throwImpactFlashTimer = 0;
}

/** Easing helpers for snappy 3-step hand choreography. */
function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeOutQuart(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u * u;
}

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) * 0.5;
}

/** Computes launch direction toward whichever side has MORE open arena space. */
function computeOpenArenaThrowDir(bs: BuildingBossState): 1 | -1 {
  const distLeft = bs.cx - BB_ARENA.left;
  const distRight = BB_ARENA.right - bs.cx;
  return distLeft >= distRight ? -1 : 1;
}

/** Picks the free giant arm that is NOT stuck in the ground (or matches throwDir if both are free). */
function pickFreeThrowArmSide(
  bs: BuildingBossState,
  throwDir: 1 | -1,
): ArmSide {
  const busyArm =
    bs.phase === 'fist_stuck' ||
    bs.phase === 'slam_down' ||
    bs.phase === 'windup';
  if (busyArm) {
    return bs.activeArm === 'left' ? 'right' : 'left';
  }
  return throwDir < 0 ? 'left' : 'right';
}

/** High-arching elbow solver so the throwing arm arcs gracefully around/over the roof instead of hiding the eyes. */
function solveThrowArmElbow(
  bs: BuildingBossState,
  arm: BossArmState,
): void {
  const shoulder = getShoulderPos(bs, arm.side);
  const armDir = arm.side === 'left' ? -1 : 1;
  const topY = getBossTopY(bs);
  const crossingFace =
    Math.sign(arm.fistX - bs.cx) !== armDir || arm.fistY < topY + 56;
  if (crossingFace) {
    // Pull elbow high and outward around the tower's own upper shoulder corner
    const cornerX = shoulder.x + armDir * 52;
    const cornerY = Math.min(shoulder.y - 68, topY + 14);
    arm.elbowX = cornerX + (arm.fistX - cornerX) * 0.22;
    arm.elbowY = cornerY + (arm.fistY - cornerY) * 0.18;
  } else {
    arm.elbowX = (shoulder.x + arm.fistX) * 0.5 + armDir * 24;
    arm.elbowY = Math.min(
      (shoulder.y + arm.fistY) * 0.5 - 24,
      shoulder.y - 16,
    );
  }
}

/** Starts smooth cancel-return when the player jumps off the roof before the throw fires. */
function beginThrowArmCancelReturn(bs: BuildingBossState): void {
  if (bs.throwArmPhase !== 'reach' || !bs.throwArmSide) return;
  const arm = bs.throwArmSide === 'left' ? bs.leftArm : bs.rightArm;
  bs.throwArmPhase = 'cancel_return';
  bs.throwArmTimer = 0;
  bs.throwArmStartX = arm.fistX;
  bs.throwArmStartY = arm.fistY;
  bs.throwArmCurrentX = arm.fistX;
  bs.throwArmCurrentY = arm.fistY;
  bs.throwArmCancelStartOpen = bs.throwArmHandOpen;
}

/** Steps the 3-step visual free-hand throw animation cleanly every fixed tick. */
function updateThrowArmChoreography(
  bs: BuildingBossState,
  p: BossPlayerLike,
  dt: number,
): void {
  if (bs.throwImpactFlashTimer > 0) {
    bs.throwImpactFlashTimer = Math.max(0, bs.throwImpactFlashTimer - dt);
  }
  if (bs.throwSwoopTimer > 0) {
    bs.throwSwoopTimer = Math.max(0, bs.throwSwoopTimer - dt);
  }
  if (bs.throwArmPhase === 'idle' || !bs.throwArmSide) return;

  const arm = bs.throwArmSide === 'left' ? bs.leftArm : bs.rightArm;
  const armDir = arm.side === 'left' ? -1 : 1;
  const shoulder = getShoulderPos(bs, arm.side);
  const topY = getBossTopY(bs);
  const roofTopY = topY - 10;
  const restFistX = bs.cx + armDir * (BB_ARENA.bodyW * 0.5 + 94);
  const restFistY = shoulder.y + 52;
  const throwDir = bs.throwArmDir;

  bs.throwArmTimer += dt;
  arm.damageActive = false;

  if (bs.throwArmPhase === 'reach') {
    // Gently track player's X/Y roof spot so the open splayed hand aims directly at them!
    const pCx = p.x + p.w * 0.5;
    const pCy = p.y + p.h * 0.5;
    const desiredX = clamp(
      pCx - throwDir * 34,
      bs.cx - BB_ARENA.bodyW * 0.5 - 24,
      bs.cx + BB_ARENA.bodyW * 0.5 + 24,
    );
    const desiredY = clamp(pCy - 6, BB_ARENA.top + 48, roofTopY - 10);
    bs.throwArmTargetX = approach(bs.throwArmTargetX, desiredX, 14, dt);
    bs.throwArmTargetY = approach(bs.throwArmTargetY, desiredY, 14, dt);

    const reachT = clamp(bs.throwArmTimer / BB_ARENA.throwReachSec, 0, 1);
    const eased = easeOutCubic(reachT);
    const arcOut = Math.sin(reachT * Math.PI) * armDir * 92;
    const arcUp = -Math.sin(reachT * Math.PI) * 56;
    const tremble =
      reachT >= 0.85
        ? Math.sin(bs.time * 58) * 3.8
        : 0;

    arm.fistX =
      bs.throwArmStartX +
      (bs.throwArmTargetX - bs.throwArmStartX) * eased +
      arcOut +
      tremble;
    arm.fistY =
      bs.throwArmStartY +
      (bs.throwArmTargetY - bs.throwArmStartY) * eased +
      arcUp +
      Math.cos(bs.time * 46) * (reachT >= 0.85 ? 2.5 : 0);

    bs.throwArmCurrentX = arm.fistX;
    bs.throwArmCurrentY = arm.fistY;
    bs.throwArmHandOpen = clamp(reachT * 1.45, 0, 1);
    // Point open splayed hand poised toward the player across the roof
    bs.throwArmHandAngle = throwDir * (0.28 + 0.14 * eased);
    arm.pose = 'windup';
    solveThrowArmElbow(bs, arm);
    clampArmToArena(arm);
  } else if (bs.throwArmPhase === 'sweep') {
    const s = clamp(bs.throwArmTimer / BB_ARENA.throwSweepSec, 0, 1);
    const eased = easeOutQuart(s);
    const endX = clamp(
      bs.cx + throwDir * 246,
      BB_ARENA.left + arm.fistW * 0.5 + 14,
      BB_ARENA.right - arm.fistW * 0.5 - 14,
    );
    const endY = roofTopY - 18;
    const arcY = -Math.sin(s * Math.PI) * 54;

    arm.fistX = bs.throwArmStartX + (endX - bs.throwArmStartX) * eased;
    arm.fistY = bs.throwArmStartY + (endY - bs.throwArmStartY) * eased + arcY;
    bs.throwArmCurrentX = arm.fistX;
    bs.throwArmCurrentY = arm.fistY;
    bs.throwArmTargetX = endX;
    bs.throwArmTargetY = endY;
    bs.throwArmHandOpen = 1;
    // Dynamic follow-through angle fanning boldly into the launch direction!
    bs.throwArmHandAngle = throwDir * (0.55 + 0.72 * eased);
    arm.pose = 'slam';
    solveThrowArmElbow(bs, arm);
    clampArmToArena(arm);

    if (s >= 1) {
      bs.throwArmPhase = 'hold';
      bs.throwArmTimer = 0;
      bs.throwArmStartX = arm.fistX;
      bs.throwArmStartY = arm.fistY;
    }
  } else if (bs.throwArmPhase === 'hold') {
    const u = clamp(bs.throwArmTimer / BB_ARENA.throwHoldSec, 0, 1);
    const settlePush = Math.sin(u * Math.PI) * 14 * throwDir;
    const targetX = clamp(
      bs.cx + throwDir * 246 + settlePush,
      BB_ARENA.left + arm.fistW * 0.5 + 14,
      BB_ARENA.right - arm.fistW * 0.5 - 14,
    );
    const targetY = roofTopY - 14 + Math.sin(u * Math.PI) * 6;
    arm.fistX = targetX;
    arm.fistY = targetY;
    bs.throwArmCurrentX = arm.fistX;
    bs.throwArmCurrentY = arm.fistY;
    bs.throwArmHandOpen = 1 - u * 0.14;
    bs.throwArmHandAngle = throwDir * (1.22 - u * 0.12);
    arm.pose = 'slam';
    solveThrowArmElbow(bs, arm);
    clampArmToArena(arm);

    if (u >= 1) {
      bs.throwArmPhase = 'return';
      bs.throwArmTimer = 0;
      bs.throwArmStartX = arm.fistX;
      bs.throwArmStartY = arm.fistY;
    }
  } else if (bs.throwArmPhase === 'return') {
    const r = clamp(bs.throwArmTimer / BB_ARENA.throwReturnSec, 0, 1);
    const eased = easeInOutCubic(r);
    arm.fistX = bs.throwArmStartX + (restFistX - bs.throwArmStartX) * eased;
    arm.fistY = bs.throwArmStartY + (restFistY - bs.throwArmStartY) * eased;
    bs.throwArmCurrentX = arm.fistX;
    bs.throwArmCurrentY = arm.fistY;
    bs.throwArmHandOpen = Math.max(0, 0.86 * (1 - eased));
    bs.throwArmHandAngle = throwDir * 1.1 * (1 - eased);
    arm.pose = r < 0.85 ? 'yank' : 'idle';
    solveThrowArmElbow(bs, arm);
    clampArmToArena(arm);

    if (r >= 1) {
      bs.throwArmPhase = 'idle';
      bs.throwArmSide = null;
      bs.throwArmTimer = 0;
      bs.throwArmHandOpen = 0;
      bs.throwArmHandAngle = 0;
      arm.pose = 'idle';
    }
  } else if (bs.throwArmPhase === 'cancel_return') {
    const c = clamp(bs.throwArmTimer / BB_ARENA.throwCancelReturnSec, 0, 1);
    const eased = easeOutCubic(c);
    arm.fistX = bs.throwArmStartX + (restFistX - bs.throwArmStartX) * eased;
    arm.fistY = bs.throwArmStartY + (restFistY - bs.throwArmStartY) * eased;
    bs.throwArmCurrentX = arm.fistX;
    bs.throwArmCurrentY = arm.fistY;
    bs.throwArmHandOpen = Math.max(0, bs.throwArmCancelStartOpen * (1 - eased));
    bs.throwArmHandAngle = throwDir * 0.35 * (1 - eased);
    arm.pose = 'idle';
    arm.elbowX = approach(arm.elbowX, (shoulder.x + arm.fistX) * 0.5, 14, dt);
    arm.elbowY = approach(
      arm.elbowY,
      (shoulder.y + arm.fistY) * 0.5 - 22,
      14,
      dt,
    );
    clampArmToArena(arm);

    if (c >= 1) {
      bs.throwArmPhase = 'idle';
      bs.throwArmSide = null;
      bs.throwArmTimer = 0;
      bs.throwArmHandOpen = 0;
      bs.throwArmHandAngle = 0;
      arm.pose = 'idle';
    }
  }
}

/** Clears all post-stomp head-stay & angry-throw state cleanly. */
function clearHeadStayWatch(bs: BuildingBossState, keepGlare = false) {
  bs.postStompWindow = false;
  bs.headStayTimer = 0;
  bs.angryWarnTimer = 0;
  bs.angryWarnSfxPlayed = false;
  bs.angrySteamTimer = 0;
  bs.throwActive = false;
  if (!keepGlare) {
    bs.angryRedEyes = false;
    bs.angryGlareTimer = 0;
  }
}

/** Complete clean reset helper called on entry, retry, Play Again, Restart Boss, and exit. */
export function resetBuildingBoss(bs: BuildingBossState): BuildingBossState {
  stopAllNaturalSfx();
  const fresh = createInitialBuildingBossState();
  Object.assign(bs, fresh);
  return bs;
}

function spawnRoofSteamPuffs(
  bs: BuildingBossState,
  cx: number,
  topY: number,
  countPerCorner = 2,
) {
  const halfW = BB_ARENA.bodyW * 0.5;
  const cols = ['#fffdf8', '#f0ece4', '#e3ddd2'];
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < countPerCorner; i++) {
      bs.particles.push({
        x: cx + side * (halfW + 4) + (Math.random() - 0.5) * 18,
        y: topY - 12 - Math.random() * 6,
        vx: side * (55 + Math.random() * 85),
        vy: -(95 + Math.random() * 115),
        size: 11 + Math.random() * 9,
        color: cols[i % cols.length],
        life: 0,
        maxLife: 0.48 + Math.random() * 0.25,
        rot: Math.random() * Math.PI * 2,
        vRot: side * (1.2 + Math.random() * 1.4),
        shape: 'steam',
      });
    }
  }
}

function spawnDustBurst(
  bs: BuildingBossState,
  x: number,
  y: number,
  count: number,
  spreadX = 160,
  big = false,
) {
  const cols = ['#e6dfd1', '#c9c2b5', '#b0a89b', '#f2ece1'];
  for (let i = 0; i < count; i++) {
    bs.particles.push({
      x: x + (Math.random() - 0.5) * (big ? 86 : 44),
      y: y + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * spreadX * (big ? 1.45 : 1),
      vy: -(big ? 130 : 55) - Math.random() * (big ? 190 : 120),
      size: (big ? 9 : 6) + Math.random() * (big ? 10 : 6),
      color: cols[i % cols.length],
      life: 0,
      maxLife: (big ? 0.88 : 0.58) + Math.random() * 0.32,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 4,
      shape: i % 4 === 0 ? 'crumb' : 'dust',
    });
  }
}

function spawnVictoryConfetti(bs: BuildingBossState, x: number, y: number) {
  const cols = [
    THEME.starGold,
    THEME.heartCoral,
    '#5ca4c4',
    THEME.grassSage,
    '#f7b2c9',
    '#ffec99',
  ];
  for (let i = 0; i < 42; i++) {
    const ang = -Math.PI * 0.96 + Math.random() * Math.PI * 0.92;
    const spd = 140 + Math.random() * 320;
    bs.particles.push({
      x: x + (Math.random() - 0.5) * 80,
      y: y + (Math.random() - 0.5) * 40,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 110,
      size: 7 + Math.random() * 6,
      color: cols[i % cols.length],
      life: 0,
      maxLife: 1.4 + Math.random() * 0.8,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 10,
      shape: 'confetti',
    });
  }
}

function updateArmIdle(
  arm: BossArmState,
  bs: BuildingBossState,
  bob: number,
  dt: number,
) {
  const dir = arm.side === 'left' ? -1 : 1;
  const shoulder = getShoulderPos(bs, arm.side);
  const restFistX = bs.cx + dir * (BB_ARENA.bodyW * 0.5 + 94);
  const restFistY = shoulder.y + 52 + bob * 1.1;
  arm.fistX = approach(arm.fistX, restFistX, 11, dt);
  arm.fistY = approach(arm.fistY, restFistY, 11, dt);
  arm.elbowX = approach(arm.elbowX, (shoulder.x + arm.fistX) * 0.5, 12, dt);
  arm.elbowY = approach(
    arm.elbowY,
    (shoulder.y + arm.fistY) * 0.5 - 22,
    12,
    dt,
  );
  arm.pose = 'idle';
  arm.damageActive = false;
  clampArmToArena(arm);
}

// ============================================================================
// FIXED-STEP UPDATE
// ============================================================================

export function updateBuildingBoss(
  bs: BuildingBossState,
  w2: W2State,
  p: BossPlayerLike,
  input: BossInput,
  heroRenderer: SpriteRenderer,
  dt: number,
  hooks: BossHooks,
  hero: HeroKind = 'potato',
) {
  bs.time += dt;
  const cfg = hooks.config;

  // Tick local particles
  for (let i = bs.particles.length - 1; i >= 0; i--) {
    const pt = bs.particles[i];
    pt.life += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.shape === 'dust') {
      pt.vx *= Math.pow(0.25, dt);
      pt.vy -= 28 * dt;
    } else if (pt.shape === 'steam') {
      pt.vx *= Math.pow(0.32, dt);
      pt.vy -= 52 * dt;
      pt.size += 18 * dt;
      pt.rot += pt.vRot * dt;
    } else if (pt.shape === 'crumb' || pt.shape === 'sweat') {
      pt.vy += 640 * dt;
      pt.rot += pt.vRot * dt;
    } else if (pt.shape === 'confetti') {
      pt.vy += 260 * dt;
      pt.rot += pt.vRot * dt;
    }
    if (pt.life >= pt.maxLife) bs.particles.splice(i, 1);
  }

  // Ambient tiny dust crumbs drifting from damaged concrete body
  const damageTaken = bs.maxHp - bs.hp;
  if (damageTaken > 0 && bs.phase !== 'victory') {
    bs.dustCrumbsTimer -= dt;
    if (bs.dustCrumbsTimer <= 0) {
      bs.dustCrumbsTimer = Math.max(0.18, 0.72 - damageTaken * 0.11);
      const topY = getBossTopY(bs);
      bs.particles.push({
        x: bs.cx + (Math.random() - 0.5) * (BB_ARENA.bodyW - 18),
        y: topY + 60 + Math.random() * 140,
        vx: (Math.random() - 0.5) * 28,
        vy: 10 + Math.random() * 24,
        size: 3 + Math.random() * 3.5,
        color: '#9c958a',
        life: 0,
        maxLife: 0.75,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 5,
        shape: 'crumb',
      });
    }
  }

  if (bs.hitFlashTimer > 0) bs.hitFlashTimer = Math.max(0, bs.hitFlashTimer - dt);
  if (bs.stompCooldown > 0) bs.stompCooldown = Math.max(0, bs.stompCooldown - dt);
  if (bs.throwCooldown > 0) bs.throwCooldown = Math.max(0, bs.throwCooldown - dt);
  if (bs.headCollisionDisableTimer > 0) {
    bs.headCollisionDisableTimer = Math.max(0, bs.headCollisionDisableTimer - dt);
  }
  if (bs.throwInFlight) {
    bs.throwElapsed += dt;
    if (bs.throwElapsed >= 2.4) {
      // Safety guard so throwInFlight can never latch stuck
      bs.throwInFlight = false;
      bs.throwDamageApplied = false;
      bs.throwElapsed = 0;
    }
  }
  if (bs.dizzyTimer > 0) {
    bs.dizzyTimer = Math.max(0, bs.dizzyTimer - dt);
    bs.dizzyTime += dt;
    if (bs.dizzyTimer <= 0) {
      bs.dizzyTime = 0;
    }
  }
  if (bs.angryGlareTimer > 0) {
    bs.angryGlareTimer = Math.max(0, bs.angryGlareTimer - dt);
    if (bs.angryGlareTimer <= 0 && bs.angryWarnTimer <= 0) {
      bs.angryRedEyes = false;
    }
  }
  if (bs.floorCrackAlpha > 0 && bs.phase !== 'fist_stuck') {
    bs.floorCrackAlpha = Math.max(0, bs.floorCrackAlpha - dt * 0.8);
  }
  bs.squashX = approach(bs.squashX, 1, 12, dt);
  bs.squashY = approach(bs.squashY, 1, 12, dt);

  // Smooth horizontal pupil tracking toward active hero
  const pCenterX = p.x + p.w * 0.5;
  const desiredTrack = clamp((pCenterX - bs.cx) / 420, -1, 1);
  bs.eyeTrackX = approach(bs.eyeTrackX, desiredTrack, 7.5, dt);

  const pushHud = () =>
    hooks.onHudSync({
      hp: bs.hp,
      phase: bs.phase,
      bossBarVisible: bs.bossBarVisible,
      enraged: bs.enraged,
    });

  // --- INTRO SEQUENCE (~2.45s, player safely frozen on left plaza side) ---
  if (bs.phase === 'intro') {
    bs.phaseTimer += dt;
    p.vx = 0;
    p.vy = 0;
    p.facing = 'right';
    p.y = BB_ARENA.floorY - p.h;
    p.isGrounded = true;
    if (p.animState.currentAction !== 'idle') {
      p.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
    }
    p.animState = heroRenderer.getNextState(p.animState, dt);

    // Beat 1 (0..0.55s): ordinary still skyscraper
    if (bs.phaseTimer < 0.55) {
      bs.eyeOpen = 0;
      bs.cx = (BB_ARENA.left + BB_ARENA.right) * 0.5 + 88;
    } else if (bs.phaseTimer < 1.05) {
      // Beat 2: Eyes snap wide open with tiny "!" comic doodle + pencil rumble!
      bs.eyeOpen = approach(bs.eyeOpen, 1, 18, dt);
      if (!bs.introAlertPlayed) {
        bs.introAlertPlayed = true;
        hooks.playIntroAlert();
        hooks.onHitStop(0, 4.5, 0.25);
        spawnDustBurst(bs, bs.cx, BB_ARENA.floorY - 6, 10, 140, false);
      }
    } else if (bs.phaseTimer < 1.95) {
      // Beat 3: Stomps forward onto plaza center on his thin stick legs!
      bs.eyeOpen = 1;
      const t = clamp((bs.phaseTimer - 1.05) / 0.9, 0, 1);
      const startX = (BB_ARENA.left + BB_ARENA.right) * 0.5 + 88;
      const endX = (BB_ARENA.left + BB_ARENA.right) * 0.5 + 16;
      bs.cx = startX + (endX - startX) * t;
      bs.walkPhase += dt * 11;
      const stepIdx = Math.floor((bs.phaseTimer - 1.05) / 0.28) + 1;
      if (stepIdx > bs.introStepCount && stepIdx <= 3) {
        bs.introStepCount = stepIdx;
        hooks.playStepThump();
        hooks.onHitStop(0, 3.8, 0.14);
        bs.squashX = 1.05;
        bs.squashY = 0.95;
        spawnDustBurst(bs, bs.cx, BB_ARENA.floorY - 4, 7, 130, false);
      }
    } else {
      // Beat 4: Centered Boss HP bar slides/appears!
      bs.eyeOpen = 1;
      if (!bs.bossBarVisible) {
        bs.bossBarVisible = true;
        pushHud();
      }
    }

    const bob = Math.sin(bs.walkPhase) * 3;
    updateArmIdle(bs.leftArm, bs, bob, dt);
    updateArmIdle(bs.rightArm, bs, -bob, dt);

    if (bs.phaseTimer >= BB_ARENA.introDurationSec) {
      bs.phase = 'shuffle';
      bs.phaseTimer = 0;
      bs.shuffleCooldown = 0.75;
      bs.bossBarVisible = true;
      pushHud();
    }
    return;
  }

  // --- VICTORY SEQUENCE: DRAMATIC STICK-LEG WOBBLE -> DROP -> WORLD 2 CLEARED! ---
  if (bs.phase === 'defeat_wobble') {
    clearHeadStayWatch(bs, false);
    resetBuildingBossThrowArm(bs);
    bs.throwInFlight = false;
    bs.throwDamageApplied = false;
    bs.throwElapsed = 0;
    bs.headCollisionDisableTimer = 0;
    bs.dizzyTimer = 0;
    bs.dizzyTime = 0;
    bs.phaseTimer += dt;
    bs.shockwaves = [];
    bs.debris = [];
    bs.leanAngle = Math.sin(bs.time * 18) * (0.09 + bs.phaseTimer * 0.08);
    bs.squashX = 1 + Math.sin(bs.time * 24) * 0.05;
    bs.squashY = 1 - Math.sin(bs.time * 24) * 0.05;
    p.vx = approach(p.vx, 0, 10, dt);
    p.vy = 0;
    p.y = BB_ARENA.floorY - p.h;
    p.isGrounded = true;
    p.animState = heroRenderer.getNextState(
      {...p.animState, currentAction: 'idle'},
      dt,
    );
    updateArmIdle(bs.leftArm, bs, Math.sin(bs.time * 18) * 14, dt);
    updateArmIdle(bs.rightArm, bs, -Math.sin(bs.time * 18) * 14, dt);
    bs.leftArm.pose = 'defeat';
    bs.rightArm.pose = 'defeat';
    bs.leftArm.damageActive = false;
    bs.rightArm.damageActive = false;
    if (bs.phaseTimer >= BB_ARENA.defeatWobbleSec) {
      bs.phase = 'defeat_drop';
      bs.phaseTimer = 0;
      hooks.playDefeatRumble();
      hooks.onHitStop(0, 7.5, 0.35);
    }
    return;
  }

  if (bs.phase === 'defeat_drop') {
    bs.phaseTimer += dt;
    const t = clamp(bs.phaseTimer / BB_ARENA.defeatDropSec, 0, 1);
    const ease = t * t;
    bs.defeatDropY = ease * 36;
    bs.leanAngle = approach(bs.leanAngle, 0.07, 10, dt);
    bs.squashX = 1 + ease * 0.14;
    bs.squashY = Math.max(0.76, 1 - ease * 0.22);
    bs.leftArm.fistY = approach(bs.leftArm.fistY, BB_ARENA.floorY - 26, 9, dt);
    bs.rightArm.fistY = approach(bs.rightArm.fistY, BB_ARENA.floorY - 26, 9, dt);
    clampArmToArena(bs.leftArm);
    clampArmToArena(bs.rightArm);
    if (t >= 0.65 && !bs.defeatDustSpawned) {
      bs.defeatDustSpawned = true;
      spawnDustBurst(bs, bs.cx, BB_ARENA.floorY - 12, 34, 340, true);
      spawnVictoryConfetti(bs, bs.cx, BB_ARENA.floorY - 190);
    }
    if (bs.phaseTimer >= BB_ARENA.defeatDropSec) {
      bs.phase = 'victory';
      bs.phaseTimer = 0;
      hooks.onScore(BB_ARENA.scoreVictoryBonus);
      hooks.onStageClear?.();
      hooks.playVictoryFanfare();
      pushHud();
    }
    return;
  }

  if (bs.phase === 'victory') {
    if (p.animState.currentAction !== 'idle') {
      p.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
    }
    p.animState = heroRenderer.getNextState(p.animState, dt);
    return;
  }

  // --- HERO PLATFORMING PHYSICS WITH SUBTLE PHASE 3 TRAITS ---
  const traits = HERO_TRAITS[hero];
  const coyoteWindow = input.usingTouch ? cfg.coyoteSec + 0.05 : cfg.coyoteSec;
  const bufferWindow = input.usingTouch ? cfg.bufferSec + 0.05 : cfg.bufferSec;
  const spawnPotatoLandingDust = (lx: number, ly: number) => {
    if (traits.extraLandingDust <= 0) return;
    for (let i = 0; i < traits.extraLandingDust; i++) {
      bs.particles.push({
        x: lx + (Math.random() - 0.5) * 44,
        y: ly - 2,
        vx: (Math.random() - 0.5) * 145,
        vy: -28 - Math.random() * 58,
        size: 5 + Math.random() * 4.5,
        color: i % 2 === 0 ? '#d8cfbf' : '#7a7165',
        life: 0,
        maxLife: 0.42 + Math.random() * 0.18,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 3,
        shape: 'dust',
      });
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
  const nextX = p.x + p.vx * dt;
  const minPlayerX = BB_ARENA.left + 4;
  const maxPlayerX = BB_ARENA.right - p.w - 4;
  if (nextX <= minPlayerX) {
    p.x = minPlayerX;
    if (bs.throwInFlight && p.vx < 0) p.vx = 0;
  } else if (nextX >= maxPlayerX) {
    p.x = maxPlayerX;
    if (bs.throwInFlight && p.vx > 0) p.vx = 0;
  } else {
    p.x = nextX;
  }
  p.y += p.vy * dt;
  if (p.y < BB_ARENA.top) {
    p.y = BB_ARENA.top;
    p.vy = Math.max(0, p.vy);
  }
  p.isGrounded = false;

  const preAiHeadY = getBossTopY(bs);
  const preAiRoofTopY = preAiHeadY - 10;
  let standingOnBossRoof = false;
  let landedOnConcreteFloor = false;

  // One-way landing on walkable stuck arm steps + side scaffolding ledges + flat boss roof during post-stomp watch.
  // Disabled cleanly during throw arc (so player arcs cleanly down onto the concrete arena floor)
  // and while headCollisionDisableTimer > 0 (so player cannot re-stick to the boss roof!).
  if (p.vy >= 0 && !bs.throwInFlight) {
    const stuckSteps = getStuckArmWalkableSurfaces(bs);
    const roofPlatform: WalkableRect[] =
      bs.postStompWindow && bs.headCollisionDisableTimer <= 0
        ? [
            {
              x: bs.cx - BB_ARENA.bodyW * 0.5 - 8,
              y: preAiRoofTopY,
              w: BB_ARENA.bodyW + 16,
              h: 18,
            },
          ]
        : [];
    const platforms: WalkableRect[] = [
      ...roofPlatform,
      ...stuckSteps,
      ...BB_ARENA.scaffolds,
    ];
    for (const pl of platforms) {
      const withinX = p.x + p.w - 8 > pl.x && p.x + 8 < pl.x + pl.w;
      if (withinX && prevBottom <= pl.y + 24 && p.y + p.h >= pl.y) {
        p.y = pl.y - p.h;
        if (!wasGrounded && prevVy > 160) {
          p.squashX = 1.2;
          p.squashY = 0.82;
          spawnPotatoLandingDust(p.x + p.w * 0.5, pl.y);
          const isScaffold = BB_ARENA.scaffolds.some((sc) => sc === pl);
          playLandingThud(isScaffold ? 'wood' : 'concrete');
          hooks.playLanding();
        }
        p.vy = 0;
        p.isGrounded = true;
        if (!wasGrounded) hooks.onPlayerLand?.();
        if (roofPlatform.length > 0 && pl === roofPlatform[0]) {
          standingOnBossRoof = true;
        }
        break;
      }
    }
  }

  // Concrete plaza floor landing
  if (!p.isGrounded && p.y + p.h >= BB_ARENA.floorY) {
    if (!wasGrounded && prevVy > 160) {
      p.squashX = 1.22;
      p.squashY = 0.8;
      spawnPotatoLandingDust(p.x + p.w * 0.5, BB_ARENA.floorY);
      playLandingThud('concrete');
      hooks.playLanding();
    }
    p.y = BB_ARENA.floorY - p.h;
    p.vy = 0;
    p.isGrounded = true;
    if (!wasGrounded) hooks.onPlayerLand?.();
    landedOnConcreteFloor = true;
  }

  // Right when Potato or Carrot lands on the concrete arena floor after being thrown:
  // trigger ~2.0s character-specific tilted oval dizzy halo, keep controls usable & i-frames intact!
  if (bs.throwInFlight && landedOnConcreteFloor) {
    bs.throwInFlight = false;
    bs.throwDamageApplied = false;
    bs.throwElapsed = 0;
    bs.dizzyTimer = BB_ARENA.dizzyDurationSec;
    bs.dizzyTime = 0;
    playDizzySpin();
    p.hurtTimer = 0;
    p.invulnTimer = Math.max(p.invulnTimer, BB_ARENA.angryThrowLandInvulnSec);
    spawnDustBurst(bs, p.x + p.w * 0.5, BB_ARENA.floorY - 4, 14, 190, false);
    hooks.onHitStop(0, 5.0, 0.18);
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

  // --- BOSS AI STATE MACHINE ---
  const prevBossCx = bs.cx;
  const rageHold = bs.angryWarnTimer > 0;
  // Pause boss attack progression while raging on roof so windup/slam_down/fist_stuck
  // never interrupt or overwrite the angry red-eye telegraph & throw!
  if (!rageHold) {
    bs.phaseTimer += dt;
  }
  const speedScale = input.assistOn ? 0.85 : 1.0;
  const bossTopY = getBossTopY(bs);
  const activeArm = bs.activeArm === 'left' ? bs.leftArm : bs.rightArm;
  const otherArm = bs.activeArm === 'left' ? bs.rightArm : bs.leftArm;
  const armDir = activeArm.side === 'left' ? -1 : 1;
  const shoulder = getShoulderPos(bs, activeArm.side);
  const updateIdleIfNotThrowing = (arm: BossArmState, bob: number) => {
    if (bs.throwArmPhase !== 'idle' && bs.throwArmSide === arm.side) return;
    updateArmIdle(arm, bs, bob, dt);
  };

  if (rageHold) {
    // Plant feet firmly & tremble furiously while keeping any stuck arm strictly pinned to the floor!
    bs.leanAngle = approach(bs.leanAngle, 0, 14, dt);
    const keepLeftStuck =
      bs.phase === 'fist_stuck' && bs.activeArm === 'left';
    const keepRightStuck =
      bs.phase === 'fist_stuck' && bs.activeArm === 'right';
    if (!keepLeftStuck) updateIdleIfNotThrowing(bs.leftArm, -8);
    if (!keepRightStuck) updateIdleIfNotThrowing(bs.rightArm, -8);
  } else if (bs.phase === 'phase2_roar') {
    bs.leanAngle = Math.sin(bs.time * 34) * 0.05;
    bs.squashX = 1 + Math.sin(bs.time * 30) * 0.05;
    bs.squashY = 1 - Math.sin(bs.time * 30) * 0.05;
    updateIdleIfNotThrowing(bs.leftArm, -18);
    updateIdleIfNotThrowing(bs.rightArm, -18);
    if (!bs.roarTriggered) {
      bs.roarTriggered = true;
      bs.enraged = true;
      hooks.playRoar();
      hooks.onHitStop(0, 6.5, 0.42);
      spawnDustBurst(bs, bs.cx, BB_ARENA.floorY - 10, 22, 260, true);
      w2.texts.push({
        x: bs.cx,
        y: bossTopY - 38,
        vy: -42,
        text: 'GRRR!',
        color: '#c94139',
        life: 0,
        maxLife: 1.05,
      });
      pushHud();
    }
    if (bs.phaseTimer >= BB_ARENA.phase2RoarSec) {
      bs.phase = 'shuffle';
      bs.phaseTimer = 0;
      bs.shuffleCooldown = 0.45;
      bs.leanAngle = 0;
      pushHud();
    }
  } else if (bs.phase === 'shuffle') {
    const moveSpd = (bs.enraged ? 132 : 76) * speedScale;
    bs.walkPhase += dt * (bs.enraged ? 12 : 7.5);
    bs.leanAngle = approach(bs.leanAngle, 0, 10, dt);

    // Gently shuffle toward hero while staying strictly inside safe plaza center
    const dx = pCenterX - bs.cx;
    if (Math.abs(dx) > 175) {
      bs.shuffleDir = dx >= 0 ? 1 : -1;
    }
    bs.cx += bs.shuffleDir * moveSpd * dt;
    if (bs.cx <= BB_ARENA.bossMinCenterX) {
      bs.cx = BB_ARENA.bossMinCenterX;
      bs.shuffleDir = 1;
    } else if (bs.cx >= BB_ARENA.bossMaxCenterX) {
      bs.cx = BB_ARENA.bossMaxCenterX;
      bs.shuffleDir = -1;
    }
    bs.shuffleCooldown -= dt;

    const bob = Math.sin(bs.walkPhase) * 3.5;
    updateIdleIfNotThrowing(bs.leftArm, bob);
    updateIdleIfNotThrowing(bs.rightArm, -bob);

    const throwFollowThroughBusy =
      bs.throwArmPhase === 'sweep' || bs.throwArmPhase === 'hold';
    if (bs.shuffleCooldown <= 0 && !throwFollowThroughBusy) {
      // Phase 1 picks arm nearer hero; Phase 2 alternates aggressively left/right!
      // Avoid hijacking whichever arm is currently finishing a throw return animation.
      if (bs.throwArmPhase !== 'idle' && bs.throwArmSide) {
        bs.activeArm = bs.throwArmSide === 'left' ? 'right' : 'left';
      } else if (bs.enraged) {
        bs.activeArm = bs.lastArm === 'left' ? 'right' : 'left';
      } else {
        bs.activeArm = pCenterX < bs.cx ? 'left' : 'right';
      }
      bs.lastArm = bs.activeArm;
      const slamArm = bs.activeArm === 'left' ? bs.leftArm : bs.rightArm;
      const sDir = slamArm.side === 'left' ? -1 : 1;
      slamArm.targetImpactX = clamp(
        bs.cx + sDir * 228,
        BB_ARENA.left + slamArm.fistW * 0.5 + 48,
        BB_ARENA.right - slamArm.fistW * 0.5 - 48,
      );
      bs.phase = 'windup';
      bs.phaseTimer = 0;
      bs.hitConsumedThisWindow = false;
      slamArm.pose = 'windup';
      slamArm.damageActive = false;
      pushHud();
    }
  } else if (bs.phase === 'windup') {
    const dur =
      (bs.enraged ? BB_ARENA.phase2WindupSec : BB_ARENA.phase1WindupSec) *
      (input.assistOn ? 1.18 : 1.0);
    const t = clamp(bs.phaseTimer / dur, 0, 1);
    const tremble = Math.sin(bs.time * 48) * 5.5 * t;
    const raiseX = activeArm.targetImpactX + tremble;
    const raiseY = bossTopY - 34 + Math.sin(bs.time * 36) * 3;
    activeArm.fistX = approach(activeArm.fistX, raiseX, 12, dt);
    activeArm.fistY = approach(activeArm.fistY, raiseY, 12, dt);
    activeArm.elbowX = (shoulder.x + activeArm.fistX) * 0.5 + armDir * 16;
    activeArm.elbowY = (shoulder.y + activeArm.fistY) * 0.5 - 24;
    activeArm.pose = 'windup';
    activeArm.damageActive = false;
    clampArmToArena(activeArm);
    updateIdleIfNotThrowing(otherArm, 0);
    bs.leanAngle = approach(bs.leanAngle, -armDir * 0.055, 8, dt);

    if (bs.phaseTimer >= dur) {
      bs.phase = 'slam_down';
      bs.phaseTimer = 0;
      activeArm.pose = 'slam';
      activeArm.damageActive = true;
    }
  } else if (bs.phase === 'slam_down') {
    const t = clamp(bs.phaseTimer / BB_ARENA.slamDownDurationSec, 0, 1);
    const slamEase = t * t * t;
    const startY = bossTopY - 30;
    const endY = BB_ARENA.floorY - activeArm.fistH * 0.5 + 4;
    activeArm.fistX = approach(activeArm.fistX, activeArm.targetImpactX, 18, dt);
    activeArm.fistY = startY + (endY - startY) * slamEase;
    activeArm.elbowX = (shoulder.x + activeArm.fistX) * 0.5 + armDir * 12;
    activeArm.elbowY = (shoulder.y + activeArm.fistY) * 0.5 - 12;
    activeArm.damageActive = true;
    clampArmToArena(activeArm);
    updateIdleIfNotThrowing(otherArm, 0);
    bs.leanAngle = approach(bs.leanAngle, armDir * 0.08, 16, dt);

    if (t >= 1) {
      // IMPACT! Dust burst, micro shake, low thump, shockwaves, Phase 2 falling debris!
      activeArm.fistY = endY;
      activeArm.damageActive = false;
      activeArm.pose = 'stuck';
      clampArmToArena(activeArm);
      bs.floorCrackX = activeArm.fistX;
      bs.floorCrackAlpha = 1;
      bs.phase = 'fist_stuck';
      bs.phaseTimer = 0;
      bs.hitConsumedThisWindow = false;
      bs.squashX = 1.09;
      bs.squashY = 0.92;
      playBossSlam(bs.enraged);
      hooks.playSlamThump();
      hooks.onHitStop(0.03, bs.enraged ? 8.5 : 6.5, 0.28);
      spawnDustBurst(bs, activeArm.fistX, BB_ARENA.floorY - 6, 22, 260, true);

      // Floor shockwave ripples traveling left & right (jump cleanly over!)
      const swSpeed = (bs.enraged ? 405 : 295) * speedScale;
      for (const dir of [-1, 1] as const) {
        bs.shockwaves.push({
          id: bs.nextShockwaveId++,
          x: activeArm.fistX + dir * (activeArm.fistW * 0.5 + 8),
          y: BB_ARENA.floorY,
          dir,
          speed: swSpeed,
          w: 44,
          h: 34,
          life: 0,
          maxLife: 2.6,
        });
      }

      // Phase 2: shake loose 2–3 fair concrete pebbles/crumbs from above with warning ticks!
      if (bs.enraged) {
        const count = bs.hp === 1 ? 3 : 2;
        const usedXs: number[] = [];
        for (let k = 0; k < count; k++) {
          let dx = clamp(
            pCenterX + (k - (count - 1) * 0.5) * 190 + (Math.random() - 0.5) * 70,
            BB_ARENA.left + 72,
            BB_ARENA.right - 72,
          );
          if (usedXs.some((ux) => Math.abs(ux - dx) < 110)) {
            dx = clamp(
              dx + (dx < 688 ? 145 : -145),
              BB_ARENA.left + 72,
              BB_ARENA.right - 72,
            );
          }
          usedXs.push(dx);
          bs.debris.push({
            id: bs.nextDebrisId++,
            x: dx,
            y: BB_ARENA.top + 18,
            vy: 0,
            r: 17 + Math.random() * 5,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 5,
            warnTimer: (input.assistOn ? 0.92 : 0.72) + k * 0.14,
            seed: Math.random() * 100,
          });
        }
      }
    }
  } else if (bs.phase === 'fist_stuck') {
    const stuckDur =
      (bs.enraged ? BB_ARENA.phase2StuckSec : BB_ARENA.phase1StuckSec) *
      (input.assistOn ? 1.2 : 1.0);
    // Comical straining wobble trying to yank giant fist out of cracked concrete!
    const strain = Math.sin(bs.time * 22);
    activeArm.fistX = activeArm.targetImpactX;
    activeArm.fistY = BB_ARENA.floorY - activeArm.fistH * 0.5 + 4;
    activeArm.elbowX = (shoulder.x + activeArm.fistX) * 0.5;
    activeArm.elbowY = (shoulder.y + activeArm.fistY) * 0.5 - 12;
    activeArm.damageActive = false;
    activeArm.pose = 'stuck';
    clampArmToArena(activeArm);
    updateIdleIfNotThrowing(otherArm, strain * 4);
    bs.leanAngle = armDir * 0.085 + strain * 0.022;

    // Tiny sweat-drop comic effort particles near boss brow
    if (Math.random() < 0.08) {
      bs.particles.push({
        x: bs.cx - armDir * (BB_ARENA.bodyW * 0.44),
        y: bossTopY + 34,
        vx: -armDir * (55 + Math.random() * 45),
        vy: -95 - Math.random() * 55,
        size: 6,
        color: '#88c9e8',
        life: 0,
        maxLife: 0.48,
        rot: 0,
        vRot: 0,
        shape: 'sweat',
      });
    }

    if (bs.phaseTimer >= stuckDur) {
      bs.phase = 'yank_free';
      bs.phaseTimer = 0;
      activeArm.pose = 'yank';
      hooks.playYankPop();
      spawnDustBurst(bs, activeArm.fistX, BB_ARENA.floorY - 8, 12, 165, false);
    }
  } else if (bs.phase === 'yank_free') {
    const t = clamp(bs.phaseTimer / BB_ARENA.yankFreeSec, 0, 1);
    updateIdleIfNotThrowing(activeArm, -10 * (1 - t));
    updateIdleIfNotThrowing(otherArm, 0);
    bs.leanAngle = approach(bs.leanAngle, 0, 10, dt);
    if (bs.phaseTimer >= BB_ARENA.yankFreeSec) {
      bs.phase = 'shuffle';
      bs.phaseTimer = 0;
      bs.shuffleCooldown = bs.enraged ? 0.48 : 0.92;
      pushHud();
    }
  }

  // Clamp boss body X safely inside plaza every tick
  bs.cx = clamp(
    Number.isFinite(bs.cx) ? bs.cx : (BB_ARENA.left + BB_ARENA.right) * 0.5,
    BB_ARENA.bossMinCenterX,
    BB_ARENA.bossMaxCenterX,
  );

  // Carry player cleanly with the boss's flat roof if standing on top during gentle shuffle
  if (standingOnBossRoof && p.isGrounded) {
    const bossDeltaCx = bs.cx - prevBossCx;
    if (bossDeltaCx !== 0) {
      p.x = clamp(
        p.x + bossDeltaCx,
        BB_ARENA.left + 4,
        BB_ARENA.right - p.w - 4,
      );
    }
  }

  // --- UPDATE & CLAMP FLOOR SHOCKWAVES ---
  for (let i = bs.shockwaves.length - 1; i >= 0; i--) {
    const sw = bs.shockwaves[i];
    sw.life += dt;
    sw.x += sw.dir * sw.speed * dt;
    if (
      sw.life >= sw.maxLife ||
      sw.x < BB_ARENA.left - 30 ||
      sw.x > BB_ARENA.right + 30
    ) {
      bs.shockwaves.splice(i, 1);
      continue;
    }
    if (
      p.invulnTimer <= 0 &&
      rectsOverlap(
        p.x + 8,
        p.y + 8,
        p.w - 16,
        p.h - 10,
        sw.x - sw.w * 0.42,
        sw.y - sw.h + 4,
        sw.w * 0.84,
        sw.h - 4,
      )
    ) {
      hooks.onPlayerHurt(sw.x);
      return;
    }
  }

  // --- UPDATE & CLAMP PHASE 2 FALLING DEBRIS ---
  for (let i = bs.debris.length - 1; i >= 0; i--) {
    const db = bs.debris[i];
    db.x = clamp(db.x, BB_ARENA.left + db.r + 8, BB_ARENA.right - db.r - 8);
    if (db.warnTimer > 0) {
      db.warnTimer -= dt;
      continue;
    }
    db.vy = Math.min(720, db.vy + 980 * dt);
    db.y += db.vy * dt;
    db.rot += db.vRot * dt;
    if (db.y + db.r >= BB_ARENA.floorY) {
      spawnDustBurst(bs, db.x, BB_ARENA.floorY - 4, 6, 95, false);
      bs.debris.splice(i, 1);
      continue;
    }
    if (
      p.invulnTimer <= 0 &&
      rectsOverlap(
        p.x + 8,
        p.y + 8,
        p.w - 16,
        p.h - 10,
        db.x - db.r * 0.72,
        db.y - db.r * 0.72,
        db.r * 1.44,
        db.r * 1.44,
      )
    ) {
      hooks.onPlayerHurt(db.x);
      return;
    }
  }

  // --- HIDDEN GOLDEN SKETCH PENCIL ('world2_level4') ABOVE LEFT SCAFFOLD ---
  const gp = bs.goldenPencil;
  if (
    !gp.collected &&
    rectsOverlap(p.x, p.y, p.w, p.h, gp.x - 34, gp.y - 34, 68, 68)
  ) {
    gp.collected = true;
    gp.alreadyFound = true;
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18;
      bs.particles.push({
        x: gp.x,
        y: gp.y,
        vx: Math.cos(ang) * (105 + Math.random() * 80),
        vy: Math.sin(ang) * (105 + Math.random() * 80) - 55,
        size: 7 + Math.random() * 4,
        color: i % 2 === 0 ? THEME.starGold : '#fff6cc',
        life: 0,
        maxLife: 0.68,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 6,
        shape: 'confetti',
      });
    }
    hooks.onGoldenPencilCollected?.(gp.x, gp.y);
  }

  // --- BOSS HEAD STOMP vs BODY / FALLING FIST COLLISIONS ---
  const bodyLeft = bs.cx - BB_ARENA.bodyW * 0.5;
  const bodyRight = bs.cx + BB_ARENA.bodyW * 0.5;
  const headY = getBossTopY(bs);
  const roofTopY = headY - 10;
  const headHitboxX = bodyLeft - 6;
  const headHitboxW = BB_ARENA.bodyW + 12;
  const headHitboxH = 54;

  // --- POST-STOMP "STAY ON HEAD" ANGRY THROW COUNTERATTACK ---
  if (bs.postStompWindow && bs.hp > 0 && !bs.throwInFlight) {
    const curCenterX = p.x + p.w * 0.5;
    const pFootY = p.y + p.h;
    const inHeadZoneX = curCenterX >= bodyLeft - 24 && curCenterX <= bodyRight + 24;
    const inHeadZoneY = pFootY >= roofTopY - 260 && pFootY <= roofTopY + 42;
    const clearedHead = !inHeadZoneX || !inHeadZoneY;

    if (clearedHead) {
      // Player jumped/moved clear off the roof in time -> calm boss & smoothly lower free arm!
      beginThrowArmCancelReturn(bs);
      bs.throwDamageApplied = false;
      clearHeadStayWatch(bs, false);
    } else if (bs.angryWarnTimer <= 0) {
      // Fair escape grace window (~1.25s) before furious telegraph kicks in
      bs.headStayTimer += dt;
      const closeToRoof = pFootY >= roofTopY - 140 && pFootY <= roofTopY + 42;
      if (bs.headStayTimer >= BB_ARENA.headStayGraceSec && closeToRoof) {
        bs.angryWarnTimer = BB_ARENA.angryWarnSec;
        bs.angryWarnSfxPlayed = false;
        bs.angryRedEyes = true;
        bs.angrySteamTimer = 0;
        bs.throwActive = true;
        bs.throwDamageApplied = false;

        // Lock free hand (never the stuck fist!) & start Step A reach-up toward player on roof
        const throwDir = computeOpenArenaThrowDir(bs);
        const freeSide = pickFreeThrowArmSide(bs, throwDir);
        const freeArm = freeSide === 'left' ? bs.leftArm : bs.rightArm;
        bs.throwArmSide = freeSide;
        bs.throwArmDir = throwDir;
        bs.throwArmPhase = 'reach';
        bs.throwArmTimer = 0;
        bs.throwArmStartX = freeArm.fistX;
        bs.throwArmStartY = freeArm.fistY;
        bs.throwArmTargetX = clamp(
          curCenterX - throwDir * 34,
          bodyLeft - 24,
          bodyRight + 24,
        );
        bs.throwArmTargetY = clamp(
          p.y + p.h * 0.5 - 6,
          BB_ARENA.top + 48,
          roofTopY - 10,
        );
        bs.throwArmCurrentX = freeArm.fistX;
        bs.throwArmCurrentY = freeArm.fistY;
        bs.throwArmHandOpen = 0;
        bs.throwArmHandAngle = 0;

        spawnRoofSteamPuffs(bs, bs.cx, headY, 2);
      }
    } else {
      // Angry telegraph (~0.55s): bright red eyes, thicker slanted brows, roof steam puffs, anger lines & rapid rattle!
      bs.angryWarnTimer -= dt;
      bs.angryRedEyes = true;
      bs.angrySteamTimer -= dt;
      if (!bs.angryWarnSfxPlayed) {
        bs.angryWarnSfxPlayed = true;
        playBossSteam();
        hooks.playAngryWarn();
        hooks.onHitStop(0, 4.2, BB_ARENA.angryWarnSec);
      }
      if (bs.angrySteamTimer <= 0) {
        bs.angrySteamTimer = 0.08;
        spawnRoofSteamPuffs(bs, bs.cx, headY, 1);
      }
      if (Math.random() < 0.28) {
        bs.particles.push({
          x: bs.cx + (Math.random() - 0.5) * (BB_ARENA.bodyW - 14),
          y: headY + 10 + Math.random() * 60,
          vx: (Math.random() - 0.5) * 90,
          vy: -30 + Math.random() * 50,
          size: 3.5 + Math.random() * 3,
          color: '#a39a8e',
          life: 0,
          maxLife: 0.42,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 6,
          shape: 'crumb',
        });
      }

      if (bs.angryWarnTimer <= 0) {
        // VIOLENT ANGRY THROW toward whichever side has MORE open arena space (away from nearest wall)!
        const throwDir: 1 | -1 = bs.throwArmSide
          ? bs.throwArmDir
          : computeOpenArenaThrowDir(bs);
        const launchContactX = curCenterX;
        const launchContactY = clamp(
          p.y + p.h * 0.55,
          BB_ARENA.top + 40,
          roofTopY - 8,
        );

        // Lock Step B swat sweep right at player's launch spot with impact flash & curved swoop lines!
        if (!bs.throwArmSide) {
          bs.throwArmSide = pickFreeThrowArmSide(bs, throwDir);
        }
        const swatArm =
          bs.throwArmSide === 'left' ? bs.leftArm : bs.rightArm;
        bs.throwArmDir = throwDir;
        bs.throwArmPhase = 'sweep';
        bs.throwArmTimer = 0;
        bs.throwArmStartX = launchContactX;
        bs.throwArmStartY = launchContactY;
        bs.throwArmContactX = launchContactX;
        bs.throwArmContactY = launchContactY;
        bs.throwArmCurrentX = launchContactX;
        bs.throwArmCurrentY = launchContactY;
        bs.throwArmHandOpen = 1;
        bs.throwArmHandAngle = throwDir * 0.55;
        bs.throwImpactFlashTimer = BB_ARENA.throwImpactFlashSec;
        bs.throwSwoopTimer = BB_ARENA.throwSwoopSec;
        swatArm.fistX = launchContactX;
        swatArm.fistY = launchContactY;
        swatArm.pose = 'slam';
        swatArm.damageActive = false;
        solveThrowArmElbow(bs, swatArm);
        clampArmToArena(swatArm);

        // Return boss eyes, shaking & steam spawning cleanly back to normal right as throw fires!
        clearHeadStayWatch(bs, false);
        bs.angryRedEyes = false;
        bs.angryGlareTimer = 0;
        bs.throwCooldown = 0.75;
        bs.headCollisionDisableTimer = BB_ARENA.headCollisionDisableSec;
        bs.throwInFlight = true;
        bs.throwElapsed = 0;
        bs.dizzyTimer = 0;
        bs.dizzyTime = 0;
        bs.squashX = 1.18;
        bs.squashY = 0.86;
        bs.leanAngle = throwDir * 0.14;

        spawnDustBurst(bs, bs.cx, headY + 16, 18, 280, true);
        hooks.onHitStop(0.04, 9.0, 0.3);

        // Explicitly detach player from boss head, apply strong sideways + upward launch, clamp inside arena!
        p.x = clamp(
          p.x + throwDir * 24,
          BB_ARENA.left + 12,
          BB_ARENA.right - p.w - 12,
        );
        p.y = Math.max(BB_ARENA.top + 12, roofTopY - p.h - 18);
        p.vx = throwDir * BB_ARENA.angryThrowSpeedX;
        p.vy = BB_ARENA.angryThrowSpeedY;
        p.facing = throwDir > 0 ? 'right' : 'left';
        p.isGrounded = false;
        p.coyoteTimer = coyoteWindow + 1;
        p.jumpBufferTimer = 0;
        p.superBounceGraceTimer = 0;
        p.squashX = 1.34;
        p.squashY = 0.7;

        w2.texts.push({
          x: bs.cx,
          y: headY - 46,
          vy: -68,
          text: 'SCRAM! -2 ♥',
          color: '#c91f1a',
          life: 0,
          maxLife: 1.15,
        });

        // Deal EXACTLY 2 hearts of damage unconditionally once per throw
        // (bypassing leftover invulnerability/hurt frames, no stomp voice!)
        if (!bs.throwDamageApplied) {
          bs.throwDamageApplied = true;
          p.invulnTimer = 0;
          p.hurtTimer = 0;
          hooks.onPlayerHurt(bs.cx, BB_ARENA.angryThrowDamage, {
            invulnDuration: BB_ARENA.angryThrowFlightInvulnSec,
            skipKnockback: true,
            bypassInvuln: true,
          });
        }
        return;
      }
    }
  }

  // Drive the 3-step visual hand/arm animation (reach -> sweep -> hold -> return / cancel_return)
  updateThrowArmChoreography(bs, p, dt);

  // Forgiving top-of-head stomp hitbox (works identically for Potato & Carrot!)
  if (
    bs.phase === 'fist_stuck' &&
    bs.headCollisionDisableTimer <= 0 &&
    !bs.throwInFlight &&
    !bs.hitConsumedThisWindow &&
    bs.stompCooldown <= 0 &&
    p.vy >= -55 &&
    rectsOverlap(
      p.x,
      p.y + p.h - 28,
      p.w,
      30,
      headHitboxX,
      headY - 14,
      headHitboxW,
      headHitboxH,
    )
  ) {
    bs.hitConsumedThisWindow = true;
    bs.stompCooldown = 0.55;
    bs.hp = Math.max(0, bs.hp - 1);
    bs.hitFlashTimer = 0.34;
    bs.squashX = 1.18;
    bs.squashY = 0.84;
    bs.leanAngle = (pCenterX <= bs.cx ? 1 : -1) * 0.14;

    w2.poofs.push({
      x: bs.cx,
      y: headY + 12,
      age: 0,
      maxAge: 0.65,
      scale: bs.hp === 0 ? 1.45 : 1.12,
      animState: {currentAction: 'other', currentFrame: 0, timer: 0},
    });
    spawnDustBurst(bs, bs.cx, headY + 24, bs.hp === 0 ? 28 : 16, 250, true);
    hooks.playStomp();
    playConcreteCrunch(bs.hp === 0 ? 1.0 : 0.85);
    hooks.onHitStop(
      0.055,
      (bs.hp === 0 ? 9 : 7) + traits.toughStompShakeAmp,
      0.26,
    );
    hooks.onScore(BB_ARENA.scorePerStomp);

    // Bounce hero cleanly UP with gentle drift so players steering away easily clear the roof
    // while hands-off players naturally land back on top of the flat roof!
    const pushDir = pCenterX <= bs.cx ? -1 : 1;
    p.y = roofTopY - p.h - 4;
    p.vx = pushDir * 130;
    p.isGrounded = false;
    p.invulnTimer = Math.max(p.invulnTimer, 0.72);
    if (input.jumpHeld) {
      p.vy = cfg.stompBoost;
      p.superBounceGraceTimer = 0.22;
      p.squashX = 0.72;
      p.squashY = 1.38;
      hooks.playSuperBounce();
    } else {
      p.vy = (cfg.stompBounce - 60) * traits.stompBounceMult;
      p.superBounceGraceTimer = 0;
      p.squashX = 1.28;
      p.squashY = 0.74;
    }

    // Reset & arm post-stomp head-stay watch on non-lethal stomps ONLY
    clearHeadStayWatch(bs, false);
    if (bs.throwArmPhase !== 'sweep' && bs.throwArmPhase !== 'hold') {
      resetBuildingBossThrowArm(bs);
    }
    bs.throwInFlight = false;
    bs.throwDamageApplied = false;
    bs.throwElapsed = 0;
    bs.throwCooldown = 0;
    bs.headCollisionDisableTimer = 0;
    bs.dizzyTimer = 0;
    bs.dizzyTime = 0;
    if (bs.hp > 0) {
      bs.postStompWindow = true;
    }

    w2.texts.push({
      x: bs.cx,
      y: headY - 26,
      vy: -60,
      text: bs.hp === 0 ? 'TIMBER!' : `${bs.hp} HP!`,
      color: bs.hp === 0 ? '#3f7539' : '#c94139',
      life: 0,
      maxLife: 1.0,
    });

    // Active hero's existing enemy-stomp voice reaction (skipped on final KO hit inside App hook)
    if (bs.hp > 0) {
      hooks.onHeroStompVoice();
    }

    if (bs.hp <= 0) {
      hooks.onBossDefeated?.();
      stopAllNaturalSfx();
      clearHeadStayWatch(bs, false);
      resetBuildingBossThrowArm(bs);
      bs.throwInFlight = false;
      bs.throwDamageApplied = false;
      bs.throwElapsed = 0;
      bs.headCollisionDisableTimer = 0;
      bs.dizzyTimer = 0;
      bs.dizzyTime = 0;
      bs.phase = 'defeat_wobble';
      bs.phaseTimer = 0;
      bs.shockwaves = [];
      bs.debris = [];
      bs.leftArm.damageActive = false;
      bs.rightArm.damageActive = false;
    } else if (bs.hp === 2 && !bs.enraged) {
      // Transition cleanly into enraged Phase 2!
      bs.phase = 'phase2_roar';
      bs.phaseTimer = 0;
      bs.roarTriggered = false;
      bs.leftArm.damageActive = false;
      bs.rightArm.damageActive = false;
    } else {
      // Immediately recoil into YANK_FREE so each stuck window gives a crisp single hit!
      bs.phase = 'yank_free';
      bs.phaseTimer = 0;
      activeArm.pose = 'yank';
      hooks.playYankPop();
    }
    pushHud();
    return;
  }

  // Falling fist side-bump hit (NEVER triggers stomp voice!)
  for (const arm of [bs.leftArm, bs.rightArm]) {
    if (!arm.damageActive) continue;
    if (
      p.invulnTimer <= 0 &&
      rectsOverlap(
        p.x + 6,
        p.y + 6,
        p.w - 12,
        p.h - 10,
        arm.fistX - arm.fistW * 0.44,
        arm.fistY - arm.fistH * 0.42,
        arm.fistW * 0.88,
        arm.fistH * 0.86,
      )
    ) {
      hooks.onPlayerHurt(arm.fistX);
      return;
    }
  }

  // Side contact against boss body hurts hero fairly (while never punishing players
  // climbing cleanly up the stuck concrete arm/shoulder ramp toward the boss's head!)
  const onRoofPostStomp =
    bs.postStompWindow && p.y + p.h <= roofTopY + 36;
  const climbingStuckArm =
    bs.phase === 'fist_stuck' &&
    p.y + p.h <= getShoulderPos(bs, bs.activeArm).y + 28 &&
    ((bs.activeArm === 'left' && pCenterX <= bs.cx + 12) ||
      (bs.activeArm === 'right' && pCenterX >= bs.cx - 12));
  if (
    !onRoofPostStomp &&
    !climbingStuckArm &&
    !bs.throwInFlight &&
    bs.headCollisionDisableTimer <= 0 &&
    p.invulnTimer <= 0 &&
    rectsOverlap(
      p.x + 8,
      p.y + 10,
      p.w - 16,
      p.h - 14,
      bodyLeft + 12,
      headY + 38,
      BB_ARENA.bodyW - 24,
      BB_ARENA.bodyH + BB_ARENA.legH - 40,
    )
  ) {
    // Allow brief safe bounce-off if already high above shoulders during shuffle/windup
    if (p.vy >= 0 && p.y + p.h <= headY + 48) {
      p.y = headY - p.h - 2;
      p.vy = -420;
      p.vx = (pCenterX <= bs.cx ? -1 : 1) * 210;
      p.isGrounded = false;
      hooks.playLanding();
      w2.texts.push({
        x: bs.cx,
        y: headY - 24,
        vy: -44,
        text: 'Wait for slam!',
        color: '#6d6256',
        life: 0,
        maxLife: 0.72,
      });
    } else if (bs.phase !== 'fist_stuck') {
      hooks.onPlayerHurt(bs.cx);
      return;
    }
  }

  // Suppress unused warning if bodyRight used purely for clarity
  void bodyRight;
}

// ============================================================================
// RENDERING: LINED-NOTEBOOK ARENA, CONCRETE TOWER BOSS, CRACKS & VFX
// ============================================================================

function drawBossArenaBackdrop(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm cream/ivory ruled lined-notebook sky matching constructionClimb.ts
  const sky = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  sky.addColorStop(0, '#dae9f2');
  sky.addColorStop(0.56, '#f6f0e1');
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
  for (let i = 0; i < 5; i++) {
    const span = canvasWidth + 320;
    const cx = (((i * 340 + 90 + time * 9) % span) + span) % span - 160;
    const cy = 112 + (i % 3) * 52;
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

  // Distant desaturated city skyline silhouettes
  const towers = [
    {x: 30, w: 120, h: 225, col: '#d4dde3'},
    {x: 165, w: 105, h: 285, col: '#c7d2da'},
    {x: 290, w: 135, h: 195, col: '#e3dacb'},
    {x: 940, w: 130, h: 245, col: '#ccd6dd'},
    {x: 1085, w: 125, h: 305, col: '#c7d2da'},
    {x: 1220, w: 135, h: 215, col: '#e2d8c9'},
  ];
  for (const t of towers) {
    const ty = BB_ARENA.floorY - t.h;
    ctx.fillStyle = t.col;
    ctx.strokeStyle = 'rgba(58, 56, 54, 0.28)';
    ctx.lineWidth = 1.9;
    ctx.fillRect(t.x, ty, t.w, t.h + 12);
    ctx.strokeRect(t.x, ty, t.w, t.h + 12);
  }

  // Subtle construction crane peeks on far left & right edges
  for (const [cx, dir] of [
    [66, 1],
    [1310, -1],
  ] as const) {
    ctx.fillStyle = 'rgba(242, 201, 76, 0.58)';
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.fillRect(cx - 12, 128, 24, BB_ARENA.floorY - 128);
    ctx.strokeRect(cx - 12, 128, 24, BB_ARENA.floorY - 128);
    const armStart = dir > 0 ? cx - 34 : cx - 190;
    ctx.fillRect(armStart, 134, 224, 15);
    ctx.strokeRect(armStart, 134, 224, 15);
  }

  // Flat concrete construction plaza floor (matching Boulder Hill summit!)
  ctx.fillStyle = '#c8cdd1';
  ctx.fillRect(0, BB_ARENA.floorY, canvasWidth, canvasHeight - BB_ARENA.floorY);

  // Bright top concrete slab edge
  ctx.fillStyle = '#e6eaec';
  ctx.fillRect(0, BB_ARENA.floorY, canvasWidth, 24);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, BB_ARENA.floorY);
  ctx.lineTo(canvasWidth, BB_ARENA.floorY);
  ctx.stroke();

  // Slab joints & pebbles
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.28)';
  ctx.lineWidth = 1.9;
  for (let x = 96; x < canvasWidth; x += 140) {
    ctx.beginPath();
    ctx.moveTo(x, BB_ARENA.floorY);
    ctx.lineTo(x - 16, BB_ARENA.floorY + 24);
    ctx.lineTo(x - 16, canvasHeight);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(92, 88, 82, 0.36)';
  for (let x = 140; x < canvasWidth - 60; x += 180) {
    ctx.beginPath();
    ctx.arc(x, BB_ARENA.floorY + 12, 2.8, 0, Math.PI * 2);
    ctx.arc(x + 48, BB_ARENA.floorY + 38, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Caution yellow/black boundary pillars at far left/right arena walls
  for (const wx of [0, BB_ARENA.right]) {
    const pw = wx === 0 ? BB_ARENA.left : canvasWidth - BB_ARENA.right;
    ctx.fillStyle = '#9aa1a6';
    ctx.fillRect(wx, 175, pw, BB_ARENA.floorY - 175);
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, BB_ARENA.floorY - 58, pw, 58);
    ctx.clip();
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(wx, BB_ARENA.floorY - 58, pw, 58);
    ctx.fillStyle = '#2d2822';
    for (let hy = BB_ARENA.floorY - 68; hy < BB_ARENA.floorY + 24; hy += 20) {
      ctx.beginPath();
      ctx.moveTo(wx, hy);
      ctx.lineTo(wx + pw, hy - 14);
      ctx.lineTo(wx + pw, hy - 4);
      ctx.lineTo(wx, hy + 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, 175, pw, BB_ARENA.floorY - 175);
  }

  ctx.restore();
}

function drawScaffoldingLedges(
  ctx: CanvasRenderingContext2D,
  bs: BuildingBossState,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of BB_ARENA.scaffolds) {
    // Support steel poles with subtle diagonal X-bracing down to plaza floor
    ctx.strokeStyle = '#6c5a46';
    ctx.lineWidth = 4.6;
    const lx0 = s.x + 18;
    const lx1 = s.x + s.w - 18;
    ctx.beginPath();
    ctx.moveTo(lx0, s.y + s.h - 2);
    ctx.lineTo(lx0, BB_ARENA.floorY);
    ctx.moveTo(lx1, s.y + s.h - 2);
    ctx.lineTo(lx1, BB_ARENA.floorY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(108, 90, 70, 0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx0, s.y + s.h);
    ctx.lineTo(lx1, BB_ARENA.floorY - 6);
    ctx.moveTo(lx1, s.y + s.h);
    ctx.lineTo(lx0, BB_ARENA.floorY - 6);
    ctx.stroke();

    // Wooden plank deck
    ctx.fillStyle = '#cfa06b';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(s.x - 4, s.y, s.w + 8, s.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e7c697';
    ctx.fillRect(s.x, s.y + 3, s.w, 10);

    // Subtle upward jump-arrow shimmer when boss fist is stuck if player wants a route!
    if (bs.phase === 'fist_stuck') {
      const ay = s.y - 24 + Math.sin(bs.time * 6) * 4;
      ctx.strokeStyle = 'rgba(63, 117, 57, 0.55)';
      ctx.lineWidth = 2.6;
      const mx = s.x + s.w * 0.5;
      ctx.beginPath();
      ctx.moveTo(mx, ay + 12);
      ctx.lineTo(mx, ay);
      ctx.moveTo(mx - 6, ay + 6);
      ctx.lineTo(mx, ay);
      ctx.lineTo(mx + 6, ay + 6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Draws the giant concrete hand with fingers splayed open when throwing/reaching, or clenched fist when idle. */
function drawOpenConcreteHand(
  ctx: CanvasRenderingContext2D,
  bs: BuildingBossState,
  arm: BossArmState,
  openAmount: number,
  angle: number,
  flash: boolean,
  angryWarm: boolean,
) {
  const fx = arm.fistX;
  const fy = arm.fistY;
  const o = clamp(openAmount, 0, 1);
  const boil = Math.sin(Math.floor(bs.time * 8) * 1.9 + (arm.side === 'left' ? 0.5 : 2.2)) * 0.9;
  const palmFill = flash
    ? '#fff5dd'
    : angryWarm
      ? '#b99f9b'
      : '#959ca3';
  const fingerFill = flash
    ? '#fff8e8'
    : angryWarm
      ? '#c5aaa6'
      : '#a4abb1';
  const thumbSide = arm.side === 'left' ? 1 : -1;

  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 4 chunky splayed concrete fingers fanning outward from palm
  const fingerSpecs = [
    {bx: -22, by: -16, len: 26 + o * 18, w: 15, ang: -0.26 - o * 0.34},
    {bx: -7, by: -20, len: 30 + o * 22, w: 16, ang: -0.09 - o * 0.12},
    {bx: 9, by: -20, len: 29 + o * 21, w: 15.5, ang: 0.09 + o * 0.12},
    {bx: 23, by: -15, len: 24 + o * 16, w: 14, ang: 0.28 + o * 0.32},
  ];
  for (const fg of fingerSpecs) {
    ctx.save();
    ctx.translate(fg.bx, fg.by);
    ctx.rotate(fg.ang);
    // Double-stroke charcoal sketch finger
    ctx.fillStyle = fingerFill;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-fg.w * 0.5, -fg.len, fg.w, fg.len + 10, 7);
    ctx.fill();
    ctx.stroke();

    // Subtle sketchbook second pencil line
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-fg.w * 0.5 + 1.2, -fg.len + 1.2, fg.w - 0.6, fg.len + 8, 7);
    ctx.stroke();

    // Chunky knuckle crease line
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-fg.w * 0.32, -fg.len * 0.52);
    ctx.lineTo(fg.w * 0.32, -fg.len * 0.52);
    ctx.stroke();
    ctx.restore();
  }

  // Opposable chunky concrete thumb splayed wide
  ctx.save();
  ctx.translate(thumbSide * 26, 2);
  ctx.rotate(thumbSide * (0.45 + o * 0.62));
  const tLen = 22 + o * 14;
  ctx.fillStyle = fingerFill;
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-8.5, -tLen, 17, tLen + 10, 7.5);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.5)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-5, -tLen * 0.48);
  ctx.lineTo(5, -tLen * 0.48);
  ctx.stroke();
  ctx.restore();

  // Chunky concrete palm polygon with sketchbook double-stroke outline
  ctx.fillStyle = palmFill;
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-31, -18 + boil * 0.3);
  ctx.lineTo(-10, -24);
  ctx.lineTo(14, -23);
  ctx.lineTo(31, -16);
  ctx.lineTo(30, 14);
  ctx.lineTo(14, 24);
  ctx.lineTo(-16, 23);
  ctx.lineTo(-32, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Double-stroke offset graphite line
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-29, -16);
  ctx.lineTo(-8, -22);
  ctx.lineTo(16, -21);
  ctx.lineTo(29, -14);
  ctx.lineTo(28, 12);
  ctx.lineTo(12, 22);
  ctx.lineTo(-14, 21);
  ctx.lineTo(-30, 10);
  ctx.closePath();
  ctx.stroke();

  // Subtle palm crease & concrete speckle shading
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.45)';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-18, -2);
  ctx.quadraticCurveTo(0, 6, 18, -3);
  ctx.moveTo(-10, 12);
  ctx.lineTo(11, 10);
  ctx.stroke();

  ctx.restore();
}

/** Crisp comic spiky white/amber impact star burst & curved graphite motion swoop arcs for the swat throw. */
function drawThrowSwatEffects(
  ctx: CanvasRenderingContext2D,
  bs: BuildingBossState,
) {
  // 1. Curved hand-drawn motion swoop lines arcing across the top of the boss's head
  if (bs.throwSwoopTimer > 0 && bs.throwArmSide) {
    const frac = clamp(bs.throwSwoopTimer / BB_ARENA.throwSwoopSec, 0, 1);
    const arm = bs.throwArmSide === 'left' ? bs.leftArm : bs.rightArm;
    const x0 = bs.throwArmContactX;
    const y0 = bs.throwArmContactY;
    const x1 = arm.fistX;
    const y1 = arm.fistY;
    const mx = (x0 + x1) * 0.5;
    const my = Math.min(y0, y1) - 62;
    const dir = bs.throwArmDir;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = frac;

    const ribbons = [
      {oy: -18, w: 9.5, col: 'rgba(255, 250, 232, 0.92)'},
      {oy: -4, w: 6.0, col: 'rgba(247, 201, 72, 0.85)'},
      {oy: 12, w: 3.6, col: THEME.ink},
    ];
    for (const rb of ribbons) {
      ctx.strokeStyle = rb.col;
      ctx.lineWidth = rb.w * (0.45 + 0.55 * frac);
      ctx.beginPath();
      ctx.moveTo(x0 - dir * 18, y0 + rb.oy);
      ctx.quadraticCurveTo(mx, my + rb.oy * 0.65, x1 + dir * 10, y1 + rb.oy * 0.5);
      ctx.stroke();
    }

    // Crisp outer graphite sketch border line hugging the big swoop arc
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x0 - dir * 14, y0 - 24);
    ctx.quadraticCurveTo(mx, my - 22, x1 + dir * 14, y1 - 12);
    ctx.stroke();

    // Small playful comic speed-tick arcs near the sweeping hand
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.72)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const tx = x0 + (x1 - x0) * (0.28 + i * 0.24);
      const ty = y0 + (y1 - y0) * (0.28 + i * 0.24) - 26 + i * 16;
      ctx.beginPath();
      ctx.moveTo(tx - dir * 16, ty + 4);
      ctx.lineTo(tx + dir * 12, ty - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Spiky white/amber comic star impact flash right at the roof contact spot!
  if (bs.throwImpactFlashTimer > 0) {
    const frac = clamp(
      bs.throwImpactFlashTimer / BB_ARENA.throwImpactFlashSec,
      0,
      1,
    );
    const pop = 1 - frac;
    const scale = 0.78 + Math.sin(Math.min(1, pop * 2.2) * Math.PI * 0.5) * 0.52;
    const cx = bs.throwArmContactX;
    const cy = bs.throwArmContactY;
    const spikes = 9;
    const outerR = 56 * scale;
    const innerR = 20 * scale;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18 + pop * 0.24);
    ctx.globalAlpha = Math.min(1, frac * 1.45);
    ctx.lineJoin = 'miter';

    // Outer warm amber spiky star
    ctx.fillStyle = '#f7c948';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes;
      const r = i % 2 === 0 ? outerR * (0.85 + 0.2 * Math.sin(i * 2.7)) : innerR;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright white comic flash core
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes + 0.1;
      const r = i % 2 === 0 ? outerR * 0.56 : innerR * 0.52;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Subtle flying radial impact ticks
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.28;
      const r0 = outerR * 0.98 + pop * 10;
      const r1 = r0 + 16;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawConcreteArm(
  ctx: CanvasRenderingContext2D,
  bs: BuildingBossState,
  arm: BossArmState,
) {
  const isThrowArm =
    bs.throwArmPhase !== 'idle' && bs.throwArmSide === arm.side;
  const shoulder = getShoulderPos(bs, arm.side);
  const dir = arm.side === 'left' ? -1 : 1;
  const flash = bs.hitFlashTimer > 0;
  const angryWarm = isThrowArm && (bs.angryWarnTimer > 0 || bs.throwArmPhase === 'sweep');
  const boil = Math.sin(Math.floor(bs.time * 6) * 2.13 + (dir > 0 ? 1.5 : 0)) * 1.1;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Upper bulky concrete arm segment (shoulder -> elbow)
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 42;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(arm.elbowX + boil, arm.elbowY);
  ctx.stroke();
  ctx.strokeStyle = flash ? '#fff2d6' : angryWarm ? '#c2a6a3' : '#a7aeb3';
  ctx.lineWidth = 35;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(arm.elbowX + boil, arm.elbowY);
  ctx.stroke();

  // Lower bulky forearm segment (elbow -> fist)
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 48;
  ctx.beginPath();
  ctx.moveTo(arm.elbowX + boil, arm.elbowY);
  ctx.lineTo(arm.fistX, arm.fistY);
  ctx.stroke();
  ctx.strokeStyle = flash ? '#fff2d6' : angryWarm ? '#b39592' : '#969da3';
  ctx.lineWidth = 41;
  ctx.beginPath();
  ctx.moveTo(arm.elbowX + boil, arm.elbowY);
  ctx.lineTo(arm.fistX, arm.fistY);
  ctx.stroke();

  // Cracked pebble/concrete shading bands along forearm
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.35)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(shoulder.x + dir * 10, shoulder.y - 8);
  ctx.lineTo(arm.elbowX, arm.elbowY - 10);
  ctx.lineTo(arm.fistX - dir * 8, arm.fistY - 14);
  ctx.stroke();

  // Hand rendering: splayed open fingers during throw choreography, chunky clenched fist otherwise!
  if (isThrowArm && bs.throwArmHandOpen > 0.14) {
    drawOpenConcreteHand(
      ctx,
      bs,
      arm,
      bs.throwArmHandOpen,
      bs.throwArmHandAngle,
      flash,
      angryWarm,
    );
  } else {
    // Giant jagged rocky fist!
    const fx = arm.fistX;
    const fy = arm.fistY;
    const hw = arm.fistW * 0.5;
    const hh = arm.fistH * 0.5;
    ctx.fillStyle = flash ? '#fff5dd' : arm.pose === 'windup' ? '#b3a9a0' : '#8f969c';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(fx - hw + 4, fy - hh + 6);
    ctx.lineTo(fx - hw * 0.4, fy - hh);
    ctx.lineTo(fx + hw * 0.42, fy - hh + 2);
    ctx.lineTo(fx + hw, fy - hh + 12);
    ctx.lineTo(fx + hw - 2, fy + hh - 8);
    ctx.lineTo(fx + hw * 0.4, fy + hh);
    ctx.lineTo(fx - hw * 0.45, fy + hh - 2);
    ctx.lineTo(fx - hw, fy + hh - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Knuckle sketch ridges
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.52)';
    ctx.lineWidth = 2.6;
    for (const kx of [-hw * 0.42, 0, hw * 0.42]) {
      ctx.beginPath();
      ctx.moveTo(fx + kx, fy + 4);
      ctx.lineTo(fx + kx, fy + hh - 8);
      ctx.stroke();
    }
  }

  // Subtle green walkable highlight strip & chevron when fist is stuck!
  if (bs.phase === 'fist_stuck' && bs.activeArm === arm.side && !isThrowArm) {
    const steps = getStuckArmWalkableSurfaces(bs);
    const bob = Math.sin(bs.time * 7) * 3.5;
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      ctx.fillStyle = 'rgba(130, 198, 114, 0.42)';
      ctx.strokeStyle = '#3f7539';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(st.x + 2, st.y - 3, st.w - 4, 8, 4);
      ctx.fill();
      ctx.stroke();
      // Cute tiny stepping arrow dot
      const mx = st.x + st.w * 0.5;
      const ay = st.y - 14 + bob * (i % 2 === 0 ? 1 : -1);
      ctx.strokeStyle = '#3f7539';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(mx - 5, ay + 4);
      ctx.lineTo(mx, ay - 2);
      ctx.lineTo(mx + 5, ay + 4);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawBuildingBossBody(
  ctx: CanvasRenderingContext2D,
  bs: BuildingBossState,
) {
  const topY = getBossTopY(bs);
  const halfW = BB_ARENA.bodyW * 0.5;
  const bodyH = BB_ARENA.bodyH;
  const damageTaken = bs.maxHp - bs.hp;
  const flash = bs.hitFlashTimer > 0;
  const boil = Math.sin(Math.floor(bs.time * 6) * 2.13) * 0.9;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Ground contact shadow ellipse
  ctx.fillStyle = THEME.shadowInk;
  ctx.beginPath();
  ctx.ellipse(
    bs.cx,
    BB_ARENA.floorY + 3,
    Math.max(0, halfW * 0.92),
    10,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Floor impact crack mark under wedged fist
  if (bs.floorCrackX !== null && bs.floorCrackAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = bs.floorCrackAlpha;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    const fx = bs.floorCrackX;
    const fy = BB_ARENA.floorY;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(fx, fy + 2);
      ctx.lineTo(fx + dir * 28, fy + 16);
      ctx.lineTo(fx + dir * 56, fy + 8);
      ctx.lineTo(fx + dir * 78, fy + 22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Wind-up shadow ring on exact floor impact X!
  if (bs.phase === 'windup') {
    const activeArm = bs.activeArm === 'left' ? bs.leftArm : bs.rightArm;
    const dur = bs.enraged ? BB_ARENA.phase2WindupSec : BB_ARENA.phase1WindupSec;
    const t = clamp(bs.phaseTimer / dur, 0, 1);
    const ringR = Math.max(12, 58 * (0.45 + t * 0.55));
    ctx.save();
    ctx.fillStyle = `rgba(201, 65, 57, ${0.14 + t * 0.28})`;
    ctx.strokeStyle = '#c94139';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.ellipse(activeArm.targetImpactX, BB_ARENA.floorY + 1, ringR, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Two thin comical little stick legs + small round feet shuffling underneath!
  const stepSwing =
    bs.phase === 'shuffle' || (bs.phase === 'intro' && bs.phaseTimer >= 1.05 && bs.phaseTimer < 1.95)
      ? Math.sin(bs.walkPhase) * 14
      : 0;
  const hipY = topY + bodyH - 2;
  for (const [side, swing] of [
    [-1, stepSwing],
    [1, -stepSwing],
  ] as const) {
    const hipX = bs.cx + side * 34;
    const footX = hipX + side * 4 + swing * 0.45;
    const footY = Math.min(BB_ARENA.floorY - 4, BB_ARENA.floorY - Math.max(0, -swing * 0.45));
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.fillStyle = '#4e4841';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(footX + side * 4, footY + 1, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Rapid high-frequency horizontal rattle during the angry red-eye telegraph!
  const isAngryShaking = bs.angryWarnTimer > 0;
  const rattleX = isAngryShaking ? Math.sin(bs.time * 98) * 8.5 : 0;

  // Body transform (pivot at feet center)
  ctx.save();
  ctx.translate(bs.cx + rattleX, topY + bodyH);
  ctx.rotate(bs.leanAngle);
  ctx.scale(bs.squashX, bs.squashY);

  // Main tall rectangular skyscraper tower body (subtle graphite double-stroke boil!)
  ctx.fillStyle = flash
    ? '#fff6de'
    : isAngryShaking
      ? '#c7a7a4'
      : bs.enraged
        ? '#a9adb2'
        : '#b8c3cb';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 4.2;
  ctx.fillRect(-halfW + boil * 0.3, -bodyH, BB_ARENA.bodyW, bodyH);
  ctx.strokeRect(-halfW + boil * 0.3, -bodyH, BB_ARENA.bodyW, bodyH);

  // Rooftop ledge parapet (high contrast readable stomp zone / heated blush during angry warning!)
  ctx.fillStyle = isAngryShaking
    ? '#f7d2cc'
    : bs.phase === 'fist_stuck'
      ? '#dcebd4'
      : '#d6dce0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.roundRect(-halfW - 6, -bodyH - 10, BB_ARENA.bodyW + 12, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Slightly uneven hand-drawn window grid across mid/lower facade
  const winCols = 4;
  const winRows = 3;
  for (let r = 0; r < winRows; r++) {
    for (let c = 0; c < winCols; c++) {
      const jitterX = Math.sin(r * 5 + c * 3.1) * 2.2;
      const jitterY = Math.cos(r * 3 + c * 4.7) * 1.8;
      const wx = -halfW + 18 + c * 36 + jitterX;
      const wy = -bodyH + 128 + r * 36 + jitterY;
      const lit = (r * 3 + c) % 3 !== 0;
      ctx.fillStyle = bs.enraged && lit
        ? '#f5b378'
        : lit
          ? '#ffe5a3'
          : '#95a5b2';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.1;
      ctx.fillRect(wx, wy, 24, 24);
      ctx.strokeRect(wx, wy, 24, 24);
      // Window cross muntins
      ctx.strokeStyle = 'rgba(45, 40, 34, 0.36)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(wx + 12, wy);
      ctx.lineTo(wx + 12, wy + 24);
      ctx.moveTo(wx, wy + 12);
      ctx.lineTo(wx + 24, wy + 12);
      ctx.stroke();
    }
  }

  // Wide jagged sharp-toothed grin beneath the eyes!
  const mouthY = -bodyH + 92;
  const mouthW = BB_ARENA.bodyW - 38;
  const mouthH = bs.phase === 'defeat_wobble' || bs.phase === 'defeat_drop' || bs.phase === 'victory' ? 20 : 28;
  const mouthSkew = bs.phase === 'defeat_drop' || bs.phase === 'victory' ? 0.08 : 0;
  ctx.save();
  ctx.translate(0, mouthY);
  ctx.rotate(mouthSkew);
  ctx.fillStyle = '#332b26';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-mouthW * 0.5, -mouthH * 0.5, mouthW, mouthH, 6);
  ctx.fill();
  ctx.stroke();

  // Sharp zig-zag sketched teeth row
  ctx.fillStyle = '#fff9ea';
  const teethCount = 7;
  const tw = mouthW / teethCount;
  ctx.beginPath();
  for (let i = 0; i < teethCount; i++) {
    const x0 = -mouthW * 0.5 + i * tw + 1;
    const x1 = x0 + tw - 2;
    const xm = (x0 + x1) * 0.5;
    ctx.moveTo(x0, -mouthH * 0.5 + 1);
    ctx.lineTo(xm, 2);
    ctx.lineTo(x1, -mouthH * 0.5 + 1);
  }
  ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < teethCount; i++) {
    const x0 = -mouthW * 0.5 + i * tw + 3;
    const x1 = x0 + tw - 6;
    const xm = (x0 + x1) * 0.5;
    ctx.moveTo(x0, mouthH * 0.5 - 1);
    ctx.lineTo(xm, mouthH * 0.5 - 10);
    ctx.lineTo(x1, mouthH * 0.5 - 1);
  }
  ctx.fill();
  ctx.restore();

  // Two LARGE angry eyes with narrow vertical pupils tracking Potato/Carrot!
  const eyeY = -bodyH + 46;
  const isDizzy =
    bs.phase === 'defeat_wobble' ||
    bs.phase === 'defeat_drop' ||
    bs.phase === 'victory';

  for (const side of [-1, 1] as const) {
    const ex = side * 38;
    if (bs.eyeOpen <= 0.05) {
      // Ordinary building windows masquerading as closed eyes during intro Beat 1
      ctx.fillStyle = '#95a5b2';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.6;
      ctx.fillRect(ex - 20, eyeY - 14, 40, 28);
      ctx.strokeRect(ex - 20, eyeY - 14, 40, 28);
    } else if (isDizzy) {
      // Defeated goofy spiral dizzy eyes!
      ctx.fillStyle = '#fff9ea';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 24, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#2d2822';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.5; a += 0.35) {
        const sr = a * 1.15;
        const px = ex + Math.cos(a + bs.time * 6 * side) * sr;
        const py = eyeY + Math.sin(a + bs.time * 6 * side) * sr;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else {
      const redAngry = bs.angryRedEyes;
      const sqY = redAngry ? 11.2 : bs.enraged ? 15 : 22;
      const ry = Math.max(4, sqY * bs.eyeOpen);
      // Intense crimson glow when furious about lingering on his head (or amber in Phase 2)!
      if (redAngry || bs.enraged) {
        const glowR = redAngry ? 46 : 34;
        const glow = ctx.createRadialGradient(ex, eyeY, 4, ex, eyeY, glowR);
        glow.addColorStop(
          0,
          redAngry ? 'rgba(245, 24, 20, 0.8)' : 'rgba(235, 92, 58, 0.55)',
        );
        glow.addColorStop(1, 'rgba(235, 42, 32, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(ex, eyeY, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = redAngry
        ? '#ffd0cc'
        : bs.enraged
          ? '#ffe099'
          : '#fffaf0';
      ctx.strokeStyle = redAngry ? '#8c110d' : THEME.ink;
      ctx.lineWidth = redAngry ? 4.4 : 3.6;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, redAngry ? 29 : 26, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Narrow vertical squinted slit pupil tracking hero (bright glowing red when furious!)
      const pupilX = ex + bs.eyeTrackX * 11;
      ctx.fillStyle = redAngry
        ? '#e81212'
        : bs.enraged
          ? '#8c1d18'
          : '#2d2822';
      ctx.beginPath();
      ctx.ellipse(
        pupilX,
        eyeY + 1,
        redAngry ? 5.0 : 5.2,
        Math.max(3, ry * (redAngry ? 0.84 : 0.72)),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      if (redAngry) {
        ctx.fillStyle = '#fff5f2';
        ctx.beginPath();
        ctx.arc(pupilX + 1.3, eyeY - 2, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Thicker fierce slanted eyebrows (slammed steeply down when furious!)
      ctx.strokeStyle = redAngry ? '#5c0c09' : THEME.ink;
      ctx.lineWidth = redAngry ? 8.6 : 6.2;
      const browJitter = isAngryShaking ? Math.sin(bs.time * 74) * 2.0 : 0;
      ctx.beginPath();
      ctx.moveTo(
        ex - side * 30,
        eyeY - ry - (redAngry ? 1 : bs.enraged ? 4 : 8) + browJitter,
      );
      ctx.lineTo(
        ex + side * 28,
        eyeY - ry + (redAngry ? 15 : bs.enraged ? 10 : 5) - browJitter * 0.5,
      );
      ctx.stroke();
    }
  }

  // Progressive spiderweb cracks across windows/concrete as HP drops 5 -> 0!
  if (damageTaken > 0) {
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    for (const cr of bs.cracks) {
      if (damageTaken < cr.tier) continue;
      ctx.beginPath();
      ctx.moveTo(cr.x0, -bodyH + cr.y0);
      ctx.lineTo(cr.xm, -bodyH + cr.ym);
      ctx.lineTo(cr.x1, -bodyH + cr.y1);
      ctx.stroke();
    }
  }

  ctx.restore(); // end body transform

  // Comic "!" alert doodle during intro beat 2
  if (bs.phase === 'intro' && bs.phaseTimer >= 0.55 && bs.phaseTimer < 1.35) {
    ctx.save();
    ctx.fillStyle = '#fff9e2';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bs.cx, topY - 40, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c94139';
    ctx.font = `700 28px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', bs.cx, topY - 38);
    ctx.restore();
  }

  // Clear "STOMP!" cue + mini countdown bar over boss head while fist is stuck!
  if (bs.phase === 'fist_stuck') {
    const stuckDur = bs.enraged ? BB_ARENA.phase2StuckSec : BB_ARENA.phase1StuckSec;
    const rem = clamp(1 - bs.phaseTimer / stuckDur, 0, 1);
    const pillY = topY - 52 + Math.sin(bs.time * 9) * 3;
    ctx.save();
    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(bs.cx - 48, pillY - 14, 96, 26, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3f7539';
    ctx.font = `700 13px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('STOMP!', bs.cx, pillY - 1);
    ctx.fillStyle = 'rgba(45,40,34,0.22)';
    ctx.fillRect(bs.cx - 38, pillY + 15, 76, 5);
    ctx.fillStyle = rem > 0.3 ? '#68a65a' : '#e08b4c';
    ctx.fillRect(bs.cx - 38, pillY + 15, 76 * rem, 5);
    ctx.restore();
  }

  // Angry head-stay telegraph: jagged comic shake lines, anger vein doodle & "HEY!" alert!
  if (isAngryShaking) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const pulse = Math.sin(bs.time * 68);
    // Jagged comic shake arcs along left and right walls of the skyscraper
    for (const side of [-1, 1] as const) {
      const baseEdgeX = bs.cx + side * (halfW + 18);
      ctx.strokeStyle = '#c91f1a';
      ctx.lineWidth = 3.2;
      for (let k = 0; k < 2; k++) {
        const ox = baseEdgeX + side * (k * 13) + pulse * 3 * side;
        const y0 = topY + 18 + k * 24;
        const y1 = topY + bodyH - 28 - k * 24;
        ctx.beginPath();
        ctx.moveTo(ox, y0);
        ctx.lineTo(ox + side * 7, (y0 + y1) * 0.3);
        ctx.lineTo(ox - side * 4, (y0 + y1) * 0.55);
        ctx.lineTo(ox + side * 8, (y0 + y1) * 0.8);
        ctx.lineTo(ox, y1);
        ctx.stroke();
      }
      // Roof corner jagged steam-burst motion ticks
      const rx = bs.cx + side * (halfW + 6);
      const ry = topY - 14;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + side * (16 + Math.abs(pulse) * 6), ry - 22);
      ctx.moveTo(rx + side * 4, ry + 2);
      ctx.lineTo(rx + side * (28 + Math.abs(pulse) * 4), ry - 8);
      ctx.stroke();
    }

    // Classic 4-arc comic anger vein doodle near top-right temple!
    const ax = bs.cx + halfW - 22 + rattleX;
    const ay = topY + 24;
    const ar = 9 + Math.sin(bs.time * 48) * 1.6;
    ctx.strokeStyle = '#d91616';
    ctx.lineWidth = 3.2;
    for (const [dx, dy, a0, a1] of [
      [-1, -1, 0, Math.PI * 0.5],
      [1, -1, Math.PI * 0.5, Math.PI],
      [1, 1, Math.PI, Math.PI * 1.5],
      [-1, 1, Math.PI * 1.5, Math.PI * 2],
    ] as const) {
      ctx.beginPath();
      ctx.arc(ax + dx * ar, ay + dy * ar, ar * 0.72, a0, a1);
      ctx.stroke();
    }

    // Crisp comic "HEY!" tag above roof corner
    const hx = bs.cx + halfW + 34;
    const hy = topY - 46 + pulse * 3;
    ctx.fillStyle = '#ffeae6';
    ctx.strokeStyle = '#a11612';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(hx - 36, hy - 16, 72, 30, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b81713';
    ctx.font = `700 17px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HEY!', hx, hy - 1);
    ctx.restore();
  }

  // Clear wind-up warning exclamation beside raised arm
  if (bs.phase === 'windup') {
    const arm = bs.activeArm === 'left' ? bs.leftArm : bs.rightArm;
    ctx.save();
    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(arm.fistX, arm.fistY - 56, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c94139';
    ctx.font = `700 19px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', arm.fistX, arm.fistY - 55);
    ctx.restore();
  }

  ctx.restore();
}

function drawShockwave(ctx: CanvasRenderingContext2D, sw: BossShockwave) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = '#d9cfc0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sw.x - sw.w * 0.5, sw.y);
  ctx.lineTo(sw.x - sw.w * 0.25, sw.y - sw.h * 0.65);
  ctx.lineTo(sw.x, sw.y - sw.h);
  ctx.lineTo(sw.x + sw.w * 0.28, sw.y - sw.h * 0.55);
  ctx.lineTo(sw.x + sw.w * 0.5, sw.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawDebrisAndWarning(
  ctx: CanvasRenderingContext2D,
  db: BossDebris,
  time: number,
) {
  ctx.save();
  if (db.warnTimer > 0) {
    // Faint vertical warning drop-ticks showing exact falling pebble column!
    const pulse = 0.45 + 0.45 * Math.sin(time * 24);
    ctx.strokeStyle = `rgba(201, 65, 57, ${0.42 * pulse + 0.2})`;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(db.x, BB_ARENA.top + 8);
    ctx.lineTo(db.x, BB_ARENA.floorY - 4);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = '#c94139';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(db.x, BB_ARENA.top + 26, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c94139';
    ctx.font = `700 15px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', db.x, BB_ARENA.top + 27);
    ctx.restore();
    return;
  }

  ctx.translate(db.x, db.y);
  ctx.rotate(db.rot);
  ctx.fillStyle = '#999084';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const lr = db.r * (0.85 + 0.18 * Math.sin(i * 2.5 + db.seed));
    if (i === 0) ctx.moveTo(Math.cos(a) * lr, Math.sin(a) * lr);
    else ctx.lineTo(Math.cos(a) * lr, Math.sin(a) * lr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Tiny hand-drawn potato icon (warm golden-tan oval, dimple dots, double-stroke charcoal outline). */
function drawSketchMiniPotato(ctx: CanvasRenderingContext2D) {
  // Primary warm golden-tan body
  ctx.fillStyle = '#e6b86a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9.2, 6.8, -0.12, 0, Math.PI * 2);
  ctx.fill();

  // Warm shaded underside
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#c98e3e';
  ctx.beginPath();
  ctx.ellipse(1.5, 4.2, 9.5, 4.4, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Little soft highlight arc
  ctx.strokeStyle = '#fff4d6';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-2.2, -1.6, 3.6, Math.PI * 1.05, Math.PI * 1.75);
  ctx.stroke();

  // Double-stroke charcoal outline for authentic hand-sketched feel
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9.2, 6.8, -0.12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0.9, -0.6, 9.0, 6.6, 0.04, 0, Math.PI * 2);
  ctx.stroke();

  // Tiny potato dimple dots
  ctx.fillStyle = '#7d5426';
  for (const [dx, dy, r] of [
    [-4.0, 0.6, 1.15],
    [3.2, -1.8, 1.05],
    [2.0, 2.4, 0.95],
    [-0.8, -2.9, 0.85],
  ] as const) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Tiny hand-drawn carrot icon (bright orange tapered cone, leafy green top tuft, double-stroke charcoal outline). */
function drawSketchMiniCarrot(ctx: CanvasRenderingContext2D) {
  // Leafy green top tuft (3 crisp little leaves)
  ctx.fillStyle = '#6eb04d';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  for (const [lx, ly, ang, rx, ry] of [
    [-3.2, -9.2, -0.58, 2.2, 4.5],
    [0.0, -10.4, 0.0, 2.0, 5.2],
    [3.3, -9.0, 0.58, 2.2, 4.4],
  ] as const) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Tapered bright orange carrot body
  const traceCarrot = (ox: number, oy: number) => {
    ctx.beginPath();
    ctx.moveTo(-5.2 + ox, -5.6 + oy);
    ctx.quadraticCurveTo(0 + ox, -7.8 + oy, 5.2 + ox, -5.6 + oy);
    ctx.quadraticCurveTo(4.0 + ox, 1.6 + oy, 0.2 + ox, 9.2 + oy);
    ctx.quadraticCurveTo(-3.8 + ox, 1.8 + oy, -5.2 + ox, -5.6 + oy);
    ctx.closePath();
  };

  ctx.fillStyle = '#f28b30';
  traceCarrot(0, 0);
  ctx.fill();

  // Warm orange side shade
  ctx.save();
  traceCarrot(0, 0);
  ctx.clip();
  ctx.fillStyle = '#cc621d';
  ctx.fillRect(1.0, -8, 6, 18);
  ctx.restore();

  // Little hand-drawn crease ticks across the carrot body
  ctx.strokeStyle = '#9e4710';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-3.2, -2.0);
  ctx.lineTo(0.8, -1.6);
  ctx.moveTo(-1.0, 2.1);
  ctx.lineTo(2.4, 2.5);
  ctx.stroke();

  // Double-stroke charcoal outline
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.9;
  traceCarrot(0, 0);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
  ctx.lineWidth = 1.05;
  traceCarrot(0.8, -0.5);
  ctx.stroke();
}

/** Depth-sorted tilted oval dizzy halo orbiting above Potato or Carrot after being thrown onto the concrete floor. */
function drawPlayerDizzyHalo(
  ctx: CanvasRenderingContext2D,
  p: BossPlayerLike,
  bs: BuildingBossState,
  hero: 'potato' | 'carrot',
  layer: 'back' | 'front',
  selectedHat: HatId = 'none',
) {
  if (bs.dizzyTimer <= 0) return;

  const elapsed = bs.dizzyTime;
  const fadeIn = clamp(elapsed / 0.14, 0, 1);
  const fadeOut = clamp(bs.dizzyTimer / 0.3, 0, 1);
  const globalAlpha = Math.min(fadeIn, fadeOut);
  if (globalAlpha <= 0.02) return;

  const headCx = p.x + p.w * 0.5;
  const headCy =
    p.y - 12 - getHatTopClearance(selectedHat) + Math.sin(elapsed * 4.8) * 3.0;
  const rx = 36;
  const ry = 11.5;
  const tilt = -0.18 + Math.sin(elapsed * 3.2) * 0.05;
  const iconCount = 4;
  const orbitSpeed = 4.4;

  ctx.save();
  ctx.translate(headCx, headCy);
  ctx.rotate(tilt);

  // Faint hand-drawn dashed oval orbit trail drawn on the back pass
  if (layer === 'back') {
    ctx.save();
    ctx.globalAlpha = globalAlpha * 0.38;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Collect icons in requested depth half & sort back-to-front by Y (sin)
  const items: Array<{x: number; y: number; depth: number; wobble: number}> = [];
  for (let i = 0; i < iconCount; i++) {
    const ang = elapsed * orbitSpeed + (i * Math.PI * 2) / iconCount;
    const depth = Math.sin(ang); // -1 = furthest behind head, +1 = closest in front
    if (layer === 'back' ? depth < 0 : depth >= 0) {
      const bob = Math.sin(elapsed * 6.5 + i * 1.7) * 2.2;
      items.push({
        x: Math.cos(ang) * rx,
        y: depth * ry + bob,
        depth,
        wobble: Math.sin(elapsed * 5.6 + i * 1.5) * 0.24,
      });
    }
  }
  items.sort((a, b) => a.depth - b.depth);

  for (const it of items) {
    // Back icons smaller & slightly faded; front icons crisp & larger
    const norm = (it.depth + 1) * 0.5; // 0 (far back) .. 1 (front)
    const scale = 0.7 + norm * 0.44;
    const alpha = globalAlpha * (0.46 + norm * 0.54);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(it.x, it.y);
    ctx.rotate(-tilt + it.wobble); // keep tiny veggies readable while gently bobbing
    ctx.scale(scale, scale);
    if (hero === 'carrot') {
      drawSketchMiniCarrot(ctx);
    } else {
      drawSketchMiniPotato(ctx);
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawBuildingBoss(
  ctx: CanvasRenderingContext2D,
  bs: BuildingBossState,
  w2: W2State,
  p: BossPlayerLike,
  heroRenderer: SpriteRenderer,
  poofRenderer: SpriteRenderer,
  assets: Record<string, HTMLImageElement | null>,
  canvasWidth: number,
  canvasHeight: number,
  hero: 'potato' | 'carrot' = 'potato',
  selectedHat: HatId = 'none',
) {
  // 1. Lined-notebook sky, clouds, skyline, cranes & concrete plaza floor
  drawBossArenaBackdrop(ctx, canvasWidth, canvasHeight, bs.time);

  // 2. Low wooden/steel scaffolding ledges
  drawScaffoldingLedges(ctx, bs);

  // 2b. Hidden Golden Sketch Pencil ('world2_level4') above left scaffold
  if (!bs.goldenPencil.collected) {
    drawGoldenPencil(
      ctx,
      bs.goldenPencil.x,
      bs.goldenPencil.y,
      bs.time,
      1.0,
      {dimmed: bs.goldenPencil.alreadyFound},
    );
  }

  // 3. Building Boss tower body & articulated giant concrete arms
  //    Keep any stuck fist strictly pinned to the concrete floor crack even while body shakes!
  drawBuildingBossBody(ctx, bs);
  const armShakeX = bs.angryWarnTimer > 0 ? Math.sin(bs.time * 98) * 5.8 : 0;
  const throwSide = bs.throwArmPhase !== 'idle' ? bs.throwArmSide : null;
  for (const arm of [bs.leftArm, bs.rightArm]) {
    if (throwSide === arm.side) continue;
    const isStuck = bs.phase === 'fist_stuck' && bs.activeArm === arm.side;
    ctx.save();
    if (!isStuck) ctx.translate(armShakeX, 0);
    drawConcreteArm(ctx, bs, arm);
    ctx.restore();
  }

  // 4. Low floor shockwaves & Phase 2 falling concrete pebbles/crumbs
  for (const sw of bs.shockwaves) {
    drawShockwave(ctx, sw);
  }
  for (const db of bs.debris) {
    drawDebrisAndWarning(ctx, db, bs.time);
  }

  // 4b. During Step A (reach), draw the giant open reaching arm right in front of the boss roof
  //     and behind the hero so both Potato/Carrot and the looming hand read super clearly!
  if (throwSide && bs.throwArmPhase === 'reach') {
    const reachArm = throwSide === 'left' ? bs.leftArm : bs.rightArm;
    ctx.save();
    ctx.translate(armShakeX * 0.5, 0);
    drawConcreteArm(ctx, bs, reachArm);
    ctx.restore();
  }

  // 5. Active Hero (Potato or Carrot — identical hitbox!) + depth-sorted dizzy halo
  const blinkSkip =
    p.invulnTimer > 0 && Math.floor(p.invulnTimer * 12) % 2 === 1;
  if (p.isGrounded) {
    ctx.save();
    ctx.fillStyle = THEME.shadowInk;
    ctx.beginPath();
    ctx.ellipse(
      p.x + p.w * 0.5,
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
  drawPlayerDizzyHalo(ctx, p, bs, hero, 'back', selectedHat);
  ctx.save();
  if (blinkSkip) ctx.globalAlpha = 0.35;
  ctx.translate(p.x + p.w * 0.5, p.y + p.h);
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
    bs.time,
    hero,
  );
  ctx.restore();
  drawPlayerDizzyHalo(ctx, p, bs, hero, 'front', selectedHat);

  // 5b. During Steps B/C (sweep, hold, return, cancel_return), draw the sweeping throw arm
  //     in front of the boss roof & body + crisp comic impact flash & curved motion swoop lines!
  if (throwSide && bs.throwArmPhase !== 'reach') {
    const swatArm = throwSide === 'left' ? bs.leftArm : bs.rightArm;
    drawConcreteArm(ctx, bs, swatArm);
  }
  drawThrowSwatEffects(ctx, bs);

  // 6. Shared poofs/texts + local dust, crumbs, sweat & confetti
  drawW2Vfx(ctx, w2, poofRenderer, assets, 0);
  for (const pt of bs.particles) {
    const a = clamp(1 - pt.life / pt.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    if (pt.shape === 'confetti') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.4;
      ctx.fillRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
      ctx.strokeRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
    } else if (pt.shape === 'crumb') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.1;
      ctx.fillRect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
      ctx.strokeRect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
    } else if (pt.shape === 'sweat') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * 0.55, pt.size * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pt.shape === 'steam') {
      const sr = Math.max(0, pt.size * 0.65);
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = 'rgba(45, 40, 34, 0.58)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(-sr * 0.42, sr * 0.1, sr * 0.62, 0, Math.PI * 2);
      ctx.arc(sr * 0.32, -sr * 0.08, sr * 0.58, 0, Math.PI * 2);
      ctx.arc(0, -sr * 0.35, sr * 0.56, 0, Math.PI * 2);
      ctx.fill();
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
