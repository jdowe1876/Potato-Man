// tslint:disable
/* eslint-disable */
import {
  STAR_TOWN_ASSET_META,
  STAR_TOWN_ASSETS,
  StarTownAssetId,
  THEME,
  UNLOCKED_LEVEL_STORAGE_KEY,
} from './constants';
import {HeroKind} from './levelData';
import {drawHeroHat, HatId, HERO_TRAITS} from './progression';
import {LEVEL_STARS_STORAGE_KEY} from './rewards';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {approach} from './TouchControls';
import {playJumpWhoosh, playLandingThud} from './utils/naturalSfx';

// ============================================================================
// starTown.ts — Phase 2: Star Town Shopping Village & Spud's Style Shop
//
// Peaceful, sunlit, zero-enemy, zero-hazard side-scrolling sketchbook village!
// Coordinates align seamlessly with the game's 1376x768 canvas viewport.
//
import {EXPLORER_HAT} from './shopItems';
import type {ShopCatalog} from './shopSystem';

export const SPUDS_CATALOG: ShopCatalog = {id: 'spuds_style', items: [EXPLORER_HAT]};
// ============================================================================

export type StarTownMode = 'village' | 'spuds_shop';
export type StarTownInteractKind = 'enter_spuds' | 'exit_shop' | 'browse' | 'coming_soon' | null;

export const STAR_TOWN_LAYOUT = {
  viewW: 1376,
  viewH: 768,
  worldWidth: 2860,
  floorY: 636,
  shopFloorY: 642,
  villageSpawnX: 165,
  leftBound: 28,
  rightBound: 2820,
  shopLeftBound: 52,
  shopRightBound: 1320,
  shopSpawnFromDoorX: 185,
  spudsDoorExitTriggerX: 235,
  interactRadius: 125,
} as const;

export interface StorefrontDef extends ShopCatalog {
  id: 'spuds_style' | 'happy_feet' | 'windup_garage' | 'golden_emporium';
  assetId: StarTownAssetId;
  name: string;
  signText: string;
  tagline: string;
  enterable: boolean;
  centerX: number;
  drawH: number;
  ratio: number;
  doorOffsetFrac: number; // fraction across drawW where doorway center lies
  // Signboard panel coordinates as fraction of drawn image box (0..1)
  signBox: {x: number; y: number; w: number; h: number; bg: string; text: string; border: string};
  hasCardCrop?: boolean; // shop_happy_feet postcard framing
}

export const STAR_TOWN_SHOPS: readonly StorefrontDef[] = [
  {
    id: 'spuds_style',
    items: SPUDS_CATALOG.items,
    assetId: 'shop_spuds_style',
    name: "Spud's Style Shop",
    signText: "Spud's Style Shop",
    tagline: 'Clothing, hats, ties & sunglasses',
    enterable: true,
    centerX: 500,
    drawH: 446,
    ratio: STAR_TOWN_ASSET_META.shop_spuds_style.ratio,
    doorOffsetFrac: 0.305,
    signBox: {
      x: 0.125,
      y: 0.548,
      w: 0.75,
      h: 0.072,
      bg: '#c7e9d2',
      text: '#224532',
      border: '#325b44',
    },
  },
  {
    id: 'happy_feet',
    items: [],
    assetId: 'shop_happy_feet',
    name: 'Happy Feet',
    signText: 'Happy Feet',
    tagline: 'Shoes, boots & slippers',
    enterable: false,
    centerX: 1135,
    drawH: 438,
    ratio: STAR_TOWN_ASSET_META.shop_happy_feet.ratio,
    doorOffsetFrac: 0.325,
    hasCardCrop: true,
    signBox: {
      x: 0.465,
      y: 0.488,
      w: 0.365,
      h: 0.068,
      bg: '#b7daf0',
      text: '#1f3c52',
      border: '#365f7a',
    },
  },
  {
    id: 'windup_garage',
    items: [],
    assetId: 'shop_windup_garage',
    name: 'The Wind-Up Garage',
    signText: 'Wind-Up Garage',
    tagline: 'Bicycles, scooters & wind-up cars',
    enterable: false,
    centerX: 1775,
    drawH: 472,
    ratio: STAR_TOWN_ASSET_META.shop_windup_garage.ratio,
    doorOffsetFrac: 0.545,
    signBox: {
      x: 0.325,
      y: 0.535,
      w: 0.445,
      h: 0.056,
      bg: '#f7efd8',
      text: '#3c2b1e',
      border: '#6b4f34',
    },
  },
  {
    id: 'golden_emporium',
    items: [],
    assetId: 'shop_golden_emporium',
    name: 'Golden Star Emporium',
    signText: 'Golden Star Emporium',
    tagline: 'Rare & special merchandise',
    enterable: false,
    centerX: 2395,
    drawH: 476,
    ratio: STAR_TOWN_ASSET_META.shop_golden_emporium.ratio,
    doorOffsetFrac: 0.32,
    signBox: {
      x: 0.165,
      y: 0.578,
      w: 0.675,
      h: 0.068,
      bg: '#2b4fa3',
      text: '#ffe899',
      border: '#1c3470',
    },
  },
] as const;

export function getSpudsDoorWorldX(): number {
  const spud = STAR_TOWN_SHOPS[0];
  const drawW = Math.round(spud.drawH * spud.ratio);
  return spud.centerX - drawW * 0.5 + drawW * spud.doorOffsetFrac;
}

// ============================================================================
// SAFE LAZY IMAGE LOADER (fallback cache if any asset is still decoding)
// ============================================================================
const lazyImgCache = new Map<string, HTMLImageElement | null>();

function getSafeImage(
  assets: Record<string, HTMLImageElement | null>,
  id: StarTownAssetId,
): HTMLImageElement | null {
  const preloaded = assets[id];
  if (preloaded && preloaded.complete && preloaded.naturalWidth > 0) {
    return preloaded;
  }
  const url = STAR_TOWN_ASSETS[id];
  const existing = lazyImgCache.get(id);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return existing;
  }
  if (!lazyImgCache.has(id) && typeof Image !== 'undefined') {
    try {
      const img = new Image();
      img.onload = () => {
        lazyImgCache.set(id, img);
      };
      img.onerror = () => {
        lazyImgCache.set(id, null);
      };
      img.src = url;
      lazyImgCache.set(id, img);
    } catch {
      lazyImgCache.set(id, null);
    }
  }
  return null;
}

