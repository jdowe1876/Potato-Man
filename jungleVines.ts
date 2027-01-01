// World 3, Level 1 — Interactive Vine Platforming System (`jungleVines.ts`)
// Modular pendulum physics, climbing, momentum-preserving jump/release,
// vine-to-vine grab cooldowns, and organic hand-drawn leafy vine rendering.
//
// Compatible with existing Potato Sketch architecture, Potato & Carrot sprites,
// 5-heart checkpoint recovery, keyboard controls, and iPad Safari multitouch.

import {THEME} from './constants';

export interface InteractiveVineDef {
  id: string;
  anchorX: number;
  anchorY: number;
  length: number;
  minClimbDist: number;
  maxClimbDist: number;
  initialAngle: number;
  maxSwingAngle: number;
  damping: number;
  label?: string;
  isIntroSafe?: boolean;
  leadsToTreehouse?: boolean;
}

export interface InteractiveVineRuntime extends InteractiveVineDef {
  angle: number; // radians from straight down (0 = vertical)
  angularVel: number; // rad/s
  leafSeed: number;
}

export interface PlayerVineState {
  activeVineId: string | null;
  climbDist: number; // distance along vine from anchorX/anchorY (px)
  grabCooldown: number; // prevents instant re-grab on jump/release (sec)
  lastVineId: string | null;
  lastVineCooldown: number; // extra short cooldown for the vine just jumped off
  nearVineId: string | null; // closest grabbable vine for contextual UI / touch Grab button
}

export interface VineInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  grabPressed: boolean;
  jumpPressed: boolean;
}

export interface VineStepCallbacks {
  onGrab?: (vine: InteractiveVineRuntime) => void;
  onJumpRelease?: (vine: InteractiveVineRuntime, launchVx: number, launchVy: number) => void;
}

export interface VinePhysicsResult {
  attached: boolean;
  playerX: number;
  playerY: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  jumpedOff: boolean;
}

export interface VineControlSnapshot {
  isGrabbing: boolean;
  isNearVine: boolean;
  showTouchControls: boolean;
  activeVineId: string | null;
  nearVineId: string | null;
}

// Carefully spaced vine layout for Tanglewood Jungle (world3_level1, 4400px wide):
// 1. Introductory safe vine above solid ground (g1/g2 area) before any dangerous gap.
// 2. Two chained canopy vines leading over the mid-jungle gap toward the elevated branch.
// 3. Elevated vine route near the end that climbs cleanly toward the reserved hidden treehouse.
export const TANGLEWOOD_VINE_DEFS: readonly InteractiveVineDef[] = [
  {
    id: 'vine_intro_safe',
    anchorX: 660,
    anchorY: 110,
    length: 310,
    minClimbDist: 56,
    maxClimbDist: 294,
    initialAngle: 0.04,
    maxSwingAngle: 1.05,
    damping: 0.55,
    label: 'Safe Intro Vine',
    isIntroSafe: true,
  },
  {
    id: 'vine_gap_1',
    anchorX: 1790,
    anchorY: 85,
    length: 300,
    minClimbDist: 52,
    maxClimbDist: 284,
    initialAngle: -0.06,
    maxSwingAngle: 1.12,
    damping: 0.42,
    label: 'Canopy Swing 1',
  },
  {
    id: 'vine_gap_2',
    anchorX: 2010,
    anchorY: 78,
    length: 300,
    minClimbDist: 52,
    maxClimbDist: 284,
    initialAngle: 0.06,
    maxSwingAngle: 1.12,
    damping: 0.42,
    label: 'Canopy Swing 2',
  },
  {
    id: 'vine_canopy_high',
    anchorX: 2880,
    anchorY: 72,
    length: 235,
    minClimbDist: 48,
    maxClimbDist: 220,
    initialAngle: -0.04,
    maxSwingAngle: 1.1,
    damping: 0.44,
    label: 'Bridge Swing',
  },
  {
    id: 'vine_treehouse_route',
    anchorX: 3630,
    anchorY: 64,
    length: 245,
    minClimbDist: 48,
    maxClimbDist: 228,
    initialAngle: 0.03,
    maxSwingAngle: 1.05,
    damping: 0.48,
    label: 'Treehouse Vine',
    leadsToTreehouse: true,
  },
] as const;

