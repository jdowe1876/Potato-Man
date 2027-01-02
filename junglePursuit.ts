import {dropBanana, stepBananas} from './jungleBananas';
import type {JungleInputState, JungleLevel1State, JungleRectPlatform} from './jungleLevel1';
import {hangingMonkeys, monkeyPose, monkeyScale, spritePoint, stepMonkeyAttack} from './jungleMonkeys';

type Phase = 'warning' | 'drop' | 'land' | 'run' | 'prepare' | 'lunge' | 'recover' | 'return' | 'climb';
export interface Pursuit {
  index: number;
  phase: Phase;
  age: number;
  lost: number;
  lungeDelay: number;
  lungeTarget: number;
  x: number;
  feet: number;
  vy: number;
  facing: number;
  home: number;
  floor: number;
  min: number;
  max: number;
}

export interface Defeat {
  cause: 'stomp' | 'banana';
  index: number;
  x: number;
  y: number;
  facing: number;
  time: number;
}

export const jungleGravity = 980;
export const dropWarning = 0.65;
export const lungeWarning = 0.45;
const checkpointRadius = 96;
const shopBoundary = 3640;

// The same one-way platform crossing rule applies to a falling hero and a bandit.
export function landsOn(p: JungleRectPlatform, x: number, width: number, before: number, after: number) {
  return x + width > p.x + 4 && x < p.x + p.w - 4 && before <= p.y + 14 && after >= p.y;
}

function protectedArea(s: JungleLevel1State, x: number) {
  return x >= shopBoundary || s.checkpoints.some(cp => Math.abs(cp.x - x) <= checkpointRadius);
}

// The third monkey must clear mushroom m3 before descending to the path below it.
const landingOffsets = [0, 0, -120, 0];

function planDrop(s: JungleLevel1State, index: number, target: number): Pursuit | null {
  const home = hangingMonkeys[index].x + landingOffsets[index];
  const floor = s.platforms.find(p => p.kind === 'ground' && home >= p.x + 40 && home <= p.x + p.w - 40);
  if (!floor) return null;
  let min = floor.x + 40;
  let max = Math.min(floor.x + floor.w - 40, shopBoundary - 48);
  for (const cp of s.checkpoints) {
    if (cp.x < home) min = Math.max(min, cp.x + checkpointRadius + 48);
    else max = Math.min(max, cp.x - checkpointRadius - 48);
  }
  if (home < min || home > max) return null;
  return {index, home, min, max, floor: floor.y, phase: 'warning', age: 0,
    x: home, feet: floor.y, vy: 0, facing: target < home ? -1 : 1, lost: 0, lungeDelay: 0.65, lungeTarget: home};
}

function change(p: Pursuit, phase: Phase) {
  p.phase = phase;
  p.age = 0;
}

function approach(from: number, to: number, travel: number) {
  return from + Math.sign(to - from) * Math.min(Math.abs(to - from), travel);
}

