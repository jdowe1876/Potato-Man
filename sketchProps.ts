import {THEME} from './constants';
import {
  AppleTreeDef,
  CheckpointDef,
  getLevel2HillY,
  RootArchDef,
  SketchSignDef,
  WaterZoneDef,
} from './levelData';

// Small deterministic wobble so procedural props share Samuel's hand-sketched pencil-boil feel
function boil(time: number, seed: number, amp = 1.4): number {
  return Math.sin(Math.floor(time * 6) * 2.17 + seed * 4.31) * amp;
}

// ============================================================================
// LEVEL 1: Distant Hand-Drawn Bakery on the Horizon (parallax doodle)
// ============================================================================
export function drawHorizonBakery(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  worldWidth: number,
  groundY: number,
  canvasWidth: number,
  time: number,
) {
  // Drifts gently in the distance as player journeys rightward toward the bakery
  const progress = Math.max(0, Math.min(1, cameraX / Math.max(1, worldWidth - canvasWidth)));
  const bx = canvasWidth * 0.78 - progress * 190 + (cameraX === 0 ? 40 : 0);
  const by = groundY - 122;

  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.translate(bx, by);
  ctx.strokeStyle = 'rgba(72, 64, 56, 0.72)';
  ctx.fillStyle = '#f6ebd4';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft distant hill silhouette under the bakery
  ctx.beginPath();
  ctx.moveTo(-160, 125);
  ctx.quadraticCurveTo(-40, 62, 60, 82);
  ctx.quadraticCurveTo(150, 98, 240, 125);
  ctx.closePath();
  ctx.fillStyle = 'rgba(170, 198, 152, 0.45)';
  ctx.fill();
  ctx.stroke();

  // Chimney + cute curling smoke puffs
  ctx.fillStyle = '#dfd0b8';
  ctx.beginPath();
  ctx.rect(42, -56, 22, 48);
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < 3; i++) {
    const py = -70 - ((time * 16 + i * 26) % 72);
    const px = 54 + Math.sin(time * 2 + i * 1.9) * 10 + i * 5;
    const r = Math.max(2, 7 + i * 2.2);
    ctx.save();
    ctx.globalAlpha = Math.max(0.1, 0.48 - ((time * 16 + i * 26) % 72) / 145);
    ctx.fillStyle = '#fff9ee';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Bakery main cottage body
  ctx.fillStyle = '#f9eed7';
  ctx.beginPath();
  ctx.roundRect(-58, -12, 132, 92, 6);
  ctx.fill();
  ctx.stroke();

  // Pitched pastel-coral roof
  ctx.fillStyle = 'rgba(228, 150, 140, 0.58)';
  ctx.beginPath();
  ctx.moveTo(-72, -6);
  ctx.lineTo(8, -62 + boil(time, 2, 0.8));
  ctx.lineTo(88, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Striped awning
  ctx.fillStyle = 'rgba(244, 180, 196, 0.72)';
  ctx.beginPath();
  ctx.rect(-46, 26, 108, 16);
  ctx.fill();
  ctx.stroke();
  for (let i = -30; i < 58; i += 20) {
    ctx.beginPath();
    ctx.moveTo(i, 26);
    ctx.lineTo(i - 2, 42);
    ctx.stroke();
  }

  // Arched bakery door + windows
  ctx.fillStyle = '#d2a274';
  ctx.beginPath();
  ctx.roundRect(-8, 42, 32, 38, [16, 16, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dcebf2';
  ctx.beginPath();
  ctx.rect(-38, 48, 20, 18);
  ctx.rect(34, 48, 20, 18);
  ctx.fill();
  ctx.stroke();

  // Cute tiny signboard reading "BAKERY"
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.roundRect(-30, 0, 76, 20, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(65, 52, 40, 0.78)';
  ctx.font = `700 11px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAKERY', 8, 11);

  ctx.restore();
}

// ============================================================================
// LEVEL 1 & 3: Shallow Creek / Safe Flour Dip
// ============================================================================
export function drawShallowCreek(
  ctx: CanvasRenderingContext2D,
  wz: WaterZoneDef,
  cameraX: number,
  groundY: number,
  canvasWidth: number,
  time: number,
) {
  const sx = wz.x - cameraX;
  if (sx + wz.w < -60 || sx > canvasWidth + 60) return;

  ctx.save();
  const isWater = wz.surfaceY < wz.bedY;

  // Low walkable earth banks & basin
  ctx.beginPath();
  ctx.moveTo(sx - 6, groundY);
  ctx.lineTo(sx + 38, wz.bedY);
  ctx.lineTo(sx + wz.w - 38, wz.bedY);
  ctx.lineTo(sx + wz.w + 6, groundY);
  ctx.lineTo(sx + wz.w + 6, groundY + 190);
  ctx.lineTo(sx - 6, groundY + 190);
  ctx.closePath();
  ctx.fillStyle = isWater ? '#b48f60' : '#d2bc9a';
  ctx.fill();

  if (isWater) {
    // Soft colored-pencil blue shallow creek water
    ctx.beginPath();
    ctx.moveTo(sx + 10, wz.surfaceY);
    const waveStep = 36;
    for (let x = 10; x <= wz.w - 10; x += waveStep) {
      const wy = wz.surfaceY + Math.sin(time * 3.4 + (wz.x + x) * 0.04) * 3.2;
      ctx.lineTo(sx + x, wy);
    }
    ctx.lineTo(sx + wz.w - 10, wz.bedY + 4);
    ctx.lineTo(sx + 10, wz.bedY + 4);
    ctx.closePath();
    ctx.fillStyle = 'rgba(132, 198, 232, 0.72)';
    ctx.fill();

    // Animated hand-drawn pencil water ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const rx = sx + 55 + ((i * 88 + time * 26) % Math.max(80, wz.w - 110));
      const ry = wz.surfaceY + 14 + (i % 2) * 16;
      ctx.beginPath();
      ctx.moveTo(rx - 18, ry);
      ctx.quadraticCurveTo(rx, ry - 4, rx + 18, ry);
      ctx.stroke();
    }

    // Crisp graphite wave top line
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx + 12, wz.surfaceY);
    for (let x = 12; x <= wz.w - 12; x += waveStep) {
      const wy = wz.surfaceY + Math.sin(time * 3.4 + (wz.x + x) * 0.04) * 3.2;
      ctx.lineTo(sx + x, wy);
    }
    ctx.stroke();

    // Cute stepping stones resting on creekbed
    ctx.fillStyle = '#c4beb2';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      const px = sx + 78 + i * ((wz.w - 156) / 4);
      ctx.beginPath();
      ctx.ellipse(px, wz.bedY - 2, 18 + (i % 2) * 5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Flour-dusted soft dip under dough platform (Level 3)
    ctx.fillStyle = '#fff9ee';
    ctx.beginPath();
    ctx.moveTo(sx + 26, wz.bedY);
    ctx.lineTo(sx + wz.w - 26, wz.bedY);
    ctx.lineTo(sx + wz.w - 26, wz.bedY + 16);
    ctx.lineTo(sx + 26, wz.bedY + 16);
    ctx.closePath();
    ctx.fill();
  }

  // Graphite basin contour
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx - 2, groundY + 1);
  ctx.lineTo(sx + 38, wz.bedY);
  ctx.lineTo(sx + wz.w - 38, wz.bedY);
  ctx.lineTo(sx + wz.w + 2, groundY + 1);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// LEVEL 1: Charming Hand-Drawn Little Wooden Bridge
// ============================================================================
export function drawWoodenBridge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  groundY: number,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = x - cameraX;
  if (sx + w < -60 || sx > canvasWidth + 60) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Wooden support pilings descending into streamlet
  ctx.fillStyle = '#9a6f46';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  const posts = [sx + 24, sx + w * 0.28, sx + w * 0.5, sx + w * 0.72, sx + w - 24];
  for (const px of posts) {
    ctx.fillRect(px - 7, y + 18, 14, groundY - y + 48);
    ctx.strokeRect(px - 7, y + 18, 14, groundY - y + 48);
  }

  // Rope handrail curves behind planks
  ctx.strokeStyle = '#c8a66c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i < posts.length - 1; i++) {
    const a = posts[i];
    const b = posts[i + 1];
    ctx.moveTo(a, y - 34);
    ctx.quadraticCurveTo((a + b) / 2, y - 18, b, y - 34);
  }
  ctx.stroke();

  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < posts.length - 1; i++) {
    const a = posts[i];
    const b = posts[i + 1];
    ctx.moveTo(a, y - 34);
    ctx.quadraticCurveTo((a + b) / 2, y - 18, b, y - 34);
  }
  ctx.stroke();

  // Railing upright posts
  ctx.fillStyle = '#b98856';
  for (const px of posts) {
    ctx.beginPath();
    ctx.roundRect(px - 8, y - 48, 16, 56, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Center tiny swinging lantern doodle
  const lx = sx + w * 0.5;
  const swing = Math.sin(time * 2.4) * 0.14;
  ctx.save();
  ctx.translate(lx, y - 34);
  ctx.rotate(swing);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffe28a';
  ctx.beginPath();
  ctx.roundRect(-6, 12, 12, 14, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Timber deck beam
  ctx.fillStyle = '#bc8953';
  ctx.beginPath();
  ctx.roundRect(sx - 6, y, w + 12, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Individual sketched wooden plank notches
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  for (let px = sx + 22; px < sx + w - 12; px += 28) {
    ctx.beginPath();
    ctx.moveTo(px, y + 2);
    ctx.lineTo(px + boil(time, px, 0.5), y + 22);
    ctx.stroke();
  }

  // Slight arched wooden lip on left & right banks
  ctx.fillStyle = '#a47342';
  ctx.beginPath();
  ctx.moveTo(sx - 24, groundY + 2);
  ctx.lineTo(sx + 6, y + 2);
  ctx.lineTo(sx + 6, y + 22);
  ctx.lineTo(sx - 24, groundY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(sx + w + 24, groundY + 2);
  ctx.lineTo(sx + w - 6, y + 2);
  ctx.lineTo(sx + w - 6, y + 22);
  ctx.lineTo(sx + w + 24, groundY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// LEVEL 2: Giant Hand-Drawn Apple Trees
// ============================================================================
export function drawAppleTree(
  ctx: CanvasRenderingContext2D,
  tree: AppleTreeDef,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = tree.x - cameraX;
  if (sx + tree.canopyRadius + 60 < -40 || sx - tree.canopyRadius - 60 > canvasWidth + 40) {
    return;
  }

  const baseGroundY = getLevel2HillY(tree.x);
  const topY = baseGroundY - tree.height;
  const sway = Math.sin(time * 1.15 + tree.seed) * 4;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tall sketchy wooden trunk widening slightly at roots
  ctx.fillStyle = '#b4875a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx - tree.trunkW * 0.68, baseGroundY + 18);
  ctx.quadraticCurveTo(sx - tree.trunkW * 0.42, baseGroundY - tree.height * 0.4, sx - tree.trunkW * 0.36, topY + 60);
  ctx.lineTo(sx + tree.trunkW * 0.36, topY + 60);
  ctx.quadraticCurveTo(sx + tree.trunkW * 0.42, baseGroundY - tree.height * 0.4, sx + tree.trunkW * 0.68, baseGroundY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pencil bark hatch marks
  ctx.strokeStyle = 'rgba(58, 44, 30, 0.35)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 6; i++) {
    const by = baseGroundY - 45 - i * ((tree.height - 130) / 5);
    const bx = sx + ((i % 2 === 0 ? -1 : 1) * tree.trunkW * 0.16);
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 2, by - 28);
    ctx.stroke();
  }

  // Layered green colored-pencil canopy puffs
  const r = tree.canopyRadius;
  const cy = topY + r * 0.32;
  const lobes = tree.isWidest
    ? [
        {ox: -r * 0.68, oy: 24, rad: r * 0.42, col: '#86ab68'},
        {ox: r * 0.68, oy: 28, rad: r * 0.4, col: '#86ab68'},
        {ox: -r * 0.34, oy: -28, rad: r * 0.46, col: '#95bd74'},
        {ox: r * 0.34, oy: -22, rad: r * 0.46, col: '#95bd74'},
        {ox: 0, oy: -62, rad: r * 0.42, col: '#a4ca80'},
        {ox: 0, oy: 12, rad: r * 0.48, col: '#8fb56f'},
      ]
    : [
        {ox: -r * 0.52, oy: 20, rad: r * 0.5, col: '#86ab68'},
        {ox: r * 0.5, oy: 16, rad: r * 0.48, col: '#86ab68'},
        {ox: -r * 0.18, oy: -38, rad: r * 0.54, col: '#95bd74'},
        {ox: r * 0.22, oy: -24, rad: r * 0.46, col: '#a2c97e'},
      ];

  ctx.strokeStyle = 'rgba(45, 40, 34, 0.85)';
  ctx.lineWidth = 2.8;
  for (const lb of lobes) {
    ctx.fillStyle = lb.col;
    ctx.beginPath();
    ctx.arc(sx + lb.ox + sway * 0.5, cy + lb.oy, Math.max(0, lb.rad), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Colored-pencil scribble texture arcs inside canopy
  ctx.strokeStyle = 'rgba(68, 102, 48, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const ax = sx + Math.sin(tree.seed + i * 2.1) * r * 0.48 + sway * 0.4;
    const ay = cy + Math.cos(tree.seed + i * 1.7) * r * 0.24;
    ctx.beginPath();
    ctx.arc(ax, ay, 18, 0.4, 2.3);
    ctx.stroke();
  }

  // Cute dotted red apples tucked across canopy!
  for (let i = 0; i < tree.appleCount; i++) {
    const ang = tree.seed + i * 1.65;
    const dist = r * (0.28 + (i % 3) * 0.18);
    const ax = sx + Math.cos(ang) * dist * (tree.isWidest ? 1.25 : 0.95) + sway * 0.5;
    const ay = cy + Math.sin(ang) * dist * 0.45 + (i % 2) * 14;
    ctx.fillStyle = '#e86157';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(ax, ay, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little apple shine dot + stem
    ctx.fillStyle = '#fff5ee';
    ctx.beginPath();
    ctx.arc(ax - 2.6, ay - 2.6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ax, ay - 8.5);
    ctx.lineTo(ax + 2, ay - 13);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// LEVEL 2: Sketchy Tree Branch Platform
// ============================================================================
export function drawBranchPlatform(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = x - cameraX;
  if (sx + w < -60 || sx > canvasWidth + 60) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = '#a67a4e';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;

  ctx.beginPath();
  ctx.roundRect(sx, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Flat top mossy/sunlit bark highlight so landing surface reads immediately!
  ctx.fillStyle = '#92b66c';
  ctx.beginPath();
  ctx.roundRect(sx + 6, y + 1, w - 12, 8, 5);
  ctx.fill();

  // Cute twig sprouts at both branch tips
  for (const dir of [-1, 1]) {
    const tx = dir === -1 ? sx + 10 : sx + w - 10;
    ctx.beginPath();
    ctx.moveTo(tx, y + h * 0.5);
    ctx.lineTo(tx + dir * 20, y - 6);
    ctx.stroke();
    ctx.fillStyle = '#89b465';
    ctx.beginPath();
    ctx.ellipse(tx + dir * 24, y - 9, 9, 5, dir * -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// LEVEL 2: Bouncy Leaf Platform (springs hero up onto overhead branch!)
// ============================================================================
export function drawBouncyLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  squish: number,
  cameraX: number,
  canvasWidth: number,
  time: number,
  baseGroundY?: number,
) {
  const sx = x - cameraX;
  if (sx + w < -60 || sx > canvasWidth + 60) return;

  const groundY = baseGroundY ?? getLevel2HillY(x + w / 2);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Springy curved stem anchoring leaf to orchard floor
  ctx.strokeStyle = '#5a7d44';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(sx + w * 0.5, groundY + 4);
  ctx.quadraticCurveTo(sx + w * 0.42, y + 26 + squish, sx + w * 0.5, y + 14 + squish);
  ctx.stroke();

  ctx.translate(sx + w * 0.5, y + 12 + squish);
  const scaleX = 1 + squish * 0.012;
  const scaleY = Math.max(0.65, 1 - squish * 0.018);
  ctx.scale(scaleX, scaleY);

  // Big bright hand-drawn leaf cushion
  ctx.fillStyle = '#7ec25d';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, 0);
  ctx.quadraticCurveTo(0, -24, w * 0.52, -2);
  ctx.quadraticCurveTo(0, 26, -w * 0.52, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center leaf rib & veins
  ctx.strokeStyle = '#4c8035';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, 0);
  ctx.quadraticCurveTo(0, -2, w * 0.42, -1);
  ctx.stroke();

  // Tiny bobbing "BOING ↑" arrow shimmer inviting players to hop on
  const arrowY = -30 + Math.sin(time * 5.2) * 5;
  ctx.strokeStyle = '#4c8035';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, arrowY + 14);
  ctx.lineTo(0, arrowY);
  ctx.moveTo(-7, arrowY + 7);
  ctx.lineTo(0, arrowY);
  ctx.lineTo(7, arrowY + 7);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// LEVEL 2: Winding Root Arches (Lower Route under the widest tree)
// ============================================================================
export function drawRootArch(
  ctx: CanvasRenderingContext2D,
  arch: RootArchDef,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = arch.x - cameraX;
  if (sx + arch.w < -60 || sx > canvasWidth + 60) return;
  const baseLeft = getLevel2HillY(arch.x);
  const baseRight = getLevel2HillY(arch.x + arch.w);

  ctx.save();
  ctx.strokeStyle = '#9c7146';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, baseLeft + 10);
  ctx.quadraticCurveTo(sx + arch.w * 0.5, Math.min(baseLeft, baseRight) - arch.h, sx + arch.w, baseRight + 10);
  ctx.stroke();

  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(sx - 8, baseLeft + 10);
  ctx.quadraticCurveTo(sx + arch.w * 0.5, Math.min(baseLeft, baseRight) - arch.h - 9, sx + arch.w + 8, baseRight + 10);
  ctx.moveTo(sx + 8, baseLeft + 10);
  ctx.quadraticCurveTo(sx + arch.w * 0.5, Math.min(baseLeft, baseRight) - arch.h + 9, sx + arch.w - 8, baseRight + 10);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// LEVEL 2: Dual-Path Signpost ("↑ Cloud / ↓ Roots")
// ============================================================================
export function drawDualPathSign(
  ctx: CanvasRenderingContext2D,
  x: number,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = x - cameraX;
  if (sx < -120 || sx > canvasWidth + 120) return;
  const gy = getLevel2HillY(x);

  ctx.save();
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = '#b4875a';
  ctx.fillRect(sx - 5, gy - 84, 10, 86);
  ctx.strokeRect(sx - 5, gy - 84, 10, 86);

  ctx.fillStyle = '#fff9ea';
  ctx.beginPath();
  ctx.roundRect(sx - 50, gy - 114, 100, 40, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = THEME.ink;
  ctx.font = `700 12px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('↑ Cloud ★', sx, gy - 101);
  ctx.fillText('↓ Roots →', sx, gy - 85);
  ctx.restore();
}

// ============================================================================
// HAND-DRAWN WOODEN SKETCHBOOK SIGN (e.g., "Hold Jump to bounce higher!")
// Parchment-cream/tan placard with uneven graphite border & subtle frame-boil
// ============================================================================
export function drawSketchSign(
  ctx: CanvasRenderingContext2D,
  sign: SketchSignDef,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = sign.x - cameraX;
  if (sx < -220 || sx > canvasWidth + 220) return;

  const gy = sign.groundY;
  const w1 = boil(time, sign.x * 0.03, 1.0);
  const w2 = boil(time, sign.x * 0.07 + 3, 0.9);
  const w3 = boil(time, sign.x * 0.11 + 7, 1.1);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Little pencil grass tufts tucking the wooden post into the ground
  ctx.strokeStyle = '#537342';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(sx - 18, gy + 1);
  ctx.lineTo(sx - 23, gy - 10);
  ctx.moveTo(sx - 9, gy + 1);
  ctx.lineTo(sx - 12, gy - 14);
  ctx.moveTo(sx + 10, gy + 1);
  ctx.lineTo(sx + 13, gy - 12);
  ctx.moveTo(sx + 18, gy + 1);
  ctx.lineTo(sx + 24, gy - 9);
  ctx.stroke();

  // Hand-sketched wooden stake anchored neatly into ground line
  ctx.fillStyle = '#c49663';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(sx - 8, gy + 2);
  ctx.lineTo(sx - 6 + w1 * 0.3, gy - 148);
  ctx.lineTo(sx + 7 + w2 * 0.3, gy - 148);
  ctx.lineTo(sx + 9, gy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wood grain ticks along the stake
  ctx.strokeStyle = 'rgba(72, 52, 30, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(sx - 2, gy - 26);
  ctx.lineTo(sx - 1, gy - 68);
  ctx.moveTo(sx + 2, gy - 54);
  ctx.lineTo(sx + 3, gy - 98);
  ctx.stroke();

  // Angled parchment-cream/tan wooden placard elevated at clear eye level
  const boardW = 208;
  const boardH = 72;
  const boardCenterY = gy - 148;
  const tilt = (sign.tilt ?? -0.04) + boil(time, 5, 0.004);

  ctx.translate(sx, boardCenterY);
  ctx.rotate(tilt);

  // Subtle drop shadow behind signboard
  ctx.fillStyle = 'rgba(45, 40, 34, 0.16)';
  ctx.beginPath();
  ctx.roundRect(-boardW / 2 + 4, -boardH / 2 + 5, boardW, boardH, 11);
  ctx.fill();

  // Warm parchment-cream fill with subtle tan bottom edge
  ctx.fillStyle = '#fcf3dc';
  ctx.beginPath();
  ctx.moveTo(-boardW / 2 + w1, -boardH / 2 + w2);
  ctx.lineTo(boardW / 2 + w2, -boardH / 2 - w1 * 0.6);
  ctx.lineTo(boardW / 2 - w3 * 0.6, boardH / 2 + w1);
  ctx.lineTo(-boardW / 2 - w2 * 0.5, boardH / 2 - w3 * 0.6);
  ctx.closePath();
  ctx.fill();

  // Colored-pencil tan bottom wash strip
  ctx.fillStyle = 'rgba(218, 178, 118, 0.38)';
  ctx.fillRect(-boardW / 2 + 4, boardH / 2 - 14, boardW - 8, 12);

  // Uneven double dark-graphite outline
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(-boardW / 2 + w1, -boardH / 2 + w2);
  ctx.lineTo(boardW / 2 + w2, -boardH / 2 - w1 * 0.6);
  ctx.lineTo(boardW / 2 - w3 * 0.6, boardH / 2 + w1);
  ctx.lineTo(-boardW / 2 - w2 * 0.5, boardH / 2 - w3 * 0.6);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(45, 40, 34, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-boardW / 2 + 6, -boardH / 2 + 6, boardW - 12, boardH - 12, 7);
  ctx.stroke();

  // Two cute tiny graphite nails attaching placard to stake
  ctx.fillStyle = '#5a5248';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.6;
  for (const ny of [-boardH / 2 + 12, boardH / 2 - 12]) {
    ctx.beginPath();
    ctx.arc(0, ny, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Crisp legible dark-graphite hand-lettered text
  ctx.fillStyle = '#241f1a';
  ctx.font = `700 22px ${THEME.fontBody}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = sign.lines;
  if (lines.length === 1) {
    ctx.fillText(lines[0], 0, 1);
  } else {
    const lineGap = 25;
    const startY = -((lines.length - 1) * lineGap) / 2 + 1;
    lines.forEach((line, idx) => {
      ctx.fillText(line, 0, startY + idx * lineGap);
    });
  }

  ctx.restore();
}

// Subtle dashed pencil arc cue pointing from Level 1's fallback bouncy leaf up-left toward the wide smiling cloud
export function drawLeafRetryArcHint(
  ctx: CanvasRenderingContext2D,
  leafCenterX: number,
  leafY: number,
  targetX: number,
  targetY: number,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const lx = leafCenterX - cameraX;
  const tx = targetX - cameraX;
  if (Math.max(lx, tx) < -80 || Math.min(lx, tx) > canvasWidth + 80) return;

  ctx.save();
  ctx.strokeStyle = 'rgba(76, 128, 53, 0.5)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.setLineDash([8, 10]);
  ctx.lineDashOffset = -time * 26;

  const ctrlX = (lx + tx) * 0.5 + 18;
  const ctrlY = Math.min(leafY, targetY) - 72;
  ctx.beginPath();
  ctx.moveTo(lx, leafY - 26);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tx, targetY + 12);
  ctx.stroke();

  // Small arrowhead pointing onto the smiling cloud
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(tx + 12, targetY + 6);
  ctx.lineTo(tx, targetY + 12);
  ctx.lineTo(tx + 6, targetY + 23);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// LEVEL 2 & 3: Checkpoints (Hollow Stump & Flour Mill!)
// ============================================================================
export function drawCheckpointProp(
  ctx: CanvasRenderingContext2D,
  cp: CheckpointDef,
  activated: boolean,
  groundY: number,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = cp.x - cameraX;
  if (sx < -220 || sx > canvasWidth + 220) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (cp.kind === 'hollow_stump') {
    const gy = getLevel2HillY(cp.x);
    // Wide sketched hollow stump
    ctx.fillStyle = '#a97b50';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(sx - 58, gy + 8);
    ctx.quadraticCurveTo(sx - 44, gy - 48, sx - 42, gy - 78);
    ctx.lineTo(sx + 42, gy - 78);
    ctx.quadraticCurveTo(sx + 44, gy - 48, sx + 58, gy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cut wood ring top
    ctx.fillStyle = '#ead4ae';
    ctx.beginPath();
    ctx.ellipse(sx, gy - 78, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark cozy hollow opening
    ctx.fillStyle = '#4e3c2c';
    ctx.beginPath();
    ctx.roundRect(sx - 18, gy - 42, 36, 44, [18, 18, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Checkpoint flag check rising out of stump!
    const rise = activated ? 1 : 0.3;
    ctx.strokeStyle = '#6c4d2d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx + 26, gy - 76);
    ctx.lineTo(sx + 26, gy - 76 - 56 * rise);
    ctx.stroke();

    ctx.fillStyle = activated ? '#7ec25d' : '#f3e8d2';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(sx + 26, gy - 76 - 56 * rise, 38, 24, 5);
    ctx.fill();
    ctx.stroke();
    if (activated) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + 35, gy - 76 - 44 * rise);
      ctx.lineTo(sx + 42, gy - 76 - 37 * rise);
      ctx.lineTo(sx + 54, gy - 76 - 51 * rise);
      ctx.stroke();
    }
  } else {
    // Checkpoint post next to the Giant Flour Mill
    const gy = groundY;
    ctx.strokeStyle = '#6c4d2d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx, gy + 2);
    ctx.lineTo(sx, gy - 110);
    ctx.stroke();

    ctx.fillStyle = activated ? '#7ec25d' : '#fff5df';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(sx, gy - 110, 56, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = activated ? '#fff' : THEME.ink;
    ctx.font = `700 12px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(activated ? 'SAVED!' : 'CHECK', sx + 28, gy - 94);
  }

  if (activated) {
    // Subtle twinkling pencil sparkle
    const sparkY = (cp.kind === 'hollow_stump' ? getLevel2HillY(cp.x) : groundY) - 135;
    ctx.strokeStyle = THEME.starGold;
    ctx.lineWidth = 2.4;
    const pulse = 5 + Math.sin(time * 5) * 2.5;
    ctx.beginPath();
    ctx.moveTo(sx + 28 - pulse, sparkY);
    ctx.lineTo(sx + 28 + pulse, sparkY);
    ctx.moveTo(sx + 28, sparkY - pulse);
    ctx.lineTo(sx + 28, sparkY + pulse);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// LEVEL 3: Big Dramatic Multi-Lobed Hand-Drawn White Flour Puff Cloud!
// ============================================================================
export function drawFlourCloudPuff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  age: number,
  maxAge: number,
  scale: number,
  seed: number,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = x - cameraX;
  if (sx < -260 || sx > canvasWidth + 260) return;

  const t = Math.max(0, Math.min(1, age / Math.max(0.01, maxAge)));
  // Quick billowing pop -> gentle slowing rise high above the flour sack!
  const pop = 1 - Math.pow(1 - Math.min(1, t / 0.22), 3);
  const billow = pop * (0.85 + t * 0.72) * scale;
  const riseY = Math.pow(t, 0.72) * 155 * scale;
  const driftX = Math.sin(t * 4.5 + seed) * 14 * scale;
  const alpha = t < 0.12 ? t / 0.12 : Math.max(0, Math.pow(1 - (t - 0.12) / 0.88, 1.35));
  if (alpha <= 0.01) return;

  const lobes: Array<{ox: number; oy: number; r: number; fill: string}> = [
    {ox: -58, oy: 12, r: 34, fill: '#f7f1e5'},
    {ox: 58, oy: 10, r: 36, fill: '#f7f1e5'},
    {ox: -36, oy: -24, r: 42, fill: '#fffdf8'},
    {ox: 34, oy: -26, r: 40, fill: '#fffdf8'},
    {ox: 0, oy: -46, r: 46, fill: '#ffffff'},
    {ox: -20, oy: 8, r: 44, fill: '#fcf7ec'},
    {ox: 24, oy: 12, r: 42, fill: '#fcf7ec'},
    {ox: 0, oy: -6, r: 52, fill: '#ffffff'},
  ];

  ctx.save();
  ctx.globalAlpha = alpha * 0.94;
  ctx.translate(sx + driftX, y - riseY);
  ctx.scale(billow * (1 + t * 0.18), billow * (1 + t * 0.08));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft outer sketchbook graphite outline around the merged cloud silhouette
  ctx.strokeStyle = 'rgba(72, 64, 54, 0.58)';
  ctx.lineWidth = 4.6;
  for (const lb of lobes) {
    ctx.beginPath();
    ctx.arc(lb.ox, lb.oy, Math.max(0, lb.r), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Thick fluffy creamy-white flour fill over inner borders for a plush cloud look
  for (const lb of lobes) {
    ctx.fillStyle = lb.fill;
    ctx.beginPath();
    ctx.arc(lb.ox, lb.oy, Math.max(0, lb.r), 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle hand-sketched swirl curl lines inside the billowing flour cloud
  ctx.strokeStyle = 'rgba(130, 120, 106, 0.32)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-22, -16, 15, Math.PI * 0.95, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(24, -22, 13, Math.PI * 1.1, Math.PI * 2.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2, 6, 18, Math.PI * 0.1, Math.PI * 0.85);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// LEVEL 3: Plump Tied Flour Sack Platform
// ============================================================================
export function drawFlourSack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  squish: number,
  cameraX: number,
  canvasWidth: number,
) {
  const sx = x - cameraX;
  if (sx + w < -50 || sx > canvasWidth + 50) return;

  ctx.save();
  ctx.translate(sx + w / 2, y + h);
  ctx.scale(1 + squish * 0.01, Math.max(0.84, 1 - squish * 0.015));

  ctx.fillStyle = '#fbf4e4';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h, w, h, [22, 22, 12, 12]);
  ctx.fill();
  ctx.stroke();

  // Soft flat cream stitched top cushion so landing surface is unmistakable
  ctx.fillStyle = '#f2e4c9';
  ctx.beginPath();
  ctx.roundRect(-w * 0.44, -h + 4, w * 0.88, 12, 6);
  ctx.fill();

  // Tied ears on corners
  ctx.fillStyle = '#ebe0c8';
  ctx.beginPath();
  ctx.ellipse(-w * 0.44, -h + 10, 12, 8, -0.5, 0, Math.PI * 2);
  ctx.ellipse(w * 0.44, -h + 10, 12, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute scribbled red bakery stripe + "FLOUR"
  ctx.fillStyle = '#df8d84';
  ctx.fillRect(-w * 0.42, -h * 0.58, w * 0.84, 14);
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 13px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FLOUR', 0, -h * 0.34);

  ctx.restore();
}

// ============================================================================
// LEVEL 3: Slow Bread Conveyor Belt (rolling wheels, tread ticks, bread loaves!)
// ============================================================================
export function drawBreadConveyor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  speed: number,
  groundY: number,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = x - cameraX;
  if (sx + w < -60 || sx > canvasWidth + 60) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Wooden trestle legs under belt down to ground
  ctx.fillStyle = '#a4774c';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.fillRect(sx + 28, y + h - 4, 14, groundY - (y + h) + 6);
  ctx.strokeRect(sx + 28, y + h - 4, 14, groundY - (y + h) + 6);
  ctx.fillRect(sx + w - 42, y + h - 4, 14, groundY - (y + h) + 6);
  ctx.strokeRect(sx + w - 42, y + h - 4, 14, groundY - (y + h) + 6);

  // Dark slate conveyor belt body
  ctx.fillStyle = '#736c62';
  ctx.beginPath();
  ctx.roundRect(sx, y, w, h, h / 2);
  ctx.fill();
  ctx.stroke();

  // Animated rightward tread ticks
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx + 4, y + 3, w - 8, h - 6, (h - 6) / 2);
  ctx.clip();
  ctx.strokeStyle = '#d9d1c5';
  ctx.lineWidth = 3;
  const tickGap = 34;
  const offset = (time * speed * 0.8) % tickGap;
  for (let tx = sx - tickGap + offset; tx < sx + w + tickGap; tx += tickGap) {
    ctx.beginPath();
    ctx.moveTo(tx, y + 8);
    ctx.lineTo(tx + 9, y + h * 0.5);
    ctx.lineTo(tx, y + h - 8);
    ctx.stroke();
  }
  ctx.restore();

  // Rolling wheels inside belt ends & center
  const wheelXs = [sx + 24, sx + w * 0.5, sx + w - 24];
  for (const wx of wheelXs) {
    const wy = y + h * 0.5;
    ctx.fillStyle = '#c8b698';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(wx, wy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const rot = time * (speed / 28);
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(rot) * 10, wy + Math.sin(rot) * 10);
    ctx.lineTo(wx - Math.cos(rot) * 10, wy - Math.sin(rot) * 10);
    ctx.stroke();
  }

  // Cute tiny sketched bread loaves riding gently along the belt (decorative!)
  const loafCount = Math.max(1, Math.floor(w / 170));
  for (let i = 0; i < loafCount; i++) {
    const lx = sx + 22 + ((time * speed * 0.45 + i * (w / loafCount)) % (w - 44));
    ctx.fillStyle = '#dfa964';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx - 15, y - 14, 30, 15, [8, 8, 2, 2]);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx - 6, y - 12);
    ctx.lineTo(lx - 2, y - 6);
    ctx.moveTo(lx + 4, y - 12);
    ctx.lineTo(lx + 8, y - 6);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// LEVEL 3: Rising Dough Platform (soft puffy dough slab)
// ============================================================================
export function drawRisingDough(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  squish: number,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = x - cameraX;
  if (sx + w < -60 || sx > canvasWidth + 60) return;

  ctx.save();
  const puff = Math.sin(time * 3.8) * 2.5;
  ctx.translate(sx + w / 2, y + h * 0.5 + squish * 0.4);
  ctx.scale(1 + puff * 0.01, Math.max(0.86, 1 - squish * 0.012));

  // Soft warm cream dough pillow
  ctx.fillStyle = '#fcecd0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 20);
  ctx.fill();
  ctx.stroke();

  // Subtle flour-dusted highlights & cute dimples
  ctx.fillStyle = '#fff9ee';
  ctx.beginPath();
  ctx.ellipse(-w * 0.22, -h * 0.16, w * 0.18, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.22, -h * 0.16, w * 0.15, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny cheerful sleepy dough face
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-14, 2, 4, Math.PI, 0);
  ctx.arc(14, 2, 4, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 6, 6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// LEVEL 3: Giant Hand-Drawn Flour Mill (with spinning wooden sails!)
// ============================================================================
export function drawFlourMill(
  ctx: CanvasRenderingContext2D,
  millX: number,
  groundY: number,
  cameraX: number,
  canvasWidth: number,
  time: number,
) {
  const sx = millX - cameraX;
  if (sx < -320 || sx > canvasWidth + 320) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tapered millhouse tower
  ctx.fillStyle = '#f2e2c6';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(sx - 92, groundY + 4);
  ctx.lineTo(sx - 56, groundY - 290);
  ctx.lineTo(sx + 56, groundY - 290);
  ctx.lineTo(sx + 92, groundY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cute arched wood mill door + round window
  ctx.fillStyle = '#b48152';
  ctx.beginPath();
  ctx.roundRect(sx - 24, groundY - 68, 48, 70, [24, 24, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dcebf2';
  ctx.beginPath();
  ctx.arc(sx, groundY - 148, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx - 18, groundY - 148);
  ctx.lineTo(sx + 18, groundY - 148);
  ctx.moveTo(sx, groundY - 166);
  ctx.lineTo(sx, groundY - 130);
  ctx.stroke();

  // Conical shingle cap roof
  ctx.fillStyle = '#c87e6c';
  ctx.beginPath();
  ctx.moveTo(sx - 72, groundY - 285);
  ctx.lineTo(sx, groundY - 355);
  ctx.lineTo(sx + 72, groundY - 285);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Slowly spinning 4-blade wooden lattice sails!
  const hubX = sx;
  const hubY = groundY - 255;
  ctx.save();
  ctx.translate(hubX, hubY);
  ctx.rotate(time * 0.65);

  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    // Main spar
    ctx.strokeStyle = '#6c4d2d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -145);
    ctx.stroke();
    // Cloth sail lattice
    ctx.fillStyle = 'rgba(255, 250, 236, 0.9)';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.fillRect(4, -140, 32, 102);
    ctx.strokeRect(4, -140, 32, 102);
    for (let ry = -120; ry <= -58; ry += 20) {
      ctx.beginPath();
      ctx.moveTo(4, ry);
      ctx.lineTo(36, ry);
      ctx.stroke();
    }
  }

  // Hub pin
  ctx.fillStyle = '#8b6239';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// LEVEL 3: Distant Bakery Door Sightline Preview when standing by the Flour Mill
// ============================================================================
export function drawDistantBakeryDoorSightline(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  worldWidth: number,
  groundY: number,
  canvasWidth: number,
) {
  // Fade smoothly out once the real bakery door scrolls on screen
  const realDoorScreenX = worldWidth - 140 - cameraX;
  if (realDoorScreenX < canvasWidth + 40) return;
  if (cameraX < 3200) return;

  const alpha = Math.min(0.65, (cameraX - 3200) / 700);
  const dx = canvasWidth - 135;
  const dy = groundY - 124;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#e5b887';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(dx - 38, dy, 76, 118, [38, 38, 4, 4]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff9ea';
  ctx.beginPath();
  ctx.roundRect(dx - 32, dy + 22, 64, 18, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = THEME.ink;
  ctx.font = `700 10px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAKERY →', dx, dy + 32);
  ctx.restore();
}

// ============================================================================
// LEVEL 3 FINALE: Captain Cake's Two Skinny Stick Arms waving behind the door!
// Matches Samuel's sketch: thin straight dark-graphite arms + forked hand lines!
// ============================================================================
export function drawCaptainCakePeekingArms(
  ctx: CanvasRenderingContext2D,
  doorCenterX: number,
  doorTopY: number,
  progress: number, // 0..1 rising into view
  time: number,
) {
  if (progress <= 0.01) return;
  const rise = 1 - Math.pow(1 - Math.min(1, progress), 3);

  ctx.save();
  ctx.strokeStyle = '#26211c';
  ctx.lineWidth = 5.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const side of [-1, 1]) {
    const baseX = doorCenterX + side * 48;
    const baseY = doorTopY + 52;
    const wave = Math.sin(time * 9.5 + (side === 1 ? 0.6 : 0)) * 0.24;
    const armLen = 88 * rise;

    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.rotate(side * (0.42 + wave));

    // Thin straight dark-graphite stick arm
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -armLen);
    ctx.stroke();

    // Tiny crossed/forked hand lines matching Samuel's sketch!
    if (rise > 0.3) {
      const hy = -armLen;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, hy + 8);
      ctx.lineTo(-14, hy - 12);
      ctx.moveTo(0, hy + 8);
      ctx.lineTo(0, hy - 18);
      ctx.moveTo(0, hy + 8);
      ctx.lineTo(14, hy - 11);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// BACKTRACKING ARROW: Friendly hand-drawn arrow pointing LEFT when < 5 defeated!
// ============================================================================
export function drawMissedEnemyArrow(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  stompedCount: number,
  time: number,
) {
  const pulse = Math.sin(time * 5.2) * 8;
  const cx = canvasWidth * 0.5;
  const cy = 148;

  ctx.save();
  // Warm cream hand-sketched banner card
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(cx - 190, cy - 32, 380, 64, 18);
  ctx.fill();
  ctx.stroke();

  // Animated left-pointing sketched arrow
  ctx.strokeStyle = '#d9534f';
  ctx.fillStyle = '#d9534f';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const ax = cx - 142 + pulse;
  ctx.beginPath();
  ctx.moveTo(ax + 34, cy);
  ctx.lineTo(ax - 8, cy);
  ctx.moveTo(ax + 8, cy - 13);
  ctx.lineTo(ax - 8, cy);
  ctx.lineTo(ax + 8, cy + 13);
  ctx.stroke();

  // Friendly message
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 22px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Enemies ${stompedCount}/5 — Go back!`, cx + 22, cy + 1);
  ctx.restore();
}

// ============================================================================
// LEVEL 2 OPTIONAL DISCOVERY: Widest Apple Tree Hollow, Peeking Red Flag,
// Cozy Cutaway Treehouse Interior, Folded Apple Flag, Trunk Slide & Exit Flag
// ============================================================================
export const L2_HOLLOW = {
  treeX: 5220,
  centerX: 5220,
  centerY: 282,
  w: 72,
  h: 82,
  // Generous airborne jump-entry rectangle (reachable comfortably from l2_moving_cloud at y=355)
  entryMinX: 5176,
  entryMaxX: 5264,
  entryMinY: 215,
  entryMaxY: 342,
  entryCenterMinX: 5182,
  entryCenterMaxX: 5258,
  // Safe return height onto moving cloud when stepping back out left arch
  returnCloudY: 355,
  // Safe orchard landing spot right past/beside the widest tree (before next enemy at x=5860)
  slideExitX: 5545,
};

export const L2_TREEHOUSE_ROOM = {
  x: 248,
  y: 118,
  w: 880,
  h: 516,
  floorY: 546,
  innerLeft: 294,
  innerRight: 1082,
  ceilingY: 162,
  flagX: 625,
  flagY: 470,
  hatchX: 880,
  hatchW: 158,
  exitArchX: 294,
  exitArchW: 54,
};

/** Hand-drawn red apple emblem with tiny brown stem and green leaf. */
export function drawSketchAppleEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeWidth = 2.2,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Apple body (subtle double bump silhouette)
  ctx.fillStyle = '#df453b';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.62);
  ctx.bezierCurveTo(
    radius * 0.65,
    -radius * 1.15,
    radius * 1.25,
    -radius * 0.25,
    radius * 0.92,
    radius * 0.56,
  );
  ctx.bezierCurveTo(
    radius * 0.68,
    radius * 1.08,
    radius * 0.16,
    radius * 1.05,
    0,
    radius * 0.84,
  );
  ctx.bezierCurveTo(
    -radius * 0.16,
    radius * 1.05,
    -radius * 0.68,
    radius * 1.08,
    -radius * 0.92,
    radius * 0.56,
  );
  ctx.bezierCurveTo(
    -radius * 1.25,
    -radius * 0.25,
    -radius * 0.65,
    -radius * 1.15,
    0,
    -radius * 0.62,
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm colored-pencil shading arc
  ctx.strokeStyle = 'rgba(130, 22, 16, 0.35)';
  ctx.lineWidth = Math.max(1.2, strokeWidth * 0.7);
  ctx.beginPath();
  ctx.arc(radius * 0.08, radius * 0.18, Math.max(0, radius * 0.58), 0.15, 1.35);
  ctx.stroke();

  // Cute glossy pencil shine mark
  ctx.fillStyle = '#fff5ee';
  ctx.beginPath();
  ctx.ellipse(
    -radius * 0.38,
    -radius * 0.18,
    Math.max(0, radius * 0.22),
    Math.max(0, radius * 0.12),
    -0.55,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Little curved brown stem
  ctx.strokeStyle = '#5c3c20';
  ctx.lineWidth = Math.max(1.6, strokeWidth * 0.9);
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.64);
  ctx.quadraticCurveTo(radius * 0.08, -radius * 1.18, radius * 0.24, -radius * 1.26);
  ctx.stroke();

  // Tiny green leaf
  ctx.fillStyle = '#73b353';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = Math.max(1.2, strokeWidth * 0.68);
  ctx.beginPath();
  ctx.moveTo(radius * 0.08, -radius * 0.88);
  ctx.quadraticCurveTo(
    radius * 0.62,
    -radius * 1.35,
    radius * 0.84,
    -radius * 0.92,
  );
  ctx.quadraticCurveTo(
    radius * 0.45,
    -radius * 0.68,
    radius * 0.08,
    -radius * 0.88,
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/** High trunk hollow drawn on the widest Level 2 apple tree, with peeking red flag tip before discovery. */
export function drawTrunkHollow(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  hasAppleFlag: boolean,
  time: number,
) {
  const cx = L2_HOLLOW.centerX - cameraX;
  const cy = L2_HOLLOW.centerY;
  if (cx < -140 || cx > canvasWidth + 140) return;

  const hw = L2_HOLLOW.w * 0.5;
  const hh = L2_HOLLOW.h * 0.5;
  const wobble = boil(time, 42, 0.8);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Cozy wooden bark patch collar so hollow sits naturally over the trunk & lower canopy boughs
  ctx.fillStyle = '#b4875a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, hw + 18, hh + 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Concentric wood bark rings around the hollow lip
  ctx.strokeStyle = 'rgba(65, 45, 28, 0.36)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, hw + 11, hh + 10, 0, 0.2, Math.PI * 1.9);
  ctx.stroke();

  // Deep hand-sketched dark hollow opening (rounded tree-door arch)
  ctx.fillStyle = hasAppleFlag ? '#493524' : '#322318';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy + hh * 0.72);
  ctx.lineTo(cx - hw + wobble * 0.3, cy - hh * 0.15);
  ctx.quadraticCurveTo(cx - hw * 0.85, cy - hh, cx, cy - hh + wobble * 0.4);
  ctx.quadraticCurveTo(cx + hw * 0.85, cy - hh, cx + hw - wobble * 0.3, cy - hh * 0.15);
  ctx.lineTo(cx + hw, cy + hh * 0.72);
  ctx.quadraticCurveTo(cx, cy + hh * 0.92, cx - hw, cy + hh * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle curved wooden sill at bottom of hollow
  ctx.fillStyle = '#8f643c';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(cx - hw - 6, cy + hh * 0.56, L2_HOLLOW.w + 12, 13, 6);
  ctx.fill();
  ctx.stroke();

  if (!hasAppleFlag) {
    // Peeking bright red folded flag tip fluttering gently on the LEFT lip
    // (clearly greets the player walking along the lower root path and stays clear of Star 2 at x=5270!)
    const flutter = Math.sin(time * 4.8) * 5.2;
    const flapAngle = -0.22 + Math.sin(time * 4.1) * 0.11;

    ctx.save();
    ctx.translate(cx - hw + 8, cy - 2);
    ctx.rotate(flapAngle);

    // Tiny wooden pole corner peeking out
    ctx.strokeStyle = '#7b5835';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, 10);
    ctx.lineTo(-22, -16 + flutter * 0.2);
    ctx.stroke();

    // Bright red folded flag tip triangle/banner corner fluttering cleanly out
    ctx.fillStyle = '#e63d33';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(10, 4);
    ctx.lineTo(-20, -14 + flutter * 0.25);
    ctx.quadraticCurveTo(-36, -3 + flutter * 0.65, -46, 5 + flutter);
    ctx.quadraticCurveTo(-24, 10 + flutter * 0.5, 4, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle colored-pencil fold highlight & crease
    ctx.strokeStyle = '#ffaba3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -4 + flutter * 0.2);
    ctx.quadraticCurveTo(-22, 1 + flutter * 0.45, -34, 4 + flutter * 0.72);
    ctx.stroke();

    // Tiny double graphite sketch tick showing motion!
    ctx.strokeStyle = 'rgba(230, 61, 51, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-50, -3 + flutter * 0.9);
    ctx.quadraticCurveTo(-56, 3 + flutter, -50, 9 + flutter * 1.1);
    ctx.stroke();

    ctx.restore();

    // Small fluttering red flag scrap cue dangling beneath the hollow lip
    // (unifying the secret-entrance visual language across Levels 1–4!)
    const scrapWave = Math.sin(time * 5.6 + 1.2) * 5.5;
    ctx.save();
    ctx.translate(cx - hw + 6, cy + hh * 0.62);
    ctx.fillStyle = '#e63d33';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, 14 + scrapWave * 0.35);
    ctx.quadraticCurveTo(-4, 24 + scrapWave * 0.7, 8, 28 + scrapWave);
    ctx.lineTo(10, 14 + scrapWave * 0.5);
    ctx.lineTo(7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffcbc5';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(1, 5);
    ctx.quadraticCurveTo(0, 15 + scrapWave * 0.4, 5, 22 + scrapWave * 0.8);
    ctx.stroke();
    ctx.restore();

    // Soft tiny pulsing sparkle near the peeking tip to catch the eye gently
    const sparkAlpha = 0.35 + (Math.sin(time * 3.8) + 1) * 0.28;
    const sparkR = 5 + Math.sin(time * 5.2) * 1.8;
    const sx = cx - hw - 44;
    const sy = cy - 16 + Math.sin(time * 3.2) * 3;
    ctx.save();
    ctx.globalAlpha = sparkAlpha;
    ctx.strokeStyle = THEME.starGold;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx - sparkR, sy);
    ctx.lineTo(sx + sparkR, sy);
    ctx.moveTo(sx, sy - sparkR);
    ctx.lineTo(sx, sy + sparkR);
    ctx.stroke();
    ctx.restore();
  } else {
    // Discovered state: cozy warm lantern-lit hollow glow (no red flag tip anymore!)
    const glowR = 30 + Math.sin(time * 2.8) * 3;
    const grad = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, glowR);
    grad.addColorStop(0, 'rgba(255, 226, 138, 0.85)');
    grad.addColorStop(1, 'rgba(255, 226, 138, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, Math.max(0, glowR), 0, Math.PI * 2);
    ctx.fill();

    // Cute tiny hanging lantern inside discovered hollow
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - hh + 4);
    ctx.lineTo(cx, cy - 10);
    ctx.stroke();
    ctx.fillStyle = '#ffe28a';
    ctx.beginPath();
    ctx.roundRect(cx - 8, cy - 10, 16, 18, 4);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/** Cute little arched wooden exit chute at the base of the widest tree where the slide deposits the player. */
export function drawSlideExitChute(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  canvasWidth: number,
  hasAppleFlag: boolean,
) {
  const sx = L2_HOLLOW.slideExitX - cameraX;
  if (sx < -120 || sx > canvasWidth + 120) return;
  const gy = getLevel2HillY(L2_HOLLOW.slideExitX);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Low earthen/root mound tucked beside the widest tree
  ctx.fillStyle = '#9c7146';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(sx - 46, gy + 6);
  ctx.quadraticCurveTo(sx - 36, gy - 68, sx, gy - 72);
  ctx.quadraticCurveTo(sx + 36, gy - 68, sx + 48, gy + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arched hollow tunnel mouth (wooden door flap lifted once discovered!)
  ctx.fillStyle = hasAppleFlag ? '#3a291c' : '#b88b5a';
  ctx.beginPath();
  ctx.roundRect(sx - 26, gy - 54, 52, 56, [24, 24, 4, 4]);
  ctx.fill();
  ctx.stroke();

  if (!hasAppleFlag) {
    // Faint plank lines on closed root hatch
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.35)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sx - 9, gy - 52);
    ctx.lineTo(sx - 9, gy + 1);
    ctx.moveTo(sx + 9, gy - 52);
    ctx.lineTo(sx + 9, gy + 1);
    ctx.stroke();
  } else {
    // Little wooden lid propped open overhead + soft warm light peeking out
    ctx.fillStyle = '#c49663';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(sx - 24, gy - 68, 48, 12, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Little tufted grass blades anchoring the chute
  ctx.strokeStyle = '#537342';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(sx - 48, gy + 2);
  ctx.lineTo(sx - 54, gy - 10);
  ctx.moveTo(sx + 48, gy + 2);
  ctx.lineTo(sx + 55, gy - 9);
  ctx.stroke();

  ctx.restore();
}

/** Draw the gently bobbing folded pocket flag with a hand-sketched red apple emblem. */
export function drawFoldedAppleFlagCollectible(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
) {
  const bob = Math.sin(time * 3.4) * 6;
  const tilt = -0.06 + Math.sin(time * 2.5) * 0.04;

  ctx.save();
  ctx.translate(x, y + bob);

  // Warm soft cream-gold pencil glow halo
  const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
  grad.addColorStop(0, 'rgba(255, 224, 130, 0.72)');
  grad.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  // Gentle twinkling rays around the folded flag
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

  // Short wooden pocket pole tucked behind the folded banner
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

  // Folded bright red outer cloth peeking behind front face
  ctx.fillStyle = '#df453b';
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

  // Front cream folded cloth panel showing the bold hand-drawn red apple emblem!
  ctx.fillStyle = '#fff9ea';
  ctx.beginPath();
  ctx.roundRect(-24, -22, 54, 42, 6);
  ctx.fill();
  ctx.stroke();

  // Red hand-drawn border trim around pocket flag
  ctx.strokeStyle = '#df453b';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-19, -17, 44, 32, 4);
  ctx.stroke();

  // Fold diagonal crease corner line
  ctx.strokeStyle = 'rgba(45, 40, 34, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(18, -22);
  ctx.lineTo(30, -10);
  ctx.stroke();

  // Crisp hand-drawn red apple emblem right in the center!
  drawSketchAppleEmblem(ctx, 3, 1, 11.5, 2.0);

  ctx.restore();
}

/** Cozy hand-drawn cutaway treehouse interior background, peephole window, shelves, acorns & trapdoor chute. */
export function drawTreehouseInteriorBack(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  hasAppleFlag: boolean,
  hatchOpenProgress: number,
  time: number,
) {
  const r = L2_TREEHOUSE_ROOM;
  const w1 = boil(time, 10, 0.9);

  // Soft dimmed warm-sepia notebook backdrop outside the cutaway trunk
  ctx.save();
  ctx.fillStyle = 'rgba(48, 38, 28, 0.62)';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Subtle decorative orchard leaf twigs peeking around outer trunk edges
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [lx, ly, ang] of [
    [r.x - 16, r.y + 88, -0.5],
    [r.x + r.w + 18, r.y + 112, 0.55],
    [r.x - 14, r.y + r.h - 140, -0.9],
    [r.x + r.w + 14, r.y + r.h - 110, 0.85],
  ]) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang + Math.sin(time * 1.4 + lx) * 0.05);
    ctx.fillStyle = '#89b465';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Thick outer hand-sketched tree bark frame
  ctx.fillStyle = '#8e623a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(r.x - 14, r.y - 12, r.w + 28, r.h + 26, 46);
  ctx.fill();
  ctx.stroke();

  // Warm cream/honey notebook interior wood plank background
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 46, 32);
  ctx.clip();

  ctx.fillStyle = '#f8ebd0';
  ctx.fillRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 50);

  // Vertical hand-drawn wood-grain planks & subtle knots
  const plankW = 74;
  ctx.strokeStyle = 'rgba(130, 96, 62, 0.28)';
  ctx.lineWidth = 2;
  for (let px = r.innerLeft - 6; px < r.innerRight + 10; px += plankW) {
    ctx.fillStyle = (Math.floor(px / plankW) % 2 === 0) ? 'rgba(218, 178, 124, 0.18)' : 'rgba(255, 249, 234, 0.22)';
    ctx.fillRect(px, r.ceilingY - 8, plankW, r.floorY - r.ceilingY + 12);
    ctx.beginPath();
    ctx.moveTo(px, r.ceilingY - 8);
    ctx.lineTo(px + boil(time, px, 0.5), r.floorY);
    ctx.stroke();
    // Little sketched wood knot
    const ky = 260 + ((px * 13) % 210);
    ctx.beginPath();
    ctx.ellipse(px + plankW * 0.5, ky, 9, 4.5, 0.1, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft cream ceiling beam & hanging lantern glow
  ctx.fillStyle = '#c49663';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(r.innerLeft - 12, r.ceilingY - 12, r.innerRight - r.innerLeft + 24, 30);
  ctx.strokeRect(r.innerLeft - 12, r.ceilingY - 12, r.innerRight - r.innerLeft + 24, 30);

  // Cozy round peephole window looking out to orchard leaves & sunny sky!
  const winX = 688;
  const winY = 290;
  const winR = 64;
  ctx.save();
  ctx.beginPath();
  ctx.arc(winX, winY, winR, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#d4ecf7';
  ctx.fillRect(winX - winR, winY - winR, winR * 2, winR * 2);
  // Soft orchard canopy puffs outside window
  const leafSway = Math.sin(time * 1.5) * 4;
  ctx.fillStyle = '#92bc70';
  ctx.beginPath();
  ctx.arc(winX - 30 + leafSway, winY + 34, 42, 0, Math.PI * 2);
  ctx.arc(winX + 36 + leafSway * 0.7, winY + 26, 38, 0, Math.PI * 2);
  ctx.fill();
  // Cute tiny red apple swaying outside!
  ctx.fillStyle = '#e86157';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(winX + 18 + leafSway, winY + 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Window wooden rim & crossbars
  ctx.strokeStyle = '#9c6e42';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(winX, winY, winR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(winX, winY, winR + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(winX, winY, winR - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(winX - winR + 4, winY);
  ctx.lineTo(winX + winR - 4, winY);
  ctx.moveTo(winX, winY - winR + 4);
  ctx.lineTo(winX, winY + winR - 4);
  ctx.stroke();

  // Cozy hand-drawn wooden wall shelf on LEFT with tiny sketched acorns!
  const shX = 415;
  const shY = 340;
  ctx.fillStyle = '#c49663';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(shX, shY, 134, 16, 4);
  ctx.fill();
  ctx.stroke();
  // Cute little acorn pair
  for (const ax of [shX + 34, shX + 64]) {
    ctx.fillStyle = '#b9814c';
    ctx.beginPath();
    ctx.ellipse(ax, shY - 8, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6f4c2c';
    ctx.beginPath();
    ctx.arc(ax, shY - 12, 9, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  }
  // Tiny sketched jam jar doodle
  ctx.fillStyle = '#ffd1d1';
  ctx.beginPath();
  ctx.roundRect(shX + 92, shY - 26, 22, 26, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5df';
  ctx.fillRect(shX + 90, shY - 30, 26, 6);
  ctx.strokeRect(shX + 90, shY - 30, 26, 6);

  // Cozy hand-drawn wall shelf on RIGHT with potted sprout & tiny book
  const sh2X = 835;
  const sh2Y = 328;
  ctx.fillStyle = '#c49663';
  ctx.beginPath();
  ctx.roundRect(sh2X, sh2Y, 128, 16, 4);
  ctx.fill();
  ctx.stroke();
  // Tiny sketched sketchbook note pinned beside shelf
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.roundRect(sh2X + 18, sh2Y - 58, 36, 42, 3);
  ctx.fill();
  ctx.stroke();
  drawSketchAppleEmblem(ctx, sh2X + 36, sh2Y - 36, 8, 1.4);
  // Little terracotta pot + leaf sprout
  ctx.fillStyle = '#d4825c';
  ctx.beginPath();
  ctx.moveTo(sh2X + 78, sh2Y);
  ctx.lineTo(sh2X + 74, sh2Y - 20);
  ctx.lineTo(sh2X + 102, sh2Y - 20);
  ctx.lineTo(sh2X + 98, sh2Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#80b85d';
  ctx.beginPath();
  ctx.ellipse(sh2X + 82, sh2Y - 28, 9, 5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(sh2X + 95, sh2Y - 29, 9, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gently swaying warm paper lantern hanging from ceiling left-center & right-center
  for (const lx of [470, 910]) {
    const swing = Math.sin(time * 1.9 + lx * 0.01) * 0.08;
    ctx.save();
    ctx.translate(lx, r.ceilingY + 18);
    ctx.rotate(swing);
    const lGrad = ctx.createRadialGradient(0, 44, 4, 0, 44, 88);
    lGrad.addColorStop(0, 'rgba(255, 224, 130, 0.42)');
    lGrad.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = lGrad;
    ctx.beginPath();
    ctx.arc(0, 44, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.fillStyle = '#ffe28a';
    ctx.beginPath();
    ctx.roundRect(-14, 26, 28, 32, 9);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Left wall arched return doorway (lets player hop back out anytime without softlock!)
  const archX = r.innerLeft - 2;
  ctx.fillStyle = '#c9e4f2';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(archX - 8, r.floorY - 118, 44, 118, [0, 22, 0, 0]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 13px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.fillText('← Out', archX + 26, r.floorY - 130);

  // Cute tiny woven sketchbook rug right under the flag spot
  ctx.fillStyle = '#e7b9a8';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(535, r.floorY - 8, 180, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Warm knotted floorboard deck (split cleanly at open trapdoor slide hatch!)
  const drawDeckSegment = (x0: number, x1: number) => {
    const w = x1 - x0;
    if (w <= 0) return;
    ctx.fillStyle = '#b98956';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.fillRect(x0, r.floorY, w, 46);
    ctx.strokeRect(x0, r.floorY, w, 46);
    // Top sunlit wood edge
    ctx.fillStyle = '#d4a672';
    ctx.fillRect(x0 + 2, r.floorY + 2, w - 4, 10);
    // Plank divider ticks
    ctx.strokeStyle = 'rgba(55, 40, 25, 0.35)';
    ctx.lineWidth = 2;
    for (let px = x0 + 52; px < x1 - 16; px += 58) {
      ctx.beginPath();
      ctx.moveTo(px, r.floorY + 2);
      ctx.lineTo(px + 2, r.floorY + 42);
      ctx.stroke();
    }
  };

  drawDeckSegment(r.innerLeft - 12, r.hatchX);
  drawDeckSegment(r.hatchX + r.hatchW, r.innerRight + 12);

  // Trapdoor / Trunk Slide Chute at right end of floor!
  if (!hasAppleFlag && hatchOpenProgress < 0.05) {
    // Closed wooden hatch waiting for the Apple Flag to be picked up
    ctx.fillStyle = '#9c6e42';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(r.hatchX, r.floorY, r.hatchW, 20);
    ctx.strokeRect(r.hatchX, r.floorY, r.hatchW, 20);
    // Small brass hinge + apple doodle lock indicator
    ctx.fillStyle = '#e5be6a';
    ctx.beginPath();
    ctx.arc(r.hatchX + 18, r.floorY + 10, 4.5, 0, Math.PI * 2);
    ctx.arc(r.hatchX + r.hatchW - 18, r.floorY + 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5a5248';
    ctx.font = `700 14px ${THEME.fontBody}`;
    ctx.textAlign = 'center';
    ctx.fillText('Grab the flag!', r.hatchX + r.hatchW * 0.5, r.floorY - 12);
  } else {
    // Open curving hollowed trunk slide revealed!
    const hcx = r.hatchX + r.hatchW * 0.5;
    // Dark curving chute descending into the wood floor
    ctx.fillStyle = '#402e1f';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(r.hatchX, r.floorY);
    ctx.lineTo(r.hatchX + r.hatchW, r.floorY);
    ctx.lineTo(r.hatchX + r.hatchW + 18, r.floorY + 52);
    ctx.lineTo(r.hatchX + 14, r.floorY + 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Smooth curved slide plank lip
    ctx.strokeStyle = '#d4a672';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(r.hatchX + 8, r.floorY + 6);
    ctx.quadraticCurveTo(r.hatchX + 68, r.floorY + 18, r.hatchX + 124, r.floorY + 50);
    ctx.stroke();

    // Hinged trapdoor lid flipped up playfully!
    const lidAng = -Math.PI * 0.62 * Math.min(1, hatchOpenProgress);
    ctx.save();
    ctx.translate(r.hatchX + r.hatchW, r.floorY + 4);
    ctx.rotate(lidAng);
    ctx.fillStyle = '#a6774a';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(-r.hatchW, -12, r.hatchW, 18);
    ctx.strokeRect(-r.hatchW, -12, r.hatchW, 18);
    ctx.restore();

    // Unmistakable hand-drawn bouncing downward arrows inviting player to slide!
    const arrowBob = Math.sin(time * 5.2) * 7;
    ctx.strokeStyle = '#df453b';
    ctx.lineWidth = 3.8;
    for (const off of [-24, 24]) {
      const ay = r.floorY - 46 + arrowBob;
      ctx.beginPath();
      ctx.moveTo(hcx + off, ay - 14);
      ctx.lineTo(hcx + off, ay + 14);
      ctx.moveTo(hcx + off - 9, ay + 5);
      ctx.lineTo(hcx + off, ay + 15);
      ctx.lineTo(hcx + off + 9, ay + 5);
      ctx.stroke();
    }
    ctx.fillStyle = '#2d2822';
    ctx.font = `700 18px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.fillText('SLIDE!', hcx, r.floorY - 76 + arrowBob * 0.5);
  }

  // Hand-drawn room label tucked neatly on top beam
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(winX - 102 + w1 * 0.2, r.ceilingY - 8, 204, 34, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = THEME.ink;
  ctx.font = `700 19px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Treehouse Hollow', winX, r.ceilingY + 10);

  ctx.restore(); // inner room clip

  // Subtle double-stroke hand-drawn inner ink border
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(r.innerLeft - 10, r.ceilingY - 8, r.innerRight - r.innerLeft + 20, r.floorY - r.ceilingY + 46, 32);
  ctx.stroke();

  ctx.restore();
}

/** Curving hollow trunk slide cutaway scene returning hero from treehouse to main orchard path! */
export function drawTrunkSlideCutaway(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  slideProgress: number,
  time: number,
  drawHeroAt: (x: number, y: number, angle: number) => void,
) {
  ctx.save();
  // Warm dimmed paper backdrop
  ctx.fillStyle = 'rgba(48, 38, 28, 0.58)';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Giant curved tree-trunk cutaway silhouette filling the scene
  ctx.fillStyle = '#9c7046';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(220, 82, 936, 604, 52);
  ctx.fill();
  ctx.stroke();

  // Warm cream inner notebook vignette backdrop
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(256, 114, 864, 540, 34);
  ctx.clip();
  ctx.fillStyle = '#f5e4c2';
  ctx.fillRect(256, 114, 864, 540);

  // Vertical bark grain lines
  ctx.strokeStyle = 'rgba(110, 76, 46, 0.2)';
  ctx.lineWidth = 2.4;
  for (let gx = 288; gx < 1120; gx += 62) {
    ctx.beginPath();
    ctx.moveTo(gx, 114);
    ctx.lineTo(gx + Math.sin(gx) * 8, 654);
    ctx.stroke();
  }

  // Smooth curved hollowed tunnel path (cubic Bezier)
  const p0 = {x: 420, y: 150};
  const p1 = {x: 430, y: 460};
  const p2 = {x: 780, y: 315};
  const p3 = {x: 1090, y: 540};

  const bezierPoint = (t: number) => {
    const u = 1 - t;
    const x =
      u * u * u * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t * t * t * p3.x;
    const y =
      u * u * u * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t * t * t * p3.y;
    const tx =
      3 * u * u * (p1.x - p0.x) +
      6 * u * t * (p2.x - p1.x) +
      3 * t * t * (p3.x - p2.x);
    const ty =
      3 * u * u * (p1.y - p0.y) +
      6 * u * t * (p2.y - p1.y) +
      3 * t * t * (p3.y - p2.y);
    return {x, y, ang: Math.atan2(ty, tx)};
  };

  // Outer dark bark tunnel wall
  ctx.lineCap = 'round';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 148;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y - 30);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x + 40, p3.y);
  ctx.stroke();

  // Warm cozy cream/tan hollowed tunnel interior
  ctx.strokeStyle = '#5c422c';
  ctx.lineWidth = 136;
  ctx.stroke();

  // Shiny smooth wooden chute plank floor inside tunnel
  ctx.strokeStyle = '#d4a672';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y + 34);
  ctx.bezierCurveTo(p1.x, p1.y + 42, p2.x, p2.y + 44, p3.x + 40, p3.y + 44);
  ctx.stroke();

  // Sunlight glow beckoning at the tunnel exit right!
  const sunGrad = ctx.createRadialGradient(1088, 536, 12, 1088, 536, 150);
  sunGrad.addColorStop(0, 'rgba(255, 246, 204, 0.92)');
  sunGrad.addColorStop(1, 'rgba(255, 246, 204, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(1088, 536, 150, 0, Math.PI * 2);
  ctx.fill();

  // Playful hero sliding down the curved tunnel with pencil speed lines!
  const tClamped = Math.max(0, Math.min(1, slideProgress));
  // Ease gently into fast joyful slide
  const eased = tClamped * tClamped * (3 - 2 * tClamped);
  const pos = bezierPoint(eased);

  // Cute white/cream pencil speed lines trailing behind the sliding hero
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.85)';
  ctx.lineWidth = 3.2;
  for (let i = 1; i <= 3; i++) {
    const bt = Math.max(0, eased - i * 0.065);
    const bp = bezierPoint(bt);
    ctx.beginPath();
    ctx.moveTo(bp.x - 16, bp.y - 16 + i * 14);
    ctx.lineTo(bp.x + 12, bp.y - 12 + i * 14);
    ctx.stroke();
  }

  // Cheerful "WHEEE!" hand-lettered pop floating above the hero
  ctx.fillStyle = '#fff9ea';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(pos.x - 54, pos.y - 118 + Math.sin(time * 12) * 3, 108, 34, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#df453b';
  ctx.font = `700 20px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WHEEE!', pos.x, pos.y - 101 + Math.sin(time * 12) * 3);

  // Render hero happily tilted back on the wooden slide!
  drawHeroAt(pos.x, pos.y + 30, Math.max(-0.45, Math.min(0.45, pos.ang * 0.42 - 0.16)));

  ctx.restore(); // inner clip

  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(256, 114, 864, 540, 34);
  ctx.stroke();

  ctx.restore();
}

/** Waving hand-sketched Apple Flag planted at the Level 2 finish clearing when discovered! */
export function drawAppleFlagPlanted(
  ctx: CanvasRenderingContext2D,
  poleX: number,
  groundY: number,
  unfurlProgress: number,
  time: number,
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

  // Wooden pole anchored into the goal mound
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

  // Finial golden acorn/ball atop pole
  ctx.fillStyle = '#e5b755';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(poleX, topY - 4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fluttering cream banner with bold hand-sketched red border
  ctx.fillStyle = '#fff9ea';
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

  // Bright red inner cloth frame trim
  if (unfurl > 0.35) {
    ctx.strokeStyle = '#df453b';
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

  // Bold hand-drawn red apple emblem right in the center of the waving banner!
  if (unfurl > 0.45) {
    const emblemAlpha = Math.min(1, (unfurl - 0.45) / 0.35);
    ctx.save();
    ctx.globalAlpha = emblemAlpha;
    drawSketchAppleEmblem(
      ctx,
      poleX + 6 + bannerW * 0.49,
      topY + 14 + bannerH * 0.5 + wave1 * 0.55,
      23,
      2.6,
    );
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// LEVEL 3: PLAYFUL "COVERED IN FLOUR" DUST COATING & SHAKE-OFF HELPERS
// Works cleanly for both Potato (rounded-oval) and Carrot (tapered cone)
// while keeping eyes, ink outlines, and facial expressions crisp and clear!
// ============================================================================

export const FLOUR_COVERED_DURATION = 3.5;
export const FLOUR_SHAKE_WINDOW = 0.5;

/**
 * Computes smooth flour coating opacity and comic side-to-side shake-off
 * transform during the final ~0.5s window of `flourCoveredTimer`.
 */
export function computeFlourVisualState(
  flourCoveredTimer: number,
  time: number,
): {
  alpha: number;
  shaking: boolean;
  offsetX: number;
  scaleX: number;
  scaleY: number;
} {
  if (flourCoveredTimer <= 0.001) {
    return {alpha: 0, shaking: false, offsetX: 0, scaleX: 1, scaleY: 1};
  }
  const shaking = flourCoveredTimer <= FLOUR_SHAKE_WINDOW;
  const alpha = shaking
    ? Math.max(0, Math.min(1, flourCoveredTimer / FLOUR_SHAKE_WINDOW))
    : 1;
  if (!shaking) {
    return {alpha, shaking: false, offsetX: 0, scaleX: 1, scaleY: 1};
  }
  // Smooth bell envelope so the wiggle eases cleanly in and settles to 0
  const progress = Math.max(
    0,
    Math.min(1, 1 - flourCoveredTimer / FLOUR_SHAKE_WINDOW),
  );
  const env = Math.sin(progress * Math.PI);
  const wave = Math.sin(time * 58);
  const squashWave = Math.sin(time * 58 + 1.15);
  return {
    alpha,
    shaking: true,
    offsetX: wave * 6.5 * env,
    scaleX: 1 + squashWave * 0.085 * env,
    scaleY: 1 - squashWave * 0.075 * env,
  };
}

/**
 * Draws a light powdery flour dusting dab perched on top of the active hat.
 * Skips cleanly when `hatId === 'none'`.
 */
function drawFlourHatDust(
  ctx: CanvasRenderingContext2D,
  hatId: 'none' | 'hardhat' | 'crown' | 'sunglasses',
  cx: number,
  topY: number,
  width: number,
  height: number,
  facingDir: 1 | -1,
  isHurt: boolean,
  time: number,
  heroType: 'potato' | 'carrot',
  flourAlpha: number,
): void {
  if (hatId === 'none' || flourAlpha <= 0.01) return;

  const isCarrot = heroType === 'carrot';
  const boilY = Math.sin(Math.floor(time * 6.5) * 2.17) * 0.7;
  const hurtTilt = isHurt ? -facingDir * 0.16 : 0;

  ctx.save();
  ctx.globalAlpha = flourAlpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (hatId === 'sunglasses') {
    const eyeY = topY + height * (isCarrot ? 0.34 : 0.27);
    const eyeX = cx + facingDir * width * (isCarrot ? 0.1 : 0.12);
    const shadeScale = isCarrot ? 0.88 : 1.0;
    ctx.translate(eyeX, eyeY);
    ctx.scale(facingDir * shadeScale, shadeScale);
    if (hurtTilt !== 0) ctx.rotate(hurtTilt * facingDir * 0.7);

    // Subtle powdery strip strictly along the top brow bar (never covers lenses!)
    ctx.fillStyle = 'rgba(255, 253, 245, 0.78)';
    ctx.beginPath();
    ctx.ellipse(-9, -6.5, 6.2, 2.1, -0.05, 0, Math.PI * 2);
    ctx.ellipse(9.5, -6.2, 6.8, 2.2, 0.06, 0, Math.PI * 2);
    ctx.ellipse(0, -6.6, 3.8, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (hatId === 'hardhat') {
    const perchY = topY + height * (isCarrot ? 0.17 : 0.085);
    const scale = isCarrot ? 0.86 : 1.0;
    ctx.translate(cx, perchY);
    ctx.scale(facingDir * scale, scale);
    ctx.rotate(hurtTilt * facingDir + Math.sin(time * 3.8) * 0.02);

    // Snowy cream flour cap hugging the upper hardhat dome & ridge
    ctx.fillStyle = 'rgba(255, 253, 246, 0.74)';
    ctx.beginPath();
    ctx.ellipse(-2, -16.5 + boilY * 0.3, 13.5, 4.6, -0.06, 0, Math.PI * 2);
    ctx.ellipse(9, -11.5 + boilY * 0.2, 7.5, 3.4, 0.45, 0, Math.PI * 2);
    ctx.ellipse(-11.5, -10.5, 6.2, 3.1, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Light dusting dab along the front brim edge
    ctx.fillStyle = 'rgba(255, 250, 238, 0.68)';
    ctx.beginPath();
    ctx.ellipse(17, 1.2, 8.2, 2.2, 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // 'crown' — light powdery cream dabs clinging to the three paper-crown peaks
  const perchY = topY + height * (isCarrot ? 0.155 : 0.065);
  const scale = isCarrot ? 0.88 : 1.0;
  ctx.translate(cx, perchY);
  ctx.scale(facingDir * scale, scale);
  ctx.rotate(0.08 + hurtTilt * facingDir + Math.sin(time * 4.2) * 0.025);

  ctx.fillStyle = 'rgba(255, 253, 246, 0.8)';
  ctx.beginPath();
  ctx.ellipse(-20.5, -13 + boilY * 0.35, 4.6, 2.5, -0.25, 0, Math.PI * 2);
  ctx.ellipse(-1, -18.5 - boilY * 0.35, 5.4, 2.9, 0, 0, Math.PI * 2);
  ctx.ellipse(18.5, -13.5 + boilY * 0.3, 4.5, 2.4, 0.25, 0, Math.PI * 2);
  ctx.ellipse(3, -1.5, 8.5, 2.3, 0.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws soft, chalky, semi-transparent white/cream flour dust patches shaped
 * to either Potato's rounded-oval body or Carrot's tapered cone silhouette,
 * keeping eyes, mouth, and graphite outlines clearly visible, plus optional
 * light dusting on the equipped hat.
 */
export function drawFlourDustOverlay(
  ctx: CanvasRenderingContext2D,
  hero: 'potato' | 'carrot',
  hatId: 'none' | 'hardhat' | 'crown' | 'sunglasses',
  cx: number,
  topY: number,
  width: number,
  height: number,
  facingDir: 1 | -1,
  isHurt: boolean,
  time: number,
  flourAlpha: number,
): void {
  if (flourAlpha <= 0.01) return;

  const isCarrot = hero === 'carrot';
  const rx = width * 0.5;
  const subtleWobble = Math.sin(Math.floor(time * 6) * 1.93) * 0.6;

  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(facingDir, 1);

  if (isCarrot) {
    // --- CARROT: Tapered cone dust patches (eyes stay completely clear!) ---
    // Tiny snowy dabs perched on top leafy tuft sides
    ctx.fillStyle = `rgba(255, 253, 246, ${0.62 * flourAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.32, height * 0.09, Math.max(0, width * 0.14), Math.max(0, height * 0.036), -0.35, 0, Math.PI * 2);
    ctx.ellipse(rx * 0.28, height * 0.1, Math.max(0, width * 0.13), Math.max(0, height * 0.034), 0.32, 0, Math.PI * 2);
    ctx.fill();

    // Soft rounded shoulder flour collar just above the eye band (~0.21..0.27H)
    ctx.fillStyle = `rgba(255, 252, 244, ${0.58 * flourAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, height * 0.235 + subtleWobble * 0.4, Math.max(0, width * 0.31), Math.max(0, height * 0.052), 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle chalky side patches tracing the tapered carrot body (center face open!)
    ctx.fillStyle = `rgba(250, 242, 225, ${0.5 * flourAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.42, height * 0.39, Math.max(0, width * 0.14), Math.max(0, height * 0.085), -0.18, 0, Math.PI * 2);
    ctx.ellipse(rx * 0.44, height * 0.42, Math.max(0, width * 0.1), Math.max(0, height * 0.06), 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Lower tapered cone soft dusting patches (below mouth line ~0.55..0.82H)
    ctx.fillStyle = `rgba(255, 253, 246, ${0.56 * flourAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.08, height * 0.6, Math.max(0, width * 0.22), Math.max(0, height * 0.092), 0.08, 0, Math.PI * 2);
    ctx.ellipse(rx * 0.05, height * 0.75, Math.max(0, width * 0.15), Math.max(0, height * 0.075), -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Soft cream chalky specks scattered gently over shoulders & tapered cone
    const carrotSpecks: Array<[number, number, number]> = [
      [-rx * 0.28, height * 0.2, 2.4],
      [rx * 0.26, height * 0.22, 2.1],
      [-rx * 0.34, height * 0.54, 2.6],
      [rx * 0.2, height * 0.58, 2.0],
      [-rx * 0.12, height * 0.69, 2.5],
      [rx * 0.14, height * 0.79, 1.9],
      [-rx * 0.04, height * 0.86, 2.2],
    ];
    ctx.fillStyle = `rgba(255, 255, 255, ${0.72 * flourAlpha})`;
    for (const [sx, sy, sr] of carrotSpecks) {
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0, sr), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // --- POTATO: Rounded-oval dust patches (eyes & smile stay completely clear!) ---
    // Plump top crown flour cap (sits neatly above eye line ~0.21H)
    ctx.fillStyle = `rgba(255, 253, 246, ${0.6 * flourAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.06, height * 0.145 + subtleWobble * 0.4, Math.max(0, width * 0.34), Math.max(0, height * 0.068), -0.05, 0, Math.PI * 2);
    ctx.ellipse(rx * 0.22, height * 0.18, Math.max(0, width * 0.14), Math.max(0, height * 0.045), 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Rounded-oval side shoulder & lower back patches (keeping center face open!)
    ctx.fillStyle = `rgba(250, 242, 225, ${0.52 * flourAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.44, height * 0.39, Math.max(0, width * 0.16), Math.max(0, height * 0.115), -0.14, 0, Math.PI * 2);
    ctx.ellipse(rx * 0.48, height * 0.45, Math.max(0, width * 0.11), Math.max(0, height * 0.075), 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Soft belly & lower rounded hip chalky blotches (~0.56..0.79H)
    ctx.fillStyle = `rgba(255, 253, 246, ${0.55 * flourAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.08, height * 0.61, Math.max(0, width * 0.28), Math.max(0, height * 0.088), 0.06, 0, Math.PI * 2);
    ctx.ellipse(rx * 0.18, height * 0.72, Math.max(0, width * 0.17), Math.max(0, height * 0.062), -0.12, 0, Math.PI * 2);
    ctx.fill();

    // Tiny powdery dabs on bottom edges/shoes
    ctx.fillStyle = `rgba(255, 250, 238, ${0.54 * flourAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.24, height * 0.85, Math.max(0, width * 0.12), Math.max(0, height * 0.036), 0, 0, Math.PI * 2);
    ctx.ellipse(rx * 0.22, height * 0.84, Math.max(0, width * 0.12), Math.max(0, height * 0.034), 0, 0, Math.PI * 2);
    ctx.fill();

    // Scattered chalky flour specks across rounded silhouette (avoiding eyes!)
    const potatoSpecks: Array<[number, number, number]> = [
      [-rx * 0.36, height * 0.18, 2.5],
      [rx * 0.08, height * 0.11, 2.8],
      [-rx * 0.42, height * 0.56, 2.4],
      [rx * 0.36, height * 0.58, 2.2],
      [-rx * 0.18, height * 0.68, 2.6],
      [rx * 0.06, height * 0.76, 2.0],
      [-rx * 0.3, height * 0.74, 2.1],
    ];
    ctx.fillStyle = `rgba(255, 255, 255, ${0.74 * flourAlpha})`;
    for (const [sx, sy, sr] of potatoSpecks) {
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0, sr), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();

  // Light dusting dab on top of the equipped hat (skips cleanly for 'none')
  drawFlourHatDust(
    ctx,
    hatId,
    cx,
    topY,
    width,
    height,
    facingDir,
    isHurt,
    time,
    hero,
    flourAlpha,
  );
}


