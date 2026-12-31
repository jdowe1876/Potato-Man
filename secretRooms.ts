// tslint:disable
/* eslint-disable */
import {SECRET_FLAGS_STORAGE_KEY, THEME} from './constants';

// ============================================================================
// SHARED PERSISTENT DISCOVERY STORE (localStorage: potato_sketch_secret_flags)
// ============================================================================

export interface SecretFlagsStore {
  firefly: boolean;
  apple: boolean;
  flourSack: boolean;
  crown: boolean;
}

export type SecretFlagKind = keyof SecretFlagsStore;

export const DEFAULT_SECRET_FLAGS: SecretFlagsStore = {
  firefly: false,
  apple: false,
  flourSack: false,
  crown: false,
};

export const SECRET_FLAG_META: Record<
  SecretFlagKind,
  {name: string; shortName: string; color: string; trim: string; levelIdx: number}
> = {
  firefly: {
    name: 'Firefly Flag',
    shortName: 'Firefly',
    color: '#f7c948',
    trim: '#d6971a',
    levelIdx: 1,
  },
  apple: {
    name: 'Apple Flag',
    shortName: 'Apple',
    color: '#df453b',
    trim: '#a82820',
    levelIdx: 2,
  },
  flourSack: {
    name: 'Flour-Sack Flag',
    shortName: 'Flour-Sack',
    color: '#f5e4c3',
    trim: '#d17865',
    levelIdx: 3,
  },
  crown: {
    name: 'Crown Flag',
    shortName: 'Crown',
    color: '#f7b2c9',
    trim: '#d99b18',
    levelIdx: 4,
  },
};

export function loadSecretFlags(): SecretFlagsStore {
  try {
    const raw = window.localStorage.getItem(SECRET_FLAGS_STORAGE_KEY);
    if (!raw) return {...DEFAULT_SECRET_FLAGS};
    const parsed = JSON.parse(raw) as Partial<Record<SecretFlagKind, unknown>>;
    return {
      firefly: Boolean(parsed?.firefly),
      apple: Boolean(parsed?.apple),
      flourSack: Boolean(parsed?.flourSack),
      crown: Boolean(parsed?.crown),
    };
  } catch {
    return {...DEFAULT_SECRET_FLAGS};
  }
}

export function saveSecretFlags(flags: SecretFlagsStore): void {
  try {
    window.localStorage.setItem(
      SECRET_FLAGS_STORAGE_KEY,
      JSON.stringify({
        firefly: Boolean(flags.firefly),
        apple: Boolean(flags.apple),
        flourSack: Boolean(flags.flourSack),
        crown: Boolean(flags.crown),
      }),
    );
  } catch {
    // Ignore storage quota/private browsing failures
  }
}

export function markSecretFlagFound(kind: SecretFlagKind): SecretFlagsStore {
  const current = loadSecretFlags();
  if (!current[kind]) {
    const updated: SecretFlagsStore = {...current, [kind]: true};
    saveSecretFlags(updated);
    return updated;
  }
  return current;
}

// Small deterministic pencil-boil jitter matching Samuel's notebook style
function sboil(time: number, seed: number, amp = 1.2): number {
  return Math.sin(Math.floor(time * 6) * 2.13 + seed * 4.71) * amp;
}

// ============================================================================
// UNIVERSAL ENTRANCE CLUE: SMALL FLUTTERING SCRAP OF FLAG CLOTH
// ============================================================================