function advancePursuit(s: JungleLevel1State, p: Pursuit, target: number, dt: number) {
  p.age += dt;
  const pose = monkeyPose(p.index, s.elapsedSec, target);
  const distance = Math.abs(target - p.x);
  const visible = !protectedArea(s, target) && distance < 370 && target >= p.min - 40 &&
    target <= p.max + 40 && Math.abs(s.playerY + 44 - p.floor) < 210;
  p.lost = visible ? 0 : p.lost + dt;
  const face = target === p.x ? p.facing : target < p.x ? -1 : 1;

  switch (p.phase) {
    case 'warning':
      if (p.age < dropWarning) break;
      if (protectedArea(s, target) || distance > 420) return null;
      p.x = pose.x + pose.dx;
      p.feet = pose.dy + 104;
      p.facing = face;
      change(p, 'drop');
      break;
    case 'drop': {
      const before = p.feet;
      p.x = approach(p.x, p.home, 450 * dt);
      p.vy += jungleGravity * dt;
      p.feet += p.vy * dt;
      const surface = s.platforms.find(t => landsOn(t, p.x - 12, 24, before, p.feet));
      if (surface) {
        p.feet = surface.y;
        p.vy = 0;
        // Never start a chase on an unexpected elevated platform.
        change(p, surface.y === p.floor ? 'land' : 'climb');
      }
      break;
    }
    case 'land':
      if (p.age >= 0.38) change(p, 'run');
      break;
    case 'run':
      if (p.lost >= 0.9) {
        change(p, 'return');
        break;
      }
      if (!visible) break;
      p.facing = face;
      p.lungeDelay -= dt;
      if (p.lungeDelay <= 0 && distance >= 54 && distance <= 155) {
        p.lungeTarget = target; // Commit during the warning so the player can dodge.
        change(p, 'prepare');
      } else {
        p.x = approach(p.x, target, 118 * dt);
      }
      break;
    case 'prepare':
      if (p.age >= lungeWarning) {
        if (!visible) change(p, 'return');
        else {
          p.vy = -185;
          change(p, 'lunge');
        }
      }
      break;
    case 'lunge':
      p.x = approach(p.x, p.lungeTarget, 360 * dt);
      p.vy += jungleGravity * dt;
      p.feet += p.vy * dt;
      if (p.feet >= p.floor) {
        p.feet = p.floor;
        p.vy = 0;
        change(p, 'recover');
      }
      break;
    case 'recover':
      if (p.age >= 0.75) {
        p.lungeDelay = 1.4;
        change(p, 'run');
      }
      break;
    case 'return':
      p.facing = p.home < p.x ? -1 : 1;
      p.x = approach(p.x, p.home, 160 * dt);
      if (p.x === p.home) change(p, 'climb');
      break;
    case 'climb':
      p.x = approach(p.x, pose.x + pose.dx, 190 * dt);
      p.feet = approach(p.feet, pose.dy + 114, 180 * dt);
      if (p.feet === pose.dy + 114 && p.x === pose.x + pose.dx) return null;
      break;
  }
  if (p.phase !== 'climb' && p.phase !== 'drop') p.x = Math.max(p.min, Math.min(p.max, p.x));
  return p;
}

// Source landmarks measured in the 1254px drawings. Match the lowest planted
// toe across strides; the same coordinates drive rendering and combat.
const frames = {
  run_1: {cx: 680, foot: 1173, headX: 855, headY: 390},
  run_2: {cx: 680, foot: 1135, headX: 855, headY: 390},
  drop: {cx: 630, foot: 1074, headX: 740, headY: 380},
  hanging: {cx: 719.5, foot: 1208, headX: 760, headY: 505},
};

export function groundPose(p: Pursuit) {
  const frame = p.phase === 'run' || p.phase === 'return'
    ? (Math.floor(p.age * 10) % 2 ? 'run_2' : 'run_1')
    : p.phase === 'climb' ? 'hanging' : 'drop';
  const {cx, foot, headX, headY} = frames[frame];
  return {frame, cx, foot,
    head: {x: p.x + (headX - cx) * monkeyScale * p.facing, y: p.feet + (headY - foot) * monkeyScale},
    body: {x: p.x, y: p.feet - 53}};
}

export function banditBody(s: JungleLevel1State, index: number) {
  const p = s.pursuit;
  if (p && p.index === index && p.phase !== 'warning') return groundPose(p);
  const pose = monkeyPose(index, s.elapsedSec, s.playerX + 17, s.monkeyAttack);
  return {head: spritePoint(pose, 760, 505), body: spritePoint(pose, 640, 735)};
}

function defeatBandit(s: JungleLevel1State, index: number, cause: Defeat['cause']) {
  const {head, body} = banditBody(s, index);
  const facing = s.pursuit?.index === index ? s.pursuit.facing : s.playerX + 17 < body.x ? -1 : 1;
  s.defeats = [...s.defeats, {index, cause, x: head.x, y: head.y, time: s.elapsedSec, facing}];
  if (s.pursuit?.index === index) s.pursuit = null;
  if (s.monkeyAttack.kind === 'waiting' || s.monkeyAttack.index === index) {
    s.monkeyAttack = {kind: 'waiting', remaining: 2.5};
  }
}

