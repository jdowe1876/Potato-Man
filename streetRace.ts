// tslint:disable
/* eslint-disable */
import {THEME} from './constants';
import {HeroKind} from './levelData';
import {drawGoldenPencil, hasGoldenPencil, HERO_TRAITS} from './progression';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {World2StageId} from './world2';

// Exact top-level World 2 stage ID for Onion Jim's Street Race
export const WORLD2_LEVEL2_STAGE_ID: World2StageId = 'world2_level2';

// ============================================================================
// WORLD 2 — LEVEL 2: "ONION JIM'S STREET RACE"
// Clean, self-contained side-scrolling kart race module keeping App.tsx tidy.
// ============================================================================

export const SR_COURSE = {
  worldWidth: 5760,
  startX: 255, // starting line X where both karts line up
  tunnelMouthX: 118, // arched stone tunnel exit X inside the left opening
  finishX: 5260, // checkered finish line banner X (~38-46s race!)
  roadY: 678, // main asphalt wheel contact plane
  curbY: 562, // sidewalk curb edge in bg_street_race.png (1376x768)
  sidewalkY: 548, // where cheering buddy hero stands beside the start line
  upperRoadY: 515, // shortcut awning height reference
  playerLaneOffsetY: 16, // foreground lane for player kart
  rivalLaneOffsetY: -22, // slightly deeper lane for Onion Jim kart
  transitDuration: 1.48, // "Tunnel Transit" iris open + roll-out duration (s)
  countdownStepSec: 0.65, // 3 -> 2 -> 1 -> GO!
  goBannerSec: 0.72,
  kartMaxSpeed: 410,
  kartCoastSpeed: 138, // friendly gentle slow roll when Right is released after GO!
  kartReverseSpeed: -145,
  kartAccel: 620,
  kartCoastDecel: 260,
  kartBrakeDecel: 760,
  kartBoostBonus: 195,
  kartJumpVel: -670,
  kartGravityRise: 1460,
  kartGravityFall: 2050,
  bumpInvulnSec: 1.05,
  bumpSlowSec: 0.55,
  boostPadDuration: 1.12,
  starBoostDuration: 0.85,
  coyoteSec: 0.13,
  jumpBufferSec: 0.13,
};

export type RacePhase = 'tunnel_transit' | 'countdown' | 'racing' | 'finished';

export type HazardKind =
  | 'box_single'
  | 'trash_can'
  | 'trash_pile'
  | 'traffic_cone'
  | 'open_crate';

export interface RaceHazard {
  id: string;
  kind: HazardKind;
  x: number;
  w: number;
  h: number;
  bumped: boolean;
  wobble: number;
  lidRoll: number;
}

export interface RacePlatform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  style: 'crate_stack' | 'awning' | 'plank';
  color?: string;
}

export interface RaceBoostPad {
  id: string;
  x: number;
  w: number;
  cooldown: number;
  glowPhase: number;
}

export interface RaceSpringPad {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'tire' | 'awning';
  bounceVel: number;
  color: string;
  squish: number;
  squishVel: number;
  sfxCooldown: number;
}

export interface RaceStar {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
  animState: SpriteAnimationState;
}

export interface RaceKart {
  x: number; // left X of hitbox
  y: number; // top Y of hitbox
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 'right' | 'left';
  grounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  boostTimer: number;
  boostFlash: number;
  hurtTimer: number;
  invulnTimer: number;
  squashX: number;
  squashY: number;
  exhaustTimer: number;
  wheelPhase: number;
  animState: SpriteAnimationState;
}

export interface RaceParticle {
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
  shape: 'puff' | 'scrap' | 'confetti' | 'spark' | 'speed';
}

export interface RaceFloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface RacePoof {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  scale: number;
  animState: SpriteAnimationState;
}

export interface StreetRaceState {
  hero: HeroKind;
  phase: RacePhase;
  time: number;
  raceElapsed: number;
  transitTimer: number;
  countdownTimer: number;
  countdownStage: 3 | 2 | 1 | 0; // 0 = GO!
  countdownBeepedStage: number;
  goBannerTimer: number;
  winner: 'none' | 'player' | 'rival';
  playerFinishTime: number | null;
  rivalFinishTime: number | null;
  cameraX: number;
  shakeTimer: number;
  shakeAmp: number;
  starsCollected: number;
  boostsHit: number;
  bumpsHit: number;
  player: RaceKart;
  rival: RaceKart;
  rivalNextBoxBonkX: number;
  rivalJumpCooldown: number;
  rivalBrakeTimer: number;
  buddyAnimState: SpriteAnimationState;
  hazards: RaceHazard[];
  platforms: RacePlatform[];
  boostPads: RaceBoostPad[];
  springs: RaceSpringPad[];
  stars: RaceStar[];
  particles: RaceParticle[];
  texts: RaceFloatingText[];
  poofs: RacePoof[];
  confettiSpawned: boolean;
  fanfarePlayed: boolean;
  goldenPencil: {x: number; y: number; collected: boolean; alreadyFound: boolean};
}

// Per-action aspect-locked kart sizes strictly honoring read_assets_metadata contentAspectRatio
// (ZERO squishing or stretching when swapping idle / drive / jump / hurt!)
export function getKartDrawSize(
  who: 'potato' | 'carrot' | 'onion',
  action: string,
): {drawW: number; drawH: number} {
  if (who === 'onion') {
    const h = action === 'idle' ? 92 : action === 'jump' ? 88 : 84;
    const ratio =
      action === 'idle'
        ? 396 / 305
        : action === 'drive'
          ? 384 / 265
          : action === 'jump'
            ? 382 / 271
            : 403 / 260;
    return {drawW: Math.round(h * ratio), drawH: h};
  }
  if (who === 'potato') {
    const h = action === 'idle' ? 104 : action === 'drive' ? 94 : 100;
    const ratio =
      action === 'idle'
        ? 410 / 403
        : action === 'drive'
          ? 394 / 328
          : action === 'jump'
            ? 389 / 387
            : 398 / 377;
    return {drawW: Math.round(h * ratio), drawH: h};
  }
  // carrot
  const h = action === 'idle' ? 106 : action === 'drive' ? 96 : 104;
  const ratio =
    action === 'idle'
      ? 392 / 358
      : action === 'drive'
        ? 418 / 312
        : action === 'jump'
          ? 424 / 387
          : 414 / 337;
  return {drawW: Math.round(h * ratio), drawH: h};
}