// ============================================================================
// UNLOCK CHECK — Automatic for players who already beat World 1 Level 1!
// ============================================================================
export function isStarTownUnlocked(
  progressStars?: Record<string, number>,
  unlockedRegularLevel?: number,
): boolean {
  // 1. Check live passed unlockedRegularLevel (2+ means W1 L1 was cleared!)
  if (typeof unlockedRegularLevel === 'number' && unlockedRegularLevel >= 2) {
    return true;
  }

  // 2. Check live passed progress stars map (W1 L1 or ANY later W1 / W2 level!)
  const checkStarsMap = (stars: Record<string, unknown> | undefined): boolean => {
    if (!stars || typeof stars !== 'object') return false;
    const qualifyingKeys = [
      'world1_level1',
      'level1',
      'world1_level2',
      'world1_level3',
      'world1_level4',
      'world2_level1',
      'world2_level2',
      'world2_level3',
      'world2_level4',
    ];
    for (const k of qualifyingKeys) {
      const n = Number(stars[k]);
      if (Number.isFinite(n) && n >= 1) return true;
    }
    return false;
  };
  if (checkStarsMap(progressStars)) return true;

  // 3. Check localStorage fallback keys safely (iPad Safari private-mode safe)
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const rawUnlocked = Number(
      window.localStorage.getItem(UNLOCKED_LEVEL_STORAGE_KEY),
    );
    if (Number.isFinite(rawUnlocked) && rawUnlocked >= 2) return true;

    const rawProg = window.localStorage.getItem('potato_sketch_progress_v1');
    if (rawProg) {
      const parsed = JSON.parse(rawProg) as {stars?: Record<string, unknown>};
      if (checkStarsMap(parsed?.stars)) return true;
    }

    const rawLegacy = window.localStorage.getItem(LEVEL_STARS_STORAGE_KEY);
    if (rawLegacy) {
      const parsed = JSON.parse(rawLegacy) as Record<string, unknown>;
      if (checkStarsMap(parsed)) return true;
    }
  } catch {
    // Ignore storage read errors cleanly
  }
  return false;
}

// ============================================================================
// RUNTIME STATE
// ============================================================================
export interface StarTownMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  isPetal: boolean;
  color: string;
}

export interface StarTownState {
  mode: StarTownMode;
  time: number;
  cameraX: number;
  // Transition fade curtain (0 = clear, 1 = opaque warm paper)
  fadeAlpha: number;
  fadeTarget: 'none' | 'spuds_shop' | 'village';
  interactCooldown: number;
  // Prompt/UI mirror
  nearInteract: StarTownInteractKind;
  nearShopId: StorefrontDef['id'] | null;
  nearShopkeeper: boolean;
  // Animated Turnip Tailor shopkeeper state
  shopkeeperAnim: SpriteAnimationState;
  // Gentle village ambiance (sunlit dust motes & blossoms)
  motes: StarTownMote[];
}

function createInitialMotes(): StarTownMote[] {
  const motes: StarTownMote[] = [];
  const petalColors = ['#f9c6d4', '#fff4cc', '#fde2e8', '#e6f5dc'];
  for (let i = 0; i < 24; i++) {
    const isPetal = i % 3 === 0;
    motes.push({
      x: (i * 127) % STAR_TOWN_LAYOUT.worldWidth,
      y: 70 + ((i * 89) % 520),
      r: isPetal ? 5 + (i % 3) : 2.2 + (i % 2) * 1.1,
      vx: isPetal ? 14 + (i % 4) * 5 : 4 + (i % 3) * 2,
      vy: isPetal ? 12 + (i % 3) * 4 : -2 + (i % 3) * 2,
      phase: i * 1.13,
      isPetal,
      color: isPetal ? petalColors[i % petalColors.length] : 'rgba(255, 248, 212, 0.85)',
    });
  }
  return motes;
}

export function createInitialStarTownState(): StarTownState {
  return {
    mode: 'village',
    time: 0,
    cameraX: 0,
    fadeAlpha: 0.45,
    fadeTarget: 'none',
    interactCooldown: 0.35,
    nearInteract: null,
    nearShopId: null,
    nearShopkeeper: false,
    shopkeeperAnim: {currentAction: 'idle', currentFrame: 0, timer: 0},
    motes: createInitialMotes(),
  };
}

export function requestStarTownTransition(
  st: StarTownState,
  target: 'spuds_shop' | 'village',
): boolean {
  if (st.fadeTarget !== 'none' || st.interactCooldown > 0) return false;
  if (st.mode === target) return false;
  st.fadeTarget = target;
  st.interactCooldown = 0.55;
  return true;
}

export interface StarTownPlayer {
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
  squashX: number;
  squashY: number;
  animState: SpriteAnimationState;
}

export interface StarTownInput {
  moveAxis: number;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  interactJustPressed: boolean;
  usingTouch: boolean;
}

export interface StarTownPhysicsConfig {
  maxSpeedX: number;
  jumpForce: number;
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
}