function strikeBandit(s: JungleLevel1State, x: number, y: number) {
  for (let index = 0; index < hangingMonkeys.length; index++) {
    if (s.defeats.some(d => d.index === index)) continue;
    const {head, body} = banditBody(s, index);
    if (Math.hypot(x - head.x, y - head.y) <= 30 || Math.hypot(x - body.x, y - body.y) <= 27) {
      defeatBandit(s, index, 'banana');
      return true;
    }
  }
  return false;
}

// Only mutate the new step's state. Defeated IDs stay in the run after the sprite falls away.
export function stepBandits(prev: JungleLevel1State, s: JungleLevel1State, dt: number, width: number, input: JungleInputState) {
  const player = {x: s.playerX, y: s.playerY, w: 34, h: 44};
  const target = player.x + 17;
  const safe = protectedArea(s, target);
  let hit = false;
  if (s.pursuit) {
    s.pursuit = advancePursuit(s, {...s.pursuit}, target, dt);
    if (!s.pursuit) s.monkeyAttack = {kind: 'waiting', remaining: 1.5};
  } else if (safe && s.monkeyAttack.kind !== 'flight') {
    const cooldown = s.monkeyAttack.kind === 'waiting' ? s.monkeyAttack.remaining - dt : 0;
    s.monkeyAttack = {kind: 'waiting', remaining: Math.max(0.6, cooldown)};
  } else {
    const result = stepMonkeyAttack(s.monkeyAttack, s.elapsedSec, dt, player,
      s.platforms, s.cameraX, width, s.defeats);
    s.monkeyAttack = result.attack;
    // An existing throw may still land while the hero is protected.
    hit = result.hit;
    if (result.landing) dropBanana(s, result.landing);
    // Alternate throw and drop opportunities. Directly below a monkey, a
    // warned drop is possible even inside the minimum throwing distance.
    const ready = prev.monkeyAttack.kind === 'waiting' && prev.monkeyAttack.remaining <= dt;
    let candidate = -1;
    if (ready && result.attack.kind === 'warning' && s.dropNext) {
      candidate = result.attack.index;
    } else if (ready && result.attack.kind === 'waiting' && s.onGround) {
      candidate = hangingMonkeys.findIndex(({x}, index) =>
        Math.abs(x - target) < 90 && !s.defeats.some(d => d.index === index));
    }
    if (candidate >= 0) {
      s.pursuit = planDrop(s, candidate, target);
      if (s.pursuit) {
        s.monkeyAttack = {kind: 'waiting', remaining: 0};
        s.dropNext = false;
      }
    } else if (prev.monkeyAttack.kind === 'warning' && result.attack.kind !== 'warning') {
      s.dropNext = true;
    }
  }
  stepBananas(s, dt, Boolean(input.throwPressed), Boolean(input.throwUp || input.up),
    (x, y) => strikeBandit(s, x, y));
  if (safe) return false;

  for (let index = 0; index < hangingMonkeys.length; index++) {
    if (s.defeats.some(d => d.index === index)) continue;
    const {head, body} = banditBody(s, index);
    if (Math.abs(target - head.x) > 65) continue;
    const oldHead = banditBody(prev, index).head;
    const top = head.y - 21;
    const bottom = player.y + player.h;
    // Test the swept feet before side damage, including a moving head and low frame rates.
    // Terrain can zero vy on the same step as a head crossing (notably mushroom m4).
    const descending = s.playerY > prev.playerY && (s.vy > 0 || (s.onGround && !prev.onGround));
    if (!s.playerVine.activeVineId && descending && prev.playerY + 44 <= oldHead.y - 14 &&
        bottom >= top - 2 && player.y < head.y && Math.abs(target - head.x) < 36) {
      defeatBandit(s, index, 'stomp');
      s.playerY = Math.min(s.playerY, top - player.h);
      return false;
    }
    const overlaps = (x: number, y: number, w: number, h: number) =>
      Math.abs(target - x) < 17 + w / 2 && bottom > y - h / 2 && player.y < y + h / 2;
    if (overlaps(head.x, head.y, 38, 40) || overlaps(body.x, body.y, 30, 40)) hit = true;
  }
  return hit;
}