function buildCourseLayout(): {
  hazards: RaceHazard[];
  platforms: RacePlatform[];
  boostPads: RaceBoostPad[];
  springs: RaceSpringPad[];
  stars: RaceStar[];
} {
  const rY = SR_COURSE.roadY + SR_COURSE.playerLaneOffsetY;

  const hazards: RaceHazard[] = [
    // Wide-open starting stretch (~665px clear after startX: 255!), then light, well-spaced single hazards!
    {id: 'h1', kind: 'traffic_cone', x: 920, w: 38, h: 48, bumped: false, wobble: 0, lidRoll: 0},
    {id: 'h2', kind: 'box_single', x: 1460, w: 66, h: 56, bumped: false, wobble: 0, lidRoll: 0},
    // Mid-early street section (~520-560px open driving room between single hazards!)
    {id: 'h3', kind: 'trash_can', x: 1980, w: 70, h: 52, bumped: false, wobble: 0, lidRoll: 0},
    {id: 'h4', kind: 'open_crate', x: 2540, w: 74, h: 48, bumped: false, wobble: 0, lidRoll: 0},
    // Mid-race alley
    {id: 'h5', kind: 'trash_pile', x: 3090, w: 74, h: 42, bumped: false, wobble: 0, lidRoll: 0},
    // Second half sprint
    {id: 'h6', kind: 'traffic_cone', x: 3620, w: 38, h: 48, bumped: false, wobble: 0, lidRoll: 0},
    {id: 'h7', kind: 'box_single', x: 4170, w: 68, h: 58, bumped: false, wobble: 0, lidRoll: 0},
    // Final dodge leaving a generous ~600px clear sprint to the checkered finish line (5260)!
    {id: 'h8', kind: 'trash_can', x: 4660, w: 70, h: 52, bumped: false, wobble: 0, lidRoll: 0},
  ];

  // Sturdy stacked crates & upper shortcut striped awnings / planks!
  const platforms: RacePlatform[] = [
    // Shortcut 1: Crate stack + upper shop awning lane (bypasses h3 with stars!)
    {id: 'p1_c', x: 1680, y: rY - 68, w: 120, h: 68, style: 'crate_stack'},
    {id: 'p1_a', x: 1815, y: rY - 148, w: 350, h: 28, style: 'awning', color: '#e0675e'},
    // Shortcut 2: Upper plank bridge reached via bouncy awning!
    {id: 'p2_a', x: 2660, y: rY - 165, w: 420, h: 28, style: 'plank'},
    {id: 'p2_c', x: 3180, y: rY - 76, w: 132, h: 76, style: 'crate_stack'},
    // Shortcut 3: High awning run reached via bouncy tire #2 (dramatic late-race overtake!)
    {id: 'p3_a', x: 3940, y: rY - 160, w: 440, h: 28, style: 'awning', color: '#5c9ec4'},
    {id: 'p3_c', x: 4400, y: rY - 70, w: 126, h: 70, style: 'crate_stack'},
  ];

  const boostPads: RaceBoostPad[] = [
    {id: 'b1', x: 1120, w: 135, cooldown: 0, glowPhase: 0},
    {id: 'b2', x: 2210, w: 135, cooldown: 0, glowPhase: 1.2},
    {id: 'b3', x: 3360, w: 135, cooldown: 0, glowPhase: 2.4},
    {id: 'b4', x: 4840, w: 140, cooldown: 0, glowPhase: 3.6},
  ];

  // Bouncy tires & striped spring pads reusing playLilyPadBoing()!
  const springs: RaceSpringPad[] = [
    {
      id: 'sp1',
      x: 1575,
      y: rY - 34,
      w: 84,
      h: 34,
      kind: 'tire',
      bounceVel: -760,
      color: '#4c5258',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
    {
      id: 'sp2',
      x: 2420,
      y: rY - 34,
      w: 88,
      h: 34,
      kind: 'awning',
      bounceVel: -790,
      color: '#e0675e',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
    {
      id: 'sp3',
      x: 3825,
      y: rY - 34,
      w: 88,
      h: 34,
      kind: 'tire',
      bounceVel: -785,
      color: '#4c5258',
      squish: 0,
      squishVel: 0,
      sfxCooldown: 0,
    },
  ];

  // Collectible stars act as Turbo Fuel (+mini speed boost & ascending chime!)
  const starCoords: Array<[number, number]> = [
    [660, rY - 56], // open intro road star
    [1493, rY - 135], // fun jump arc above box h2
    [1910, rY - 210], // shortcut 1 awning star
    [2065, rY - 210], // shortcut 1 awning star 2
    [2760, rY - 228], // shortcut 2 plank star
    [2950, rY - 228], // shortcut 2 plank star 2
    [3295, rY - 62], // open road pickup star
    [3639, rY - 135], // fun jump star over cone h6
    [4060, rY - 222], // shortcut 3 awning star
    [4255, rY - 222], // shortcut 3 awning star 2
    [4490, rY - 60], // pre-finale road turbo star
    [5020, rY - 90], // open sprint-to-banner turbo star!
  ];

  const stars: RaceStar[] = starCoords.map(([x, y], i) => ({
    id: i,
    x,
    y,
    collected: false,
    bobOffset: i * 0.9,
    animState: {currentAction: 'other', currentFrame: (i * 3) % 16, timer: 0},
  }));

  return {hazards, platforms, boostPads, springs, stars};
}

export function createInitialStreetRaceState(
  hero: HeroKind,
  skipTransit = false,
): StreetRaceState {
  const layout = buildCourseLayout();
  const pRoadY = SR_COURSE.roadY + SR_COURSE.playerLaneOffsetY;
  const rRoadY = SR_COURSE.roadY + SR_COURSE.rivalLaneOffsetY;

  const startKartX = skipTransit ? SR_COURSE.startX : SR_COURSE.tunnelMouthX - 48;

  return {
    hero,
    phase: skipTransit ? 'countdown' : 'tunnel_transit',
    time: 0,
    raceElapsed: 0,
    transitTimer: 0,
    countdownTimer: 0,
    countdownStage: 3,
    countdownBeepedStage: -1,
    goBannerTimer: 0,
    winner: 'none',
    playerFinishTime: null,
    rivalFinishTime: null,
    cameraX: 0,
    shakeTimer: 0,
    shakeAmp: 0,
    starsCollected: 0,
    boostsHit: 0,
    bumpsHit: 0,
    player: {
      x: startKartX,
      y: pRoadY - 64,
      w: 84,
      h: 64,
      vx: 0,
      vy: 0,
      facing: 'right',
      grounded: true,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      boostTimer: 0,
      boostFlash: 0,
      hurtTimer: 0,
      invulnTimer: 0,
      squashX: 1,
      squashY: 1,
      exhaustTimer: 0,
      wheelPhase: 0,
      animState: {currentAction: 'idle', currentFrame: 0, timer: 0},
    },
    rival: {
      x: SR_COURSE.startX + 12,
      y: rRoadY - 60,
      w: 88,
      h: 60,
      vx: 0,
      vy: 0,
      facing: 'right',
      grounded: true,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      boostTimer: 0,
      boostFlash: 0,
      hurtTimer: 0,
      invulnTimer: 0,
      squashX: 1,
      squashY: 1,
      exhaustTimer: 0.2,
      wheelPhase: 0,
      animState: {currentAction: 'idle', currentFrame: 4, timer: 0},
    },
    rivalNextBoxBonkX: 2530, // goofy mid-race cardboard bonk!
    rivalJumpCooldown: 0,
    rivalBrakeTimer: 0,
    buddyAnimState: {currentAction: 'idle', currentFrame: 0, timer: 0},
    hazards: layout.hazards,
    platforms: layout.platforms,
    boostPads: layout.boostPads,
    springs: layout.springs,
    stars: layout.stars,
    particles: [],
    texts: [],
    poofs: [],
    confettiSpawned: false,
    fanfarePlayed: false,
    goldenPencil: {
      x: 3045,
      y: pRoadY - 269,
      collected: false,
      alreadyFound: hasGoldenPencil(WORLD2_LEVEL2_STAGE_ID),
    },
  };
}

export interface StreetRaceInput {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  usingTouch: boolean;
  assistOn: boolean;
}

export interface StreetRaceHooks {
  playCountdownBeep: (isGo: boolean) => void;
  playJump: () => void;
  playLanding: () => void;
  playBoing: () => void;
  playBonk: () => void;
  playStar: (idx: number) => void;
  playBoost: () => void;
  playWinFanfare: () => void;
  playRivalFinish: () => void;
  addScore: (pts: number) => void;
  onStarCollected?: (x: number, y: number, starId?: number) => void;
  onGoldenPencilCollected?: (x: number, y: number) => void;
  onRaceFinish?: (starsCollected: number, totalStars: number) => void;
}

function approach(cur: number, target: number, rate: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-rate * dt));
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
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

function spawnExhaustPuff(sr: StreetRaceState, x: number, y: number, boost = false) {
  sr.particles.push({
    x,
    y,
    vx: -48 - Math.random() * 42,
    vy: -20 - Math.random() * 34,
    size: (boost ? 12 : 8) + Math.random() * 5,
    color: boost ? '#ffe484' : '#f4eee4',
    life: 0,
    maxLife: boost ? 0.36 : 0.45,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 4,
    shape: 'puff',
  });
}

function spawnSpeedLines(sr: StreetRaceState, k: RaceKart) {
  for (let i = 0; i < 2; i++) {
    sr.particles.push({
      x: k.x - 4 + Math.random() * 14,
      y: k.y + 8 + Math.random() * (k.h - 14),
      vx: -380 - Math.random() * 180,
      vy: (Math.random() - 0.5) * 18,
      size: 28 + Math.random() * 26,
      color: i === 0 ? '#f7c948' : '#7ec4db',
      life: 0,
      maxLife: 0.22,
      rot: 0,
      vRot: 0,
      shape: 'speed',
    });
  }
}

function spawnHazardScraps(sr: StreetRaceState, x: number, y: number, kind: HazardKind) {
  const palette =
    kind === 'traffic_cone'
      ? ['#ef7f3c', '#fff6dc', '#2d2822']
      : kind === 'trash_can'
        ? ['#a7aeb5', '#788087', '#e3dcd0']
        : kind === 'trash_pile'
          ? ['#ece6da', '#d4ccb8', '#9c9487']
          : ['#c89a64', '#e0b984', '#8f6537'];
  for (let i = 0; i < 12; i++) {
    const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
    const spd = 95 + Math.random() * 195;
    sr.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 80,
      size: 6 + Math.random() * 7,
      color: palette[i % palette.length],
      life: 0,
      maxLife: 0.65 + Math.random() * 0.3,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 11,
      shape: 'scrap',
    });
  }
}

function spawnFinishConfetti(sr: StreetRaceState, x: number, y: number) {
  const colors = [
    THEME.starGold,
    THEME.heartCoral,
    '#6ca0c9',
    THEME.grassSage,
    '#f7b2c9',
    '#fff6cc',
    '#e08b4c',
  ];
  for (let i = 0; i < 42; i++) {
    const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
    const spd = 120 + Math.random() * 340;
    sr.particles.push({
      x: x + (Math.random() - 0.5) * 90,
      y: y - 40 + (Math.random() - 0.5) * 60,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 120,
      size: 7 + Math.random() * 7,
      color: colors[i % colors.length],
      life: 0,
      maxLife: 1.5 + Math.random() * 0.9,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 10,
      shape: 'confetti',
    });
  }
}