export function createInitialVineStates(
  defs: readonly InteractiveVineDef[] = TANGLEWOOD_VINE_DEFS,
): InteractiveVineRuntime[] {
  return defs.map((def, idx) => ({
    ...def,
    angle: def.initialAngle,
    angularVel: 0,
    leafSeed: idx * 3.7 + 1.1,
  }));
}

export function createInitialPlayerVineState(): PlayerVineState {
  return {
    activeVineId: null,
    climbDist: 0,
    grabCooldown: 0,
    lastVineId: null,
    lastVineCooldown: 0,
    nearVineId: null,
  };
}

export function getVinePoint(
  vine: InteractiveVineRuntime,
  distFromAnchor: number,
): {x: number; y: number} {
  const d = Math.max(0, Math.min(vine.length, distFromAnchor));
  return {
    x: vine.anchorX + Math.sin(vine.angle) * d,
    y: vine.anchorY + Math.cos(vine.angle) * d,
  };
}

export function findNearestGrabbableVine(
  vines: readonly InteractiveVineRuntime[],
  playerCenterX: number,
  playerCenterY: number,
  playerVine: PlayerVineState,
  grabRadius = 46,
): {vine: InteractiveVineRuntime; climbDist: number; dist: number} | null {
  let best: {vine: InteractiveVineRuntime; climbDist: number; dist: number} | null = null;

  for (const vine of vines) {
    if (playerVine.lastVineId === vine.id && playerVine.lastVineCooldown > 0) {
      continue;
    }
    const dirX = Math.sin(vine.angle);
    const dirY = Math.cos(vine.angle);
    const relX = playerCenterX - vine.anchorX;
    const relY = playerCenterY - vine.anchorY;
    const proj = relX * dirX + relY * dirY;
    const clampedDist = Math.max(vine.minClimbDist, Math.min(vine.maxClimbDist, proj));
    const closestX = vine.anchorX + dirX * clampedDist;
    const closestY = vine.anchorY + dirY * clampedDist;
    const dist = Math.hypot(playerCenterX - closestX, playerCenterY - closestY);

    if (dist <= grabRadius && (!best || dist < best.dist)) {
      best = {vine, climbDist: clampedDist, dist};
    }
  }
  return best;
}

export function getVineControlSnapshot(
  playerVine: PlayerVineState,
): VineControlSnapshot {
  const isGrabbing = playerVine.activeVineId !== null;
  const isNearVine = playerVine.nearVineId !== null;
  return {
    isGrabbing,
    isNearVine,
    showTouchControls: isGrabbing || isNearVine,
    activeVineId: playerVine.activeVineId,
    nearVineId: playerVine.nearVineId,
  };
}

