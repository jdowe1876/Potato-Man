import type {JungleLevel1State} from './jungleLevel1';

export const bananaUrl = './assets/spider_monkey_banana.png';
export const bananaCapacity = 3;
const gravity = 900;
const pickupLifetime = 15;
const shotLifetime = 2;
type Point = {x: number; y: number};
type Shot = Point & {vx: number; vy: number; age: number};

export interface Bananas {
  count: number;
  pickups: (Point & {expires: number})[];
  shots: Shot[];
  flash: (Point & {time: number; facing: number}) | null;
}

export function emptyBananas(): Bananas {
  return {count: 0, pickups: [], shots: [], flash: null};
}

// Only enemy landings create pickups. Player shots are never recycled.
export function dropBanana(s: JungleLevel1State, landing: Point) {
  s.bananas.pickups = [...s.bananas.pickups, {...landing, expires: s.elapsedSec + pickupLifetime}];
}

export function stepBananas(
  s: JungleLevel1State, dt: number, throwing: boolean, upward: boolean,
  strike: (x: number, y: number) => boolean,
) {
  const bag = s.bananas;
  const cx = s.playerX + 17;
  const feet = s.playerY + 44;
  if (bag.pickups.length) {
    bag.pickups = bag.pickups.filter(item => {
      if (item.expires <= s.elapsedSec) return false;
      if (bag.count < bananaCapacity && Math.abs(cx - item.x) <= 29 &&
          feet >= item.y - 18 && s.playerY < item.y) {
        bag.count++;
        return false;
      }
      return true;
    });
  }

  if (bag.flash && s.elapsedSec - bag.flash.time >= 0.14) bag.flash = null;
  if (throwing && bag.count > 0) {
    const x = cx + s.facing * 23;
    const y = feet - 45;
    const shot = {x, y, vx: s.facing * (upward ? 290 : 500), vy: upward ? -685 : -150, age: 0};
    bag.shots = [...bag.shots, shot];
    bag.flash = {x, y, facing: s.facing, time: s.elapsedSec};
    bag.count--;
  }
  if (!bag.shots.length) return;
  const survivors: Shot[] = [];
  const steps = Math.max(1, Math.ceil(dt * 120));
  const h = dt / steps;
  for (const shot of bag.shots) {
    let {x, y, vy} = shot;
    if (shot.age + dt >= shotLifetime) continue;
    let removed = false;
    for (let i = 0; i < steps; i++) {
      const bottom = y + 10;
      x += shot.vx * h;
      y += (vy + gravity * h / 2) * h;
      vy += gravity * h;
      // Like the hero, a high throw can travel up through a one-way canopy.
      const landed = vy > 0 && s.platforms.some(p =>
        x >= p.x && x <= p.x + p.w && bottom <= p.y && y + 10 >= p.y);
      if (landed || y > 640 || strike(x, y)) {
        removed = true;
        break;
      }
    }
    if (!removed) survivors.push({...shot, x, y, vy, age: shot.age + dt});
  }
  bag.shots = survivors;
}

let bananaArt: HTMLImageElement | undefined;
export function drawBanana(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  if (typeof Image === 'undefined') return;
  if (!bananaArt) {
    bananaArt = new Image();
    bananaArt.src = bananaUrl;
  }
  if (!bananaArt.complete || !bananaArt.naturalWidth) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const height = 34 * bananaArt.naturalHeight / bananaArt.naturalWidth;
  ctx.drawImage(bananaArt, -17, -height / 2, 34, height);
  ctx.restore();
}

export function drawPlayerBananas(ctx: CanvasRenderingContext2D, s: JungleLevel1State) {
  const {pickups, shots, flash} = s.bananas;
  for (const item of pickups) {
    drawBanana(ctx, item.x, item.y - 10, 0);
  }
  for (const shot of shots) drawBanana(ctx, shot.x, shot.y, Math.sign(shot.vx) * shot.age * 10);
  if (!flash) return;
  ctx.save();
  ctx.translate(flash.x, flash.y);
  ctx.scale(flash.facing, 1);
  ctx.globalAlpha *= Math.max(0, 1 - (s.elapsedSec - flash.time) / 0.14);
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffe66f';
  for (const angle of [-1, 0, 1]) {
    ctx.beginPath();
    ctx.moveTo(7 * Math.cos(angle), 7 * Math.sin(angle));
    ctx.lineTo(16 * Math.cos(angle), 16 * Math.sin(angle));
    ctx.stroke();
  }
  ctx.restore();
}