export function drawFlutteringFlagScrap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  fillColor: string,
  highlightColor: string,
  dir: 'left' | 'right' | 'down',
  time: number,
  found: boolean,
  sparkleColor = THEME.starGold,
) {
  const wave = Math.sin(time * 5.2 + x * 0.02) * (found ? 2.5 : 5.6);
  const alpha = found ? 0.78 : 1.0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (dir === 'down') {
    // Hanging fluttering scrap waving from a beam/lip
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(8, 0);
    ctx.quadraticCurveTo(10 + wave * 0.55, 18, 6 + wave, 34);
    ctx.lineTo(-2 + wave * 0.8, 28);
    ctx.lineTo(-9 + wave * 0.9, 36);
    ctx.quadraticCurveTo(-8 + wave * 0.4, 18, -6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.quadraticCurveTo(2 + wave * 0.45, 17, 0 + wave * 0.75, 25);
    ctx.stroke();

    // Pencil motion ticks
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(14 + wave * 0.65, 19);
    ctx.quadraticCurveTo(19 + wave * 0.8, 26, 13 + wave * 0.95, 33);
    ctx.stroke();
  } else {
    const sx = dir === 'left' ? -1 : 1;
    ctx.scale(sx, 1);

    // Tiny knot/pin anchoring the scrap
    ctx.fillStyle = '#7b5835';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Waving notched cloth scrap
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(2, -4);
    ctx.quadraticCurveTo(18, -9 + wave * 0.5, 36, -3 + wave);
    ctx.lineTo(29, 5 + wave * 0.8);
    ctx.lineTo(38, 13 + wave);
    ctx.quadraticCurveTo(18, 11 + wave * 0.45, 2, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(8, 1);
    ctx.quadraticCurveTo(18, -1 + wave * 0.45, 26, 2 + wave * 0.7);
    ctx.stroke();

    // Subtle pencil motion ticks fluttering off tip
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(42, -2 + wave * 0.9);
    ctx.quadraticCurveTo(47, 5 + wave, 41, 12 + wave * 1.1);
    ctx.stroke();
  }

  // Tiny gentle sparkle pulse when undiscovered
  if (!found) {
    const spX = dir === 'down' ? -13 + wave * 0.3 : (dir === 'left' ? -44 : 44);
    const spY = dir === 'down' ? 16 : -10 + Math.sin(time * 3.5) * 3;
    const spR = 4.5 + Math.sin(time * 5.2) * 1.8;
    ctx.strokeStyle = sparkleColor;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.45 + (Math.sin(time * 3.9) + 1) * 0.25;
    ctx.beginPath();
    ctx.moveTo(spX - spR, spY);
    ctx.lineTo(spX + spR, spY);
    ctx.moveTo(spX, spY - spR);
    ctx.lineTo(spX, spY + spR);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// EMBLEM HELPERS (reusable on folded flags, planted finish flags, etc.)
// ============================================================================

export function drawSketchFireflyEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  time = 0,
) {
  const wing = Math.sin(time * 18) * 0.18;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft golden aura
  const g = ctx.createRadialGradient(0, 2, 2, 0, 2, 22);
  g.addColorStop(0, 'rgba(255, 228, 118, 0.85)');
  g.addColorStop(1, 'rgba(255, 228, 118, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 2, 22, 0, Math.PI * 2);
  ctx.fill();

  // Translucent sketched wings
  ctx.fillStyle = 'rgba(255, 250, 232, 0.88)';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.6;
  ctx.save();
  ctx.rotate(-0.45 + wing);
  ctx.beginPath();
  ctx.ellipse(-8, -5, 9, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.rotate(0.45 - wing);
  ctx.beginPath();
  ctx.ellipse(8, -5, 9, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Glowing golden abdomen
  ctx.fillStyle = '#ffe15c';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 4, 7.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Little head
  ctx.fillStyle = '#4c3e32';
  ctx.beginPath();
  ctx.arc(0, -5, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff9ea';
  ctx.beginPath();
  ctx.arc(-1.8, -5.5, 1.3, 0, Math.PI * 2);
  ctx.arc(1.8, -5.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawSketchFlourSackEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tied top tuft
  ctx.fillStyle = '#efe0c0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -11);
  ctx.lineTo(-11, -18);
  ctx.lineTo(0, -15);
  ctx.lineTo(11, -18);
  ctx.lineTo(6, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump flour sack body
  ctx.fillStyle = '#fff6e4';
  ctx.beginPath();
  ctx.roundRect(-13, -10, 26, 25, [9, 9, 7, 7]);
  ctx.fill();
  ctx.stroke();

  // Tiny twine tie
  ctx.strokeStyle = '#9c6e42';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-7, -10);
  ctx.lineTo(7, -10);
  ctx.stroke();

  // Cozy bakery coral stripe + tiny stitch marks
  ctx.fillStyle = '#e08977';
  ctx.fillRect(-11, 0, 22, 6);
  ctx.strokeStyle = '#8b4e42';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([2.5, 2.5]);
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(10, -4);
  ctx.moveTo(-10, 10);
  ctx.lineTo(10, 10);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

export function drawSketchCrownEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Royal crooked golden crown
  ctx.fillStyle = '#f7c948';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-15, 10);
  ctx.lineTo(-17, -7);
  ctx.lineTo(-7, 1);
  ctx.lineTo(1, -13);
  ctx.lineTo(9, 1);
  ctx.lineTo(17, -6);
  ctx.lineTo(14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Little crown jewel dots
  ctx.fillStyle = '#df453b';
  ctx.beginPath();
  ctx.arc(1, 5, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#73b3e8';
  ctx.beginPath();
  ctx.arc(-8, 5.5, 2.2, 0, Math.PI * 2);
  ctx.arc(9.5, 5.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Little round gold tips
  ctx.fillStyle = '#ffe588';
  for (const [tx, ty] of [
    [-17, -8],
    [1, -14],
    [17, -7],
  ]) {
    ctx.beginPath();
    ctx.arc(tx, ty, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawFoldedCustomFlag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  borderColor: string,
  backColor: string,
  glowRgba: string,
  time: number,
  drawEmblem: () => void,
) {
  const bob = Math.sin(time * 3.4) * 5.5;
  const tilt = -0.06 + Math.sin(time * 2.5) * 0.04;

  ctx.save();
  ctx.translate(x, y + bob);

  const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
  grad.addColorStop(0, glowRgba);
  grad.addColorStop(1, 'rgba(255, 232, 140, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f0b829';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + time * 0.45;
    const r0 = 36 + Math.sin(time * 4 + i) * 3;
    const r1 = r0 + 10;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  ctx.rotate(tilt);

  // Short pocket wooden pole
  ctx.strokeStyle = '#7b5835';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-26, 30);
  ctx.lineTo(-26, -34);
  ctx.stroke();
  ctx.fillStyle = '#c99352';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-26, -36, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Back folded flap
  ctx.fillStyle = backColor;
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-22, -20);
  ctx.lineTo(28, -26);
  ctx.lineTo(36, 12);
  ctx.lineTo(-22, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front cream cloth panel
  ctx.fillStyle = '#fff9ea';
  ctx.beginPath();
  ctx.roundRect(-24, -22, 54, 42, 6);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-19, -17, 44, 32, 4);
  ctx.stroke();

  // Fold crease
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(18, -22);
  ctx.lineTo(30, -10);
  ctx.stroke();

  drawEmblem();
  ctx.restore();
}

function drawPlantedCustomFlag(
  ctx: CanvasRenderingContext2D,
  poleX: number,
  groundY: number,
  unfurlProgress: number,
  time: number,
  borderColor: string,
  bannerFill: string,
  drawEmblem: (ex: number, ey: number, unfurl: number) => void,
) {
  const poleH = 205;
  const topY = groundY - poleH;
  const unfurl = Math.max(0.18, Math.min(1, unfurlProgress));
  const bannerW = 148 * unfurl;
  const bannerH = 92;
  const wave1 = Math.sin(time * 5.2) * 7 * unfurl;
  const wave2 = Math.cos(time * 4.4) * 5 * unfurl;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = '#6f4c2c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(poleX, groundY + 4);
  ctx.lineTo(poleX, topY);
  ctx.stroke();
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(poleX - 4.5, groundY + 4);
  ctx.lineTo(poleX - 4.5, topY);
  ctx.moveTo(poleX + 4.5, groundY + 4);
  ctx.lineTo(poleX + 4.5, topY);
  ctx.stroke();

  ctx.fillStyle = '#e5b755';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(poleX, topY - 4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = bannerFill;
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(poleX + 4, topY + 12);
  ctx.quadraticCurveTo(
    poleX + 4 + bannerW * 0.5,
    topY + 4 + wave1,
    poleX + 4 + bannerW,
    topY + 16 + wave2,
  );
  ctx.lineTo(poleX + 4 + bannerW - 8 * unfurl, topY + 12 + bannerH + wave2);
  ctx.quadraticCurveTo(
    poleX + 4 + bannerW * 0.45,
    topY + 6 + bannerH + wave1 * 0.85,
    poleX + 4,
    topY + 12 + bannerH,
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (unfurl > 0.35) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(poleX + 12, topY + 21);
    ctx.quadraticCurveTo(
      poleX + bannerW * 0.5,
      topY + 14 + wave1 * 0.85,
      poleX + bannerW - 6,
      topY + 24 + wave2 * 0.85,
    );
    ctx.lineTo(poleX + bannerW - 12, topY + bannerH + wave2 * 0.85);
    ctx.quadraticCurveTo(
      poleX + bannerW * 0.46,
      topY + bannerH - 2 + wave1 * 0.75,
      poleX + 12,
      topY + 3 + bannerH,
    );
    ctx.closePath();
    ctx.stroke();
  }

  if (unfurl > 0.45) {
    const alpha = Math.min(1, (unfurl - 0.45) / 0.35);
    ctx.save();
    ctx.globalAlpha = alpha;
    drawEmblem(
      poleX + 6 + bannerW * 0.49,
      topY + 14 + bannerH * 0.5 + wave1 * 0.55,
      unfurl,
    );
    ctx.restore();
  }

  ctx.restore();
}

export function drawFireflyFlagPlanted(
  ctx: CanvasRenderingContext2D,
  poleX: number,
  groundY: number,
  unfurlProgress: number,
  time: number,
) {
  drawPlantedCustomFlag(
    ctx,
    poleX,
    groundY,
    unfurlProgress,
    time,
    '#d99b18',
    '#283854',
    (ex, ey) => {
      drawSketchFireflyEmblem(ctx, ex, ey, 1.35, time);
    },
  );
}

export function drawFlourSackFlagPlanted(
  ctx: CanvasRenderingContext2D,
  poleX: number,
  groundY: number,
  unfurlProgress: number,
  time: number,
) {
  drawPlantedCustomFlag(
    ctx,
    poleX,
    groundY,
    unfurlProgress,
    time,
    '#d17865',
    '#fff6e4',
    (ex, ey) => {
      drawSketchFlourSackEmblem(ctx, ex, ey, 1.45);
    },
  );
}

// ============================================================================
// LEVEL 1 SECRET ROOM: FIREFLY HOLLOW (BENEATH THE WOODEN BRIDGE)
// ============================================================================

export const L1_HOLLOW_ENTRANCE = {
  archX: 6580,
  archTopY: 608,
  archBottomY: 684,
  archW: 92,
  // Safe return positions on the creek banks (far from Enemy 5 at x=7090!)
  leftBankExitX: 6250,
  farBankExitX: 6890,
};

export interface SecretPlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const L1_FIREFLY_ROOM = {
  x: 118,
  y: 118,
  w: 1140,
  h: 520,
  innerLeft: 158,
  innerRight: 1218,
  ceilingY: 162,
  waterY: 584,
  floorY: 602,
  spawnX: 215,
  spawnY: 472,
  flagX: 1052,
  flagY: 294,
  exitX: 1168,
  exitY: 356,
  stones: [
    {id: 'ff_start', x: 158, y: 556, w: 164, h: 48},
    {id: 'ff_s1', x: 376, y: 492, w: 124, h: 30},
    {id: 'ff_s2', x: 560, y: 422, w: 124, h: 30},
    {id: 'ff_s3', x: 746, y: 356, w: 124, h: 30},
    {id: 'ff_final', x: 936, y: 356, w: 282, h: 36},
    // Helpful extra mossy boulder so slipping anywhere hops smoothly back up!
    {id: 'ff_helper', x: 690, y: 508, w: 104, h: 28},
  ] as SecretPlatformDef[],
  fireflies: [
    {id: 0, x: 438, y: 432},
    {id: 1, x: 622, y: 362},
    {id: 2, x: 808, y: 296},
  ],
};

/** Shadowed nook arch & fluttering golden-cream cloth scrap beneath Level 1's wooden bridge! */
export function drawL1BridgeHollowEntrance(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  groundY: number,
  canvasWidth: number,
  found: boolean,
  time: number,
) {
  const ax = L1_HOLLOW_ENTRANCE.archX - cameraX;
  if (ax < -360 || ax > canvasWidth + 360) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Cozy shadowed hollow arch tucked right beneath the wooden bridge deck
  const hw = L1_HOLLOW_ENTRANCE.archW * 0.5;
  ctx.fillStyle = found ? '#2e3e57' : '#202b40';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ax - hw, L1_HOLLOW_ENTRANCE.archBottomY);
  ctx.lineTo(ax - hw, 636);
  ctx.quadraticCurveTo(ax - hw, 608, ax, 608);
  ctx.quadraticCurveTo(ax + hw, 608, ax + hw, 636);
  ctx.lineTo(ax + hw, L1_HOLLOW_ENTRANCE.archBottomY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm tiny firefly dots winking softly inside the shadowed arch
  for (let i = 0; i < (found ? 3 : 2); i++) {
    const fx = ax + Math.sin(time * 2.1 + i * 2.4) * 20;
    const fy = 640 + Math.cos(time * 2.7 + i * 1.9) * 14;
    const gr = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
    gr.addColorStop(0, 'rgba(255, 228, 120, 0.9)');
    gr.addColorStop(1, 'rgba(255, 228, 120, 0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(fx, fy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Universal clue: fluttering golden-cream scrap waving beneath the left bridge lip!
  drawFlutteringFlagScrap(
    ctx,
    6368 - cameraX,
    608,
    '#f7c948',
    '#fff8dc',
    'down',
    time,
    found,
    '#ffe888',
  );

  // Second fluttering golden-cream scrap right on the hollow arch beam!
  drawFlutteringFlagScrap(
    ctx,
    ax - hw + 10,
    610,
    '#f7c948',
    '#fff8dc',
    'down',
    time + 0.8,
    found,
    '#ffe888',
  );

  // Tiny subtle down arrow peeking just under the grass bank edge
  if (!found) {
    const arrowBob = Math.sin(time * 4.4) * 3;
    ctx.strokeStyle = 'rgba(255, 232, 136, 0.88)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ax, groundY + 12 + arrowBob);
    ctx.lineTo(ax, groundY + 28 + arrowBob);
    ctx.moveTo(ax - 7, groundY + 22 + arrowBob);
    ctx.lineTo(ax, groundY + 29 + arrowBob);
    ctx.lineTo(ax + 7, groundY + 22 + arrowBob);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawFireflyHollowRoom(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  litFireflies: boolean[],
  hasFireflyFlag: boolean,
  time: number,
) {
  const r = L1_FIREFLY_ROOM;
  ctx.save();

  // Dimmed outer dusk backdrop
  ctx.fillStyle = 'rgba(18, 24, 38, 0.72)';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Thick charcoal-timber outer frame
  ctx.fillStyle = '#3b332c';
  ctx.strokeStyle = '#181410';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(r.x - 14, r.y - 12, r.w + 28, r.h + 26, 36);
  ctx.fill();
  ctx.stroke();

  // Clip inner hollow
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 46, 26);
  ctx.clip();

  // Hand-sketched dusk-blue / indigo gradient wash
  const bgGrad = ctx.createLinearGradient(0, r.ceilingY, 0, r.floorY);
  bgGrad.addColorStop(0, '#202d47');
  bgGrad.addColorStop(0.55, '#2b3d5c');
  bgGrad.addColorStop(1, '#25394f');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 56);

  // Subtle colored-pencil diagonal crosshatch shadow lines
  ctx.strokeStyle = 'rgba(20, 26, 38, 0.34)';
  ctx.lineWidth = 1.8;
  for (let x = r.innerLeft; x < r.innerRight + 80; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, r.ceilingY + 24);
    ctx.lineTo(x - 54, r.ceilingY + 120);
    ctx.stroke();
  }

  // Wooden bridge planks drawn overhead along the ceiling!
  ctx.fillStyle = '#755336';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.fillRect(r.innerLeft - 12, r.ceilingY - 12, r.innerRight - r.innerLeft + 24, 34);
  ctx.strokeRect(r.innerLeft - 12, r.ceilingY - 12, r.innerRight - r.innerLeft + 24, 34);
  for (let px = r.innerLeft + 24; px < r.innerRight; px += 64) {
    ctx.beginPath();
    ctx.moveTo(px, r.ceilingY - 10);
    ctx.lineTo(px + sboil(time, px, 0.4), r.ceilingY + 21);
    ctx.stroke();
  }

  // Twisting sketched tree roots & hanging grass tips dangling from under the bridge
  ctx.strokeStyle = '#6b4d32';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (const [rx, len] of [
    [265, 86],
    [492, 68],
    [712, 92],
    [910, 62],
  ]) {
    ctx.beginPath();
    ctx.moveTo(rx, r.ceilingY + 20);
    ctx.bezierCurveTo(rx - 18, r.ceilingY + len * 0.45, rx + 20, r.ceilingY + len * 0.72, rx + 4, r.ceilingY + len);
    ctx.stroke();
  }
  ctx.strokeStyle = '#678f56';
  ctx.lineWidth = 2.6;
  for (let gx = r.innerLeft + 28; gx < r.innerRight - 24; gx += 46) {
    const gl = 16 + ((gx * 7) % 18);
    ctx.beginPath();
    ctx.moveTo(gx, r.ceilingY + 20);
    ctx.quadraticCurveTo(gx + Math.sin(time * 1.8 + gx) * 3, r.ceilingY + 20 + gl * 0.6, gx + 2, r.ceilingY + 20 + gl);
    ctx.stroke();
  }

  // Dotted warm light path guiding from each lit firefly to the next goal!
  ctx.save();
  ctx.setLineDash([7, 9]);
  ctx.lineDashOffset = -time * 22;
  ctx.lineWidth = 2.6;
  for (let i = 0; i < r.fireflies.length; i++) {
    if (!litFireflies[i]) continue;
    const f = r.fireflies[i];
    const next = i < r.fireflies.length - 1 ? r.fireflies[i + 1] : {x: r.flagX, y: r.flagY};
    ctx.strokeStyle = 'rgba(255, 224, 118, 0.55)';
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.quadraticCurveTo((f.x + next.x) * 0.5, Math.min(f.y, next.y) - 26, next.x, next.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // Room label placard tucked neatly at top center
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(688 - 110, r.ceilingY - 6, 220, 34, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 18px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Firefly Hollow', 688, r.ceilingY + 12);

  // Left safe back-out arch (zero softlock!)
  ctx.fillStyle = '#89b4cf';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 6, 556 - 106, 42, 106, [0, 20, 0, 0]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6dc';
  ctx.font = `700 12px ${THEME.fontDisplay}`;
  ctx.fillText('← Bank', r.innerLeft + 26, 438);

  // Flat steady hand-sketched stepping stones
  for (const st of r.stones) {
    ctx.save();
    ctx.fillStyle = '#8f938a';
    ctx.strokeStyle = '#1f2326';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(st.x, st.y, st.w, st.h, [10, 10, 14, 14]);
    ctx.fill();
    ctx.stroke();

    // Soft mossy top cushion (clear landing readability!)
    ctx.fillStyle = '#7fa668';
    ctx.beginPath();
    ctx.roundRect(st.x + 5, st.y + 1, st.w - 10, 9, 5);
    ctx.fill();

    // Little stone sketch dots
    ctx.fillStyle = 'rgba(42, 46, 48, 0.25)';
    ctx.beginPath();
    ctx.arc(st.x + st.w * 0.28, st.y + st.h * 0.58, 3, 0, Math.PI * 2);
    ctx.arc(st.x + st.w * 0.72, st.y + st.h * 0.62, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Exit wooden ladder/arch on the final ledge (glows warmly after collecting Firefly Flag!)
  const ex = r.exitX;
  const ey = r.exitY;
  if (hasFireflyFlag) {
    const aura = ctx.createRadialGradient(ex, ey - 56, 8, ex, ey - 56, 68);
    aura.addColorStop(0, 'rgba(255, 224, 120, 0.72)');
    aura.addColorStop(1, 'rgba(255, 224, 120, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(ex, ey - 56, 68, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = hasFireflyFlag ? '#d9f0c9' : '#4a5a73';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(ex - 26, ey - 104, 52, 104, [24, 24, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // Cute wooden ladder rungs inside exit arch
  ctx.strokeStyle = '#755336';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ex - 11, ey - 4);
  ctx.lineTo(ex - 11, ey - 90);
  ctx.moveTo(ex + 11, ey - 4);
  ctx.lineTo(ex + 11, ey - 90);
  for (let ry = ey - 18; ry >= ey - 82; ry -= 18) {
    ctx.moveTo(ex - 11, ry);
    ctx.lineTo(ex + 11, ry);
  }
  ctx.stroke();
  ctx.fillStyle = hasFireflyFlag ? '#ffe888' : '#d8dfea';
  ctx.font = `700 13px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.fillText(hasFireflyFlag ? 'EXIT →' : 'Exit →', ex - 2, ey - 118);

  // Safe glowing mossy pond water floor (ZERO heart loss if you slip!)
  ctx.fillStyle = 'rgba(72, 152, 166, 0.65)';
  ctx.beginPath();
  ctx.moveTo(r.innerLeft - 12, r.waterY);
  for (let x = r.innerLeft; x <= r.innerRight + 12; x += 36) {
    ctx.lineTo(x, r.waterY + Math.sin(time * 2.8 + x * 0.03) * 3.2);
  }
  ctx.lineTo(r.innerRight + 12, r.floorY + 46);
  ctx.lineTo(r.innerLeft - 12, r.floorY + 46);
  ctx.closePath();
  ctx.fill();

  // Subtle glowing mossy pebbles under water
  ctx.fillStyle = 'rgba(165, 224, 158, 0.45)';
  for (let px = r.innerLeft + 52; px < r.innerRight - 40; px += 92) {
    ctx.beginPath();
    ctx.ellipse(px, r.floorY + 12, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Three animated glowing fireflies hovering above the stepping stones!
  for (let i = 0; i < r.fireflies.length; i++) {
    const f = r.fireflies[i];
    const lit = Boolean(litFireflies[i]);
    const fx = f.x + Math.sin(time * (lit ? 5.2 : 2.6) + i * 2.1) * (lit ? 14 : 6);
    const fy =
      f.y +
      Math.cos(time * (lit ? 6.1 : 3.2) + i * 1.7) * (lit ? 10 : 6) -
      (lit ? 18 : 0);

    drawSketchFireflyEmblem(ctx, fx, fy, lit ? 1.24 : 0.96, time + i);

    if (!lit) {
      // Cute faint numbered ring guiding 1 -> 2 -> 3
      ctx.fillStyle = 'rgba(255, 246, 204, 0.9)';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(f.x + 18, f.y - 22, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = THEME.ink;
      ctx.font = `700 12px ${THEME.fontDisplay}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), f.x + 18, f.y - 21);
    }
  }

  // Folded Firefly Flag resting on the final stone ledge!
  if (!hasFireflyFlag) {
    drawFoldedCustomFlag(
      ctx,
      r.flagX,
      r.flagY,
      '#d99b18',
      '#283854',
      'rgba(255, 224, 118, 0.78)',
      time,
      () => drawSketchFireflyEmblem(ctx, 3, 0, 0.92, time),
    );
  }

  ctx.restore(); // inner clip

  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 46, 26);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// LEVEL 3 SECRET ROOM: MIDNIGHT PANTRY (FLOUR CHUTE NEAR THE MILL)
// ============================================================================

export const L3_FLOUR_CHUTE = {
  x: 4530,
  w: 94,
  lipY: 558,
  groundY: 625,
  returnX: 4365,
};

export const L3_PANTRY_ROOM = {
  x: 118,
  y: 118,
  w: 1140,
  h: 520,
  innerLeft: 158,
  innerRight: 1218,
  ceilingY: 162,
  floorY: 602,
  spawnX: 215,
  spawnY: 468,
  flagX: 1120,
  flagY: 222,
  exitX: 1178,
  exitY: 282,
  startShelf: {id: 'mp_start', x: 158, y: 550, w: 172, h: 52},
  finalShelf: {id: 'mp_final', x: 1054, y: 282, w: 164, h: 28},
  dough: {
    id: 'mp_dough',
    x: 368,
    w: 152,
    h: 38,
    minY: 366,
    maxY: 544,
    speed: 78,
  },
  // 4 cheerful musical cookie tins ascending gently rightwards (C5, D5, E5, G5)
  cookieTins: [
    {id: 0, x: 560, y: 396, w: 84, h: 28, note: 'C', color: '#f0b8a8'},
    {id: 1, x: 688, y: 358, w: 84, h: 28, note: 'D', color: '#b7d6eb'},
    {id: 2, x: 816, y: 320, w: 84, h: 28, note: 'E', color: '#c4e0b2'},
    {id: 3, x: 944, y: 282, w: 84, h: 28, note: 'G', color: '#f5d98e'},
  ],
};

/** Cozy flour chute hopper beside Level 3's Flour Mill marked with a warm-cream waving flag scrap! */
export function drawL3FlourChuteEntrance(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  found: boolean,
  time: number,
) {
  const cx = L3_FLOUR_CHUTE.x - cameraX;
  if (cx < -160 || cx > canvasWidth + 160) return;

  const hw = L3_FLOUR_CHUTE.w * 0.5;
  const gy = L3_FLOUR_CHUTE.groundY;
  const ly = L3_FLOUR_CHUTE.lipY;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Cozy wooden chute hopper body
  ctx.fillStyle = '#c49663';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - hw - 10, ly);
  ctx.lineTo(cx + hw + 10, ly);
  ctx.lineTo(cx + hw - 6, gy + 4);
  ctx.lineTo(cx - hw + 6, gy + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark inviting chute mouth rim
  ctx.fillStyle = found ? '#453e38' : '#2d2624';
  ctx.beginPath();
  ctx.roundRect(cx - hw - 4, ly - 8, L3_FLOUR_CHUTE.w + 8, 18, 6);
  ctx.fill();
  ctx.stroke();

  // Tiny drifting flour dust motes rising gently from chute lip
  ctx.fillStyle = 'rgba(255, 250, 238, 0.85)';
  for (let i = 0; i < 4; i++) {
    const p = ((time * 22 + i * 16) % 44);
    const dx = Math.sin(time * 2 + i * 1.9) * 14;
    ctx.globalAlpha = Math.max(0.15, 0.7 - p / 55);
    ctx.beginPath();
    ctx.arc(cx + dx, ly - 10 - p, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Hand-lettered tiny stencil label "FLOUR"
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - 28, ly + 22, 56, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 11px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CHUTE', cx, ly + 33);

  // Universal clue: fluttering warm-cream scrap of flag cloth waving from the chute lip!
  drawFlutteringFlagScrap(
    ctx,
    cx + hw + 6,
    ly - 2,
    '#f5e4c3',
    '#d17865',
    'right',
    time,
    found,
    '#ffe888',
  );

  ctx.restore();
}

export function drawMidnightPantryRoom(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  doughY: number,
  tinSquish: number[],
  hasFlourSackFlag: boolean,
  time: number,
) {
  const r = L3_PANTRY_ROOM;
  ctx.save();

  ctx.fillStyle = 'rgba(18, 22, 38, 0.74)';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Outer stone cellar wall frame
  ctx.fillStyle = '#3b3744';
  ctx.strokeStyle = '#18151d';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(r.x - 14, r.y - 12, r.w + 28, r.h + 26, 36);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 46, 26);
  ctx.clip();

  // Cozy midnight-navy pantry gradient
  const grad = ctx.createLinearGradient(0, r.ceilingY, 0, r.floorY);
  grad.addColorStop(0, '#1e2942');
  grad.addColorStop(0.65, '#2b3957');
  grad.addColorStop(1, '#394158');
  ctx.fillStyle = grad;
  ctx.fillRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 56);

  // Starry round skylight window glowing softly in the upper pantry wall!
  const skyX = 688;
  const skyY = 236;
  const skyR = 54;
  ctx.save();
  ctx.beginPath();
  ctx.arc(skyX, skyY, skyR, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#131b30';
  ctx.fillRect(skyX - skyR, skyY - skyR, skyR * 2, skyR * 2);
  // Warm cream crescent moon
  ctx.fillStyle = '#fff0b3';
  ctx.beginPath();
  ctx.arc(skyX - 10, skyY - 6, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#131b30';
  ctx.beginPath();
  ctx.arc(skyX - 2, skyY - 12, 16, 0, Math.PI * 2);
  ctx.fill();
  // Twinkling tiny stars
  for (const [sx, sy] of [
    [skyX + 20, skyY - 22],
    [skyX + 30, skyY + 12],
    [skyX - 28, skyY + 20],
    [skyX + 4, skyY + 28],
  ]) {
    const sr = 2 + Math.sin(time * 3.5 + sx) * 1.1;
    ctx.fillStyle = '#fff7d4';
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.8, sr), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#c49663';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(skyX, skyY, skyR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(skyX, skyY, skyR + 3, 0, Math.PI * 2);
  ctx.stroke();

  // Sketched wooden pantry shelves with spice jars & rolling pins (decorative background!)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [sx, sy, sw] of [
    [220, 290, 220],
    [220, 415, 190],
    [790, 470, 250],
  ]) {
    ctx.fillStyle = '#8f643e';
    ctx.strokeStyle = '#1e1915';
    ctx.lineWidth = 2.2;
    ctx.fillRect(sx, sy, sw, 12);
    ctx.strokeRect(sx, sy, sw, 12);
  }
  // Spice jars on left upper shelf
  for (const [jx, jc, jh] of [
    [244, '#e8b698', 32],
    [282, '#f5e4c3', 28],
    [322, '#c8d6b2', 34],
  ] as const) {
    ctx.fillStyle = jc;
    ctx.strokeStyle = '#1e1915';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(jx, 290 - jh, 24, jh, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9c6e42';
    ctx.fillRect(jx + 2, 290 - jh - 6, 20, 6);
  }
  // Cute rolling pin on lower-right shelf
  ctx.fillStyle = '#d9b07c';
  ctx.strokeStyle = '#1e1915';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(830, 452, 82, 16, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(814, 456, 16, 8);
  ctx.fillRect(912, 456, 16, 8);

  // Drawn flour barrels resting safely against back wall
  for (const bx of [580, 960]) {
    ctx.fillStyle = '#8c623d';
    ctx.strokeStyle = '#1d1712';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(bx, r.floorY - 62, 56, 62, 12);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#4a433d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 2, r.floorY - 42);
    ctx.lineTo(bx + 54, r.floorY - 42);
    ctx.moveTo(bx + 2, r.floorY - 18);
    ctx.lineTo(bx + 54, r.floorY - 18);
    ctx.stroke();
  }

  // Hanging cloth flour sacks softly swaying
  for (const hx of [480, 920]) {
    const sw = Math.sin(time * 1.4 + hx) * 3;
    ctx.save();
    ctx.translate(hx, r.ceilingY - 4);
    ctx.fillStyle = '#efe0c0';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.lineTo(14 + sw, 48);
    ctx.quadraticCurveTo(sw, 56, -14 + sw, 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Room label placard
  ctx.fillStyle = '#fff6e4';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(688 - 116, r.ceilingY - 6, 232, 34, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 18px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Midnight Pantry', 688, r.ceilingY + 12);

  // Left safe back-out arch
  ctx.fillStyle = '#d4b48c';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 6, r.startShelf.y - 104, 40, 104, [0, 18, 0, 0]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6e4';
  ctx.font = `700 12px ${THEME.fontDisplay}`;
  ctx.fillText('← Mill', r.innerLeft + 26, r.startShelf.y - 116);

  // Safe dusty flour floor
  ctx.fillStyle = '#b9a68a';
  ctx.fillRect(r.innerLeft - 12, r.floorY, r.innerRight - r.innerLeft + 24, 48);
  ctx.fillStyle = '#fff8ea';
  ctx.fillRect(r.innerLeft - 12, r.floorY, r.innerRight - r.innerLeft + 24, 9);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(r.innerLeft - 12, r.floorY);
  ctx.lineTo(r.innerRight + 12, r.floorY);
  ctx.stroke();

  // Start wooden shelf ledge & high final pantry shelf
  for (const sh of [r.startShelf, r.finalShelf]) {
    ctx.fillStyle = '#b88856';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(sh.x, sh.y, sh.w, sh.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff4de';
    ctx.fillRect(sh.x + 4, sh.y + 2, sh.w - 8, 6);
  }

  // Rising Dough Platform (steady vertical lift!)
  const d = r.dough;
  const puff = Math.sin(time * 3.8) * 2;
  ctx.save();
  ctx.translate(d.x + d.w * 0.5, doughY + d.h * 0.5);
  ctx.scale(1 + puff * 0.01, 1);
  ctx.fillStyle = '#fcecd0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-d.w / 2, -d.h / 2, d.w, d.h, 18);
  ctx.fill();
  ctx.stroke();
  // Cute happy dough eyes + smile
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-14, 1, 3.8, Math.PI, 0);
  ctx.arc(14, 1, 3.8, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 5, 5.5, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  ctx.restore();

  // 4 Cheerful Musical Cookie Tin Lids (squish/bounce when landed on!)
  for (let i = 0; i < r.cookieTins.length; i++) {
    const tin = r.cookieTins[i];
    const sq = tinSquish[i] ?? 0;
    ctx.save();
    ctx.translate(tin.x + tin.w * 0.5, tin.y + tin.h * 0.5 + sq * 0.5);
    ctx.scale(1 + sq * 0.015, Math.max(0.76, 1 - sq * 0.02));
    ctx.fillStyle = tin.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-tin.w / 2, -tin.h / 2, tin.w, tin.h, 12);
    ctx.fill();
    ctx.stroke();

    // Cream frosting swirl & tiny musical note icon
    ctx.strokeStyle = '#fff9ee';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-tin.w * 0.36, -tin.h * 0.25);
    ctx.lineTo(tin.w * 0.36, -tin.h * 0.25);
    ctx.stroke();

    ctx.fillStyle = THEME.ink;
    ctx.font = `700 14px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`♪ ${tin.note}`, 0, 3);
    ctx.restore();
  }

  // Cheerful flour-elevator exit chute (glows warmly once Flour-Sack Flag is found!)
  const ex = r.exitX;
  const ey = r.exitY;
  if (hasFlourSackFlag) {
    const aura = ctx.createRadialGradient(ex, ey - 52, 8, ex, ey - 52, 68);
    aura.addColorStop(0, 'rgba(255, 240, 198, 0.78)');
    aura.addColorStop(1, 'rgba(255, 240, 198, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(ex, ey - 52, 68, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = hasFlourSackFlag ? '#fff4d8' : '#556078';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(ex - 26, ey - 98, 52, 98, [22, 22, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = hasFlourSackFlag ? '#fff6e4' : '#d8dfea';
  ctx.font = `700 13px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.fillText(hasFlourSackFlag ? 'UP →' : 'Exit →', ex - 2, ey - 112);

  // Folded Flour-Sack Flag resting on high pantry shelf!
  if (!hasFlourSackFlag) {
    drawFoldedCustomFlag(
      ctx,
      r.flagX,
      r.flagY,
      '#d17865',
      '#e5caa4',
      'rgba(255, 232, 180, 0.78)',
      time,
      () => drawSketchFlourSackEmblem(ctx, 3, 2, 1.05),
    );
  }

  ctx.restore();

  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 46, 26);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// LEVEL 4 SECRET: "STAFF ONLY" DOOR & CAPTAIN CAKE'S DRESSING ROOM
// ============================================================================

export type StaffDoorRevealStage =
  | 'hidden'
  | 'drawing_door'
  | 'showing_sign'
  | 'opening_door'
  | 'open';

export interface StaffDoorRevealState {
  stage: StaffDoorRevealStage;
  doorDrawProgress: number; // 0..1 (~1.1s)
  signProgress: number; // 0..1 (~0.52s)
  openProgress: number; // 0..1 (~0.75s)
  scratchPlayed: boolean;
  signPopPlayed: boolean;
  creakPlayed: boolean;
  openSparkled: boolean;
  // Tracked pencil kinematics strictly clamped inside Level 4 arena bounds
  pencilX: number;
  pencilY: number;
  pencilVx: number;
  pencilVy: number;
  pencilAngle: number;
  pencilPhase: number;
  pencilVisible: boolean;
}

export const L4_STAFF_DOOR = {
  x: 112,
  y: 446,
  w: 102,
  h: 199,
};

// Safe playable arena bounds keeping the animated pencil clear of the left/right
// dashed walls (x=96..1280) and above the bakery floor line (groundY=645).
export const L4_PENCIL_ARENA_BOUNDS = {
  minX: 122,
  maxX: 1184,
  minY: 196,
  maxY: 616,
};

export function clampPencilToArena(x: number, y: number): {x: number; y: number} {
  const defaultX = L4_STAFF_DOOR.x + L4_STAFF_DOOR.w * 0.5;
  const defaultY = L4_STAFF_DOOR.y + L4_STAFF_DOOR.h * 0.45;
  const safeX = Number.isFinite(x) ? x : defaultX;
  const safeY = Number.isFinite(y) ? y : defaultY;
  return {
    x: Math.max(L4_PENCIL_ARENA_BOUNDS.minX, Math.min(L4_PENCIL_ARENA_BOUNDS.maxX, safeX)),
    y: Math.max(L4_PENCIL_ARENA_BOUNDS.minY, Math.min(L4_PENCIL_ARENA_BOUNDS.maxY, safeY)),
  };
}

export function createInitialDoorReveal(): StaffDoorRevealState {
  const start = clampPencilToArena(
    L4_STAFF_DOOR.x + L4_STAFF_DOOR.w * 0.5,
    L4_STAFF_DOOR.y + 42,
  );
  return {
    stage: 'hidden',
    doorDrawProgress: 0,
    signProgress: 0,
    openProgress: 0,
    scratchPlayed: false,
    signPopPlayed: false,
    creakPlayed: false,
    openSparkled: false,
    pencilX: start.x,
    pencilY: start.y,
    pencilVx: 0,
    pencilVy: 0,
    pencilAngle: -0.72,
    pencilPhase: 0,
    pencilVisible: false,
  };
}

export const L4_DRESSING_ROOM = {
  x: 118,
  y: 118,
  w: 1140,
  h: 520,
  innerLeft: 158,
  innerRight: 1218,
  ceilingY: 162,
  floorY: 596,
  spawnX: 256,
  spawnY: 514,
  doorX: 192,
  candles: [365, 405, 445, 485, 525],
  portraitRect: {x: 780, y: 242, w: 156, h: 178},
  tableRect: {x: 970, y: 518, w: 158, h: 78},
  flagX: 1048,
  flagY: 468,
};

export const L4_VANITY_MIRROR = {
  x: 582,
  y: 304,
  w: 158,
  h: 198,
};

export const WORLD2_SIDEWALK_Y = 586;

export interface MirrorPortalDrawState {
  active: boolean;
  proximity: number; // 0..1 when hero is near the mirror
  rippleProgress: number; // 0..1 while jumping/diving through portal
}

// Hand-drawn city skyline helper shared between the Dressing Room mirror reflection
// and the full-viewport "World 2 — City Sketch" arrival backdrop.
function drawCitySkylineScene(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
  options?: {
    wobbleAmp?: number;
    wobbleFreq?: number;
    isReflection?: boolean;
    horizonRatio?: number;
  },
) {
  const wobbleAmp = options?.wobbleAmp ?? 0;
  const wobbleFreq = options?.wobbleFreq ?? 0.06;
  const isReflection = Boolean(options?.isReflection);
  const horizonY = y + h * (options?.horizonRatio ?? 0.84);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm cream/ivory paper sky with soft dusk/blue colored-pencil wash
  const skyGrad = ctx.createLinearGradient(0, y, 0, horizonY);
  skyGrad.addColorStop(0, '#cfe3ee');
  skyGrad.addColorStop(0.58, '#e8f0f2');
  skyGrad.addColorStop(1, '#faf1dc');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x, y, w, h);

  // Faint colored-pencil diagonal wash streaks in upper sky
  ctx.strokeStyle = 'rgba(130, 168, 198, 0.2)';
  ctx.lineWidth = isReflection ? 4 : 10;
  for (let i = 0; i < 6; i++) {
    const sy = y + h * (0.08 + i * 0.075);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.04, sy);
    ctx.lineTo(x + w * 0.96, sy - h * 0.03);
    ctx.stroke();
  }

  // Soft sketched clouds drifting gently across the paper sky
  const clouds = [
    {cx: 0.2, cy: 0.22, s: 1.0, spd: 0.012},
    {cx: 0.62, cy: 0.16, s: 0.85, spd: 0.009},
    {cx: 0.86, cy: 0.29, s: 0.72, spd: 0.014},
  ];
  const cloudScale = isReflection ? w / 280 : w / 1150;
  for (const cl of clouds) {
    const drift = ((cl.cx + time * cl.spd) % 1.24) - 0.12;
    const cx = x + drift * w + (wobbleAmp > 0 ? Math.sin(time * 5 + cl.cy * 20) * wobbleAmp * 0.5 : 0);
    const cy = y + cl.cy * h;
    const r = 18 * cl.s * Math.max(0.65, cloudScale);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.88)';
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
    ctx.lineWidth = isReflection ? 1.4 : 2.2;
    ctx.beginPath();
    ctx.arc(cx - r * 0.8, cy + r * 0.18, r * 0.68, Math.PI * 0.85, Math.PI * 2.05);
    ctx.arc(cx, cy - r * 0.12, r * 0.92, Math.PI * 0.95, Math.PI * 2.05);
    ctx.arc(cx + r * 0.9, cy + r * 0.16, r * 0.72, Math.PI * 1.05, Math.PI * 2.15);
    ctx.quadraticCurveTo(cx + r * 0.1, cy + r * 0.55, cx - r * 1.38, cy + r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Soft warm pale sun/dusk orb peeking above skyline
  const sunX = x + w * 0.78;
  const sunY = y + h * 0.24;
  const sunR = Math.max(8, Math.min(w, h) * (isReflection ? 0.11 : 0.068));
  const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.1);
  sunGlow.addColorStop(0, 'rgba(255, 232, 152, 0.75)');
  sunGlow.addColorStop(1, 'rgba(255, 232, 152, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.strokeStyle = 'rgba(130, 102, 52, 0.45)';
  ctx.lineWidth = isReflection ? 1.2 : 2;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horizontal sine wobble helper for shimmering mirror water/glass effect
  const wx = (px: number, py: number) =>
    wobbleAmp > 0 ? px + Math.sin(py * wobbleFreq + time * 5.4) * wobbleAmp : px;

  // Distant sketched skyline layer (soft slate/blue-grey graphite wash)
  const backBuildings = [
    {fx: -0.02, fw: 0.11, fh: 0.36, roof: 'flat'},
    {fx: 0.08, fw: 0.1, fh: 0.48, roof: 'step'},
    {fx: 0.17, fw: 0.13, fh: 0.34, roof: 'slant'},
    {fx: 0.29, fw: 0.11, fh: 0.56, roof: 'spire'},
    {fx: 0.39, fw: 0.12, fh: 0.42, roof: 'flat'},
    {fx: 0.5, fw: 0.11, fh: 0.5, roof: 'step'},
    {fx: 0.6, fw: 0.13, fh: 0.38, roof: 'slant'},
    {fx: 0.72, fw: 0.1, fh: 0.54, roof: 'spire'},
    {fx: 0.81, fw: 0.12, fh: 0.4, roof: 'flat'},
    {fx: 0.91, fw: 0.12, fh: 0.46, roof: 'step'},
  ] as const;

  ctx.fillStyle = '#b4c5d2';
  ctx.strokeStyle = 'rgba(54, 58, 66, 0.58)';
  ctx.lineWidth = isReflection ? 1.2 : 2.1;
  for (let i = 0; i < backBuildings.length; i++) {
    const b = backBuildings[i];
    const bx = x + b.fx * w;
    const bw = b.fw * w;
    const bh = b.fh * (horizonY - y);
    const by = horizonY - bh;
    const sway = wx(0, by);

    ctx.beginPath();
    ctx.moveTo(bx + sway * 0.4, horizonY);
    ctx.lineTo(bx + sway, by);
    if (b.roof === 'slant') {
      ctx.lineTo(bx + bw + sway, by + Math.min(20, bh * 0.14));
    } else if (b.roof === 'step') {
      ctx.lineTo(bx + bw * 0.22 + sway, by);
      ctx.lineTo(bx + bw * 0.22 + sway, by - bh * 0.1);
      ctx.lineTo(bx + bw * 0.78 + sway, by - bh * 0.1);
      ctx.lineTo(bx + bw * 0.78 + sway, by);
      ctx.lineTo(bx + bw + sway, by);
    } else {
      ctx.lineTo(bx + bw + sway, by);
    }
    ctx.lineTo(bx + bw + sway * 0.4, horizonY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (b.roof === 'spire') {
      const spX = bx + bw * 0.5 + sway;
      ctx.beginPath();
      ctx.moveTo(spX - bw * 0.22, by);
      ctx.lineTo(spX, by - bh * 0.14);
      ctx.lineTo(spX + bw * 0.22, by);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(spX, by - bh * 0.14);
      ctx.lineTo(spX, by - bh * 0.25);
      ctx.stroke();
    }
  }

  // Mid-ground layered sketchbook buildings with glowing windows, water tower & antenna doodles!
  const midBuildings = [
    {fx: 0.0, fw: 0.16, fh: 0.34, fill: '#dfd4be', roof: 'watertower', cols: 3, rows: 4},
    {fx: 0.15, fw: 0.14, fh: 0.46, fill: '#c8d6df', roof: 'antenna', cols: 2, rows: 5},
    {fx: 0.28, fw: 0.18, fh: 0.28, fill: '#e8d7c5', roof: 'flat', cols: 3, rows: 3},
    {fx: 0.45, fw: 0.16, fh: 0.52, fill: '#c6cfd8', roof: 'step', cols: 3, rows: 6},
    {fx: 0.6, fw: 0.15, fh: 0.36, fill: '#dfd7c6', roof: 'antenna', cols: 2, rows: 4},
    {fx: 0.74, fw: 0.14, fh: 0.45, fill: '#ccd8df', roof: 'watertower', cols: 2, rows: 5},
    {fx: 0.87, fw: 0.15, fh: 0.31, fill: '#e5d4c2', roof: 'flat', cols: 3, rows: 3},
  ] as const;

  ctx.lineWidth = isReflection ? 1.5 : 2.6;
  for (let i = 0; i < midBuildings.length; i++) {
    const b = midBuildings[i];
    const bx = x + b.fx * w;
    const bw = b.fw * w;
    const bh = b.fh * (horizonY - y);
    const by = horizonY - bh;
    const topShift = wx(0, by);
    const botShift = wx(0, horizonY) * 0.25;

    ctx.fillStyle = b.fill;
    ctx.strokeStyle = THEME.ink;
    ctx.beginPath();
    ctx.moveTo(bx + botShift, horizonY);
    ctx.lineTo(bx + topShift, by);
    if (b.roof === 'step') {
      ctx.lineTo(bx + bw * 0.18 + topShift, by);
      ctx.lineTo(bx + bw * 0.18 + topShift, by - bh * 0.08);
      ctx.lineTo(bx + bw * 0.82 + topShift, by - bh * 0.08);
      ctx.lineTo(bx + bw * 0.82 + topShift, by);
    }
    ctx.lineTo(bx + bw + topShift, by);
    ctx.lineTo(bx + bw + botShift, horizonY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle colored-pencil vertical shadow edge on each building
    ctx.fillStyle = 'rgba(45, 40, 34, 0.09)';
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.72 + botShift, horizonY);
    ctx.lineTo(bx + bw * 0.72 + topShift, by);
    ctx.lineTo(bx + bw + topShift, by);
    ctx.lineTo(bx + bw + botShift, horizonY);
    ctx.closePath();
    ctx.fill();

    // Rooftop water tower doodle
    if (b.roof === 'watertower') {
      const tx = bx + bw * 0.5 + topShift;
      const legH = Math.max(5, bh * 0.09);
      const tw = Math.max(9, bw * 0.26);
      const th = Math.max(8, bw * 0.22);
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = isReflection ? 1.1 : 2.1;
      ctx.beginPath();
      ctx.moveTo(tx - tw * 0.35, by);
      ctx.lineTo(tx - tw * 0.25, by - legH);
      ctx.moveTo(tx + tw * 0.35, by);
      ctx.lineTo(tx + tw * 0.25, by - legH);
      ctx.stroke();
      ctx.fillStyle = '#c49663';
      ctx.fillRect(tx - tw * 0.5, by - legH - th, tw, th);
      ctx.strokeRect(tx - tw * 0.5, by - legH - th, tw, th);
      ctx.beginPath();
      ctx.moveTo(tx - tw * 0.6, by - legH - th);
      ctx.lineTo(tx, by - legH - th - tw * 0.35);
      ctx.lineTo(tx + tw * 0.6, by - legH - th);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (b.roof === 'antenna') {
      const ax = bx + bw * 0.42 + topShift;
      const ah = Math.max(10, bh * 0.16);
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = isReflection ? 1.1 : 2.1;
      ctx.beginPath();
      ctx.moveTo(ax, by);
      ctx.lineTo(ax, by - ah);
      ctx.moveTo(ax - ah * 0.28, by - ah * 0.55);
      ctx.lineTo(ax + ah * 0.28, by - ah * 0.55);
      ctx.stroke();
      // Tiny soft beacon dot at antenna tip
      const blink = 0.5 + 0.5 * Math.sin(time * 3.5 + i * 2.1);
      ctx.fillStyle = `rgba(232, 93, 86, ${0.45 + blink * 0.5})`;
      ctx.beginPath();
      ctx.arc(ax, by - ah, isReflection ? 1.6 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little glowing/drawn rectangular windows
    const padX = bw * 0.16;
    const padY = bh * 0.11;
    const cellW = (bw - padX * 2) / b.cols;
    const cellH = (bh - padY * 1.8) / b.rows;
    const winW = Math.max(2.5, cellW * 0.56);
    const winH = Math.max(3.5, cellH * 0.52);

    ctx.lineWidth = isReflection ? 0.9 : 1.7;
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const wy = by + padY + r * cellH;
        const winShift = wx(0, wy);
        const wxx = bx + padX + c * cellW + (cellW - winW) * 0.5 + winShift;
        const hash = (i * 17 + r * 7 + c * 11) % 5;
        const lit = hash !== 1 && hash !== 3;
        const twinkle = lit ? 0.85 + 0.15 * Math.sin(time * 1.8 + i + r * 1.3 + c) : 1;
        ctx.fillStyle = lit
          ? `rgba(255, 228, 128, ${0.9 * twinkle})`
          : 'rgba(130, 152, 170, 0.35)';
        ctx.strokeStyle = 'rgba(45, 40, 34, 0.65)';
        ctx.fillRect(wxx, wy, winW, winH);
        ctx.strokeRect(wxx, wy, winW, winH);
      }
    }
  }

  // Gentle ambient street-glow dots along the base of the skyline
  const dotCount = isReflection ? 7 : 18;
  for (let i = 0; i < dotCount; i++) {
    const dx = x + ((i + 0.5) / dotCount) * w + wx(0, horizonY) * 0.35;
    const dy = horizonY - (isReflection ? 3 : 8) + Math.sin(i * 2.3) * (isReflection ? 1.5 : 3);
    const pulse = 0.65 + 0.35 * Math.sin(time * 2.6 + i * 1.4);
    const gr = isReflection ? 6 : 16;
    const glow = ctx.createRadialGradient(dx, dy, 0.5, dx, dy, gr);
    glow.addColorStop(0, `rgba(255, 234, 150, ${0.75 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 234, 150, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(dx, dy, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6cc';
    ctx.beginPath();
    ctx.arc(dx, dy, isReflection ? 1.5 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft sketched roadway strip below the horizon inside mirror reflection
  if (isReflection) {
    ctx.fillStyle = '#9aa0a6';
    ctx.fillRect(x, horizonY, w, y + h - horizonY);
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, horizonY);
    ctx.lineTo(x + w, horizonY);
    ctx.stroke();
  }

  ctx.restore();
}

// Helper: draw concentric hand-sketched wavy water-ripple ring
function drawWavyRippleRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  time: number,
  seed: number,
  strokeStyle: string,
  lineWidth: number,
) {
  if (radius <= 1) return;
  const segs = Math.max(24, Math.min(72, Math.floor(radius * 0.45)));
  const amp = Math.min(9, 1.8 + radius * 0.025);
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const wave =
      Math.sin(a * 7 + time * 12 + seed * 2.4) * amp +
      Math.cos(a * 4 - time * 9 + seed) * (amp * 0.45);
    const rr = Math.max(0.5, radius + wave);
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Full-canvas concentric wavy water-ripple bloom bridging seamlessly from
 * Captain Cake's Dressing Room vanity mirror into "World 2 — City Sketch"!
 */
export function drawWorld2RippleBloom(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  rippleProgress: number,
  originX: number,
  originY: number,
  time: number,
) {
  const p = Math.max(0, Math.min(1, rippleProgress));
  if (p <= 0.35) return;

  const t = Math.min(1, (p - 0.35) / 0.65);
  const eased = t * t * (3 - 2 * t);
  const maxR = Math.hypot(
    Math.max(originX, canvasWidth - originX),
    Math.max(originY, canvasHeight - originY),
  ) + 60;

  ctx.save();
  // Soft tinted water-wash clip expanding outward from the mirror center
  const portalR = Math.max(1, maxR * eased);
  ctx.beginPath();
  const segs = 56;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const w = Math.sin(a * 8 + time * 11) * (10 * (1 - t * 0.45));
    const rr = Math.max(1, portalR + w);
    const px = originX + Math.cos(a) * rr;
    const py = originY + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.clip();

  // Fill with the matching soft cream/sky sketchbook city wash
  drawCitySkylineScene(ctx, 0, 0, canvasWidth, canvasHeight, time, {
    wobbleAmp: (1 - t) * 7,
    wobbleFreq: 0.032,
    horizonRatio: WORLD2_SIDEWALK_Y / canvasHeight,
  });

  // Concentric hand-sketched water rings gliding smoothly inside the expanding wash
  for (let i = 0; i < 4; i++) {
    const rr = portalR - i * 68;
    if (rr > 8) {
      const alpha = Math.max(0.08, (1 - i * 0.22) * (1 - t * 0.35));
      drawWavyRippleRing(
        ctx,
        originX,
        originY,
        rr,
        time,
        i * 1.4,
        `rgba(92, 166, 206, ${alpha})`,
        3.6 - i * 0.5,
      );
    }
  }
  ctx.restore();

  // Crisp leading ink-and-water rim circle expanding across the screen
  drawWavyRippleRing(
    ctx,
    originX,
    originY,
    portalR,
    time,
    0,
    `rgba(45, 40, 34, ${Math.max(0, (1 - t) * 0.72)})`,
    4.2,
  );
  drawWavyRippleRing(
    ctx,
    originX,
    originY,
    Math.max(1, portalR - 10),
    time,
    2.1,
    `rgba(255, 255, 255, ${Math.max(0, (1 - t) * 0.85)})`,
    5.0,
  );
}

/**
 * Full-viewport hand-sketched "World 2 — City Sketch" arrival backdrop
 * with streetlamps, hydrant, mailbox doodle, and a starting sidewalk/curb platform.
 */
export function drawWorld2CityScene(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
  rippleFadeOut = 0,
) {
  ctx.save();
  drawCitySkylineScene(ctx, 0, 0, canvasWidth, canvasHeight, time, {
    wobbleAmp: rippleFadeOut > 0 ? rippleFadeOut * 5 : 0,
    wobbleFreq: 0.03,
    horizonRatio: WORLD2_SIDEWALK_Y / canvasHeight,
  });

  const sy = WORLD2_SIDEWALK_Y;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Cozy sketched streetlamps flanking the sidewalk
  for (const lx of [158, 520, 910, 1218]) {
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(lx, sy);
    ctx.lineTo(lx, sy - 168);
    ctx.quadraticCurveTo(lx, sy - 196, lx + (lx < 688 ? 22 : -22), sy - 196);
    ctx.stroke();

    const lampX = lx + (lx < 688 ? 22 : -22);
    const lampY = sy - 186;
    const glow = ctx.createRadialGradient(lampX, lampY, 2, lampX, lampY, 44);
    glow.addColorStop(0, 'rgba(255, 232, 144, 0.72)');
    glow.addColorStop(1, 'rgba(255, 232, 144, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff1b3';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(lampX - 10, lampY - 8, 20, 18, 6);
    ctx.fill();
    ctx.stroke();
  }

  // Cute red sketched fire hydrant doodle on the sidewalk edge
  const hx = 1098;
  ctx.fillStyle = '#e06458';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(hx - 14, sy - 42, 28, 42, [10, 10, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e87d72';
  ctx.beginPath();
  ctx.roundRect(hx - 18, sy - 34, 36, 9, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx, sy - 42, 11, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Cute blue corner mailbox doodle on the far right
  const mbx = 1172;
  ctx.fillStyle = '#6d9cc4';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.fillRect(mbx - 6, sy - 20, 12, 20);
  ctx.strokeRect(mbx - 6, sy - 20, 12, 20);
  ctx.beginPath();
  ctx.roundRect(mbx - 20, sy - 66, 40, 48, [18, 18, 4, 4]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2d2822';
  ctx.fillRect(mbx - 13, sy - 46, 26, 6);

  // Starting hand-drawn sidewalk / curb platform
  ctx.fillStyle = '#e6dfd1';
  ctx.fillRect(0, sy, canvasWidth, 56);
  // Subtle sidewalk slab joint lines
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.32)';
  ctx.lineWidth = 2;
  for (let sx = 64; sx < canvasWidth; sx += 96) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 18, sy + 56);
    ctx.stroke();
  }
  // Curb edge shade
  ctx.fillStyle = '#c9c1b2';
  ctx.fillRect(0, sy + 56, canvasWidth, 24);
  // Asphalt street surface below curb
  ctx.fillStyle = '#9aa1a8';
  ctx.fillRect(0, sy + 80, canvasWidth, canvasHeight - (sy + 80));
  // Dashed painted crosswalk/center street lines
  ctx.fillStyle = '#fff5cf';
  for (let rx = 28; rx < canvasWidth; rx += 118) {
    ctx.fillRect(rx, sy + 124, 62, 10);
  }
  // Bold uneven graphite sidewalk top & curb lines
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(0, sy);
  ctx.lineTo(canvasWidth, sy);
  ctx.moveTo(0, sy + 56);
  ctx.lineTo(canvasWidth, sy + 56);
  ctx.moveTo(0, sy + 80);
  ctx.lineTo(canvasWidth, sy + 80);
  ctx.stroke();

  // Hand-drawn tiny street sign doodle on left: "WORLD 2"
  const psx = 96;
  ctx.strokeStyle = '#5c554c';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(psx, sy);
  ctx.lineTo(psx, sy - 118);
  ctx.stroke();
  ctx.fillStyle = '#89b879';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(psx - 44, sy - 134, 88, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.font = `700 13px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CITY ST →', psx, sy - 118);

  // Subtle fading concentric ripple echo as player arrives
  if (rippleFadeOut > 0.01) {
    drawWavyRippleRing(
      ctx,
      canvasWidth * 0.5,
      canvasHeight * 0.48,
      (1 - rippleFadeOut) * 620 + 120,
      time,
      0.5,
      `rgba(255, 255, 255, ${rippleFadeOut * 0.65})`,
      4.5,
    );
  }

  ctx.restore();
}

// Build a smooth polyline for tracing an arch-top rounded rectangle in pencil
function buildArchDoorPolyline(
  x: number,
  y: number,
  w: number,
  h: number,
  archR: number,
): Array<[number, number]> {
  const r = Math.min(archR, w * 0.5, h * 0.45);
  const pts: Array<[number, number]> = [];
  // Start bottom-left, go up left side
  pts.push([x, y + h]);
  pts.push([x, y + r]);
  // Top-left arc
  const segs = 10;
  for (let i = 1; i <= segs; i++) {
    const a = Math.PI + (i / segs) * (Math.PI * 0.5);
    pts.push([x + r + Math.cos(a) * r, y + r + Math.sin(a) * r]);
  }
  // Top straight
  pts.push([x + w - r, y]);
  // Top-right arc
  for (let i = 1; i <= segs; i++) {
    const a = -Math.PI * 0.5 + (i / segs) * (Math.PI * 0.5);
    pts.push([x + w - r + Math.cos(a) * r, y + r + Math.sin(a) * r]);
  }
  // Down right side & across bottom
  pts.push([x + w, y + h]);
  pts.push([x, y + h]);
  return pts;
}

// Draw a partial polyline up to fraction t (0..1) and return active tip coordinates
function strokePartialPolyline(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  t: number,
): {x: number; y: number} {
  if (pts.length < 2) return {x: pts[0]?.[0] ?? 0, y: pts[0]?.[1] ?? 0};
  const clamped = Math.max(0, Math.min(1, t));
  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(len);
    totalLen += len;
  }
  const targetLen = totalLen * clamped;
  let acc = 0;
  let tipX = pts[0][0];
  let tipY = pts[0][1];

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (acc + len <= targetLen) {
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      tipX = pts[i + 1][0];
      tipY = pts[i + 1][1];
      acc += len;
    } else {
      const rem = len > 0 ? (targetLen - acc) / len : 0;
      tipX = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * rem;
      tipY = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * rem;
      ctx.lineTo(tipX, tipY);
      break;
    }
  }
  ctx.stroke();
  return {x: tipX, y: tipY};
}

// Cute animated hand-sketched graphite pencil tracing the active stroke!
function drawSketchPencilTip(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  time: number,
  angleOverride?: number,
) {
  const safeTip = clampPencilToArena(tipX, tipY);
  const wiggle = Math.sin(time * 42) * 0.045;
  const bob = Math.sin(time * 32) * 1.4;
  const clampedAngle =
    typeof angleOverride === 'number' && Number.isFinite(angleOverride)
      ? Math.max(-1.15, Math.min(-0.28, angleOverride))
      : -0.72;
  ctx.save();
  ctx.translate(
    safeTip.x,
    Math.min(L4_PENCIL_ARENA_BOUNDS.maxY, Math.max(L4_PENCIL_ARENA_BOUNDS.minY, safeTip.y + bob)),
  );
  ctx.rotate(clampedAngle + wiggle);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft tiny graphite dust flecks right under the tip
  ctx.fillStyle = 'rgba(65, 58, 50, 0.35)';
  for (let i = 0; i < 3; i++) {
    const dx = -6 - ((time * 28 + i * 9) % 14);
    const dy = Math.sin(time * 18 + i * 2.1) * 4;
    ctx.beginPath();
    ctx.arc(dx, dy, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Graphite point cone
  ctx.fillStyle = '#3b352f';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(8, -3.2);
  ctx.lineTo(8, 3.2);
  ctx.closePath();
  ctx.fill();

  // Sharpened pale wood cone
  ctx.fillStyle = '#f2d4a7';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(18, -7.2);
  ctx.lineTo(18, 7.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Re-draw dark graphite lead tip on top
  ctx.fillStyle = '#2d2822';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(6.5, -2.6);
  ctx.lineTo(6.5, 2.6);
  ctx.closePath();
  ctx.fill();

  // Cheerful golden-yellow pencil barrel
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(18, -7.2, 42, 14.4);
  ctx.strokeRect(18, -7.2, 42, 14.4);

  // Subtle horizontal facet line down barrel
  ctx.strokeStyle = 'rgba(130, 86, 18, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(19, -2.2);
  ctx.lineTo(59, -2.2);
  ctx.moveTo(19, 2.2);
  ctx.lineTo(59, 2.2);
  ctx.stroke();

  // Metal ferrule collar
  ctx.fillStyle = '#d4d0c8';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.fillRect(60, -7.5, 9, 15);
  ctx.strokeRect(60, -7.5, 9, 15);

  // Soft coral-pink eraser
  ctx.fillStyle = '#f2a4b3';
  ctx.beginPath();
  ctx.roundRect(69, -7.2, 12, 14.4, [0, 5, 5, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// Helper: draw the closed door interior markings (panels, doorknob, hinges, wood hatch shading)
function drawStaffDoorLeafDetails(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 1,
) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  // Upper panel
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.45)';
  ctx.lineWidth = 2.1;
  ctx.strokeRect(x + w * 0.16, y + 52, w * 0.68, 62);
  // Lower panel
  ctx.strokeRect(x + w * 0.16, y + 128, w * 0.68, 54);
  // Diagonal light wood hatch shading
  ctx.strokeStyle = 'rgba(65, 48, 32, 0.2)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const sy = y + 34 + i * 28;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.1, sy);
    ctx.lineTo(x + w * 0.34, sy - 14);
    ctx.stroke();
  }
  // Left hinge ticks
  ctx.fillStyle = '#5c4b3d';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.fillRect(x - 2, y + 56, 7, 16);
  ctx.strokeRect(x - 2, y + 56, 7, 16);
  ctx.fillRect(x - 2, y + 150, 7, 16);
  ctx.strokeRect(x - 2, y + 150, 7, 16);
  // Brass doorknob (no lock once drawn to invite player!)
  ctx.fillStyle = '#e5be6a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + w * 0.78, y + 116, Math.max(0, 7 * Math.min(1, w / 64)), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Helper: draw the hanging "Staff Only" plaque above the door with optional pop scale & motion ticks
function drawStaffOnlySignPlaque(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  popScale: number,
  tickProgress: number,
  showTicks: boolean,
) {
  ctx.save();
  ctx.translate(centerX, centerY);

  // Cute radiating graphite pop/motion ticks as sign lands!
  if (showTicks && tickProgress > 0 && tickProgress < 1) {
    const dist = 10 + tickProgress * 22;
    const alpha = Math.max(0, 1 - tickProgress * 1.15);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    const rays: Array<[number, number, number, number]> = [
      [-52, -10, -1, -0.5],
      [-56, 2, -1, 0.1],
      [52, -10, 1, -0.5],
      [56, 2, 1, 0.1],
      [-24, -18, -0.4, -1],
      [24, -18, 0.4, -1],
    ];
    for (const [bx, by, dx, dy] of rays) {
      ctx.beginPath();
      ctx.moveTo(bx + dx * (dist * 0.3), by + dy * (dist * 0.3));
      ctx.lineTo(bx + dx * dist, by + dy * dist);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.scale(Math.max(0.01, popScale), Math.max(0.01, popScale));

  // Tiny hanging nail & string triangle
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, -11);
  ctx.lineTo(0, -24);
  ctx.lineTo(24, -11);
  ctx.stroke();
  ctx.fillStyle = '#5c4b3d';
  ctx.beginPath();
  ctx.arc(0, -24, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wooden cream plaque
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-48, -12, 96, 24, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = THEME.ink;
  ctx.font = `700 12px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Staff Only', 0, 1);

  ctx.restore();
}

/**
 * Animated hand-sketched "Staff Only" door on Level 4 bakery left wall!
 * - `hidden`: draws NOTHING (completely invisible throughout the entire fight).
 * - `drawing_door`: pencil strokes draw the door frame -> panels -> doorknob -> hinges -> hatching -> cloth scrap.
 * - `showing_sign`: pops the hanging "Staff Only" plaque on LAST with graphite motion ticks.
 * - `opening_door`: swings the door open with hinged perspective rotation revealing warm backstage glow.
 * - `open`: fully open glowing doorway ready to walk into!
 */
export function drawL4StaffOnlyDoor(
  ctx: CanvasRenderingContext2D,
  reveal: StaffDoorRevealState,
  crownFound: boolean,
  time: number,
) {
  if (reveal.stage === 'hidden') return;

  const d = L4_STAFF_DOOR;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // --- STEP 1: PENCIL DRAWING SEQUENCE (~1.1s) ---
  if (reveal.stage === 'drawing_door') {
    const rawP = Number.isFinite(reveal.doorDrawProgress) ? reveal.doorDrawProgress : 0;
    const p = Math.max(0, Math.min(1, rawP));
    let tip = clampPencilToArena(
      reveal.pencilX || d.x + d.w * 0.5,
      reveal.pencilY || d.y + d.h * 0.45,
    );

    // Subtle soft wood watercolor wash fading in behind pencil strokes late in step 1
    if (p > 0.72) {
      const washAlpha = Math.min(1, (p - 0.72) / 0.28);
      ctx.save();
      ctx.globalAlpha = washAlpha;
      ctx.fillStyle = '#9c6e44';
      ctx.beginPath();
      ctx.roundRect(d.x - 8, d.y - 8, d.w + 16, d.h + 10, [48, 48, 2, 2]);
      ctx.fill();
      ctx.fillStyle = '#c29260';
      ctx.beginPath();
      ctx.roundRect(d.x, d.y, d.w, d.h, [42, 42, 0, 0]);
      ctx.fill();
      ctx.restore();
    }

    ctx.strokeStyle = '#322b25';
    ctx.lineWidth = 3.2;

    // 1a. Outer rounded-arch door frame (0.00 -> 0.36)
    const outerPts = buildArchDoorPolyline(d.x - 6, d.y - 6, d.w + 12, d.h + 8, 46);
    const outerT = Math.min(1, p / 0.36);
    const outerTip = strokePartialPolyline(ctx, outerPts, outerT);
    if (p <= 0.36) tip = clampPencilToArena(outerTip.x, outerTip.y);

    // 1b. Inner door leaf arch contour + upper/lower panels (0.36 -> 0.60)
    if (p > 0.36) {
      const pSub = Math.min(1, (p - 0.36) / 0.24);
      const upperPanelPts: Array<[number, number]> = [
        [d.x + 16, d.y + 114],
        [d.x + 16, d.y + 52],
        [d.x + d.w - 16, d.y + 52],
        [d.x + d.w - 16, d.y + 114],
        [d.x + 16, d.y + 114],
      ];
      const lowerPanelPts: Array<[number, number]> = [
        [d.x + 16, d.y + 182],
        [d.x + 16, d.y + 128],
        [d.x + d.w - 16, d.y + 128],
        [d.x + d.w - 16, d.y + 182],
        [d.x + 16, d.y + 182],
      ];
      ctx.strokeStyle = '#3b332b';
      ctx.lineWidth = 2.4;
      const uT = Math.min(1, pSub / 0.55);
      const uTip = strokePartialPolyline(ctx, upperPanelPts, uT);
      if (p <= 0.6) {
        if (pSub <= 0.55) {
          tip = clampPencilToArena(uTip.x, uTip.y);
        } else {
          const lT = Math.min(1, (pSub - 0.55) / 0.45);
          const lTip = strokePartialPolyline(ctx, lowerPanelPts, lT);
          tip = clampPencilToArena(lTip.x, lTip.y);
        }
      } else {
        strokePartialPolyline(ctx, lowerPanelPts, 1);
      }
      // Subtle inner arch border line
      ctx.strokeStyle = 'rgba(45, 40, 34, 0.55)';
      ctx.lineWidth = 2.4;
      const innerArch = buildArchDoorPolyline(d.x, d.y, d.w, d.h, 42);
      strokePartialPolyline(ctx, innerArch, Math.min(1, pSub * 1.1));
    }

    // 1c. Brass doorknob (0.60 -> 0.72)
    if (p > 0.6) {
      const kT = Math.min(1, (p - 0.6) / 0.12);
      const kx = d.x + d.w - 22;
      const ky = d.y + 116;
      if (kT > 0.7) {
        ctx.fillStyle = '#e5be6a';
        ctx.beginPath();
        ctx.arc(kx, ky, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(kx, ky, 7, -Math.PI * 0.5, -Math.PI * 0.5 + kT * Math.PI * 2);
      ctx.stroke();
      if (p <= 0.72) {
        const a = -Math.PI * 0.5 + kT * Math.PI * 2;
        tip = clampPencilToArena(kx + Math.cos(a) * 7, ky + Math.sin(a) * 7);
      }
    }

    // 1d. Tiny hinge ticks on left hinge edge (0.72 -> 0.80) — continuous tip tracking!
    if (p > 0.72) {
      const hT = Math.min(1, (p - 0.72) / 0.08);
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.2;
      ctx.fillStyle = '#5c4b3d';
      const topHingeH = 16 * Math.min(1, hT * 2);
      ctx.fillRect(d.x - 2, d.y + 56, 7, topHingeH);
      ctx.strokeRect(d.x - 2, d.y + 56, 7, topHingeH);
      if (p <= 0.76) {
        tip = clampPencilToArena(d.x + 12, d.y + 56 + topHingeH);
      }
      if (hT > 0.5) {
        const h2 = Math.min(1, (hT - 0.5) * 2);
        const lowHingeH = 16 * h2;
        ctx.fillRect(d.x - 2, d.y + 150, 7, lowHingeH);
        ctx.strokeRect(d.x - 2, d.y + 150, 7, lowHingeH);
        if (p <= 0.8) {
          tip = clampPencilToArena(d.x + 12, d.y + 150 + lowHingeH);
        }
      } else if (p > 0.76 && p <= 0.8) {
        tip = clampPencilToArena(d.x + 12, d.y + 150);
      }
    }

    // 1e. Light wood diagonal hatch shading (0.80 -> 0.92) — continuous tip tracking!
    if (p > 0.8) {
      const shT = Math.min(1, (p - 0.8) / 0.12);
      const count = Math.max(1, Math.ceil(shT * 6));
      ctx.strokeStyle = 'rgba(55, 42, 30, 0.34)';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < count; i++) {
        const frac = i === count - 1 ? Math.max(0.1, Math.min(1, shT * 6 - i)) : 1;
        const sy = d.y + 34 + i * 28;
        const x1 = d.x + 12;
        const y1 = sy;
        const x2 = d.x + 12 + 24 * frac;
        const y2 = sy - 14 * frac;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        if (p <= 0.92 && i === count - 1) {
          tip = clampPencilToArena(x2, y2);
        }
      }
    }

    // 1f. Fluttering golden-pink flag-cloth scrap drawn in at right frame (0.91 -> 1.00)
    if (p > 0.91) {
      const scT = Math.min(1, (p - 0.91) / 0.09);
      ctx.save();
      ctx.globalAlpha = scT;
      drawFlutteringFlagScrap(
        ctx,
        d.x + d.w + 4,
        d.y + 62,
        '#f7b2c9',
        '#ffe588',
        'right',
        time,
        crownFound,
        '#f7c948',
      );
      ctx.restore();
      tip = clampPencilToArena(d.x + d.w + 22, d.y + 64);
    }

    // Cute animated pencil tracing the active stroke — strictly clamped inside the arena!
    const drawTip = reveal.pencilVisible
      ? clampPencilToArena(reveal.pencilX, reveal.pencilY)
      : tip;
    drawSketchPencilTip(ctx, drawTip.x, drawTip.y, time, reveal.pencilAngle);
    ctx.restore();
    return;
  }

  // --- Shared finished outer wooden frame for steps 2, 3, and open ---
  ctx.fillStyle = '#9c6e44';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(d.x - 8, d.y - 8, d.w + 16, d.h + 10, [48, 48, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // --- STEP 2: CLOSED DOOR + "STAFF ONLY" SIGN POPS IN LAST (~0.52s) ---
  if (reveal.stage === 'showing_sign') {
    const s = Math.max(0, Math.min(1, reveal.signProgress));
    ctx.fillStyle = '#c29260';
    ctx.beginPath();
    ctx.roundRect(d.x, d.y, d.w, d.h, [42, 42, 0, 0]);
    ctx.fill();
    ctx.stroke();
    drawStaffDoorLeafDetails(ctx, d.x, d.y, d.w, d.h, 1);

    drawFlutteringFlagScrap(
      ctx,
      d.x + d.w + 4,
      d.y + 62,
      '#f7b2c9',
      '#ffe588',
      'right',
      time,
      crownFound,
      '#f7c948',
    );

    // Playful backOut spring overshoot scale for the sign!
    const c1 = 1.9;
    const c3 = c1 + 1;
    const popScale =
      1 + c3 * Math.pow(s - 1, 3) + c1 * Math.pow(s - 1, 2);
    drawStaffOnlySignPlaque(
      ctx,
      d.x + d.w * 0.5,
      d.y - 24,
      Math.max(0.01, popScale),
      s,
      true,
    );

    // Quick finishing tap of the pencil above the nail before lifting away
    if (s < 0.55 && reveal.pencilVisible) {
      drawSketchPencilTip(
        ctx,
        d.x + d.w * 0.5 + 4,
        d.y - 46 - s * 16,
        time,
        reveal.pencilAngle,
      );
    }

    ctx.restore();
    return;
  }

  // --- STEP 3 & OPEN: WARM BACKSTAGE INTERIOR + SWINGING HINGED DOOR ---
  const openRaw =
    reveal.stage === 'open' ? 1 : Math.max(0, Math.min(1, reveal.openProgress));
  // Smooth cubic ease-in-out
  const ease =
    openRaw < 0.5
      ? 2 * openRaw * openRaw
      : 1 - Math.pow(-2 * openRaw + 2, 2) / 2;

  // Glowing warm backstage cream-pink light spilling out smoothly as door swings!
  if (ease > 0.04) {
    ctx.save();
    ctx.globalAlpha = ease;
    const glow = ctx.createRadialGradient(
      d.x + d.w * 0.5,
      d.y + d.h * 0.5,
      14,
      d.x + d.w * 0.5,
      d.y + d.h * 0.5,
      Math.max(18, 128 * ease),
    );
    glow.addColorStop(0, 'rgba(255, 224, 188, 0.92)');
    glow.addColorStop(1, 'rgba(255, 212, 228, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(
      d.x + d.w * 0.5,
      d.y + d.h * 0.5,
      Math.max(0, 128 * ease),
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  // Open backstage striped wall revealed inside the frame
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(d.x, d.y, d.w, d.h, [42, 42, 0, 0]);
  ctx.clip();
  ctx.fillStyle = '#fff1d9';
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.fillStyle = '#f8cddc';
  ctx.fillRect(d.x + 18, d.y + 8, 16, d.h - 8);
  ctx.fillRect(d.x + 52, d.y + 4, 16, d.h - 4);
  ctx.fillStyle = 'rgba(255, 232, 168, 0.35)';
  ctx.fillRect(d.x + 84, d.y + 8, 12, d.h - 8);
  ctx.restore();

  // Inner frame dark stroke
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(d.x, d.y, d.w, d.h, [42, 42, 0, 0]);
  ctx.stroke();

  // Swinging hinged wooden door leaf rotating around left hinge (x = d.x)!
  // Angle goes 0 -> ~102 deg: foreshortened width cos(angle) shrinks smoothly to 0 then peeks outward on left.
  const angle = ease * (Math.PI * 0.57);
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const leafW = d.w * cosA;
  const edgeTilt = sinA * 10; // slight perspective vertical flare at outer edge

  if (Math.abs(leafW) > 5) {
    ctx.save();
    ctx.fillStyle = cosA >= 0 ? '#c29260' : '#b28250';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + (cosA >= 0 ? 0 : 4));
    ctx.lineTo(d.x + leafW, d.y - edgeTilt * 0.5 + (cosA >= 0 ? 0 : 4));
    ctx.lineTo(d.x + leafW, d.y + d.h + edgeTilt * 0.4);
    ctx.lineTo(d.x, d.y + d.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (cosA > 0.25) {
      drawStaffDoorLeafDetails(
        ctx,
        d.x,
        d.y,
        leafW,
        d.h,
        Math.min(1, (cosA - 0.2) * 1.4),
      );
    }
    ctx.restore();
  } else {
    // Edge-on door slab thickness
    ctx.fillStyle = '#a37548';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(d.x - 4, d.y + 4, 8, d.h - 4);
    ctx.strokeRect(d.x - 4, d.y + 4, 8, d.h - 4);
  }

  // Hanging "Staff Only" plaque above frame
  drawStaffOnlySignPlaque(ctx, d.x + d.w * 0.5, d.y - 24, 1, 1, false);

  // Fluttering golden-pink flag-cloth scrap tucked at the right frame
  drawFlutteringFlagScrap(
    ctx,
    d.x + d.w + 4,
    d.y + 62,
    '#f7b2c9',
    '#ffe588',
    'right',
    time,
    crownFound,
    '#f7c948',
  );

  // Gentle inviting "ENTER ↑" label ONLY once fully open!
  if (reveal.stage === 'open') {
    const bob = Math.sin(time * 4.5) * 4;
    ctx.fillStyle = '#c94c78';
    ctx.font = `700 14px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.fillText('ENTER ↑', d.x + d.w * 0.5, d.y - 54 + bob);
  }

  ctx.restore();
}

export function drawDressingRoom(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  candleLitTimers: number[],
  portraitGrinTimer: number,
  hasCrownFlag: boolean,
  time: number,
  mirrorPortal?: MirrorPortalDrawState,
) {
  const r = L4_DRESSING_ROOM;
  ctx.save();

  ctx.fillStyle = 'rgba(42, 26, 36, 0.68)';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Outer gilded backstage wall frame
  ctx.fillStyle = '#b3824f';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(r.x - 14, r.y - 12, r.w + 28, r.h + 26, 34);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 46, 24);
  ctx.clip();

  // Warm backstage cream & pastel-pink striped wallpaper drawn in uneven graphite pencil lines!
  ctx.fillStyle = '#fff5e3';
  ctx.fillRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 50);
  const stripeW = 48;
  for (let sx = r.innerLeft - 10; sx < r.innerRight + 10; sx += stripeW) {
    if (Math.floor((sx - r.innerLeft) / stripeW) % 2 === 0) {
      ctx.fillStyle = '#fad8e4';
      ctx.fillRect(sx, r.ceilingY - 8, stripeW, r.floorY - r.ceilingY + 12);
    }
    ctx.strokeStyle = 'rgba(92, 68, 72, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx, r.ceilingY - 8);
    ctx.lineTo(sx + sboil(time, sx, 0.6), r.floorY);
    ctx.stroke();
  }

  // Cute burgundy curtain swags at top corners
  ctx.fillStyle = '#c4667e';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(r.innerLeft - 10, r.ceilingY - 10);
  ctx.quadraticCurveTo(r.innerLeft + 110, r.ceilingY + 56, r.innerLeft + 220, r.ceilingY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(r.innerRight + 10, r.ceilingY - 10);
  ctx.quadraticCurveTo(r.innerRight - 110, r.ceilingY + 56, r.innerRight - 220, r.ceilingY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Room title placard
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(688 - 150, r.ceilingY - 6, 300, 34, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8c3354';
  ctx.font = `700 17px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("Captain Cake's Dressing Room", 688, r.ceilingY + 12);

  // Wooden floorboards
  ctx.fillStyle = '#c49663';
  ctx.fillRect(r.innerLeft - 12, r.floorY, r.innerRight - r.innerLeft + 24, 52);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r.innerLeft - 12, r.floorY);
  ctx.lineTo(r.innerRight + 12, r.floorY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(65, 45, 28, 0.28)';
  ctx.lineWidth = 1.8;
  for (let fx = r.innerLeft + 34; fx < r.innerRight; fx += 78) {
    ctx.beginPath();
    ctx.moveTo(fx, r.floorY);
    ctx.lineTo(fx - 12, r.floorY + 46);
    ctx.stroke();
  }

  // Exit Door back to Bakery Victory screen
  ctx.fillStyle = '#e5f2f8';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(r.innerLeft, r.floorY - 134, 62, 134, [28, 28, 0, 0]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 13px ${THEME.fontDisplay}`;
  ctx.fillText('← Bakery', r.innerLeft + 32, r.floorY - 148);

  // Glowing hand-sketched Vanity Mirror with double-stroke pencil wooden frame,
  // bulb lights, and (once Crown Flag is collected/activated) the shimmering World 2 City Skyline portal!
  const mx = L4_VANITY_MIRROR.x;
  const my = L4_VANITY_MIRROR.y;
  const mw = L4_VANITY_MIRROR.w;
  const mh = L4_VANITY_MIRROR.h;
  const mcx = mx + mw * 0.5;
  const mcy = my + mh * 0.5;
  const portalActive = Boolean(mirrorPortal?.active ?? hasCrownFlag);
  const proximity = Math.max(0, Math.min(1, mirrorPortal?.proximity ?? 0));
  const rippleP = Math.max(0, Math.min(1, mirrorPortal?.rippleProgress ?? 0));

  // Soft inviting outer halo once the City Skyline portal wakes up!
  if (portalActive) {
    const auraR = 138 + proximity * 26 + Math.sin(time * 3.8) * 6;
    const aura = ctx.createRadialGradient(mcx, mcy, 38, mcx, mcy, auraR);
    aura.addColorStop(0, `rgba(182, 224, 248, ${0.42 + proximity * 0.2})`);
    aura.addColorStop(0.65, `rgba(255, 234, 152, ${0.18 + proximity * 0.14})`);
    aura.addColorStop(1, 'rgba(182, 224, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(mcx, mcy, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer wooden mirror frame (double-stroke slightly uneven sketchbook pencil lines)
  const boil = sboil(time, 42, 0.85);
  ctx.fillStyle = '#d4a16a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(mx - 14, my - 14, mw + 28, mh + 28, 22);
  ctx.fill();
  ctx.stroke();

  // Second loose hand-drawn outer graphite pass
  ctx.save();
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(mx - 16 + boil * 0.5, my - 12 - boil * 0.4, mw + 30, mh + 25, 23);
  ctx.stroke();
  ctx.restore();

  // Subtle wood grain pencil hatch ticks on frame
  ctx.save();
  ctx.strokeStyle = 'rgba(92, 58, 28, 0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const gy = my + 24 + i * 44;
    ctx.beginPath();
    ctx.moveTo(mx - 11, gy);
    ctx.lineTo(mx - 4, gy + 12);
    ctx.moveTo(mx + mw + 4, gy + 6);
    ctx.lineTo(mx + mw + 11, gy - 6);
    ctx.stroke();
  }
  ctx.restore();

  // Clipped Mirror Glass Pane
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 14);
  ctx.clip();

  if (portalActive) {
    // Hand-drawn World 2 City Skyline reflection with gentle horizontal sine wobble!
    const wobbleAmp = 1.35 + proximity * 2.1 + rippleP * 9.5;
    const wobbleFreq = 0.055 + rippleP * 0.04;
    drawCitySkylineScene(ctx, mx, my, mw, mh, time, {
      wobbleAmp,
      wobbleFreq,
      isReflection: true,
      horizonRatio: 0.85,
    });

    // Subtle glass sheen & cool reflective tint wash
    const tint = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
    tint.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    tint.addColorStop(0.5, 'rgba(165, 218, 245, 0.06)');
    tint.addColorStop(1, 'rgba(255, 244, 210, 0.14)');
    ctx.fillStyle = tint;
    ctx.fillRect(mx, my, mw, mh);

    // Expanding concentric wavy hand-sketched water-ripple rings inside the glass!
    if (rippleP > 0) {
      for (let i = 0; i < 5; i++) {
        const localP = Math.max(0, rippleP * 1.45 - i * 0.18);
        if (localP <= 0 || localP > 1.2) continue;
        const rr = localP * (Math.hypot(mw, mh) * 0.65);
        const alpha = Math.max(0, (1 - localP * 0.72) * 0.92);
        drawWavyRippleRing(
          ctx,
          mcx,
          mcy,
          rr,
          time,
          i * 1.3,
          i % 2 === 0
            ? `rgba(255, 255, 255, ${alpha})`
            : `rgba(56, 132, 178, ${alpha * 0.82})`,
          3.2 - i * 0.35,
        );
      }
      // Ink accent wave ring right around splash core
      drawWavyRippleRing(
        ctx,
        mcx,
        mcy,
        8 + rippleP * 54,
        time,
        3.7,
        `rgba(45, 40, 34, ${Math.max(0, 0.6 - rippleP * 0.55)})`,
        2.0,
      );
    } else if (proximity > 0.08) {
      // Soft anticipatory shimmer ripple inside glass as hero walks near
      const pulseR = ((time * 28) % 68) + 12;
      drawWavyRippleRing(
        ctx,
        mcx,
        mcy + 18,
        pulseR,
        time,
        0.9,
        `rgba(255, 255, 255, ${Math.max(0, (1 - pulseR / 80) * 0.45 * proximity)})`,
        2.0,
      );
    }
  } else {
    // Classic cozy unactivated mirror glass before Crown Flag is collected
    ctx.fillStyle = '#dff0f7';
    ctx.fillRect(mx, my, mw, mh);
    // Faint whisper of a future skyline silhouette inside glass
    ctx.fillStyle = 'rgba(130, 165, 188, 0.16)';
    ctx.fillRect(mx + 12, my + 126, 28, 72);
    ctx.fillRect(mx + 44, my + 104, 34, 94);
    ctx.fillRect(mx + 84, my + 118, 26, 80);
    ctx.fillRect(mx + 116, my + 98, 32, 100);
  }

  // Diagonal sketchbook glass shine streak
  ctx.strokeStyle = portalActive
    ? 'rgba(255, 255, 255, 0.42)'
    : 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(mx + 20, my + 24);
  ctx.lineTo(mx + 74, my + 120);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx + 38, my + 16);
  ctx.lineTo(mx + 64, my + 62);
  ctx.stroke();

  ctx.restore(); // end mirror pane clip

  // Double-stroke inner mirror glass rim
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 14);
  ctx.stroke();

  // Little round pulsing vanity bulbs around the mirror frame!
  const bulbPts: Array<[number, number]> = [];
  for (let i = 0; i < 4; i++) {
    bulbPts.push([mx + 16 + i * 42, my - 7]);
    bulbPts.push([mx + 16 + i * 42, my + mh + 7]);
  }
  for (let i = 1; i < 4; i++) {
    bulbPts.push([mx - 7, my + i * 49]);
    bulbPts.push([mx + mw + 7, my + i * 49]);
  }
  for (let i = 0; i < bulbPts.length; i++) {
    const [bx, by] = bulbPts[i];
    const pulse = (portalActive ? 0.85 : 0.72) + Math.sin(time * (portalActive ? 5.6 : 4) + i * 0.8) * 0.2;
    const g = ctx.createRadialGradient(bx, by, 1, bx, by, portalActive ? 17 : 14);
    g.addColorStop(0, `rgba(255, 232, 136, ${0.78 * pulse})`);
    g.addColorStop(1, 'rgba(255, 232, 136, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, portalActive ? 17 : 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5c2';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Tiny sparkling splash doodles when rippling OR delicate floating sparkles + "Jump in!" cue when nearby!
  if (portalActive && rippleP > 0 && rippleP < 0.85) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rippleP * 0.8;
      const dist = 56 + rippleP * 86;
      const sx = mcx + Math.cos(a) * dist;
      const sy = mcy + Math.sin(a) * dist;
      const sr = 6 + (1 - rippleP) * 5;
      ctx.strokeStyle = i % 2 === 0 ? '#6ab7e0' : '#f7c948';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx - sr, sy);
      ctx.lineTo(sx + sr, sy);
      ctx.moveTo(sx, sy - sr);
      ctx.lineTo(sx, sy + sr);
      ctx.stroke();
    }
  } else if (portalActive && proximity > 0.1) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, proximity * 1.15);

    // Delicate floating sparkles around the glass frame
    const sparkleSpots = [
      [mx - 24, my + 24],
      [mx + mw + 24, my + 34],
      [mx - 20, my + mh - 36],
      [mx + mw + 22, my + mh - 28],
    ];
    for (let i = 0; i < sparkleSpots.length; i++) {
      const [sx, sy] = sparkleSpots[i];
      const bob = Math.sin(time * 4.2 + i * 1.8) * 5;
      const r = 5 + Math.sin(time * 6 + i * 2.1) * 2;
      ctx.strokeStyle = i % 2 === 0 ? '#f0b829' : '#6ab7e0';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx - r, sy + bob);
      ctx.lineTo(sx + r, sy + bob);
      ctx.moveTo(sx, sy + bob - r);
      ctx.lineTo(sx, sy + bob + r);
      ctx.stroke();
    }

    // Faint upward curved pencil arrow + tiny "Jump in!" ink label above the frame
    const arrowBob = Math.sin(time * 5.0) * 4;
    ctx.strokeStyle = '#3b4f6b';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mcx - 10, my - 24 + arrowBob);
    ctx.quadraticCurveTo(mcx - 16, my - 42 + arrowBob, mcx - 2, my - 52 + arrowBob);
    ctx.stroke();
    // Little hand-drawn arrowhead pointing into the mirror
    ctx.beginPath();
    ctx.moveTo(mcx - 16, my - 30 + arrowBob);
    ctx.lineTo(mcx - 10, my - 23 + arrowBob);
    ctx.lineTo(mcx - 4, my - 32 + arrowBob);
    ctx.stroke();

    // Cozy ink label pill "Jump in!"
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(mcx - 42, my - 82 + arrowBob, 84, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2d4b6e';
    ctx.font = `700 13px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Jump in!', mcx, my - 69 + arrowBob);

    ctx.restore();
  }

  // Rack of spare striped birthday candles (wiggle & sparkle when player passes!)
  ctx.fillStyle = '#a67a4e';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(338, r.floorY - 26, 214, 26, 6);
  ctx.fill();
  ctx.stroke();

  const candleColors = ['#f799b5', '#8fd1ea', '#f7d16a', '#a3d99c', '#c3a8e6'];
  for (let i = 0; i < r.candles.length; i++) {
    const cx = r.candles[i];
    const lit = (candleLitTimers[i] ?? 0) > 0;
    const wiggle = lit ? Math.sin(time * 18 + i) * 0.14 : 0;

    ctx.save();
    ctx.translate(cx, r.floorY - 24);
    ctx.rotate(wiggle);

    // Tall striped candle stick
    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-7, -58, 14, 58);
    ctx.strokeRect(-7, -58, 14, 58);
    ctx.strokeStyle = candleColors[i];
    ctx.lineWidth = 4;
    for (let sy = -48; sy <= -10; sy += 16) {
      ctx.beginPath();
      ctx.moveTo(-6, sy);
      ctx.lineTo(6, sy + 6);
      ctx.stroke();
    }

    // Wick
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -58);
    ctx.lineTo(0, -66);
    ctx.stroke();

    // Glowing fluttering flame (brighter & taller when passed!)
    const fScale = lit ? 1.38 + Math.sin(time * 22 + i) * 0.18 : 0.72;
    const fg = ctx.createRadialGradient(0, -73, 2, 0, -73, lit ? 26 : 12);
    fg.addColorStop(0, lit ? 'rgba(255, 226, 98, 0.92)' : 'rgba(255, 226, 98, 0.45)');
    fg.addColorStop(1, 'rgba(255, 226, 98, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, -73, lit ? 26 : 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = lit ? '#ff9d2e' : '#ffd26b';
    ctx.beginPath();
    ctx.ellipse(0, -73, 5 * fScale, 9 * fScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.ellipse(0, -71, 2.5 * fScale, 4.5 * fScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Framed Silly Portrait of Captain Cake (wobbles eyes & flips into goofy grin!)
  const pr = r.portraitRect;
  const grinning = portraitGrinTimer > 0;
  ctx.save();
  ctx.fillStyle = '#d4a16a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(pr.x - 10, pr.y - 10, pr.w + 20, pr.h + 20, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff9ee';
  ctx.beginPath();
  ctx.roundRect(pr.x, pr.y, pr.w, pr.h, 6);
  ctx.fill();
  ctx.stroke();

  const pcx = pr.x + pr.w * 0.5;
  const pcy = pr.y + pr.h * 0.56;
  ctx.translate(pcx, pcy);
  if (grinning) {
    ctx.rotate(Math.sin(time * 16) * 0.06);
  }

  // Three silly sketched cake tiers
  ctx.fillStyle = '#f7d2df';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.fillRect(-42, 16, 84, 34);
  ctx.strokeRect(-42, 16, 84, 34);
  ctx.fillStyle = '#fff0cf';
  ctx.fillRect(-30, -24, 60, 40);
  ctx.strokeRect(-30, -24, 60, 40);
  ctx.fillStyle = '#f7c5d8';
  ctx.fillRect(-18, -48, 36, 24);
  ctx.strokeRect(-18, -48, 36, 24);
  // Crooked little candle on top
  ctx.fillStyle = '#ffe588';
  ctx.fillRect(-3, -64, 6, 16);
  ctx.strokeRect(-3, -64, 6, 16);

  // Cute jaunty red bow-tie on bottom tier
  ctx.fillStyle = '#df453b';
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(-14, 18);
  ctx.lineTo(-14, 34);
  ctx.closePath();
  ctx.moveTo(0, 26);
  ctx.lineTo(14, 18);
  ctx.lineTo(14, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Googly wobbling eyes (wink when grinning!)
  const eyeWob = grinning ? Math.sin(time * 22) * 3 : 0;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-11, -8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = THEME.ink;
  ctx.beginPath();
  ctx.arc(-11 + eyeWob * 0.5, -8, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (grinning) {
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(5, -8);
    ctx.quadraticCurveTo(11, -13, 17, -8);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(11, -8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = THEME.ink;
    ctx.beginPath();
    ctx.arc(11, -8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Jaunty curled mustache
  ctx.strokeStyle = '#3b2c24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-12, -2, -18, 5);
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(12, -2, 18, 5);
  ctx.stroke();

  // Crooked-tooth goofy grin flips open when player hops/walks beneath!
  if (grinning) {
    ctx.fillStyle = '#d9534f';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 8, 12, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Tiny funny crooked tooth
    ctx.fillStyle = '#fff';
    ctx.fillRect(-4, 8, 6, 6);
  }
  ctx.restore();

  // Cute wooden nameplate under portrait
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(pcx - 56, pr.y + pr.h + 14, 112, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 11px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(grinning ? 'HEE HEE!' : 'Capt. Cake', pcx, pr.y + pr.h + 26);

  // Frosting pedestal / dressing table holding the Crown Flag!
  const tr = r.tableRect;
  ctx.fillStyle = '#f8e6d0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(tr.x, tr.y, tr.w, tr.h, [14, 14, 4, 4]);
  ctx.fill();
  ctx.stroke();
  // Pastel frosting drip runner across top of dressing table
  ctx.fillStyle = '#f7c2d4';
  ctx.beginPath();
  ctx.moveTo(tr.x + 2, tr.y + 2);
  ctx.lineTo(tr.x + tr.w - 2, tr.y + 2);
  ctx.lineTo(tr.x + tr.w - 2, tr.y + 18);
  for (let x = tr.x + tr.w - 14; x > tr.x + 6; x -= 26) {
    ctx.quadraticCurveTo(x, tr.y + 30, x - 13, tr.y + 18);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!hasCrownFlag) {
    drawFoldedCustomFlag(
      ctx,
      r.flagX,
      r.flagY,
      '#d99b18',
      '#f7b2c9',
      'rgba(255, 220, 128, 0.85)',
      time,
      () => drawSketchCrownEmblem(ctx, 3, 2, 1.02),
    );
  }

  ctx.restore();

  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 46, 24);
  ctx.stroke();

  ctx.restore();
}