export function stepInteractiveVines(
  vines: InteractiveVineRuntime[],
  playerVine: PlayerVineState,
  player: {
    playerX: number;
    playerY: number;
    vx: number;
    vy: number;
    facing: 1 | -1;
    onGround: boolean;
    playerW?: number;
    playerH?: number;
  },
  input: VineInputState,
  dtSec: number,
  callbacks?: VineStepCallbacks,
): VinePhysicsResult {
  const dt = Math.min(Math.max(dtSec, 0), 0.05);
  const playerW = player.playerW ?? 34;
  const playerH = player.playerH ?? 44;

  // Update cooldowns
  playerVine.grabCooldown = Math.max(0, playerVine.grabCooldown - dt);
  playerVine.lastVineCooldown = Math.max(0, playerVine.lastVineCooldown - dt);
  if (playerVine.lastVineCooldown <= 0) {
    playerVine.lastVineId = null;
  }

  // Natural pendulum physics for every vine
  const gravity = 980;
  for (const vine of vines) {
    const isActive = vine.id === playerVine.activeVineId;
    const effLen = isActive
      ? Math.max(95, playerVine.climbDist)
      : Math.max(110, vine.length * 0.72);
    const angularAccel = -(gravity / effLen) * Math.sin(vine.angle);
    vine.angularVel += angularAccel * dt;

    if (isActive) {
      // Left/Right swing pumping momentum
      const pumpStrength = 6.1;
      if (input.left && !input.right) {
        vine.angularVel -= pumpStrength * dt;
      } else if (input.right && !input.left) {
        vine.angularVel += pumpStrength * dt;
      }
      vine.angularVel *= Math.exp(-vine.damping * dt);
    } else {
      vine.angularVel *= Math.exp(-(vine.damping * 1.4) * dt);
    }

    vine.angularVel = Math.max(-3.4, Math.min(3.4, vine.angularVel));
    vine.angle += vine.angularVel * dt;
    if (vine.angle > vine.maxSwingAngle) {
      vine.angle = vine.maxSwingAngle;
      vine.angularVel = Math.min(0, vine.angularVel * -0.35);
    } else if (vine.angle < -vine.maxSwingAngle) {
      vine.angle = -vine.maxSwingAngle;
      vine.angularVel = Math.max(0, vine.angularVel * -0.35);
    }
  }

  // If currently holding a vine
  if (playerVine.activeVineId !== null) {
    const activeVine = vines.find((v) => v.id === playerVine.activeVineId);
    if (!activeVine) {
      playerVine.activeVineId = null;
    } else {
      playerVine.nearVineId = activeVine.id;

      // Climb up / down smoothly
      const climbSpeed = 165;
      if (input.up && !input.down) {
        playerVine.climbDist = Math.max(
          activeVine.minClimbDist,
          playerVine.climbDist - climbSpeed * dt,
        );
      } else if (input.down && !input.up) {
        playerVine.climbDist = Math.min(
          activeVine.maxClimbDist,
          playerVine.climbDist + climbSpeed * dt,
        );
      }

      const attachPt = getVinePoint(activeVine, playerVine.climbDist);
      const facing: 1 | -1 = input.left && !input.right
        ? -1
        : input.right && !input.left
          ? 1
          : player.facing;

      // Jump / release preserving tangential swing momentum
      if (input.jumpPressed) {
        const tangSpeed = activeVine.angularVel * playerVine.climbDist;
        let launchVx = tangSpeed * Math.cos(activeVine.angle);
        const launchVy = Math.max(-650, Math.min(-190, -tangSpeed * Math.sin(activeVine.angle) - 470));

        // Add subtle directional boost if holding left/right on jump-off
        if (input.left && !input.right) launchVx -= 115;
        if (input.right && !input.left) launchVx += 115;

        // Clamp horizontal launch so players stay controllable
        launchVx = Math.max(-440, Math.min(440, launchVx));

        playerVine.activeVineId = null;
        playerVine.grabCooldown = 0.2;
        playerVine.lastVineId = activeVine.id;
        playerVine.lastVineCooldown = 0.34;
        callbacks?.onJumpRelease?.(activeVine, launchVx, launchVy);

        return {
          attached: false,
          playerX: attachPt.x - playerW * 0.5,
          playerY: attachPt.y - playerH * 0.10,
          vx: launchVx,
          vy: launchVy,
          facing,
          onGround: false,
          jumpedOff: true,
        };
      }

      return {
        attached: true,
        playerX: attachPt.x - playerW * 0.5,
        playerY: attachPt.y - playerH * 0.10,
        vx: 0,
        vy: 0,
        facing,
        onGround: false,
        jumpedOff: false,
      };
    }
  }

  // Not currently attached: detect nearest grabbable vine for contextual UI & grab input
  const pCx = player.playerX + playerW * 0.5;
  const pCy = player.playerY + playerH * 0.10;
  const nearest = findNearestGrabbableVine(vines, pCx, pCy, playerVine, 54);
  playerVine.nearVineId = nearest ? nearest.vine.id : null;

  const wantsGrab = input.up || input.grabPressed;
  if (nearest && wantsGrab && playerVine.grabCooldown <= 0) {
    playerVine.activeVineId = nearest.vine.id;
    playerVine.climbDist = nearest.climbDist;
    // Transfer horizontal player velocity into initial pendulum swing momentum
    const tangTransfer = (player.vx * 0.68) / Math.max(85, nearest.climbDist);
    nearest.vine.angularVel = Math.max(-2.6, Math.min(2.6, nearest.vine.angularVel + tangTransfer));
    callbacks?.onGrab?.(nearest.vine);

    const attachPt = getVinePoint(nearest.vine, playerVine.climbDist);
    return {
      attached: true,
      playerX: attachPt.x - playerW * 0.5,
      playerY: attachPt.y - playerH * 0.10,
      vx: 0,
      vy: 0,
      facing: player.facing,
      onGround: false,
      jumpedOff: false,
    };
  }

  return {
    attached: false,
    playerX: player.playerX,
    playerY: player.playerY,
    vx: player.vx,
    vy: player.vy,
    facing: player.facing,
    onGround: player.onGround,
    jumpedOff: false,
  };
}