export function updateStarTown(
  st: StarTownState,
  player: StarTownPlayer,
  hero: HeroKind,
  input: StarTownInput,
  heroRenderer: SpriteRenderer,
  shopkeeperRenderer: SpriteRenderer,
  cfg: StarTownPhysicsConfig,
  dt: number,
  callbacks: {
    playJump: () => void;
    playDoorChime: () => void;
    onModeChanged: (mode: StarTownMode) => void;
  },
): void {
  st.time += dt;
  if (st.interactCooldown > 0) {
    st.interactCooldown = Math.max(0, st.interactCooldown - dt);
  }

  // Always animate the friendly Turnip Tailor shopkeeper smoothly
  st.shopkeeperAnim = shopkeeperRenderer.getNextState(st.shopkeeperAnim, dt);

  // Drift sunlit dust motes & gentle blossoms
  for (const m of st.motes) {
    m.x += m.vx * dt;
    m.y += m.vy * dt + Math.sin(st.time * 1.8 + m.phase) * (m.isPetal ? 12 : 4) * dt;
    if (m.x > STAR_TOWN_LAYOUT.worldWidth + 20) m.x = -20;
    if (m.x < -20) m.x = STAR_TOWN_LAYOUT.worldWidth + 20;
    if (m.y > STAR_TOWN_LAYOUT.floorY - 12) {
      m.y = 40;
      m.x = (m.x + 173) % STAR_TOWN_LAYOUT.worldWidth;
    } else if (m.y < 30) {
      m.y = STAR_TOWN_LAYOUT.floorY - 60;
    }
  }

  // Handle brief smooth cream/ink fade transition between Village & Spud's Style Shop
  if (st.fadeTarget !== 'none') {
    st.fadeAlpha = Math.min(1, st.fadeAlpha + dt * 4.4);
    if (st.fadeAlpha >= 0.99) {
      const nextMode = st.fadeTarget;
      st.fadeTarget = 'none';
      st.mode = nextMode;
      st.interactCooldown = 0.45;
      if (nextMode === 'spuds_shop') {
        player.x = STAR_TOWN_LAYOUT.shopSpawnFromDoorX;
        player.y = STAR_TOWN_LAYOUT.shopFloorY - player.h;
        player.vx = 0;
        player.vy = 0;
        player.facing = 'right';
        player.isGrounded = true;
        st.cameraX = 0;
      } else {
        // Place hero cleanly right outside Spud's Style Shop door!
        const doorX = getSpudsDoorWorldX();
        player.x = doorX - player.w * 0.5;
        player.y = STAR_TOWN_LAYOUT.floorY - player.h;
        player.vx = 0;
        player.vy = 0;
        player.facing = 'right';
        player.isGrounded = true;
        st.cameraX = Math.max(
          0,
          Math.min(
            STAR_TOWN_LAYOUT.worldWidth - STAR_TOWN_LAYOUT.viewW,
            player.x - STAR_TOWN_LAYOUT.viewW * 0.36,
          ),
        );
      }
      player.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
      callbacks.onModeChanged(nextMode);
    }
    return;
  }
  if (st.fadeAlpha > 0) {
    st.fadeAlpha = Math.max(0, st.fadeAlpha - dt * 3.8);
  }

  // Shared responsive hero movement & jump physics (honors Potato & Carrot traits!)
  const traits = HERO_TRAITS[hero];
  const maxSpeed = cfg.maxSpeedX * traits.maxSpeedMult;
  const gAccel = cfg.groundAccel * traits.turnAccelMult;
  const gDecel = cfg.groundDecel * traits.turnAccelMult;
  const sDecel = cfg.skidDecel * traits.turnAccelMult;
  const coyoteWindow = input.usingTouch ? cfg.coyoteSec + 0.05 : cfg.coyoteSec;
  const bufferWindow = input.usingTouch ? cfg.bufferSec + 0.05 : cfg.bufferSec;

  if (player.isGrounded) player.coyoteTimer = 0;
  else player.coyoteTimer += dt;
  if (input.jumpJustPressed) player.jumpBufferTimer = bufferWindow;
  else if (player.jumpBufferTimer > 0) {
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  }

  if (Math.abs(input.moveAxis) > 0.01) {
    const targetVx = input.moveAxis * maxSpeed;
    const reversing =
      player.isGrounded &&
      Math.sign(input.moveAxis) !== Math.sign(player.vx) &&
      Math.abs(player.vx) > 65;
    const accel = reversing ? sDecel : player.isGrounded ? gAccel : cfg.airAccel;
    if (player.vx < targetVx) player.vx = Math.min(targetVx, player.vx + accel * dt);
    else if (player.vx > targetVx) player.vx = Math.max(targetVx, player.vx - accel * dt);
    player.facing = input.moveAxis > 0 ? 'right' : 'left';
  } else {
    const decel = player.isGrounded ? gDecel : cfg.airDecel;
    if (Math.abs(player.vx) <= decel * dt) player.vx = 0;
    else player.vx -= Math.sign(player.vx) * decel * dt;
  }

  if (player.jumpBufferTimer > 0 && player.coyoteTimer <= coyoteWindow) {
    player.vy = cfg.jumpForce;
    player.isGrounded = false;
    player.coyoteTimer = coyoteWindow + 1;
    player.jumpBufferTimer = 0;
    player.squashX = 0.8;
    player.squashY = 1.24;
    callbacks.playJump();
    playJumpWhoosh();
  }
  if (input.jumpJustReleased && player.vy < -140) {
    player.vy *= cfg.jumpCut;
  }

  let grav = cfg.gravityFalling;
  if (player.vy < 0) {
    grav =
      Math.abs(player.vy) < cfg.apexThreshold ? cfg.gravityApex : cfg.gravityRising;
  } else if (Math.abs(player.vy) < cfg.apexThreshold) {
    grav = cfg.gravityApex;
  } else if (input.jumpHeld) {
    grav = cfg.gravityFalling * traits.fallHoldGravityMult;
  }
  player.vy = Math.min(cfg.maxFallSpeed, player.vy + grav * dt);

  const floorY =
    st.mode === 'village' ? STAR_TOWN_LAYOUT.floorY : STAR_TOWN_LAYOUT.shopFloorY;
  const leftBound =
    st.mode === 'village' ? STAR_TOWN_LAYOUT.leftBound : STAR_TOWN_LAYOUT.shopLeftBound;
  const rightBound =
    st.mode === 'village'
      ? STAR_TOWN_LAYOUT.rightBound - player.w
      : STAR_TOWN_LAYOUT.shopRightBound - player.w;

  const wasGrounded = player.isGrounded;
  const prevVy = player.vy;
  player.x = Math.max(leftBound, Math.min(rightBound, player.x + player.vx * dt));
  player.y += player.vy * dt;
  if (player.y < 120) {
    player.y = 120;
    player.vy = Math.max(0, player.vy);
  }
  if (player.y + player.h >= floorY) {
    if (!wasGrounded && prevVy > 160) {
      player.squashX = 1.2;
      player.squashY = 0.82;
      playLandingThud(st.mode === 'village' ? 'concrete' : 'wood');
    }
    player.y = floorY - player.h;
    player.vy = 0;
    player.isGrounded = true;
  } else {
    player.isGrounded = false;
  }

  player.squashX = approach(player.squashX, 1, 14, dt);
  player.squashY = approach(player.squashY, 1, 14, dt);

  const nextAct = !player.isGrounded
    ? 'jump'
    : Math.abs(player.vx) > 22
      ? 'run'
      : 'idle';
  if (player.animState.currentAction !== nextAct) {
    player.animState = {currentAction: nextAct, currentFrame: 0, timer: 0};
  }
  player.animState = heroRenderer.getNextState(player.animState, dt);

  // Proximity detection & interactions
  const pCx = player.x + player.w * 0.5;
  if (st.mode === 'village') {
    const spudsDoorX = getSpudsDoorWorldX();
    if (Math.abs(pCx - spudsDoorX) <= STAR_TOWN_LAYOUT.interactRadius) {
      st.nearInteract = 'enter_spuds';
      st.nearShopId = 'spuds_style';
      st.nearShopkeeper = false;
    } else {
      let foundShop: StorefrontDef | null = null;
      for (const s of STAR_TOWN_SHOPS) {
        if (s.enterable) continue;
        const drawW = Math.round(s.drawH * s.ratio);
        const doorX = s.centerX - drawW * 0.5 + drawW * s.doorOffsetFrac;
        if (Math.abs(pCx - doorX) <= 138 || Math.abs(pCx - s.centerX) <= drawW * 0.44) {
          foundShop = s;
          break;
        }
      }
      if (foundShop) {
        st.nearInteract = 'coming_soon';
        st.nearShopId = foundShop.id;
      } else {
        st.nearInteract = null;
        st.nearShopId = null;
      }
      st.nearShopkeeper = false;
    }

    // Smooth camera follow clamped cleanly to village bounds
    const lead = player.facing === 'right' ? 95 : -55;
    const targetCam = Math.max(
      0,
      Math.min(
        STAR_TOWN_LAYOUT.worldWidth - STAR_TOWN_LAYOUT.viewW,
        player.x - STAR_TOWN_LAYOUT.viewW * 0.44 + lead,
      ),
    );
    st.cameraX = approach(st.cameraX, targetCam, 6.5, dt);

    if (input.interactJustPressed && st.nearInteract === 'enter_spuds') {
      if (requestStarTownTransition(st, 'spuds_shop')) {
        callbacks.playDoorChime();
      }
    }
  } else {
    // Inside Spud's Style Shop
    st.cameraX = 0;
    st.nearShopId = null;
    st.nearInteract =
      player.x <= STAR_TOWN_LAYOUT.spudsDoorExitTriggerX ? 'exit_shop' : null;
    st.nearShopkeeper = Math.abs(pCx - 700) <= 170;
    if (st.nearShopkeeper) st.nearInteract = 'browse';

    if (input.interactJustPressed && st.nearInteract === 'exit_shop') {
      if (requestStarTownTransition(st, 'village')) {
        callbacks.playDoorChime();
      }
    }
  }
}