export function updateStreetRace(
  sr: StreetRaceState,
  input: StreetRaceInput,
  buddyRenderer: SpriteRenderer,
  playerKartRenderer: SpriteRenderer,
  onionKartRenderer: SpriteRenderer,
  starRenderer: SpriteRenderer,
  poofRenderer: SpriteRenderer,
  hooks: StreetRaceHooks,
  canvasWidth: number,
  dt: number,
) {
  sr.time += dt;
  if (sr.shakeTimer > 0) sr.shakeTimer = Math.max(0, sr.shakeTimer - dt);

  // Animate cheering buddy, stars, poofs, particles, texts, springs, boost pads
  sr.buddyAnimState = buddyRenderer.getNextState(sr.buddyAnimState, dt);
  for (const s of sr.stars) {
    if (!s.collected) {
      s.animState = starRenderer.getNextState(s.animState, dt);
    }
  }
  for (const sp of sr.springs) {
    if (sp.sfxCooldown > 0) sp.sfxCooldown = Math.max(0, sp.sfxCooldown - dt);
    const f = (0 - sp.squish) * 170 - sp.squishVel * 14;
    sp.squishVel += f * dt;
    sp.squish += sp.squishVel * dt;
  }
  for (const bp of sr.boostPads) {
    if (bp.cooldown > 0) bp.cooldown = Math.max(0, bp.cooldown - dt);
    bp.glowPhase += dt * 4.2;
  }
  for (const hz of sr.hazards) {
    if (hz.wobble > 0) hz.wobble = Math.max(0, hz.wobble - dt * 2.2);
    if (hz.bumped && hz.kind === 'trash_can' && hz.lidRoll < 48) {
      hz.lidRoll = Math.min(48, hz.lidRoll + dt * 110);
    }
  }
  for (let i = sr.particles.length - 1; i >= 0; i--) {
    const pt = sr.particles[i];
    pt.life += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.shape === 'puff') {
      pt.vy -= 26 * dt;
      pt.vx *= Math.pow(0.25, dt);
    } else if (pt.shape === 'confetti' || pt.shape === 'scrap') {
      pt.vy += (pt.shape === 'confetti' ? 210 : 520) * dt;
      pt.rot += pt.vRot * dt;
    }
    if (pt.life >= pt.maxLife) sr.particles.splice(i, 1);
  }
  for (let i = sr.texts.length - 1; i >= 0; i--) {
    const tx = sr.texts[i];
    tx.life += dt;
    tx.y += tx.vy * dt;
    tx.vy *= 0.94;
    if (tx.life >= tx.maxLife) sr.texts.splice(i, 1);
  }
  for (let i = sr.poofs.length - 1; i >= 0; i--) {
    const pf = sr.poofs[i];
    pf.age += dt;
    pf.animState = poofRenderer.getNextState(pf.animState, dt);
    if (pf.age >= pf.maxAge) sr.poofs.splice(i, 1);
  }

  const p = sr.player;
  const r = sr.rival;
  const pRoadY = SR_COURSE.roadY + SR_COURSE.playerLaneOffsetY;
  const rRoadY = SR_COURSE.roadY + SR_COURSE.rivalLaneOffsetY;

  // --- PHASE 1: "TUNNEL TRANSIT" (~1.48s roll-out beside revving Onion Jim) ---
  if (sr.phase === 'tunnel_transit') {
    sr.transitTimer += dt;
    const prog = clamp(sr.transitTimer / SR_COURSE.transitDuration, 0, 1);
    const ease = 1 - Math.pow(1 - prog, 3);
    p.x = SR_COURSE.tunnelMouthX - 48 + (SR_COURSE.startX - (SR_COURSE.tunnelMouthX - 48)) * ease;
    p.y = pRoadY - p.h;
    p.grounded = true;
    p.animState = playerKartRenderer.getNextState(
      {...p.animState, currentAction: prog < 0.85 ? 'drive' : 'idle'},
      dt,
    );

    // Onion Jim eagerly revs at the starting line!
    r.exhaustTimer -= dt;
    if (r.exhaustTimer <= 0) {
      r.exhaustTimer = 0.24;
      spawnExhaustPuff(sr, r.x - 4, r.y + r.h - 14, false);
    }
    r.animState = onionKartRenderer.getNextState(
      {...r.animState, currentAction: 'idle'},
      dt,
    );

    if (sr.transitTimer >= SR_COURSE.transitDuration) {
      p.x = SR_COURSE.startX;
      sr.phase = 'countdown';
      sr.countdownTimer = 0;
      sr.countdownStage = 3;
      sr.countdownBeepedStage = -1;
    }
    sr.cameraX = 0;
    return;
  }

  // --- PHASE 2: "3 - 2 - 1 - GO!" COUNTDOWN ---
  if (sr.phase === 'countdown') {
    sr.countdownTimer += dt;
    const step = SR_COURSE.countdownStepSec;
    const nextStage: 3 | 2 | 1 | 0 =
      sr.countdownTimer < step
        ? 3
        : sr.countdownTimer < step * 2
          ? 2
          : sr.countdownTimer < step * 3
            ? 1
            : 0;
    sr.countdownStage = nextStage;

    if (sr.countdownBeepedStage !== nextStage) {
      sr.countdownBeepedStage = nextStage;
      hooks.playCountdownBeep(nextStage === 0);
    }

    // Both karts rev excitedly at starting line with exhaust puffs!
    p.exhaustTimer -= dt;
    if (p.exhaustTimer <= 0) {
      p.exhaustTimer = 0.26;
      spawnExhaustPuff(sr, p.x - 4, p.y + p.h - 16, false);
    }
    r.exhaustTimer -= dt;
    if (r.exhaustTimer <= 0) {
      r.exhaustTimer = 0.22;
      spawnExhaustPuff(sr, r.x - 4, r.y + r.h - 14, false);
    }

    p.animState = playerKartRenderer.getNextState(
      {...p.animState, currentAction: 'idle'},
      dt,
    );
    r.animState = onionKartRenderer.getNextState(
      {...r.animState, currentAction: 'idle'},
      dt,
    );

    if (nextStage === 0) {
      sr.phase = 'racing';
      sr.goBannerTimer = SR_COURSE.goBannerSec;
      p.squashX = 1.14;
      p.squashY = 0.88;
      r.squashX = 1.12;
      r.squashY = 0.9;
      p.vx = 185;
      r.vx = 185;
    }
    sr.cameraX = 0;
    return;
  }

  // Tick transient "GO!" banner fade during first 0.72s of racing
  if (sr.goBannerTimer > 0) {
    sr.goBannerTimer = Math.max(0, sr.goBannerTimer - dt);
  }

  // --- PHASE 4: FINISHED COASTING CELEBRATION ---
  if (sr.phase === 'finished') {
    p.vx = approach(p.vx, 0, 2.4, dt);
    r.vx = approach(r.vx, 0, 2.4, dt);
    p.x = clamp(p.x + p.vx * dt, 40, SR_COURSE.worldWidth - p.w - 40);
    r.x = clamp(r.x + r.vx * dt, 40, SR_COURSE.worldWidth - r.w - 40);
    p.y = approach(p.y, pRoadY - p.h, 10, dt);
    r.y = approach(r.y, rRoadY - r.h, 10, dt);
    p.squashX = approach(p.squashX, 1, 12, dt);
    p.squashY = approach(p.squashY, 1, 12, dt);
    r.squashX = approach(r.squashX, 1, 12, dt);
    r.squashY = approach(r.squashY, 1, 12, dt);

    const pAct = Math.abs(p.vx) > 35 ? 'drive' : 'idle';
    const rAct = Math.abs(r.vx) > 35 ? 'drive' : 'idle';
    if (p.animState.currentAction !== pAct) {
      p.animState = {currentAction: pAct, currentFrame: 0, timer: 0};
    }
    if (r.animState.currentAction !== rAct) {
      r.animState = {currentAction: rAct, currentFrame: 0, timer: 0};
    }
    p.animState = playerKartRenderer.getNextState(p.animState, dt);
    r.animState = onionKartRenderer.getNextState(r.animState, dt);

    if (sr.winner === 'player' && sr.time % 0.65 < dt && sr.particles.length < 70) {
      spawnFinishConfetti(sr, p.x + p.w * 0.5, p.y - 20);
    }
    return;
  }

  // --- PHASE 3: LIVE STREET RACE! ---
  sr.raceElapsed += dt;

  // Player timers
  if (p.boostTimer > 0) p.boostTimer = Math.max(0, p.boostTimer - dt);
  if (p.boostFlash > 0) p.boostFlash = Math.max(0, p.boostFlash - dt);
  if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);
  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.grounded) p.coyoteTimer = 0;
  else p.coyoteTimer += dt;

  const coyoteWindow = input.usingTouch ? SR_COURSE.coyoteSec + 0.05 : SR_COURSE.coyoteSec;
  const bufferWindow = input.usingTouch ? SR_COURSE.jumpBufferSec + 0.05 : SR_COURSE.jumpBufferSec;

  if (input.jumpJustPressed) p.jumpBufferTimer = bufferWindow;
  else if (p.jumpBufferTimer > 0) p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

  // Horizontal arcade kart acceleration, gentle friendly coast, and Left brake/reverse!
  // Tiny gentle Phase 3 flavor tweak so neither hero dominates unfairly.
  const traits = HERO_TRAITS[sr.hero];
  const boostActive = p.boostTimer > 0;
  const boostSpeed = boostActive ? SR_COURSE.kartBoostBonus : 0;
  const hurtScale = p.hurtTimer > 0 ? 0.42 : 1.0;

  if (p.hurtTimer > 0.34) {
    // Brief funny recoil right after bumping a box/trash can
    p.vx = approach(p.vx, -120, 6, dt);
  } else if (input.right) {
    const targetVx = (SR_COURSE.kartMaxSpeed + boostSpeed) * hurtScale;
    const baseAccel = boostActive ? SR_COURSE.kartAccel * 1.65 : SR_COURSE.kartAccel;
    const accel = baseAccel * traits.kartAccelMult;
    if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
    else p.vx = approach(p.vx, targetVx, 5, dt);
    p.facing = 'right';
  } else if (input.left) {
    const targetVx = SR_COURSE.kartReverseSpeed;
    if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - SR_COURSE.kartBrakeDecel * dt);
    if (p.vx < -18) p.facing = 'left';
  } else {
    // Auto-friendly gentle coast roll once GO! fires (even faster when boosted!)
    const coastTarget = (SR_COURSE.kartCoastSpeed + boostSpeed * 0.9) * hurtScale;
    if (p.vx > coastTarget) {
      p.vx = Math.max(coastTarget, p.vx - SR_COURSE.kartCoastDecel * dt);
    } else {
      p.vx = Math.min(
        coastTarget,
        p.vx + SR_COURSE.kartAccel * 0.48 * traits.kartAccelMult * dt,
      );
    }
    p.facing = 'right';
  }

  // Kart Hop (coyote time + jump buffer + variable height!)
  if (p.jumpBufferTimer > 0 && p.coyoteTimer <= coyoteWindow && p.hurtTimer <= 0.25) {
    p.vy = SR_COURSE.kartJumpVel;
    p.grounded = false;
    p.coyoteTimer = coyoteWindow + 1;
    p.jumpBufferTimer = 0;
    p.squashX = 0.84;
    p.squashY = 1.22;
    hooks.playJump();
  }
  if (input.jumpJustReleased && p.vy < -180) {
    p.vy *= 0.52;
  }

  const grav = p.vy < 0 ? SR_COURSE.kartGravityRise : SR_COURSE.kartGravityFall;
  p.vy = Math.min(980, p.vy + grav * dt);

  const prevBottom = p.y + p.h;
  const wasGrounded = p.grounded;
  p.x = clamp(p.x + p.vx * dt, 62, SR_COURSE.worldWidth - p.w - 40);
  p.y += p.vy * dt;
  p.grounded = false;

  if (p.vy >= 0) {
    // 1. Bouncy tires & spring awnings (reuses playLilyPadBoing strictly once per bounce!)
    for (const sp of sr.springs) {
      const withinX = p.x + p.w - 8 > sp.x && p.x + 8 < sp.x + sp.w;
      if (withinX && prevBottom <= sp.y + 28 && p.y + p.h >= sp.y) {
        p.y = sp.y - p.h;
        p.vy = sp.bounceVel;
        p.grounded = false;
        p.squashX = 0.78;
        p.squashY = 1.28;
        sp.squishVel = 280;
        if (sp.sfxCooldown <= 0) {
          sp.sfxCooldown = 0.1;
          hooks.playBoing();
        }
        sr.texts.push({
          x: sp.x + sp.w * 0.5,
          y: sp.y - 26,
          vy: -56,
          text: 'BOING!',
          color: '#d98a16',
          life: 0,
          maxLife: 0.7,
        });
        break;
      }
    }

    // 2. Sturdy stacked crates & upper shortcut awnings/planks (solid step-up!)
    if (!p.grounded) {
      for (const plat of sr.platforms) {
        const withinX = p.x + p.w - 8 > plat.x && p.x + 8 < plat.x + plat.w;
        if (withinX && prevBottom <= plat.y + 22 && p.y + p.h >= plat.y) {
          p.y = plat.y - p.h;
          if (!wasGrounded && p.vy > 220) {
            p.squashX = 1.18;
            p.squashY = 0.84;
            hooks.playLanding();
          }
          p.vy = 0;
          p.grounded = true;
          break;
        }
      }
    }

    // 3. Main asphalt road surface
    if (!p.grounded && p.y + p.h >= pRoadY) {
      if (!wasGrounded && p.vy > 220) {
        p.squashX = 1.18;
        p.squashY = 0.84;
        hooks.playLanding();
      }
      p.y = pRoadY - p.h;
      p.vy = 0;
      p.grounded = true;
    }
  }

  // Boost Strip Turbo Pads!
  if (p.grounded && p.y + p.h >= pRoadY - 12) {
    for (const bp of sr.boostPads) {
      if (bp.cooldown > 0) continue;
      if (p.x + p.w - 10 > bp.x && p.x + 10 < bp.x + bp.w) {
        bp.cooldown = 0.75;
        p.boostTimer = Math.max(p.boostTimer, SR_COURSE.boostPadDuration);
        p.boostFlash = 0.35;
        p.vx = Math.max(p.vx, SR_COURSE.kartMaxSpeed + SR_COURSE.kartBoostBonus);
        p.squashX = 1.16;
        p.squashY = 0.88;
        sr.boostsHit += 1;
        hooks.playBoost();
        hooks.addScore(100);
        sr.texts.push({
          x: p.x + p.w * 0.5,
          y: p.y - 24,
          vy: -58,
          text: 'TURBO!',
          color: '#2e8da8',
          life: 0,
          maxLife: 0.78,
        });
      }
    }
  }

  // Collectible Stars = Turbo Fuel!
  const starPad = input.assistOn ? 24 : 12;
  for (const s of sr.stars) {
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
      sr.starsCollected += 1;
      hooks.playStar((sr.starsCollected - 1) % 3);
      hooks.addScore(150);
      p.boostTimer = Math.max(p.boostTimer, SR_COURSE.starBoostDuration);
      p.boostFlash = 0.25;
      p.vx = Math.max(p.vx, SR_COURSE.kartMaxSpeed + 125);
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10;
        sr.particles.push({
          x: s.x,
          y: s.y,
          vx: Math.cos(ang) * 140,
          vy: Math.sin(ang) * 140 - 40,
          size: 7,
          color: i % 2 === 0 ? THEME.starGold : '#fff6cc',
          life: 0,
          maxLife: 0.5,
          rot: 0,
          vRot: 4,
          shape: 'spark',
        });
      }
      sr.texts.push({
        x: s.x,
        y: s.y - 22,
        vy: -54,
        text: 'BOOST! +150',
        color: '#b87a00',
        life: 0,
        maxLife: 0.76,
      });
      hooks.onStarCollected?.(s.x, s.y, s.id);
    }
  }

  // Hidden Golden Sketch Pencil ('world2_level2') perched on upper shortcut plank p2_a!
  const gp = sr.goldenPencil;
  if (
    !gp.collected &&
    rectsOverlap(p.x, p.y, p.w, p.h, gp.x - 40, gp.y - 40, 80, 80)
  ) {
    gp.collected = true;
    gp.alreadyFound = true;
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18;
      sr.particles.push({
        x: gp.x,
        y: gp.y,
        vx: Math.cos(ang) * (120 + Math.random() * 80),
        vy: Math.sin(ang) * (120 + Math.random() * 80) - 50,
        size: 8,
        color: i % 2 === 0 ? THEME.starGold : '#fff6cc',
        life: 0,
        maxLife: 0.65,
        rot: 0,
        vRot: 5,
        shape: 'spark',
      });
    }
    hooks.onGoldenPencilCollected?.(gp.x, gp.y);
  }

  // Street Hazards: Fair Non-Lethal Bump Physics (NEVER ends race or wipes hearts!)
  for (const hz of sr.hazards) {
    const hzTop = pRoadY - hz.h;
    const padX = hz.kind === 'traffic_cone' ? 6 : 8;
    const overlaps = rectsOverlap(
      p.x + 8,
      p.y + 6,
      p.w - 16,
      p.h - 6,
      hz.x + padX,
      hzTop + 4,
      hz.w - padX * 2,
      hz.h - 4,
    );
    if (!overlaps) continue;

    // Open wooden crates & boxes let you safely hop on top when falling cleanly from above!
    const landingOnTop =
      (hz.kind === 'open_crate' || hz.kind === 'box_single') &&
      p.vy >= 0 &&
      prevBottom <= hzTop + 18;
    if (landingOnTop) {
      p.y = hzTop - p.h;
      p.vy = -420; // cheerful little box bounce!
      p.grounded = false;
      p.squashX = 1.15;
      p.squashY = 0.86;
      hz.wobble = 0.55;
      hooks.playJump();
      continue;
    }

    if (p.invulnTimer <= 0 && !hz.bumped) {
      hz.bumped = true;
      hz.wobble = 1.0;
      p.hurtTimer = SR_COURSE.bumpSlowSec * traits.kartBumpSlowMult;
      p.invulnTimer = SR_COURSE.bumpInvulnSec;
      p.boostTimer = 0;
      p.vy = -260;
      p.grounded = false;
      p.squashX = 1.24;
      p.squashY = 0.78;
      sr.bumpsHit += 1;
      sr.shakeTimer = 0.2;
      sr.shakeAmp = 6;
      hooks.playBonk();
      spawnHazardScraps(sr, hz.x + hz.w * 0.5, hzTop + hz.h * 0.4, hz.kind);
      sr.poofs.push({
        x: hz.x + hz.w * 0.5,
        y: hzTop + hz.h * 0.35,
        age: 0,
        maxAge: 0.55,
        scale: 0.85,
        animState: {currentAction: 'other', currentFrame: 0, timer: 0},
      });
      sr.texts.push({
        x: p.x + p.w * 0.5,
        y: p.y - 26,
        vy: -56,
        text: 'BONK!',
        color: '#c94139',
        life: 0,
        maxLife: 0.7,
      });
    }
  }

  // Player exhaust & turbo speed lines
  p.exhaustTimer -= dt;
  if (p.exhaustTimer <= 0) {
    p.exhaustTimer = boostActive ? 0.08 : 0.22;
    spawnExhaustPuff(sr, p.x - 4, p.y + p.h - 16, boostActive);
  }
  if (boostActive && Math.random() < 0.75) {
    spawnSpeedLines(sr, p);
  }

  p.squashX = approach(p.squashX, 1, 12, dt);
  p.squashY = approach(p.squashY, 1, 12, dt);
  const pDesired =
    p.hurtTimer > 0.05
      ? 'hurt'
      : !p.grounded
        ? 'jump'
        : Math.abs(p.vx) > 25
          ? 'drive'
          : 'idle';
  if (p.animState.currentAction !== pDesired) {
    p.animState = {currentAction: pDesired, currentFrame: 0, timer: 0};
  }
  p.animState = playerKartRenderer.getNextState(p.animState, dt);

  // --- ONION JIM AI (fair rubber-banding, occasional cone hop & funny box bonk!) ---
  if (r.hurtTimer > 0) r.hurtTimer = Math.max(0, r.hurtTimer - dt);
  if (r.invulnTimer > 0) r.invulnTimer = Math.max(0, r.invulnTimer - dt);
  if (sr.rivalJumpCooldown > 0) sr.rivalJumpCooldown = Math.max(0, sr.rivalJumpCooldown - dt);
  if (sr.rivalBrakeTimer > 0) sr.rivalBrakeTimer = Math.max(0, sr.rivalBrakeTimer - dt);

  const distDiff = p.x - r.x; // positive = player ahead of Onion Jim
  let targetRivalVx = 316; // brisk fair pace
  if (distDiff > 240) {
    targetRivalVx = 368; // keeps race lively & close if player blasts ahead
  } else if (distDiff > 100) {
    targetRivalVx = 340;
  } else if (distDiff < -220) {
    targetRivalVx = 252; // eases nicely if player bumped boxes
  } else if (distDiff < -90) {
    targetRivalVx = 282;
  }
  if (input.assistOn) {
    targetRivalVx *= 0.89;
  }

  // Slight dramatic tap-brake near big upper shortcut zone (~3860) so clean racers can overtake!
  if (r.x > 3820 && r.x < 3940 && sr.rivalBrakeTimer <= 0) {
    sr.rivalBrakeTimer = 0.55;
  }
  if (sr.rivalBrakeTimer > 0) targetRivalVx *= 0.72;

  // Goofy mid-race cardboard bonk for Onion Jim!
  if (r.x >= sr.rivalNextBoxBonkX && r.hurtTimer <= 0) {
    sr.rivalNextBoxBonkX = 99999;
    r.hurtTimer = 0.65;
    r.vy = -250;
    r.grounded = false;
    r.vx = 90;
    spawnHazardScraps(sr, r.x + r.w * 0.8, r.y + r.h * 0.5, 'box_single');
    sr.poofs.push({
      x: r.x + r.w * 0.8,
      y: r.y + r.h * 0.4,
      age: 0,
      maxAge: 0.55,
      scale: 0.78,
      animState: {currentAction: 'other', currentFrame: 0, timer: 0},
    });
    sr.texts.push({
      x: r.x + r.w * 0.5,
      y: r.y - 26,
      vy: -52,
      text: 'WHOA!',
      color: '#5a5248',
      life: 0,
      maxLife: 0.72,
    });
  }

  // Occasional playful hops over cones/trash cans!
  if (r.grounded && sr.rivalJumpCooldown <= 0) {
    const nearHazard = sr.hazards.find(
      (hz) => hz.x > r.x + r.w - 6 && hz.x - (r.x + r.w) < 62 && hz.kind !== 'box_single',
    );
    if (nearHazard) {
      r.vy = -510;
      r.grounded = false;
      sr.rivalJumpCooldown = 1.65;
    }
  }

  r.vx = r.hurtTimer > 0.35 ? approach(r.vx, 70, 5, dt) : approach(r.vx, targetRivalVx, 3.6, dt);
  r.vy = Math.min(920, r.vy + (r.vy < 0 ? 1420 : 1960) * dt);
  r.x = clamp(r.x + r.vx * dt, 80, SR_COURSE.worldWidth - r.w - 40);
  r.y += r.vy * dt;
  if (r.y + r.h >= rRoadY) {
    r.y = rRoadY - r.h;
    r.vy = 0;
    r.grounded = true;
  }

  r.exhaustTimer -= dt;
  if (r.exhaustTimer <= 0) {
    r.exhaustTimer = 0.21;
    spawnExhaustPuff(sr, r.x - 4, r.y + r.h - 14, false);
  }
  const rDesired =
    r.hurtTimer > 0.05 ? 'hurt' : !r.grounded ? 'jump' : 'drive';
  if (r.animState.currentAction !== rDesired) {
    r.animState = {currentAction: rDesired, currentFrame: 0, timer: 0};
  }
  r.animState = onionKartRenderer.getNextState(r.animState, dt);

  // --- CHECKERED FINISH LINE DETECTION ---
  const playerFront = p.x + p.w * 0.78;
  const rivalFront = r.x + r.w * 0.78;

  if (sr.playerFinishTime === null && playerFront >= SR_COURSE.finishX) {
    sr.playerFinishTime = sr.raceElapsed;
    if (sr.winner === 'none') {
      sr.winner = 'player';
      sr.phase = 'finished';
      hooks.addScore(1000);
      hooks.onRaceFinish?.(sr.starsCollected, sr.stars.length);
      hooks.playWinFanfare();
      spawnFinishConfetti(sr, SR_COURSE.finishX, pRoadY - 120);
      spawnFinishConfetti(sr, p.x + p.w * 0.5, p.y - 30);
      sr.texts.push({
        x: SR_COURSE.finishX,
        y: pRoadY - 185,
        vy: -42,
        text: '1st Place!',
        color: '#b87a00',
        life: 0,
        maxLife: 1.6,
      });
    }
  }
  if (sr.rivalFinishTime === null && rivalFront >= SR_COURSE.finishX) {
    sr.rivalFinishTime = sr.raceElapsed;
    if (sr.winner === 'none') {
      sr.winner = 'rival';
      sr.phase = 'finished';
      hooks.onRaceFinish?.(sr.starsCollected, sr.stars.length);
      hooks.playRivalFinish();
      sr.texts.push({
        x: SR_COURSE.finishX,
        y: rRoadY - 175,
        vy: -38,
        text: 'Onion Jim wins!',
        color: '#5a5248',
        life: 0,
        maxLife: 1.5,
      });
    }
  }

  // Smooth forward-looking camera clamped cleanly inside course bounds
  const camLead = p.facing === 'right' ? 250 : -110;
  const targetCam = clamp(
    p.x - canvasWidth * 0.3 + camLead,
    0,
    Math.max(0, SR_COURSE.worldWidth - canvasWidth),
  );
  sr.cameraX = approach(sr.cameraX, targetCam, 6.2, dt);
}

