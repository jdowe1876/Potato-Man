import type {JungleRectPlatform} from './jungleLevel1';

// Independent of the player's climbable vines.
export const hangingMonkeys = [
  {x: 1050, length: 175, phase: 0},
  {x: 2220, length: 208, phase: 1.7},
  {x: 2480, length: 152, phase: 3.4},
  {x: 3370, length: 192, phase: 5.1},
] as const;

// All poses share a 1254px canvas. Anchor hanging poses by the raised fist.
export const monkeyScale = 128 / 1254;
export const gripOffset = (967 - 472) * monkeyScale / 2;
export const gripY = 75;
const releaseHold = 0.18;

export function monkeyPose(index: number, elapsed: number, playerCenterX: number, attack?: MonkeyAttack) {
  const {x, length, phase} = hangingMonkeys[index];
  const angle = 0.24 * Math.sin(elapsed * Math.sqrt(980 / length) + phase);
  const dx = length * Math.sin(angle);
  const dy = length * Math.cos(angle);
  const tilt = -angle * 0.65;
  const winding = attack?.kind === 'warning' && attack.index === index;
  const releasing = attack?.kind === 'flight' && attack.index === index && attack.age < releaseHold;
  const frame = winding ? 'windup' : releasing ? 'release' : 'hanging';
  const facing = releasing ? attack.facing : playerCenterX < x + dx ? -1 : 1;
  const gripX = frame === 'release' ? 964 : 967;
  const pivotX = x + dx + facing * gripOffset * Math.cos(tilt);
  const pivotY = dy + facing * gripOffset * Math.sin(tilt);
  // Draw back around the fixed fist,
  // then ease forward to the normal swing angle at the instant of release.
  const progress = winding ? 1 - attack.remaining / warningTime : 0;
  const pull = Math.min(progress / 0.8, (1 - progress) / 0.2);
  const rotation = tilt + facing * 0.14 * Math.sin(pull * Math.PI / 2);
  return {x, dx, dy, tilt, facing, frame, gripX, pivotX, pivotY, rotation} as const;
}

// Use the same mirrored transform as the canvas for contact and the throwing palm.
export function spritePoint(pose: ReturnType<typeof monkeyPose>, px: number, py: number) {
  const u = (px - pose.gripX) * monkeyScale * pose.facing;
  const v = (py - gripY) * monkeyScale;
  const c = Math.cos(pose.rotation), s = Math.sin(pose.rotation);
  return {x: pose.pivotX + u * c - v * s, y: pose.pivotY + u * s + v * c};
}

function throwingHand(pose: ReturnType<typeof monkeyPose>) {
  return spritePoint(pose, 1050, 660);
}

const warningTime = 0.8;
const gravity = 900;
const radius = 10;

// One shared attack slot prevents overlapping warnings and throws.
export type MonkeyAttack =
  | {kind: 'waiting'; remaining: number}
  | {kind: 'warning'; index: number; remaining: number}
  | {kind: 'flight'; index: number; facing: number; x: number; y: number; vx: number; vy: number; age: number};

type Rect = Pick<JungleRectPlatform, 'x' | 'y' | 'w' | 'h'>;

function touches(x: number, y: number, rect: Rect, reach = radius) {
  const dx = Math.max(rect.x - x, 0, x - rect.x - rect.w);
  const dy = Math.max(rect.y - y, 0, y - rect.y - rect.h);
  return dx * dx + dy * dy <= reach * reach;
}

export function stepMonkeyAttack(
  attack: MonkeyAttack, elapsed: number, dt: number, player: Rect,
  platforms: readonly JungleRectPlatform[], cameraX: number, width: number, defeated: readonly {index: number}[] = [],
): {attack: MonkeyAttack; hit: boolean} {
  const targetX = player.x + player.w / 2;
  const targetY = player.y + player.h / 2;
  if (attack.kind === 'waiting') {
    if (attack.remaining > dt) {
      return {attack: {kind: 'waiting', remaining: attack.remaining - dt}, hit: false};
    }
    let nearest = -1;
    let range = 360;
    for (let i = 0; i < hangingMonkeys.length; i++) {
      if (defeated.some(d => d.index === i)) continue;
      const {x, dx} = monkeyPose(i, elapsed, targetX);
      const distance = Math.abs(targetX - x - dx);
      if (distance < 90 || distance > range || x + dx < cameraX + 32 || x + dx > cameraX + width - 32) continue;
      nearest = i;
      range = distance;
    }
    return {attack: nearest < 0 ? {kind: 'waiting', remaining: 0}
      : {kind: 'warning', index: nearest, remaining: warningTime}, hit: false};
  }

  if (attack.kind === 'warning') {
    if (attack.remaining > dt + 1e-9) {
      return {attack: {...attack, remaining: attack.remaining - dt}, hit: false};
    }
    const {index} = attack;
    const pose = monkeyPose(index, elapsed, targetX, {...attack, remaining: 0});
    const {dx, x: anchor, facing} = pose;
    const {x, y} = throwingHand(pose);
    const distance = Math.abs(targetX - anchor - dx);
    if (distance < 90 || distance > 360 || anchor + dx < cameraX || anchor + dx > cameraX + width) {
      return {attack: {kind: 'waiting', remaining: 0.5}, hit: false};
    }
    // Solve for the player's current position once. Never steer after release.
    const time = Math.max(0.8, Math.abs(targetX - x) / 280);
    const vx = (targetX - x) / time;
    const vy = (targetY - y) / time - gravity * time / 2;
    return {attack: {kind: 'flight', index, facing, x, y, vx, vy, age: 0}, hit: false};
  }

  const cooldown: MonkeyAttack = {kind: 'waiting', remaining: 2.5};
  let {x, y, vy} = attack;
  // Short steps prevent fast throws passing through thin platforms at low FPS.
  const steps = Math.max(1, Math.ceil(dt * 120));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    x += attack.vx * h;
    y += (vy + gravity * h / 2) * h;
    vy += gravity * h;
    if (attack.age + (i + 1) * h >= 3 || platforms.some(p => touches(x, y, p))) {
      return {attack: cooldown, hit: false};
    }
    if (touches(x, y, player)) return {attack: cooldown, hit: true};
  }
  return {attack: {...attack, x, y, vy, age: attack.age + dt}, hit: false};
}

function drawBanana(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffdb35';
  ctx.strokeStyle = '#472d18';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.bezierCurveTo(-11, 14, 10, 15, 14, -5);
  ctx.lineTo(11, -7);
  ctx.quadraticCurveTo(2, 5, -11, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-12, -7);
  ctx.lineTo(-14, -11);
  ctx.stroke();
  ctx.restore();
}

export function drawMonkeyAttack(ctx: CanvasRenderingContext2D, attack: MonkeyAttack, elapsed: number, playerCenterX: number) {
  if (attack.kind === 'flight') {
    drawBanana(ctx, attack.x, attack.y, Math.sign(attack.vx) * attack.age * 9);
  } else if (attack.kind === 'warning') {
    const pose = monkeyPose(attack.index, elapsed, playerCenterX, attack);
    // The wind-up PNG already contains the banana.
    drawMonkeyWarning(ctx, pose.x + pose.dx, pose.dy - 31, attack.remaining);
  }
}

export function drawMonkeyWarning(ctx: CanvasRenderingContext2D, x: number, y: number, remaining: number) {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 1 + 0.09 * Math.sin(remaining * Math.PI * 6);
  ctx.scale(pulse, pulse);
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#fff4bd';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#502b21';
  ctx.stroke();
  ctx.fillStyle = '#b52319';
  ctx.font = 'bold 29px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 10);
  ctx.restore();
}
