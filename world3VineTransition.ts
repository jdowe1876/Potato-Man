// World 2 -> World 3 Animated Hanging Vine Transition (Phase 2 Fix)
// Modular canvas & state helper for the post-boss doorway and climbable hanging vine
// in Building Boss (World 2, Level 4) leading into Tanglewood Jungle (world3_level1).

import type {HeroKind} from './levelData';
import type {HatId} from './progression';
import {drawHeroHat} from './progression';
import type {SpriteRenderer} from './SpriteRenderer';

export const VINE_TRANSITION = {
  // Positioned on the right-side plaza clear of the defeated boss & victory banner
  doorX: 1132,
  doorW: 118,
  doorH: 212,
  vineAnchorX: 1191,
  vineTopY: 132,
  vineBottomY: 638,
  interactRadiusX: 98,
  climbSpeedPxPerSec: 195,
  climbCompleteThresholdY: 62,
  fadeOutSec: 0.48,
} as const;

export type VineTransitionPhase =
  | 'hidden'
  | 'available'
  | 'climbing'
  | 'fading'
  | 'completed';

export interface VineTransitionState {
  phase: VineTransitionPhase;
  revealProgress: number; // 0..1 entrance animation
  climbProgress: number; // 0..1 upward climb along the vine
  fadeAlpha: number; // 0..1 smooth transition curtain
  climberY: number;
  climberX: number;
  timeSec: number;
  transitionTriggered: boolean;
  musicStopped: boolean;
}

export interface VineTransitionInput {
  moveLeft: boolean;
  moveRight: boolean;
  climbUp: boolean;
  interactPressed: boolean;
}

export function createInitialVineTransitionState(): VineTransitionState {
  return {
    phase: 'hidden',
    revealProgress: 0,
    climbProgress: 0,
    fadeAlpha: 0,
    climberY: VINE_TRANSITION.vineBottomY - 44,
    climberX: VINE_TRANSITION.vineAnchorX - 17,
    timeSec: 0,
    transitionTriggered: false,
    musicStopped: false,
  };
}

export function activateBossVineTransition(
  state: VineTransitionState,
): VineTransitionState {
  if (state.phase !== 'hidden') return state;
  return {
    ...state,
    phase: 'available',
    revealProgress: 0.05,
    climbProgress: 0,
    fadeAlpha: 0,
    climberY: VINE_TRANSITION.vineBottomY - 44,
    climberX: VINE_TRANSITION.vineAnchorX - 17,
    transitionTriggered: false,
    musicStopped: false,
  };
}