export function renderInteractiveVines(
  ctx: CanvasRenderingContext2D,
  vines: readonly InteractiveVineRuntime[],
  playerVine: PlayerVineState,
  timeSec: number,
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const vine of vines) {
    const isActive = vine.id === playerVine.activeVineId;
    const isNear = vine.id === playerVine.nearVineId && !isActive;
    const segments = 10;

    // Subtle organic curving along pendulum velocity
    const flexAmt = Math.max(-6, Math.min(6, vine.angularVel * 3));
    const endPt = getVinePoint(vine, vine.length);
    const midPt = getVinePoint(vine, vine.length * 0.5);
    const ctrlX = midPt.x - Math.cos(vine.angle) * flexAmt;
    const ctrlY = midPt.y + Math.sin(vine.angle) * flexAmt * 0.35;

    // Canopy anchor knot
    ctx.fillStyle = '#5f462d';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(vine.anchorX, vine.anchorY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle golden-green glow highlight on interactive vines (distinguishes from decorative vines)
    if (isActive || isNear) {
      ctx.save();
      ctx.strokeStyle = isActive
        ? 'rgba(247, 201, 72, 0.58)'
        : 'rgba(182, 232, 134, 0.55)';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(vine.anchorX, vine.anchorY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, endPt.x, endPt.y);
      ctx.stroke();
      ctx.restore();
    }

    // Thick hand-drawn outer graphite stem outline
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(vine.anchorX, vine.anchorY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, endPt.x, endPt.y);
    ctx.stroke();

    // Inner bright leafy green vine core
    ctx.strokeStyle = isActive ? '#63b84c' : '#4a9e45';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(vine.anchorX, vine.anchorY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, endPt.x, endPt.y);
    ctx.stroke();

    // Organic leaf pairs along the vine
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const u = 1 - t;
      const lx = u * u * vine.anchorX + 2 * u * t * ctrlX + t * t * endPt.x;
      const ly = u * u * vine.anchorY + 2 * u * t * ctrlY + t * t * endPt.y;
      const side = i % 2 === 0 ? 1 : -1;
      const leafAngle = -vine.angle + side * 0.72 + Math.sin(timeSec * 2 + vine.leafSeed + i) * 0.08;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(leafAngle);
      ctx.fillStyle = i % 3 === 0 ? '#7fd15e' : '#5bb34b';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(side * 9, 0, 10, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Bottom grab-loop grip knot cue (golden-cream knot so players instantly spot interactive vines!)
    const gripPt = getVinePoint(vine, vine.maxClimbDist);
    ctx.fillStyle = isNear || isActive ? '#f7c948' : '#e6d8a2';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(gripPt.x, gripPt.y, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isActive) {
      const holdPt = getVinePoint(vine, playerVine.climbDist);
      ctx.fillStyle = '#f7c948';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(holdPt.x, holdPt.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Subtle floating "GRAB ↑" badge when nearby and not yet holding
    if (isNear) {
      const bob = Math.sin(timeSec * 5.2) * 3.5;
      ctx.fillStyle = '#fff9e2';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(gripPt.x - 36, gripPt.y - 38 + bob, 72, 22, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2c6b32';
      ctx.font = `700 11px ${THEME.fontDisplay}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GRAB ↑', gripPt.x, gripPt.y - 27 + bob);
    }
  }

  ctx.restore();
}