// ============================================================================
// DRAWING HELPERS (Hand-sketched charm, aspect-locked portable props!)
// ============================================================================

function drawHandDrawnSignboard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  style: {bg: string; text: string; border: string},
): void {
  ctx.save();
  ctx.fillStyle = style.bg;
  ctx.strokeStyle = style.border;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.stroke();

  // Tiny brass corner nails
  ctx.fillStyle = '#c89b3c';
  for (const [nx, ny] of [
    [x + 6, y + 6],
    [x + w - 6, y + 6],
    [x + 6, y + h - 6],
    [x + w - 6, y + h - 6],
  ]) {
    ctx.beginPath();
    ctx.arc(nx, ny, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fit bold readable hand-sketched label comfortably inside board
  ctx.fillStyle = style.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let fontSize = Math.max(12, Math.min(20, Math.floor(h * 0.56)));
  ctx.font = `700 ${fontSize}px ${THEME.fontDisplay}`;
  const maxTextW = w - 18;
  const measured = ctx.measureText(text).width;
  if (measured > maxTextW && maxTextW > 12) {
    fontSize = Math.max(10, Math.floor(fontSize * (maxTextW / measured)));
    ctx.font = `700 ${fontSize}px ${THEME.fontDisplay}`;
  }
  ctx.fillText(text, x + w * 0.5, y + h * 0.52);
  ctx.restore();
}

function drawComingSoonHangSign(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  time: number,
  seed: number,
): void {
  const sway = Math.sin(time * 2.1 + seed) * 0.045;
  ctx.save();
  ctx.translate(cx, topY);
  ctx.rotate(sway);

  // Two cute little twine strings
  ctx.strokeStyle = '#6d5336';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, -12);
  ctx.lineTo(-22, 4);
  ctx.moveTo(26, -12);
  ctx.lineTo(22, 4);
  ctx.stroke();

  // Hand-drawn wooden hanging plaque
  ctx.fillStyle = '#fff3d4';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-56, 2, 112, 30, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a05525';
  ctx.font = `700 13px ${THEME.fontDisplay}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Coming Soon!', 0, 17.5);
  ctx.restore();
}

function drawPicketFenceSegment(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  width: number,
): void {
  ctx.save();
  ctx.fillStyle = '#f5ead2';
  ctx.strokeStyle = '#5c4b37';
  ctx.lineWidth = 2.1;
  ctx.lineJoin = 'round';
  // Horizontal rails
  ctx.fillRect(x, groundY - 40, width, 7);
  ctx.strokeRect(x, groundY - 40, width, 7);
  ctx.fillRect(x, groundY - 20, width, 7);
  ctx.strokeRect(x, groundY - 20, width, 7);
  // Pickets
  const picketW = 13;
  const gap = 8;
  for (let px = x + 3; px + picketW <= x + width; px += picketW + gap) {
    ctx.beginPath();
    ctx.moveTo(px, groundY);
    ctx.lineTo(px, groundY - 46);
    ctx.lineTo(px + picketW * 0.5, groundY - 56);
    ctx.lineTo(px + picketW, groundY - 46);
    ctx.lineTo(px + picketW, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawFloatingPinkBalloon(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  time: number,
): void {
  const bx = anchorX + Math.sin(time * 1.45) * 14;
  const by = anchorY - 115 + Math.cos(time * 1.9) * 9;
  ctx.save();
  // Soft twine string curving gently down to post
  ctx.strokeStyle = '#5a4d42';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.quadraticCurveTo(anchorX + (bx - anchorX) * 0.35 - 10, anchorY - 56, bx, by + 26);
  ctx.stroke();

  // Knot
  ctx.fillStyle = '#e586a4';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - 4, by + 26);
  ctx.lineTo(bx + 4, by + 26);
  ctx.lineTo(bx, by + 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump hand-drawn pink balloon
  ctx.fillStyle = '#f9aec4';
  ctx.beginPath();
  ctx.ellipse(bx, by, 21, 25, Math.sin(time * 1.45) * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft glossy highlight arc
  ctx.strokeStyle = '#fff5f8';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(bx - 6, by - 7, 9, Math.PI * 1.05, Math.PI * 1.52);
  ctx.stroke();
  ctx.restore();
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  title: string,
  subtitle?: string,
  badge?: string,
  accentColor = '#326348',
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = `700 18px ${THEME.fontDisplay}`;
  const titleW = ctx.measureText(title).width;
  ctx.font = `600 14px ${THEME.fontBody}`;
  const subW = subtitle ? ctx.measureText(subtitle).width : 0;
  const boxW = Math.max(196, Math.min(410, Math.max(titleW, subW) + 46));
  const boxH = badge ? 76 : subtitle ? 58 : 42;
  const bx = cx - boxW * 0.5;
  const by = bottomY - boxH;

  // Soft shadow
  ctx.fillStyle = 'rgba(45, 40, 34, 0.16)';
  ctx.beginPath();
  ctx.roundRect(bx + 3, by + 4, boxW, boxH, 16);
  ctx.fill();

  // Cream sketchbook speech bubble body
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 16);
  ctx.fill();
  ctx.stroke();

  // Pointer tail
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.moveTo(cx - 10, by + boxH - 1);
  ctx.lineTo(cx, by + boxH + 11);
  ctx.lineTo(cx + 10, by + boxH - 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 10, by + boxH - 1);
  ctx.lineTo(cx, by + boxH + 11);
  ctx.lineTo(cx + 10, by + boxH - 1);
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.font = `700 17px ${THEME.fontDisplay}`;
  ctx.fillText(title, cx, by + (subtitle ? 20 : boxH * 0.5));

  if (subtitle) {
    ctx.fillStyle = '#5a5248';
    ctx.font = `600 14px ${THEME.fontBody}`;
    ctx.fillText(subtitle, cx, by + 39);
  }
  if (badge) {
    ctx.fillStyle = '#ffe899';
    ctx.strokeStyle = '#9a6800';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 56, by + 50, 112, 20, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5e3d00';
    ctx.font = `700 12px ${THEME.fontDisplay}`;
    ctx.fillText(badge, cx, by + 60.5);
  }
  ctx.restore();
}

function drawVillageScene(
  ctx: CanvasRenderingContext2D,
  st: StarTownState,
  assets: Record<string, HTMLImageElement | null>,
  player: StarTownPlayer,
  hero: HeroKind,
  selectedHat: HatId,
  heroRenderer: SpriteRenderer,
): void {
  const vw = STAR_TOWN_LAYOUT.viewW;
  const vh = STAR_TOWN_LAYOUT.viewH;
  const floorY = STAR_TOWN_LAYOUT.floorY;

  // 1. Warm sunlit Star Town backdrop with gentle parallax drift (overscanned to hide thin outer frame line)
  const bgImg = getSafeImage(assets, 'bg_star_town');
  if (bgImg) {
    const overscan = 16;
    const drawW = vw + overscan * 2;
    const drawH = vh + overscan * 2;
    const pOffset = st.cameraX * 0.22;
    const period = drawW * 2;
    const bgX = ((pOffset % period) + period) % period;
    for (let rep = 0; rep < 3; rep++) {
      const dx = Math.round(-bgX + rep * drawW) - overscan;
      if (dx >= vw || dx + drawW <= 0) continue;
      if (rep % 2 === 1) {
        ctx.save();
        ctx.translate(dx + drawW, -overscan);
        ctx.scale(-1, 1);
        ctx.drawImage(bgImg, 0, 0, drawW + 2, drawH);
        ctx.restore();
      } else {
        ctx.drawImage(bgImg, dx, -overscan, drawW + 2, drawH);
      }
    }
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, vh);
    sky.addColorStop(0, '#fdf6e6');
    sky.addColorStop(0.7, '#eef2df');
    sky.addColorStop(1, '#dfd9cc');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, vw, vh);
  }

  // 2. Charming cobblestone promenade ground strip along floorY
  const camX = st.cameraX;
  ctx.save();
  ctx.fillStyle = '#e7e0d2';
  ctx.fillRect(0, floorY, vw, vh - floorY);
  // Subtle sidewalk curb highlight
  ctx.fillStyle = '#f4eee0';
  ctx.fillRect(0, floorY, vw, 12);
  // Hand-drawn cobblestone joints scrolling with camera
  ctx.strokeStyle = 'rgba(72, 62, 50, 0.28)';
  ctx.lineWidth = 2;
  const stoneW = 74;
  const startStone = Math.floor(camX / stoneW) * stoneW;
  for (let wx = startStone; wx <= camX + vw + stoneW; wx += stoneW) {
    const sx = wx - camX;
    ctx.beginPath();
    ctx.moveTo(sx, floorY + 12);
    ctx.quadraticCurveTo(sx - 5, floorY + 34, sx + 2, floorY + 52);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(sx + 8, floorY + 56, 56, 26, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(sx + 34, floorY + 92, 56, 26, 8);
    ctx.stroke();
  }
  // Crisp dashed ink promenade edge line
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, floorY + 1);
  ctx.lineTo(vw, floorY + 1);
  ctx.stroke();
  ctx.restore();

  // 3. Picket fence segments between shops (cozy storybook charm!)
  for (const fx of [125, 765, 1390, 2005, 2600]) {
    const sx = fx - camX;
    if (sx + 160 < -20 || sx > vw + 20) continue;
    drawPicketFenceSegment(ctx, sx, floorY, 135);
  }

  // 4. Floating pink hand-drawn balloon tied gently by Spud's Style Shop fence!
  const balloonAnchorX = 200 - camX;
  if (balloonAnchorX > -80 && balloonAnchorX < vw + 80) {
    drawFloatingPinkBalloon(ctx, balloonAnchorX, floorY - 52, st.time);
  }

  // 5. Street lamps & park benches behind storefronts/promenade edge
  const lampImg = getSafeImage(assets, 'prop_star_town_lamp');
  const lampH = 290;
  const lampW = Math.round(lampH * STAR_TOWN_ASSET_META.prop_star_town_lamp.ratio);
  for (const lx of [265, 845, 1465, 2095, 2675]) {
    const sx = lx - camX - lampW * 0.5;
    if (sx + lampW < -40 || sx > vw + 40) continue;
    // Soft warm amber lantern glow halo
    const gx = lx - camX - 6;
    const gy = floorY - lampH + 40;
    const pulse = 0.85 + Math.sin(st.time * 2.3 + lx * 0.01) * 0.12;
    const glow = ctx.createRadialGradient(gx, gy, 6, gx, gy, 68 * pulse);
    glow.addColorStop(0, 'rgba(255, 214, 102, 0.42)');
    glow.addColorStop(1, 'rgba(255, 214, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, gy, Math.max(0, 68 * pulse), 0, Math.PI * 2);
    ctx.fill();

    if (lampImg) {
      ctx.drawImage(lampImg, sx, floorY - lampH + 8, lampW, lampH);
    } else {
      ctx.fillStyle = '#4e6f56';
      ctx.fillRect(lx - camX - 4, floorY - 220, 8, 220);
      ctx.fillStyle = '#ffd666';
      ctx.fillRect(lx - camX - 14, floorY - 252, 28, 32);
    }
  }

  // Cozy village benches
  const benchImg = getSafeImage(assets, 'prop_star_town_bench');
  const benchH = 74;
  const benchW = Math.round(benchH * STAR_TOWN_ASSET_META.prop_star_town_bench.ratio);
  for (const bx of [820, 1460, 2090]) {
    const sx = bx - camX - benchW * 0.5;
    if (sx + benchW < -40 || sx > vw + 40) continue;
    if (benchImg) {
      ctx.drawImage(benchImg, sx, floorY - benchH + 8, benchW, benchH);
    } else {
      ctx.fillStyle = '#c4935a';
      ctx.fillRect(sx, floorY - 40, benchW, 18);
    }
  }

  // 6. The Four Distinct Colorful Star Town Storefronts!
  for (let i = 0; i < STAR_TOWN_SHOPS.length; i++) {
    const shop = STAR_TOWN_SHOPS[i];
    const drawH = shop.drawH;
    const drawW = Math.round(drawH * shop.ratio);
    const sx = shop.centerX - camX - drawW * 0.5;
    const sy = floorY - drawH + 8;
    if (sx + drawW < -80 || sx > vw + 80) continue;

    // Ground contact shadow beneath building
    ctx.save();
    ctx.fillStyle = 'rgba(45, 40, 34, 0.16)';
    ctx.beginPath();
    ctx.ellipse(shop.centerX - camX, floorY + 6, Math.max(0, drawW * 0.48), 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const img = getSafeImage(assets, shop.assetId);
    if (img) {
      if (shop.hasCardCrop) {
        // shop_happy_feet.png has a soft cream postcard frame: trim outer edge & clip cleanly!
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(sx + 2, sy + 2, drawW - 4, drawH - 4, 16);
        ctx.clip();
        ctx.drawImage(
          img,
          16,
          16,
          Math.max(10, img.naturalWidth - 32),
          Math.max(10, img.naturalHeight - 32),
          sx,
          sy,
          drawW,
          drawH,
        );
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = 'rgba(65, 58, 48, 0.32)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(sx + 2, sy + 2, drawW - 4, drawH - 4, 16);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.drawImage(img, sx, sy, drawW, drawH);
      }
    } else {
      ctx.fillStyle = shop.signBox.bg;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 3;
      ctx.fillRect(sx, sy + 60, drawW, drawH - 60);
      ctx.strokeRect(sx, sy + 60, drawW, drawH - 60);
    }

    // Soft warm amber doorway glow when player approaches Spud's Style Shop!
    if (shop.enterable && st.nearShopId === shop.id) {
      const doorX = sx + drawW * shop.doorOffsetFrac;
      const doorY = floorY - 82;
      const glow = ctx.createRadialGradient(doorX, doorY, 10, doorX, doorY, 96);
      glow.addColorStop(0, 'rgba(255, 224, 128, 0.56)');
      glow.addColorStop(1, 'rgba(255, 224, 128, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(doorX, doorY, 72, 92, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp, readable hand-drawn wooden fascia signboard painted squarely over blank panel!
    const sb = shop.signBox;
    drawHandDrawnSignboard(
      ctx,
      sx + drawW * sb.x,
      sy + drawH * sb.y,
      drawW * sb.w,
      drawH * sb.h,
      shop.signText,
      sb,
    );

    // Charming dangling "Coming Soon!" plaque on the 3 upcoming storefronts
    if (!shop.enterable) {
      drawComingSoonHangSign(
        ctx,
        sx + drawW * shop.doorOffsetFrac,
        sy + drawH * (sb.y + sb.h + 0.045),
        st.time,
        i * 1.7,
      );
    }
  }

  // 7. Potted topiary & flower planters flanking Spud's & Golden Star Emporium
  const planterImg = getSafeImage(assets, 'prop_star_town_planter');
  const planterH = 88;
  const planterW = Math.round(planterH * STAR_TOWN_ASSET_META.prop_star_town_planter.ratio);
  for (const px of [315, 695, 2215, 2575]) {
    const sx = px - camX - planterW * 0.5;
    if (sx + planterW < -30 || sx > vw + 30) continue;
    if (planterImg) {
      ctx.drawImage(planterImg, sx, floorY - planterH + 8, planterW, planterH);
    } else {
      ctx.fillStyle = '#789e64';
      ctx.beginPath();
      ctx.arc(px - camX, floorY - 46, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 8. Active Hero (Potato or Carrot) with equipped hat!
  drawStarTownHero(ctx, player, hero, selectedHat, heroRenderer, assets, camX, st.time);

  // 9. Storefront proximity speech bubble prompts
  if (st.nearInteract === 'enter_spuds') {
    const spudDoorX = getSpudsDoorWorldX() - camX;
    const bob = Math.sin(st.time * 4.2) * 4;
    drawSpeechBubble(
      ctx,
      Math.max(150, Math.min(vw - 150, spudDoorX)),
      floorY - 210 + bob,
      "Spud's Style Shop — Press E / ↑",
      'Clothing, hats, ties & sunglasses',
      'Open to Visit!',
      '#22543d',
    );
  } else if (st.nearInteract === 'coming_soon' && st.nearShopId) {
    const shop = STAR_TOWN_SHOPS.find((s) => s.id === st.nearShopId);
    if (shop) {
      const bubbleX = Math.max(185, Math.min(vw - 185, shop.centerX - camX));
      drawSpeechBubble(
        ctx,
        bubbleX,
        floorY - 210 + Math.sin(st.time * 3.2) * 3,
        shop.name,
        shop.tagline,
        'Coming Soon!',
        '#6b4423',
      );
    }
  }

  // 10. Subtle sunlit dust motes & blossoms
  ctx.save();
  for (const m of st.motes) {
    const sx = m.x - camX;
    if (sx < -20 || sx > vw + 20) continue;
    ctx.fillStyle = m.color;
    ctx.beginPath();
    if (m.isPetal) {
      ctx.save();
      ctx.translate(sx, m.y);
      ctx.rotate(st.time * 1.4 + m.phase);
      ctx.ellipse(0, 0, m.r, m.r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.arc(sx, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSpudsShopInterior(
  ctx: CanvasRenderingContext2D,
  st: StarTownState,
  assets: Record<string, HTMLImageElement | null>,
  player: StarTownPlayer,
  hero: HeroKind,
  selectedHat: HatId,
  heroRenderer: SpriteRenderer,
  shopkeeperRenderer: SpriteRenderer,
): void {
  const vw = STAR_TOWN_LAYOUT.viewW;
  const vh = STAR_TOWN_LAYOUT.viewH;
  const floorY = STAR_TOWN_LAYOUT.shopFloorY;

  // 1. Cozy interior backdrop (slightly overscanned to remove outer border margin)
  const bgImg = getSafeImage(assets, 'bg_spuds_shop_interior');
  if (bgImg) {
    ctx.drawImage(bgImg, -14, -12, vw + 28, vh + 24);
  } else {
    ctx.fillStyle = '#fbf0d9';
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = '#d3a26b';
    ctx.fillRect(0, floorY - 30, vw, vh - floorY + 30);
  }

  // Soft honey-oak floor anchor line
  ctx.save();
  ctx.strokeStyle = 'rgba(84, 58, 32, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, floorY + 2);
  ctx.lineTo(vw - 40, floorY + 2);
  ctx.stroke();
  ctx.restore();

  // 2. Clearly marked wooden Exit Door on the left wall ("← Star Town")
  const ex = 64;
  const ey = floorY - 294;
  const ew = 148;
  const eh = 294;
  ctx.save();
  // Soft daylight beam spilling from the door window across the floorboards
  const beam = ctx.createLinearGradient(ex + ew * 0.5, ey + 80, ex + ew + 120, floorY + 45);
  beam.addColorStop(0, 'rgba(255, 245, 200, 0.34)');
  beam.addColorStop(1, 'rgba(255, 245, 200, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(ex + 22, ey + 110);
  ctx.lineTo(ex + ew - 22, ey + 110);
  ctx.lineTo(ex + ew + 115, floorY + 35);
  ctx.lineTo(ex + 10, floorY + 35);
  ctx.closePath();
  ctx.fill();

  // Door frame & wooden leaf
  ctx.fillStyle = '#735339';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(ex - 10, ey - 10, ew + 20, eh + 12, [16, 16, 2, 2]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a9dfc2';
  ctx.beginPath();
  ctx.roundRect(ex, ey, ew, eh, [10, 10, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // Warm sunlit window pane peeking out to Star Town!
  ctx.fillStyle = '#fff5cf';
  ctx.beginPath();
  ctx.roundRect(ex + 26, ey + 28, ew - 52, 92, 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#4f7a62';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ex + ew * 0.5, ey + 28);
  ctx.lineTo(ex + ew * 0.5, ey + 120);
  ctx.moveTo(ex + 26, ey + 74);
  ctx.lineTo(ex + ew - 26, ey + 74);
  ctx.stroke();

  // Panel molding & brass doorknob
  ctx.strokeStyle = '#4a735c';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(ex + 26, ey + 148, ew - 52, 114);
  ctx.fillStyle = '#f2c14e';
  ctx.strokeStyle = THEME.ink;
  ctx.beginPath();
  ctx.arc(ex + ew - 22, ey + 178, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Hand-drawn overhead lintel sign: "← Star Town"
  drawHandDrawnSignboard(ctx, ex + 4, ey - 48, ew - 8, 34, '← Star Town', {
    bg: '#fffaf0',
    text: '#224532',
    border: '#325b44',
  });

  // 3. Boutique Interior Props (exact aspect ratios, grounded on honey-oak floor!)
  // 3a. Clothing Rack (left-mid)
  const rackImg = getSafeImage(assets, 'prop_spuds_rack');
  const rackH = 290;
  const rackW = Math.round(rackH * STAR_TOWN_ASSET_META.prop_spuds_rack.ratio);
  const rackX = 278;
  ctx.save();
  ctx.fillStyle = 'rgba(65, 44, 24, 0.16)';
  ctx.beginPath();
  ctx.ellipse(rackX + rackW * 0.5, floorY + 3, Math.max(0, rackW * 0.44), 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (rackImg) {
    ctx.drawImage(rackImg, rackX, floorY - rackH + 8, rackW, rackH);
  }

  // 3b. Tall Oval Fitting Mirror (mid-right — stand beside it to admire your hat!)
  const mirrorImg = getSafeImage(assets, 'prop_spuds_mirror');
  const mirrorH = 304;
  const mirrorW = Math.round(mirrorH * STAR_TOWN_ASSET_META.prop_spuds_mirror.ratio);
  const mirrorX = 935;
  ctx.save();
  ctx.fillStyle = 'rgba(65, 44, 24, 0.16)';
  ctx.beginPath();
  ctx.ellipse(mirrorX + mirrorW * 0.5, floorY + 3, Math.max(0, mirrorW * 0.44), 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (mirrorImg) {
    ctx.drawImage(mirrorImg, mirrorX, floorY - mirrorH + 8, mirrorW, mirrorH);
  }

  // 3c. Tall Wooden Hat/Tie/Sunglasses Display Shelf (far right, cropped cleanly off paper margin!)
  const shelfImg = getSafeImage(assets, 'prop_spuds_shelves');
  if (shelfImg) {
    const sx = Math.round(shelfImg.naturalWidth * 0.145);
    const sy = Math.round(shelfImg.naturalHeight * 0.112);
    const sw = Math.round(shelfImg.naturalWidth * 0.725);
    const sh = Math.round(shelfImg.naturalHeight * 0.855);
    const shelfH = 350;
    const shelfW = Math.round(shelfH * (sw / Math.max(1, sh)));
    const dx = 1138;
    ctx.save();
    ctx.fillStyle = 'rgba(65, 44, 24, 0.16)';
    ctx.beginPath();
    ctx.ellipse(dx + shelfW * 0.5, floorY + 3, Math.max(0, shelfW * 0.46), 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.drawImage(shelfImg, sx, sy, sw, sh, dx, floorY - shelfH + 8, shelfW, shelfH);
  }

  // 4. Animated Friendly Turnip Tailor Shopkeeper + Cozy Wooden Counter (center-mid)
  const skCenterX = 700;
  const skH = 178;
  const skW = Math.round(skH * STAR_TOWN_ASSET_META.npc_shopkeeper_spud_idle.contentAspectRatio);
  const skFootY = floorY - 26;
  ctx.save();
  shopkeeperRenderer.draw(
    ctx,
    st.shopkeeperAnim,
    skCenterX - skW * 0.5,
    skFootY - skH + 8,
    skW,
    skH,
    assets,
    false, // front-facing (6 o'clock South) — draw upright without horizontal flip!
  );
  ctx.restore();

  // Hand-drawn cozy honey-oak tailor counter in front of lower legs
  const cX = skCenterX - 118;
  const cW = 236;
  const cH = 92;
  const cY = floorY - cH + 6;
  ctx.save();
  ctx.fillStyle = 'rgba(65, 44, 24, 0.2)';
  ctx.beginPath();
  ctx.ellipse(skCenterX, floorY + 5, cW * 0.52, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c89259';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cX, cY + 12, cW, cH - 12, 8);
  ctx.fill();
  ctx.stroke();

  // Wood panel inlay
  ctx.strokeStyle = '#754e29';
  ctx.lineWidth = 2;
  ctx.strokeRect(cX + 18, cY + 26, cW - 36, cH - 42);

  // Polished countertop lip
  ctx.fillStyle = '#e7be8a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cX - 10, cY, cW + 20, 18, 6);
  ctx.fill();
  ctx.stroke();

  // Tiny cute pin cushion & rolled fabric ribbon prop on counter (decorative!)
  ctx.fillStyle = '#df6874';
  ctx.beginPath();
  ctx.arc(cX + 34, cY - 2, 10, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a9dec2';
  ctx.fillRect(cX + cW - 56, cY - 12, 34, 12);
  ctx.strokeRect(cX + cW - 56, cY - 12, 34, 12);
  ctx.restore();

  // 5. Active Hero (Potato or Carrot) standing comfortably on the foreground honey-oak floor!
  drawStarTownHero(ctx, player, hero, selectedHat, heroRenderer, assets, 0, st.time);

  // 6. Friendly greeting speech bubble from the Turnip Tailor
  if (st.nearShopkeeper) {
    drawSpeechBubble(
      ctx,
      skCenterX,
      skFootY - skH - 12 + Math.sin(st.time * 2.8) * 3,
      "Welcome to Spud's Style Shop!",
      'New outfits arriving soon!',
      undefined,
      '#285c42',
    );
  }

  // 7. Exit Door prompt when standing close to the left door
  if (st.nearInteract === 'exit_shop') {
    drawSpeechBubble(
      ctx,
      Math.max(155, ex + ew * 0.5 + 32),
      ey - 60 + Math.sin(st.time * 4.2) * 4,
      'Press E / ↑ to Exit',
      'Back to Star Town',
      undefined,
      '#22543d',
    );
  }
}

function drawStarTownHero(
  ctx: CanvasRenderingContext2D,
  p: StarTownPlayer,
  hero: HeroKind,
  selectedHat: HatId,
  heroRenderer: SpriteRenderer,
  assets: Record<string, HTMLImageElement | null>,
  camX: number,
  time: number,
): void {
  const psx = p.x - camX;
  if (p.isGrounded) {
    ctx.save();
    ctx.fillStyle = THEME.shadowInk;
    ctx.beginPath();
    ctx.ellipse(psx + p.w * 0.5, p.y + p.h + 2, Math.max(0, p.w * 0.52), 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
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
    false,
    time,
    hero,
  );
  ctx.restore();
}

export function drawStarTown(
  ctx: CanvasRenderingContext2D,
  st: StarTownState,
  assets: Record<string, HTMLImageElement | null>,
  player: StarTownPlayer,
  hero: HeroKind,
  selectedHat: HatId,
  heroRenderer: SpriteRenderer,
  shopkeeperRenderer: SpriteRenderer,
): void {
  if (st.mode === 'village') {
    drawVillageScene(ctx, st, assets, player, hero, selectedHat, heroRenderer);
  } else {
    drawSpudsShopInterior(
      ctx,
      st,
      assets,
      player,
      hero,
      selectedHat,
      heroRenderer,
      shopkeeperRenderer,
    );
  }

  // Smooth cream sketchbook curtain fade between Star Town & Spud's Style Shop
  if (st.fadeAlpha > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(250, 243, 227, ${st.fadeAlpha})`;
    ctx.fillRect(0, 0, STAR_TOWN_LAYOUT.viewW, STAR_TOWN_LAYOUT.viewH);
    ctx.restore();
  }
}