export function stepVineTransition(
  state: VineTransitionState,
  playerX: number,
  playerY: number,
  playerW: number,
  playerH: number,
  input: VineTransitionInput,
  dtSec: number,
  callbacks?: {
    onClimbStart?: () => void;
    onStopBossMusic?: () => void;
    onTransitionReady?: () => void;
  },
): {
  state: VineTransitionState;
  shouldTransitionToWorld3: boolean;
  overridePlayerDraw: boolean;
} {
  const dt = Math.min(Math.max(dtSec, 0), 0.05);
  const next: VineTransitionState = {
    ...state,
    timeSec: state.timeSec + dt,
  };

  if (next.phase === 'hidden') {
    return {state: next, shouldTransitionToWorld3: false, overridePlayerDraw: false};
  }

  if (next.phase === 'available') {
    next.revealProgress = Math.min(1, next.revealProgress + dt * 1.45);
    const pCx = playerX + playerW * 0.5;
    const nearVine = Math.abs(pCx - VINE_TRANSITION.vineAnchorX) <= VINE_TRANSITION.interactRadiusX;

    if (nearVine && next.revealProgress >= .95 && (input.climbUp || input.interactPressed)) {
      next.phase = 'climbing';
      next.climberX = VINE_TRANSITION.vineAnchorX - playerW * 0.5;
      next.climberY = Math.min(VINE_TRANSITION.vineBottomY - playerH, Math.max(VINE_TRANSITION.climbCompleteThresholdY, playerY));
      callbacks?.onClimbStart?.();
    }
    return {state: next, shouldTransitionToWorld3: false, overridePlayerDraw: next.phase === 'climbing'};
  }

  if (next.phase === 'climbing') {
    next.climberX = VINE_TRANSITION.vineAnchorX - playerW * 0.5;
    next.climberY = Math.max(VINE_TRANSITION.climbCompleteThresholdY, next.climberY - VINE_TRANSITION.climbSpeedPxPerSec * dt);
    const startY = VINE_TRANSITION.vineBottomY - playerH;
    const span = Math.max(1, startY - VINE_TRANSITION.climbCompleteThresholdY);
    next.climbProgress = Math.max(0, Math.min(1, (startY - next.climberY) / span));

    if (!next.musicStopped && next.climbProgress >= 0.45) {
      next.musicStopped = true;
      callbacks?.onStopBossMusic?.();
    }

    if (next.climberY <= VINE_TRANSITION.climbCompleteThresholdY) {
      next.phase = 'fading';
      next.fadeAlpha = 0.08;
      if (!next.musicStopped) {
        next.musicStopped = true;
        callbacks?.onStopBossMusic?.();
      }
    }
    return {state: next, shouldTransitionToWorld3: false, overridePlayerDraw: true};
  }

  if (next.phase === 'fading') {
    next.fadeAlpha = Math.min(1, next.fadeAlpha + dt / VINE_TRANSITION.fadeOutSec);
    if (next.fadeAlpha >= 1 && !next.transitionTriggered) {
      next.transitionTriggered = true;
      next.phase = 'completed';
      callbacks?.onTransitionReady?.();
      return {state: next, shouldTransitionToWorld3: true, overridePlayerDraw: true};
    }
    return {state: next, shouldTransitionToWorld3: false, overridePlayerDraw: true};
  }

  return {state: next, shouldTransitionToWorld3: false, overridePlayerDraw: true};
}

// Safe post-victory ground movement, independent of the defeated boss attack loop.
export function stepVineWalk(x: number, playerW: number, axis: number, dtSec: number, left: number, right: number): number {
  const dt = Math.min(Math.max(dtSec, 0), .05);
  return Math.max(left, Math.min(right - playerW, x + Math.max(-1, Math.min(1, axis)) * 280 * dt));
}

export function vineCameraLift(state: VineTransitionState): number {
  return state.phase === 'climbing' || state.phase === 'fading' || state.phase === 'completed'
    ? Math.max(0, 300 - state.climberY) : 0;
}

export interface VinePlayerPose {
  x: number; y: number; w: number; h: number; drawW: number; drawH: number;
  facing: 'left' | 'right';
  animState: {currentAction: string; currentFrame: number; timer: number};
}