// ============================================================================
// RENDERING: "WORLD 2 — LEVEL 2: ONION JIM'S STREET RACE"
// ============================================================================

function drawSeamlessStreetBackdrop(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null | undefined,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  ctx.save();
  ctx.fillStyle = '#faf3e3';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    // Seamless mirrored ping-pong horizontal parallax wrapping (zero seams or sidebars!)
    const scale = canvasHeight / bgImg.naturalHeight;
    const tileW = Math.round(bgImg.naturalWidth * scale);
    const periodW = tileW * 2;
    const parallaxX = (((cameraX * 0.48) % periodW) + periodW) % periodW;

    for (let idx = 0; idx <= 2; idx++) {
      const dx = Math.round(-parallaxX + idx * tileW);
      if (dx >= canvasWidth || dx + tileW <= 0) continue;
      const flipX = idx % 2 === 1;
      if (!flipX) {
        ctx.drawImage(bgImg, dx, 0, tileW + 1, canvasHeight);
      } else {
        ctx.save();
        ctx.translate(dx + tileW + 1, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(bgImg, 0, 0, tileW + 1, canvasHeight);
        ctx.restore();
      }
    }
  } else {
    // Styled hand-sketched fallback street backdrop
    ctx.strokeStyle = 'rgba(130, 172, 204, 0.22)';
    ctx.lineWidth = 1;
    for (let y = 78; y < canvasHeight; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#9b9fa2';
    ctx.fillRect(0, SR_COURSE.curbY, canvasWidth, canvasHeight - SR_COURSE.curbY);
  }
  ctx.restore();
}

function drawRoadSurfaceOverlay(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  ctx.save();
  // Clean asphalt road plane reinforcement with hand-sketched curb & dashed stripe
  ctx.fillStyle = 'rgba(124, 128, 130, 0.26)';
  ctx.fillRect(0, SR_COURSE.curbY + 12, canvasWidth, canvasHeight - SR_COURSE.curbY - 12);

  // Curb graphite rim
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, SR_COURSE.curbY + 12);
  ctx.lineTo(canvasWidth, SR_COURSE.curbY + 12);
  ctx.stroke();

  // Dashed hand-drawn yellow/cream center racing stripe separating player & rival lanes!
  const stripeY = SR_COURSE.roadY - 2;
  const spacing = 128;
  const startOff = -(cameraX % spacing);
  ctx.fillStyle = '#f8e296';
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.58)';
  ctx.lineWidth = 2;
  for (let sx = startOff - spacing; sx < canvasWidth + spacing; sx += spacing) {
    ctx.beginPath();
    ctx.roundRect(sx, stripeY - 4, 68, 9, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Subtle asphalt crack doodles scrolling on the road
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.25)';
  ctx.lineWidth = 1.8;
  const crackOff = -(cameraX % 380);
  for (let cx = crackOff; cx < canvasWidth + 380; cx += 380) {
    ctx.beginPath();
    ctx.moveTo(cx + 80, SR_COURSE.curbY + 46);
    ctx.lineTo(cx + 96, SR_COURSE.curbY + 62);
    ctx.lineTo(cx + 86, SR_COURSE.curbY + 78);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 260, SR_COURSE.roadY + 32);
    ctx.lineTo(cx + 278, SR_COURSE.roadY + 42);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStartTunnelMouth(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasHeight: number,
  time: number,
) {
  const sx = -cameraX;
  if (sx > 420) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stone mountain tunnel facade sitting on the far left of the starting lane!
  ctx.fillStyle = '#c4beae';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(sx - 20, 290);
  ctx.quadraticCurveTo(sx + 165, 255, sx + 225, 430);
  ctx.lineTo(sx + 235, canvasHeight);
  ctx.lineTo(sx - 20, canvasHeight);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arched dark stone tunnel opening aligned right to the asphalt racing lane!
  ctx.fillStyle = '#25201c';
  ctx.beginPath();
  ctx.moveTo(sx - 10, 442);
  ctx.lineTo(sx + 84, 442);
  ctx.arc(sx + 84, 578, 136, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(sx - 10, 714);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm lantern glow inside tunnel exit mouth
  const g = ctx.createRadialGradient(sx + 88, 592, 16, sx + 102, 600, 148);
  g.addColorStop(0, `rgba(255, 224, 128, ${0.65 + Math.sin(time * 5) * 0.08})`);
  g.addColorStop(1, 'rgba(255, 224, 128, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx + 92, 594, 142, 0, Math.PI * 2);
  ctx.fill();

  // Hand-drawn stone blocks framing the arch
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.45 + i * 0.3;
    const rx = sx + 84 + Math.cos(a) * 136;
    const ry = 578 + Math.sin(a) * 136;
    ctx.fillStyle = i % 2 === 0 ? '#a8a293' : '#b8b2a2';
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(a);
    ctx.fillRect(-12, -16, 26, 32);
    ctx.strokeRect(-12, -16, 26, 32);
    ctx.restore();
  }

  // Painted starting line checkers across road at SR_COURSE.startX + 70
  const lineX = SR_COURSE.startX + 74 - cameraX;
  const sq = 16;
  for (let row = 0; row < 10; row++) {
    const ry = SR_COURSE.curbY + 14 + row * sq;
    if (ry > canvasHeight) break;
    ctx.fillStyle = row % 2 === 0 ? '#fffaf0' : '#2d2822';
    ctx.fillRect(lineX, ry, sq, sq);
    ctx.fillStyle = row % 2 === 1 ? '#fffaf0' : '#2d2822';
    ctx.fillRect(lineX + sq, ry, sq, sq);
  }
  ctx.restore();
}

function drawCheckeredFinishBanner(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
  isFinished: boolean,
) {
  const fx = SR_COURSE.finishX - cameraX;
  if (fx < -160 || fx > canvasWidth + 180) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Painted checkered strip across the asphalt road
  const sq = 18;
  for (let row = 0; row < 10; row++) {
    const ry = SR_COURSE.curbY + 14 + row * sq;
    if (ry > canvasHeight) break;
    ctx.fillStyle = row % 2 === 0 ? '#fffaf0' : '#2d2822';
    ctx.fillRect(fx - sq, ry, sq, sq);
    ctx.fillStyle = row % 2 === 1 ? '#fffaf0' : '#2d2822';
    ctx.fillRect(fx, ry, sq, sq);
  }

  // Two tall sketched wooden street posts flanking the banner
  const postTopY = 305;
  ctx.fillStyle = '#a87d4f';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.fillRect(fx - 12, postTopY, 16, SR_COURSE.curbY + 16 - postTopY);
  ctx.strokeRect(fx - 12, postTopY, 16, SR_COURSE.curbY + 16 - postTopY);

  // Cute fluttering golden pennants at top of post!
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.moveTo(fx + 4, postTopY + 4);
  ctx.lineTo(fx + 42, postTopY + 16 + Math.sin(time * 7) * 5);
  ctx.lineTo(fx + 4, postTopY + 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Big hand-drawn checkered finish banner!
  const bW = 196;
  const bH = 62;
  const bx = fx - bW * 0.5;
  const by = postTopY + 26 + (isFinished ? Math.sin(time * 9) * 3 : Math.sin(time * 3) * 2);
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bW, bH, 8);
  ctx.fill();
  ctx.stroke();

  // Top & bottom checkered trim stripes
  const cols = 10;
  const cw = bW / cols;
  for (let c = 0; c < cols; c++) {
    ctx.fillStyle = c % 2 === 0 ? '#2d2822' : '#fffaf0';
    ctx.fillRect(bx + c * cw, by + 2, cw, 11);
    ctx.fillStyle = c % 2 === 1 ? '#2d2822' : '#fffaf0';
    ctx.fillRect(bx + c * cw, by + bH - 13, cw, 11);
  }
  ctx.fillStyle = '#c94139';
  ctx.font = `700 22px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FINISH!', fx, by + bH * 0.5 + 1);

  ctx.restore();
}

function drawCheeringFans(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  time: number,
  excited: boolean,
) {
  const spots = [580, 1340, 2240, 3190, 4190, 5140, 5360, 5440];
  const colors = ['#789e64', '#e85d56', '#f7c948', '#6ca0c9', '#a68bbd', '#e08b4c'];
  ctx.save();
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < spots.length; i++) {
    const sx = spots[i] - cameraX;
    if (sx < -40 || sx > canvasWidth + 40) continue;
    const bounce = Math.abs(Math.sin(time * (excited ? 10 : 5) + i * 1.3)) * (excited ? 14 : 6);
    const y = SR_COURSE.curbY + 6 - bounce;
    const col = colors[i % colors.length];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(sx, y - 18, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tiny waving stick arms!
    const armY = y - 22 - Math.sin(time * (excited ? 14 : 7) + i) * 7;
    ctx.beginPath();
    ctx.moveTo(sx - 11, y - 18);
    ctx.lineTo(sx - 18, armY);
    ctx.moveTo(sx + 11, y - 18);
    ctx.lineTo(sx + 18, armY);
    ctx.stroke();
    // Happy dots for eyes
    ctx.fillStyle = THEME.ink;
    ctx.beginPath();
    ctx.arc(sx - 4, y - 20, 1.8, 0, Math.PI * 2);
    ctx.arc(sx + 4, y - 20, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoostPad(
  ctx: CanvasRenderingContext2D,
  bp: RaceBoostPad,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = bp.x - cameraX;
  if (sx + bp.w < -40 || sx > canvasWidth + 40) return;
  const py = SR_COURSE.roadY + SR_COURSE.playerLaneOffsetY - 12;

  ctx.save();
  ctx.fillStyle = '#fff5c8';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(sx, py, bp.w, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Animated bright amber/teal glowing chalk chevrons!
  const chevrons = 4;
  for (let i = 0; i < chevrons; i++) {
    const cx = sx + 22 + i * ((bp.w - 40) / (chevrons - 1));
    const lit = Math.floor(bp.glowPhase + i * 0.9) % chevrons === i;
    ctx.strokeStyle = i % 2 === 0 ? (lit ? '#ff9d1c' : '#f7c948') : (lit ? '#2fa8c9' : '#6cc1d8');
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 8, py + 3);
    ctx.lineTo(cx + 4, py + 8);
    ctx.lineTo(cx - 8, py + 13);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpringPad(
  ctx: CanvasRenderingContext2D,
  sp: RaceSpringPad,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = sp.x - cameraX;
  if (sx + sp.w < -40 || sx > canvasWidth + 40) return;

  ctx.save();
  ctx.translate(sx + sp.w * 0.5, sp.y + sp.h * 0.5 + sp.squish);
  const scaleX = 1 + sp.squish * 0.015;
  const scaleY = Math.max(0.65, 1 - sp.squish * 0.02);
  ctx.scale(scaleX, scaleY);

  const hw = sp.w * 0.5;
  const hh = sp.h * 0.5;
  if (sp.kind === 'tire') {
    // Bouncy sketched rubber tire stack!
    ctx.fillStyle = '#4c5258';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, sp.w, sp.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7c948';
    ctx.fillRect(-hw + 14, -4, sp.w - 28, 7);
    ctx.strokeRect(-hw + 14, -4, sp.w - 28, 7);
  } else {
    // Bouncy striped awning pad
    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, sp.w, sp.h, [10, 10, 4, 4]);
    ctx.fill();
    ctx.stroke();
    const sw = sp.w / 5;
    for (let i = 0; i < 5; i += 2) {
      ctx.fillStyle = sp.color;
      ctx.fillRect(-hw + i * sw + 2, -hh + 2, sw - 2, sp.h - 4);
    }
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, sp.w, sp.h, [10, 10, 4, 4]);
    ctx.stroke();
  }

  // Upward boing arrow cue
  const ay = -hh - 22 + Math.sin(time * 6) * 5;
  ctx.strokeStyle = sp.kind === 'tire' ? '#f7c948' : sp.color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, ay + 12);
  ctx.lineTo(0, ay);
  ctx.moveTo(-7, ay + 6);
  ctx.lineTo(0, ay);
  ctx.lineTo(7, ay + 6);
  ctx.stroke();
  ctx.restore();
}

function drawRacePlatform(
  ctx: CanvasRenderingContext2D,
  plat: RacePlatform,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = plat.x - cameraX;
  if (sx + plat.w < -40 || sx > canvasWidth + 40) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (plat.style === 'crate_stack') {
    ctx.fillStyle = '#c89a64';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(sx, plat.y, plat.w, plat.h);
    ctx.strokeRect(sx, plat.y, plat.w, plat.h);
    // Diagonal crate brace
    ctx.strokeStyle = 'rgba(45,40,34,0.45)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx + 8, plat.y + 8);
    ctx.lineTo(sx + plat.w - 8, plat.y + plat.h - 8);
    ctx.moveTo(sx + plat.w - 8, plat.y + 8);
    ctx.lineTo(sx + 8, plat.y + plat.h - 8);
    ctx.stroke();
  } else if (plat.style === 'awning') {
    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(sx, plat.y, plat.w, plat.h, [8, 8, 3, 3]);
    ctx.fill();
    ctx.stroke();
    const n = Math.max(4, Math.floor(plat.w / 42));
    const sw = plat.w / n;
    for (let i = 0; i < n; i += 2) {
      ctx.fillStyle = plat.color ?? '#e0675e';
      ctx.fillRect(sx + i * sw + 2, plat.y + 2, sw - 2, plat.h - 4);
    }
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(sx, plat.y, plat.w, plat.h, [8, 8, 3, 3]);
    ctx.stroke();
  } else {
    // Wooden plank shortcut bridge
    ctx.fillStyle = '#b98957';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(sx, plat.y, plat.w, plat.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(45,40,34,0.35)';
    ctx.lineWidth = 2;
    for (let j = sx + 48; j < sx + plat.w - 20; j += 56) {
      ctx.beginPath();
      ctx.moveTo(j, plat.y + 3);
      ctx.lineTo(j, plat.y + plat.h - 3);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRaceHazard(
  ctx: CanvasRenderingContext2D,
  hz: RaceHazard,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = hz.x - cameraX;
  if (sx + hz.w < -60 || sx > canvasWidth + 60) return;
  const roadY = SR_COURSE.roadY + SR_COURSE.playerLaneOffsetY;
  const wobRot = hz.wobble > 0 ? Math.sin(time * 42) * hz.wobble * 0.22 : 0;

  ctx.save();
  ctx.translate(sx + hz.w * 0.5, roadY);
  if (wobRot !== 0) ctx.rotate(wobRot);
  if (hz.bumped) ctx.globalAlpha = 0.55;
  ctx.translate(-hz.w * 0.5, -hz.h);

  // Soft ground shadow
  ctx.fillStyle = THEME.shadowInk;
  ctx.beginPath();
  ctx.ellipse(hz.w * 0.5, hz.h + 2, hz.w * 0.52, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (hz.kind === 'box_single') {
    ctx.fillStyle = '#d3a56f';
    ctx.fillRect(0, 0, hz.w, hz.h);
    ctx.strokeRect(0, 0, hz.w, hz.h);
    ctx.fillStyle = '#ead0a8';
    ctx.fillRect(hz.w * 0.36, 0, hz.w * 0.28, 13);
    ctx.strokeRect(hz.w * 0.36, 0, hz.w * 0.28, 13);
    ctx.beginPath();
    ctx.moveTo(8, 28);
    ctx.lineTo(hz.w - 8, 28);
    ctx.stroke();
  } else if (hz.kind === 'open_crate') {
    ctx.fillStyle = '#c4935e';
    ctx.fillRect(0, 6, hz.w, hz.h - 6);
    ctx.strokeRect(0, 6, hz.w, hz.h - 6);
    ctx.fillStyle = '#996f43';
    ctx.fillRect(4, 0, hz.w - 8, 10);
    ctx.strokeRect(4, 0, hz.w - 8, 10);
    ctx.beginPath();
    ctx.moveTo(6, 22);
    ctx.lineTo(hz.w - 6, 22);
    ctx.moveTo(6, 36);
    ctx.lineTo(hz.w - 6, 36);
    ctx.stroke();
  } else if (hz.kind === 'traffic_cone') {
    ctx.fillStyle = '#ef7f3c';
    ctx.beginPath();
    ctx.moveTo(hz.w * 0.5, 2);
    ctx.lineTo(hz.w - 5, hz.h - 8);
    ctx.lineTo(5, hz.h - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff9ea';
    ctx.fillRect(hz.w * 0.26, hz.h * 0.42, hz.w * 0.48, 8);
    ctx.strokeRect(hz.w * 0.26, hz.h * 0.42, hz.w * 0.48, 8);
    ctx.fillStyle = '#ef7f3c';
    ctx.fillRect(0, hz.h - 9, hz.w, 9);
    ctx.strokeRect(0, hz.h - 9, hz.w, 9);
  } else if (hz.kind === 'trash_can') {
    // Tipped metal trash can with rolling lid!
    ctx.fillStyle = '#a4abb1';
    ctx.beginPath();
    ctx.roundRect(4, 6, hz.w - 14, hz.h - 8, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(45,40,34,0.45)';
    ctx.beginPath();
    ctx.moveTo(14, 14);
    ctx.lineTo(hz.w - 18, 14);
    ctx.moveTo(14, 28);
    ctx.lineTo(hz.w - 18, 28);
    ctx.stroke();
    ctx.strokeStyle = THEME.ink;
    ctx.fillStyle = '#8d959c';
    ctx.beginPath();
    ctx.ellipse(hz.w - 8 + hz.lidRoll, hz.h * 0.55, 8, hz.h * 0.42, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Crumpled newspaper / trash pile
    ctx.fillStyle = '#ede7dc';
    ctx.beginPath();
    ctx.arc(hz.w * 0.3, hz.h - 14, 15, 0, Math.PI * 2);
    ctx.arc(hz.w * 0.65, hz.h - 12, 13, 0, Math.PI * 2);
    ctx.arc(hz.w * 0.48, hz.h - 24, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(45,40,34,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(hz.w * 0.38, hz.h - 24);
    ctx.lineTo(hz.w * 0.56, hz.h - 21);
    ctx.moveTo(hz.w * 0.22, hz.h - 12);
    ctx.lineTo(hz.w * 0.36, hz.h - 16);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawStreetRace(
  ctx: CanvasRenderingContext2D,
  sr: StreetRaceState,
  assets: Record<string, HTMLImageElement | null>,
  buddyRenderer: SpriteRenderer,
  playerKartRenderer: SpriteRenderer,
  onionKartRenderer: SpriteRenderer,
  starRenderer: SpriteRenderer,
  poofRenderer: SpriteRenderer,
  canvasWidth: number,
  canvasHeight: number,
) {
  const shakeX = sr.shakeTimer > 0 ? (Math.random() * 2 - 1) * sr.shakeAmp : 0;
  const shakeY = sr.shakeTimer > 0 ? (Math.random() * 2 - 1) * sr.shakeAmp : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // 1. Seamless horizontally scrolling bg_street_race backdrop!
  drawSeamlessStreetBackdrop(ctx, assets['bg_street_race'], sr.cameraX, canvasWidth, canvasHeight);
  drawRoadSurfaceOverlay(ctx, sr.cameraX, canvasWidth, canvasHeight);
  drawCheeringFans(ctx, sr.cameraX, canvasWidth, sr.time, sr.phase === 'finished');

  // 2. Arched stone city tunnel mouth + cheering buddy hero (Carrot when Potato, Potato when Carrot!)
  drawStartTunnelMouth(ctx, sr.cameraX, canvasHeight, sr.time);
  const buddyX = SR_COURSE.startX + 42 - sr.cameraX;
  if (buddyX > -120 && buddyX < canvasWidth + 120) {
    const cheerHop = Math.abs(Math.sin(sr.time * 6.5)) * 12;
    const isCarrotBuddy = sr.hero === 'potato';
    const bH = isCarrotBuddy ? 82 : 76;
    const bW = Math.round(bH * (isCarrotBuddy ? 202 / 402 : 278 / 384)) + 8;
    ctx.save();
    ctx.fillStyle = THEME.shadowInk;
    ctx.beginPath();
    ctx.ellipse(buddyX + bW * 0.5, SR_COURSE.sidewalkY + 4, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    buddyRenderer.draw(
      ctx,
      sr.buddyAnimState,
      buddyX,
      SR_COURSE.sidewalkY - bH - cheerHop,
      bW,
      bH,
      assets,
      false,
    );
    // Tiny cute speech bubble "GO!" cheering on the sidewalk!
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(buddyX - 10, SR_COURSE.sidewalkY - bH - 36 - cheerHop * 0.5, 62, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3f7539';
    ctx.font = `700 12px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      sr.winner === 'player' ? 'YAY!!' : 'GO!!',
      buddyX + 21,
      SR_COURSE.sidewalkY - bH - 23 - cheerHop * 0.5,
    );
    ctx.restore();
  }

  // 3. Boost strips, spring pads, shortcut crate stacks/awnings, hazards, stars
  for (const bp of sr.boostPads) {
    drawBoostPad(ctx, bp, sr.cameraX, canvasWidth);
  }
  for (const plat of sr.platforms) {
    drawRacePlatform(ctx, plat, sr.cameraX, canvasWidth);
  }
  for (const sp of sr.springs) {
    drawSpringPad(ctx, sp, sr.cameraX, canvasWidth, sr.time);
  }
  for (const hz of sr.hazards) {
    drawRaceHazard(ctx, hz, sr.cameraX, canvasWidth, sr.time);
  }
  for (const s of sr.stars) {
    if (s.collected) continue;
    const sx = s.x - sr.cameraX;
    if (sx < -60 || sx > canvasWidth + 60) continue;
    const bobY = Math.sin(sr.time * 3.4 + s.bobOffset) * 7;
    ctx.save();
    const g = ctx.createRadialGradient(sx, s.y + bobY, 4, sx, s.y + bobY, 42);
    g.addColorStop(0, 'rgba(255, 224, 115, 0.58)');
    g.addColorStop(1, 'rgba(255, 224, 115, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, s.y + bobY, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    starRenderer.draw(ctx, s.animState, sx - 28, s.y + bobY - 28, 56, 56, assets, false);
  }

  // Hidden Golden Sketch Pencil ('world2_level2')
  const gp = sr.goldenPencil;
  if (!gp.collected) {
    const gpx = gp.x - sr.cameraX;
    if (gpx > -70 && gpx < canvasWidth + 70) {
      drawGoldenPencil(ctx, gpx, gp.y, sr.time, 1.0, {dimmed: gp.alreadyFound});
    }
  }

  // 4. Onion Jim rival kart (background lane)
  const drawKart = (
    k: RaceKart,
    who: 'potato' | 'carrot' | 'onion',
    renderer: SpriteRenderer,
    label?: string,
  ) => {
    const sx = k.x - sr.cameraX;
    const {drawW, drawH} = getKartDrawSize(who, k.animState.currentAction);
    const footX = sx + k.w * 0.5;
    const footY = k.y + k.h;
    const blink =
      who !== 'onion' && k.invulnTimer > 0 && Math.floor(k.invulnTimer * 12) % 2 === 1;

    ctx.save();
    ctx.fillStyle = THEME.shadowInk;
    ctx.beginPath();
    ctx.ellipse(footX, footY + 4, Math.max(0, k.w * 0.56), 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    if (blink) ctx.globalAlpha = 0.45;
    ctx.translate(footX, footY);
    if (k.boostTimer > 0) {
      // Warm turbo aura behind boosted kart!
      const aura = ctx.createRadialGradient(-20, -drawH * 0.4, 8, -20, -drawH * 0.4, 72);
      aura.addColorStop(0, 'rgba(255, 214, 92, 0.55)');
      aura.addColorStop(1, 'rgba(255, 214, 92, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(-20, -drawH * 0.4, 72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.scale(k.squashX, k.squashY);
    renderer.draw(
      ctx,
      k.animState,
      -drawW * 0.5,
      -drawH + 6,
      drawW,
      drawH,
      assets,
      k.facing === 'left',
    );
    ctx.restore();

    if (label && sr.phase !== 'finished') {
      ctx.save();
      ctx.fillStyle = 'rgba(255,250,240,0.88)';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(footX - 38, k.y - 44, 76, 20, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a5248';
      ctx.font = `700 11px ${THEME.fontDisplay}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, footX, k.y - 34);
      ctx.restore();
    }
  };

  drawKart(sr.rival, 'onion', onionKartRenderer, 'Onion Jim');
  drawKart(sr.player, sr.hero, playerKartRenderer);

  // 5. Checkered Finish Line Banner
  drawCheckeredFinishBanner(
    ctx,
    sr.cameraX,
    canvasWidth,
    canvasHeight,
    sr.time,
    sr.phase === 'finished',
  );

  // 6. VFX: Poofs, exhaust puffs, speed lines, scraps, confetti, floating callouts
  for (const pf of sr.poofs) {
    const a = clamp(1 - pf.age / pf.maxAge, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    const rw = 112 * pf.scale;
    const rh = Math.round(rw / (397 / 279));
    poofRenderer.draw(ctx, pf.animState, pf.x - sr.cameraX - rw * 0.5, pf.y - rh * 0.5, rw, rh, assets, false);
    ctx.restore();
  }
  for (const pt of sr.particles) {
    const a = clamp(1 - pt.life / pt.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(pt.x - sr.cameraX, pt.y);
    ctx.rotate(pt.rot);
    if (pt.shape === 'puff') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, pt.size), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'speed') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-pt.size * 0.5, 0);
      ctx.lineTo(pt.size * 0.5, 0);
      ctx.stroke();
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
      ctx.lineWidth = 1.4;
      ctx.fillRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
      ctx.strokeRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
    }
    ctx.restore();
  }

  ctx.save();
  ctx.font = `700 24px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#fff9ea';
  for (const tx of sr.texts) {
    ctx.globalAlpha = clamp(1 - tx.life / tx.maxLife, 0, 1);
    ctx.strokeText(tx.text, tx.x - sr.cameraX, tx.y);
    ctx.fillStyle = tx.color;
    ctx.fillText(tx.text, tx.x - sr.cameraX, tx.y);
  }
  ctx.restore();

  // 7. Crisp hand-drawn sketchbook "3 -> 2 -> 1 -> GO!" Countdown Banner!
  if (sr.phase === 'countdown' || sr.goBannerTimer > 0) {
    const label = sr.phase === 'countdown' ? String(sr.countdownStage) : 'GO!';
    const subProg =
      sr.phase === 'countdown'
        ? (sr.countdownTimer % SR_COURSE.countdownStepSec) / SR_COURSE.countdownStepSec
        : 1 - sr.goBannerTimer / SR_COURSE.goBannerSec;
    const popScale = 1.18 - Math.min(0.24, subProg * 0.24);
    const alpha = sr.phase === 'countdown' ? 1 : clamp(sr.goBannerTimer / 0.28, 0, 1);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(canvasWidth * 0.5, canvasHeight * 0.31);
    ctx.scale(popScale, popScale);
    ctx.fillStyle = sr.phase === 'countdown' ? '#fffaf0' : '#ffe899';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(label === 'GO!' ? -110 : -72, -62, label === 'GO!' ? 220 : 144, 124, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle =
      label === 'GO!' ? '#3f7539' : sr.countdownStage === 1 ? '#e08b4c' : '#c94139';
    ctx.font = `700 78px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 4);
    ctx.restore();
  }

  // 8. Dark sketched tunnel vignette opening during "Tunnel Transit"!
  if (sr.phase === 'tunnel_transit') {
    const prog = clamp(sr.transitTimer / SR_COURSE.transitDuration, 0, 1);
    const irisE = prog < 0.15 ? 0 : (prog - 0.15) / 0.85;
    const maxR = Math.hypot(canvasWidth, canvasHeight);
    const radius = Math.max(24, maxR * irisE * irisE);
    const cx = SR_COURSE.tunnelMouthX + 120 * irisE;
    const cy = SR_COURSE.sidewalkY + 20;

    ctx.save();
    ctx.fillStyle = `rgba(34, 28, 24, ${Math.max(0, 1 - irisE * 0.92)})`;
    ctx.beginPath();
    ctx.rect(-20, -20, canvasWidth + 40, canvasHeight + 40);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
    ctx.fill();
    if (prog < 0.65) {
      ctx.fillStyle = '#ffe899';
      ctx.font = `700 18px ${THEME.fontDisplay}`;
      ctx.textAlign = 'center';
      ctx.fillText('World 2 — Level 2', canvasWidth * 0.5, canvasHeight * 0.19);
      ctx.fillStyle = '#fff9ea';
      ctx.font = `700 28px ${THEME.fontDisplay}`;
      ctx.fillText("Onion Jim's Street Race!", canvasWidth * 0.5, canvasHeight * 0.25);
    }
    ctx.restore();
  }

  ctx.restore();
}