export function drawBossVineTransition(
  ctx: CanvasRenderingContext2D,
  state: VineTransitionState,
  floorY: number,
  hero: HeroKind,
  heroRenderer?: SpriteRenderer | null,
  assets?: Record<string, HTMLImageElement | null>,
  selectedHat: HatId = 'none',
  player?: VinePlayerPose,
): void {
  if (state.phase === 'hidden') return;

  const reveal = Math.max(0.05, Math.min(1, state.revealProgress));
  const sway = Math.sin(state.timeSec * 2.4) * 10 * reveal;
  const doorBottom = floorY;
  const doorTop = doorBottom - VINE_TRANSITION.doorH * reveal;
  const vineStartY = VINE_TRANSITION.vineTopY;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Jungle-covered doorway frame behind the defeated Building Boss
  ctx.fillStyle = '#2d472c';
  ctx.strokeStyle = '#2d2822';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(
    VINE_TRANSITION.doorX,
    doorTop,
    VINE_TRANSITION.doorW,
    doorBottom - doorTop,
    [54, 54, 4, 4],
  );
  ctx.fill();
  ctx.stroke();

  // Warm emerald canopy glow inside doorway
  const glow = ctx.createRadialGradient(
    VINE_TRANSITION.vineAnchorX,
    (doorTop + doorBottom) * 0.5,
    12,
    VINE_TRANSITION.vineAnchorX,
    (doorTop + doorBottom) * 0.5,
    110,
  );
  glow.addColorStop(0, 'rgba(182, 236, 134, 0.72)');
  glow.addColorStop(1, 'rgba(45, 71, 44, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(VINE_TRANSITION.doorX + 4, doorTop + 4, VINE_TRANSITION.doorW - 8, doorBottom - doorTop - 8);

  // Leafy framing clusters around the doorway
  ctx.fillStyle = '#579c49';
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const lx = VINE_TRANSITION.doorX + t * VINE_TRANSITION.doorW;
    const ly = doorTop + Math.sin(t * Math.PI) * -14;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 20, 11, (t - 0.5) * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 2. Animated climbable hanging vine
  const ax = VINE_TRANSITION.vineAnchorX;
  const endY = Math.min(floorY - 4, vineStartY + (floorY - vineStartY) * reveal);
  ctx.strokeStyle = '#3f7539';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(ax, vineStartY);
  ctx.quadraticCurveTo(ax + sway, (vineStartY + endY) * 0.5, ax + sway * 0.55, endY);
  ctx.stroke();

  ctx.strokeStyle = '#2d2822';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Climbing knot/leaf rungs along the vine
  for (let y = vineStartY + 34; y < endY - 14; y += 44) {
    const ratio = (y - vineStartY) / Math.max(1, endY - vineStartY);
    const vx = ax + sway * Math.sin(ratio * Math.PI) * 0.7;
    ctx.fillStyle = '#79be5d';
    ctx.beginPath();
    ctx.ellipse(vx + 12, y, 12, 6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Subtle prompt pill while vine is waiting to be climbed
  if (state.phase === 'available' && reveal > 0.65) {
    const bob = Math.sin(state.timeSec * 4.2) * 4;
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = '#2d2822';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(ax - 106, doorTop - 44 + bob, 212, 30, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2d5a27';
    ctx.font = '700 13px "Fredoka", "Comic Sans MS", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Climb Vine ↑ / JUMP', ax, doorTop - 29 + bob);
  }

  // Clouds drift downward as the camera follows the ascent.
  const lift = vineCameraLift(state);
  if (lift > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 251, 235, .82)';
    for (let i = 0; i < 8; i++) {
      const cx = 95 + i * 178;
      const cy = -lift + 45 + (i % 3) * 54;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 85, 29, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 45, cy - 13, 55, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw one hero, using the existing sprite renderer and current hat.
  const climbing = state.phase === 'climbing' || state.phase === 'fading' || state.phase === 'completed';
  if (climbing || player) {
    const isCarrot = hero === 'carrot';
    const drawH = player?.drawH ?? (isCarrot ? 92 : 86);
    const drawW = player?.drawW ?? (isCarrot ? 56 : 64);
    const h = player?.h ?? 82;
    const cx = climbing ? VINE_TRANSITION.vineAnchorX + sway * .25 : player!.x + player!.w * .5;
    const cy = climbing ? state.climberY + h : player!.y + h;
    const animState = climbing
      ? {currentAction: 'jump', currentFrame: Math.floor(state.timeSec * 12) % 16, timer: state.timeSec}
      : player!.animState;
    const flip = !climbing && player?.facing === 'left';
    if (heroRenderer && assets) {
      ctx.save();
      ctx.translate(cx, cy);
      heroRenderer.draw(ctx, animState, -drawW * .5, -drawH + 4, drawW, drawH, assets, flip);
      drawHeroHat(ctx, selectedHat, 0, -drawH + 4, drawW, drawH, flip ? -1 : 1, false, state.timeSec, hero);
      ctx.restore();
    }
  }
  ctx.restore();
}
