// tslint:disable
/* eslint-disable */
import {
  ArrowLeft,
  HelpCircle,
  Home,
  Lock,
  Menu,
  Music,
  Play,
  RotateCw,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {bananaCapacity, bananaUrl} from './jungleBananas';
import {AudioSetupModal} from './AudioSetupModal';
import {
  BGM_PRACTICE_URL,
  BGM_SKETCHBOOK_URL,
  getConfig,
  HERO_STORAGE_KEY,
  MUTE_STORAGE_KEY,
  THEME,
  TOTAL_LEVELS,
  TOTAL_REGULAR_LEVELS,
  TOTAL_STARS_PER_MODE,
  UNLOCKED_LEVEL_STORAGE_KEY,
} from './constants';
import {
  BuiltInTrackId,
  customAudioManager,
  CustomAudioSnapshot,
  HeroStompSlot,
  LevelMusicSlot,
} from './customAudioManager';
import {
  exportSaveCode,
  loadSave,
  parseSaveCode,
  persistSave,
  PotatoSketchSaveV1,
} from './saveManager';
import {
  createInitialJungleLevel1State, JUNGLE_STARTING_HEARTS,
  renderJungleLevel1, stepJungleLevel1, WORLD3_RESERVED_STAGES,
  WORLD3_STAGE_IDS, type JungleLevel1State,
} from './jungleLevel1';
import {TanglewoodTradingPostModal} from './TanglewoodTradingPostModal';
import {TANGLEWOOD_TRADING_POST} from './tanglewoodTradingPost';
import {EXPLORER_HAT} from './shopItems';
import {executeShopPurchase, isShopItemOwned, isPlayerNearShopEntrance} from './shopSystem';
import {createInitialPlayerVineState} from './jungleVines';
import {
  onJungleRespawn,
  playJungleFootstep, playJungleLand, playVineGrab, playVineClimb,
  playVineRelease, updateVineSwingWhoosh, playJungleWaterSplash,
  pauseJungleAmbience,
  resumeJungleAmbience,
  startJungleAmbience,
  stopJungleAmbience,
  updateJungleAmbience,
} from './jungleAudio';
import {
  ASSETS_MANIFEST,
  BAKERY_DOOR_SPRITE_CONFIG,
  BRAWLER_PILLAR_SPRITE_CONFIG,
  BRAWLER_SLAB_SPRITE_CONFIG,
  CAPTAIN_CAKE_SPRITE_CONFIG,
  CARROT_KART_SPRITE_CONFIG,
  CARROT_SPRITE_CONFIG,
  CLOUD_SPRITE_CONFIG,
  ENEMY_SPECS,
  ENEMY_SPRITE_CONFIGS,
  EnemyDef,
  EnemyKind,
  FLAG_PRACTICE_SPRITE_CONFIG,
  FLAG_REGULAR_SPRITE_CONFIG,
  getCourseGroundY,
  getLevel2HillY,
  getLevelDef,
  GOAL_MOUND_SPRITE_CONFIG,
  HeroKind,
  LevelDef,
  NPC_SHOPKEEPER_SPUD_SPRITE_CONFIG,
  ONION_JIM_KART_SPRITE_CONFIG,
  PENCIL_POOF_SPRITE_CONFIG,
  PlatformDef,
  POTATO_KART_SPRITE_CONFIG,
  POTATO_SPRITE_CONFIG,
  REGULAR_LEVELS_LIST,
  SEWER_RAT_LEADER_SPRITE_CONFIG,
  SEWER_RAT_SPRITE_CONFIG,
  STAR_SPRITE_CONFIG,
} from './levelData';
import {
  createInitialRooftopState,
  drawRooftopScramble,
  ROOFTOP_COURSE,
  RooftopState,
  updateRooftopScramble,
} from './rooftopScramble';
import {
  cloneBrawlers,
  createInitialSewerState,
  drawSewerLevel,
  drawSidewalkManhole,
  loadWorld2SewerFound,
  saveWorld2SewerFound,
  SEWER_COURSE,
  SEWER_MANHOLE,
  SewerState,
  spawnSewerParticles,
  updateSewerLevel,
} from './sewerSecret';
import {
  CLIMB_COURSE,
  ClimbPhase,
  ConstructionClimbState,
  createInitialConstructionClimbState,
  drawConstructionClimb,
  updateConstructionClimb,
  WORLD2_LEVEL3_STAGE_ID,
} from './constructionClimb';
import {
  BB_ARENA,
  BuildingBossPhase,
  BuildingBossState,
  createInitialBuildingBossState,
  drawBuildingBoss,
  resetBuildingBoss,
  resetBuildingBossThrowArm,
  updateBuildingBoss,
  WORLD2_LEVEL4_STAGE_ID,
} from './buildingBoss';
import {
  activateBossVineTransition, createInitialVineTransitionState,
  drawBossVineTransition, stepVineTransition, stepVineWalk, vineCameraLift,
} from './world3VineTransition';
import {
  createInitialStreetRaceState,
  drawStreetRace,
  SR_COURSE,
  StreetRaceState,
  updateStreetRace,
  WORLD2_LEVEL2_STAGE_ID,
} from './streetRace';
import {
  createInitialStarTownState,
  drawStarTown,
  isStarTownUnlocked,
  requestStarTownTransition,
  SPUDS_CATALOG,
  STAR_TOWN_LAYOUT,
  StarTownInteractKind,
  StarTownMode,
  StarTownState,
  updateStarTown,
} from './starTown';
import {
  computeFlourVisualState,
  drawAppleFlagPlanted,
  drawAppleTree,
  drawBouncyLeaf,
  drawBranchPlatform,
  drawBreadConveyor,
  drawCaptainCakePeekingArms,
  drawCheckpointProp,
  drawDistantBakeryDoorSightline,
  drawDualPathSign,
  drawFlourCloudPuff,
  drawFlourDustOverlay,
  drawFlourMill,
  drawFlourSack,
  drawFoldedAppleFlagCollectible,
  drawHorizonBakery,
  drawLeafRetryArcHint,
  drawMissedEnemyArrow,
  drawRisingDough,
  drawRootArch,
  drawShallowCreek,
  drawSketchAppleEmblem,
  drawSketchSign,
  drawSlideExitChute,
  drawTreehouseInteriorBack,
  drawTrunkHollow,
  drawTrunkSlideCutaway,
  drawWoodenBridge,
  FLOUR_COVERED_DURATION,
  FLOUR_SHAKE_WINDOW,
  L2_HOLLOW,
  L2_TREEHOUSE_ROOM,
} from './sketchProps';
import {
  clampPencilToArena,
  createInitialDoorReveal,
  drawDressingRoom,
  drawFireflyFlagPlanted,
  drawFireflyHollowRoom,
  drawFlourSackFlagPlanted,
  drawL1BridgeHollowEntrance,
  drawL3FlourChuteEntrance,
  drawL4StaffOnlyDoor,
  drawMidnightPantryRoom,
  drawWorld2RippleBloom,
  L1_FIREFLY_ROOM,
  L1_HOLLOW_ENTRANCE,
  L3_FLOUR_CHUTE,
  L3_PANTRY_ROOM,
  L4_DRESSING_ROOM,
  L4_STAFF_DOOR,
  L4_VANITY_MIRROR,
  loadSecretFlags,
  markSecretFlagFound,
  SECRET_FLAG_META,
  SecretFlagKind,
  SecretFlagsStore,
  StaffDoorRevealState,
} from './secretRooms';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {
  createInitialWorld2State,
  drawBrawlerEntity,
  drawCityEntranceBackdrop,
  drawTunnelDoor,
  drawW2Vfx,
  getBrawlerDropBounds,
  spawnW2RubbleBurst,
  spawnW2Sparkles,
  tickW2Vfx,
  triggerBrawlerCrunch,
  triggerCityConcreteLand,
  triggerManholeEntryClang,
  W2_ENTRANCE,
  W2State,
  World2Stage,
  World2StageId,
} from './world2';
import {
  awardCleanSweepBonus,
  createInitialRewardState,
  drawComicPopups,
  drawGoldenSketchShield,
  drawLootDrops,
  drawShieldSparkles,
  getWorld1RewardLevelId,
  onPlayerLand,
  registerEnemyDefeated,
  registerStarCollected,
  resetRunRewards,
  RewardState,
  SHIELD_BLOCK_INVULN_SEC,
  spawnComicPopup,
  tryConsumeGoldenShield,
  updateRewards,
} from './rewards';
import {
  computeProgressStarTier,
  drawGoldenPencil,
  drawHeroHat,
  formatTime,
  getTotalBestStars,
  GOLDEN_PENCIL_BONUS_STARS,
  GOLDEN_PENCIL_SCORE,
  hasGoldenPencil,
  HAT_DEFS,
  HatId,
  HERO_TRAITS,
  isHatUnlocked,
  loadProgress,
  ProgressStore,
  recordLevelCompletionTime,
  saveGoldenPencilFound,
  saveProgressStarTier,
  saveSelectedHat,
} from './progression';
import {
  awardBossDefeat,
  awardEnemyDefeat,
  awardLevelComplete,
  awardOrdinaryStar,
  beginWalletRun,
  getRunBreakdown,
  getStarBalance,
  getWalletToasts,
  markHeartLostThisRun,
  RunStarBreakdown,
  subscribeWallet,
  subscribeWalletToasts,
  WalletGainToast,
} from './economy';
import {
  approach,
  createTouchState,
  HoldButton,
  useTouchMode,
  useTouchReset,
} from './TouchControls';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  playJumpWhoosh,
  playLandingThud,
  playStarSparkle,
  playWaterSplash,
  stopAllNaturalSfx,
} from './utils/naturalSfx';
import {
  clamp,
  createFixedStepper,
  drawAsset,
  drawBackground,
  gameAudio,
  GameState,
  MenuOverlay,
  prepareCanvas,
  useAssets,
  useInput,
  usePageVisibility,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

interface CloudRuntime extends PlatformDef {
  grinTimer: number;
  squish: number;
  squishVel: number;
  moveDir: number;
  animState: SpriteAnimationState;
}

interface PlatformRuntime extends PlatformDef {
  moveDir: number;
  squish: number;
  squishVel: number;
  bounceSfxCooldown: number;
}

interface StarRuntime {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
  animState: SpriteAnimationState;
}

interface EnemyRuntime {
  def: EnemyDef;
  x: number; // hitbox left X
  y: number; // hitbox top Y
  homeX: number;
  homeGroundY: number;
  vx: number;
  facing: 'right' | 'left';
  state:
    | 'waiting'
    | 'idle'
    | 'patrol'
    | 'wave'
    | 'charge'
    | 'stop_telegraph'
    | 'dash'
    | 'defeated';
  stateTimer: number;
  subPhaseTimer: number;
  animState: SpriteAnimationState;
  hitW: number;
  hitH: number;
  drawW: number;
  drawH: number;
  waveCycle: number;
  leanAngle: number;
  spawned: boolean;
  stompSfxPlayed: boolean;
}

interface BossRuntime {
  active: boolean;
  x: number; // hitbox left X
  y: number; // hitbox top Y
  w: number;
  h: number;
  drawW: number;
  drawH: number;
  vx: number;
  vy: number;
  facing: 'right' | 'left';
  layers: number; // 3 -> 2 -> 1 -> 0 (defeated)
  state: 'intro' | 'charge_prep' | 'charge_run' | 'bonk_dizzy' | 'recover' | 'defeated';
  stateTimer: number;
  hitConsumedInDizzy: boolean;
  squashX: number;
  squashY: number;
  wobblePhase: number;
  settleStartX: number;
  settleTargetX: number;
  settleProgress: number;
  animState: SpriteAnimationState;
}

interface PoofVfx {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  scale: number;
  animState: SpriteAnimationState;
}

interface FlourCloudVfx {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  scale: number;
  seed: number;
}

interface ParticleVfx {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  shape: 'dot' | 'spark' | 'confetti' | 'heart' | 'note' | 'frosting' | 'swoosh' | 'flour';
  rotation: number;
  vRot: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface CrumbProp {
  x: number;
  y: number;
  size: number;
  color: string;
  rot: number;
  kind: 'crumb' | 'frost' | 'triangle';
}

interface GoalCutscene {
  active: boolean;
  phase: 'approach' | 'reach_pocket' | 'plant' | 'unfurl' | 'done';
  timer: number;
  phaseTimer: number;
  unfurlProgress: number;
  flagX: number;
  flagGroundY: number;
  poofSpawned: boolean;
  fanfarePlayed: boolean;
  doorOpened: boolean;
  flagAnimState: SpriteAnimationState;
}

interface PlayerRuntime {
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
  flourCoveredTimer: number;
  flourShakeBurstDone: boolean;
  flourFleckTimer: number;
  animState: SpriteAnimationState;
}

interface TreehouseRuntime {
  mode: 'none' | 'entering' | 'inside' | 'sliding';
  timer: number;
  hatchOpenProgress: number;
  slideProgress: number;
  cooldownTimer: number;
  particles: ParticleVfx[];
  texts: FloatingText[];
}

function createInitialTreehouse(): TreehouseRuntime {
  return {
    mode: 'none',
    timer: 0,
    hatchOpenProgress: 0,
    slideProgress: 0,
    cooldownTimer: 0,
    particles: [],
    texts: [],
  };
}

interface SecretRoomRuntime {
  active: 'none' | 'firefly_hollow' | 'midnight_pantry' | 'dressing_room';
  timer: number;
  cooldownTimer: number;
  // Level 1 Firefly Hollow
  litFireflies: boolean[];
  // Level 3 Midnight Pantry
  doughY: number;
  doughDir: number;
  tinSquish: number[];
  tinSquishVel: number[];
  tinCooldowns: number[];
  // Level 4 Dressing Room
  candleLitTimers: number[];
  portraitGrinTimer: number;
  portraitCooldown: number;
  // World 2 Vanity Mirror Portal
  mirrorPortalState: 'inactive' | 'ready' | 'rippling' | 'world2_arrival';
  mirrorRippleTimer: number;
  mirrorProximity: number;
  mirrorDiveStartX: number;
  mirrorDiveStartY: number;
  world2ArriveFade: number;
  // Local VFX
  particles: ParticleVfx[];
  texts: FloatingText[];
}

const MIRROR_RIPPLE_DURATION = 1.35;

function createInitialSecretRoom(): SecretRoomRuntime {
  return {
    active: 'none',
    timer: 0,
    cooldownTimer: 0,
    litFireflies: [false, false, false],
    doughY: L3_PANTRY_ROOM.dough.maxY,
    doughDir: -1,
    tinSquish: [0, 0, 0, 0],
    tinSquishVel: [0, 0, 0, 0],
    tinCooldowns: [0, 0, 0, 0],
    candleLitTimers: [0, 0, 0, 0, 0],
    portraitGrinTimer: 0,
    portraitCooldown: 0,
    mirrorPortalState: 'inactive',
    mirrorRippleTimer: 0,
    mirrorProximity: 0,
    mirrorDiveStartX: 0,
    mirrorDiveStartY: 0,
    world2ArriveFade: 0,
    particles: [],
    texts: [],
  };
}

interface WorldRuntime {
  levelDef: LevelDef;
  hero: HeroKind;
  player: PlayerRuntime;
  clouds: CloudRuntime[];
  props: PlatformRuntime[];
  groundPlatforms: PlatformDef[];
  stars: StarRuntime[];
  enemies: EnemyRuntime[];
  activeEnemyIdx: number;
  activeAttackerIdx: number;
  nextEnemyDelay: number;
  boss: BossRuntime | null;
  crumbs: CrumbProp[];
  bakeryDoorAnim: SpriteAnimationState;
  bakeryDoorState: 'idle' | 'wiggle_open';
  cakeArmsProgress: number;
  poofs: PoofVfx[];
  flourClouds: FlourCloudVfx[];
  particles: ParticleVfx[];
  texts: FloatingText[];
  goalMoundAnim: SpriteAnimationState;
  goalCutscene: GoalCutscene;
  pendingVictoryFlag: boolean;
  showMissedEnemyArrow: boolean;
  inWater: boolean;
  hasFireflyFlag: boolean;
  hasAppleFlag: boolean;
  hasFlourSackFlag: boolean;
  hasCrownFlag: boolean;
  staffDoorOpen: boolean;
  doorReveal: StaffDoorRevealState;
  victoryFlagPlanted: boolean;
  treehouse: TreehouseRuntime;
  secretRoom: SecretRoomRuntime;
  world2: W2State;
  cameraX: number;
  shakeTimer: number;
  shakeAmp: number;
  hitStopTimer: number;
  checkpointX: number;
  checkpointY: number;
  activatedCheckpoints: Record<string, boolean>;
  time: number;
  collectedStars: boolean[];
  goldenPencil: {x: number; y: number; collected: boolean; alreadyFound: boolean} | null;
  enemiesStomped: number;
  hearts: number;
  score: number;
}

function loadStoredHero(): HeroKind {
  try {
    const v = window.localStorage.getItem(HERO_STORAGE_KEY);
    if (v === 'carrot' || v === 'potato') return v;
  } catch {}
  return 'potato';
}

function saveStoredHero(hero: HeroKind) {
  try {
    window.localStorage.setItem(HERO_STORAGE_KEY, hero);
  } catch {}
}

function loadUnlockedRegularLevel(): number {
  try {
    const raw = window.localStorage.getItem(UNLOCKED_LEVEL_STORAGE_KEY);
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 1) {
      return clamp(Math.floor(parsed), 1, TOTAL_REGULAR_LEVELS);
    }
  } catch {}
  return 1;
}

function saveUnlockedRegularLevel(lvl: number) {
  try {
    const clamped = clamp(Math.floor(lvl), 1, TOTAL_REGULAR_LEVELS);
    window.localStorage.setItem(UNLOCKED_LEVEL_STORAGE_KEY, String(clamped));
  } catch {}
}

function loadStoredMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {}
  return false;
}

function saveStoredMuted(muted: boolean) {
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {}
}

function getHeroDrawBox(hero: HeroKind): {drawW: number; drawH: number} {
  if (hero === 'carrot') {
    const h = getConfig('assetCarrotHeroHeight') as number;
    const ratio = getConfig('assetCarrotHeroAspectRatio') as number;
    return {drawW: Math.round(h * ratio) + 12, drawH: h};
  }
  const h = getConfig('assetPotatoHeroHeight') as number;
  const ratio = getConfig('assetPotatoHeroAspectRatio') as number;
  return {drawW: Math.round(h * ratio) + 6, drawH: h};
}

function getGroundSurfaceAt(levelDef: LevelDef, x: number): number {
  return getCourseGroundY(levelDef, x);
}

// Compact 3-star rating strip for Level Select buttons
function LevelSelectStars({tier, size = 12}: {tier: number; size?: number}) {
  return (
    <span
      className="inline-flex items-center gap-0.5 shrink-0"
      aria-label={`Best rating: ${tier} of 3 stars`}>
      {[0, 1, 2].map((i) => {
        const filled = i < tier;
        return (
          <svg
            key={i}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden="true">
            <polygon
              points="12,2 15.1,8.5 22,9.4 16.9,14.2 18.2,21 12,17.6 5.8,21 7.1,14.2 2,9.4 8.9,8.5"
              fill={filled ? '#f7c948' : 'transparent'}
              stroke={filled ? '#2d2822' : 'rgba(90, 82, 72, 0.55)'}
              strokeWidth={filled ? '2.1' : '1.9'}
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </span>
  );
}

// Hand-drawn mini Golden Sketch Pencil icon for Level Select buttons
function GoldenPencilBadge({
  found,
  size = 15,
}: {
  found: boolean;
  size?: number;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${
        found ? 'opacity-100 drop-shadow-[0_0_3px_rgba(247,201,72,0.85)]' : 'opacity-40'
      }`}
      title={found ? 'Golden Sketch Pencil Found!' : 'Golden Sketch Pencil hidden'}
      aria-label={found ? 'Golden Sketch Pencil found' : 'Golden Sketch Pencil not found'}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        aria-hidden="true">
        <g transform="translate(12, 12) rotate(-42)">
          <rect
            x="5.5"
            y="-3"
            width="4"
            height="6"
            rx="1.5"
            fill={found ? '#f29eb0' : 'transparent'}
            stroke={found ? '#2d2822' : '#6d6459'}
            strokeWidth="1.5"
          />
          <rect
            x="3"
            y="-3"
            width="2.5"
            height="6"
            fill={found ? '#e0d6c2' : 'transparent'}
            stroke={found ? '#2d2822' : '#6d6459'}
            strokeWidth="1.4"
          />
          <rect
            x="-6.5"
            y="-3"
            width="9.5"
            height="6"
            fill={found ? '#f7c948' : 'transparent'}
            stroke={found ? '#2d2822' : '#6d6459'}
            strokeWidth="1.6"
          />
          <polygon
            points="-11,0 -6.5,-3 -6.5,3"
            fill={found ? '#f3d7a8' : 'transparent'}
            stroke={found ? '#2d2822' : '#6d6459'}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="-11,0 -9.2,-1.1 -9.2,1.1"
            fill={found ? '#2d2822' : '#6d6459'}
          />
        </g>
        {found && (
          <path
            d="M18.5 3.5 V7.5 M16.5 5.5 H20.5"
            stroke="#c48300"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        )}
      </svg>
    </span>
  );
}

// Hand-drawn golden star SVG for the permanent star wallet (separate from level badges)
function WalletStarIcon({size = 15}: {size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0.5px_1px_0px_rgba(45,40,34,0.45)]">
      <polygon
        points="14,2.2 17.5,9.6 25.6,10.6 19.6,16.2 21.2,24.4 14,20.3 6.8,24.4 8.4,16.2 2.4,10.6 10.5,9.6"
        fill="#f7c948"
        stroke="#2d2822"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M11.6 9.1 L13.8 5.2 L15.2 8.9"
        fill="none"
        stroke="#fff9d6"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Compact hand-sketched permanent Star Wallet pill (Title, Level Select & HUD)
function StarWalletPill({
  balance,
  compact = false,
}: {
  balance: number;
  compact?: boolean;
}) {
  return (
    <span
      data-testid="star-wallet-pill"
      aria-label={`Star wallet balance: ${balance} stars`}
      title="Permanent Star Wallet (saved automatically)"
      className={`inline-flex items-center gap-1 rounded-full border-[#9a6800] bg-[#fff4c4] text-[#5e3d00] font-bold whitespace-nowrap shrink-0 shadow-[1px_1px_0_rgba(45,40,34,0.35)] ${
        compact
          ? 'border px-1.5 py-0.5 text-[10px] sm:text-xs'
          : 'border-2 px-2.5 py-0.5 text-xs sm:text-sm'
      }`}
      style={{fontFamily: THEME.fontDisplay}}>
      <WalletStarIcon size={compact ? 13 : 16} />
      <span>{balance}</span>
    </span>
  );
}

// Lightweight floating golden star gain popups (+1, +3, +20, +15, +50)
function WalletGainToasts({
  toasts,
}: {
  toasts: ReadonlyArray<WalletGainToast>;
}) {
  if (toasts.length === 0) return null;
  return (
    <div
      className="fixed top-14 right-2 sm:right-3 z-30 pointer-events-none flex flex-col items-end gap-1"
      aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border-2 border-[#9a6800] bg-[#fff6cc]/95 text-[#5e3d00] text-xs sm:text-sm font-bold shadow-[1px_2px_0_rgba(45,40,34,0.45)]"
          style={{
            fontFamily: THEME.fontDisplay,
            animation: 'walletToastPop 1.45s ease-out forwards',
          }}>
          <WalletStarIcon size={14} />
          <span>+{t.amount}</span>
          {t.label !== 'Star' && (
            <span className="text-[10px] sm:text-[11px] opacity-85">
              {t.label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

// Reusable hand-sketched completion breakdown card for all Victory/Clear screens
function WalletBreakdownCard({
  breakdown,
  compact = false,
}: {
  breakdown: RunStarBreakdown;
  compact?: boolean;
}) {
  const rows: Array<{key: string; label: string; value: number; accent?: boolean}> =
    [];
  if (breakdown.ordinaryStars > 0) {
    rows.push({
      key: 'stars',
      label: `Stars collected (${breakdown.ordinaryStarCount})`,
      value: breakdown.ordinaryStars,
    });
  }
  if (breakdown.enemyStars > 0) {
    rows.push({
      key: 'enemies',
      label: `Enemies defeated (${breakdown.enemiesDefeatedCount})`,
      value: breakdown.enemyStars,
    });
  }
  if (breakdown.bossStars > 0) {
    rows.push({
      key: 'boss',
      label: 'Boss bonus',
      value: breakdown.bossStars,
      accent: true,
    });
  }
  if (breakdown.levelCompleteStars > 0) {
    rows.push({
      key: 'complete',
      label: 'Level complete',
      value: breakdown.levelCompleteStars,
    });
  }
  if (breakdown.flawlessBonusStars > 0) {
    rows.push({
      key: 'flawless',
      label: 'No heart lost',
      value: breakdown.flawlessBonusStars,
      accent: true,
    });
  }

  if (compact) {
    return (
      <div
        className="w-full rounded-xl border border-dashed border-[#9a6800]/75 bg-[#fff8dc]/95 px-2 py-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] text-[#5e3d00]"
        style={{fontFamily: THEME.fontDisplay}}>
        <span className="inline-flex items-center gap-1 font-bold whitespace-nowrap">
          <WalletStarIcon size={12} />
          <span>Earned +{breakdown.totalEarned}</span>
          {breakdown.flawlessBonusStars > 0 && (
            <span className="text-[#2d6e32]">(No-hit +{breakdown.flawlessBonusStars})</span>
          )}
        </span>
        <span className="font-bold whitespace-nowrap">
          Wallet: {breakdown.walletBalanceAfter}
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="wallet-breakdown-card"
      className="w-full rounded-xl border-2 border-dashed border-[#9a6800]/80 bg-[#fff8dc] px-3 py-2 flex flex-col gap-1 text-[11px] sm:text-xs text-[#4a3918]"
      style={{fontFamily: THEME.fontDisplay}}>
      {rows.map((r) => (
        <div key={r.key} className="flex items-center justify-between gap-2 leading-tight">
          <span className={r.accent ? 'font-bold text-[#2d6e32]' : 'font-semibold'}>
            {r.label}
          </span>
          <span
            className={`font-bold whitespace-nowrap ${
              r.accent ? 'text-[#2d6e32]' : 'text-[#7a5000]'
            }`}>
            +{r.value}
          </span>
        </div>
      ))}
      <div className="border-t border-[#9a6800]/45 pt-1 mt-0.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-bold text-[#2d2822]">
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <WalletStarIcon size={14} />
          <span>Total Earned: +{breakdown.totalEarned}</span>
        </span>
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border border-[#9a6800]/65 bg-[#ffe999] text-[#5e3d00] whitespace-nowrap">
          <span>Wallet:</span>
          <WalletStarIcon size={12} />
          <span>{breakdown.walletBalanceAfter}</span>
        </span>
      </div>
    </div>
  );
}

// Hand-sketched star icon using star_outline_hud when uncollected
// and a crisp golden-filled sketch star when collected.
function SketchStarIcon({filled, size = 24}: {filled: boolean; size?: number}) {
  if (!filled) {
    return (
      <img
        src={ASSETS_MANIFEST.star_outline_hud}
        alt="Star outline"
        width={size}
        height={size}
        style={{width: size, height: size}}
        className="object-contain opacity-85 select-none"
      />
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      aria-hidden="true"
      className="drop-shadow-[1px_1px_0px_#2d2822]">
      <polygon
        points="18,3 22.4,12.6 33,13.9 25.1,21.2 27.2,31.7 18,26.5 8.8,31.7 10.9,21.2 3,13.9 13.6,12.6"
        fill={THEME.starGold}
        stroke={THEME.ink}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M15 11.5 L17.6 6.8 L19.4 11.2"
        fill="none"
        stroke="#fff6cc"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Crisp emoji-free inline hand-drawn SVG preview icons for unlockable hats
function HatPreviewSvg({
  hatId,
  size = 24,
  locked = false,
}: {
  hatId: HatId;
  size?: number;
  locked?: boolean;
}) {
  const opacity = locked ? 0.45 : 1;
  if (hatId === 'none') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 24"
        aria-hidden="true"
        style={{opacity}}>
        <circle
          cx="14"
          cy="12"
          r="8"
          fill="none"
          stroke={THEME.inkSoft}
          strokeWidth="2.1"
          strokeDasharray="3 2.2"
        />
        <line
          x1="8.5"
          y1="17.5"
          x2="19.5"
          y2="6.5"
          stroke={THEME.inkSoft}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (hatId === 'hardhat') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 24"
        aria-hidden="true"
        style={{opacity}}>
        <path
          d="M5 17 A11 11 0 0 1 27 17 Z"
          fill="#f8d245"
          stroke={THEME.ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M13 6.5 L16 4 L19 6.5 L20 17 L12 17 Z"
          fill="#ffe57a"
          stroke={THEME.ink}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M3 16.5 Q16 14.5 29.5 17.5 L28 20 Q16 18 3.5 19.5 Z"
          fill="#e5af25"
          stroke={THEME.ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (hatId === 'crown') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 24"
        aria-hidden="true"
        style={{opacity}}>
        <path
          d="M4 19 L3 7 L10.5 12.5 L16 3 L21.5 12.5 L29 6.5 L27.5 19 Z"
          fill="#fde694"
          stroke={THEME.ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <line
          x1="4.5"
          y1="15.5"
          x2="27.5"
          y2="15.5"
          stroke="#9c6a12"
          strokeWidth="1.3"
        />
        <circle cx="16" cy="17.2" r="1.4" fill="#e85d56" />
        <circle cx="9.5" cy="17.2" r="1.2" fill="#5da4cc" />
        <circle cx="22.5" cy="17.2" r="1.2" fill="#5da4cc" />
      </svg>
    );
  }
  // 'sunglasses'
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 34 22"
      aria-hidden="true"
      style={{opacity}}>
      <path
        d="M3 7.5 L31 7.5"
        stroke={THEME.ink}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect
        x="3.5"
        y="7.5"
        width="11.5"
        height="8.5"
        rx="3"
        fill="#25221e"
        stroke="#181512"
        strokeWidth="1.6"
      />
      <rect
        x="19"
        y="7.5"
        width="11.5"
        height="8.5"
        rx="3"
        fill="#25221e"
        stroke="#181512"
        strokeWidth="1.6"
      />
      <line x1="6" y1="14" x2="9.5" y2="9.5" stroke="#fffdf5" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="21.5" y1="14" x2="25" y2="9.5" stroke="#fffdf5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// Celebratory victory badge showing run time (M:SS.s) and optional "NEW RECORD!"
function VictoryRecordBadge({
  runTimeSec,
  isNewRecord,
  compact = false,
}: {
  runTimeSec: number | null;
  isNewRecord: boolean;
  compact?: boolean;
}) {
  if (runTimeSec === null) return null;
  return (
    <div
      className={`inline-flex items-center gap-1.5 flex-wrap justify-center ${compact ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm'}`}>
      <span
        className="px-2 py-0.5 rounded-full border border-[#2d2822]/60 bg-[#faf3e3] text-[#2d2822] font-bold whitespace-nowrap"
        style={{fontFamily: THEME.fontDisplay}}>
        Time {formatTime(runTimeSec)}
      </span>
      {isNewRecord && (
        <span
          className="px-2.5 py-0.5 rounded-full border-2 border-[#b87a00] bg-[#ffe888] text-[#6e4500] font-bold whitespace-nowrap shadow-[1px_1px_0_#2d2822]"
          style={{fontFamily: THEME.fontDisplay}}>
          ★ NEW RECORD!
        </span>
      )}
    </div>
  );
}

// Mini animated hero preview canvas for Character Select (live hat preview!)
function HeroPreviewCanvas({
  hero,
  selectedHat,
  renderer,
  assets,
  size = 56,
}: {
  hero: HeroKind;
  selectedHat: HatId;
  renderer: SpriteRenderer;
  assets: Record<string, HTMLImageElement | null>;
  size?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hatRef = useRef<HatId>(selectedHat);
  hatRef.current = selectedHat;

  useEffect(() => {
    let raf = 0;
    let state: SpriteAnimationState = {
      currentAction: 'idle',
      currentFrame: 0,
      timer: 0,
    };
    let elapsed = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      state = renderer.getNextState(state, dt);
      const canvas = ref.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const drawW = canvas.width - 14;
        const drawH = canvas.height - 20;
        const drawX = (canvas.width - drawW) * 0.5;
        const drawY = 16;
        renderer.draw(
          ctx,
          state,
          drawX,
          drawY,
          drawW,
          drawH,
          assets,
          false,
        );
        const box = getHeroDrawBox(hero);
        const scale = drawH / box.drawH;
        ctx.save();
        ctx.translate(drawX + drawW * 0.5, drawY);
        ctx.scale(scale, scale);
        drawHeroHat(
          ctx,
          hatRef.current,
          0,
          0,
          box.drawW,
          box.drawH,
          1,
          false,
          elapsed,
          hero,
        );
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hero, renderer, assets]);

  return (
    <canvas
      ref={ref}
      width={84}
      height={88}
      style={{width: size, height: size}}
      className="pointer-events-none shrink-0"
      aria-hidden="true"
    />
  );
}

// Tiny hand-sketched Apple Flag HUD badge (Level 2 optional discovery)
function SketchAppleFlagIcon({size = 18}: {size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      aria-hidden="true"
      className="shrink-0">
      <line
        x1="5"
        y1="25"
        x2="5"
        y2="4"
        stroke="#7b5835"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <rect
        x="6"
        y="5"
        width="18"
        height="13"
        rx="2"
        fill="#fff9ea"
        stroke="#df453b"
        strokeWidth="2"
      />
      <circle
        cx="15"
        cy="12"
        r="4.2"
        fill="#df453b"
        stroke={THEME.ink}
        strokeWidth="1.2"
      />
      <path
        d="M15 7.8 Q15.6 5.8 17.5 6.8"
        fill="none"
        stroke="#5c3c20"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <ellipse cx="17.8" cy="7.6" rx="2.1" ry="1.1" fill="#73b353" />
    </svg>
  );
}

// Reusable hand-sketched mini secret flag badge (Level Select & compact HUD)
function SecretFlagBadge({
  kind,
  found,
  size = 22,
  showLabel = false,
}: {
  kind: SecretFlagKind;
  found: boolean;
  size?: number;
  showLabel?: boolean;
}) {
  const meta = SECRET_FLAG_META[kind];
  const strokeCol = found ? meta.trim : '#8a8073';
  const clothFill =
    !found
      ? 'transparent'
      : kind === 'firefly'
        ? '#283854'
        : kind === 'flourSack'
          ? '#fff6e4'
          : kind === 'crown'
            ? '#ffe7ef'
            : '#fff9ea';

  return (
    <span
      className={`inline-flex items-center gap-1 shrink-0 ${found ? 'opacity-100' : 'opacity-55'}`}
      title={found ? `${meta.name} found!` : `Secret ${meta.name} hidden`}
      aria-label={found ? `${meta.name} found` : `Undiscovered ${meta.name}`}>
      <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
        <line
          x1="5"
          y1="25"
          x2="5"
          y2="4"
          stroke={found ? '#7b5835' : '#8a8073'}
          strokeWidth={found ? '2.6' : '2'}
          strokeLinecap="round"
          strokeDasharray={found ? undefined : '3 2.5'}
        />
        <rect
          x="6.5"
          y="5"
          width="18"
          height="13"
          rx="2.2"
          fill={clothFill}
          stroke={strokeCol}
          strokeWidth={found ? '2.2' : '1.6'}
          strokeDasharray={found ? undefined : '3 2.5'}
        />
        {found ? (
          kind === 'firefly' ? (
            <g>
              <circle cx="15.5" cy="11.5" r="4" fill="#ffe15c" />
              <circle cx="11.5" cy="8.5" r="1.2" fill="#fff6cc" />
              <circle cx="20" cy="9" r="1.1" fill="#fff6cc" />
              <ellipse cx="13" cy="9.5" rx="2.4" ry="1.3" fill="#fffaf0" opacity="0.85" />
              <ellipse cx="18" cy="9.5" rx="2.4" ry="1.3" fill="#fffaf0" opacity="0.85" />
            </g>
          ) : kind === 'apple' ? (
            <g>
              <circle cx="15.5" cy="12" r="4.2" fill="#df453b" stroke={THEME.ink} strokeWidth="1.2" />
              <path d="M15.5 7.8 Q16.2 5.8 18 6.8" fill="none" stroke="#5c3c20" strokeWidth="1.3" strokeLinecap="round" />
              <ellipse cx="18.3" cy="7.6" rx="2.1" ry="1.1" fill="#73b353" />
            </g>
          ) : kind === 'flourSack' ? (
            <g>
              <rect x="11.5" y="9" width="8" height="7" rx="2" fill="#fff6e4" stroke={THEME.ink} strokeWidth="1.2" />
              <path d="M12.5 9 L11.5 6.8 L15.5 7.8 L19.5 6.8 L18.5 9 Z" fill="#efe0c0" stroke={THEME.ink} strokeWidth="1" />
              <line x1="12.2" y1="12.5" x2="18.8" y2="12.5" stroke="#d17865" strokeWidth="1.8" />
            </g>
          ) : (
            <g>
              <path
                d="M10.5 14.5 L9.8 9 L13.2 11.2 L15.5 7.2 L17.8 11.2 L21.2 9 L20.5 14.5 Z"
                fill="#f7c948"
                stroke={THEME.ink}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <circle cx="15.5" cy="12.6" r="1.2" fill="#df453b" />
            </g>
          )
        ) : (
          <text
            x="15.5"
            y="14.5"
            fontSize="9"
            fontWeight="700"
            textAnchor="middle"
            fill="#8a8073"
            fontFamily={THEME.fontDisplay}>
            ?
          </text>
        )}
      </svg>
      {showLabel && (
        <span
          className={`text-[10px] leading-none font-bold whitespace-nowrap ${
            found ? 'text-[#2d2822]' : 'text-[#7a7165]'
          }`}
          style={{fontFamily: THEME.fontDisplay}}>
          {found ? meta.shortName : 'Secret'}
        </span>
      )}
    </span>
  );
}

// Hand-sketched Flag Emblem Preview for Victory / Level Complete Card
function VictoryFlagBadge({
  mode,
  isBoss,
  specialFlag,
}: {
  mode: 'practice' | 'regular';
  isBoss?: boolean;
  specialFlag?: SecretFlagKind | null;
}) {
  const enemyColors = [
    THEME.enemyNoodle,
    THEME.enemyAntenna,
    THEME.enemyFlipper,
    THEME.enemyRibbon,
    THEME.enemyWig,
  ];
  const borderCol =
    specialFlag === 'apple'
      ? '#df453b'
      : specialFlag === 'firefly' || specialFlag === 'crown'
        ? '#d99b18'
        : specialFlag === 'flourSack'
          ? '#d17865'
          : THEME.ink;
  const fillCol =
    specialFlag === 'firefly'
      ? '#283854'
      : specialFlag === 'crown'
        ? '#ffe7ef'
        : '#fff9ea';

  return (
    <div className="flex items-center justify-center py-1 [@media(max-height:450px)]:hidden">
      <svg
        width="168"
        height="74"
        viewBox="0 0 168 74"
        aria-label={
          specialFlag
            ? `${SECRET_FLAG_META[specialFlag].name} victory flag`
            : mode === 'practice'
              ? 'Three-star practice flag'
              : isBoss
                ? 'Captain Cake victory flag'
                : 'Five-enemy regular level flag'
        }>
        <line
          x1="14"
          y1="68"
          x2="14"
          y2="10"
          stroke="#7b5835"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle
          cx="14"
          cy="9"
          r="5"
          fill="#c99352"
          stroke={THEME.ink}
          strokeWidth="2"
        />
        <path
          d="M17 14 Q82 8 150 18 L144 54 Q80 46 17 52 Z"
          fill={fillCol}
          stroke={borderCol}
          strokeWidth={specialFlag ? '3.4' : '2.6'}
          strokeLinejoin="round"
        />
        {specialFlag === 'apple' ? (
          <g transform="translate(83, 33)">
            <path
              d="M0 -8 C6 -14 14 -4 10 6 C7 12 2 12 0 10 C-2 12 -7 12 -10 6 C-14 -4 -6 -14 0 -8 Z"
              fill="#df453b"
              stroke={THEME.ink}
              strokeWidth="2"
            />
            <ellipse cx="-4.2" cy="-2" rx="2.4" ry="1.4" fill="#fff5ee" transform="rotate(-25 -4.2 -2)" />
            <path
              d="M0 -8 Q1 -15 4 -16"
              fill="none"
              stroke="#5c3c20"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M2 -11 Q9 -17 12 -11 Q7 -8 2 -11 Z"
              fill="#73b353"
              stroke={THEME.ink}
              strokeWidth="1.4"
            />
          </g>
        ) : specialFlag === 'firefly' ? (
          <g transform="translate(84, 33)">
            <ellipse cx="-9" cy="-4" rx="8" ry="4.5" fill="#fff8dc" stroke={THEME.ink} strokeWidth="1.6" />
            <ellipse cx="9" cy="-4" rx="8" ry="4.5" fill="#fff8dc" stroke={THEME.ink} strokeWidth="1.6" />
            <ellipse cx="0" cy="4" rx="7.5" ry="8.5" fill="#ffe15c" stroke={THEME.ink} strokeWidth="1.8" />
            <circle cx="0" cy="-5" r="4.5" fill="#4c3e32" stroke={THEME.ink} strokeWidth="1.4" />
            <circle cx="-26" cy="-6" r="2.2" fill="#ffe888" />
            <circle cx="28" cy="4" r="2" fill="#ffe888" />
          </g>
        ) : specialFlag === 'flourSack' ? (
          <g transform="translate(84, 34)">
            <path d="M-7 -9 L-11 -15 L0 -12 L11 -15 L7 -9 Z" fill="#efe0c0" stroke={THEME.ink} strokeWidth="1.8" />
            <rect x="-12" y="-8" width="24" height="22" rx="7" fill="#fff6e4" stroke={THEME.ink} strokeWidth="2" />
            <line x1="-10" y1="3" x2="10" y2="3" stroke="#d17865" strokeWidth="4.5" />
          </g>
        ) : specialFlag === 'crown' ? (
          <g transform="translate(84, 34)">
            <path
              d="M-16 10 L-18 -7 L-7 1 L0 -13 L7 1 L18 -7 L16 10 Z"
              fill="#f7c948"
              stroke={THEME.ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="4.5" r="2.8" fill="#df453b" />
          </g>
        ) : mode === 'practice' ? (
          <g>
            {[50, 84, 118].map((cx) => (
              <polygon
                key={cx}
                points={`${cx},21 ${cx + 3.4},28 ${cx + 11},29 ${cx + 5.2},34.2 ${cx + 6.8},41.4 ${cx},37.6 ${cx - 6.8},41.4 ${cx - 5.2},34.2 ${cx - 11},29 ${cx - 3.4},28`}
                fill={THEME.starGold}
                stroke={THEME.ink}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            ))}
          </g>
        ) : (
          <g>
            {enemyColors.map((col, idx) => {
              const cx = 36 + idx * 24;
              const cy = 33;
              return (
                <g key={col}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r="8.2"
                    fill={col}
                    stroke={THEME.ink}
                    strokeWidth="1.7"
                  />
                  <circle cx={cx - 2.6} cy={cy - 1.6} r="1.4" fill="#fff" />
                  <circle cx={cx + 2.6} cy={cy - 1.6} r="1.4" fill="#fff" />
                  <circle cx={cx - 2.4} cy={cy - 1.5} r="0.8" fill={THEME.ink} />
                  <circle cx={cx + 2.8} cy={cy - 1.5} r="0.8" fill={THEME.ink} />
                  <path
                    d={`M${cx - 3.2} ${cy + 2.6} Q${cx} ${cy + 5.2} ${cx + 3.2} ${cy + 2.6}`}
                    fill="none"
                    stroke={THEME.ink}
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
}

function buildBakeryCrumbs(def: LevelDef): CrumbProp[] {
  if (!def.hasBakeryDoor) return [];
  const list: CrumbProp[] = [];
  const colors = ['#f2c2d4', '#f4d39c', '#fff6dc', '#d8a675', '#f7b6c8'];
  const endX = (def.bakeryDoorX ?? def.goalX) - 90;
  let seed = 17;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let x = 230; x <= endX; x += 48 + rand() * 32) {
    // Keep crumbs visible on flat ground outside shallow dough dips
    const inDip = def.waterZones?.some((wz) => x >= wz.x && x <= wz.x + wz.w);
    if (inDip) continue;
    const wave = Math.sin(x * 0.015) * 6;
    list.push({
      x,
      y: def.groundY - 3 - rand() * 6 + wave * 0.25,
      size: 4 + rand() * 5.5,
      color: colors[Math.floor(rand() * colors.length)],
      rot: (rand() - 0.5) * 2.2,
      kind: rand() > 0.65 ? 'triangle' : rand() > 0.45 ? 'frost' : 'crumb',
    });
  }
  return list;
}

function createInitialWorld(
  levelNum: number,
  initialScore: number,
  hero: HeroKind,
): WorldRuntime {
  const def = getLevelDef(levelNum);
  const {drawW, drawH} = getHeroDrawBox(hero);
  // Identical gameplay hitbox, jump height, speed, and reach for Potato & Carrot!
  const heroHitW = 48;
  const heroHitH = 82;

  const clouds: CloudRuntime[] = def.platforms
    .filter((p) => p.kind === 'cloud')
    .map((p, i) => ({
      ...p,
      grinTimer: 0,
      squish: 0,
      squishVel: 0,
      moveDir: 1,
      animState: {
        currentAction: 'idle',
        currentFrame: (i * 3) % 16,
        timer: 0,
      },
    }));

  const props: PlatformRuntime[] = def.platforms
    .filter((p) => p.kind !== 'ground' && p.kind !== 'cloud')
    .map((p) => ({
      ...p,
      moveDir: 1,
      squish: 0,
      squishVel: 0,
      bounceSfxCooldown: 0,
    }));

  const groundPlatforms = def.platforms.filter((p) => p.kind === 'ground');

  const stars: StarRuntime[] = def.stars.map((s, i) => ({
    ...s,
    collected: false,
    bobOffset: i * 1.3,
    animState: {
      currentAction: 'other',
      currentFrame: (i * 4) % 16,
      timer: 0,
    },
  }));

  const enemies: EnemyRuntime[] = def.enemies.map((ed, i) => {
    const spec = ENEMY_SPECS[ed.kind];
    const gy = def.isRollingHills
      ? getLevel2HillY(ed.x + spec.hitW / 2)
      : (ed.surfaceY ?? ed.groundY);
    if (def.isSideScroller) {
      // Every enemy starts calmly in IDLE at its own distinct terrain spot until approached!
      return {
        def: ed,
        x: ed.x,
        y: gy - spec.hitH,
        homeX: ed.x,
        homeGroundY: gy,
        vx: 0,
        facing: 'left',
        state: 'idle',
        stateTimer: 0,
        subPhaseTimer: 0,
        animState: {
          currentAction: 'idle',
          currentFrame: (i * 3) % 16,
          timer: 0,
        },
        hitW: spec.hitW,
        hitH: spec.hitH,
        drawW: spec.drawW,
        drawH: spec.drawH,
        waveCycle: 0,
        leanAngle: 0,
        spawned: true,
        stompSfxPlayed: false,
      };
    }
    const startActive = !def.oneAtATime || i === 0;
    return {
      def: ed,
      x: ed.x,
      y: gy - spec.hitH,
      homeX: ed.x,
      homeGroundY: gy,
      vx: -45,
      facing: 'left',
      state: startActive ? 'wave' : 'waiting',
      stateTimer: 0,
      subPhaseTimer: 0,
      animState: {
        currentAction: startActive ? 'wave' : 'idle',
        currentFrame: (i * 3) % 16,
        timer: 0,
      },
      hitW: spec.hitW,
      hitH: spec.hitH,
      drawW: spec.drawW,
      drawH: spec.drawH,
      waveCycle: 0,
      leanAngle: 0,
      spawned: startActive,
      stompSfxPlayed: false,
    };
  });

  let boss: BossRuntime | null = null;
  if (def.isBossLevel) {
    const cakeH = getConfig('assetCaptainCakeHeight') as number;
    const cakeRatio = getConfig('assetCaptainCakeAspectRatio') as number;
    const cakeDrawW = Math.round(cakeH * cakeRatio) + 18;
    const bossHitW = 104;
    const bossHitH = 186;
    const startX = 950;
    boss = {
      active: true,
      x: startX,
      y: def.groundY - bossHitH,
      w: bossHitW,
      h: bossHitH,
      drawW: cakeDrawW,
      drawH: cakeH,
      vx: 0,
      vy: 0,
      facing: 'left',
      layers: 3,
      state: 'intro',
      stateTimer: 0,
      hitConsumedInDizzy: false,
      squashX: 1,
      squashY: 1,
      wobblePhase: 0,
      settleStartX: startX,
      settleTargetX: (def.plateX ?? 1055) - bossHitW / 2,
      settleProgress: 0,
      animState: {currentAction: 'idle', currentFrame: 0, timer: 0},
    };
  }

  const spawnGroundY = getGroundSurfaceAt(def, def.spawnX + heroHitW / 2);
  const startingLives = Math.max(
    1,
    Math.round(getConfig('startingLives') as number),
  );

  return {
    levelDef: def,
    hero,
    player: {
      x: def.spawnX,
      y: Math.min(def.spawnY, spawnGroundY - heroHitH),
      w: heroHitW,
      h: heroHitH,
      drawW,
      drawH,
      vx: 0,
      vy: 0,
      facing: 'right',
      isGrounded: true,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      invulnTimer: 0,
      hurtTimer: 0,
      superBounceGraceTimer: 0,
      squashX: 1,
      squashY: 1,
      flourCoveredTimer: 0,
      flourShakeBurstDone: false,
      flourFleckTimer: 0,
      animState: {currentAction: 'idle', currentFrame: 0, timer: 0},
    },
    clouds,
    props,
    groundPlatforms,
    stars,
    enemies,
    activeEnemyIdx: 0,
    activeAttackerIdx: -1,
    nextEnemyDelay: 0,
    boss,
    crumbs: buildBakeryCrumbs(def),
    bakeryDoorAnim: {currentAction: 'idle', currentFrame: 0, timer: 0},
    bakeryDoorState: 'idle',
    cakeArmsProgress: 0,
    poofs: [],
    flourClouds: [],
    particles: [],
    texts: [],
    goalMoundAnim: {currentAction: 'other', currentFrame: 0, timer: 0},
    goalCutscene: {
      active: false,
      phase: 'approach',
      timer: 0,
      phaseTimer: 0,
      unfurlProgress: 0,
      flagX: def.goalX,
      flagGroundY: def.goalGroundY,
      poofSpawned: false,
      fanfarePlayed: false,
      doorOpened: false,
      flagAnimState: {currentAction: 'other', currentFrame: 0, timer: 0},
    },
    pendingVictoryFlag: false,
    showMissedEnemyArrow: false,
    inWater: false,
    hasFireflyFlag: false,
    hasAppleFlag: false,
    hasFlourSackFlag: false,
    hasCrownFlag: false,
    staffDoorOpen: false,
    doorReveal: createInitialDoorReveal(),
    victoryFlagPlanted: false,
    treehouse: createInitialTreehouse(),
    secretRoom: createInitialSecretRoom(),
    world2: createInitialWorld2State(null),
    cameraX: 0,
    shakeTimer: 0,
    shakeAmp: 0,
    hitStopTimer: 0,
    checkpointX: def.spawnX,
    checkpointY: spawnGroundY - heroHitH,
    activatedCheckpoints: {},
    time: 0,
    collectedStars: Array(TOTAL_STARS_PER_MODE).fill(false),
    goldenPencil: def.goldenPencil
      ? {
          x: def.goldenPencil.x,
          y: def.goldenPencil.y,
          collected: false,
          alreadyFound: hasGoldenPencil(
            getWorld1RewardLevelId(def.mode, def.regularIndex),
          ),
        }
      : null,
    enemiesStomped: 0,
    hearts: startingLives,
    score: initialScore,
  };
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

function BananaThrowButton({onThrow}: {onThrow: (up: boolean) => void}) {
  const gesture = useRef<{id: number; y: number} | null>(null);
  return (
    <button
      type="button"
      aria-label="Throw banana. Swipe up for a high throw."
      className="absolute pointer-events-auto touch-none select-none active:scale-90"
      style={{right: 122, bottom: 'calc(30px + env(safe-area-inset-bottom, 0px))',
        width: 76, height: 76, WebkitTouchCallout: 'none'}}
      onContextMenu={e => e.preventDefault()}
      onPointerDown={e => {
        e.stopPropagation();
        if (gesture.current) return;
        gesture.current = {id: e.pointerId, y: e.clientY};
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // A tap can still finish on the button without pointer capture.
        }
      }}
      onPointerCancel={e => {
        if (gesture.current?.id === e.pointerId) gesture.current = null;
      }}
      onPointerUp={e => {
        e.stopPropagation();
        const start = gesture.current;
        if (start?.id !== e.pointerId) return;
        gesture.current = null;
        onThrow(start.y - e.clientY >= 22);
      }}
      onLostPointerCapture={e => {
        if (gesture.current?.id === e.pointerId) gesture.current = null;
      }}>
      <img src={bananaUrl} alt="" draggable={false} className="w-full h-full object-contain pointer-events-none"
        style={{filter: 'drop-shadow(0 0 3px #fffaf0) drop-shadow(1px 2px 1px #372210)'}} />
    </button>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepperRef = useRef<ReturnType<typeof createFixedStepper>>();

  // --- GLOBAL PAUSE STATE ---
  const lastCancelRef = useRef(false);

  // --- PLAYGROUND SDK INTEGRATION ---
  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');

  // --- ASSETS ---
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);
  const isPageVisible = usePageVisibility();

  const canvasWidth = getConfig('baseCanvasWidth') as number;
  const canvasHeight = getConfig('baseCanvasHeight') as number;

  // --- FONT INJECTION & WALLET POPUP KEYFRAMES ---
  useEffect(() => {
    const id = 'potato-sketch-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Patrick+Hand&display=swap';
      document.head.appendChild(link);
    }
    const styleId = 'potato-sketch-wallet-anim';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `@keyframes walletToastPop { 0% { opacity: 0; transform: translateY(8px) scale(0.82); } 16% { opacity: 1; transform: translateY(0px) scale(1.06); } 30% { opacity: 1; transform: translateY(-2px) scale(1); } 75% { opacity: 1; transform: translateY(-10px) scale(1); } 100% { opacity: 0; transform: translateY(-20px) scale(0.94); } }`;
      document.head.appendChild(style);
    }
  }, []);

  // --- SPRITE RENDERERS ---
  const renderers = useMemo(() => {
    const enemies: Record<EnemyKind, SpriteRenderer> = {
      noodle: new SpriteRenderer(ENEMY_SPRITE_CONFIGS.noodle),
      antenna: new SpriteRenderer(ENEMY_SPRITE_CONFIGS.antenna),
      flipper: new SpriteRenderer(ENEMY_SPRITE_CONFIGS.flipper),
      ribbon: new SpriteRenderer(ENEMY_SPRITE_CONFIGS.ribbon),
      wig: new SpriteRenderer(ENEMY_SPRITE_CONFIGS.wig),
    };
    return {
      potato: new SpriteRenderer(POTATO_SPRITE_CONFIG),
      carrot: new SpriteRenderer(CARROT_SPRITE_CONFIG),
      cloud: new SpriteRenderer(CLOUD_SPRITE_CONFIG),
      star: new SpriteRenderer(STAR_SPRITE_CONFIG),
      goalMound: new SpriteRenderer(GOAL_MOUND_SPRITE_CONFIG),
      poof: new SpriteRenderer(PENCIL_POOF_SPRITE_CONFIG),
      flagPractice: new SpriteRenderer(FLAG_PRACTICE_SPRITE_CONFIG),
      flagRegular: new SpriteRenderer(FLAG_REGULAR_SPRITE_CONFIG),
      bakeryDoor: new SpriteRenderer(BAKERY_DOOR_SPRITE_CONFIG),
      captainCake: new SpriteRenderer(CAPTAIN_CAKE_SPRITE_CONFIG),
      brawlerSlab: new SpriteRenderer(BRAWLER_SLAB_SPRITE_CONFIG),
      brawlerPillar: new SpriteRenderer(BRAWLER_PILLAR_SPRITE_CONFIG),
      onionJimKart: new SpriteRenderer(ONION_JIM_KART_SPRITE_CONFIG),
      potatoKart: new SpriteRenderer(POTATO_KART_SPRITE_CONFIG),
      carrotKart: new SpriteRenderer(CARROT_KART_SPRITE_CONFIG),
      sewerRat: new SpriteRenderer(SEWER_RAT_SPRITE_CONFIG),
      sewerRatLeader: new SpriteRenderer(SEWER_RAT_LEADER_SPRITE_CONFIG),
      spudShopkeeper: new SpriteRenderer(NPC_SHOPKEEPER_SPUD_SPRITE_CONFIG),
      enemies,
    };
  }, []);

  // --- PERSISTED HERO & PROGRESSION ---
  const [selectedHero, setSelectedHero] = useState<HeroKind>(loadStoredHero);
  const selectedHeroRef = useRef<HeroKind>(selectedHero);
  selectedHeroRef.current = selectedHero;

  const [unlockedRegularLevel, setUnlockedRegularLevel] = useState<number>(
    loadUnlockedRegularLevel,
  );
  const unlockedRegularLevelRef = useRef<number>(unlockedRegularLevel);
  unlockedRegularLevelRef.current = unlockedRegularLevel;

  const [secretFlags, setSecretFlags] = useState<SecretFlagsStore>(loadSecretFlags);
  const secretFlagsRef = useRef<SecretFlagsStore>(secretFlags);
  secretFlagsRef.current = secretFlags;

  const recordSecretFlag = useCallback((kind: SecretFlagKind) => {
    const updated = markSecretFlagFound(kind);
    secretFlagsRef.current = updated;
    setSecretFlags(updated);
  }, []);

  // --- REWARDS & PHASE 2 PROGRESSION (STARS, BEST TIMES, HATS) ---
  const [progress, setProgress] = useState<ProgressStore>(loadProgress);
  const levelStars = progress.stars;
  const bestTimes = progress.bestTimes;
  const goldenPencils = progress.goldenPencils;
  const selectedHat = progress.selectedHat;
  const selectedHatRef = useRef<HatId>(selectedHat);
  selectedHatRef.current = selectedHat;
  const totalBestStars = useMemo(
    () => getTotalBestStars(progress.stars),
    [progress.stars],
  );

  // Active stage run timer (pauses cleanly when paused; freezes on clear!)
  const runTimeSecondsRef = useRef<number>(0);
  const runTimeFrozenRef = useRef<boolean>(false);
  const [lastRunTimeSec, setLastRunTimeSec] = useState<number | null>(null);
  const [lastRunIsNewRecord, setLastRunIsNewRecord] = useState<boolean>(false);

  // --- PERMANENT STAR WALLET (Phase 1 Economy, separate from badges & ★ X/10) ---
  const [walletBalance, setWalletBalance] = useState<number>(getStarBalance);
  const [walletToasts, setWalletToasts] = useState<ReadonlyArray<WalletGainToast>>(
    getWalletToasts,
  );
  const [runBreakdown, setRunBreakdown] = useState<RunStarBreakdown>(
    getRunBreakdown,
  );

  useEffect(() => {
    const unsubWallet = subscribeWallet(() => {
      setWalletBalance(getStarBalance());
    });
    const unsubToasts = subscribeWalletToasts(() => {
      setWalletToasts([...getWalletToasts()]);
    });
    setWalletBalance(getStarBalance());
    setWalletToasts([...getWalletToasts()]);
    return () => {
      unsubWallet();
      unsubToasts();
    };
  }, []);

  const rewardsRef = useRef<RewardState>(createInitialRewardState());
  const [hudStarPowerCount, setHudStarPowerCount] = useState<number>(0);
  const [hudGoldenShield, setHudGoldenShield] = useState<boolean>(false);
  const [hudCleanSweep, setHudCleanSweep] = useState<boolean>(false);

  const resetRunTimer = useCallback(() => {
    runTimeSecondsRef.current = 0;
    runTimeFrozenRef.current = false;
    setLastRunTimeSec(null);
    setLastRunIsNewRecord(false);
  }, []);

  const recordLevelStars = useCallback((levelId: string, tier: number) => {
    const updated = saveProgressStarTier(levelId, tier);
    setProgress(updated);
  }, []);

  const recordLevelClear = useCallback(
    (levelId: string, tier: number, elapsedOverride?: number) => {
      runTimeFrozenRef.current = true;
      const elapsed = elapsedOverride ?? runTimeSecondsRef.current;
      saveProgressStarTier(levelId, tier);
      const {progress: updated, isNewRecord, recordedSec} =
        recordLevelCompletionTime(levelId, elapsed);
      setProgress(updated);
      setLastRunTimeSec(recordedSec);
      setLastRunIsNewRecord(isNewRecord);
      return {isNewRecord, recordedSec};
    },
    [],
  );

  const handleSelectHat = (hatId: HatId) => {
    if (!isHatUnlocked(hatId, totalBestStars)) return;
    gameAudio.resume();
    gameAudio.playCrispClick();
    const updated = saveSelectedHat(hatId);
    selectedHatRef.current = updated.selectedHat;
    setProgress(updated);
  };
  const equipShopItem = (slot: string, itemId: string) => {
    if (slot !== 'hat' || itemId !== EXPLORER_HAT.ownedItemId) return;
    const updated = saveSelectedHat('explorer');
    selectedHatRef.current = updated.selectedHat;
    setProgress(updated);
  };
  const resetRewardsUI = useCallback(() => {
    resetRunRewards(rewardsRef.current);
    setHudStarPowerCount(0);
    setHudGoldenShield(false);
    setHudCleanSweep(false);
  }, []);

  const [startView, setStartView] = useState<'main' | 'levels'>('main');

  // --- TOUCH STATE ---
  const touchRef = useRef(createTouchState());
  const [bananaCount, setBananaCount] = useState(0);
  const pendingThrow = useRef<'forward' | 'up' | null>(null);
  const clearHeldControlsForShop = useCallback(() => {
    pendingThrow.current = null;
    jumpKeysHeldRef.current.clear();
    spaceKeyDownRef.current = false;
    wasJumpDownRef.current = false;
    wasJungleUpRef.current = false;
    const t = touchRef.current;
    t.held = {};
    lastTouchJumpTapRef.current = t.taps.jump ?? 0;
    lastVineGrabTapRef.current = t.taps.vineUp ?? 0;
  }, []);
  const openTradingPost = useCallback(() => { if (shopExitCooldownRef.current > 0) return; clearHeldControlsForShop(); pauseJungleAmbience(); isTradingPostOpenRef.current = true; setIsTradingPostOpen(true); }, [clearHeldControlsForShop]);
  const closeTradingPost = useCallback(() => { clearHeldControlsForShop(); shopExitCooldownRef.current = 0.45; isTradingPostOpenRef.current = false; setIsTradingPostOpen(false); if (jungleLevel1Ref.current) { jungleLevel1Ref.current = {...jungleLevel1Ref.current, vx: 0, vy: 0, playerX: 3810 - 17, playerY: 285 - 44}; } resumeJungleAmbience(jungleLevel1Ref.current?.playerX); }, [clearHeldControlsForShop]);
  const showTouchControls = useTouchMode(touchRef);

  // --- SHARED MENU & AUDIO STATES ---
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isAudioSetupOpen, setIsAudioSetupOpen] = useState(false);
  const [sfxMuted, setSfxMuted] = useState<boolean>(loadStoredMuted);
  const [musicMuted, setMusicMuted] = useState<boolean>(loadStoredMuted);
  const [assistOn, setAssistOn] = useState(false);
  const [customAudioSnap, setCustomAudioSnap] = useState<CustomAudioSnapshot>(
    () => customAudioManager.getSnapshot(),
  );
  const [bgmHandoffDelay, setBgmHandoffDelay] = useState(false);
  const bgmHandoffTimerRef = useRef<number | null>(null);

  const isGameMenuOpenRef = useRef(isGameMenuOpen);
  isGameMenuOpenRef.current = isGameMenuOpen;
  const isHowToPlayOpenRef = useRef(isHowToPlayOpen);
  isHowToPlayOpenRef.current = isHowToPlayOpen;
  const isAudioSetupOpenRef = useRef(isAudioSetupOpen);
  isAudioSetupOpenRef.current = isAudioSetupOpen;
  const assistOnRef = useRef(assistOn);
  assistOnRef.current = assistOn;
  const sfxMutedRef = useRef(sfxMuted);
  sfxMutedRef.current = sfxMuted;

  // --- UI MIRROR STATE ---
  const [hudHearts, setHudHearts] = useState<number>(
    getConfig('startingLives') as number,
  );
  const [hudStars, setHudStars] = useState<boolean[]>([false, false, false]);
  const [hudStomps, setHudStomps] = useState<number>(0);
  const [hudBossLayers, setHudBossLayers] = useState<number>(3);
  const [hudHasCheckpoint, setHudHasCheckpoint] = useState<boolean>(false);
  const [hudHasFireflyFlag, setHudHasFireflyFlag] = useState<boolean>(false);
  const [hudHasAppleFlag, setHudHasAppleFlag] = useState<boolean>(false);
  const [hudHasFlourSackFlag, setHudHasFlourSackFlag] = useState<boolean>(false);
  const [hudHasCrownFlag, setHudHasCrownFlag] = useState<boolean>(false);
  const [hudStaffDoorOpen, setHudStaffDoorOpen] = useState<boolean>(false);
  const [hudInDressingRoom, setHudInDressingRoom] = useState<boolean>(false);
  const [hudMirrorRippling, setHudMirrorRippling] = useState<boolean>(false);
  const [hudWorld2Arrival, setHudWorld2Arrival] = useState<boolean>(false);
  const [inStarTown, setInStarTown] = useState<boolean>(false);
  const inStarTownRef = useRef<boolean>(false);
  inStarTownRef.current = inStarTown;
  const [starTownMode, setStarTownMode] = useState<StarTownMode>('village');
  const starTownModeRef = useRef<StarTownMode>('village');
  starTownModeRef.current = starTownMode;
  const [starTownNearInteract, setStarTownNearInteract] =
    useState<StarTownInteractKind>(null);
  const starTownRef = useRef<StarTownState>(createInitialStarTownState());
  const starTownInteractQueuedRef = useRef<boolean>(false);
  const starTownInteractKeyHeldRef = useRef<Set<string>>(new Set());

  const starTownUnlocked = useMemo(
    () => isStarTownUnlocked(levelStars, unlockedRegularLevel),
    [levelStars, unlockedRegularLevel],
  );

  const [isWorld3JungleActive, setIsWorld3JungleActive] = useState(false);
  const isWorld3JungleActiveRef = useRef(false);
  const jungleLevel1Ref = useRef<JungleLevel1State | null>(null);
  const [isTradingPostOpen, setIsTradingPostOpen] = useState(false);
  const isTradingPostOpenRef = useRef(false);
  const shopExitCooldownRef = useRef(0);
  const [jungleVineHud, setJungleVineHud] = useState<'hidden' | 'near' | 'holding' | 'airborne'>('hidden');
  const jungleVineHudRef = useRef<typeof jungleVineHud>('hidden');
  const wasJungleUpRef = useRef(false);
  const lastVineGrabTapRef = useRef(0);

  const [world2Stage, setWorld2Stage] = useState<World2Stage>(null);
  const world2StageRef = useRef<World2Stage>(null);
  world2StageRef.current = world2Stage;
  // Separate internal sub-states inside 'world2_level1' for Secret Sewer & Rooftop Scramble
  const [inSewerSecret, setInSewerSecret] = useState<boolean>(false);
  const inSewerSecretRef = useRef<boolean>(false);
  inSewerSecretRef.current = inSewerSecret;
  const [inRooftopScramble, setInRooftopScramble] = useState<boolean>(false);
  const inRooftopScrambleRef = useRef<boolean>(false);
  inRooftopScrambleRef.current = inRooftopScramble;
  const rooftopRef = useRef<RooftopState>(createInitialRooftopState());
  const [hudRooftopStars, setHudRooftopStars] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [hudRooftopBrawlers, setHudRooftopBrawlers] = useState<number>(0);
  const [hudRooftopTransitioning, setHudRooftopTransitioning] = useState<boolean>(false);
  const [rooftopMusicFading, setRooftopMusicFading] = useState<boolean>(false);
  const [hudWorld2Brawlers, setHudWorld2Brawlers] = useState<number>(0);
  const streetRaceRef = useRef<StreetRaceState | null>(null);
  const [hudRacePlace, setHudRacePlace] = useState<1 | 2>(1);
  const [hudRacePlayerPct, setHudRacePlayerPct] = useState<number>(0);
  const [hudRaceRivalPct, setHudRaceRivalPct] = useState<number>(0);
  const [hudRaceWinner, setHudRaceWinner] = useState<'none' | 'player' | 'rival'>('none');
  const hudRaceWinnerRef = useRef<'none' | 'player' | 'rival'>('none');
  hudRaceWinnerRef.current = hudRaceWinner;
  const [hudRaceStars, setHudRaceStars] = useState<number>(0);
  // World 2 — Level 3: Construction Site Climb
  const climbRef = useRef<ConstructionClimbState | null>(null);
  const [hudClimbStars, setHudClimbStars] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [hudClimbBrawlers, setHudClimbBrawlers] = useState<number>(0);
  const [hudClimbPhase, setHudClimbPhase] = useState<ClimbPhase>('playing');
  const hudClimbPhaseRef = useRef<ClimbPhase>('playing');
  hudClimbPhaseRef.current = hudClimbPhase;
  // World 2 — Level 4: Building Boss (5 HP, 2 phases)
  const boss2Ref = useRef<BuildingBossState | null>(null);
  const bossVineRef = useRef(createInitialVineTransitionState());
  const bossVineExploringRef = useRef(false);
  const [bossVineExploring, setBossVineExploring] = useState(false);
  const [bossVineClimbing, setBossVineClimbing] = useState(false);
  const jungleArrivalFadeRef = useRef(0);
  const [hudB2Hp, setHudB2Hp] = useState<number>(BB_ARENA.maxHp);
  const [hudB2Phase, setHudB2Phase] = useState<BuildingBossPhase>('intro');
  const hudB2PhaseRef = useRef<BuildingBossPhase>('intro');
  hudB2PhaseRef.current = hudB2Phase;
  const [hudB2BarVisible, setHudB2BarVisible] = useState<boolean>(false);
  const [hudB2Enraged, setHudB2Enraged] = useState<boolean>(false);
  // Secret Sewer Level (inside World 2 — Level 1: City Entrance)
  const sewerRef = useRef<SewerState>(createInitialSewerState());
  const sewerToastTimerRef = useRef<number | null>(null);
  const [hudSewerRats, setHudSewerRats] = useState<number>(0);
  const [hudSewerFound, setHudSewerFound] = useState<boolean>(
    loadWorld2SewerFound,
  );
  const [hudSecretToast, setHudSecretToast] = useState<string | null>(null);

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [saveCodeText, setSaveCodeText] = useState('');
  const [saveStatusMsg, setSaveStatusMsg] = useState<string | null>(null);
  const [pendingImportedSave, setPendingImportedSave] =
    useState<PotatoSketchSaveV1 | null>(null);

  const buildCurrentSaveSnapshot = useCallback((): PotatoSketchSaveV1 => {
    const existing = loadSave();
    return {
      ...existing,
      version: 1,
      updatedAt: Date.now(),
      selectedHero: selectedHeroRef.current,
      unlockedLevel: unlockedRegularLevelRef.current,
      totalStars: existing.totalStars,
      secretFlags: Object.entries(secretFlagsRef.current)
        .filter(([, found]) => Boolean(found))
        .map(([k]) => k),
      world2SewerFound: loadWorld2SewerFound(),
      muted: sfxMutedRef.current && musicMuted,
    };
  }, [musicMuted]);

  const handleOpenSaveModal = useCallback(() => {
    gameAudio.playCrispClick();
    setPendingImportedSave(null);
    setSaveStatusMsg(null);
    setSaveCodeText(exportSaveCode(buildCurrentSaveSnapshot()));
    setIsSaveModalOpen(true);
  }, [buildCurrentSaveSnapshot]);

  const handleCopySaveCode = useCallback(async () => {
    const code = exportSaveCode(buildCurrentSaveSnapshot());
    setPendingImportedSave(null);
    setSaveCodeText(code);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        setSaveStatusMsg('Copied PS1 save code to clipboard.');
        return;
      }
    } catch {
      // Fall through to manual copy message on iPad Safari
    }
    setSaveStatusMsg('Select the code in the box and tap Copy.');
  }, [buildCurrentSaveSnapshot]);

  const handlePreviewSaveCode = useCallback(() => {
    const result = parseSaveCode(saveCodeText);
    if (result.ok === false) {
      setPendingImportedSave(null);
      setSaveStatusMsg(result.error);
      return;
    }
    setPendingImportedSave(result.save);
    setSaveStatusMsg(null);
  }, [saveCodeText]);

  const handleApplyImportedSave = useCallback(() => {
    if (!pendingImportedSave) return;
    try {
      persistSave(pendingImportedSave, buildCurrentSaveSnapshot());
      // Reload only after every storage write succeeds; this reinitializes wallet,
      // progress, hero, and audio state from the saved keys.
      window.location.reload();
    } catch {
      setSaveStatusMsg('Unable to save on this device. No reload was attempted. Try copying your current code first.');
    }
  }, [pendingImportedSave, buildCurrentSaveSnapshot]);

  // Smooth Web Audio GainNode ducking factor for default BGM (e.g. Level 4 boss music)
  const [bgmDuckFactor, setBgmDuckFactor] = useState<number>(1.0);
  const bgmDuckFactorRef = useRef<number>(1.0);
  const bgmDuckRafRef = useRef<number | null>(null);

  // Smooth non-overlapping fade-out/fade-in handoff controller for bgm_practice <-> bgm_sketchbook
  const [activeBgmUrl, setActiveBgmUrl] = useState<string>(BGM_SKETCHBOOK_URL);
  const [activeBgmPlaying, setActiveBgmPlaying] = useState<boolean>(false);
  const [bgmFadeGain, setBgmFadeGain] = useState<number>(1.0);
  const activeBgmUrlRef = useRef<string>(BGM_SKETCHBOOK_URL);
  const activeBgmPlayingRef = useRef<boolean>(false);
  const bgmFadeGainRef = useRef<number>(1.0);
  const bgmFadeRafRef = useRef<number | null>(null);
  const desiredBgmUrlRef = useRef<string>(BGM_SKETCHBOOK_URL);
  const desiredBgmPlayingRef = useRef<boolean>(false);

  // Hero stomp voice generation token, timer & per-level remark rules (Levels 1–3 regular enemies only)
  const stompAudioGenRef = useRef(0);
  const stompVoiceTimerRef = useRef<number | null>(null);
  const stompCountInLevelRef = useRef(0);
  const lastStompRemarkTimeRef = useRef(0);
  const lastStompKeyByHeroRef = useRef<Record<HeroKind, HeroStompSlot | null>>({
    potato: null,
    carrot: null,
  });

  // Boss voice generation token & pending dialogue cue timers (Level 4 — Captain Cake)
  const bossAudioGenRef = useRef(0);
  const bossCreakTimerRef = useRef<number | null>(null);
  const bossIntroTimerRef = useRef<number | null>(null);
  const bossDizzyTimerRef = useRef<number | null>(null);
  const bossDoorTimerRef = useRef<number | null>(null);
  const bossIntroWaitingForClipRef = useRef(false);
  const bossMusicStartedForAttemptRef = useRef(false);
  const defeatVoicePlayedForAttemptRef = useRef(false);
  const [bossMusicStartedForAttempt, setBossMusicStartedForAttempt] =
    useState(false);
  const [bossDefeatedSilenced, setBossDefeatedSilenced] = useState(false);
  const setBossMusicStarted = useCallback((val: boolean) => {
    bossMusicStartedForAttemptRef.current = val;
    setBossMusicStartedForAttempt(val);
  }, []);

  const wasJumpDownRef = useRef(false);
  const lastTouchJumpTapRef = useRef(0);
  const spaceKeyDownRef = useRef(false);
  const jumpKeysHeldRef = useRef<Set<string>>(new Set());

  // Do not remove: Playground save/resume
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        if (gameStateRef.current.status === 'START') {
          initGame();
        }
      },
    });

  const clampedStartLevel = clamp(initialLevel || 1, 1, TOTAL_LEVELS);
  const startLevel = clampedStartLevel;
  const startScore = initialScore;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    score: startScore,
    level: startLevel,
    lives: getConfig('startingLives') as number,
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  useTouchReset(touchRef, gameState.status, showTouchControls, isGameMenuOpen);

  const worldRef = useRef<WorldRuntime>(
    createInitialWorld(startLevel, startScore, selectedHero),
  );

  // Keep world preview hero in sync while on START screen
  useEffect(() => {
    if (gameState.status === 'START') {
      const box = getHeroDrawBox(selectedHero);
      worldRef.current.hero = selectedHero;
      worldRef.current.player.drawW = box.drawW;
      worldRef.current.player.drawH = box.drawH;
    }
  }, [selectedHero, gameState.status]);

  useEffect(() => {
    const initialMuted = loadStoredMuted();
    gameAudio.setVolume(getConfig('defaultSfxVolume') as number);
    gameAudio.setMuted(initialMuted);
    customAudioManager.setMusicVolume(getConfig('defaultMusicVolume') as number);
    customAudioManager.setMuted(initialMuted);
    const unsubscribe = customAudioManager.subscribe(() => {
      setCustomAudioSnap(customAudioManager.getSnapshot());
    });
    // Sync immediately after subscribing so React StrictMode / remount never leaves
    // stale empty `{}` state if hydrate() finished before this effect attached.
    setCustomAudioSnap(customAudioManager.getSnapshot());
    void customAudioManager.hydrate();
    return () => {
      unsubscribe();
      if (bgmHandoffTimerRef.current !== null) {
        window.clearTimeout(bgmHandoffTimerRef.current);
        bgmHandoffTimerRef.current = null;
      }
      if (sewerToastTimerRef.current !== null) {
        window.clearTimeout(sewerToastTimerRef.current);
        sewerToastTimerRef.current = null;
      }
      if (bgmDuckRafRef.current !== null) {
        window.cancelAnimationFrame(bgmDuckRafRef.current);
        bgmDuckRafRef.current = null;
      }
      if (bgmFadeRafRef.current !== null) {
        window.cancelAnimationFrame(bgmFadeRafRef.current);
        bgmFadeRafRef.current = null;
      }
      bossAudioGenRef.current += 1;
      if (bossCreakTimerRef.current !== null) {
        window.clearTimeout(bossCreakTimerRef.current);
        bossCreakTimerRef.current = null;
      }
      if (bossIntroTimerRef.current !== null) {
        window.clearTimeout(bossIntroTimerRef.current);
        bossIntroTimerRef.current = null;
      }
      if (bossDizzyTimerRef.current !== null) {
        window.clearTimeout(bossDizzyTimerRef.current);
        bossDizzyTimerRef.current = null;
      }
      if (bossDoorTimerRef.current !== null) {
        window.clearTimeout(bossDoorTimerRef.current);
        bossDoorTimerRef.current = null;
      }
      stompAudioGenRef.current += 1;
      if (stompVoiceTimerRef.current !== null) {
        window.clearTimeout(stompVoiceTimerRef.current);
        stompVoiceTimerRef.current = null;
      }
      bossIntroWaitingForClipRef.current = false;
      defeatVoicePlayedForAttemptRef.current = false;
      gameAudio.stopBakeryDoorCreak();
      gameAudio.stopDizzyRattle();
      stopAllNaturalSfx();
      customAudioManager.stopVoice();
      customAudioManager.stopTitleSongImmediate();
      customAudioManager.stopAllLevelMusicImmediate();
      customAudioManager.stopBuiltInImmediate();
    };
  }, []);

  // Keep custom audio manager synced with mute toggles
  useEffect(() => {
    customAudioManager.setMusicMuted(musicMuted);
  }, [musicMuted]);

  useEffect(() => {
    customAudioManager.setVoiceMuted(sfxMuted);
  }, [sfxMuted]);

  // Keep custom Title song synced with title screen / level picker presence
  useEffect(() => {
    const onTitle = gameState.status === 'START';
    if (onTitle && bgmHandoffTimerRef.current !== null) {
      window.clearTimeout(bgmHandoffTimerRef.current);
      bgmHandoffTimerRef.current = null;
      setBgmHandoffDelay(false);
    }
    customAudioManager.setOnTitleScreen(onTitle);
  }, [gameState.status]);

  // Keep custom Level 1–4 music synced (Level 4 starts only after first arm raise!)
  // and route Built-In backup tracks cleanly according to Music Source mode.
  useEffect(() => {
    if (isWorld3JungleActive) {
      const playing = gameState.status === 'PLAYING';
      customAudioManager.setLevelMusicPlaybackState({
        activeSlot: playing ? 'bgm_world3_level1' : null,
        shouldPlay: playing && !isTradingPostOpen && !isGameMenuOpen && !isHowToPlayOpen,
        fadeOutOnLeave: false,
      });
      customAudioManager.setBuiltInMusicPlaybackState({activeTrack: null, shouldPlay: false, fadeOutOnLeave: false});
      return;
    }
    const mode = customAudioSnap.musicMode;
    const def = getLevelDef(gameState.level);
    const isInStarTown = inStarTown && gameState.status !== 'START';
    const inWorld2 = !isInStarTown && world2Stage !== null;
    const isW2Level1 = world2Stage === 'world2_level1' && !rooftopMusicFading;
    const isW2Level2 = world2Stage === 'world2_level2';
    const isW2Level3 = world2Stage === WORLD2_LEVEL3_STAGE_ID;
    const isW2Level4 = world2Stage === WORLD2_LEVEL4_STAGE_ID;
    const isW2BossDefeated =
      isW2Level4 &&
      (hudB2Phase === 'victory' ||
        hudB2Phase === 'defeat_wobble' ||
        hudB2Phase === 'defeat_drop');
    const isBossLvl = !inWorld2 && Boolean(def.isBossLevel);
    const isTitle = gameState.status === 'START';
    const isPracticeLvl = !inWorld2 && !isTitle && def.mode === 'practice';

    const w2l1Playable =
      Boolean(customAudioSnap.slots.world2Level1Music) &&
      !customAudioSnap.customMusicFailed.world2Level1Music;
    const w2l2Playable =
      Boolean(customAudioSnap.slots.world2Level2Music) &&
      !customAudioSnap.customMusicFailed.world2Level2Music;
    const w2l3OwnPlayable =
      Boolean(customAudioSnap.slots.bgm_world2_level3) &&
      !customAudioSnap.customMusicFailed.bgm_world2_level3;
    const w2l4OwnPlayable =
      Boolean(customAudioSnap.slots.bgm_world2_level4) &&
      !customAudioSnap.customMusicFailed.bgm_world2_level4;
    const l4Playable =
      Boolean(customAudioSnap.slots.level4Music) &&
      !customAudioSnap.customMusicFailed.level4Music;
    const starTownPlayable =
      Boolean(customAudioSnap.slots.starTownMusic) &&
      !customAudioSnap.customMusicFailed.starTownMusic;

    // Prefer dedicated additive World 2 Level 3 / Level 4 slots; fall back cleanly to existing tracks
    const w2l3CustomSlot: LevelMusicSlot | null = w2l3OwnPlayable
      ? 'bgm_world2_level3'
      : null;
    const w2l4CustomSlot: LevelMusicSlot | null = w2l4OwnPlayable
      ? 'bgm_world2_level4'
      : l4Playable
        ? 'level4Music'
        : null;

    const allowCustom = mode !== 'builtin';
    const activeSlot: LevelMusicSlot | null =
      allowCustom && !isTitle
        ? isInStarTown
          ? starTownPlayable
            ? 'starTownMusic'
            : null
          : inWorld2
            ? isW2Level2
              ? 'world2Level2Music'
              : isW2Level3
                ? w2l3CustomSlot
                : isW2Level4
                  ? isW2BossDefeated
                    ? null
                    : w2l4CustomSlot
                  : isW2Level1
                    ? 'world2Level1Music'
                    : null
            : def.regularIndex === 1
              ? 'level1Music'
              : def.regularIndex === 2
                ? 'level2Music'
                : def.regularIndex === 3
                  ? 'level3Music'
                  : isBossLvl && bossMusicStartedForAttempt && !bossDefeatedSilenced
                    ? 'level4Music'
                    : null
        : null;
    const shouldPlayCustom =
      activeSlot !== null &&
      gameState.status !== 'GAME_OVER' &&
      !(isBossLvl && (bossDefeatedSilenced || gameState.status === 'VICTORY')) &&
      !isW2BossDefeated &&
      !isGameMenuOpen &&
      !isHowToPlayOpen;
    customAudioManager.setLevelMusicPlaybackState({
      activeSlot,
      shouldPlay: shouldPlayCustom,
      fadeOutOnLeave: !(isW2Level2 || isW2Level3),
    });

    // Determine which built-in backup track should play right now
    let activeBuiltIn: BuiltInTrackId | null = null;
    if (mode === 'builtin') {
      if (isTitle) {
        activeBuiltIn = 'title';
      } else if (isInStarTown) {
        activeBuiltIn = 'starTown';
      } else if (inWorld2) {
        activeBuiltIn = isW2Level2
          ? 'level2'
          : isW2Level3
            ? 'level3'
            : isW2Level4
              ? isW2BossDefeated
                ? null
                : 'level4'
              : isW2Level1
                ? 'level1'
                : 'level2';
      } else if (isPracticeLvl) {
        activeBuiltIn = 'practice';
      } else if (def.regularIndex === 1) {
        activeBuiltIn = 'level1';
      } else if (def.regularIndex === 2) {
        activeBuiltIn = 'level2';
      } else if (def.regularIndex === 3) {
        activeBuiltIn = 'level3';
      } else if (isBossLvl && bossMusicStartedForAttempt && !bossDefeatedSilenced) {
        activeBuiltIn = 'level4';
      }
    } else if (mode === 'automatic') {
      // Automatic: custom MP3 is always preferred when saved & playable;
      // fall back to built-in backup when missing or failed.
      // (Practice keeps its dedicated bundled bgm_practice intact!)
      if (isTitle) {
        const titlePlayable =
          Boolean(customAudioSnap.slots.titleSong) &&
          !customAudioSnap.customMusicFailed.titleSong;
        if (!titlePlayable) activeBuiltIn = 'title';
      } else if (isInStarTown) {
        if (!starTownPlayable) activeBuiltIn = 'starTown';
      } else if (inWorld2 && !rooftopMusicFading) {
        if (isW2Level2) {
          if (!w2l2Playable) {
            activeBuiltIn = 'level2';
          }
        } else if (isW2Level3) {
          if (!w2l3CustomSlot) {
            activeBuiltIn = 'level3';
          }
        } else if (isW2Level4) {
          if (!isW2BossDefeated && !w2l4CustomSlot) {
            activeBuiltIn = 'level4';
          }
        } else if (isW2Level1) {
          if (!w2l1Playable) {
            activeBuiltIn = 'level1';
          }
        }
      } else if (def.regularIndex === 1) {
        const l1Playable =
          Boolean(customAudioSnap.slots.level1Music) &&
          !customAudioSnap.customMusicFailed.level1Music;
        if (!l1Playable) activeBuiltIn = 'level1';
      } else if (def.regularIndex === 2) {
        const l2Playable =
          Boolean(customAudioSnap.slots.level2Music) &&
          !customAudioSnap.customMusicFailed.level2Music;
        if (!l2Playable) activeBuiltIn = 'level2';
      } else if (def.regularIndex === 3) {
        const l3Playable =
          Boolean(customAudioSnap.slots.level3Music) &&
          !customAudioSnap.customMusicFailed.level3Music;
        if (!l3Playable) activeBuiltIn = 'level3';
      } else if (isBossLvl && bossMusicStartedForAttempt && !bossDefeatedSilenced) {
        if (!l4Playable) activeBuiltIn = 'level4';
      }
    }

    const otherCustomTesting =
      customAudioSnap.titleTesting ||
      customAudioSnap.level1Testing ||
      customAudioSnap.level2Testing ||
      customAudioSnap.level3Testing ||
      customAudioSnap.level4Testing ||
      customAudioSnap.world2Level1Testing ||
      customAudioSnap.world2Level2Testing ||
      customAudioSnap.bgmWorld2Level3Testing ||
      customAudioSnap.bgmWorld2Level4Testing ||
      customAudioSnap.starTownMusicTesting;

    const shouldPlayBuiltIn =
      activeBuiltIn !== null &&
      gameState.status !== 'GAME_OVER' &&
      !(isBossLvl && (bossDefeatedSilenced || gameState.status === 'VICTORY')) &&
      !isW2BossDefeated &&
      !isGameMenuOpen &&
      !isHowToPlayOpen &&
      !otherCustomTesting &&
      !(isBossLvl && !bossMusicStartedForAttempt);

    customAudioManager.setBuiltInMusicPlaybackState({
      activeTrack: activeBuiltIn,
      shouldPlay: shouldPlayBuiltIn,
      fadeOutOnLeave: !(isBossLvl && bossDefeatedSilenced),
    });
  }, [
    gameState.status,
    gameState.level,
    inStarTown,
    isWorld3JungleActive,
    isTradingPostOpen,
    customAudioSnap.slots.bgm_world3_level1,
    world2Stage,
    hudB2Phase,
    rooftopMusicFading,
    isGameMenuOpen,
    isHowToPlayOpen,
    bossMusicStartedForAttempt,
    bossDefeatedSilenced,
    customAudioSnap.musicMode,
    customAudioSnap.slots.titleSong,
    customAudioSnap.slots.level1Music,
    customAudioSnap.slots.level2Music,
    customAudioSnap.slots.level3Music,
    customAudioSnap.slots.level4Music,
    customAudioSnap.slots.world2Level1Music,
    customAudioSnap.slots.world2Level2Music,
    customAudioSnap.slots.bgm_world2_level3,
    customAudioSnap.slots.bgm_world2_level4,
    customAudioSnap.slots.starTownMusic,
    customAudioSnap.customMusicFailed.titleSong,
    customAudioSnap.customMusicFailed.level1Music,
    customAudioSnap.customMusicFailed.level2Music,
    customAudioSnap.customMusicFailed.level3Music,
    customAudioSnap.customMusicFailed.level4Music,
    customAudioSnap.customMusicFailed.world2Level1Music,
    customAudioSnap.customMusicFailed.world2Level2Music,
    customAudioSnap.customMusicFailed.bgm_world2_level3,
    customAudioSnap.customMusicFailed.bgm_world2_level4,
    customAudioSnap.customMusicFailed.starTownMusic,
    customAudioSnap.titleTesting,
    customAudioSnap.level1Testing,
    customAudioSnap.level2Testing,
    customAudioSnap.level3Testing,
    customAudioSnap.level4Testing,
    customAudioSnap.world2Level1Testing,
    customAudioSnap.world2Level2Testing,
    customAudioSnap.bgmWorld2Level3Testing,
    customAudioSnap.bgmWorld2Level4Testing,
    customAudioSnap.starTownMusicTesting,
  ]);

  // --- Hero Enemy-Stomp Voice Helpers (Regular Enemies Only, Levels 1–3) ---
  const clearHeroStompVoice = useCallback((stopActive = true) => {
    stompAudioGenRef.current += 1;
    if (stompVoiceTimerRef.current !== null) {
      window.clearTimeout(stompVoiceTimerRef.current);
      stompVoiceTimerRef.current = null;
    }
    if (stopActive) {
      customAudioManager.stopHeroStompVoices();
    }
  }, []);

  const maybePlayHeroStompVoice = useCallback(
    (
      w: WorldRuntime,
      stompedTriggersVictory: boolean,
      forceAllowWorld2 = false,
    ) => {
      // Regular enemies in Levels 1–3 & World 2 Brawlers (never Captain Cake or Practice)
      const allowedWorld2 = forceAllowWorld2 && w.world2.stage !== null;
      if (!allowedWorld2 && (w.levelDef.isBossLevel || w.levelDef.mode !== 'regular')) {
        return;
      }

      stompCountInLevelRef.current += 1;
      const stompCount = stompCountInLevelRef.current;

      const statusOk =
        gameStateRef.current.status === 'PLAYING' ||
        (allowedWorld2 && gameStateRef.current.status === 'VICTORY');

      // 1. Check skip conditions FIRST (never advance lastRemarkKey / lastRemarkTime if skipped!)
      if (
        stompedTriggersVictory ||
        w.goalCutscene.active ||
        w.pendingVictoryFlag ||
        w.hearts <= 0 ||
        !statusOk ||
        isGameMenuOpenRef.current ||
        isHowToPlayOpenRef.current ||
        sfxMutedRef.current ||
        customAudioManager.isVoiceMuted() ||
        gameAudio.getMuteState() ||
        document.hidden ||
        customAudioManager.isAnyVoicePlaying() ||
        stompVoiceTimerRef.current !== null
      ) {
        return;
      }

      const savedSlots = customAudioManager.getSavedHeroStompSlots(w.hero);
      if (savedSlots.length === 0) return;

      // 2. Enforce >= 4000ms cooldown between hero stomp remarks
      const now = Date.now();
      if (
        lastStompRemarkTimeRef.current > 0 &&
        now - lastStompRemarkTimeRef.current < 4000
      ) {
        return;
      }

      // 3. First stomp of level: 100% chance; later stomps: ~1/3 chance
      if (stompCount > 1 && Math.random() >= 1 / 3) {
        return;
      }

      // 4. Choose randomly from saved clips, avoiding immediate repeat when 2+ clips are saved
      const prevKey = lastStompKeyByHeroRef.current[w.hero];
      const pool =
        savedSlots.length > 1 && prevKey
          ? savedSlots.filter((s) => s !== prevKey)
          : savedSlots;
      const chosenSlot =
        pool[Math.floor(Math.random() * pool.length)] ?? savedSlots[0];
      const hero = w.hero;
      const gen = stompAudioGenRef.current;

      // 5. Short ~125ms delay so the immediate squishy bop! lands crisp and clean first
      stompVoiceTimerRef.current = window.setTimeout(() => {
        stompVoiceTimerRef.current = null;
        if (gen !== stompAudioGenRef.current) return;
        const curW = worldRef.current;
        const curAllowedW2 = allowedWorld2 && curW.world2.stage !== null;
        const curStatusOk =
          gameStateRef.current.status === 'PLAYING' ||
          (curAllowedW2 && gameStateRef.current.status === 'VICTORY');
        if (
          curW.hero !== hero ||
          (!curAllowedW2 &&
            (curW.levelDef.isBossLevel || curW.levelDef.mode !== 'regular')) ||
          curW.goalCutscene.active ||
          curW.pendingVictoryFlag ||
          curW.hearts <= 0 ||
          !curStatusOk ||
          isGameMenuOpenRef.current ||
          isHowToPlayOpenRef.current ||
          sfxMutedRef.current ||
          customAudioManager.isVoiceMuted() ||
          gameAudio.getMuteState() ||
          document.hidden ||
          customAudioManager.isAnyVoicePlaying()
        ) {
          return;
        }
        const fireNow = Date.now();
        if (
          lastStompRemarkTimeRef.current > 0 &&
          fireNow - lastStompRemarkTimeRef.current < 4000
        ) {
          return;
        }
        // Only record cooldown & last-played clip once playback actually starts
        // (never when skipped, muted, busy, blocked, or errored)!
        customAudioManager.playHeroStompVoice(chosenSlot, {
          hero,
          onStarted: () => {
            lastStompRemarkTimeRef.current = Date.now();
            lastStompKeyByHeroRef.current[hero] = chosenSlot;
          },
        });
      }, 125);
    },
    [],
  );

  // --- Boss Audio Cleanup & Phase Helpers (Level 4 — Captain Cake) ---
  const clearBossAudioTimersAndVoices = useCallback(
    (stopVoices = true, options?: {preserveDefeated?: boolean}) => {
      bossAudioGenRef.current += 1;
      if (bossCreakTimerRef.current !== null) {
        window.clearTimeout(bossCreakTimerRef.current);
        bossCreakTimerRef.current = null;
      }
      if (bossIntroTimerRef.current !== null) {
        window.clearTimeout(bossIntroTimerRef.current);
        bossIntroTimerRef.current = null;
      }
      if (bossDizzyTimerRef.current !== null) {
        window.clearTimeout(bossDizzyTimerRef.current);
        bossDizzyTimerRef.current = null;
      }
      if (bossDoorTimerRef.current !== null && !options?.preserveDefeated) {
        window.clearTimeout(bossDoorTimerRef.current);
        bossDoorTimerRef.current = null;
      }
      bossIntroWaitingForClipRef.current = false;
      gameAudio.stopBakeryDoorCreak();
      if (stopVoices) {
        customAudioManager.stopBossVoices(options);
      }
      gameAudio.setDizzyRattleDucked(false);
      gameAudio.stopDizzyRattle();
    },
    [],
  );

  const enterBossChargePrep = useCallback(
    (w: WorldRuntime, b: BossRuntime, gen: number) => {
      if (gen !== bossAudioGenRef.current) return;
      if (!b.active || b.state === 'defeated') return;
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isHowToPlayOpenRef.current
      ) {
        return;
      }
      const pCenterX = w.player.x + w.player.w / 2;
      const bCenterX = b.x + b.w / 2;
      b.state = 'charge_prep';
      b.stateTimer = 0;
      b.facing = pCenterX < bCenterX ? 'left' : 'right';
      b.squashX = 0.94;
      b.squashY = 1.08;
      b.animState = {currentAction: 'charge_prep', currentFrame: 0, timer: 0};

      // Trigger Level 4 — Captain Cake Battle music ONLY on the FIRST arm raise of this attempt!
      // Subsequent CHARGE_PREP raises play Charge Warning over the continuously looping song.
      if (!bossMusicStartedForAttemptRef.current) {
        setBossMusicStarted(true);
        const mode = customAudioManager.getMusicMode();
        if (
          mode !== 'builtin' &&
          customAudioManager.hasPlayableCustomSlot('level4Music')
        ) {
          customAudioManager.enterLevelTrack('level4Music', {restart: true});
        } else if (mode === 'builtin' || mode === 'automatic') {
          customAudioManager.ensureBuiltInPlaying('level4', {
            restart: true,
            isTest: false,
            fadeInSec: 0.38,
          });
        }
      }

      // Play Charge Warning EXACTLY ONCE each time Captain Cake's arms first rise!
      const playedWarning = customAudioManager.playBossVoice(
        'captainCakeChargeWarning',
      );
      if (!playedWarning) {
        gameAudio.playTone({
          type: 'triangle',
          freq: 220,
          freqTo: 310,
          dur: 0.16,
          gain: 0.1,
        });
      }
    },
    [setBossMusicStarted],
  );

  const scheduleBossIntroFallback = useCallback(
    (delayMs: number, gen: number) => {
      if (bossIntroTimerRef.current !== null) {
        window.clearTimeout(bossIntroTimerRef.current);
        bossIntroTimerRef.current = null;
      }
      bossIntroTimerRef.current = window.setTimeout(() => {
        bossIntroTimerRef.current = null;
        if (gen !== bossAudioGenRef.current) return;
        bossIntroWaitingForClipRef.current = false;
        const curW = worldRef.current;
        if (!curW.boss || !curW.boss.active || curW.boss.state !== 'intro') {
          return;
        }
        enterBossChargePrep(curW, curW.boss, gen);
      }, delayMs);
    },
    [enterBossChargePrep],
  );

  const startBossIntroSequence = useCallback(
    (w: WorldRuntime) => {
      clearBossAudioTimersAndVoices(true);
      setBossMusicStarted(false);
      setBossDefeatedSilenced(false);
      const b = w.boss;
      if (!b || !b.active || b.state !== 'intro') return;
      const gen = bossAudioGenRef.current;
      b.stateTimer = 0;
      b.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};

      // Step 1: Give clean silent room for a gentle synthesized wooden bakery door creak (~0.62s)
      const creakPlayed = gameAudio.playBakeryDoorCreak();
      const CREAK_BEAT_MS = creakPlayed ? 660 : 500;
      const NORMAL_INTRO_BEAT_MS = 650;

      bossCreakTimerRef.current = window.setTimeout(() => {
        bossCreakTimerRef.current = null;
        if (gen !== bossAudioGenRef.current) return;
        if (
          gameStateRef.current.status !== 'PLAYING' ||
          isGameMenuOpenRef.current ||
          isHowToPlayOpenRef.current
        ) {
          return;
        }
        const curW = worldRef.current;
        if (!curW.boss || !curW.boss.active || curW.boss.state !== 'intro') {
          return;
        }

        // Step 2: Play Captain Cake Intro clip if saved (otherwise brief natural pause)
        const startedAt = performance.now();
        const hasIntroClip = customAudioManager.hasSlot('captainCakeIntro');
        const canPlayVoice =
          hasIntroClip && !customAudioManager.isVoiceMuted() && !document.hidden;

        if (!canPlayVoice) {
          scheduleBossIntroFallback(NORMAL_INTRO_BEAT_MS, gen);
          return;
        }

        bossIntroWaitingForClipRef.current = true;
        const started = customAudioManager.playBossVoice(
          'captainCakeIntro',
          (reason) => {
            if (gen !== bossAudioGenRef.current) return;
            if (
              gameStateRef.current.status !== 'PLAYING' ||
              isGameMenuOpenRef.current ||
              isHowToPlayOpenRef.current
            ) {
              return;
            }
            if (bossIntroTimerRef.current !== null) {
              window.clearTimeout(bossIntroTimerRef.current);
              bossIntroTimerRef.current = null;
            }
            bossIntroWaitingForClipRef.current = false;
            const latestW = worldRef.current;
            if (
              !latestW.boss ||
              !latestW.boss.active ||
              latestW.boss.state !== 'intro'
            ) {
              return;
            }
            if (reason === 'ended') {
              // Clip completed normally -> start first CHARGE_PREP + battle music right away!
              enterBossChargePrep(latestW, latestW.boss, gen);
            } else {
              // Blocked, errored, muted, or missing -> brief natural pause before wind-up
              const elapsed = performance.now() - startedAt;
              const remaining = Math.max(0, NORMAL_INTRO_BEAT_MS - elapsed);
              if (remaining <= 20) {
                enterBossChargePrep(latestW, latestW.boss, gen);
              } else {
                scheduleBossIntroFallback(remaining, gen);
              }
            }
          },
        );

        if (!started) {
          bossIntroWaitingForClipRef.current = false;
          scheduleBossIntroFallback(NORMAL_INTRO_BEAT_MS, gen);
        } else {
          // Outer anti-softlock safety guard in case audio manager never settles
          const knownMs = customAudioManager.getSlotDurationMs('captainCakeIntro');
          const safetyMs =
            knownMs !== null
              ? Math.min(22000, Math.max(1800, Math.ceil(knownMs) + 1200))
              : 18000;
          scheduleBossIntroFallback(safetyMs, gen);
        }
      }, CREAK_BEAT_MS);
    },
    [
      clearBossAudioTimersAndVoices,
      enterBossChargePrep,
      scheduleBossIntroFallback,
      setBossMusicStarted,
    ],
  );

  // Smoothly duck default BackgroundMusic (Level 4 boss music & Title fallback)
  // down to ~22% over ~120ms while any voice plays, then restore over ~320ms.
  useEffect(() => {
    const shouldDuck =
      customAudioSnap.activeVoice !== null && !musicMuted && !sfxMuted;
    const target = shouldDuck ? 0.22 : 1.0;

    if (bgmDuckRafRef.current !== null) {
      window.cancelAnimationFrame(bgmDuckRafRef.current);
      bgmDuckRafRef.current = null;
    }

    if (musicMuted) {
      bgmDuckFactorRef.current = 1.0;
      setBgmDuckFactor(1.0);
      return;
    }

    const startVal = bgmDuckFactorRef.current;
    if (Math.abs(target - startVal) < 0.005) {
      bgmDuckFactorRef.current = target;
      setBgmDuckFactor(target);
      return;
    }

    const durMs = shouldDuck ? 120 : 320;
    const startAt = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startAt) / durMs);
      const val = startVal + (target - startVal) * t;
      bgmDuckFactorRef.current = val;
      setBgmDuckFactor(val);
      if (t < 1) {
        bgmDuckRafRef.current = window.requestAnimationFrame(tick);
      } else {
        bgmDuckRafRef.current = null;
      }
    };
    bgmDuckRafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (bgmDuckRafRef.current !== null) {
        window.cancelAnimationFrame(bgmDuckRafRef.current);
        bgmDuckRafRef.current = null;
      }
    };
  }, [customAudioSnap.activeVoice, musicMuted, sfxMuted]);

  useEffect(() => {
    if (!isWorld3JungleActive || gameState.status !== 'PLAYING') stopJungleAmbience();
    else if (isGameMenuOpen || isHowToPlayOpen || isTradingPostOpen) pauseJungleAmbience();
    else resumeJungleAmbience(jungleLevel1Ref.current?.playerX);
  }, [isWorld3JungleActive, gameState.status, isGameMenuOpen, isHowToPlayOpen, isTradingPostOpen]);
  useEffect(() => () => stopJungleAmbience(), []);

  // Crucial cleanup: stop Captain Cake voices, pending cues, and dizzy rattle
  // on pause, menu open, exit, or non-PLAYING status; preserve Captain Cake Defeated
  // while the Victory screen transitions in; resume intro safely on unpause.
  useEffect(() => {
    if (
      gameState.status !== 'PLAYING' ||
      isGameMenuOpen ||
      isHowToPlayOpen
    ) {
      const preserveDefeated =
        gameState.status === 'VICTORY' &&
        !isGameMenuOpen &&
        !isHowToPlayOpen;
      clearHeroStompVoice(true);
      clearBossAudioTimersAndVoices(true, {preserveDefeated});
      stopAllNaturalSfx();
      return;
    }
    const w = worldRef.current;
    if (
      w.boss &&
      w.boss.active &&
      w.boss.state === 'intro' &&
      bossCreakTimerRef.current === null &&
      bossIntroTimerRef.current === null &&
      !bossIntroWaitingForClipRef.current
    ) {
      // Unpaused mid-intro after creak/voice was cleared -> advance cleanly after short beat
      scheduleBossIntroFallback(650, bossAudioGenRef.current);
    }
  }, [
    gameState.status,
    isGameMenuOpen,
    isHowToPlayOpen,
    clearHeroStompVoice,
    clearBossAudioTimersAndVoices,
    scheduleBossIntroFallback,
  ]);

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
    }
  }, [gameState.status]);

  useEffect(() => {
    if (gameState.status === 'GAME_OVER') {
      gameAudio.playDefeatMotif();
    }
  }, [gameState.status]);

  useEffect(() => {
    if (sdk && typeof sdk.pauseStateChanged === 'function') {
      sdk.pauseStateChanged(isGameMenuOpen || isHowToPlayOpen);
    }
  }, [sdk, isGameMenuOpen, isHowToPlayOpen]);

  useEffect(() => {
    const canHandleBackKey = gameState.status !== 'START';
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY',
          value: canHandleBackKey,
        },
        '*',
      );
    }
  }, [gameState.status]);

  // Track raw Spacebar / W / ArrowUp / P keys cleanly alongside useInput
  useEffect(() => {
    const getJumpKeyId = (e: KeyboardEvent): string | null => {
      if (e.code === 'Space' || e.key === ' ') return 'Space';
      if (e.code === 'KeyW' || e.key === 'w' || e.key === 'W') return 'KeyW';
      if (e.code === 'ArrowUp' || e.key === 'ArrowUp') return 'ArrowUp';
      return null;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.code === 'KeyF' || e.key === 'f' || e.key === 'F') &&
          !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey &&
          isWorld3JungleActiveRef.current && gameStateRef.current.status === 'PLAYING' &&
          !isGameMenuOpenRef.current && !isHowToPlayOpenRef.current && !isTradingPostOpenRef.current &&
          jungleLevel1Ref.current?.bananas.count) {
        e.preventDefault();
        pendingThrow.current = jumpKeysHeldRef.current.has('ArrowUp') || jumpKeysHeldRef.current.has('KeyW')
          ? 'up' : 'forward';
        return;
      }
      const jk = getJumpKeyId(e);
      if (jk) {
        jumpKeysHeldRef.current.add(jk);
        if (jk === 'Space') spaceKeyDownRef.current = true;
      }
      if (
        !e.repeat &&
        (e.code === 'ArrowUp' || e.code === 'KeyW' || e.key === 'w' || e.key === 'W') &&
        isWorld3JungleActiveRef.current &&
        !isTradingPostOpenRef.current &&
        shopExitCooldownRef.current <= 0 &&
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current &&
        !isHowToPlayOpenRef.current &&
        jungleLevel1Ref.current &&
        isPlayerNearShopEntrance(
          jungleLevel1Ref.current.playerX,
          jungleLevel1Ref.current.playerY,
          34,
          44,
          TANGLEWOOD_TRADING_POST.entrance,
        )
      ) {
        e.preventDefault();
        openTradingPost();
        return;
      }
      // Edge-triggered interact keys for Star Town / Spud's Style Shop (E, W, ArrowUp, Enter)
      if (
        inStarTownRef.current &&
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current &&
        !isHowToPlayOpenRef.current
      ) {
        const code = e.code || e.key;
        if (
          (code === 'KeyE' ||
            e.key === 'e' ||
            e.key === 'E' ||
            code === 'ArrowUp' ||
            code === 'KeyW' ||
            e.key === 'w' ||
            e.key === 'W' ||
            code === 'Enter') &&
          !e.repeat &&
          !starTownInteractKeyHeldRef.current.has(code)
        ) {
          starTownInteractKeyHeldRef.current.add(code);
          starTownInteractQueuedRef.current = true;
        }
      }
      if ((e.key === 'p' || e.key === 'P') && !e.repeat) {
        const canPause =
          gameStateRef.current.status === 'PLAYING' &&
          hudRaceWinnerRef.current === 'none' &&
          hudClimbPhaseRef.current === 'playing' &&
          !(
            world2StageRef.current === WORLD2_LEVEL4_STAGE_ID &&
            hudB2PhaseRef.current === 'victory' && !bossVineExploringRef.current
          );
        if (canPause) {
          if (isHowToPlayOpenRef.current) {
            setIsHowToPlayOpen(false);
          } else {
            setIsGameMenuOpen((prev) => !prev);
          }
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const jk = getJumpKeyId(e);
      if (jk) {
        jumpKeysHeldRef.current.delete(jk);
        if (jk === 'Space') spaceKeyDownRef.current = false;
      }
      const code = e.code || e.key;
      starTownInteractKeyHeldRef.current.delete(code);
    };
    const onBlur = () => {
      pendingThrow.current = null;
      spaceKeyDownRef.current = false;
      jumpKeysHeldRef.current.clear();
      starTownInteractKeyHeldRef.current.clear();
    };
    const onVisibility = () => {
      if (document.hidden) {
        pendingThrow.current = null;
        spaceKeyDownRef.current = false;
        jumpKeysHeldRef.current.clear();
        starTownInteractKeyHeldRef.current.clear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const inputRef = useInput(canvasRef, true, {
    width: canvasWidth,
    height: canvasHeight,
  });

  const syncHudFromWorld = useCallback((w: WorldRuntime) => {
    setHudHearts(w.hearts);
    setHudStars([...w.collectedStars]);
    setHudStomps(w.enemiesStomped);
    setHudBossLayers(w.boss ? w.boss.layers : 0);
    setHudHasCheckpoint(Object.keys(w.activatedCheckpoints).length > 0);
    setHudHasFireflyFlag(w.hasFireflyFlag);
    setHudHasAppleFlag(w.hasAppleFlag);
    setHudHasFlourSackFlag(w.hasFlourSackFlag);
    setHudHasCrownFlag(w.hasCrownFlag);
    setHudStaffDoorOpen(w.staffDoorOpen);
    setHudInDressingRoom(w.secretRoom.active === 'dressing_room');
    setGameState((prev) => ({
      ...prev,
      score: w.score,
      lives: w.hearts,
    }));
  }, []);

  // Starts any run cleanly (level 1 = Practice, 2..5 = Regular Levels 1..4)
  const startRun = useCallback(
    (level: number, score: number, heroOverride?: HeroKind) => {
      stopJungleAmbience();
      isWorld3JungleActiveRef.current = false;
      setIsWorld3JungleActive(false);
      jungleLevel1Ref.current = null;
      stopJungleAmbience();
      bossVineRef.current = createInitialVineTransitionState();
      bossVineExploringRef.current = false;
      setBossVineExploring(false);
      setBossVineClimbing(false);
      jungleArrivalFadeRef.current = 0;
      // Wake BOTH gameAudio & customAudioManager Web Audio contexts synchronously inside Start/Level/Retry gesture
      gameAudio.resume();
      customAudioManager.unlock({skipAutoMusic: true});
      stopAllNaturalSfx();
      // Cancel all hero stomp remarks & any lingering Hero Select voice from prior screen,
      // plus boss voices/timers/rattle, and reset per-level stomp count & 4s cooldown
      // so the first stomp of the level is always eligible!
      clearHeroStompVoice(true);
      customAudioManager.stopVoice();
      stompCountInLevelRef.current = 0;
      lastStompRemarkTimeRef.current = 0;
      defeatVoicePlayedForAttemptRef.current = false;
      clearBossAudioTimersAndVoices(true);
      setBossMusicStarted(false);
      setBossDefeatedSilenced(false);
      const targetLevel = clamp(level, 1, TOTAL_LEVELS);
      const hero = heroOverride ?? selectedHeroRef.current;
      levelStartScoreRef.current = score;
      prevLevelRef.current = targetLevel;
      runWonRef.current = false;

      const fresh = createInitialWorld(targetLevel, score, hero);
      // Explicit Level 4 pencil & door-reveal reset on start, retry, and Play Again
      fresh.doorReveal = createInitialDoorReveal();
      fresh.staffDoorOpen = false;
      fresh.victoryFlagPlanted = false;
      fresh.player.flourCoveredTimer = 0;
      fresh.player.flourShakeBurstDone = false;
      fresh.player.flourFleckTimer = 0;
      worldRef.current = fresh;
      resetRewardsUI();
      resetRunTimer();
      beginWalletRun(`w1_${targetLevel}`);
      setRunBreakdown(getRunBreakdown());
      wasJumpDownRef.current = false;
      lastTouchJumpTapRef.current = 0;

      const nextDef = getLevelDef(targetLevel);
      const enteringSlot: LevelMusicSlot | null =
        nextDef.regularIndex === 1
          ? 'level1Music'
          : nextDef.regularIndex === 2
            ? 'level2Music'
            : nextDef.regularIndex === 3
              ? 'level3Music'
              : null;
      const hasCustomForNextLevel =
        enteringSlot !== null && customAudioManager.hasSlot(enteringSlot);

      if (bgmHandoffTimerRef.current !== null) {
        window.clearTimeout(bgmHandoffTimerRef.current);
        bgmHandoffTimerRef.current = null;
      }

      const activeMode = customAudioManager.getMusicMode();
      const useCustomLevel =
        activeMode !== 'builtin' &&
        enteringSlot !== null &&
        hasCustomForNextLevel &&
        !customAudioManager.isCustomMusicFailed(enteringSlot);

      if (nextDef.isBossLevel) {
        // Level 4 — Captain Cake: keep ALL background music silent during the door creak & intro!
        customAudioManager.stopLevel4MusicImmediate();
        customAudioManager.stopBuiltInImmediate();
        customAudioManager.fadeOutAllLevelMusic(600);
        if (customAudioManager.hasSlot('titleSong')) {
          customAudioManager.fadeOutTitleSong(700);
        } else {
          customAudioManager.setOnTitleScreen(false);
        }
        setBgmHandoffDelay(false);
      } else if (useCustomLevel && enteringSlot) {
        // Fade out custom Title song / built-in track smoothly and any other level track,
        // then loop the saved custom MP3 for this level (Level 1, 2, or 3) cleanly!
        customAudioManager.fadeOutBuiltIn(320);
        if (customAudioManager.hasSlot('titleSong')) {
          customAudioManager.fadeOutTitleSong(700);
        } else {
          customAudioManager.setOnTitleScreen(false);
        }
        setBgmHandoffDelay(false);
        customAudioManager.enterLevelTrack(enteringSlot, {restart: true});
      } else {
        // Leaving custom-tracked levels (or entering without a custom MP3): fade out all custom level tracks
        customAudioManager.fadeOutAllLevelMusic(600);
        const comingFromTitle = gameStateRef.current.status === 'START';
        const needsTitleFadeHandoff =
          activeMode !== 'builtin' &&
          customAudioManager.hasSlot('titleSong') &&
          (comingFromTitle || nextDef.mode !== 'practice');
        if (needsTitleFadeHandoff) {
          customAudioManager.fadeOutTitleSong(700);
          setBgmHandoffDelay(true);
          bgmHandoffTimerRef.current = window.setTimeout(() => {
            bgmHandoffTimerRef.current = null;
            setBgmHandoffDelay(false);
          }, 650);
        } else {
          customAudioManager.setOnTitleScreen(false);
          setBgmHandoffDelay(false);
        }
      }

      // Sync refs immediately so startBossIntroSequence sees unpaused PLAYING state
      // even when retrying straight from the Pause Menu.
      isGameMenuOpenRef.current = false;
      isHowToPlayOpenRef.current = false;
      isAudioSetupOpenRef.current = false;
      gameStateRef.current = {
        ...gameStateRef.current,
        status: 'PLAYING',
        level: targetLevel,
        score,
        lives: fresh.hearts,
      };

      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setIsAudioSetupOpen(false);
      setHudHearts(fresh.hearts);
      setHudStars([false, false, false]);
      setHudStomps(0);
      setHudBossLayers(fresh.boss ? fresh.boss.layers : 0);
      setHudHasCheckpoint(false);
      setHudHasFireflyFlag(false);
      setHudHasAppleFlag(false);
      setHudHasFlourSackFlag(false);
      setHudHasCrownFlag(false);
      inStarTownRef.current = false;
      starTownModeRef.current = 'village';
      starTownInteractQueuedRef.current = false;
      world2StageRef.current = null;
      inSewerSecretRef.current = false;
      inRooftopScrambleRef.current = false;
      rooftopRef.current = createInitialRooftopState();
      setInStarTown(false);
      setStarTownMode('village');
      setStarTownNearInteract(null);
      setHudStaffDoorOpen(false);
      setHudInDressingRoom(false);
      setHudMirrorRippling(false);
      setHudWorld2Arrival(false);
      setWorld2Stage(null);
      setInSewerSecret(false);
      setInRooftopScramble(false);
      setHudRooftopStars([false, false, false]);
      setHudRooftopBrawlers(0);
      setHudRooftopTransitioning(false);
      setRooftopMusicFading(false);
      setHudWorld2Brawlers(0);
      streetRaceRef.current = null;
      climbRef.current = null;
      boss2Ref.current = null;
      hudClimbPhaseRef.current = 'playing';
      hudB2PhaseRef.current = 'intro';
      setHudClimbPhase('playing');
      setHudClimbStars([false, false, false]);
      setHudClimbBrawlers(0);
      setHudB2Hp(BB_ARENA.maxHp);
      setHudB2Phase('intro');
      setHudB2BarVisible(false);
      setHudB2Enraged(false);
      sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
      setHudSewerRats(0);
      setHudRaceWinner('none');
      setHudSecretToast(null);
      if (sewerToastTimerRef.current !== null) {
        window.clearTimeout(sewerToastTimerRef.current);
        sewerToastTimerRef.current = null;
      }

      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        level: targetLevel,
        score,
        lives: fresh.hearts,
      }));

      // Start Captain Cake's intro sequence once Level 4 begins (or restarts)
      if (fresh.boss) {
        startBossIntroSequence(fresh);
      }

      if (sdk) {
        sdk.startGame();
      }
    },
    [
      sdk,
      clearHeroStompVoice,
      clearBossAudioTimersAndVoices,
      startBossIntroSequence,
      setBossMusicStarted,
      resetRewardsUI,
      resetRunTimer,
    ],
  );

  // START / TRY AGAIN / onAutoStart
  const initGame = useCallback(() => {
    if (persistenceEnabled && !runWonRef.current) {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
    } else {
      startRun(2, 0);
    }
  }, [startRun, persistenceEnabled]);

  usePlaygroundGameLifecycle(gameState, sdk);

  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      startRun(2, 0);
    }
  }, [startRun]);

  const handleSelectHero = (hero: HeroKind) => {
    // Sync ref immediately so a fast tap straight into a level always reads the chosen hero
    selectedHeroRef.current = hero;
    // Unlock BOTH customAudioManager and gameAudio Web Audio contexts synchronously inside the tap
    gameAudio.resume();
    customAudioManager.unlock({skipAutoMusic: true});
    const playedCustomVoice = customAudioManager.playCharacterVoice(hero);
    if (!playedCustomVoice) {
      gameAudio.playCrispClick();
    }
    customAudioManager.resumeEligibleMusicAfterUnlock();
    setSelectedHero(hero);
    saveStoredHero(hero);
  };

  // --- VFX & AUDIO HELPERS ---
  const spawnPoof = (w: WorldRuntime, x: number, y: number, scale = 1) => {
    w.poofs.push({
      x,
      y,
      age: 0,
      maxAge: 0.65,
      scale,
      animState: {currentAction: 'other', currentFrame: 0, timer: 0},
    });
  };

  const spawnFlourPuffBurst = (w: WorldRuntime, x: number, y: number) => {
    // Big, thick, dramatic rising multi-lobed white flour cloud burst!
    w.flourClouds.push({
      x,
      y: y - 10,
      age: 0,
      maxAge: 1.08,
      scale: 1.32,
      seed: Math.random() * 6.28,
    });
    w.flourClouds.push({
      x: x + (Math.random() - 0.5) * 44,
      y: y - 22,
      age: 0,
      maxAge: 0.96,
      scale: 0.96,
      seed: Math.random() * 6.28,
    });
    // Plenty of extra floating soft-white/cream flour dust particles swirling outward!
    const flourColors = ['#ffffff', '#fffdf6', '#faf2e1', '#f3e7d0', '#efe0c6'];
    for (let i = 0; i < 30; i++) {
      const spreadAngle = -Math.PI + (i / 29) * Math.PI;
      const jitter = (Math.random() - 0.5) * 0.35;
      const ang = spreadAngle + jitter;
      const spd = 95 + Math.random() * 245;
      w.particles.push({
        x: x + (Math.random() - 0.5) * 78,
        y: y - Math.random() * 14,
        vx: Math.cos(ang) * spd * 1.15,
        vy: Math.sin(ang) * spd - (65 + Math.random() * 95),
        size: 6 + Math.random() * 11,
        color: flourColors[i % flourColors.length],
        life: 0,
        maxLife: 0.85 + Math.random() * 0.65,
        shape: 'flour',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3.5,
      });
    }
  };

  const clearPlayerFlour = (p: PlayerRuntime) => {
    p.flourCoveredTimer = 0;
    p.flourShakeBurstDone = false;
    p.flourFleckTimer = 0;
  };

  const spawnFlourShakeRing = (
    targetList: ParticleVfx[],
    cx: number,
    cy: number,
  ) => {
    const flourColors = ['#ffffff', '#fffdf6', '#faf2e1', '#f5ebd4'];
    const ringCount = 12;
    for (let i = 0; i < ringCount; i++) {
      const ang = (Math.PI * 2 * i) / ringCount + (Math.random() - 0.5) * 0.18;
      const spd = 115 + Math.random() * 58;
      targetList.push({
        x: cx + Math.cos(ang) * 20,
        y: cy + Math.sin(ang) * 18,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.85 - 24,
        size: 7 + Math.random() * 6,
        color: flourColors[i % flourColors.length],
        life: 0,
        maxLife: 0.48 + Math.random() * 0.24,
        shape: 'flour',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3.2,
      });
    }
  };

  const spawnFlourWashOffSplash = (
    w: WorldRuntime,
    cx: number,
    surfaceY: number,
  ) => {
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
      const spd = 70 + Math.random() * 85;
      w.particles.push({
        x: cx + (Math.random() - 0.5) * 24,
        y: surfaceY - 4,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 6 + Math.random() * 4.5,
        color: i % 2 === 0 ? '#ffffff' : '#f2f9fc',
        life: 0,
        maxLife: 0.42 + Math.random() * 0.2,
        shape: 'flour',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3,
      });
    }
  };

  const spawnStarBurst = (w: WorldRuntime, x: number, y: number) => {
      for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
      const spd = 85 + Math.random() * 145;
      w.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 5 + Math.random() * 5,
        color: i % 2 === 0 ? THEME.starGold : '#fff4c2',
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25,
        shape: i % 3 === 0 ? 'note' : 'spark',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
      });
    }
  };

  const spawnSuperBounceVfx = (w: WorldRuntime, x: number, y: number) => {
    // Brief upward pencil-swoosh arcs flanking Potato / Carrot
    for (const side of [-1, 1]) {
      w.particles.push({
        x: x + side * 26,
        y: y - 4,
        vx: side * 24,
        vy: -310,
        size: 28,
        color: THEME.ink,
        life: 0,
        maxLife: 0.36,
        shape: 'swoosh',
        rotation: side * 0.14,
        vRot: 0,
      });
      w.particles.push({
        x: x + side * 42,
        y: y + 10,
        vx: side * 38,
        vy: -250,
        size: 20,
        color: THEME.starGold,
        life: 0,
        maxLife: 0.32,
        shape: 'swoosh',
        rotation: side * 0.24,
        vRot: 0,
      });
    }
    // Playful golden sparkles drifting up from the springy stomp
    for (let i = 0; i < 10; i++) {
      const spread = (i - 4.5) * 18;
      w.particles.push({
        x: x + spread * 0.45,
        y: y - Math.random() * 14,
        vx: spread * 1.45 + (Math.random() - 0.5) * 28,
        vy: -130 - Math.random() * 170,
        size: 5 + Math.random() * 4.5,
        color: i % 2 === 0 ? THEME.starGold : '#fff4c2',
        life: 0,
        maxLife: 0.48 + Math.random() * 0.2,
        shape: 'spark',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 5,
      });
    }
  };

  const spawnFrostingPop = (w: WorldRuntime, x: number, y: number) => {
    const colors = ['#ffd4e5', '#fff8e8', '#f7b2c9', '#ffe3a3', '#d9a16c'];
    for (let i = 0; i < 20; i++) {
      const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
      const spd = 110 + Math.random() * 240;
      w.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        size: 8 + Math.random() * 8,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.8 + Math.random() * 0.45,
        shape: i % 3 === 0 ? 'frosting' : 'confetti',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
      });
    }
  };

  const spawnHeartPop = (w: WorldRuntime, x: number, y: number) => {
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      const spd = 70 + Math.random() * 110;
      w.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 7 + Math.random() * 5,
        color: THEME.heartCoral,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.25,
        shape: i < 2 ? 'heart' : 'dot',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 5,
      });
    }
  };

  const spawnGoalConfetti = (w: WorldRuntime, x: number, y: number) => {
    const colors = [
      THEME.starGold,
      THEME.heartCoral,
      THEME.enemyAntenna,
      THEME.enemyWig,
      THEME.enemyFlipper,
      THEME.grassSage,
      '#f7b2c9',
    ];
    for (let i = 0; i < 28; i++) {
      const ang = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
      const spd = 120 + Math.random() * 260;
      w.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 80,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 1.2 + Math.random() * 0.7,
        shape: 'confetti',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
      });
    }
  };

  const addFloatingText = (
    w: WorldRuntime,
    x: number,
    y: number,
    text: string,
    color = THEME.ink,
  ) => {
    w.texts.push({x, y, vy: -58, text, color, life: 0, maxLife: 1.0});
  };

  const getMaxHearts = () =>
    Math.max(1, Math.round(getConfig('startingLives') as number));

  const healHero = (w: WorldRuntime, amount = 1) => {
    const cap = getMaxHearts();
    w.hearts = Math.min(cap, w.hearts + amount);
    syncHudFromWorld(w);
  };

  const grantStarReward = (w: WorldRuntime, sx?: number, sy?: number) => {
    const cx = sx ?? w.player.x + w.player.w * 0.5;
    const cy = sy ?? w.player.y + w.player.h * 0.5;
    registerStarCollected(rewardsRef.current, {
      heroCx: cx,
      heroCy: cy,
      hearts: w.hearts,
      maxHearts: getMaxHearts(),
      onHeal: (amt) => healHero(w, amt),
      onShieldActivated: () => setHudGoldenShield(true),
      onPowerupChime: () => {
        if (!sfxMutedRef.current) {
          gameAudio.playPowerupChime();
          playStarSparkle(2);
        }
      },
    });
    setHudStarPowerCount(rewardsRef.current.starPowerCounter);
    setHudGoldenShield(rewardsRef.current.goldenShieldActive);
  };

  const handleGoldenPencilCollected = (
    w: WorldRuntime,
    levelId: string,
    gx: number,
    gy: number,
  ) => {
    saveGoldenPencilFound(levelId);
    setProgress(loadProgress());
    w.score += GOLDEN_PENCIL_SCORE;
    if (!sfxMutedRef.current) {
      gameAudio.playStarTing(2);
      playStarSparkle(2);
    }
    spawnStarBurst(w, gx, gy);
    for (let i = 0; i < GOLDEN_PENCIL_BONUS_STARS; i++) {
      grantStarReward(w, gx, gy);
    }
    spawnComicPopup(
      rewardsRef.current,
      gx,
      gy - 52,
      'GOLDEN PENCIL FOUND!',
      '#b87a00',
      {
        subText: `+${GOLDEN_PENCIL_BONUS_STARS} ★  +${GOLDEN_PENCIL_SCORE}`,
        life: 2.05,
        scale: 1.04,
        vy: -38,
      },
    );
    syncHudFromWorld(w);
  };

  const spawnPotatoLandingDustMain = (
    w: WorldRuntime,
    lx: number,
    ly: number,
  ) => {
    const count = HERO_TRAITS[w.hero].extraLandingDust;
    if (count <= 0) return;
    for (let i = 0; i < count; i++) {
      w.particles.push({
        x: lx + (Math.random() - 0.5) * 44,
        y: ly - 2,
        vx: (Math.random() - 0.5) * 145,
        vy: -28 - Math.random() * 58,
        size: 5 + Math.random() * 4.5,
        color: i % 2 === 0 ? '#d8cfbf' : '#7a7165',
        life: 0,
        maxLife: 0.42 + Math.random() * 0.18,
        shape: 'dot',
        rotation: 0,
        vRot: 0,
      });
    }
  };

  const stepSceneRewards = (
    w: WorldRuntime,
    dt: number,
    getFloorY?: (x: number, fallbackFloorY: number) => number,
  ) => {
      updateRewards(rewardsRef.current, dt, w.player, {
      hearts: w.hearts,
      maxHearts: getMaxHearts(),
      getFloorY,
      onCollectDropStar: (x, y, dropId) => {
        w.score += 50;
        if (!sfxMutedRef.current) {
          gameAudio.playStarTing(1);
          playStarSparkle(1);
        }
        spawnStarBurst(w, x, y);
        grantStarReward(w, x, y);
        awardOrdinaryStar(`drop:${dropId}`);
        syncHudFromWorld(w);
      },
      onCollectDropHeart: (x, y) => {
        const cap = getMaxHearts();
        if (w.hearts < cap) {
          w.hearts += 1;
          spawnComicPopup(
            rewardsRef.current,
            x,
            y - 34,
            '+1 HEART!',
            '#d93832',
            {life: 1.25, scale: 1.08},
          );
        } else {
          w.score += 100;
          spawnComicPopup(rewardsRef.current, x, y - 34, '+100', '#d93832', {
            life: 1.0,
          });
        }
        if (!sfxMutedRef.current) {
          gameAudio.playPowerupChime();
          playStarSparkle(2);
        }
        syncHudFromWorld(w);
      },
    });
  };

  const drawHeroRewardOverlay = (
    ctx: CanvasRenderingContext2D,
    w: WorldRuntime,
    camX: number,
    camY: number,
    viewportW: number,
    viewportH: number,
    includeShield = true,
    includeDrops = true,
  ) => {
    const rs = rewardsRef.current;
    if (includeShield && rs.goldenShieldActive) {
      drawGoldenSketchShield(
        ctx,
        w.player.x - camX + w.player.w * 0.5,
        w.player.y - camY + w.player.h * 0.5,
        w.player.w * 0.78 + 8,
        w.player.h * 0.62 + 8,
        w.time,
      );
    }
    drawShieldSparkles(ctx, rs, camX, camY);
    if (includeDrops) {
      drawLootDrops(ctx, rs.drops, w.time, camX, camY);
    }
    drawComicPopups(ctx, rs.popups, camX, camY, viewportW, viewportH);
  };

  const triggerHurt = (
    w: WorldRuntime,
    fromX: number,
    damage = 1,
    opts?: {
      invulnDuration?: number;
      skipKnockback?: boolean;
      bypassInvuln?: boolean;
    },
  ) => {
    // Never lose hearts in Practice! (Allow damage in World 2 Building Boss even if entered directly from Practice.)
    if (
      w.levelDef.mode === 'practice' &&
      w.world2.stage !== WORLD2_LEVEL4_STAGE_ID
    ) {
      return;
    }
    // Check Golden Sketch Shield BEFORE subtracting hearts (also absorbs Building Boss's 2-heart throw
    // while keeping the throw's physical launch arc, head-ignore timer, and landing dizzy halo intact!)
    if (opts?.bypassInvuln || w.player.invulnTimer <= 0) {
      const consumedShield = tryConsumeGoldenShield(
        rewardsRef.current,
        w.player.x + w.player.w * 0.5,
        w.player.y + w.player.h * 0.5,
        () => {
          if (!sfxMutedRef.current) {
            gameAudio.playConfirmSelect();
            playStarSparkle(2);
          }
        },
      );
      if (consumedShield) {
        setHudGoldenShield(false);
        w.player.invulnTimer = Math.max(
          w.player.invulnTimer,
          opts?.invulnDuration ?? SHIELD_BLOCK_INVULN_SEC,
        );
        w.shakeTimer = 0.14;
        w.shakeAmp = 4.5;
        return;
      }
    }
    if (opts?.bypassInvuln) {
      w.player.invulnTimer = 0;
      w.player.hurtTimer = 0;
    } else if (w.player.invulnTimer > 0) {
      return;
    }

    const dmg = Math.max(1, Math.round(damage));
    const prevHearts = w.hearts;
    w.hearts = Math.max(0, w.hearts - dmg);
    if (w.hearts < prevHearts) {
      markHeartLostThisRun();
      setRunBreakdown(getRunBreakdown());
    }
    spawnHeartPop(w, w.player.x + w.player.w / 2, w.player.y + 10);
    // Trigger warm low bonk exactly once right when hearts are lost
    gameAudio.playSideBumpBonk();
    w.shakeTimer = dmg > 1 ? 0.34 : 0.22;
    w.shakeAmp = dmg > 1 ? 9.5 : 7;

    if (w.hearts <= 0) {
      stopAllNaturalSfx();
      clearHeroStompVoice(true);
      clearPlayerFlour(w.player);
      defeatVoicePlayedForAttemptRef.current = false;
      clearBossAudioTimersAndVoices(true);
      if (w.boss && w.world2.stage === null) {
        customAudioManager.stopLevel4MusicImmediate();
        customAudioManager.stopBuiltInImmediate();
        setBossMusicStarted(false);
        setBossDefeatedSilenced(true);
      }
      if (boss2Ref.current) {
        boss2Ref.current.angryWarnTimer = 0;
        boss2Ref.current.angryRedEyes = false;
        boss2Ref.current.angrySteamTimer = 0;
        boss2Ref.current.throwInFlight = false;
        boss2Ref.current.throwDamageApplied = false;
        boss2Ref.current.dizzyTimer = 0;
        boss2Ref.current.dizzyTime = 0;
        resetBuildingBossThrowArm(boss2Ref.current);
      }
      syncHudFromWorld(w);
      setGameState((prev) => ({
        ...prev,
        status: 'GAME_OVER',
        lives: 0,
        score: w.score,
      }));
      return;
    }

    // Cancel any pending (not-yet-started) stomp remark timer so a delayed cheer
    // never fires over the damage bonk path.
    clearHeroStompVoice(false);

    if (!opts?.skipKnockback) {
      const pushDir = w.player.x + w.player.w / 2 >= fromX ? 1 : -1;
      w.player.vx = pushDir * (getConfig('knockbackX') as number);
      w.player.vy = getConfig('knockbackY') as number;
    }
    w.player.isGrounded = false;
    w.player.invulnTimer =
      opts?.invulnDuration ?? (getConfig('invulnerabilityDuration') as number);
    w.player.hurtTimer = opts?.skipKnockback ? 0.36 : 0.4;
    w.player.squashX = 1.24;
    w.player.squashY = 0.78;
    w.player.animState = {currentAction: 'hurt', currentFrame: 0, timer: 0};
    syncHudFromWorld(w);
  };

  const beginFlagCutscene = (w: WorldRuntime, flagX: number, flagGroundY: number) => {
    runTimeFrozenRef.current = true;
    clearHeroStompVoice(true);
    clearPlayerFlour(w.player);
    const minX = (w.levelDef.arenaLeftX ?? 40) + 120;
    const maxX = (w.levelDef.arenaRightX ?? w.levelDef.worldWidth - 40) - 90;
    const safeFlagX = clamp(flagX, minX, maxX);
    const safeGroundY = w.levelDef.isRollingHills
      ? getLevel2HillY(safeFlagX)
      : flagGroundY;

    w.pendingVictoryFlag = false;
    w.goalCutscene.active = true;
    w.goalCutscene.phase = 'approach';
    w.goalCutscene.timer = 0;
    w.goalCutscene.phaseTimer = 0;
    w.goalCutscene.unfurlProgress = 0;
    w.goalCutscene.flagX = safeFlagX;
    w.goalCutscene.flagGroundY = safeGroundY;
    w.goalCutscene.poofSpawned = false;
    w.goalCutscene.fanfarePlayed = false;
    w.goalCutscene.doorOpened = false;
    w.player.vx = 0;
    w.player.vy = 0;
  };

  const completeCurrentLevel = (w: WorldRuntime) => {
    clearPlayerFlour(w.player);
    // Unlock next regular level when beating Regular Levels 1..3
    const regIdx = w.levelDef.regularIndex;
    if (regIdx && regIdx >= 1 && regIdx < TOTAL_REGULAR_LEVELS) {
      const nextUnlock = Math.max(unlockedRegularLevelRef.current, regIdx + 1);
      if (nextUnlock !== unlockedRegularLevelRef.current) {
        setUnlockedRegularLevel(nextUnlock);
        saveUnlockedRegularLevel(nextUnlock);
      }
    }

    // Clean Sweep bonus (+500) on World 1 Levels 1–3 when all enemies are defeated!
    if (
      !w.levelDef.isBossLevel &&
      w.enemies.length > 0 &&
      w.enemiesStomped >= w.enemies.length
    ) {
      const swept = awardCleanSweepBonus(
        rewardsRef.current,
        w.goalCutscene.flagX,
        w.goalCutscene.flagGroundY - 220,
        (pts) => {
          w.score += pts;
        },
      );
      if (swept) setHudCleanSweep(true);
    }

    // Persist 3-star rating & best completion time for Practice & World 1 Levels 1–4
    const lvlId = getWorld1RewardLevelId(w.levelDef.mode, w.levelDef.regularIndex);
    const tier = computeProgressStarTier({
      cleared: true,
      isBoss: Boolean(w.levelDef.isBossLevel),
      heartsRemaining: w.hearts,
      collected: w.collectedStars.filter(Boolean).length,
      total: w.stars.length,
    });
    recordLevelClear(lvlId, tier);

    const stageKey =
      w.levelDef.mode === 'practice'
        ? 'practice'
        : `level${w.levelDef.regularIndex ?? 1}`;
    setRunBreakdown(awardLevelComplete(stageKey));

    const isFinalBoss = Boolean(w.levelDef.isBossLevel);
    setGameState((prev) => ({
      ...prev,
      status: isFinalBoss ? 'VICTORY' : 'LEVEL_COMPLETE',
      score: w.score,
      lives: w.hearts,
    }));
  };

  // Shared hero platforming step inside any compact secret room (identical Potato & Carrot physics!)
  const stepSecretRoomHero = (
    w: WorldRuntime,
    heroRenderer: SpriteRenderer,
    moveAxis: number,
    jumpJustPressed: boolean,
    jumpJustReleased: boolean,
    coyoteWindow: number,
    bufferWindow: number,
    dt: number,
    bounds: {left: number; right: number; ceilingY: number; floorY: number},
    platforms: Array<{x: number; y: number; w: number; id?: string; deltaY?: number; onLand?: () => void}>,
    surface: 'wood' | 'concrete' | 'ground' = 'ground',
    jumpHeld = false,
  ) => {
    const p = w.player;
    const traits = HERO_TRAITS[w.hero];
    const maxSpeed = (getConfig('playerMaxSpeedX') as number) * traits.maxSpeedMult;
    const groundAccel = (getConfig('groundAccel') as number) * traits.turnAccelMult;
    const groundDecel = (getConfig('groundDecel') as number) * traits.turnAccelMult;
    const skidDecel = (getConfig('skidDecel') as number) * traits.turnAccelMult;
    const airAccel = getConfig('airAccel') as number;
    const airDecel = getConfig('airDecel') as number;

    if (p.isGrounded) p.coyoteTimer = 0;
    else p.coyoteTimer += dt;
    if (jumpJustPressed) p.jumpBufferTimer = bufferWindow;
    else if (p.jumpBufferTimer > 0) p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

    if (Math.abs(moveAxis) > 0.01) {
      const targetVx = moveAxis * maxSpeed;
      const reversing =
        p.isGrounded && Math.sign(moveAxis) !== Math.sign(p.vx) && Math.abs(p.vx) > 65;
      const accel = reversing ? skidDecel : p.isGrounded ? groundAccel : airAccel;
      if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
      else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
      p.facing = moveAxis > 0 ? 'right' : 'left';
    } else {
      const decel = p.isGrounded ? groundDecel : airDecel;
      if (Math.abs(p.vx) <= decel * dt) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * decel * dt;
    }

    if (p.jumpBufferTimer > 0 && p.coyoteTimer <= coyoteWindow) {
      p.vy = getConfig('playerJumpForce') as number;
      p.isGrounded = false;
      p.coyoteTimer = coyoteWindow + 1;
      p.jumpBufferTimer = 0;
      p.squashX = 0.8;
      p.squashY = 1.24;
      gameAudio.playJumpFwip();
      playJumpWhoosh();
    }
    if (jumpJustReleased && p.vy < -140) {
      p.vy *= getConfig('jumpCutMultiplier') as number;
    }

    const apexThreshold = getConfig('apexThreshold') as number;
    let grav = getConfig('gravityFalling') as number;
    if (p.vy < 0) {
      grav =
        Math.abs(p.vy) < apexThreshold
          ? (getConfig('gravityApex') as number)
          : (getConfig('gravityRising') as number);
    } else if (Math.abs(p.vy) < apexThreshold) {
      grav = getConfig('gravityApex') as number;
    } else if (jumpHeld) {
      grav = (getConfig('gravityFalling') as number) * traits.fallHoldGravityMult;
    }
    p.vy = Math.min(getConfig('maxFallSpeed') as number, p.vy + grav * dt);

    const prevBottom = p.y + p.h;
    const wasGrounded = p.isGrounded;
    const prevVy = p.vy;
    p.x = clamp(p.x + p.vx * dt, bounds.left, bounds.right - p.w);
    p.y += p.vy * dt;
    if (p.y < bounds.ceilingY + 18) {
      p.y = bounds.ceilingY + 18;
      p.vy = Math.max(0, p.vy);
    }

    p.isGrounded = false;
    if (p.vy >= 0) {
      for (const plat of platforms) {
        const withinX = p.x + p.w - 8 > plat.x && p.x + 8 < plat.x + plat.w;
        const dy = plat.deltaY ?? 0;
        const tol = 22 + Math.max(0, -dy);
        const crossingTop =
          prevBottom <= plat.y + tol && p.y + p.h >= plat.y - Math.abs(dy) - 4;
        if (withinX && crossingTop) {
          p.y = plat.y - p.h;
          if (!wasGrounded) {
            p.squashX = 1.2;
            p.squashY = 0.82;
            if (prevVy > 160) spawnPotatoLandingDustMain(w, p.x + p.w * 0.5, plat.y);
            if (plat.onLand) {
              plat.onLand();
            } else if (prevVy > 160) {
              if (surface === 'concrete') {
                triggerCityConcreteLand(prevVy);
              } else {
                playLandingThud(surface);
              }
            }
          }
          p.vy = 0;
          p.isGrounded = true;
          if (!wasGrounded) onPlayerLand(rewardsRef.current);
          break;
        }
      }
    }

    if (!p.isGrounded && p.y + p.h >= bounds.floorY) {
      if (!wasGrounded && prevVy > 160) {
        p.squashX = 1.2;
        p.squashY = 0.82;
        spawnPotatoLandingDustMain(w, p.x + p.w * 0.5, bounds.floorY);
        if (surface === 'concrete') {
          triggerCityConcreteLand(prevVy);
        } else {
          playLandingThud(surface);
        }
      }
      p.y = bounds.floorY - p.h;
      p.vy = 0;
      p.isGrounded = true;
      if (!wasGrounded) onPlayerLand(rewardsRef.current);
    }

    p.squashX = approach(p.squashX, 1, 14, dt);
    p.squashY = approach(p.squashY, 1, 14, dt);

    const nextAct = !p.isGrounded ? 'jump' : Math.abs(p.vx) > 22 ? 'run' : 'idle';
    if (p.animState.currentAction !== nextAct) {
      p.animState = {currentAction: nextAct, currentFrame: 0, timer: 0};
    }
    p.animState = heroRenderer.getNextState(p.animState, dt);
  };

  // Single authoritative launcher for all World 2 stages:
  //   - 'world2_level1' = City Entrance (+ Secret Sewer & Rooftop Scramble)
  //   - 'world2_level2' = Onion Jim's Street Race
  //   - 'world2_level3' = Construction Site Climb (+ Boulder Hill & Waking Tower)
  const enterWorld2Stage = useCallback(
    (stage: World2StageId, options?: {skipTransit?: boolean}) => {
      stopJungleAmbience();
      isWorld3JungleActiveRef.current = false;
      setIsWorld3JungleActive(false);
      jungleLevel1Ref.current = null;
      bossVineRef.current = createInitialVineTransitionState();
      bossVineExploringRef.current = false;
      setBossVineExploring(false);
      setBossVineClimbing(false);
      jungleArrivalFadeRef.current = 0;
      gameAudio.resume();
      customAudioManager.unlock({skipAutoMusic: true});
      stopAllNaturalSfx();
      clearHeroStompVoice(true);
      customAudioManager.stopVoice();
      stompCountInLevelRef.current = 0;
      lastStompRemarkTimeRef.current = 0;
      defeatVoicePlayedForAttemptRef.current = false;
      clearBossAudioTimersAndVoices(true);
      setBossMusicStarted(false);
      setBossDefeatedSilenced(false);

      if (bgmHandoffTimerRef.current !== null) {
        window.clearTimeout(bgmHandoffTimerRef.current);
        bgmHandoffTimerRef.current = null;
      }
      setBgmHandoffDelay(false);
      if (sewerToastTimerRef.current !== null) {
        window.clearTimeout(sewerToastTimerRef.current);
        sewerToastTimerRef.current = null;
      }

      const w = worldRef.current;
      const hero = selectedHeroRef.current;
      const box = getHeroDrawBox(hero);
      w.hero = hero;
      w.player.drawW = box.drawW;
      w.player.drawH = box.drawH;

      const maxH = Math.max(
        1,
        Math.round(getConfig('startingLives') as number),
      );
      w.hearts = maxH;
      resetRewardsUI();
      resetRunTimer();
      beginWalletRun(`w2_${stage}`);
      setRunBreakdown(getRunBreakdown());
      // Clear ALL residual World 1 / Dressing Room / Mirror / Cutscene state so nothing
      // can ever redirect, freeze, or skip 'world2_level1' or 'world2_level2'!
      w.goalCutscene.active = false;
      w.pendingVictoryFlag = false;
      w.victoryFlagPlanted = false;
      w.showMissedEnemyArrow = false;
      w.treehouse = createInitialTreehouse();
      w.secretRoom = createInitialSecretRoom();
      w.hitStopTimer = 0;
      w.shakeTimer = 0;
      w.shakeAmp = 0;

      w.player.vx = 0;
      w.player.vy = 0;
      w.player.invulnTimer = 0;
      w.player.hurtTimer = 0;
      w.player.superBounceGraceTimer = 0;
      w.player.squashX = 1;
      w.player.squashY = 1;
      clearPlayerFlour(w.player);
      w.player.facing = 'right';
      w.player.isGrounded = true;
      w.player.coyoteTimer = 0;
      w.player.jumpBufferTimer = 0;
      w.player.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
      wasJumpDownRef.current = false;
      lastTouchJumpTapRef.current = 0;
      touchRef.current.held = {};
      touchRef.current.taps = {};

      if (stage === 'world2_level1') {
        w.world2 = createInitialWorld2State('world2_level1');
        w.world2.inSewerSecret = false;
        w.world2.inRooftopScramble = false;
        w.world2.doorState = 'locked';
        w.world2.doorOpenProgress = 0;
        w.world2.doorCreakPlayed = false;
        w.player.x = W2_ENTRANCE.spawnX;
        w.player.y = W2_ENTRANCE.sidewalkY - w.player.h;
        w.cameraX = 0;
        streetRaceRef.current = null;
        climbRef.current = null;
        boss2Ref.current = null;
        hudB2PhaseRef.current = 'intro';
        setHudB2Phase('intro');
        setHudB2BarVisible(false);
        setHudB2Enraged(false);
        setHudB2Hp(BB_ARENA.maxHp);
        sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
        rooftopRef.current = createInitialRooftopState();
        setHudWorld2Brawlers(0);
        setHudSewerRats(0);
        setHudRooftopStars([false, false, false]);
        setHudRooftopBrawlers(0);
        setHudRooftopTransitioning(false);
        setRooftopMusicFading(false);
      } else if (stage === WORLD2_LEVEL2_STAGE_ID) {
        w.world2 = createInitialWorld2State(WORLD2_LEVEL2_STAGE_ID);
        w.world2.inSewerSecret = false;
        w.world2.inRooftopScramble = false;
        w.world2.fadeAlpha = 0;
        w.world2.fadeMode = 'none';
        streetRaceRef.current = createInitialStreetRaceState(
          hero,
          Boolean(options?.skipTransit),
        );
        climbRef.current = null;
        boss2Ref.current = null;
        hudB2PhaseRef.current = 'intro';
        setHudB2Phase('intro');
        setHudB2BarVisible(false);
        setHudB2Enraged(false);
        setHudB2Hp(BB_ARENA.maxHp);
        sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
        rooftopRef.current = createInitialRooftopState();
        setHudRooftopTransitioning(false);
        setRooftopMusicFading(false);
        setHudRacePlace(1);
        setHudRacePlayerPct(0);
        setHudRaceRivalPct(0);
        setHudRaceStars(0);
      } else if (stage === WORLD2_LEVEL4_STAGE_ID) {
        w.world2 = createInitialWorld2State(WORLD2_LEVEL4_STAGE_ID);
        w.world2.inSewerSecret = false;
        w.world2.inRooftopScramble = false;
        w.world2.fadeAlpha = 0.45;
        w.world2.fadeMode = 'in';
        w.player.x = BB_ARENA.playerSpawnX;
        w.player.y = BB_ARENA.floorY - w.player.h;
        w.cameraX = 0;
        streetRaceRef.current = null;
        climbRef.current = null;
        if (boss2Ref.current) {
          resetBuildingBoss(boss2Ref.current);
        } else {
          boss2Ref.current = createInitialBuildingBossState();
        }
        sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
        rooftopRef.current = createInitialRooftopState();
        setHudRooftopTransitioning(false);
        setRooftopMusicFading(false);
        hudB2PhaseRef.current = 'intro';
        setHudB2Hp(BB_ARENA.maxHp);
        setHudB2Phase('intro');
        setHudB2BarVisible(false);
        setHudB2Enraged(false);
      } else {
        w.world2 = createInitialWorld2State(WORLD2_LEVEL3_STAGE_ID);
        w.world2.inSewerSecret = false;
        w.world2.inRooftopScramble = false;
        w.world2.fadeAlpha = 0.45;
        w.world2.fadeMode = 'in';
        w.player.x = CLIMB_COURSE.spawnX;
        w.player.y = CLIMB_COURSE.spawnY;
        w.cameraX = 0;
        streetRaceRef.current = null;
        climbRef.current = createInitialConstructionClimbState();
        boss2Ref.current = null;
        hudB2PhaseRef.current = 'intro';
        setHudB2Phase('intro');
        setHudB2BarVisible(false);
        setHudB2Enraged(false);
        setHudB2Hp(BB_ARENA.maxHp);
        sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
        rooftopRef.current = createInitialRooftopState();
        setHudRooftopTransitioning(false);
        setRooftopMusicFading(false);
        setHudClimbStars([false, false, false]);
        setHudClimbBrawlers(0);
      }

      if (stage === WORLD2_LEVEL2_STAGE_ID || stage === WORLD2_LEVEL3_STAGE_ID) {
        customAudioManager.setLevelMusicPlaybackState({activeSlot: null, shouldPlay: false, fadeOutOnLeave: false});
        customAudioManager.stopAllLevelMusicImmediate();
        customAudioManager.stopBuiltInImmediate();
      }

      // Route music immediately inside tap gesture (preferring additive bgm_world2_level3 / bgm_world2_level4 with clean fallback!)
      const activeMode = customAudioManager.getMusicMode();
      const targetSlot: LevelMusicSlot =
        stage === WORLD2_LEVEL2_STAGE_ID
          ? 'world2Level2Music'
          : stage === WORLD2_LEVEL3_STAGE_ID
            ? 'bgm_world2_level3'
            : stage === WORLD2_LEVEL4_STAGE_ID
              ? activeMode !== 'builtin' &&
                customAudioManager.hasPlayableCustomSlot('bgm_world2_level4')
                ? 'bgm_world2_level4'
                : 'level4Music'
              : 'world2Level1Music';
      if (customAudioManager.hasSlot('titleSong')) {
        customAudioManager.fadeOutTitleSong(500);
      } else {
        customAudioManager.setOnTitleScreen(false);
      }
      if (
        activeMode !== 'builtin' &&
        customAudioManager.hasPlayableCustomSlot(targetSlot)
      ) {
        customAudioManager.fadeOutBuiltIn(320);
        customAudioManager.enterLevelTrack(targetSlot, {restart: true});
      } else {
        customAudioManager.fadeOutAllLevelMusic(400);
      }

      // Sync ALL refs synchronously before the next animation tick!
      const wasNotPlaying = gameStateRef.current.status !== 'PLAYING';
      isGameMenuOpenRef.current = false;
      isHowToPlayOpenRef.current = false;
      isAudioSetupOpenRef.current = false;
      inStarTownRef.current = false;
      starTownModeRef.current = 'village';
      starTownInteractQueuedRef.current = false;
      world2StageRef.current = stage;
      inSewerSecretRef.current = false;
      inRooftopScrambleRef.current = false;
      hudRaceWinnerRef.current = 'none';
      hudClimbPhaseRef.current = 'playing';
      gameStateRef.current = {
        ...gameStateRef.current,
        status: 'PLAYING',
        lives: maxH,
        score: w.score,
      };

      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setIsAudioSetupOpen(false);
      setInStarTown(false);
      setStarTownMode('village');
      setStarTownNearInteract(null);
      setHudHearts(maxH);
      setHudInDressingRoom(false);
      setHudMirrorRippling(false);
      setHudWorld2Arrival(false);
      setWorld2Stage(stage);
      setInSewerSecret(false);
      setInRooftopScramble(false);
      setHudClimbPhase('playing');
      setHudRaceWinner('none');
      setHudSecretToast(null);
      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        lives: maxH,
        score: w.score,
      }));
      if (sdk && wasNotPlaying) {
        sdk.startGame();
      }
    },
    [
      sdk,
      clearHeroStompVoice,
      clearBossAudioTimersAndVoices,
      setBossMusicStarted,
      resetRewardsUI,
      resetRunTimer,
    ],
  );

  // Peaceful Star Town Village launcher (unlocked automatically once World 1 Level 1 is beaten!)
  const enterStarTown = useCallback(() => {
    gameAudio.resume();
    customAudioManager.unlock({skipAutoMusic: true});
    stopAllNaturalSfx();
    clearHeroStompVoice(true);
    customAudioManager.stopVoice();
    clearBossAudioTimersAndVoices(true);
    setBossMusicStarted(false);
    setBossDefeatedSilenced(false);

    if (bgmHandoffTimerRef.current !== null) {
      window.clearTimeout(bgmHandoffTimerRef.current);
      bgmHandoffTimerRef.current = null;
    }
    setBgmHandoffDelay(false);
    if (sewerToastTimerRef.current !== null) {
      window.clearTimeout(sewerToastTimerRef.current);
      sewerToastTimerRef.current = null;
    }

    const w = worldRef.current;
    const hero = selectedHeroRef.current;
    const box = getHeroDrawBox(hero);
    w.hero = hero;
    w.player.drawW = box.drawW;
    w.player.drawH = box.drawH;
    w.player.x = STAR_TOWN_LAYOUT.villageSpawnX;
    w.player.y = STAR_TOWN_LAYOUT.floorY - w.player.h;
    w.player.vx = 0;
    w.player.vy = 0;
    w.player.facing = 'right';
    w.player.isGrounded = true;
    w.player.coyoteTimer = 0;
    w.player.jumpBufferTimer = 0;
    w.player.invulnTimer = 0;
    w.player.hurtTimer = 0;
    w.player.squashX = 1;
    w.player.squashY = 1;
    clearPlayerFlour(w.player);
    w.player.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
    w.goalCutscene.active = false;
    w.pendingVictoryFlag = false;
    w.treehouse = createInitialTreehouse();
    w.secretRoom = createInitialSecretRoom();
    w.world2 = createInitialWorld2State(null);
    wasJumpDownRef.current = false;
    lastTouchJumpTapRef.current = 0;
    starTownInteractQueuedRef.current = false;
    starTownInteractKeyHeldRef.current.clear();
    touchRef.current.held = {};
    touchRef.current.taps = {};

    starTownRef.current = createInitialStarTownState();

    // Route Star Town music synchronously on tap (custom MP3 if uploaded, else cheerful built-in track!)
    if (customAudioManager.hasSlot('titleSong')) {
      customAudioManager.fadeOutTitleSong(420);
    } else {
      customAudioManager.setOnTitleScreen(false);
    }
    const mode = customAudioManager.getMusicMode();
    if (
      mode !== 'builtin' &&
      customAudioManager.hasPlayableCustomSlot('starTownMusic')
    ) {
      customAudioManager.fadeOutBuiltIn(320);
      customAudioManager.enterLevelTrack('starTownMusic', {restart: true});
    } else {
      customAudioManager.fadeOutAllLevelMusic(400);
      if (mode === 'builtin' || mode === 'automatic') {
        customAudioManager.ensureBuiltInPlaying('starTown', {
          restart: true,
          isTest: false,
          fadeInSec: 0.38,
        });
      }
    }

    isGameMenuOpenRef.current = false;
    isHowToPlayOpenRef.current = false;
    isAudioSetupOpenRef.current = false;
    world2StageRef.current = null;
    inSewerSecretRef.current = false;
    inRooftopScrambleRef.current = false;
    inStarTownRef.current = true;
    starTownModeRef.current = 'village';
    gameStateRef.current = {
      ...gameStateRef.current,
      status: 'PLAYING',
    };

    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    setIsAudioSetupOpen(false);
    setWorld2Stage(null);
    setInSewerSecret(false);
    setInRooftopScramble(false);
    setInStarTown(true);
    setStarTownMode('village');
    setStarTownNearInteract(null);
    setHudSecretToast(null);
    setGameState((prev) => ({
      ...prev,
      status: 'PLAYING',
    }));
  }, [clearBossAudioTimersAndVoices, clearHeroStompVoice, setBossMusicStarted]);

  // Enter Part B: Rooftop Scramble inside 'world2_level1' (keeps world2Level1Music playing uninterrupted!)
  const enterRooftopScramble = useCallback(() => {
    const w = worldRef.current;
    rooftopRef.current = createInitialRooftopState();
    rewardsRef.current.drops = [];
    rewardsRef.current.popups = [];
    rewardsRef.current.sparkles = [];
    rewardsRef.current.cleanSweepAwarded = false;
    setHudCleanSweep(false);
    w.world2.stage = 'world2_level1';
    w.world2.inSewerSecret = false;
    w.world2.inRooftopScramble = true;
    w.world2.fadeAlpha = 0.55;
    w.world2.fadeMode = 'in';
    w.world2.brawlers = []; // clear lingering Part A brawler states cleanly
    w.world2.poofs = [];
    w.world2.particles = [];
    w.world2.texts = [];

    w.player.x = ROOFTOP_COURSE.spawnX;
    w.player.y = ROOFTOP_COURSE.spawnY;
    w.player.vx = 0;
    w.player.vy = 0;
    w.player.facing = 'right';
    w.player.isGrounded = false;
    w.player.invulnTimer = 0.9;
    w.player.hurtTimer = 0;
    w.player.coyoteTimer = 0;
    w.player.jumpBufferTimer = 0;
    w.player.squashX = 1;
    w.player.squashY = 1;
    w.player.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
    wasJumpDownRef.current = false;
    lastTouchJumpTapRef.current = 0;

    world2StageRef.current = 'world2_level1';
    inSewerSecretRef.current = false;
    inRooftopScrambleRef.current = true;
    setWorld2Stage('world2_level1');
    setInSewerSecret(false);
    setInRooftopScramble(true);
    setHudRooftopStars([false, false, false]);
    setHudRooftopBrawlers(0);
    setHudRooftopTransitioning(false);
    setRooftopMusicFading(false);
  }, []);

  const restartRooftopScramble = useCallback(() => {
    const w = worldRef.current;
    const maxH = Math.max(1, Math.round(getConfig('startingLives') as number));
    w.hearts = maxH;
    resetRewardsUI();
    beginWalletRun('w2_world2_level1_rooftop_retry');
    setRunBreakdown(getRunBreakdown());
    rooftopRef.current = createInitialRooftopState();
    w.world2.stage = 'world2_level1';
    w.world2.inSewerSecret = false;
    w.world2.inRooftopScramble = true;
    w.world2.fadeAlpha = 0.35;
    w.world2.fadeMode = 'in';
    w.world2.poofs = [];
    w.world2.particles = [];
    w.world2.texts = [];

    w.player.x = ROOFTOP_COURSE.spawnX;
    w.player.y = ROOFTOP_COURSE.spawnY;
    w.player.vx = 0;
    w.player.vy = 0;
    w.player.facing = 'right';
    w.player.isGrounded = false;
    w.player.invulnTimer = 1.0;
    w.player.hurtTimer = 0;
    w.player.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
    wasJumpDownRef.current = false;
    lastTouchJumpTapRef.current = 0;

    isGameMenuOpenRef.current = false;
    isHowToPlayOpenRef.current = false;
    world2StageRef.current = 'world2_level1';
    inSewerSecretRef.current = false;
    inRooftopScrambleRef.current = true;
    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    setHudHearts(maxH);
    setWorld2Stage('world2_level1');
    setInSewerSecret(false);
    setInRooftopScramble(true);
    setHudRooftopStars([false, false, false]);
    setHudRooftopBrawlers(0);
    setHudRooftopTransitioning(false);
    setRooftopMusicFading(false);
    resetRunTimer();
    gameStateRef.current = {
      ...gameStateRef.current,
      status: 'PLAYING',
      lives: maxH,
      score: w.score,
    };
    setGameState((prev) => ({
      ...prev,
      status: 'PLAYING',
      lives: maxH,
      score: w.score,
    }));
  }, [resetRewardsUI, resetRunTimer]);

  const enterSewerLevel = useCallback(() => {
    const w = worldRef.current;
    rewardsRef.current.drops = [];
    rewardsRef.current.popups = [];
    rewardsRef.current.cleanSweepAwarded = false;
    setHudCleanSweep(false);
    const prevSewer = sewerRef.current;
    const savedEntrance = {
      brawlers: cloneBrawlers(w.world2.brawlers),
      doorState: w.world2.doorState,
      doorOpenProgress: w.world2.doorOpenProgress,
      doorCreakPlayed: w.world2.doorCreakPlayed,
      hearts: w.hearts,
    };
    const freshSewer = createInitialSewerState(
      prevSewer.secretFoundBefore || loadWorld2SewerFound(),
    );
    freshSewer.savedEntrance = savedEntrance;
    sewerRef.current = freshSewer;

    w.world2.stage = 'world2_level1';
    w.world2.inSewerSecret = true;
    w.world2.fadeAlpha = 0.25;
    w.world2.fadeMode = 'in';
    w.player.x = SEWER_COURSE.spawnX - w.player.w * 0.5;
    w.player.y = SEWER_COURSE.spawnY;
    w.player.vx = 0;
    w.player.vy = 140;
    w.player.facing = 'right';
    w.player.isGrounded = false;
    w.player.invulnTimer = 0.8;
    w.player.hurtTimer = 0;
    w.player.coyoteTimer = 0;
    w.player.jumpBufferTimer = 0;
    w.player.animState = {currentAction: 'jump', currentFrame: 0, timer: 0};

    world2StageRef.current = 'world2_level1';
    inSewerSecretRef.current = true;
    setWorld2Stage('world2_level1');
    setInSewerSecret(true);
    setHudSewerRats(0);
    setHudSecretToast(null);
    // Keep world2Level1Music playing seamlessly — ZERO restart or cutoff!
  }, []);

  const restartSewerLevel = useCallback(() => {
    const w = worldRef.current;
    const prevSaved = sewerRef.current.savedEntrance;
    const freshSewer = createInitialSewerState(loadWorld2SewerFound());
    freshSewer.savedEntrance = prevSaved;
    sewerRef.current = freshSewer;

    const maxH = Math.max(1, Math.round(getConfig('startingLives') as number));
    w.hearts = maxH;
    resetRewardsUI();
    w.world2.stage = 'world2_level1';
    w.world2.inSewerSecret = true;
    w.player.x = SEWER_COURSE.spawnX - w.player.w * 0.5;
    w.player.y = SEWER_COURSE.spawnY;
    w.player.vx = 0;
    w.player.vy = 140;
    w.player.facing = 'right';
    w.player.isGrounded = false;
    w.player.invulnTimer = 0.8;
    w.player.hurtTimer = 0;
    w.player.animState = {currentAction: 'jump', currentFrame: 0, timer: 0};
    wasJumpDownRef.current = false;
    lastTouchJumpTapRef.current = 0;

    isGameMenuOpenRef.current = false;
    isHowToPlayOpenRef.current = false;
    world2StageRef.current = 'world2_level1';
    inSewerSecretRef.current = true;
    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    setHudHearts(maxH);
    setHudSewerRats(0);
    setWorld2Stage('world2_level1');
    setInSewerSecret(true);
    gameStateRef.current = {
      ...gameStateRef.current,
      status: 'PLAYING',
      lives: maxH,
      score: w.score,
    };
    setGameState((prev) => ({
      ...prev,
      status: 'PLAYING',
      lives: maxH,
      score: w.score,
    }));
  }, [resetRewardsUI]);

  const exitSewerToEntrance = useCallback(
    (completedSecret: boolean) => {
      const w = worldRef.current;
      const sw = sewerRef.current;
      const saved = sw.savedEntrance;
      const maxH = Math.max(1, Math.round(getConfig('startingLives') as number));

      if (saved) {
        // Strictly preserve exact brawler HP/defeated status & tunnel door unlock state!
        w.world2.brawlers = cloneBrawlers(saved.brawlers);
        w.world2.doorState = saved.doorState;
        w.world2.doorOpenProgress = saved.doorOpenProgress;
        w.world2.doorCreakPlayed = saved.doorCreakPlayed;
      }
      const defeatedCount = w.world2.brawlers.filter(
        (b) => b.phase === 'defeated',
      ).length;
      setHudWorld2Brawlers(defeatedCount);

      if (completedSecret) {
        const firstTime = !loadWorld2SewerFound();
        saveWorld2SewerFound(true);
        setHudSewerFound(true);
        w.hearts = maxH; // Full HP refill (3/3 hearts)!
        const bonus = firstTime ? SEWER_COURSE.secretBonusScore : 150;
        w.score += bonus;
        gameAudio.playVictoryFanfare();
        setHudSecretToast(
          firstTime
            ? `Secret Found! +${bonus} & Full Hearts!`
            : `Secret Cleared! +${bonus} & Full Hearts!`,
        );
        if (sewerToastTimerRef.current !== null) {
          window.clearTimeout(sewerToastTimerRef.current);
        }
        sewerToastTimerRef.current = window.setTimeout(() => {
          sewerToastTimerRef.current = null;
          setHudSecretToast(null);
        }, 3600);
        spawnW2Sparkles(
          w.world2,
          SEWER_MANHOLE.exitX,
          SEWER_MANHOLE.sidewalkY - 40,
          [THEME.starGold, '#fff6cc', '#8fd1ea'],
          22,
        );
      } else {
        // Returned safely via pause menu: preserve saved hearts (at least 1 so never dead!)
        w.hearts = Math.max(1, saved?.hearts ?? w.hearts);
      }

      rewardsRef.current.drops = [];
      rewardsRef.current.popups = [];
      rewardsRef.current.cleanSweepAwarded = false;
      setHudCleanSweep(false);
      const freshReturnSewer = createInitialSewerState(
        completedSecret || loadWorld2SewerFound(),
      );
      freshReturnSewer.exitPopTimer = completedSecret ? 0.72 : 0;
      sewerRef.current = freshReturnSewer;

      const returnX = completedSecret
        ? SEWER_MANHOLE.exitX - w.player.w * 0.5
        : SEWER_MANHOLE.entranceX - w.player.w * 0.5;
      w.player.x = clamp(returnX, W2_ENTRANCE.leftBound, W2_ENTRANCE.door.barrierX - w.player.w);
      w.player.y = W2_ENTRANCE.sidewalkY - w.player.h;
      w.player.vx = 0;
      w.player.vy = 0;
      w.player.facing = 'right';
      w.player.isGrounded = true;
      w.player.invulnTimer = 1.4;
      w.player.hurtTimer = 0;
      w.player.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};

      w.world2.stage = 'world2_level1';
      w.world2.inSewerSecret = false;
      w.world2.inRooftopScramble = false;
      w.world2.fadeAlpha = 0.25;
      w.world2.fadeMode = 'in';
      rooftopRef.current = createInitialRooftopState();

      isGameMenuOpenRef.current = false;
      isHowToPlayOpenRef.current = false;
      world2StageRef.current = 'world2_level1';
      inSewerSecretRef.current = false;
      inRooftopScrambleRef.current = false;
      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setWorld2Stage('world2_level1');
      setInSewerSecret(false);
      setInRooftopScramble(false);
      setHudRooftopTransitioning(false);
      setRooftopMusicFading(false);
      setHudHearts(w.hearts);
      gameStateRef.current = {
        ...gameStateRef.current,
        status: 'PLAYING',
        lives: w.hearts,
        score: w.score,
      };
      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        lives: w.hearts,
        score: w.score,
      }));
    },
    [],
  );

  const enterDressingRoomFromVictory = useCallback(() => {
    const w = worldRef.current;
    if (
      !w.levelDef.isBossLevel ||
      w.doorReveal.stage !== 'open' ||
      !w.staffDoorOpen
    ) {
      return;
    }
    if (w.secretRoom.active === 'dressing_room') return;
    w.secretRoom = createInitialSecretRoom();
    w.secretRoom.active = 'dressing_room';
    // Returning players who already earned the Crown Flag (localStorage) see the portal ready right away!
    if (w.hasCrownFlag || secretFlagsRef.current.crown) {
      w.secretRoom.mirrorPortalState = 'ready';
    }
    w.player.x = L4_DRESSING_ROOM.spawnX;
    w.player.y = L4_DRESSING_ROOM.floorY - w.player.h;
    w.player.vx = 0;
    w.player.vy = 0;
    w.player.facing = 'right';
    w.player.isGrounded = true;
    w.player.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
    gameAudio.playSecretWhoosh();
    setHudMirrorRippling(false);
    setHudWorld2Arrival(false);
    setHudInDressingRoom(true);
  }, []);

  const tickSecretRoomParticles = (sr: SecretRoomRuntime, dt: number) => {
    for (let i = sr.particles.length - 1; i >= 0; i--) {
      const pt = sr.particles[i];
      pt.life += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.rotation += pt.vRot * dt;
      if (pt.life >= pt.maxLife) sr.particles.splice(i, 1);
    }
    for (let i = sr.texts.length - 1; i >= 0; i--) {
      const tx = sr.texts[i];
      tx.life += dt;
      tx.y += tx.vy * dt;
      tx.vy *= 0.94;
      if (tx.life >= tx.maxLife) sr.texts.splice(i, 1);
    }
  };

  const spawnSecretSparkles = (
    sr: SecretRoomRuntime,
    x: number,
    y: number,
    colors: string[],
    count = 16,
  ) => {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const spd = 85 + Math.random() * 145;
      sr.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: 6 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.68 + Math.random() * 0.28,
        shape: i % 2 === 0 ? 'spark' : 'confetti',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
      });
    }
  };

  // --- MAIN FIXED-STEP UPDATE ---
  const update = (dt: number) => {
    if (shopExitCooldownRef.current > 0) shopExitCooldownRef.current = Math.max(0, shopExitCooldownRef.current - dt);
    const jungle = jungleLevel1Ref.current;
    if (isTradingPostOpenRef.current && jungle) { pauseJungleAmbience(); return; }
    if (isWorld3JungleActiveRef.current && jungle) {
      const throwAim = pendingThrow.current;
      pendingThrow.current = null;
      if (gameStateRef.current.status !== 'PLAYING' || isGameMenuOpenRef.current || isHowToPlayOpenRef.current) return;
      if (jungleArrivalFadeRef.current > 0) {
        jungleArrivalFadeRef.current = Math.max(0, jungleArrivalFadeRef.current - dt * 1.6);
        return;
      }
      const input = inputRef.current;
      const t = touchRef.current;
      const keyboardUp = Boolean(input.actions.up || jumpKeysHeldRef.current.has('ArrowUp') || jumpKeysHeldRef.current.has('KeyW'));
      const jumpHeld = Boolean(spaceKeyDownRef.current || jumpKeysHeldRef.current.has('Space') || t.held.jump);
      const touchTap = (t.taps.jump ?? 0) > lastTouchJumpTapRef.current;
      lastTouchJumpTapRef.current = t.taps.jump ?? 0;
      const grabTap = (t.taps.vineUp ?? 0) > lastVineGrabTapRef.current;
      lastVineGrabTapRef.current = t.taps.vineUp ?? 0;
      const jumpPressed = (jumpHeld && !wasJumpDownRef.current) || touchTap ||
        (keyboardUp && !throwAim && !wasJungleUpRef.current && !jungle.playerVine.activeVineId &&
          !jungle.playerVine.nearVineId && !jungle.vineAirborne);
      wasJungleUpRef.current = keyboardUp;
      wasJumpDownRef.current = jumpHeld;
      const next = stepJungleLevel1(jungle, {
        left: Boolean(input.actions.left || t.held.left),
        right: Boolean(input.actions.right || t.held.right),
        up: keyboardUp || Boolean(t.held.vineUp),
        down: Boolean(input.actions.down || t.held.vineDown),
        grabPressed: grabTap,
        throwPressed: throwAim !== null, throwUp: throwAim === 'up',
        jumpPressed, jumpHeld,
      }, dt, canvasWidth / canvasHeight * 640);
      jungleLevel1Ref.current = next;
      updateJungleAmbience(next.playerX);
      if (next.bananas.count !== jungle.bananas.count) setBananaCount(next.bananas.count);
      for (let i = jungle.defeats.length; i < next.defeats.length; i++) {
        const defeat = next.defeats[i];
        gameAudio.playSquishyBop();
        if (defeat.cause === 'stomp' && jumpHeld) gameAudio.playSuperBounceBoing();
        if (awardEnemyDefeat(`w3_l1:spider_monkey_${defeat.index}`)) {
          setRunBreakdown(getRunBreakdown());
        }
      }
      if (next.monkeyHit) {
        gameAudio.playSideBumpBonk();
      } else if (next.hearts < jungle.hearts) {
        onJungleRespawn(next.playerX);
      } else {
        const beforeVine = jungle.playerVine.activeVineId;
        const afterVine = next.playerVine.activeVineId;
        if (afterVine && beforeVine !== afterVine) playVineGrab();
        if (beforeVine && !afterVine) playVineRelease();
        if (afterVine && beforeVine === afterVine && Math.abs(next.playerVine.climbDist - jungle.playerVine.climbDist) > 0.1) playVineClimb();
        updateVineSwingWhoosh(Math.abs(next.vines.find(v => v.id === afterVine)?.angularVel ?? 0));
        const platform = next.platforms.find(p => Math.abs(next.playerY + 44 - p.y) < 1 && next.playerX + 34 > p.x + 4 && next.playerX < p.x + p.w - 4);
        const surface = platform?.kind === 'bridge' ? 'wood' : platform?.kind === 'branch' ? 'branch' : platform?.kind === 'mushroom' ? 'mushroom' : 'grass';
        if (next.onGround && !jungle.onGround) playJungleLand(surface);
        else if (next.onGround && Math.abs(next.playerX - jungle.playerX) > 0.1) playJungleFootstep(surface === 'mushroom' ? 'grass' : surface);
        const x = next.playerX + 17;
        if (jungle.playerY + 44 < 488 && next.playerY + 44 >= 488 && ((x >= 760 && x <= 920) || (x >= 2820 && x <= 3040))) playJungleWaterSplash();
      }
      if (next.gameOver || next.completed) {
        stopJungleAmbience();
      }
      const vineHud = next.playerVine.activeVineId ? 'holding' :
        next.playerVine.nearVineId ? 'near' :
        next.vineAirborne || (!next.onGround && jungleVineHudRef.current !== 'hidden') ? 'airborne' : 'hidden';
      if (vineHud !== jungleVineHudRef.current) {
        jungleVineHudRef.current = vineHud;
        setJungleVineHud(vineHud);
      }
      let newStars = 0;
      next.stars.forEach((star, i) => {
        if (star.collected && !jungle.stars[i].collected) {
          awardOrdinaryStar('w3:' + star.id);
          gameAudio.playStarTing(i);
          newStars++;
        }
      });
      if (newStars) setHudStars(next.stars.map(star => star.collected));
      if (next.hearts < jungle.hearts) {
        markHeartLostThisRun();
        setHudHearts(next.hearts);
      }
      if (next.checkpoints.some((cp, i) => cp.activated && !jungle.checkpoints[i].activated)) {
        setHudHasCheckpoint(true);
        gameAudio.playConfirmSelect();
      }
      if (next.completed) {
        recordLevelClear(WORLD3_STAGE_IDS.level1, next.starsEarned, next.elapsedSec);
        setRunBreakdown(awardLevelComplete(WORLD3_STAGE_IDS.level1));
        gameAudio.playVictoryFanfare();
      }
      if (newStars || next.hearts !== jungle.hearts || next.completed || next.gameOver) {
        const status: GameState['status'] = next.gameOver ? 'GAME_OVER' : next.completed ? 'VICTORY' : 'PLAYING';
        const updated: GameState = {...gameStateRef.current, status, lives: next.hearts, score: gameStateRef.current.score + newStars};
        gameStateRef.current = updated;
        setGameState(updated);
      }
      return;
    }
    const w = worldRef.current;
    w.time += dt;
    const heroRenderer =
      w.hero === 'carrot' ? renderers.carrot : renderers.potato;

    // Gentle living sketchbook animation on START screen
    if (gameStateRef.current.status === 'START') {
      w.player.animState = heroRenderer.getNextState(w.player.animState, dt);
      w.goalMoundAnim = renderers.goalMound.getNextState(w.goalMoundAnim, dt);
      for (const c of w.clouds) {
        c.animState = renderers.cloud.getNextState(c.animState, dt);
      }
      for (const s of w.stars) {
        s.animState = renderers.star.getNextState(s.animState, dt);
      }
      for (const e of w.enemies) {
        if (e.spawned) {
          e.animState = renderers.enemies[e.def.kind].getNextState(
            {...e.animState, currentAction: 'wave'},
            dt,
          );
        }
      }
      return;
    }

    const isWorld2Active = w.world2.stage !== null;
    const isBossVictoryExplore =
      !isWorld2Active &&
      gameStateRef.current.status === 'VICTORY' &&
      Boolean(w.levelDef.isBossLevel) &&
      !w.goalCutscene.active;

    if (
      (gameStateRef.current.status !== 'PLAYING' && !isBossVictoryExplore) ||
      isGameMenuOpenRef.current ||
      isHowToPlayOpenRef.current
    ) {
      return;
    }

    if (w.shakeTimer > 0) w.shakeTimer = Math.max(0, w.shakeTimer - dt);
    if (w.hitStopTimer > 0) {
      w.hitStopTimer = Math.max(0, w.hitStopTimer - dt);
      return;
    }

    // Advance active stage completion timer (pauses cleanly while paused, freezes on clear!)
    if (!runTimeFrozenRef.current && !isBossVictoryExplore && !w.goalCutscene.active) {
      let tickRunTimer = true;
      if (isWorld2Active) {
        if (w.world2.stage === WORLD2_LEVEL2_STAGE_ID) {
          tickRunTimer = streetRaceRef.current?.phase === 'racing';
        } else if (w.world2.stage === WORLD2_LEVEL3_STAGE_ID) {
          tickRunTimer = climbRef.current?.phase === 'playing';
        } else if (w.world2.stage === WORLD2_LEVEL4_STAGE_ID) {
          const bp = boss2Ref.current?.phase;
          tickRunTimer =
            bp !== 'defeat_wobble' && bp !== 'defeat_drop' && bp !== 'victory';
        } else if (w.world2.inRooftopScramble) {
          tickRunTimer = rooftopRef.current.phase === 'playing';
        }
      }
      if (tickRunTimer) {
        runTimeSecondsRef.current += dt;
      }
    }

    const p = w.player;

    // Animate props & VFX
    w.goalMoundAnim = renderers.goalMound.getNextState(w.goalMoundAnim, dt);
    if (w.levelDef.hasBakeryDoor) {
      if (w.bakeryDoorAnim.currentAction !== w.bakeryDoorState) {
        w.bakeryDoorAnim = {
          currentAction: w.bakeryDoorState,
          currentFrame: 0,
          timer: 0,
        };
      }
      w.bakeryDoorAnim = renderers.bakeryDoor.getNextState(w.bakeryDoorAnim, dt);
    }

    for (const s of w.stars) {
      if (!s.collected) {
        s.animState = renderers.star.getNextState(s.animState, dt);
      }
    }
    for (let i = w.poofs.length - 1; i >= 0; i--) {
      const pf = w.poofs[i];
      pf.age += dt;
      pf.animState = renderers.poof.getNextState(pf.animState, dt);
      if (pf.age >= pf.maxAge) w.poofs.splice(i, 1);
    }
    for (let i = w.flourClouds.length - 1; i >= 0; i--) {
      const fc = w.flourClouds[i];
      fc.age += dt;
      if (fc.age >= fc.maxAge) w.flourClouds.splice(i, 1);
    }
    for (let i = w.particles.length - 1; i >= 0; i--) {
      const pt = w.particles[i];
      pt.life += dt;
      if (pt.shape === 'flour') {
        // Gentle billowing swirl + slow floaty descent as flour dust fades!
        pt.vx *= Math.pow(0.28, dt);
        pt.x += (pt.vx + Math.sin(w.time * 5.2 + pt.rotation) * 32) * dt;
        pt.y += pt.vy * dt;
        pt.vy += 125 * dt;
        pt.rotation += pt.vRot * dt;
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += (pt.shape === 'heart' ? -90 : 340) * dt;
        pt.rotation += pt.vRot * dt;
      }
      if (pt.life >= pt.maxLife) w.particles.splice(i, 1);
    }
    for (let i = w.texts.length - 1; i >= 0; i--) {
      const tx = w.texts[i];
      tx.life += dt;
      tx.y += tx.vy * dt;
      tx.vy *= 0.94;
      if (tx.life >= tx.maxLife) w.texts.splice(i, 1);
    }

    const cloudDeltas = new Map<string, number>();
    // Spring-update cloud squish, grin, and smooth horizontal patrol (moving smiling cloud!)
    for (const c of w.clouds) {
      if (c.moveMinX !== undefined && c.moveMaxX !== undefined && c.moveSpeed) {
        const oldX = c.x;
        c.x += c.moveDir * c.moveSpeed * dt;
        if (c.x <= c.moveMinX) {
          c.x = c.moveMinX;
          c.moveDir = 1;
        } else if (c.x >= c.moveMaxX) {
          c.x = c.moveMaxX;
          c.moveDir = -1;
        }
        cloudDeltas.set(c.id, c.x - oldX);
      }
      if (c.grinTimer > 0) c.grinTimer = Math.max(0, c.grinTimer - dt);
      const targetSquish = c.grinTimer > 0.2 ? 9 : 0;
      const force = (targetSquish - c.squish) * 140 - c.squishVel * 14;
      c.squishVel += force * dt;
      c.squish += c.squishVel * dt;
      const desiredAction = c.grinTimer > 0 ? 'grin' : 'idle';
      if (c.animState.currentAction !== desiredAction) {
        c.animState = {currentAction: desiredAction, currentFrame: 0, timer: 0};
      }
      c.animState = renderers.cloud.getNextState(c.animState, dt);
    }

    const doughDeltas = new Map<string, number>();
    // Spring-update procedural obstacles & vertical rising dough platforms
    for (const pr of w.props) {
      if (pr.bounceSfxCooldown > 0) {
        pr.bounceSfxCooldown = Math.max(0, pr.bounceSfxCooldown - dt);
      }
      const force = (0 - pr.squish) * 160 - pr.squishVel * 15;
      pr.squishVel += force * dt;
      pr.squish += pr.squishVel * dt;
      if (
        pr.kind === 'rising_dough' &&
        pr.moveMinY !== undefined &&
        pr.moveMaxY !== undefined &&
        pr.moveSpeed
      ) {
        const oldY = pr.y;
        pr.y += pr.moveDir * pr.moveSpeed * dt;
        if (pr.y <= pr.moveMinY) {
          pr.y = pr.moveMinY;
          pr.moveDir = 1;
        } else if (pr.y >= pr.moveMaxY) {
          pr.y = pr.moveMaxY;
          pr.moveDir = -1;
        }
        doughDeltas.set(pr.id, pr.y - oldY);
      }
    }

    p.squashX = approach(p.squashX, 1, 14, dt);
    p.squashY = approach(p.squashY, 1, 14, dt);

    // --- PEACEFUL STAR TOWN SHOPPING VILLAGE & SPUD'S STYLE SHOP ---
    if (inStarTownRef.current) {
      const inputST = inputRef.current;
      const tST = touchRef.current;
      const moveRightST = Boolean(inputST.actions.right || tST.held.right);
      const moveLeftST = Boolean(inputST.actions.left || tST.held.left);
      const moveAxisST = (moveRightST ? 1 : 0) - (moveLeftST ? 1 : 0);
      const jumpHeldST = Boolean(
        inputST.actions.up ||
          spaceKeyDownRef.current ||
          jumpKeysHeldRef.current.size > 0 ||
          tST.held.jump,
      );
      const touchJumpTapDeltaST =
        (tST.taps.jump ?? 0) > lastTouchJumpTapRef.current;
      lastTouchJumpTapRef.current = tST.taps.jump ?? 0;
      const jumpJustPressedST =
        (jumpHeldST && !wasJumpDownRef.current) || touchJumpTapDeltaST;
      const jumpJustReleasedST = !jumpHeldST && wasJumpDownRef.current;
      wasJumpDownRef.current = jumpHeldST;

      const interactJustPressedST = starTownInteractQueuedRef.current;
      starTownInteractQueuedRef.current = false;

      const st = starTownRef.current;
      updateStarTown(
        st,
        p,
        w.hero,
        {
          moveAxis: moveAxisST,
          jumpHeld: jumpHeldST,
          jumpJustPressed: jumpJustPressedST,
          jumpJustReleased: jumpJustReleasedST,
          interactJustPressed: interactJustPressedST,
          usingTouch: tST.usingTouch,
        },
        heroRenderer,
        renderers.spudShopkeeper,
        {
          maxSpeedX: getConfig('playerMaxSpeedX') as number,
          jumpForce: getConfig('playerJumpForce') as number,
          gravityRising: getConfig('gravityRising') as number,
          gravityApex: getConfig('gravityApex') as number,
          gravityFalling: getConfig('gravityFalling') as number,
          apexThreshold: getConfig('apexThreshold') as number,
          groundAccel: getConfig('groundAccel') as number,
          groundDecel: getConfig('groundDecel') as number,
          skidDecel: getConfig('skidDecel') as number,
          airAccel: getConfig('airAccel') as number,
          airDecel: getConfig('airDecel') as number,
          maxFallSpeed: getConfig('maxFallSpeed') as number,
          jumpCut: getConfig('jumpCutMultiplier') as number,
          coyoteSec: getConfig('coyoteTimeSec') as number,
          bufferSec: getConfig('jumpBufferSec') as number,
        },
        dt,
        {
          playJump: () => {
            if (!sfxMutedRef.current) gameAudio.playJumpFwip();
          },
          playDoorChime: () => {
            if (!sfxMutedRef.current) {
              gameAudio.playDoorUnlockCreak();
              gameAudio.playConfirmSelect();
            }
          },
          onModeChanged: (mode) => {
            starTownModeRef.current = mode;
            setStarTownMode(mode);
          },
        },
      );
      setStarTownNearInteract(st.nearInteract);
      return;
    }

    // --- PLAYABLE WORLD 2: 'world2_level1' (City Entrance + Secret Sewer) & 'world2_level2' (Onion Jim's Street Race) ---
    // Handled BEFORE any World 1 / Level 4 cutscene or bakery door logic so nothing can ever hijack or skip World 2!
    if (isWorld2Active) {
      const inputW2 = inputRef.current;
      const tW2 = touchRef.current;
      const moveRightW2 = Boolean(inputW2.actions.right || tW2.held.right);
      const moveLeftW2 = Boolean(inputW2.actions.left || tW2.held.left);
      const moveAxisW2 = (moveRightW2 ? 1 : 0) - (moveLeftW2 ? 1 : 0);
      const jumpHeldW2 = Boolean(
        inputW2.actions.up ||
          spaceKeyDownRef.current ||
          jumpKeysHeldRef.current.size > 0 ||
          tW2.held.jump,
      );
      const touchJumpTapDeltaW2 =
        (tW2.taps.jump ?? 0) > lastTouchJumpTapRef.current;
      lastTouchJumpTapRef.current = tW2.taps.jump ?? 0;
      const jumpJustPressedW2 =
        (jumpHeldW2 && !wasJumpDownRef.current) || touchJumpTapDeltaW2;
      const jumpJustReleasedW2 = !jumpHeldW2 && wasJumpDownRef.current;
      wasJumpDownRef.current = jumpHeldW2;

      const coyoteBaseW2 = getConfig('coyoteTimeSec') as number;
      const bufferBaseW2 = getConfig('jumpBufferSec') as number;
      const coyoteWindowW2 = tW2.usingTouch ? coyoteBaseW2 + 0.05 : coyoteBaseW2;
      const bufferWindowW2 = tW2.usingTouch ? bufferBaseW2 + 0.05 : bufferBaseW2;

      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);
      if (p.superBounceGraceTimer > 0) {
        p.superBounceGraceTimer = Math.max(0, p.superBounceGraceTimer - dt);
      }

      const w2 = w.world2;
      w2.time += dt;

      // WORLD 2 — LEVEL 2: ONION JIM'S STREET RACE
      if (w2.stage === WORLD2_LEVEL2_STAGE_ID) {
        const race = streetRaceRef.current;
        if (!race) return;
        const buddyRenderer =
          race.hero === 'potato' ? renderers.carrot : renderers.potato;
        const playerKartRenderer =
          race.hero === 'carrot' ? renderers.carrotKart : renderers.potatoKart;
        updateStreetRace(
          race,
          {
            left: moveLeftW2,
            right: moveRightW2,
            jumpHeld: jumpHeldW2,
            jumpJustPressed: jumpJustPressedW2,
            jumpJustReleased: jumpJustReleasedW2,
            usingTouch: tW2.usingTouch,
            assistOn: assistOnRef.current,
          },
          buddyRenderer,
          playerKartRenderer,
          renderers.onionJimKart,
          renderers.star,
          renderers.poof,
          {
            playCountdownBeep: (isGo) => gameAudio.playRaceCountdownBeep(isGo),
            playJump: () => gameAudio.playJumpFwip(),
            playLanding: () => gameAudio.playJumpLandingThud(),
            playBoing: () => gameAudio.playLilyPadBoing(),
            playBonk: () => gameAudio.playSideBumpBonk(),
            playStar: (idx) => gameAudio.playStarTing(idx),
            playBoost: () => gameAudio.playBoostWhoosh(),
            playWinFanfare: () => gameAudio.playVictoryFanfare(),
            playRivalFinish: () => gameAudio.playDefeatMotif(),
            addScore: (pts) => {
              w.score += pts;
              setGameState((prev) => ({...prev, score: w.score}));
            },
            onStarCollected: (x, y, starId) => {
              grantStarReward(w, x, y);
              awardOrdinaryStar(`w2_race:${starId ?? `${Math.round(x)}_${Math.round(y)}`}`);
            },
            onGoldenPencilCollected: (x, y) =>
              handleGoldenPencilCollected(w, WORLD2_LEVEL2_STAGE_ID, x, y),
            onRaceFinish: (starsCollected, totalStars) => {
              const won = race.winner === 'player';
              const tier = computeProgressStarTier({
                cleared: true,
                isRace: true,
                raceWon: won,
                collected: starsCollected,
                total: totalStars,
              });
              if (won) {
                recordLevelClear(
                  WORLD2_LEVEL2_STAGE_ID,
                  tier,
                  race.playerFinishTime ?? race.raceElapsed,
                );
              } else {
                runTimeFrozenRef.current = true;
                recordLevelStars(WORLD2_LEVEL2_STAGE_ID, tier);
                setLastRunTimeSec(race.raceElapsed);
                setLastRunIsNewRecord(false);
              }
              setRunBreakdown(awardLevelComplete('world2_level2'));
            },
          },
          canvasWidth,
          dt,
        );
        stepSceneRewards(w, dt);
        const raceSpan = Math.max(1, SR_COURSE.finishX - SR_COURSE.startX);
        const pPct = clamp((race.player.x - SR_COURSE.startX) / raceSpan, 0, 1);
        const rPct = clamp((race.rival.x - SR_COURSE.startX) / raceSpan, 0, 1);
        const place: 1 | 2 = race.player.x >= race.rival.x ? 1 : 2;
        setHudRacePlace((prev) => (prev === place ? prev : place));
        setHudRacePlayerPct((prev) => (Math.abs(prev - pPct) < 0.008 ? prev : pPct));
        setHudRaceRivalPct((prev) => (Math.abs(prev - rPct) < 0.008 ? prev : rPct));
        if (race.starsCollected !== hudRaceStars) {
          setHudRaceStars(race.starsCollected);
        }
        if (race.winner !== hudRaceWinner) {
          setHudRaceWinner(race.winner);
        }
        return;
      }

      // WORLD 2 — LEVEL 4: BUILDING BOSS (5 HP, 2 PHASES)
      if (w2.stage === WORLD2_LEVEL4_STAGE_ID) {
        const bs = boss2Ref.current;
        if (!bs) return;
        tickW2Vfx(w2, renderers.poof, dt);
        if (w2.fadeMode === 'in') {
          w2.fadeAlpha = Math.max(0, w2.fadeAlpha - dt * 2.4);
          if (w2.fadeAlpha <= 0.01) {
            w2.fadeAlpha = 0;
            w2.fadeMode = 'none';
          }
        }
        const priorVineAnim = p.animState;
        updateBuildingBoss(
          bs,
          w2,
          p,
          {
            moveAxis: moveAxisW2,
            jumpHeld: jumpHeldW2,
            jumpJustPressed: jumpJustPressedW2,
            jumpJustReleased: jumpJustReleasedW2,
            usingTouch: tW2.usingTouch,
            assistOn: assistOnRef.current,
          },
          heroRenderer,
          dt,
          {
            playJump: () => {
              gameAudio.playJumpFwip();
              playJumpWhoosh();
            },
            playLanding: () => {},
            playStomp: () => gameAudio.playSquishyBop(),
            playSuperBounce: () => gameAudio.playSuperBounceBoing(),
            playSlamThump: () => {},
            playStepThump: () =>
              gameAudio.playTone({
                type: 'triangle',
                freq: 112,
                freqTo: 48,
                dur: 0.16,
                gain: 0.16,
              }),
            playIntroAlert: () => {
              gameAudio.playDoorUnlockCreak();
              gameAudio.playTone({
                type: 'sawtooth',
                freq: 185,
                freqTo: 120,
                dur: 0.34,
                gain: 0.09,
              });
            },
            playRoar: () => {
              gameAudio.playCakeWallThump();
              gameAudio.playTone({
                type: 'sawtooth',
                freq: 150,
                freqTo: 72,
                dur: 0.52,
                gain: 0.12,
              });
            },
            playYankPop: () => gameAudio.playJumpLandingThud(),
            playDefeatRumble: () => {
              customAudioManager.fadeOutAllLevelMusic(450);
              customAudioManager.fadeOutBuiltIn(450);
              gameAudio.playCakeWallThump();
              gameAudio.playTone({
                type: 'triangle',
                freq: 140,
                freqTo: 42,
                dur: 0.65,
                gain: 0.18,
              });
            },
            playVictoryFanfare: () => gameAudio.playVictoryFanfare(),
            playAngryWarn: () => {
              gameAudio.playTone({
                type: 'sawtooth',
                freq: 145,
                freqTo: 92,
                dur: 0.28,
                gain: 0.1,
              });
            },
            onHeroStompVoice: () => maybePlayHeroStompVoice(w, false, true),
            onPlayerHurt: (fromX, damage, opts) =>
              triggerHurt(w, fromX, damage, opts),
            onScore: (pts) => {
              w.score += pts;
              syncHudFromWorld(w);
            },
            onHudSync: (info) => {
              hudB2PhaseRef.current = info.phase;
              setHudB2Hp(info.hp);
              setHudB2Phase(info.phase);
              setHudB2BarVisible(info.bossBarVisible);
              setHudB2Enraged(info.enraged);
            },
            onHitStop: (sec, amp, sSec) => {
              if (sec > 0) w.hitStopTimer = sec;
              w.shakeAmp = amp;
              w.shakeTimer = sSec;
            },
            onPlayerLand: () => onPlayerLand(rewardsRef.current),
            onGoldenPencilCollected: (x, y) =>
              handleGoldenPencilCollected(w, WORLD2_LEVEL4_STAGE_ID, x, y),
            onBossDefeated: () => {
              awardBossDefeat('building_boss');
              setRunBreakdown(getRunBreakdown());
            },
            onStageClear: () => {
              recordLevelClear(
                WORLD2_LEVEL4_STAGE_ID,
                computeProgressStarTier({
                  cleared: true,
                  isBoss: true,
                  heartsRemaining: w.hearts,
                }),
              );
              setRunBreakdown(awardLevelComplete('world2_level4'));
            },
            config: {
              maxSpeedX: getConfig('playerMaxSpeedX') as number,
              jumpForce: getConfig('playerJumpForce') as number,
              stompBounce: getConfig('stompBounceForce') as number,
              stompBoost: getConfig('stompBounceBoostForce') as number,
              gravityRising: getConfig('gravityRising') as number,
              gravityApex: getConfig('gravityApex') as number,
              gravityFalling: getConfig('gravityFalling') as number,
              apexThreshold: getConfig('apexThreshold') as number,
              groundAccel: getConfig('groundAccel') as number,
              groundDecel: getConfig('groundDecel') as number,
              skidDecel: getConfig('skidDecel') as number,
              airAccel: getConfig('airAccel') as number,
              airDecel: getConfig('airDecel') as number,
              maxFallSpeed: getConfig('maxFallSpeed') as number,
              jumpCut: getConfig('jumpCutMultiplier') as number,
              coyoteSec: getConfig('coyoteTimeSec') as number,
              bufferSec: getConfig('jumpBufferSec') as number,
            },
          },
          w.hero,
        );
        if (bs.phase === 'victory') {
          const vine = activateBossVineTransition(bossVineRef.current);
          const exploring = bossVineExploringRef.current;
          if (exploring && vine.phase === 'available') {
            const oldX = p.x;
            p.x = stepVineWalk(p.x, p.w, moveAxisW2, dt, BB_ARENA.left, BB_ARENA.right);
            p.vx = (p.x - oldX) / Math.max(dt, 0.001);
            p.vy = 0;
            p.y = BB_ARENA.floorY - p.h;
            p.isGrounded = true;
            if (moveAxisW2 !== 0) p.facing = moveAxisW2 < 0 ? 'left' : 'right';
            const action = Math.abs(p.vx) > 1 ? 'run' : 'idle';
            p.animState = heroRenderer.getNextState(
              priorVineAnim.currentAction === action ? priorVineAnim : {currentAction: action, currentFrame: 0, timer: 0},
              dt,
            );
          }
          const result = stepVineTransition(vine, p.x, p.y, p.w, p.h, {
            moveLeft: exploring && moveLeftW2,
            moveRight: exploring && moveRightW2,
            climbUp: exploring && (jumpHeldW2 || jumpJustPressedW2),
            interactPressed: exploring && Boolean(inputW2.actions.confirm),
          }, dt, {
            onClimbStart: () => {
              setBossVineClimbing(true);
              customAudioManager.stopBgmWorld2Level4Immediate();
              customAudioManager.stopBuiltInImmediate();
            },
            onStopBossMusic: () => {
              customAudioManager.stopBgmWorld2Level4Immediate();
              customAudioManager.stopBuiltInImmediate();
            },
          });
          bossVineRef.current = result.state;
          if (result.shouldTransitionToWorld3 && exploring) {
            // No second boss reward: the clear callback above already paid it once.
            enterWorld3Level1(true);
            return;
          }
          if (exploring) return;
        }
        stepSceneRewards(w, dt);
        return;
      }

      // WORLD 2 — LEVEL 3: CONSTRUCTION SITE CLIMB (+ BOULDER HILL & WAKING SKYSCRAPER)
      if (w2.stage === WORLD2_LEVEL3_STAGE_ID) {
        const cc = climbRef.current;
        if (!cc) return;
        tickW2Vfx(w2, renderers.poof, dt);
        if (w2.fadeMode === 'in') {
          w2.fadeAlpha = Math.max(0, w2.fadeAlpha - dt * 2.4);
          if (w2.fadeAlpha <= 0.01) {
            w2.fadeAlpha = 0;
            w2.fadeMode = 'none';
          }
        }
        updateConstructionClimb(
          cc,
          w2,
          p,
          {
            moveAxis: moveAxisW2,
            jumpHeld: jumpHeldW2,
            jumpJustPressed: jumpJustPressedW2,
            jumpJustReleased: jumpJustReleasedW2,
            usingTouch: tW2.usingTouch,
            assistOn: assistOnRef.current,
          },
          heroRenderer,
          renderers.brawlerSlab,
          renderers.brawlerPillar,
          renderers.star,
          canvasWidth,
          dt,
          {
            playJump: () => {
              gameAudio.playJumpFwip();
              playJumpWhoosh();
            },
            playLanding: () => {},
            playCementBoing: () => gameAudio.playLilyPadBoing(),
            playStomp: () => gameAudio.playSquishyBop(),
            playSuperBounce: () => gameAudio.playSuperBounceBoing(),
            playStar: (idx) => gameAudio.playStarTing(idx),
            playBonk: () => gameAudio.playSideBumpBonk(),
            playTowerRumble: () => {
              gameAudio.playCakeWallThump();
              gameAudio.playTone({
                type: 'triangle',
                freq: 92,
                freqTo: 48,
                dur: 0.72,
                gain: 0.14,
              });
            },
            playTowerWake: () => {
              gameAudio.playDoorUnlockCreak();
              gameAudio.playTone({
                type: 'sawtooth',
                freq: 146,
                freqTo: 98,
                dur: 0.38,
                gain: 0.075,
              });
            },
            playSummitFanfare: () => gameAudio.playVictoryFanfare(),
            onHeroStompVoice: (isFinal) =>
              maybePlayHeroStompVoice(w, isFinal, true),
            onPlayerHurt: (fromX) => triggerHurt(w, fromX),
            onFallLoseHeart: () => {
              const prevH = w.hearts;
              w.hearts = Math.max(0, w.hearts - 1);
              if (w.hearts < prevH) {
                markHeartLostThisRun();
                setRunBreakdown(getRunBreakdown());
              }
              w.shakeTimer = 0.22;
              w.shakeAmp = 7;
              if (w.hearts <= 0) {
                clearHeroStompVoice(true);
                syncHudFromWorld(w);
                setGameState((prev) => ({
                  ...prev,
                  status: 'GAME_OVER',
                  lives: 0,
                  score: w.score,
                }));
                return false;
              }
              syncHudFromWorld(w);
              return true;
            },
            onScore: (pts) => {
              w.score += pts;
              syncHudFromWorld(w);
            },
            onStarsChanged: (starsArr) => setHudClimbStars(starsArr),
            onBrawlersChanged: (count) =>
              setHudClimbBrawlers((prev) => (prev === count ? prev : count)),
            onPhaseChanged: (phase) => {
              if (phase === 'waking_tower') {
                runTimeFrozenRef.current = true;
              }
              hudClimbPhaseRef.current = phase;
              setHudClimbPhase(phase);
            },
            onHitStop: (sec, amp, sSec) => {
              if (sec > 0) w.hitStopTimer = sec;
              w.shakeAmp = amp;
              w.shakeTimer = sSec;
            },
            onPlayerLand: () => onPlayerLand(rewardsRef.current),
            onStarCollected: (x, y, starId) => {
              grantStarReward(w, x, y);
              awardOrdinaryStar(`w2_climb:${starId ?? `${Math.round(x)}_${Math.round(y)}`}`);
            },
            onGoldenPencilCollected: (x, y) =>
              handleGoldenPencilCollected(w, WORLD2_LEVEL3_STAGE_ID, x, y),
            onBrawlerDefeated: (b, cx, cy, playerGrounded) => {
              awardEnemyDefeat(`w2_climb:${b.id}`);
              registerEnemyDefeated(rewardsRef.current, {
                enemyCx: cx,
                enemyCy: cy,
                dropCount: 3,
                bounds: getBrawlerDropBounds(b, 80),
                heroCx: p.x + p.w * 0.5,
                heroCy: p.y + p.h * 0.5,
                playerGrounded,
                hearts: w.hearts,
                maxHearts: getMaxHearts(),
                onHeal: (amt) => healHero(w, amt),
                onBonusScore: (pts) => {
                  w.score += pts;
                  syncHudFromWorld(w);
                },
                onShieldActivated: () => setHudGoldenShield(true),
                onPowerupChime: () => {
                  if (!sfxMutedRef.current) {
                    gameAudio.playPowerupChime();
                    playStarSparkle(2);
                  }
                },
              });
            },
            onStageClear: (allBrawlersDefeated) => {
              if (allBrawlersDefeated) {
                const swept = awardCleanSweepBonus(
                  rewardsRef.current,
                  p.x + p.w * 0.5,
                  p.y - 68,
                  (pts) => {
                    w.score += pts;
                    syncHudFromWorld(w);
                  },
                );
                if (swept) setHudCleanSweep(true);
              }
              recordLevelClear(
                WORLD2_LEVEL3_STAGE_ID,
                computeProgressStarTier({
                  cleared: true,
                  collected: cc.mainStarsCollected.filter(Boolean).length,
                  total: 3,
                }),
              );
              setRunBreakdown(awardLevelComplete('world2_level3'));
            },
            config: {
              maxSpeedX: getConfig('playerMaxSpeedX') as number,
              jumpForce: getConfig('playerJumpForce') as number,
              stompBounce: getConfig('stompBounceForce') as number,
              stompBoost: getConfig('stompBounceBoostForce') as number,
              gravityRising: getConfig('gravityRising') as number,
              gravityApex: getConfig('gravityApex') as number,
              gravityFalling: getConfig('gravityFalling') as number,
              apexThreshold: getConfig('apexThreshold') as number,
              groundAccel: getConfig('groundAccel') as number,
              groundDecel: getConfig('groundDecel') as number,
              skidDecel: getConfig('skidDecel') as number,
              airAccel: getConfig('airAccel') as number,
              airDecel: getConfig('airDecel') as number,
              maxFallSpeed: getConfig('maxFallSpeed') as number,
              jumpCut: getConfig('jumpCutMultiplier') as number,
              coyoteSec: getConfig('coyoteTimeSec') as number,
              bufferSec: getConfig('jumpBufferSec') as number,
              scorePerStomp: getConfig('scorePerStomp') as number,
            },
          },
          w.hero,
        );
        stepSceneRewards(w, dt);
        return;
      }

      // WORLD 2 — LEVEL 1, PART B: ROOFTOP SCRAMBLE (+ CHUTE -> AWNING -> KART TRANSITION)
      if (w2.inRooftopScramble) {
        tickW2Vfx(w2, renderers.poof, dt);
        if (w2.fadeMode === 'in') {
          w2.fadeAlpha = Math.max(0, w2.fadeAlpha - dt * 2.4);
          if (w2.fadeAlpha <= 0.01) {
            w2.fadeAlpha = 0;
            w2.fadeMode = 'none';
          }
        }
        const rt = rooftopRef.current;
        const playerKartRenderer =
          w.hero === 'carrot' ? renderers.carrotKart : renderers.potatoKart;
        const buddyRenderer =
          w.hero === 'potato' ? renderers.carrot : renderers.potato;

        updateRooftopScramble(
          rt,
          w2,
          p,
          {
            moveAxis: moveAxisW2,
            jumpHeld: jumpHeldW2,
            jumpJustPressed: jumpJustPressedW2,
            jumpJustReleased: jumpJustReleasedW2,
            usingTouch: tW2.usingTouch,
            assistOn: assistOnRef.current,
          },
          w.hero,
          heroRenderer,
          renderers.brawlerSlab,
          renderers.brawlerPillar,
          renderers.star,
          renderers.flagRegular,
          renderers.goalMound,
          playerKartRenderer,
          renderers.onionJimKart,
          buddyRenderer,
          canvasWidth,
          dt,
          {
            playJump: () => {
              gameAudio.playJumpFwip();
              playJumpWhoosh();
            },
            playLanding: () => {},
            playAwningBoing: () => gameAudio.playLilyPadBoing(),
            playStomp: () => gameAudio.playSquishyBop(),
            playSuperBounce: () => gameAudio.playSuperBounceBoing(),
            playStar: (idx) => gameAudio.playStarTing(idx),
            playFallBonk: () => gameAudio.playSideBumpBonk(),
            playFlagTap: () => gameAudio.playPolePlantTap(),
            playFlagFrrrip: () => gameAudio.playPaperFrrrip(),
            playGoalFanfare: () => gameAudio.playVictoryFanfare(),
            onHeroStompVoice: (isFinal) =>
              maybePlayHeroStompVoice(w, isFinal, true),
            onPlayerHurt: (fromX) => triggerHurt(w, fromX),
            onFallLoseHeart: () => {
              const prevH = w.hearts;
              w.hearts = Math.max(0, w.hearts - 1);
              if (w.hearts < prevH) {
                markHeartLostThisRun();
                setRunBreakdown(getRunBreakdown());
              }
              w.shakeTimer = 0.22;
              w.shakeAmp = 7;
              if (w.hearts <= 0) {
                clearHeroStompVoice(true);
                syncHudFromWorld(w);
                setGameState((prev) => ({
                  ...prev,
                  status: 'GAME_OVER',
                  lives: 0,
                  score: w.score,
                }));
                return false;
              }
              syncHudFromWorld(w);
              return true;
            },
            onScore: (pts) => {
              w.score += pts;
              syncHudFromWorld(w);
            },
            onStarsChanged: (starsArr) => setHudRooftopStars(starsArr),
            onBrawlersChanged: (count) =>
              setHudRooftopBrawlers((prev) => (prev === count ? prev : count)),
            onFadeOutW2L1Music: () => {
              setRooftopMusicFading(true);
              customAudioManager.fadeOutAllLevelMusic(650);
              customAudioManager.fadeOutBuiltIn(650);
            },
            onEnterStreetRace: () => {
              if (
                !worldRef.current.world2.inRooftopScramble ||
                rooftopRef.current.phase !== 'done'
              ) {
                return;
              }
              setHudRooftopTransitioning(false);
              enterWorld2Stage(WORLD2_LEVEL2_STAGE_ID, {skipTransit: true});
            },
            onHitStop: (sec, amp, sSec) => {
              w.hitStopTimer = sec;
              w.shakeAmp = amp;
              w.shakeTimer = sSec;
            },
            onPlayerLand: () => onPlayerLand(rewardsRef.current),
            onStarCollected: (x, y, starId) => {
              grantStarReward(w, x, y);
              awardOrdinaryStar(`w2_rooftop:${starId ?? `${Math.round(x)}_${Math.round(y)}`}`);
            },
            onGoldenPencilCollected: (x, y) =>
              handleGoldenPencilCollected(w, 'world2_level1', x, y),
            onBrawlerDefeated: (b, cx, cy, playerGrounded) => {
              awardEnemyDefeat(`w2_rooftop:${b.id}`);
              registerEnemyDefeated(rewardsRef.current, {
                enemyCx: cx,
                enemyCy: cy,
                dropCount: 3,
                bounds: getBrawlerDropBounds(b, 80),
                heroCx: p.x + p.w * 0.5,
                heroCy: p.y + p.h * 0.5,
                playerGrounded,
                hearts: w.hearts,
                maxHearts: getMaxHearts(),
                onHeal: (amt) => healHero(w, amt),
                onBonusScore: (pts) => {
                  w.score += pts;
                  syncHudFromWorld(w);
                },
                onShieldActivated: () => setHudGoldenShield(true),
                onPowerupChime: () => {
                  if (!sfxMutedRef.current) {
                    gameAudio.playPowerupChime();
                    playStarSparkle(2);
                  }
                },
              });
            },
            onStageClear: (allBrawlersDefeated) => {
              if (allBrawlersDefeated) {
                const swept = awardCleanSweepBonus(
                  rewardsRef.current,
                  ROOFTOP_COURSE.goalX,
                  ROOFTOP_COURSE.goalDeckY - 180,
                  (pts) => {
                    w.score += pts;
                    syncHudFromWorld(w);
                  },
                );
                if (swept) setHudCleanSweep(true);
              }
              const res = recordLevelClear(
                'world2_level1',
                computeProgressStarTier({
                  cleared: true,
                  collected: rt.mainStarsCollected.filter(Boolean).length,
                  total: 3,
                }),
              );
              setRunBreakdown(awardLevelComplete('world2_level1'));
              setHudSecretToast(
                res.isNewRecord
                  ? `NEW RECORD! ${formatTime(res.recordedSec)}`
                  : `Level 1 Clear! ${formatTime(res.recordedSec)}`,
              );
              if (sewerToastTimerRef.current !== null) {
                window.clearTimeout(sewerToastTimerRef.current);
              }
              sewerToastTimerRef.current = window.setTimeout(() => {
                sewerToastTimerRef.current = null;
                setHudSecretToast(null);
              }, 3400);
            },
            config: {
              maxSpeedX: getConfig('playerMaxSpeedX') as number,
              jumpForce: getConfig('playerJumpForce') as number,
              stompBounce: getConfig('stompBounceForce') as number,
              stompBoost: getConfig('stompBounceBoostForce') as number,
              gravityRising: getConfig('gravityRising') as number,
              gravityApex: getConfig('gravityApex') as number,
              gravityFalling: getConfig('gravityFalling') as number,
              apexThreshold: getConfig('apexThreshold') as number,
              groundAccel: getConfig('groundAccel') as number,
              groundDecel: getConfig('groundDecel') as number,
              skidDecel: getConfig('skidDecel') as number,
              airAccel: getConfig('airAccel') as number,
              airDecel: getConfig('airDecel') as number,
              maxFallSpeed: getConfig('maxFallSpeed') as number,
              jumpCut: getConfig('jumpCutMultiplier') as number,
              coyoteSec: getConfig('coyoteTimeSec') as number,
              bufferSec: getConfig('jumpBufferSec') as number,
              scorePerStomp: getConfig('scorePerStomp') as number,
            },
          },
        );
        stepSceneRewards(w, dt);
        const nowTrans = rt.phase !== 'playing';
        if (nowTrans !== hudRooftopTransitioning) {
          setHudRooftopTransitioning(nowTrans);
        }
        return;
      }

      // WORLD 2 — LEVEL 1: SECRET SEWER SUB-AREA
      if (w2.inSewerSecret) {
        const sw = sewerRef.current;
        if (w2.fadeMode === 'in') {
          w2.fadeAlpha = Math.max(0, w2.fadeAlpha - dt * 2.4);
          if (w2.fadeAlpha <= 0.01) {
            w2.fadeAlpha = 0;
            w2.fadeMode = 'none';
          }
        }
        updateSewerLevel(
          sw,
          p,
          {
            moveAxis: moveAxisW2,
            upHeld: Boolean(inputW2.actions.up),
            jumpHeld: jumpHeldW2,
            jumpJustPressed: jumpJustPressedW2,
            jumpJustReleased: jumpJustReleasedW2,
            usingTouch: tW2.usingTouch,
            assistOn: assistOnRef.current,
          },
          heroRenderer,
          renderers.sewerRat,
          renderers.sewerRatLeader,
          renderers.star,
          renderers.poof,
          {
            playJump: () => {
              gameAudio.playJumpFwip();
              playJumpWhoosh();
            },
            playLanding: () => {},
            playStomp: () => gameAudio.playSquishyBop(),
            playSuperBounce: () => gameAudio.playSuperBounceBoing(),
            playStar: (idx) => gameAudio.playStarTing(idx),
            playLadderUnlock: () => gameAudio.playPowerupChime(),
            playSecretWhoosh: () => gameAudio.playSecretWhoosh(),
            playSplash: () => {},
            onHeroStompVoice: (isFinalLeaderKill) =>
              maybePlayHeroStompVoice(w, isFinalLeaderKill, true),
            onPlayerHurt: (fromX) => triggerHurt(w, fromX),
            onScore: (pts) => {
              w.score += pts;
              syncHudFromWorld(w);
            },
            onExitToEntrance: () => exitSewerToEntrance(true),
            onRatsChanged: (count) =>
              setHudSewerRats((prev) => (prev === count ? prev : count)),
            onPlayerLand: () => onPlayerLand(rewardsRef.current),
            onToughStompShake: (amp, sec) => {
              w.shakeAmp = amp;
              w.shakeTimer = sec;
            },
            onStarCollected: (x, y, starId) => {
              grantStarReward(w, x, y);
              awardOrdinaryStar(`w2_sewer:${starId ?? `${Math.round(x)}_${Math.round(y)}`}`);
            },
            onRatDefeated: (rat, cx, cy, playerGrounded) => {
              awardEnemyDefeat(`w2_sewer:${rat.id}`);
              registerEnemyDefeated(rewardsRef.current, {
                enemyCx: cx,
                enemyCy: cy,
                dropCount: rat.isLeader ? 3 : 2,
                bounds: {
                  minX: rat.patrolMinX,
                  maxX: rat.patrolMaxX,
                  topY: SEWER_COURSE.ceilingY + 24,
                  floorY: rat.groundY,
                },
                heroCx: p.x + p.w * 0.5,
                heroCy: p.y + p.h * 0.5,
                playerGrounded,
                hearts: w.hearts,
                maxHearts: getMaxHearts(),
                onHeal: (amt) => healHero(w, amt),
                onBonusScore: (pts) => {
                  w.score += pts;
                  syncHudFromWorld(w);
                },
                onShieldActivated: () => setHudGoldenShield(true),
                onPowerupChime: () => {
                  if (!sfxMutedRef.current) {
                    gameAudio.playPowerupChime();
                    playStarSparkle(2);
                  }
                },
              });
            },
            onAllRatsCleared: (x, y) => {
              awardCleanSweepBonus(rewardsRef.current, x, y - 54, (pts) => {
                w.score += pts;
                syncHudFromWorld(w);
              });
            },
            config: {
              maxSpeedX: getConfig('playerMaxSpeedX') as number,
              jumpForce: getConfig('playerJumpForce') as number,
              stompBounce: getConfig('stompBounceForce') as number,
              stompBoost: getConfig('stompBounceBoostForce') as number,
              gravityRising: getConfig('gravityRising') as number,
              gravityApex: getConfig('gravityApex') as number,
              gravityFalling: getConfig('gravityFalling') as number,
              apexThreshold: getConfig('apexThreshold') as number,
              groundAccel: getConfig('groundAccel') as number,
              groundDecel: getConfig('groundDecel') as number,
              skidDecel: getConfig('skidDecel') as number,
              airAccel: getConfig('airAccel') as number,
              airDecel: getConfig('airDecel') as number,
              maxFallSpeed: getConfig('maxFallSpeed') as number,
              jumpCut: getConfig('jumpCutMultiplier') as number,
              coyoteSec: getConfig('coyoteTimeSec') as number,
              bufferSec: getConfig('jumpBufferSec') as number,
              scorePerStar: getConfig('scorePerStar') as number,
              scorePerStomp: getConfig('scorePerStomp') as number,
            },
          },
          canvasWidth,
          dt,
          w.hero,
        );
        stepSceneRewards(w, dt);
        return;
      }

      // WORLD 2 — LEVEL 1: CITY ENTRANCE
      tickW2Vfx(w2, renderers.poof, dt);

      if (w2.fadeMode === 'in') {
        w2.fadeAlpha = Math.max(0, w2.fadeAlpha - dt * 2.2);
        if (w2.fadeAlpha <= 0.01) {
          w2.fadeAlpha = 0;
          w2.fadeMode = 'none';
        }
      } else if (w2.fadeMode === 'out_to_rooftops') {
        w2.fadeAlpha = Math.min(1, w2.fadeAlpha + dt * 2.6);
        if (w2.fadeAlpha >= 0.99) {
          enterRooftopScramble();
        }
        return;
      }

      if (!w2.arriveSparkleDone) {
        w2.arriveSparkleDone = true;
        spawnW2Sparkles(
          w2,
          p.x + p.w * 0.5,
          p.y + p.h * 0.5,
          ['#8fd1ea', '#ffe588', '#ffffff'],
          14,
        );
      }

      const sw = sewerRef.current;
      sw.time += dt;
      if (sw.exitPopTimer > 0) {
        sw.exitPopTimer = Math.max(0, sw.exitPopTimer - dt);
      }

      if (sw.manholePhase === 'opening') {
        sw.manholeTimer += dt;
        p.x = approach(p.x, SEWER_MANHOLE.entranceX - p.w * 0.5, 16, dt);
        p.y += 180 * dt;
        p.vx = 0;
        p.animState = heroRenderer.getNextState(
          {...p.animState, currentAction: 'jump'},
          dt,
        );
        if (sw.manholeTimer >= SEWER_MANHOLE.openDurationSec) {
          sw.manholePhase = 'done';
          enterSewerLevel();
        }
        return;
      }

      const wasGroundedEnt = p.isGrounded;
      const prevVyEnt = p.vy;
      const rightLimit =
        w2.doorState === 'open'
          ? W2_ENTRANCE.rightBoundOpen
          : W2_ENTRANCE.door.barrierX;
      stepSecretRoomHero(
        w,
        heroRenderer,
        moveAxisW2,
        jumpJustPressedW2,
        jumpJustReleasedW2,
        coyoteWindowW2,
        bufferWindowW2,
        dt,
        {
          left: W2_ENTRANCE.leftBound,
          right: rightLimit,
          ceilingY: 120,
          floorY: W2_ENTRANCE.sidewalkY,
        },
        [],
        'concrete',
        jumpHeldW2,
      );

      // Dual Trigger on rattling manhole cover -> Secret Sewer Level
      const pCenterXW2 = p.x + p.w * 0.5;
      const onManholeX =
        Math.abs(pCenterXW2 - SEWER_MANHOLE.entranceX) <
        SEWER_MANHOLE.entranceW * 0.54;
      const stompedCover =
        onManholeX && !wasGroundedEnt && p.isGrounded && prevVyEnt > 180;
      const pressedDownOnCover =
        onManholeX && p.isGrounded && Boolean(inputW2.actions.down);
      if (
        sw.manholePhase === 'idle' &&
        (stompedCover || pressedDownOnCover) &&
        p.hurtTimer <= 0.05
      ) {
        sw.manholePhase = 'opening';
        sw.manholeTimer = 0;
        triggerManholeEntryClang();
        gameAudio.playDoorUnlockCreak();
        spawnSewerParticles(
          sw,
          SEWER_MANHOLE.entranceX,
          SEWER_MANHOLE.sidewalkY - 6,
          ['#d6d2ca', '#ffffff'],
          8,
          'steam',
          60,
        );
        return;
      }

      // Step BOTH Building Material Brawlers (brawler_slab & brawler_pillar, 3 HP each)
      let defeatedCount = 0;
      for (let i = 0; i < w2.brawlers.length; i++) {
        const b = w2.brawlers[i];
        if (b.phase === 'defeated') {
          defeatedCount += 1;
          continue;
        }
        const bRenderer =
          b.kind === 'slab' ? renderers.brawlerSlab : renderers.brawlerPillar;
        b.phaseTimer += dt;
        b.wobblePhase += dt;
        if (b.stompInvulnTimer > 0) {
          b.stompInvulnTimer = Math.max(0, b.stompInvulnTimer - dt);
        }
        if (b.hitFlashTimer > 0) {
          b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);
        }

        const bCenterX = b.x + b.hitW * 0.5;
        const bCenterY = b.y + b.hitH * 0.5;
        const dx = pCenterXW2 - bCenterX;
        const dist = Math.abs(dx);
        const dirToHero = dx >= 0 ? 1 : -1;

        if (b.phase === 'waiting') {
          b.phase = 'entering';
          b.phaseTimer = 0;
          b.facing = 'left';
          b.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
        } else if (b.phase === 'entering') {
          b.facing = 'left';
          b.x -= b.walkSpeed * 1.15 * dt;
          b.animState = bRenderer.getNextState(b.animState, dt);
          if (b.x <= b.enterTargetX) {
            b.x = b.enterTargetX;
            b.phase = 'walk';
            b.phaseTimer = 0;
          }
        } else if (b.phase === 'walk') {
          if (dist <= b.attackRange && Math.abs(p.y + p.h - b.groundY) < 120) {
            b.phase = 'windup';
            b.phaseTimer = 0;
            b.vx = 0;
            b.facing = dirToHero >= 0 ? 'right' : 'left';
            b.hasDealtAttackHit = false;
            b.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
          } else {
            const moveDir = dist < 12 ? 0 : dirToHero;
            b.vx = moveDir * b.walkSpeed * (assistOnRef.current ? 0.85 : 1.0);
            b.x = clamp(b.x + b.vx * dt, b.patrolMinX, b.patrolMaxX - b.hitW);
            if (moveDir !== 0) b.facing = moveDir > 0 ? 'right' : 'left';
            const wantAct = Math.abs(b.vx) > 5 ? 'walk' : 'idle';
            if (b.animState.currentAction !== wantAct) {
              b.animState = {currentAction: wantAct, currentFrame: 0, timer: 0};
            }
            b.animState = bRenderer.getNextState(b.animState, dt);
          }
        } else if (b.phase === 'windup') {
          b.facing = dirToHero >= 0 ? 'right' : 'left';
          b.animState = bRenderer.getNextState(b.animState, dt);
          const windupDur = assistOnRef.current ? 0.68 : 0.56;
          if (b.phaseTimer >= windupDur) {
            b.phase = 'attack';
            b.phaseTimer = 0;
            const lungeDir = b.facing === 'right' ? 1 : -1;
            b.vx = lungeDir * 145 * (assistOnRef.current ? 0.86 : 1.0);
            b.animState = {currentAction: 'attack', currentFrame: 0, timer: 0};
          }
        } else if (b.phase === 'attack') {
          b.x = clamp(b.x + b.vx * dt, b.patrolMinX, b.patrolMaxX - b.hitW);
          b.vx *= Math.pow(0.25, dt);
          b.animState = bRenderer.getNextState(b.animState, dt);
          if (b.phaseTimer >= 0.58) {
            b.phase = 'recover';
            b.phaseTimer = 0;
            b.vx = 0;
            b.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
          }
        } else if (b.phase === 'recover') {
          b.animState = bRenderer.getNextState(b.animState, dt);
          if (b.phaseTimer >= 0.48) {
            b.phase = 'walk';
            b.phaseTimer = 0;
            b.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
          }
        } else if (b.phase === 'hurt') {
          b.x = clamp(b.x + b.vx * dt, b.patrolMinX, b.patrolMaxX - b.hitW);
          b.vx *= Math.pow(0.08, dt);
          b.animState = bRenderer.getNextState(b.animState, dt);
          if (b.phaseTimer >= 0.44) {
            b.phase = 'walk';
            b.phaseTimer = 0;
            b.vx = 0;
            b.animState = {currentAction: 'walk', currentFrame: 0, timer: 0};
          }
        }

        b.y = b.groundY - b.hitH;

        const attackPad =
          b.phase === 'attack'
            ? b.facing === 'left'
              ? {x: b.x - 24, w: b.hitW + 24}
              : {x: b.x, w: b.hitW + 24}
            : {x: b.x, w: b.hitW};

        if (
          rectsOverlap(
            p.x,
            p.y,
            p.w,
            p.h,
            attackPad.x,
            b.y,
            attackPad.w,
            b.hitH,
          )
        ) {
          const pCurBottom = p.y + p.h;
          const stompTol = assistOnRef.current ? 0.44 : 0.34;
          const isStomp =
            p.vy >= -45 && pCurBottom <= bCenterY + b.hitH * (stompTol - 0.14);

          if (isStomp && b.stompInvulnTimer <= 0) {
            const jumpHeldAtStomp = Boolean(
              inputRef.current.actions.up ||
                spaceKeyDownRef.current ||
                jumpKeysHeldRef.current.size > 0 ||
                touchRef.current.held.jump ||
                jumpHeldW2,
            );
            b.hp = Math.max(0, b.hp - 1);
            b.stompInvulnTimer = 0.45;
            b.hitFlashTimer = 0.28;
            const traitsW2 = HERO_TRAITS[w.hero];
            const pushDir = pCenterXW2 <= bCenterX ? 1 : -1;
            b.vx = pushDir * 145;
            w.hitStopTimer = getConfig('hitStopDuration') as number;
            w.shakeTimer = jumpHeldAtStomp ? 0.2 : 0.16;
            w.shakeAmp = (jumpHeldAtStomp ? 6.5 : 5) + traitsW2.toughStompShakeAmp;

            p.y = b.y - p.h;
            p.isGrounded = false;
            gameAudio.playSquishyBop();
            triggerBrawlerCrunch(b.hp === 0 ? 1.0 : 0.78);

            w2.poofs.push({
              x: bCenterX,
              y: bCenterY - 8,
              age: 0,
              maxAge: 0.62,
              scale: b.hp === 0 ? 1.3 : 0.95,
              animState: {currentAction: 'other', currentFrame: 0, timer: 0},
            });
            spawnW2RubbleBurst(
              w2,
              bCenterX,
              bCenterY,
              b.hp === 0 ? 22 : 10,
              b.hp === 0,
            );

            const isLastOnEntrance =
              b.hp === 0 &&
              w2.brawlers.filter((o) => o.phase === 'defeated').length + 1 >=
                w2.brawlers.length;

            maybePlayHeroStompVoice(w, isLastOnEntrance, true);

            if (b.hp <= 0) {
              b.phase = 'defeated';
              defeatedCount += 1;
              w.score += getConfig('scorePerStomp') as number;
              awardEnemyDefeat(`w2_entrance:${b.id}`);
              registerEnemyDefeated(rewardsRef.current, {
                enemyCx: bCenterX,
                enemyCy: bCenterY,
                dropCount: 3,
                bounds: getBrawlerDropBounds(b, 120),
                heroCx: p.x + p.w * 0.5,
                heroCy: p.y + p.h * 0.5,
                playerGrounded: wasGroundedEnt,
                hearts: w.hearts,
                maxHearts: getMaxHearts(),
                onHeal: (amt) => healHero(w, amt),
                onBonusScore: (pts) => {
                  w.score += pts;
                  syncHudFromWorld(w);
                },
                onShieldActivated: () => setHudGoldenShield(true),
                onPowerupChime: () => {
                  if (!sfxMutedRef.current) {
                    gameAudio.playPowerupChime();
                    playStarSparkle(2);
                  }
                },
              });
              w2.texts.push({
                x: bCenterX,
                y: b.y - 24,
                vy: -60,
                text: 'CRUMBLE!',
                color: '#6b655c',
                life: 0,
                maxLife: 1.05,
              });
              syncHudFromWorld(w);
            } else {
              b.phase = 'hurt';
              b.phaseTimer = 0;
              b.animState = {currentAction: 'hurt', currentFrame: 0, timer: 0};
              w2.texts.push({
                x: bCenterX,
                y: b.y - 20,
                vy: -54,
                text: `${b.hp} HP`,
                color: '#c94139',
                life: 0,
                maxLife: 0.72,
              });
            }

            if (jumpHeldAtStomp) {
              p.vy = getConfig('stompBounceBoostForce') as number;
              p.superBounceGraceTimer = 0.22;
              p.squashX = 0.72;
              p.squashY = 1.38;
              gameAudio.playSuperBounceBoing();
            } else {
              p.vy = (getConfig('stompBounceForce') as number) * traitsW2.stompBounceMult;
              p.superBounceGraceTimer = 0;
              p.squashX = 1.28;
              p.squashY = 0.74;
            }
          } else if (!isStomp && b.phase !== 'hurt' && p.invulnTimer <= 0) {
            triggerHurt(w, bCenterX);
            return;
          }
        }
      }

      if (defeatedCount !== hudWorld2Brawlers) {
        setHudWorld2Brawlers(defeatedCount);
      }

      // Unlock & swing open wooden tunnel door ONLY once BOTH brawlers are defeated!
      if (defeatedCount >= w2.brawlers.length && w2.doorState === 'locked') {
        w2.doorState = 'opening';
        if (!w2.doorCreakPlayed) {
          w2.doorCreakPlayed = true;
          gameAudio.playDoorUnlockCreak();
          gameAudio.playBakeryDoorCreak();
        }
        spawnW2Sparkles(
          w2,
          W2_ENTRANCE.door.x + W2_ENTRANCE.door.w * 0.5,
          W2_ENTRANCE.door.y + W2_ENTRANCE.door.h * 0.5,
          ['#ffe588', '#fff4c2', '#f7c948'],
          18,
        );
      }
      if (w2.doorState === 'opening') {
        w2.doorOpenProgress = clamp(w2.doorOpenProgress + dt / 0.95, 0, 1);
        if (w2.doorOpenProgress >= 1) {
          w2.doorState = 'open';
        }
      }

      stepSceneRewards(w, dt, () => W2_ENTRANCE.sidewalkY);

      // Walking through the open tunnel door ALWAYS loads Part B: Rooftop Scramble inside 'world2_level1'
      // (keeping world2Level1Music playing uninterrupted!)
      if (
        w2.doorState === 'open' &&
        (w2.fadeMode === 'none' || w2.fadeMode === 'in') &&
        p.x + p.w * 0.5 >= W2_ENTRANCE.door.triggerX
      ) {
        w2.fadeMode = 'out_to_rooftops';
        gameAudio.playSecretWhoosh();
      }
      return;
    }

    // Keep Captain Cake waving playfully on his plate during victory flag cutscene!
    if (w.boss && w.boss.state === 'defeated') {
      w.boss.animState = renderers.captainCake.getNextState(w.boss.animState, dt);
      w.boss.wobblePhase += dt;
    }

    // --- SIGNATURE POCKET-TO-POLE FLAG ENDING CUTSCENE ---
    if (w.goalCutscene.active) {
      const gc = w.goalCutscene;
      gc.timer += dt;
      gc.phaseTimer += dt;
      const flagRenderer =
        w.levelDef.mode === 'practice'
          ? renderers.flagPractice
          : renderers.flagRegular;
      gc.flagAnimState = flagRenderer.getNextState(gc.flagAnimState, dt);

      const targetStandX = gc.flagX - p.w - 30;
      const targetStandY =
        getGroundSurfaceAt(w.levelDef, targetStandX + p.w / 2) - p.h;

      if (gc.phase === 'approach') {
        p.facing = 'right';
        p.x = approach(p.x, targetStandX, 8, dt);
        p.y = approach(p.y, targetStandY, 10, dt);
        p.animState = heroRenderer.getNextState(
          {...p.animState, currentAction: 'run'},
          dt,
        );
        const arrived = Math.abs(p.x - targetStandX) < 12;
        if ((arrived && gc.phaseTimer >= 0.35) || gc.phaseTimer >= 0.95) {
          gc.phase = 'reach_pocket';
          gc.phaseTimer = 0;
          p.x = targetStandX;
          p.y = targetStandY;
          p.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
          gameAudio.playPowerupChime();
        }
      } else if (gc.phase === 'reach_pocket') {
        p.animState = heroRenderer.getNextState(p.animState, dt);
        if (gc.phaseTimer >= 0.65) {
          gc.phase = 'plant';
          gc.phaseTimer = 0;
          p.animState = {currentAction: 'plant_flag', currentFrame: 0, timer: 0};
          p.squashX = 1.18;
          p.squashY = 0.84;
          if (!gc.poofSpawned) {
            gc.poofSpawned = true;
            spawnPoof(w, gc.flagX, gc.flagGroundY - 36, 1.0);
            gameAudio.playPolePlantTap();
            if (
              w.levelDef.isBossLevel &&
              !defeatVoicePlayedForAttemptRef.current
            ) {
              // Play "Captain Cake Defeated" ONCE right as the pole plants into the ground.
              // Door reveal is NEVER gated on this audio finishing or being unmuted; it starts
              // strictly from the pocket-flag animation finishing below!
              defeatVoicePlayedForAttemptRef.current = true;
              const hasDefeatClip = customAudioManager.hasSlot('captainCakeDefeated');
              if (
                hasDefeatClip &&
                !customAudioManager.isVoiceMuted() &&
                !document.hidden
              ) {
                customAudioManager.playBossVoice('captainCakeDefeated');
              }
            }
            w.shakeTimer = 0.14;
            w.shakeAmp = 4;
          }
          if (w.levelDef.hasBakeryDoor && !gc.doorOpened) {
            gc.doorOpened = true;
            w.bakeryDoorState = 'wiggle_open';
            w.bakeryDoorAnim = {
              currentAction: 'wiggle_open',
              currentFrame: 0,
              timer: 0,
            };
            gameAudio.playTone({
              type: 'sine',
              freq: 392,
              freqTo: 587,
              dur: 0.24,
              gain: 0.12,
            });
            spawnFrostingPop(w, w.levelDef.bakeryDoorX ?? gc.flagX + 120, gc.flagGroundY - 120);
          }
        }
      } else if (gc.phase === 'plant') {
        p.animState = heroRenderer.getNextState(p.animState, dt);
        if (w.levelDef.hasBakeryDoor) {
          w.cakeArmsProgress = clamp(w.cakeArmsProgress + dt * 1.15, 0, 1);
        }
        if (gc.phaseTimer >= 0.42) {
          gc.phase = 'unfurl';
          gc.phaseTimer = 0;
          gameAudio.playPaperFrrrip();
          if (!gc.fanfarePlayed) {
            gc.fanfarePlayed = true;
            gameAudio.playVictoryFanfare();
            spawnGoalConfetti(w, gc.flagX + 8, gc.flagGroundY - 160);
            w.score += getConfig('scorePerGoal') as number;
            addFloatingText(
              w,
              gc.flagX,
              gc.flagGroundY - 210,
              `+${getConfig('scorePerGoal') as number}!`,
              THEME.grassSage,
            );
            syncHudFromWorld(w);
          }
        }
      } else if (gc.phase === 'unfurl') {
        p.animState = heroRenderer.getNextState(p.animState, dt);
        gc.unfurlProgress = clamp(gc.phaseTimer / 0.85, 0, 1);
        if (w.levelDef.hasBakeryDoor) {
          w.cakeArmsProgress = clamp(w.cakeArmsProgress + dt * 1.35, 0, 1);
        }
        if (gc.phaseTimer >= (w.levelDef.hasBakeryDoor ? 2.6 : 1.95)) {
          gc.phase = 'done';
          gc.phaseTimer = 0;
          if (w.levelDef.isBossLevel) {
            // End cutscene so normal full movement & jump controls restore immediately,
            // keep the victory flag standing, and start the 3-step animated pencil door reveal!
            gc.active = false;
            w.victoryFlagPlanted = true;
            if (w.doorReveal.stage === 'hidden') {
              w.doorReveal = {
                ...createInitialDoorReveal(),
                stage: 'drawing_door',
              };
            }
          }
          completeCurrentLevel(w);
        }
      }

      const desiredCam = clamp(
        gc.flagX - canvasWidth * 0.52,
        0,
        Math.max(0, w.levelDef.worldWidth - canvasWidth),
      );
      w.cameraX = approach(w.cameraX, desiredCam, 4.5, dt);
      return;
    }

    // --- READ INPUT (Keyboard active every frame + multi-touch Left/Right/Jump HoldButtons) ---
    const input = inputRef.current;
    const t = touchRef.current;

    const moveRight = Boolean(input.actions.right || t.held.right);
    const moveLeft = Boolean(input.actions.left || t.held.left);
    const moveAxis = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

    const jumpHeld = Boolean(
      input.actions.up ||
        spaceKeyDownRef.current ||
        jumpKeysHeldRef.current.size > 0 ||
        t.held.jump,
    );
    const touchJumpTapDelta =
      (t.taps.jump ?? 0) > lastTouchJumpTapRef.current;
    lastTouchJumpTapRef.current = t.taps.jump ?? 0;

    const jumpJustPressed =
      (jumpHeld && !wasJumpDownRef.current) || touchJumpTapDelta;
    const jumpJustReleased = !jumpHeld && wasJumpDownRef.current;
    wasJumpDownRef.current = jumpHeld;

    const coyoteBase = getConfig('coyoteTimeSec') as number;
    const bufferBase = getConfig('jumpBufferSec') as number;
    const coyoteWindow = t.usingTouch ? coyoteBase + 0.05 : coyoteBase;
    const bufferWindow = t.usingTouch ? bufferBase + 0.05 : bufferBase;

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);
    if (p.superBounceGraceTimer > 0) {
      p.superBounceGraceTimer = Math.max(0, p.superBounceGraceTimer - dt);
    }

    // Tick flour-dusted coating timer, gentle drifting flecks, & final ~0.5s shake-off puff ring
    if (p.flourCoveredTimer > 0) {
      p.flourCoveredTimer = Math.max(0, p.flourCoveredTimer - dt);
      const inSecret = w.secretRoom.active !== 'none';
      const targetParticles = inSecret ? w.secretRoom.particles : w.particles;
      if (p.flourCoveredTimer > FLOUR_SHAKE_WINDOW) {
        // Gentle rate-limited tiny white flour flecks drifting lazily as hero moves/jumps
        p.flourFleckTimer -= dt;
        const moving = Math.abs(p.vx) > 25 || !p.isGrounded;
        if (p.flourFleckTimer <= 0) {
          p.flourFleckTimer = moving ? 0.13 : 0.28;
          if (targetParticles.length < 110) {
            targetParticles.push({
              x: p.x + p.w * (0.2 + Math.random() * 0.6),
              y: p.y + p.h * (0.18 + Math.random() * 0.56),
              vx: -p.vx * 0.12 + (Math.random() - 0.5) * 44,
              vy: -18 - Math.random() * 28,
              size: 4 + Math.random() * 3.8,
              color: Math.random() > 0.35 ? '#ffffff' : '#faf2e1',
              life: 0,
              maxLife: 0.52 + Math.random() * 0.34,
              shape: 'flour',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 2.5,
            });
          }
        }
      } else if (!p.flourShakeBurstDone && p.flourCoveredTimer > 0) {
        // One-shot outward ring of soft white flour puffs at start of final ~0.5s shake-off
        p.flourShakeBurstDone = true;
        spawnFlourShakeRing(
          targetParticles,
          p.x + p.w * 0.5,
          p.y + p.h * 0.52,
        );
      } else if (p.flourCoveredTimer <= 0) {
        clearPlayerFlour(p);
      }
    }

    // --- LEVEL 4 POST-VICTORY EXPLORE: LIVE BAKERY + "STAFF ONLY" DOOR + DRESSING ROOM + WORLD 2 ---
    if (isBossVictoryExplore) {
      const sr = w.secretRoom;
      if (sr.cooldownTimer > 0) sr.cooldownTimer = Math.max(0, sr.cooldownTimer - dt);

      // Keep the planted victory flag gently waving on the bakery floor
      if (w.victoryFlagPlanted) {
        w.goalCutscene.flagAnimState = renderers.flagRegular.getNextState(
          w.goalCutscene.flagAnimState,
          dt,
        );
      }

      // Advance the 3-step animated pencil door reveal strictly off simulation dt
      // (works identically when muted or when no custom MP3 is saved!)
      const dr = w.doorReveal;
      if (dr.stage === 'drawing_door') {
        if (!dr.scratchPlayed) {
          dr.scratchPlayed = true;
          gameAudio.playPencilScratch();
        }
        dr.doorDrawProgress = clamp(
          (Number.isFinite(dr.doorDrawProgress) ? dr.doorDrawProgress : 0) + dt / 1.1,
          0,
          1,
        );
        dr.pencilPhase += dt * 7.5;
        dr.pencilVisible = true;
        // Trace smoothly around the door strictly clamped inside the playable arena
        // so the pencil NEVER pins against the left dashed wall or floor corner!
        const dp = dr.doorDrawProgress;
        let targetX = L4_STAFF_DOOR.x + L4_STAFF_DOOR.w * 0.5;
        let targetY = L4_STAFF_DOOR.y + L4_STAFF_DOOR.h * 0.45;
        if (dp <= 0.36) {
          const tA = dp / 0.36;
          if (tA < 0.35) {
            const u = tA / 0.35;
            targetX = L4_STAFF_DOOR.x + 14;
            targetY = L4_STAFF_DOOR.y + 168 - u * 124;
          } else if (tA < 0.68) {
            const u = (tA - 0.35) / 0.33;
            targetX = L4_STAFF_DOOR.x + 14 + u * (L4_STAFF_DOOR.w - 18);
            targetY = L4_STAFF_DOOR.y + 44 - Math.sin(u * Math.PI) * 44;
          } else {
            const u = (tA - 0.68) / 0.32;
            targetX = L4_STAFF_DOOR.x + L4_STAFF_DOOR.w - 4;
            targetY = L4_STAFF_DOOR.y + 44 + u * 124;
          }
        } else if (dp <= 0.6) {
          const u = (dp - 0.36) / 0.24;
          targetX = L4_STAFF_DOOR.x + 22 + Math.sin(u * Math.PI * 3) * 32 + 28;
          targetY = L4_STAFF_DOOR.y + 56 + u * 110;
        } else if (dp <= 0.72) {
          const a = -Math.PI * 0.5 + ((dp - 0.6) / 0.12) * Math.PI * 2;
          targetX = L4_STAFF_DOOR.x + L4_STAFF_DOOR.w - 22 + Math.cos(a) * 10;
          targetY = L4_STAFF_DOOR.y + 116 + Math.sin(a) * 10;
        } else if (dp <= 0.8) {
          const u = (dp - 0.72) / 0.08;
          targetX = L4_STAFF_DOOR.x + 14;
          targetY = L4_STAFF_DOOR.y + 62 + u * 96;
        } else if (dp <= 0.91) {
          const u = (dp - 0.8) / 0.11;
          targetX = L4_STAFF_DOOR.x + 24 + Math.sin(u * Math.PI * 6) * 18;
          targetY = L4_STAFF_DOOR.y + 40 + u * 128;
        } else {
          const u = (dp - 0.91) / 0.09;
          targetX = L4_STAFF_DOOR.x + L4_STAFF_DOOR.w + 18 + Math.sin(u * Math.PI) * 10;
          targetY = L4_STAFF_DOOR.y + 64 + Math.cos(u * Math.PI * 2) * 8;
        }
        const safeTarget = clampPencilToArena(targetX, targetY);
        const dx = safeTarget.x - dr.pencilX;
        const dy = safeTarget.y - dr.pencilY;
        dr.pencilVx = dx * 12;
        dr.pencilVy = dy * 12;
        // Prevent zero-velocity / trapped-angle stall inside corners
        const speed = Math.hypot(dr.pencilVx, dr.pencilVy);
        if (speed < 18) {
          dr.pencilVx += Math.cos(dr.pencilPhase) * 26;
          dr.pencilVy += Math.sin(dr.pencilPhase) * 22;
        }
        const nextPos = clampPencilToArena(
          dr.pencilX + dr.pencilVx * dt,
          dr.pencilY + dr.pencilVy * dt,
        );
        dr.pencilX = nextPos.x;
        dr.pencilY = nextPos.y;
        dr.pencilAngle = clamp(-0.72 + Math.sin(dr.pencilPhase) * 0.12, -1.05, -0.38);

        if (dr.doorDrawProgress >= 1) {
          dr.stage = 'showing_sign';
          dr.signProgress = 0;
        }
      } else if (dr.stage === 'showing_sign') {
        if (!dr.signPopPlayed) {
          dr.signPopPlayed = true;
          gameAudio.playTone({
            type: 'triangle',
            freq: 440,
            freqTo: 690,
            dur: 0.14,
            gain: 0.085,
          });
        }
        dr.signProgress = clamp(dr.signProgress + dt / 0.52, 0, 1);
        dr.pencilVisible = dr.signProgress < 0.55;
        const signTip = clampPencilToArena(
          L4_STAFF_DOOR.x + L4_STAFF_DOOR.w * 0.5 + 4,
          L4_STAFF_DOOR.y - 46 - dr.signProgress * 16,
        );
        dr.pencilX = signTip.x;
        dr.pencilY = signTip.y;
        dr.pencilVx = 0;
        dr.pencilVy = -30;
        dr.pencilAngle = -0.68;
        if (dr.signProgress >= 1) {
          dr.stage = 'opening_door';
          dr.openProgress = 0;
          dr.pencilVisible = false;
          dr.pencilVx = 0;
          dr.pencilVy = 0;
        }
      } else if (dr.stage === 'opening_door') {
        dr.pencilVisible = false;
        dr.pencilVx = 0;
        dr.pencilVy = 0;
        if (!dr.creakPlayed) {
          dr.creakPlayed = true;
          gameAudio.playDoorUnlockCreak();
        }
        dr.openProgress = clamp(dr.openProgress + dt / 0.75, 0, 1);
        if (dr.openProgress >= 1) {
          dr.stage = 'open';
          w.staffDoorOpen = true;
          setHudStaffDoorOpen(true);
          if (!dr.openSparkled) {
            dr.openSparkled = true;
            spawnStarBurst(
              w,
              L4_STAFF_DOOR.x + L4_STAFF_DOOR.w * 0.5,
              L4_STAFF_DOOR.y + L4_STAFF_DOOR.h * 0.45,
            );
          }
        }
      } else {
        dr.pencilVisible = false;
      }

      if (sr.active === 'dressing_room') {
        sr.timer += dt;
        tickSecretRoomParticles(sr, dt);

        // --- MIRROR JUMP-IN WATER-RIPPLE TRANSITION (~1.35s, movement frozen!) ---
        if (sr.mirrorPortalState === 'rippling') {
          sr.mirrorRippleTimer += dt;
          p.vx = 0;
          p.vy = 0;
          p.animState = heroRenderer.getNextState(
            {...p.animState, currentAction: 'jump'},
            dt,
          );
          if (sr.mirrorRippleTimer >= MIRROR_RIPPLE_DURATION) {
            // Captain Cake's Dressing Room mirror MUST ALWAYS enter 'world2_level1' (City Entrance)!
            enterWorld2Stage('world2_level1');
          }
          return;
        }

        for (let i = 0; i < sr.candleLitTimers.length; i++) {
          if (sr.candleLitTimers[i] > 0) sr.candleLitTimers[i] = Math.max(0, sr.candleLitTimers[i] - dt);
        }
        if (sr.portraitGrinTimer > 0) sr.portraitGrinTimer = Math.max(0, sr.portraitGrinTimer - dt);
        if (sr.portraitCooldown > 0) sr.portraitCooldown = Math.max(0, sr.portraitCooldown - dt);

        stepSecretRoomHero(
          w,
          heroRenderer,
          moveAxis,
          jumpJustPressed,
          jumpJustReleased,
          coyoteWindow,
          bufferWindow,
          dt,
          {
            left: L4_DRESSING_ROOM.innerLeft,
            right: L4_DRESSING_ROOM.innerRight,
            ceilingY: L4_DRESSING_ROOM.ceilingY,
            floorY: L4_DRESSING_ROOM.floorY,
          },
          [
            {
              x: L4_DRESSING_ROOM.tableRect.x,
              y: L4_DRESSING_ROOM.tableRect.y,
              w: L4_DRESSING_ROOM.tableRect.w,
            },
          ],
        );

        const pCenterX = p.x + p.w * 0.5;
        // Pass spare striped birthday candles -> twinkle & wiggle!
        for (let i = 0; i < L4_DRESSING_ROOM.candles.length; i++) {
          const cx = L4_DRESSING_ROOM.candles[i];
          if (Math.abs(pCenterX - cx) < 28 && p.y + p.h > L4_DRESSING_ROOM.floorY - 125) {
            if (sr.candleLitTimers[i] <= 0.1) {
              sr.candleLitTimers[i] = 1.6;
              gameAudio.playCandleTwinkle();
              spawnSecretSparkles(sr, cx, L4_DRESSING_ROOM.floorY - 96, ['#ffe15c', '#fff6cc', '#f7b2c9'], 5);
            }
          }
        }

        // Walk or hop beneath Captain Cake's silly portrait -> goofy grin & eye wobble!
        const pr = L4_DRESSING_ROOM.portraitRect;
        if (
          pCenterX >= pr.x - 12 &&
          pCenterX <= pr.x + pr.w + 12 &&
          sr.portraitCooldown <= 0
        ) {
          sr.portraitGrinTimer = 1.9;
          sr.portraitCooldown = 2.6;
          gameAudio.playPortraitGiggle();
          spawnSecretSparkles(sr, pr.x + pr.w * 0.5, pr.y + 42, ['#f7c948', '#f7b2c9'], 6);
        }

        // Collect folded Crown Flag!
        if (
          !w.hasCrownFlag &&
          rectsOverlap(
            p.x,
            p.y,
            p.w,
            p.h,
            L4_DRESSING_ROOM.flagX - 42,
            L4_DRESSING_ROOM.flagY - 40,
            84,
            82,
          )
        ) {
          w.hasCrownFlag = true;
          w.score += getConfig('scorePerStar') as number;
          recordSecretFlag('crown');
          gameAudio.playPowerupChime();
          gameAudio.playStarTing(2);
          spawnSecretSparkles(
            sr,
            L4_DRESSING_ROOM.flagX,
            L4_DRESSING_ROOM.flagY,
            ['#f7c948', '#f7b2c9', '#fff4c2'],
            20,
          );
          sr.texts.push({
            x: L4_DRESSING_ROOM.flagX,
            y: L4_DRESSING_ROOM.flagY - 54,
            vy: -54,
            text: 'Crown Flag!',
            color: '#c48300',
            life: 0,
            maxLife: 1.5,
          });
          syncHudFromWorld(w);
        }

        // Activate Vanity Mirror portal once Crown Flag is collected (or already saved in localStorage)!
        if (
          sr.mirrorPortalState === 'inactive' &&
          (w.hasCrownFlag || secretFlagsRef.current.crown)
        ) {
          sr.mirrorPortalState = 'ready';
          spawnSecretSparkles(
            sr,
            L4_VANITY_MIRROR.x + L4_VANITY_MIRROR.w * 0.5,
            L4_VANITY_MIRROR.y + L4_VANITY_MIRROR.h * 0.5,
            ['#8fd1ea', '#ffe588', '#ffffff'],
            14,
          );
        }

        // Track gentle proximity shimmer cue when hero stands near the active mirror
        const mCx = L4_VANITY_MIRROR.x + L4_VANITY_MIRROR.w * 0.5;
        const mDist = Math.abs(pCenterX - mCx);
        const targetProx =
          sr.mirrorPortalState === 'ready'
            ? clamp(1 - (mDist - 85) / 140, 0, 1)
            : 0;
        sr.mirrorProximity = approach(sr.mirrorProximity, targetProx, 10, dt);

        // Generous jump-in trigger into the active Vanity Mirror glass pane (keyboard & iPad touch!)
        if (
          sr.mirrorPortalState === 'ready' &&
          (!p.isGrounded || jumpJustPressed) &&
          rectsOverlap(
            p.x,
            p.y,
            p.w,
            p.h,
            L4_VANITY_MIRROR.x - 18,
            L4_VANITY_MIRROR.y - 12,
            L4_VANITY_MIRROR.w + 36,
            L4_VANITY_MIRROR.h + 34,
          )
        ) {
          sr.mirrorPortalState = 'rippling';
          sr.mirrorRippleTimer = 0;
          sr.mirrorDiveStartX = p.x + p.w * 0.5;
          sr.mirrorDiveStartY = p.y + p.h * 0.5;
          p.vx = 0;
          p.vy = 0;
          p.animState = {currentAction: 'jump', currentFrame: 0, timer: 0};
          gameAudio.playMirrorRipple();
          spawnSecretSparkles(
            sr,
            L4_VANITY_MIRROR.x + L4_VANITY_MIRROR.w * 0.5,
            L4_VANITY_MIRROR.y + L4_VANITY_MIRROR.h * 0.5,
            ['#6ab7e0', '#ffffff', '#f7c948'],
            18,
          );
          setHudMirrorRippling(true);
          return;
        }

        // Walk back out left door -> returns smoothly to Victory bakery view (never replays defeat line!)
        if (sr.timer > 0.4 && p.x <= L4_DRESSING_ROOM.innerLeft + 6 && moveLeft) {
          sr.active = 'none';
          sr.cooldownTimer = 1.0;
          sr.particles = [];
          sr.texts = [];
          p.x = L4_STAFF_DOOR.x + L4_STAFF_DOOR.w + 18;
          p.y = w.levelDef.groundY - p.h;
          p.vx = 0;
          p.vy = 0;
          p.facing = 'right';
          gameAudio.playSecretWhoosh();
          setHudMirrorRippling(false);
          setHudWorld2Arrival(false);
          setHudInDressingRoom(false);
        }
        return;
      }

      // Free walking/jumping in the live bakery Victory arena so players can walk right into "Staff Only"!
      stepSecretRoomHero(
        w,
        heroRenderer,
        moveAxis,
        jumpJustPressed,
        jumpJustReleased,
        coyoteWindow,
        bufferWindow,
        dt,
        {
          left: w.levelDef.arenaLeftX ?? 96,
          right: w.levelDef.arenaRightX ?? 1280,
          ceilingY: 160,
          floorY: w.levelDef.groundY,
        },
        [],
        'ground',
        jumpHeld,
      );
      // Allow picking up Level 4's Golden Sketch Pencil after defeating Captain Cake too!
      if (
        w.goldenPencil &&
        !w.goldenPencil.collected &&
        rectsOverlap(
          p.x,
          p.y,
          p.w,
          p.h,
          w.goldenPencil.x - 34,
          w.goldenPencil.y - 34,
          68,
          68,
        )
      ) {
        w.goldenPencil.collected = true;
        w.goldenPencil.alreadyFound = true;
        handleGoldenPencilCollected(
          w,
          getWorld1RewardLevelId(w.levelDef.mode, w.levelDef.regularIndex),
          w.goldenPencil.x,
          w.goldenPencil.y,
        );
      }
      stepSceneRewards(w, dt, () => w.levelDef.groundY);
      if (
        w.doorReveal.stage === 'open' &&
        w.staffDoorOpen &&
        sr.cooldownTimer <= 0 &&
        rectsOverlap(
          p.x,
          p.y,
          p.w,
          p.h,
          L4_STAFF_DOOR.x,
          L4_STAFF_DOOR.y,
          L4_STAFF_DOOR.w - 6,
          L4_STAFF_DOOR.h,
        )
      ) {
        enterDressingRoomFromVictory();
      }
      return;
    }

    // --- LEVELS 1 & 3 SECRET ROOMS: FIREFLY HOLLOW & MIDNIGHT PANTRY ---
    // Outside enemies are completely paused while inside a secret room!
    const sr = w.secretRoom;
    if (sr.cooldownTimer > 0) sr.cooldownTimer = Math.max(0, sr.cooldownTimer - dt);

    if (sr.active === 'firefly_hollow') {
      sr.timer += dt;
      tickSecretRoomParticles(sr, dt);

      stepSecretRoomHero(
        w,
        heroRenderer,
        moveAxis,
        jumpJustPressed,
        jumpJustReleased,
        coyoteWindow,
        bufferWindow,
        dt,
        {
          left: L1_FIREFLY_ROOM.innerLeft,
          right: L1_FIREFLY_ROOM.innerRight,
          ceilingY: L1_FIREFLY_ROOM.ceilingY,
          floorY: L1_FIREFLY_ROOM.floorY,
        },
        L1_FIREFLY_ROOM.stones,
      );

      // Light up Fireflies 1 -> 2 -> 3 across stepping stones!
      const pCx = p.x + p.w * 0.5;
      const pCy = p.y + p.h * 0.5;
      for (let i = 0; i < L1_FIREFLY_ROOM.fireflies.length; i++) {
        if (sr.litFireflies[i]) continue;
        const f = L1_FIREFLY_ROOM.fireflies[i];
        if (Math.hypot(pCx - f.x, pCy - f.y) < 92) {
          sr.litFireflies[i] = true;
          gameAudio.playFireflyChime(i);
          spawnSecretSparkles(sr, f.x, f.y, ['#ffe15c', '#fff6cc', '#b8e094'], 10);
          sr.texts.push({
            x: f.x,
            y: f.y - 34,
            vy: -48,
            text: i === 2 ? 'Glow!' : 'Twinkle!',
            color: '#ffe15c',
            life: 0,
            maxLife: 0.9,
          });
        }
      }

      // Collect folded Firefly Flag!
      if (
        !w.hasFireflyFlag &&
        rectsOverlap(
          p.x,
          p.y,
          p.w,
          p.h,
          L1_FIREFLY_ROOM.flagX - 42,
          L1_FIREFLY_ROOM.flagY - 40,
          84,
          82,
        )
      ) {
        w.hasFireflyFlag = true;
        w.score += getConfig('scorePerStar') as number;
        recordSecretFlag('firefly');
        gameAudio.playPowerupChime();
        gameAudio.playFireflyChime(2);
        spawnSecretSparkles(
          sr,
          L1_FIREFLY_ROOM.flagX,
          L1_FIREFLY_ROOM.flagY,
          ['#ffe15c', '#fff6cc', '#a4e0b8'],
          20,
        );
        sr.texts.push({
          x: L1_FIREFLY_ROOM.flagX,
          y: L1_FIREFLY_ROOM.flagY - 52,
          vy: -52,
          text: 'Firefly Flag!',
          color: '#ffe15c',
          life: 0,
          maxLife: 1.45,
        });
        syncHudFromWorld(w);
      }

      // Exit ladder/arch on far right -> safely onto the FAR creek bank!
      if (
        sr.timer > 0.45 &&
        pCx >= L1_FIREFLY_ROOM.exitX - 24 &&
        p.y + p.h <= L1_FIREFLY_ROOM.exitY + 12
      ) {
        sr.active = 'none';
        sr.cooldownTimer = 1.25;
        sr.particles = [];
        sr.texts = [];
        p.x = L1_HOLLOW_ENTRANCE.farBankExitX;
        p.y = w.levelDef.groundY - p.h;
        p.vx = 0;
        p.vy = 0;
        p.facing = 'right';
        p.isGrounded = true;
        p.invulnTimer = Math.max(p.invulnTimer, 1.15);
        w.cameraX = clamp(p.x - canvasWidth * 0.35, 0, Math.max(0, w.levelDef.worldWidth - canvasWidth));
        gameAudio.playSecretWhoosh();
        addFloatingText(w, p.x + p.w * 0.5, p.y - 24, 'Far bank!', '#b87a00');
        return;
      }

      // Optional left-arch back-out onto the left creek bank
      if (sr.timer > 0.45 && p.x <= L1_FIREFLY_ROOM.innerLeft + 6 && moveLeft) {
        sr.active = 'none';
        sr.cooldownTimer = 1.25;
        sr.particles = [];
        sr.texts = [];
        p.x = L1_HOLLOW_ENTRANCE.leftBankExitX;
        p.y = w.levelDef.groundY - p.h;
        p.vx = 0;
        p.vy = 0;
        p.facing = 'left';
        p.isGrounded = true;
        w.cameraX = clamp(p.x - canvasWidth * 0.45, 0, Math.max(0, w.levelDef.worldWidth - canvasWidth));
        gameAudio.playSecretWhoosh();
      }
      return;
    }

    if (sr.active === 'midnight_pantry') {
      sr.timer += dt;
      tickSecretRoomParticles(sr, dt);

      // Update vertical rising dough platform
      const dDef = L3_PANTRY_ROOM.dough;
      const oldDoughY = sr.doughY;
      sr.doughY += sr.doughDir * dDef.speed * dt;
      if (sr.doughY <= dDef.minY) {
        sr.doughY = dDef.minY;
        sr.doughDir = 1;
      } else if (sr.doughY >= dDef.maxY) {
        sr.doughY = dDef.maxY;
        sr.doughDir = -1;
      }
      const doughDy = sr.doughY - oldDoughY;

      // Spring-update cookie tin squish/bounce
      for (let i = 0; i < L3_PANTRY_ROOM.cookieTins.length; i++) {
        if (sr.tinCooldowns[i] > 0) sr.tinCooldowns[i] = Math.max(0, sr.tinCooldowns[i] - dt);
        const f = (0 - sr.tinSquish[i]) * 180 - sr.tinSquishVel[i] * 14;
        sr.tinSquishVel[i] += f * dt;
        sr.tinSquish[i] += sr.tinSquishVel[i] * dt;
      }

      const pantryPlatforms = [
        {
          x: L3_PANTRY_ROOM.startShelf.x,
          y: L3_PANTRY_ROOM.startShelf.y,
          w: L3_PANTRY_ROOM.startShelf.w,
        },
        {
          x: L3_PANTRY_ROOM.finalShelf.x,
          y: L3_PANTRY_ROOM.finalShelf.y,
          w: L3_PANTRY_ROOM.finalShelf.w,
        },
        {
          x: dDef.x,
          y: sr.doughY,
          w: dDef.w,
          deltaY: doughDy,
        },
        ...L3_PANTRY_ROOM.cookieTins.map((tin, idx) => ({
          x: tin.x,
          y: tin.y,
          w: tin.w,
          onLand: () => {
            sr.tinSquishVel[idx] = 210;
            if (sr.tinCooldowns[idx] <= 0) {
              sr.tinCooldowns[idx] = 0.25;
              gameAudio.playCookieTinNote(idx);
              spawnSecretSparkles(sr, tin.x + tin.w * 0.5, tin.y, [tin.color, '#fff6cc'], 6);
            }
          },
        })),
      ];

      stepSecretRoomHero(
        w,
        heroRenderer,
        moveAxis,
        jumpJustPressed,
        jumpJustReleased,
        coyoteWindow,
        bufferWindow,
        dt,
        {
          left: L3_PANTRY_ROOM.innerLeft,
          right: L3_PANTRY_ROOM.innerRight,
          ceilingY: L3_PANTRY_ROOM.ceilingY,
          floorY: L3_PANTRY_ROOM.floorY,
        },
        pantryPlatforms,
      );

      // Collect folded Flour-Sack Flag!
      if (
        !w.hasFlourSackFlag &&
        rectsOverlap(
          p.x,
          p.y,
          p.w,
          p.h,
          L3_PANTRY_ROOM.flagX - 42,
          L3_PANTRY_ROOM.flagY - 40,
          84,
          82,
        )
      ) {
        w.hasFlourSackFlag = true;
        w.score += getConfig('scorePerStar') as number;
        recordSecretFlag('flourSack');
        gameAudio.playPowerupChime();
        gameAudio.playCookieTinNote(3);
        spawnSecretSparkles(
          sr,
          L3_PANTRY_ROOM.flagX,
          L3_PANTRY_ROOM.flagY,
          ['#fff8ea', '#f5e4c3', '#e08977'],
          20,
        );
        sr.texts.push({
          x: L3_PANTRY_ROOM.flagX,
          y: L3_PANTRY_ROOM.flagY - 52,
          vy: -52,
          text: 'Flour-Sack Flag!',
          color: '#f5e4c3',
          life: 0,
          maxLife: 1.45,
        });
        syncHudFromWorld(w);
      }

      // Exit flour-elevator chute on high shelf -> safely beside the Flour Mill!
      const pCx = p.x + p.w * 0.5;
      if (
        (sr.timer > 0.45 &&
          pCx >= L3_PANTRY_ROOM.exitX - 24 &&
          p.y + p.h <= L3_PANTRY_ROOM.exitY + 14) ||
        (sr.timer > 0.45 && p.x <= L3_PANTRY_ROOM.innerLeft + 6 && moveLeft)
      ) {
        sr.active = 'none';
        sr.cooldownTimer = 1.25;
        sr.particles = [];
        sr.texts = [];
        p.x = L3_FLOUR_CHUTE.returnX;
        p.y = w.levelDef.groundY - p.h;
        p.vx = 0;
        p.vy = 0;
        p.facing = 'right';
        p.isGrounded = true;
        p.invulnTimer = Math.max(p.invulnTimer, 1.15);
        w.cameraX = clamp(p.x - canvasWidth * 0.35, 0, Math.max(0, w.levelDef.worldWidth - canvasWidth));
        gameAudio.playSecretWhoosh();
        addFloatingText(w, p.x + p.w * 0.5, p.y - 24, 'Flour Mill!', '#9c6e42');
      }
      return;
    }

    // --- LEVEL 2 OPTIONAL DISCOVERY: COZY TREEHOUSE HOLLOW & TRUNK SLIDE ---
    const th = w.treehouse;
    if (th.cooldownTimer > 0) {
      th.cooldownTimer = Math.max(0, th.cooldownTimer - dt);
    }
    if (w.levelDef.regularIndex === 2 && th.mode !== 'none') {
      // Tick treehouse-local particles & floating texts
      for (let i = th.particles.length - 1; i >= 0; i--) {
        const pt = th.particles[i];
        pt.life += dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 260 * dt;
        pt.rotation += pt.vRot * dt;
        if (pt.life >= pt.maxLife) th.particles.splice(i, 1);
      }
      for (let i = th.texts.length - 1; i >= 0; i--) {
        const tx = th.texts[i];
        tx.life += dt;
        tx.y += tx.vy * dt;
        tx.vy *= 0.94;
        if (tx.life >= tx.maxLife) th.texts.splice(i, 1);
      }

      if (th.mode === 'entering') {
        th.timer += dt;
        if (th.timer >= 0.36) {
          th.mode = 'inside';
          th.timer = 0;
          th.hatchOpenProgress = w.hasAppleFlag ? 1 : 0;
          p.x = L2_TREEHOUSE_ROOM.innerLeft + 88;
          p.y = L2_TREEHOUSE_ROOM.floorY - p.h;
          p.vx = 0;
          p.vy = 0;
          p.facing = 'right';
          p.isGrounded = true;
          p.coyoteTimer = 0;
          p.jumpBufferTimer = 0;
          p.hurtTimer = 0;
          p.squashX = 1.16;
          p.squashY = 0.86;
          p.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
        }
        return;
      }

      if (th.mode === 'inside') {
        th.timer += dt;
        if (w.hasAppleFlag && th.hatchOpenProgress < 1) {
          th.hatchOpenProgress = Math.min(1, th.hatchOpenProgress + dt * 2.8);
        }

        // Full normal horizontal movement & jump physics inside the treehouse
        const maxSpeed = getConfig('playerMaxSpeedX') as number;
        const groundAccel = getConfig('groundAccel') as number;
        const groundDecel = getConfig('groundDecel') as number;
        const skidDecel = getConfig('skidDecel') as number;
        const airAccel = getConfig('airAccel') as number;
        const airDecel = getConfig('airDecel') as number;

        if (p.isGrounded) p.coyoteTimer = 0;
        else p.coyoteTimer += dt;
        if (jumpJustPressed) p.jumpBufferTimer = bufferWindow;
        else if (p.jumpBufferTimer > 0) p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

        if (Math.abs(moveAxis) > 0.01) {
          const targetVx = moveAxis * maxSpeed;
          const reversing =
            p.isGrounded && Math.sign(moveAxis) !== Math.sign(p.vx) && Math.abs(p.vx) > 65;
          const accel = reversing ? skidDecel : p.isGrounded ? groundAccel : airAccel;
          if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
          else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
          p.facing = moveAxis > 0 ? 'right' : 'left';
        } else {
          const decel = p.isGrounded ? groundDecel : airDecel;
          if (Math.abs(p.vx) <= decel * dt) p.vx = 0;
          else p.vx -= Math.sign(p.vx) * decel * dt;
        }

        if (p.jumpBufferTimer > 0 && p.coyoteTimer <= coyoteWindow) {
          p.vy = getConfig('playerJumpForce') as number;
          p.isGrounded = false;
          p.coyoteTimer = coyoteWindow + 1;
          p.jumpBufferTimer = 0;
          p.squashX = 0.8;
          p.squashY = 1.24;
          gameAudio.playJumpFwip();
          playJumpWhoosh();
        }
        if (jumpJustReleased && p.vy < -140) {
          p.vy *= getConfig('jumpCutMultiplier') as number;
        }

        const apexThreshold = getConfig('apexThreshold') as number;
        let grav = getConfig('gravityFalling') as number;
        if (p.vy < 0) {
          grav = Math.abs(p.vy) < apexThreshold
            ? (getConfig('gravityApex') as number)
            : (getConfig('gravityRising') as number);
        } else if (Math.abs(p.vy) < apexThreshold) {
          grav = getConfig('gravityApex') as number;
        }
        p.vy = Math.min(getConfig('maxFallSpeed') as number, p.vy + grav * dt);

        const wasGrounded = p.isGrounded;
        const prevVyTree = p.vy;
        p.x = clamp(
          p.x + p.vx * dt,
          L2_TREEHOUSE_ROOM.innerLeft,
          L2_TREEHOUSE_ROOM.innerRight - p.w,
        );
        p.y += p.vy * dt;
        if (p.y < L2_TREEHOUSE_ROOM.ceilingY + 18) {
          p.y = L2_TREEHOUSE_ROOM.ceilingY + 18;
          p.vy = Math.max(0, p.vy);
        }
        if (p.y + p.h >= L2_TREEHOUSE_ROOM.floorY) {
          if (!wasGrounded && prevVyTree > 160) {
            p.squashX = 1.22;
            p.squashY = 0.8;
            playLandingThud('wood');
          }
          p.y = L2_TREEHOUSE_ROOM.floorY - p.h;
          p.vy = 0;
          p.isGrounded = true;
        } else {
          p.isGrounded = false;
        }

        // Update hero animation
        const nextAct = !p.isGrounded ? 'jump' : Math.abs(p.vx) > 22 ? 'run' : 'idle';
        if (p.animState.currentAction !== nextAct) {
          p.animState = {currentAction: nextAct, currentFrame: 0, timer: 0};
        }
        p.animState = heroRenderer.getNextState(p.animState, dt);

        // Collect folded pocket Apple Flag!
        if (
          !w.hasAppleFlag &&
          rectsOverlap(
            p.x,
            p.y,
            p.w,
            p.h,
            L2_TREEHOUSE_ROOM.flagX - 42,
            L2_TREEHOUSE_ROOM.flagY - 40,
            84,
            82,
          )
        ) {
          w.hasAppleFlag = true;
          recordSecretFlag('apple');
          th.hatchOpenProgress = 0.08;
          w.score += getConfig('scorePerStar') as number;
          gameAudio.playPowerupChime();
          gameAudio.playStarTing(2);
          // Pencil sparkle celebration burst!
          for (let i = 0; i < 18; i++) {
            const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
            const spd = 95 + Math.random() * 145;
            th.particles.push({
              x: L2_TREEHOUSE_ROOM.flagX,
              y: L2_TREEHOUSE_ROOM.flagY,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 60,
              size: 6 + Math.random() * 5,
              color: i % 3 === 0 ? '#df453b' : i % 3 === 1 ? THEME.starGold : '#fff4c2',
              life: 0,
              maxLife: 0.72 + Math.random() * 0.28,
              shape: i % 2 === 0 ? 'spark' : 'confetti',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 7,
            });
          }
          // Cute dust puffs popping as the wooden trapdoor unlatches!
          for (let i = 0; i < 8; i++) {
            th.particles.push({
              x: L2_TREEHOUSE_ROOM.hatchX + 18 + i * 17,
              y: L2_TREEHOUSE_ROOM.floorY,
              vx: (Math.random() - 0.5) * 90,
              vy: -60 - Math.random() * 85,
              size: 6 + Math.random() * 4,
              color: '#d4c3a6',
              life: 0,
              maxLife: 0.52,
              shape: 'dot',
              rotation: 0,
              vRot: 0,
            });
          }
          th.texts.push({
            x: L2_TREEHOUSE_ROOM.flagX,
            y: L2_TREEHOUSE_ROOM.flagY - 54,
            vy: -54,
            text: 'Apple Flag!',
            color: '#df453b',
            life: 0,
            maxLife: 1.35,
          });
          syncHudFromWorld(w);
        }

        // Step onto the open wooden slide hatch -> joyful curving trunk slide!
        const pCenterX = p.x + p.w * 0.5;
        if (
          w.hasAppleFlag &&
          th.hatchOpenProgress > 0.35 &&
          pCenterX >= L2_TREEHOUSE_ROOM.hatchX + 42 &&
          p.y + p.h >= L2_TREEHOUSE_ROOM.floorY - 32
        ) {
          th.mode = 'sliding';
          th.slideProgress = 0;
          th.timer = 0;
          p.facing = 'right';
          p.vx = 0;
          p.vy = 0;
          p.animState = {currentAction: 'jump', currentFrame: 0, timer: 0};
          gameAudio.playPaperFrrrip();
          gameAudio.playTone({
            type: 'sine',
            freq: 520,
            freqTo: 240,
            dur: 0.45,
            gain: 0.08,
          });
          return;
        }

        // Optional left-arch back-out (no softlock if player decides not to grab the flag yet!)
        if (
          th.timer > 0.45 &&
          p.x <= L2_TREEHOUSE_ROOM.innerLeft + 4 &&
          moveLeft
        ) {
          th.mode = 'none';
          th.cooldownTimer = 1.25;
          th.particles = [];
          th.texts = [];
          p.x = L2_HOLLOW.centerX - p.w * 0.5;
          p.y = L2_HOLLOW.returnCloudY - p.h;
          p.vx = -120;
          p.vy = -210;
          p.isGrounded = false;
          p.facing = 'left';
          gameAudio.playJumpFwip();
        }
        return;
      }

      if (th.mode === 'sliding') {
        th.timer += dt;
        th.slideProgress = clamp(th.slideProgress + dt / 1.32, 0, 1);
        p.animState = heroRenderer.getNextState(
          {...p.animState, currentAction: 'jump'},
          dt,
        );
        if (th.slideProgress >= 1) {
          const exitGy = getLevel2HillY(L2_HOLLOW.slideExitX);
          p.x = L2_HOLLOW.slideExitX - p.w * 0.5;
          p.y = exitGy - p.h - 28;
          p.vx = 185;
          p.vy = -290;
          p.facing = 'right';
          p.isGrounded = false;
          p.invulnTimer = Math.max(p.invulnTimer, 1.15);
          p.squashX = 0.82;
          p.squashY = 1.2;
          spawnPoof(w, L2_HOLLOW.slideExitX, exitGy - 26, 0.9);
          gameAudio.playJumpLandingThud();
          addFloatingText(w, L2_HOLLOW.slideExitX, exitGy - 108, 'Ta-da!', '#df453b');
          w.cameraX = clamp(
            p.x - canvasWidth * 0.38,
            0,
            Math.max(0, w.levelDef.worldWidth - canvasWidth),
          );
          th.mode = 'none';
          th.cooldownTimer = 1.3;
          th.particles = [];
          th.texts = [];
        }
        return;
      }
    }

    if (p.isGrounded) {
      p.coyoteTimer = 0;
    } else {
      p.coyoteTimer += dt;
    }
    if (jumpJustPressed) {
      p.jumpBufferTimer = bufferWindow;
    } else if (p.jumpBufferTimer > 0) {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    // Horizontal movement with subtle Phase 3 character traits (balanced for both heroes!)
    const traits = HERO_TRAITS[w.hero];
    const maxSpeed = (getConfig('playerMaxSpeedX') as number) * traits.maxSpeedMult;
    const groundAccel = (getConfig('groundAccel') as number) * traits.turnAccelMult;
    const groundDecel = (getConfig('groundDecel') as number) * traits.turnAccelMult;
    const skidDecel = (getConfig('skidDecel') as number) * traits.turnAccelMult;
    const airAccel = getConfig('airAccel') as number;
    const airDecel = getConfig('airDecel') as number;

    if (p.hurtTimer <= 0) {
      if (Math.abs(moveAxis) > 0.01) {
        const targetVx = moveAxis * maxSpeed;
        const reversing =
          p.isGrounded &&
          Math.sign(moveAxis) !== Math.sign(p.vx) &&
          Math.abs(p.vx) > 65;
        const accel = reversing
          ? skidDecel
          : p.isGrounded
            ? groundAccel
            : airAccel;
        if (p.vx < targetVx) {
          p.vx = Math.min(targetVx, p.vx + accel * dt);
        } else if (p.vx > targetVx) {
          p.vx = Math.max(targetVx, p.vx - accel * dt);
        }
        p.facing = moveAxis > 0 ? 'right' : 'left';
      } else {
        const decel = p.isGrounded ? groundDecel : airDecel;
        if (Math.abs(p.vx) <= decel * dt) {
          p.vx = 0;
        } else {
          p.vx -= Math.sign(p.vx) * decel * dt;
        }
      }
    }

    // Execute Jump
    if (
      p.jumpBufferTimer > 0 &&
      p.coyoteTimer <= coyoteWindow &&
      p.hurtTimer <= 0.15
    ) {
      p.vy = getConfig('playerJumpForce') as number;
      p.isGrounded = false;
      p.coyoteTimer = coyoteWindow + 1;
      p.jumpBufferTimer = 0;
      p.squashX = 0.8;
      p.squashY = 1.24;
      gameAudio.playJumpFwip();
      playJumpWhoosh();
      for (let i = 0; i < 4; i++) {
        w.particles.push({
          x: p.x + p.w * (0.2 + i * 0.2),
          y: p.y + p.h,
          vx: (i - 1.5) * 45,
          vy: -20 - Math.random() * 35,
          size: 4 + Math.random() * 3,
          color: '#b5aa98',
          life: 0,
          maxLife: 0.3,
          shape: 'dot',
          rotation: 0,
          vRot: 0,
        });
      }
    }

    if (jumpJustReleased && p.vy < -140 && p.superBounceGraceTimer <= 0) {
      p.vy *= getConfig('jumpCutMultiplier') as number;
    }

    const apexThreshold = getConfig('apexThreshold') as number;
    let grav = getConfig('gravityFalling') as number;
    if (p.vy < 0) {
      grav =
        Math.abs(p.vy) < apexThreshold
          ? (getConfig('gravityApex') as number)
          : (getConfig('gravityRising') as number);
    } else if (Math.abs(p.vy) < apexThreshold) {
      grav = getConfig('gravityApex') as number;
    } else if (jumpHeld) {
      grav = (getConfig('gravityFalling') as number) * traits.fallHoldGravityMult;
    }
    p.vy = Math.min(getConfig('maxFallSpeed') as number, p.vy + grav * dt);

    const prevBottom = p.y + p.h;
    const wasGrounded = p.isGrounded;
    const prevVyMain = p.vy;

    // Update X & clamp to world or bakery arena walls
    p.x += p.vx * dt;
    const leftBound = w.levelDef.arenaLeftX ?? 8;
    const rightBound = (w.levelDef.arenaRightX ?? w.levelDef.worldWidth - 8) - p.w;
    if (p.x < leftBound) {
      p.x = leftBound;
      p.vx = Math.max(0, p.vx);
    } else if (p.x > rightBound) {
      p.x = rightBound;
      p.vx = Math.min(0, p.vx);
    }

    // Update Y & resolve ground / rolling hills / water dips / elevated steps / props / clouds
    p.y += p.vy * dt;
    p.isGrounded = false;
    let onFloor = false;

    // 1. Check elevated steps / ground terraces first (one-way forgiving top landing)
    if (!w.levelDef.isRollingHills && p.vy >= 0) {
      for (const plat of w.groundPlatforms) {
        if (plat.y >= w.levelDef.groundY - 4) continue;
        const withinX = p.x + p.w - 6 > plat.x && p.x + 6 < plat.x + plat.w;
        const crossingTop = prevBottom <= plat.y + 24 && p.y + p.h >= plat.y;
        if (withinX && crossingTop) {
          p.y = plat.y - p.h;
          if (!wasGrounded && prevVyMain > 160) {
            p.squashX = 1.22;
            p.squashY = 0.8;
            spawnPotatoLandingDustMain(w, p.x + p.w * 0.5, plat.y);
            playLandingThud('ground');
          }
          p.vy = 0;
          p.isGrounded = true;
          onFloor = true;
          break;
        }
      }
    }

    // 2. Check dynamic/procedural platforms (bridge, branch, bouncy leaf, flour sack, conveyor, rising dough)
    if (p.vy >= 0 && !p.isGrounded) {
      for (const pr of w.props) {
        const withinX = p.x + p.w - 8 > pr.x && p.x + 8 < pr.x + pr.w;
        const doughDy = doughDeltas.get(pr.id) ?? 0;
        const tol =
          pr.kind === 'rising_dough'
            ? 24 + Math.max(0, -doughDy)
            : pr.kind === 'bouncy_leaf'
              ? 28
              : 20;
        const crossingTop = prevBottom <= pr.y + tol && p.y + p.h >= pr.y - (pr.kind === 'rising_dough' ? Math.abs(doughDy) + 6 : 0);
        if (!withinX || !crossingTop) continue;

        if (pr.kind === 'bouncy_leaf') {
          p.y = pr.y - p.h;
          p.vy = pr.bounceVelocity ?? -920;
          p.superBounceGraceTimer = 0.22;
          p.isGrounded = false;
          p.squashX = 0.76;
          p.squashY = 1.32;
          pr.squishVel = 260;
          // Play crystal-clear cartoon spring BOI-oi-oing! exactly once per successful bounce
          // (identical for Potato & Carrot; independent from ordinary fwip jump!)
          if (pr.bounceSfxCooldown <= 0) {
            pr.bounceSfxCooldown = 0.08;
            gameAudio.playLilyPadBoing();
          }
          // Leaf flutter particles
          for (let i = 0; i < 8; i++) {
            w.particles.push({
              x: pr.x + pr.w * (0.2 + Math.random() * 0.6),
              y: pr.y,
              vx: (Math.random() - 0.5) * 140,
              vy: -90 - Math.random() * 140,
              size: 6 + Math.random() * 4,
              color: i % 2 === 0 ? '#7ec25d' : '#a8d984',
              life: 0,
              maxLife: 0.65,
              shape: 'confetti',
              rotation: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 8,
            });
          }
          break;
        }

        // Solid top landing for bridge, branch, flour_sack, conveyor, rising_dough
        p.y = pr.y - p.h;
        if (!wasGrounded && prevVyMain > 160) {
          p.squashX = 1.2;
          p.squashY = 0.82;
          spawnPotatoLandingDustMain(w, p.x + p.w * 0.5, pr.y);
          if (pr.kind === 'flour_sack') {
            pr.squishVel = 240;
            spawnFlourPuffBurst(w, p.x + p.w / 2, pr.y + 2);
            // Coat active hero softly in flour for ~3.5s (refreshes cleanly on repeat bounces!)
            p.flourCoveredTimer = FLOUR_COVERED_DURATION;
            p.flourShakeBurstDone = false;
            p.flourFleckTimer = 0.06;
            // Trigger additive optional flourBagPuff SFX strictly once per flour-bag bounce
            // (identical for Potato & Carrot; strictly respects SFX mute!)
            if (pr.bounceSfxCooldown <= 0) {
              pr.bounceSfxCooldown = 0.14;
              if (
                !sfxMutedRef.current &&
                !gameAudio.getMuteState() &&
                !customAudioManager.isVoiceMuted()
              ) {
                const playedCustom = customAudioManager.playSfxSlot('flourBagPuff');
                if (!playedCustom) {
                  gameAudio.playFlourBagPuff();
                }
              }
            }
          } else {
            if (pr.kind === 'rising_dough') {
              pr.squishVel = 120;
            }
            playLandingThud(
              pr.kind === 'bridge' || pr.kind === 'branch' ? 'wood' : 'ground',
            );
          }
        }
        if (pr.kind === 'conveyor' && pr.conveyorSpeed) {
          p.x = clamp(p.x + pr.conveyorSpeed * dt, leftBound, rightBound);
        }
        p.vy = 0;
        p.isGrounded = true;
        break;
      }
    }

    // 3. Grinning Cloud Platforms — steady flat top Y surface + carry deltaX if moving!
    if (p.vy >= 0 && !p.isGrounded) {
      for (const c of w.clouds) {
        const withinX = p.x + p.w - 8 > c.x && p.x + 8 < c.x + c.w;
        const crossingTop = prevBottom <= c.y + 18 && p.y + p.h >= c.y;
        if (withinX && crossingTop) {
          p.y = c.y - p.h;
          const cdx = cloudDeltas.get(c.id) ?? 0;
          if (cdx !== 0) {
            p.x = clamp(p.x + cdx, leftBound, rightBound);
          }
          if (!wasGrounded) {
            c.squishVel = 165;
            p.squashX = 1.2;
            p.squashY = 0.82;
            if (prevVyMain > 160) spawnPotatoLandingDustMain(w, p.x + p.w * 0.5, c.y);
            gameAudio.playTone({
              type: 'sine',
              freq: 260,
              freqTo: 360,
              dur: 0.11,
              gain: 0.1,
            });
          }
          c.grinTimer = 0.58;
          p.vy = 0;
          p.isGrounded = true;
          break;
        }
      }
    }

    // 4. Base ground surface collision (rolling hills, shallow creek dips, flat ground — ZERO pit deaths!)
    if (!p.isGrounded) {
      const floorY = getGroundSurfaceAt(w.levelDef, p.x + p.w / 2);
      const stickTolerance =
        w.levelDef.isRollingHills && wasGrounded && p.vy >= 0 ? 18 : 6;
      if (p.y + p.h >= floorY - stickTolerance && p.vy >= 0) {
        if (!wasGrounded && prevVyMain > 160) {
          p.squashX = 1.22;
          p.squashY = 0.8;
          spawnPotatoLandingDustMain(w, p.x + p.w * 0.5, floorY);
          playLandingThud(w.levelDef.isBossLevel ? 'wood' : 'ground');
        }
        p.y = floorY - p.h;
        p.vy = 0;
        p.isGrounded = true;
        onFloor = true;
      }
    }
    if (!wasGrounded && p.isGrounded) {
      onPlayerLand(rewardsRef.current);
    }

    // Playful Shallow Creek Splash (ZERO heart loss!)
    if (w.levelDef.waterZones) {
      const pFeetY = p.y + p.h;
      const pCenterX = p.x + p.w / 2;
      const activeWz = w.levelDef.waterZones.find(
        (wz) =>
          wz.surfaceY < wz.bedY &&
          pCenterX >= wz.x + 14 &&
          pCenterX <= wz.x + wz.w - 14 &&
          pFeetY >= wz.surfaceY + 4,
      );
      if (activeWz && !w.inWater) {
        w.inWater = true;
        playWaterSplash(0.85);
        for (let i = 0; i < 10; i++) {
          w.particles.push({
            x: pCenterX + (Math.random() - 0.5) * 32,
            y: activeWz.surfaceY,
            vx: (Math.random() - 0.5) * 160,
            vy: -90 - Math.random() * 140,
            size: 5 + Math.random() * 4,
            color: i % 2 === 0 ? '#84c6e8' : '#e6f5fc',
            life: 0,
            maxLife: 0.45,
            shape: 'dot',
            rotation: 0,
            vRot: 0,
          });
        }
      } else if (!activeWz) {
        w.inWater = false;
      }
      // Optional playful wash-off: stepping into shallow creek washes flour dust off early!
      if (activeWz && p.flourCoveredTimer > 0) {
        clearPlayerFlour(p);
        spawnFlourWashOffSplash(w, pCenterX, activeWz.surfaceY);
      }
    }

    // Checkpoints (Hollow Stump in Level 2 & Flour Mill in Level 3)
    if (w.levelDef.checkpoints) {
      const pCenterX = p.x + p.w / 2;
      for (const cp of w.levelDef.checkpoints) {
        if (w.activatedCheckpoints[cp.id]) continue;
        if (Math.abs(pCenterX - cp.x) <= 72) {
          w.activatedCheckpoints[cp.id] = true;
          w.checkpointX = cp.x;
          w.checkpointY = getGroundSurfaceAt(w.levelDef, cp.x) - p.h;
          spawnStarBurst(w, cp.x, w.checkpointY - 10);
          gameAudio.playConfirmSelect();
          addFloatingText(w, cp.x, w.checkpointY - 56, 'Checkpoint!', '#3f7539');
          syncHudFromWorld(w);
        }
      }
    }

    // Level 1: Enter Firefly Hollow from the shadowed arch beneath the wooden bridge!
    if (
      w.levelDef.regularIndex === 1 &&
      w.secretRoom.active === 'none' &&
      w.secretRoom.cooldownTimer <= 0 &&
      p.hurtTimer <= 0.05 &&
      !w.pendingVictoryFlag
    ) {
      const pCenterX = p.x + p.w * 0.5;
      const belowBridgeDeck = p.y + p.h >= 645 && p.y >= 592;
      if (
        belowBridgeDeck &&
        Math.abs(pCenterX - L1_HOLLOW_ENTRANCE.archX) <= 56
      ) {
        w.secretRoom = createInitialSecretRoom();
        w.secretRoom.active = 'firefly_hollow';
        p.x = L1_FIREFLY_ROOM.spawnX;
        p.y = L1_FIREFLY_ROOM.stones[0].y - p.h;
        p.vx = 0;
        p.vy = 0;
        p.facing = 'right';
        p.isGrounded = true;
        p.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
        gameAudio.playSecretWhoosh();
        return;
      }
    }

    // Level 2: Jump into the high trunk hollow from the existing upper moving cloud!
    if (
      w.levelDef.regularIndex === 2 &&
      w.treehouse.mode === 'none' &&
      w.treehouse.cooldownTimer <= 0 &&
      !p.isGrounded &&
      p.hurtTimer <= 0.05 &&
      !w.pendingVictoryFlag
    ) {
      const pCenterX = p.x + p.w * 0.5;
      const overlapsHollowY =
        p.y < L2_HOLLOW.entryMaxY && p.y + p.h > L2_HOLLOW.entryMinY;
      if (
        pCenterX >= L2_HOLLOW.entryCenterMinX &&
        pCenterX <= L2_HOLLOW.entryCenterMaxX &&
        overlapsHollowY
      ) {
        w.treehouse.mode = 'entering';
        w.treehouse.timer = 0;
        w.treehouse.particles = [];
        w.treehouse.texts = [];
        w.treehouse.hatchOpenProgress = w.hasAppleFlag ? 1 : 0;
        p.vx = 0;
        p.vy = 0;
        spawnPoof(w, L2_HOLLOW.centerX, L2_HOLLOW.centerY, 0.85);
        gameAudio.playPaperFrrrip();
        gameAudio.playTone({
          type: 'sine',
          freq: 340,
          freqTo: 620,
          dur: 0.22,
          gain: 0.1,
        });
        return;
      }
    }

    // Level 3: Drop/jump into the cozy flour chute right beside the Flour Mill!
    if (
      w.levelDef.regularIndex === 3 &&
      w.secretRoom.active === 'none' &&
      w.secretRoom.cooldownTimer <= 0 &&
      p.hurtTimer <= 0.05 &&
      !w.pendingVictoryFlag
    ) {
      const pCenterX = p.x + p.w * 0.5;
      const insideMouthX = Math.abs(pCenterX - L3_FLOUR_CHUTE.x) <= L3_FLOUR_CHUTE.w * 0.54;
      const touchingLip =
        p.y + p.h >= L3_FLOUR_CHUTE.lipY - 12 &&
        p.y + p.h <= L3_FLOUR_CHUTE.groundY + 4;
      if (insideMouthX && touchingLip) {
        w.secretRoom = createInitialSecretRoom();
        w.secretRoom.active = 'midnight_pantry';
        p.x = L3_PANTRY_ROOM.spawnX;
        p.y = L3_PANTRY_ROOM.startShelf.y - p.h;
        p.vx = 0;
        p.vy = 0;
        p.facing = 'right';
        p.isGrounded = true;
        p.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
        gameAudio.playSecretWhoosh();
        return;
      }
    }

    // Update hero animation state
    let nextHeroAction = 'idle';
    if (p.hurtTimer > 0.05) {
      nextHeroAction = 'hurt';
    } else if (!p.isGrounded) {
      nextHeroAction = 'jump';
    } else if (Math.abs(p.vx) > 22) {
      nextHeroAction = 'run';
    }
    if (p.animState.currentAction !== nextHeroAction) {
      p.animState = {currentAction: nextHeroAction, currentFrame: 0, timer: 0};
    }
    p.animState = heroRenderer.getNextState(p.animState, dt);

    // --- STAR COLLECTION (Practice: C5 -> E5 -> G5 ascending chime + persistent HUD) ---
    const starSize = getConfig('assetStarSize') as number;
    const starPad = assistOnRef.current ? 18 : 8;
    for (const s of w.stars) {
      if (s.collected) continue;
      const sx = s.x - starSize / 2 - starPad;
      const sy = s.y - starSize / 2 - starPad;
      const sw = starSize + starPad * 2;
      if (rectsOverlap(p.x, p.y, p.w, p.h, sx, sy, sw, sw)) {
        s.collected = true;
        w.collectedStars[s.id] = true;
        const collectedCount = w.collectedStars.filter(Boolean).length;
        w.score += getConfig('scorePerStar') as number;
        gameAudio.playStarTing(collectedCount - 1);
        playStarSparkle(collectedCount - 1);
        spawnStarBurst(w, s.x, s.y);
        addFloatingText(
          w,
          s.x,
          s.y - 26,
          `+${getConfig('scorePerStar') as number}`,
          '#b87a00',
        );
        grantStarReward(w, s.x, s.y);
        awardOrdinaryStar(`w1_${w.levelDef.levelNumber}:${s.id}`);
        syncHudFromWorld(w);

        if (w.levelDef.requireAllStars && collectedCount >= TOTAL_STARS_PER_MODE) {
          w.pendingVictoryFlag = true;
        }
      }
    }

    // --- PHASE 3: HIDDEN GOLDEN SKETCH PENCIL (Practice + World 1 L1–4) ---
    if (
      w.goldenPencil &&
      !w.goldenPencil.collected &&
      rectsOverlap(
        p.x,
        p.y,
        p.w,
        p.h,
        w.goldenPencil.x - 34,
        w.goldenPencil.y - 34,
        68,
        68,
      )
    ) {
      w.goldenPencil.collected = true;
      w.goldenPencil.alreadyFound = true;
      handleGoldenPencilCollected(
        w,
        getWorld1RewardLevelId(w.levelDef.mode, w.levelDef.regularIndex),
        w.goldenPencil.x,
        w.goldenPencil.y,
      );
    }

    // --- PRACTICE VICTORY: Wait until hero lands safely, then plant flag! ---
    if (w.levelDef.requireAllStars && w.pendingVictoryFlag && onFloor) {
      const fx = clamp(p.x + p.w + 48, 180, w.levelDef.worldWidth - 140);
      beginFlagCutscene(w, fx, getGroundSurfaceAt(w.levelDef, fx));
      return;
    }

    // --- SPATIAL ONE-AT-A-TIME ENEMY COMBAT (Levels 1, 2, 3) ---
    if (w.enemies.length > 0 && !w.pendingVictoryFlag) {
      const baseChargeSpeed = getConfig('enemyChargeSpeed') as number;
      const assistEnemyScale = assistOnRef.current ? 0.85 : 1.0;
      const baseWaveDur = getConfig('enemyWaveDuration') as number;
      const pCenterX = p.x + p.w / 2;

      if (w.levelDef.isSideScroller) {
        // Pick AT MOST ONE active attacker at a time — enemies wait calmly in IDLE until approached!
        let bestIdx = -1;
        let bestScore = Infinity;
        for (let i = 0; i < w.enemies.length; i++) {
          const cand = w.enemies[i];
          if (cand.state === 'defeated') continue;
          const distHome = Math.abs(pCenterX - (cand.homeX + cand.hitW / 2));
          const inSight = distHome <= cand.def.sightRange;
          if (!inSight) continue;
          // Slight hysteresis favoring current attacker unless player clearly moved toward another enemy
          const scoreDist = distHome - (i === w.activeAttackerIdx ? 90 : 0);
          if (scoreDist < bestScore) {
            bestScore = scoreDist;
            bestIdx = i;
          }
        }

        if (bestIdx !== w.activeAttackerIdx) {
          // Calmly reset bypassed enemy to IDLE at its home spot (alive, NOT defeated!)
          if (
            w.activeAttackerIdx >= 0 &&
            w.enemies[w.activeAttackerIdx] &&
            w.enemies[w.activeAttackerIdx].state !== 'defeated'
          ) {
            const oldE = w.enemies[w.activeAttackerIdx];
            oldE.state = 'idle';
            oldE.vx = 0;
            oldE.leanAngle = 0;
            oldE.stateTimer = 0;
            oldE.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
          }
          w.activeAttackerIdx = bestIdx;
          if (bestIdx >= 0) {
            const nextE = w.enemies[bestIdx];
            nextE.state = 'wave';
            nextE.stateTimer = 0;
            nextE.subPhaseTimer = 0;
            nextE.animState = {currentAction: 'wave', currentFrame: 0, timer: 0};
          }
        }
      }

      for (let idx = 0; idx < w.enemies.length; idx++) {
        const e = w.enemies[idx];
        if (!e.spawned || e.state === 'defeated' || e.state === 'waiting') continue;

        const eCenterX = e.x + e.hitW / 2;
        const eCenterY = e.y + e.hitH / 2;
        const dx = pCenterX - eCenterX;
        const dirToPlayer = dx >= 0 ? 1 : -1;
        e.waveCycle += dt;

        const beh = e.def.behavior;
        const isQuick = beh === 'quick';
        const isSlow = beh === 'slow';
        const isStartStop = beh === 'start_stop';

        const waveAnimDt = isQuick ? dt * 1.65 : isSlow ? dt * 0.85 : dt;
        const wavePauseDur =
          baseWaveDur *
          (e.def.wavePauseMultiplier ?? 1) *
          (assistOnRef.current ? 1.2 : 1.0);
        const speedMult = (e.def.speedMultiplier ?? 1) * assistEnemyScale;
        const chargeSpeed = isQuick
          ? 248 * assistEnemyScale
          : isSlow
            ? 135 * assistEnemyScale
            : baseChargeSpeed * speedMult;

        if (e.state === 'idle') {
          e.leanAngle = approach(e.leanAngle, 0, 12, dt);
          const homeDiff = e.homeX - e.x;
          if (Math.abs(homeDiff) > 6) {
            const step = Math.sign(homeDiff) * Math.min(Math.abs(homeDiff), 115 * dt);
            e.x += step;
            e.facing = step >= 0 ? 'right' : 'left';
          } else {
            e.x = e.homeX;
            e.facing = pCenterX >= eCenterX ? 'right' : 'left';
          }
          e.animState = renderers.enemies[e.def.kind].getNextState(
            {...e.animState, currentAction: 'idle'},
            dt,
          );
        } else if (e.state === 'wave') {
          e.stateTimer += dt;
          e.facing = dirToPlayer >= 0 ? 'right' : 'left';
          e.leanAngle = approach(e.leanAngle, 0, 12, dt);
          e.animState = renderers.enemies[e.def.kind].getNextState(
            e.animState,
            waveAnimDt,
          );
          if (e.stateTimer >= wavePauseDur) {
            e.state = 'charge';
            e.stateTimer = 0;
            e.subPhaseTimer = 0;
            e.vx = dirToPlayer * (isStartStop ? 128 * speedMult : chargeSpeed);
            e.animState = {currentAction: 'run', currentFrame: 0, timer: 0};
          }
        } else if (e.state === 'charge') {
          e.stateTimer += dt;
          e.subPhaseTimer += dt;
          e.x += e.vx * dt;
          e.facing = e.vx >= 0 ? 'right' : 'left';
          e.leanAngle = approach(
            e.leanAngle,
            (e.vx >= 0 ? 1 : -1) * (isQuick ? 0.16 : 0.05),
            10,
            dt,
          );
          e.animState = renderers.enemies[e.def.kind].getNextState(
            e.animState,
            waveAnimDt,
          );

          // Turn cleanly at own terrain spot edges with a waving turn
          if (e.x <= e.def.patrolMinX) {
            e.x = e.def.patrolMinX;
            e.vx = Math.abs(e.vx);
            e.facing = 'right';
            e.state = 'wave';
            e.stateTimer = wavePauseDur * 0.45;
            e.animState = {currentAction: 'wave', currentFrame: 0, timer: 0};
          } else if (e.x + e.hitW >= e.def.patrolMaxX) {
            e.x = e.def.patrolMaxX - e.hitW;
            e.vx = -Math.abs(e.vx);
            e.facing = 'left';
            e.state = 'wave';
            e.stateTimer = wavePauseDur * 0.45;
            e.animState = {currentAction: 'wave', currentFrame: 0, timer: 0};
          }

          if (isStartStop && e.subPhaseTimer >= 0.56) {
            e.state = 'stop_telegraph';
            e.stateTimer = 0;
            e.subPhaseTimer = 0;
            e.vx = 0;
            e.facing = dirToPlayer >= 0 ? 'right' : 'left';
            e.animState = {currentAction: 'wave', currentFrame: 0, timer: 0};
          }
        } else if (e.state === 'stop_telegraph') {
          e.stateTimer += dt;
          e.facing = dirToPlayer >= 0 ? 'right' : 'left';
          e.leanAngle = approach(e.leanAngle, 0, 14, dt);
          e.animState = renderers.enemies[e.def.kind].getNextState(
            e.animState,
            dt * 1.4,
          );
          const stopDur =
            (idx === 0 ? 0.95 : 0.72) * (assistOnRef.current ? 1.18 : 1.0);
          if (e.stateTimer >= stopDur) {
            e.state = 'dash';
            e.stateTimer = 0;
            e.vx = dirToPlayer * (290 * speedMult);
            e.animState = {currentAction: 'run', currentFrame: 0, timer: 0};
          }
        } else if (e.state === 'dash') {
          e.stateTimer += dt;
          e.x += e.vx * dt;
          e.facing = e.vx >= 0 ? 'right' : 'left';
          e.leanAngle = approach(e.leanAngle, (e.vx >= 0 ? 1 : -1) * 0.2, 16, dt);
          e.animState = renderers.enemies[e.def.kind].getNextState(
            e.animState,
            dt * 1.75,
          );
          if (e.x <= e.def.patrolMinX) {
            e.x = e.def.patrolMinX;
            e.vx = Math.abs(e.vx);
          } else if (e.x + e.hitW >= e.def.patrolMaxX) {
            e.x = e.def.patrolMaxX - e.hitW;
            e.vx = -Math.abs(e.vx);
          }
          if (e.stateTimer >= 0.42) {
            e.state = 'charge';
            e.stateTimer = 0;
            e.subPhaseTimer = 0;
            e.vx = dirToPlayer * (128 * speedMult);
            e.animState = {currentAction: 'run', currentFrame: 0, timer: 0};
          }
        }

        // Stick smoothly onto assigned terrain surface or rolling orchard hills!
        const gy = w.levelDef.isRollingHills
          ? getLevel2HillY(e.x + e.hitW / 2)
          : (e.def.surfaceY ?? e.def.groundY);
        e.y = gy - e.hitH;

        // Collision check: Head-Stomp vs Side Bump
        if (rectsOverlap(p.x, p.y, p.w, p.h, e.x, e.y, e.hitW, e.hitH)) {
          // Compute live player bottom inside the loop so stomping an earlier enemy
          // in the same tick can never leave a stale pBottom for the next enemy.
          const pCurBottom = p.y + p.h;
          const stompTolerance = assistOnRef.current ? 0.36 : 0.22;
          const isStomp =
            p.vy >= -45 && pCurBottom <= eCenterY + e.hitH * stompTolerance;

          if (isStomp) {
            if (e.stompSfxPlayed) continue;
            // Flip defeated & single-fire SFX guards synchronously BEFORE any audio call
            e.state = 'defeated';
            e.stompSfxPlayed = true;
            if (w.activeAttackerIdx === idx) w.activeAttackerIdx = -1;
            // Re-read live Jump held state right at exact collision instant
            // (covers Spacebar, W, ArrowUp, AND iPad/touch Jump HoldButton!)
            const jumpHeldAtStomp = Boolean(
              inputRef.current.actions.up ||
                spaceKeyDownRef.current ||
                jumpKeysHeldRef.current.size > 0 ||
                touchRef.current.held.jump ||
                jumpHeld,
            );
            w.enemiesStomped += 1;
            w.score += getConfig('scorePerStomp') as number;
            w.hitStopTimer = getConfig('hitStopDuration') as number;
            w.shakeTimer = jumpHeldAtStomp ? 0.18 : 0.14;
            w.shakeAmp = jumpHeldAtStomp ? 6.5 : 5;
            spawnPoof(w, eCenterX, eCenterY, jumpHeldAtStomp ? 1.18 : 1.05);
            p.y = e.y - p.h;
            p.isGrounded = false;
            gameAudio.playSquishyBop();
            const stompedNearFinish =
              w.enemiesStomped >= w.enemies.length &&
              p.x >= w.levelDef.goalX - 240;
            maybePlayHeroStompVoice(w, stompedNearFinish);
            awardEnemyDefeat(`w1_l${w.levelDef.regularIndex ?? 0}:${e.def.id}`);
            registerEnemyDefeated(rewardsRef.current, {
              enemyCx: eCenterX,
              enemyCy: eCenterY,
              dropCount: 2,
              bounds: {
                minX: Math.max(e.def.patrolMinX - 80, leftBound),
                maxX: Math.min(e.def.patrolMaxX + 80, rightBound + p.w),
                topY: 60,
                floorY: getGroundSurfaceAt(w.levelDef, eCenterX),
              },
              heroCx: p.x + p.w * 0.5,
              heroCy: p.y + p.h * 0.5,
              playerGrounded: wasGrounded,
              hearts: w.hearts,
              maxHearts: getMaxHearts(),
              onHeal: (amt) => healHero(w, amt),
              onBonusScore: (pts) => {
                w.score += pts;
              },
              onShieldActivated: () => setHudGoldenShield(true),
              onPowerupChime: () => {
                if (!sfxMutedRef.current) {
                  gameAudio.playPowerupChime();
                  playStarSparkle(2);
                }
              },
            });

            if (jumpHeldAtStomp) {
              p.vy = getConfig('stompBounceBoostForce') as number;
              p.superBounceGraceTimer = 0.22;
              p.squashX = 0.72;
              p.squashY = 1.38;
              spawnSuperBounceVfx(w, eCenterX, e.y);
              gameAudio.playSuperBounceBoing();
              addFloatingText(w, eCenterX, e.y - 26, 'SUPER BOUNCE!', '#c87d00');
            } else {
              p.vy = (getConfig('stompBounceForce') as number) * traits.stompBounceMult;
              p.superBounceGraceTimer = 0;
              p.squashX = 1.28;
              p.squashY = 0.74;
              addFloatingText(
                w,
                eCenterX,
                e.y - 16,
                `+${getConfig('scorePerStomp') as number}`,
                ENEMY_SPECS[e.def.kind].accentColor,
              );
            }
            syncHudFromWorld(w);
          } else {
            triggerHurt(w, eCenterX);
          }
        }
      }
    }

    // Backtracking / Finish Clearing Gate for Levels 1–3
    if (!w.levelDef.isBossLevel && !w.levelDef.requireAllStars) {
      const nearFinish = p.x >= w.levelDef.goalX - 240;
      const allDefeated = w.enemiesStomped >= w.enemies.length;
      w.showMissedEnemyArrow = nearFinish && !allDefeated;

      if (allDefeated && nearFinish && (onFloor || p.isGrounded)) {
        const targetFlagX = w.levelDef.hasBakeryDoor
          ? (w.levelDef.bakeryDoorX ?? w.levelDef.goalX + 160) - 140
          : w.levelDef.goalX;
        beginFlagCutscene(
          w,
          targetFlagX,
          getGroundSurfaceAt(w.levelDef, targetFlagX),
        );
        return;
      }
    }

    // --- LEVEL 4: CAPTAIN CAKE BOSS BATTLE ---
    if (w.boss && w.boss.active) {
      const b = w.boss;
      const leftWall = w.levelDef.arenaLeftX ?? 96;
      const rightWall = w.levelDef.arenaRightX ?? 1280;
      const floor = w.levelDef.groundY;
      const pCenterX = p.x + p.w / 2;
      const bCenterX = b.x + b.w / 2;
      const pBottom = p.y + p.h;

      b.squashX = approach(b.squashX, 1, 12, dt);
      b.squashY = approach(b.squashY, 1, 12, dt);
      b.wobblePhase += dt;

      // Dynamic height shrinks gently as frosting layers pop off (3 -> 2 -> 1)
      const layerScale = b.layers >= 3 ? 1.0 : b.layers === 2 ? 0.88 : 0.74;
      const targetH = Math.round(186 * layerScale);
      b.h = targetH;
      b.y = floor - b.h;

      if (b.state === 'intro') {
        // Expressive safe idle pose while Captain Cake Intro clip (or short ~0.85s beat) finishes!
        // Transition to CHARGE_PREP is driven by startBossIntroSequence callback + fallback timers.
        b.stateTimer += dt;
        b.facing = pCenterX < bCenterX ? 'left' : 'right';
        b.animState = renderers.captainCake.getNextState(
          {...b.animState, currentAction: 'idle'},
          dt,
        );
      } else if (b.state === 'charge_prep') {
        b.stateTimer += dt;
        b.facing = pCenterX < bCenterX ? 'left' : 'right';
        b.animState = renderers.captainCake.getNextState(b.animState, dt);
        const prepDur = assistOnRef.current ? 1.2 : 1.05; // Clear ~1.0s wind-up dodge telegraph!
        if (b.stateTimer >= prepDur) {
          b.state = 'charge_run';
          b.stateTimer = 0;
          const speedBase =
            b.layers >= 3 ? 335 : b.layers === 2 ? 405 : 470;
          const speed = speedBase * (assistOnRef.current ? 0.88 : 1.0);
          const dir = pCenterX < bCenterX ? -1 : 1;
          b.vx = dir * speed;
          b.facing = dir >= 0 ? 'right' : 'left';
          b.squashX = 1.12;
          b.squashY = 0.92;
          b.animState = {currentAction: 'charge_run', currentFrame: 0, timer: 0};
        }
      } else if (b.state === 'charge_run') {
        b.stateTimer += dt;
        b.x += b.vx * dt;
        b.animState = renderers.captainCake.getNextState(b.animState, dt);

        // Softly bonk into either arena wall -> immediate thump + immediate BONK_DIZZY vulnerability (~3.0s)!
        let hitWall = false;
        if (b.x <= leftWall) {
          b.x = leftWall;
          hitWall = true;
        } else if (b.x + b.w >= rightWall) {
          b.x = rightWall - b.w;
          hitWall = true;
        }
        if (hitWall) {
          b.vx = 0;
          b.state = 'bonk_dizzy';
          b.stateTimer = 0;
          b.hitConsumedInDizzy = false;
          b.squashX = 1.28;
          b.squashY = 0.72;
          b.animState = {currentAction: 'bonk_dizzy', currentFrame: 0, timer: 0};
          w.shakeTimer = 0.24;
          w.shakeAmp = 7;
          // Immediate hollow wall thump + soft cohesive dizzy rattle
          gameAudio.playCakeWallThump();
          gameAudio.setDizzyRattleDucked(false);
          gameAudio.startDizzyRattle();
          const wallImpactX = b.x <= leftWall + 4 ? leftWall + 14 : rightWall - 14;
          spawnPoof(w, wallImpactX, b.y + b.h * 0.48, 1.15);
          addFloatingText(w, bCenterX, b.y - 26, 'BONK!', '#d96b43');

          // Schedule 0.25s delayed Dizzy Voice ONLY if Captain Cake is still stunned (BONK_DIZZY)
          if (bossDizzyTimerRef.current !== null) {
            window.clearTimeout(bossDizzyTimerRef.current);
            bossDizzyTimerRef.current = null;
          }
          const dizzyGen = bossAudioGenRef.current;
          bossDizzyTimerRef.current = window.setTimeout(() => {
            bossDizzyTimerRef.current = null;
            if (dizzyGen !== bossAudioGenRef.current) return;
            if (
              gameStateRef.current.status !== 'PLAYING' ||
              isGameMenuOpenRef.current ||
              isHowToPlayOpenRef.current
            ) {
              return;
            }
            const curBoss = worldRef.current.boss;
            if (
              !curBoss ||
              !curBoss.active ||
              curBoss.state !== 'bonk_dizzy' ||
              curBoss.hitConsumedInDizzy
            ) {
              return;
            }
            if (
              customAudioManager.hasSlot('captainCakeDizzyVoice') &&
              !customAudioManager.isVoiceMuted()
            ) {
              gameAudio.setDizzyRattleDucked(true);
              customAudioManager.playBossVoice('captainCakeDizzyVoice', () => {
                if (dizzyGen !== bossAudioGenRef.current) return;
                gameAudio.setDizzyRattleDucked(false);
              });
            }
          }, 250);
        }
      } else if (b.state === 'bonk_dizzy') {
        b.stateTimer += dt;
        b.animState = renderers.captainCake.getNextState(b.animState, dt);
        const dizzyDur = assistOnRef.current ? 3.5 : 3.0; // Generous ~3.0s stomp window!
        if (b.stateTimer >= dizzyDur) {
          // Cancel any leftover dizzy cue & stop rattle immediately upon exiting BONK_DIZZY
          if (bossDizzyTimerRef.current !== null) {
            window.clearTimeout(bossDizzyTimerRef.current);
            bossDizzyTimerRef.current = null;
          }
          gameAudio.setDizzyRattleDucked(false);
          gameAudio.stopDizzyRattle();
          // Missed dizzy window -> steadies himself and starts another CHARGE_PREP (plays Charge Warning once)!
          enterBossChargePrep(w, b, bossAudioGenRef.current);
        }
      } else if (b.state === 'recover') {
        b.stateTimer += dt;
        b.facing = pCenterX < bCenterX ? 'left' : 'right';
        b.animState = renderers.captainCake.getNextState(
          {...b.animState, currentAction: 'idle'},
          dt,
        );
        if (b.stateTimer >= 0.65) {
          enterBossChargePrep(w, b, bossAudioGenRef.current);
        }
      } else if (b.state === 'defeated') {
        // Settle onto bakery_plate cleanly!
        b.settleProgress = clamp(b.settleProgress + dt * 1.4, 0, 1);
        const ease = 1 - Math.pow(1 - b.settleProgress, 3);
        b.x = b.settleStartX + (b.settleTargetX - b.settleStartX) * ease;
        const hop = Math.sin(b.settleProgress * Math.PI) * 90;
        b.y = floor - b.h - hop - 18 * ease; // rest nicely inside plate rim!
        b.animState = renderers.captainCake.getNextState(
          {...b.animState, currentAction: 'defeated'},
          dt,
        );
        if (b.settleProgress >= 1 && onFloor && !w.goalCutscene.active) {
          const plateX = w.levelDef.plateX ?? 1055;
          beginFlagCutscene(w, plateX - 185, floor);
          return;
        }
      }

      // --- BOSS COLLISION & STOMP RULE ---
      if (b.state !== 'defeated' && rectsOverlap(p.x, p.y, p.w, p.h, b.x, b.y, b.w, b.h)) {
        const isOnTop =
          p.vy >= -50 && pBottom <= b.y + b.h * 0.42;

        if (isOnTop) {
          if (b.state === 'bonk_dizzy' && !b.hitConsumedInDizzy) {
            // Immediately cancel any pending 0.25s Dizzy Voice timer, cut off playing Dizzy Voice,
            // and stop the wobbly rattle BEFORE playing the instant squishy bop!
            if (bossDizzyTimerRef.current !== null) {
              window.clearTimeout(bossDizzyTimerRef.current);
              bossDizzyTimerRef.current = null;
            }
            customAudioManager.stopBossVoices();
            gameAudio.setDizzyRattleDucked(false);
            gameAudio.stopDizzyRattle();
            // VALID DIZZY STOMP! Counts ONCE and pops off one frosting layer!
            b.hitConsumedInDizzy = true;
            b.layers = Math.max(0, b.layers - 1);
            w.score += 300;
            w.hitStopTimer = 0.06;
            w.shakeTimer = 0.24;
            w.shakeAmp = 8 + traits.toughStompShakeAmp;
            spawnFrostingPop(w, bCenterX, b.y + 18);
            spawnPoof(w, bCenterX, b.y + 24, 1.1);
            gameAudio.playSquishyBop();
            addFloatingText(
              w,
              bCenterX,
              b.y - 26,
              b.layers > 0 ? 'SPLAT! -1 Layer' : 'CAKE DOWN!',
              '#d44f82',
            );

            // Bounce hero safely UP and AWAY clear of Captain Cake!
            const pushAway = pCenterX <= bCenterX ? -1 : 1;
            p.y = b.y - p.h - 4;
            p.vy = -660 * traits.stompBounceMult;
            p.vx = pushAway * 300;
            p.isGrounded = false;
            p.squashX = 1.28;
            p.squashY = 0.74;
            p.invulnTimer = Math.max(p.invulnTimer, 0.75);

            b.squashX = 1.32;
            b.squashY = 0.68;

            if (b.layers <= 0) {
              // Captain Cake defeated (3rd stomp): immediately stop battle music and cancel
              // all intro/charge/dizzy boss voices, pending dialogue timers, and dizzy rattle
              // so the victory flag animation & Captain Cake Defeated finale play cleanly!
              awardBossDefeat('captain_cake');
              setRunBreakdown(getRunBreakdown());
              if (bgmHandoffTimerRef.current !== null) {
                window.clearTimeout(bgmHandoffTimerRef.current);
                bgmHandoffTimerRef.current = null;
                setBgmHandoffDelay(false);
              }
              clearBossAudioTimersAndVoices(true);
              customAudioManager.stopLevel4MusicImmediate();
              customAudioManager.stopBuiltInImmediate();
              setBossDefeatedSilenced(true);
              setBossMusicStarted(false);
              b.state = 'defeated';
              b.settleStartX = b.x;
              b.settleTargetX = (w.levelDef.plateX ?? 1055) - b.w / 2;
              b.settleProgress = 0;
              b.animState = {currentAction: 'defeated', currentFrame: 0, timer: 0};
              spawnGoalConfetti(w, bCenterX, b.y);
            } else {
              b.state = 'recover';
              b.stateTimer = 0;
              b.animState = {currentAction: 'idle', currentFrame: 0, timer: 0};
            }
            syncHudFromWorld(w);
          } else {
            // NOT dizzy (or already hit this window): safe tiny hop-off bounce, NO damage & NO score!
            const pushAway = pCenterX <= bCenterX ? -1 : 1;
            p.y = b.y - p.h - 2;
            p.vy = -440;
            p.vx = pushAway * 220;
            p.isGrounded = false;
            p.squashX = 1.16;
            p.squashY = 0.86;
            gameAudio.playTone({
              type: 'sine',
              freq: 310,
              freqTo: 420,
              dur: 0.1,
              gain: 0.08,
            });
            if (b.state !== 'bonk_dizzy') {
              addFloatingText(w, bCenterX, b.y - 24, 'Wait for bonk!', '#6d6256');
            }
          }
        } else if (b.state !== 'bonk_dizzy' && b.state !== 'recover') {
          // Side contact during charge/prep hurts hero!
          triggerHurt(w, bCenterX);
        }
      }
    }

    stepSceneRewards(w, dt, (x) => getGroundSurfaceAt(w.levelDef, x));

    // --- SMOOTH CAMERA (Full backtracking left back to start!) ---
    if (w.levelDef.worldWidth <= canvasWidth) {
      w.cameraX = 0;
    } else {
      const lead =
        p.facing === 'right'
          ? (getConfig('cameraLeadX') as number)
          : -(getConfig('cameraLeadX') as number) * 0.55;
      const targetCamX = clamp(
        p.x - canvasWidth * 0.38 + lead,
        0,
        Math.max(0, w.levelDef.worldWidth - canvasWidth),
      );
      w.cameraX = approach(
        w.cameraX,
        targetCamX,
        getConfig('cameraSmoothRate') as number,
        dt,
      );
    }
  };

  // --- RENDER HELPERS ---
  const drawBackgroundDoodles = (
    ctx: CanvasRenderingContext2D,
    w: WorldRuntime,
  ) => {
    if (!w.levelDef.backgroundDoodles.length) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 128, 145, 0.34)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const d of w.levelDef.backgroundDoodles) {
      const sx = d.x - w.cameraX * 0.72;
      if (sx < -120 || sx > canvasWidth + 120) continue;
      const bob = Math.sin(w.time * 1.4 + d.x * 0.01) * 4;
      ctx.save();
      ctx.translate(sx, d.y + bob);
      ctx.scale(d.scale, d.scale);
      if (d.kind === 'arrow') {
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.quadraticCurveTo(0, -10, 26, 0);
        ctx.moveTo(16, -9);
        ctx.lineTo(27, 0);
        ctx.lineTo(15, 9);
        ctx.stroke();
      } else if (d.kind === 'swirl') {
        ctx.beginPath();
        ctx.moveTo(-24, 6);
        ctx.bezierCurveTo(-12, -16, 12, 16, 24, -4);
        ctx.stroke();
      } else if (d.kind === 'spark') {
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(8, 0);
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 8);
        ctx.stroke();
      } else if (d.kind === 'note') {
        ctx.beginPath();
        ctx.ellipse(-4, 8, 5, 3.6, -0.3, 0, Math.PI * 2);
        ctx.moveTo(1, 8);
        ctx.lineTo(1, -12);
        ctx.quadraticCurveTo(9, -10, 10, -2);
        ctx.stroke();
      } else if (d.kind === 'cloud_tiny') {
        ctx.beginPath();
        ctx.arc(-10, 2, 8, Math.PI, 0);
        ctx.arc(2, -2, 10, Math.PI, 0);
        ctx.arc(14, 2, 7, Math.PI, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  };

  const drawRollingHillsGround = (
    ctx: CanvasRenderingContext2D,
    w: WorldRuntime,
  ) => {
    const step = 18;
    const startX = Math.floor(w.cameraX / step) * step - step;
    const endX = w.cameraX + canvasWidth + step * 2;

    // Warm earth fill matching hand-sketched hills
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(startX - w.cameraX, canvasHeight + 40);
    for (let wx = startX; wx <= endX; wx += step) {
      ctx.lineTo(wx - w.cameraX, getLevel2HillY(wx));
    }
    ctx.lineTo(endX - w.cameraX, canvasHeight + 40);
    ctx.closePath();
    ctx.fillStyle = '#c89d68';
    ctx.fill();

    // Soft grassy sage top strip along rolling hills
    ctx.beginPath();
    for (let wx = startX; wx <= endX; wx += step) {
      const sy = getLevel2HillY(wx);
      if (wx === startX) ctx.moveTo(wx - w.cameraX, sy);
      else ctx.lineTo(wx - w.cameraX, sy);
    }
    for (let wx = endX; wx >= startX; wx -= step) {
      const tuft = Math.sin(wx * 0.06) * 4;
      ctx.lineTo(wx - w.cameraX, getLevel2HillY(wx) + 26 + tuft);
    }
    ctx.closePath();
    ctx.fillStyle = THEME.grassSage;
    ctx.fill();

    // Sketchy pencil diagonal hatching lines inside earth
    ctx.strokeStyle = 'rgba(72, 54, 34, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let wx = startX; wx <= endX; wx += 36) {
      const topY = getLevel2HillY(wx) + 38;
      ctx.moveTo(wx - w.cameraX, topY);
      ctx.lineTo(wx - w.cameraX - 18, topY + 26);
    }
    ctx.stroke();

    // Uneven graphite hand-drawn top contour
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let wx = startX; wx <= endX; wx += step) {
      const sy = getLevel2HillY(wx);
      if (wx === startX) ctx.moveTo(wx - w.cameraX, sy);
      else ctx.lineTo(wx - w.cameraX, sy);
    }
    ctx.stroke();

    // Cute tiny sketched grass blades along the hills
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let wx = startX; wx <= endX; wx += 64) {
      const gy = getLevel2HillY(wx);
      const sx = wx - w.cameraX;
      ctx.moveTo(sx, gy + 1);
      ctx.lineTo(sx - 5, gy - 8);
      ctx.moveTo(sx + 5, gy + 1);
      ctx.lineTo(sx + 9, gy - 10);
    }
    ctx.stroke();
    ctx.restore();
  };

  const drawWaveTelegraph = (
    ctx: CanvasRenderingContext2D,
    e: EnemyRuntime,
    screenX: number,
  ) => {
    const spec = ENEMY_SPECS[e.def.kind];
    const cx = screenX + e.hitW / 2;
    const cy = e.y + e.hitH * 0.35;
    const isQuick = e.def.behavior === 'quick';
    const isSlow = e.def.behavior === 'slow';
    const isStop = e.state === 'stop_telegraph';
    const pulse = Math.sin(e.waveCycle * (isQuick || isStop ? 24 : isSlow ? 12 : 18));

    ctx.save();
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';

    const exclY = e.y - 26 - Math.abs(pulse) * 5;
    ctx.fillStyle = '#fff9ea';
    ctx.beginPath();
    if (isStop) {
      ctx.roundRect(cx - 32, exclY - 12, 64, 24, 10);
    } else if (isQuick) {
      ctx.roundRect(cx - 28, exclY - 12, 56, 24, 10);
    } else {
      ctx.arc(cx, exclY, 13, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isStop || isQuick ? '#d9534f' : spec.accentColor;
    ctx.font = `700 ${isStop || isQuick ? 12 : 18}px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isStop ? 'DASH!' : isQuick ? 'FAST!' : '!',
      cx,
      exclY + 1,
    );

    // Appendage-specific motion arcs
    ctx.strokeStyle = isQuick || isStop ? '#e06b4f' : spec.accentColor;
    ctx.lineWidth = 2.5;
    const r = e.drawW * 0.48;
    if (spec.waveStyle === 'windmill') {
      for (const side of [-1, 1]) {
        const a0 = side === -1 ? Math.PI * 0.75 : -Math.PI * 0.25;
        ctx.beginPath();
        ctx.arc(
          cx + side * 18,
          cy,
          r * 0.65,
          a0 + pulse * 0.35,
          a0 + 1.05 + pulse * 0.35,
        );
        ctx.stroke();
      }
    } else if (spec.waveStyle === 'wipers') {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(
          cx + side * 12,
          e.y - 2,
          16,
          -Math.PI * 0.8 + side * 0.4,
          -Math.PI * 0.2 + side * 0.4,
        );
        ctx.stroke();
      }
    } else if (spec.waveStyle === 'clap') {
      for (const side of [-1, 1]) {
        const off = pulse * 6;
        ctx.beginPath();
        ctx.moveTo(cx + side * (r * 0.78), cy - 8 + off);
        ctx.lineTo(cx + side * (r * 0.96), cy - 16 + off);
        ctx.moveTo(cx + side * (r * 0.78), cy + 6 - off);
        ctx.lineTo(cx + side * (r * 0.96), cy + 14 - off);
        ctx.stroke();
      }
    } else if (spec.waveStyle === 'ribbons') {
      for (let i = 0; i < 3; i++) {
        const sy = cy - 10 + i * 16;
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.75, sy);
        ctx.quadraticCurveTo(cx - r * 0.95, sy + pulse * 8, cx - r * 1.15, sy);
        ctx.stroke();
      }
    } else {
      for (const side of [-1, 1]) {
        const sx = cx + side * (r * 0.72);
        const sy = cy - 6;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + side * 10, sy - 7 + pulse * 4);
        ctx.lineTo(sx + side * 18, sy + 2 - pulse * 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  // --- MAIN RENDER LOOP ---
  const draw = (ctx: CanvasRenderingContext2D) => {
    prepareCanvas(ctx, canvasWidth, canvasHeight);
    ctx.imageSmoothingEnabled = true;
    const jungle = jungleLevel1Ref.current;
    if (isWorld3JungleActiveRef.current && jungle) {
      const scale = canvasHeight / 640;
      ctx.save();
      ctx.scale(scale, scale);
      renderJungleLevel1(ctx, jungle, canvasWidth / scale, 640, jungle.elapsedSec, {
        heroRenderer: jungle.hero === 'carrot' ? renderers.carrot : renderers.potato,
        assets, selectedHat: selectedHatRef.current,
      });
      if (jungleArrivalFadeRef.current > 0) {
        ctx.fillStyle = `rgba(233, 246, 218, ${jungleArrivalFadeRef.current})`;
        ctx.fillRect(0, 0, canvasWidth / scale, 640);
      }
      ctx.restore();
      return;
    }

    const w = worldRef.current;
    const isBoss = Boolean(w.levelDef.isBossLevel);
    const bgKey = w.levelDef.bgAsset;

    // 0a. PEACEFUL STAR TOWN SHOPPING VILLAGE & SPUD'S STYLE SHOP
    if (inStarTownRef.current) {
      const heroRendererST =
        w.hero === 'carrot' ? renderers.carrot : renderers.potato;
      drawStarTown(
        ctx,
        starTownRef.current,
        assets,
        w.player,
        w.hero,
        selectedHatRef.current,
        heroRendererST,
        renderers.spudShopkeeper,
      );
      return;
    }

    // 0. PLAYABLE WORLD 2: 'world2_level1' (City Entrance + Secret Sewer) & 'world2_level2' (Onion Jim's Street Race)
    if (w.world2.stage !== null) {
      const w2 = w.world2;
      if (w2.stage === WORLD2_LEVEL2_STAGE_ID) {
        const race = streetRaceRef.current;
        if (race) {
          const buddyRenderer =
            race.hero === 'potato' ? renderers.carrot : renderers.potato;
          const playerKartRenderer =
            race.hero === 'carrot' ? renderers.carrotKart : renderers.potatoKart;
          drawStreetRace(
            ctx,
            race,
            assets,
            buddyRenderer,
            playerKartRenderer,
            renderers.onionJimKart,
            renderers.star,
            renderers.poof,
            canvasWidth,
            canvasHeight,
          );
          drawShieldSparkles(ctx, rewardsRef.current, race.cameraX, 0);
          drawComicPopups(
            ctx,
            rewardsRef.current.popups,
            race.cameraX,
            0,
            canvasWidth,
            canvasHeight,
          );
        }
        return;
      }

      // 'world2_level4' — Building Boss (5 HP, 2 phases)
      if (w2.stage === WORLD2_LEVEL4_STAGE_ID) {
        const bs = boss2Ref.current;
        if (bs) {
          const heroRendererB2 =
            w.hero === 'carrot' ? renderers.carrot : renderers.potato;
          const shakeXB2 =
            w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
          const shakeYB2 =
            w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
          const vine = bossVineRef.current;
          const exploring = bs.phase === 'victory' && bossVineExploringRef.current;
          const lift = exploring ? vineCameraLift(vine) : 0;
          if (lift > 0) {
            ctx.fillStyle = '#dcebf2';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
          }
          ctx.save();
          ctx.translate(shakeXB2, shakeYB2 + lift);
          drawBuildingBoss(
            ctx,
            bs,
            w2,
            exploring ? {...w.player, x: -1000, isGrounded: false} : w.player,
            heroRendererB2,
            renderers.poof,
            assets,
            canvasWidth,
            canvasHeight,
            w.hero,
            selectedHatRef.current,
          );
          if (bs.phase === 'victory') {
            drawBossVineTransition(ctx, vine, BB_ARENA.floorY, w.hero, heroRendererB2,
              assets, selectedHatRef.current, exploring ? w.player : undefined);
          }
          if (!exploring) drawHeroRewardOverlay(ctx, w, 0, 0, canvasWidth, canvasHeight);
          if (w2.fadeAlpha > 0.01) {
            ctx.fillStyle = `rgba(250, 243, 227, ${w2.fadeAlpha})`;
            ctx.fillRect(-16, -16, canvasWidth + 32, canvasHeight + 32);
          }
          ctx.restore();
          if (exploring && vine.fadeAlpha > 0) {
            ctx.fillStyle = `rgba(233, 246, 218, ${vine.fadeAlpha})`;
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
          }
        }
        return;
      }

      // 'world2_level3' — Construction Site Climb (+ Boulder Hill & Waking Skyscraper)
      if (w2.stage === WORLD2_LEVEL3_STAGE_ID) {
        const cc = climbRef.current;
        if (cc) {
          const heroRendererCc =
            w.hero === 'carrot' ? renderers.carrot : renderers.potato;
          const shakeXCc =
            w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
          const shakeYCc =
            w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
          ctx.save();
          ctx.translate(shakeXCc, shakeYCc);
          drawConstructionClimb(
            ctx,
            cc,
            w2,
            w.player,
            heroRendererCc,
            renderers.brawlerSlab,
            renderers.brawlerPillar,
            renderers.star,
            renderers.poof,
            assets,
            canvasWidth,
            canvasHeight,
            w.hero,
            selectedHatRef.current,
          );
          drawHeroRewardOverlay(
            ctx,
            w,
            cc.cameraX,
            0,
            canvasWidth,
            canvasHeight,
          );
          if (w2.fadeAlpha > 0.01) {
            ctx.fillStyle = `rgba(250, 243, 227, ${w2.fadeAlpha})`;
            ctx.fillRect(-16, -16, canvasWidth + 32, canvasHeight + 32);
          }
          ctx.restore();
        }
        return;
      }

      // 'world2_level1', Part B — Rooftop Scramble (+ Chute -> Awning -> Kart transition)
      if (w2.inRooftopScramble) {
        const heroRendererRt =
          w.hero === 'carrot' ? renderers.carrot : renderers.potato;
        const playerKartRendererRt =
          w.hero === 'carrot' ? renderers.carrotKart : renderers.potatoKart;
        const buddyRendererRt =
          w.hero === 'potato' ? renderers.carrot : renderers.potato;
        const shakeXRt =
          w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
        const shakeYRt =
          w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
        ctx.save();
        ctx.translate(shakeXRt, shakeYRt);
        const rtDraw = rooftopRef.current;
        drawRooftopScramble(
          ctx,
          rtDraw,
          w2,
          w.player,
          w.hero,
          heroRendererRt,
          renderers.brawlerSlab,
          renderers.brawlerPillar,
          renderers.star,
          renderers.flagRegular,
          renderers.goalMound,
          renderers.poof,
          playerKartRendererRt,
          renderers.onionJimKart,
          buddyRendererRt,
          assets,
          canvasWidth,
          canvasHeight,
          selectedHatRef.current,
        );
        if (rtDraw.phase === 'playing' || rtDraw.phase === 'flag_unfurl') {
          drawHeroRewardOverlay(
            ctx,
            w,
            rtDraw.cameraX,
            0,
            canvasWidth,
            canvasHeight,
            rtDraw.phase === 'playing',
            rtDraw.phase === 'playing',
          );
        }
        if (w2.fadeAlpha > 0.01) {
          ctx.fillStyle = `rgba(250, 243, 227, ${w2.fadeAlpha})`;
          ctx.fillRect(-16, -16, canvasWidth + 32, canvasHeight + 32);
        }
        ctx.restore();
        return;
      }

      // 'world2_level1' — Secret Sewer Sub-Area
      if (w2.inSewerSecret) {
        const sw = sewerRef.current;
        const heroRendererSw =
          w.hero === 'carrot' ? renderers.carrot : renderers.potato;
        const shakeXSw =
          w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
        const shakeYSw =
          w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
        ctx.save();
        ctx.translate(shakeXSw, shakeYSw);
        drawSewerLevel(
          ctx,
          sw,
          assets['bg_sewer_secret'],
          assets,
          renderers.sewerRat,
          renderers.sewerRatLeader,
          renderers.star,
          renderers.poof,
          canvasWidth,
          canvasHeight,
        );
        const pSw = w.player;
        const psxSw = pSw.x - sw.cameraX;
        const blinkSkipSw =
          pSw.invulnTimer > 0 && Math.floor(pSw.invulnTimer * 12) % 2 === 1;
        if (pSw.isGrounded) {
          ctx.save();
          ctx.fillStyle = THEME.shadowInk;
          ctx.beginPath();
          ctx.ellipse(
            psxSw + pSw.w * 0.5,
            pSw.y + pSw.h + 2,
            Math.max(0, pSw.w * 0.5),
            6,
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        if (blinkSkipSw) ctx.globalAlpha = 0.35;
        ctx.translate(psxSw + pSw.w * 0.5, pSw.y + pSw.h);
        ctx.scale(pSw.squashX, pSw.squashY);
        heroRendererSw.draw(
          ctx,
          pSw.animState,
          -pSw.drawW / 2,
          -pSw.drawH + 4,
          pSw.drawW,
          pSw.drawH,
          assets,
          pSw.facing === 'left',
        );
        drawHeroHat(
          ctx,
          selectedHatRef.current,
          0,
          -pSw.drawH + 4,
          pSw.drawW,
          pSw.drawH,
          pSw.facing === 'left' ? -1 : 1,
          pSw.hurtTimer > 0.05,
          w2.time,
          w.hero,
        );
        ctx.restore();
        drawHeroRewardOverlay(ctx, w, sw.cameraX, 0, canvasWidth, canvasHeight);
        if (w2.fadeAlpha > 0.01) {
          ctx.fillStyle = `rgba(34, 30, 24, ${w2.fadeAlpha})`;
          ctx.fillRect(-16, -16, canvasWidth + 32, canvasHeight + 32);
        }
        ctx.restore();
        return;
      }

      // 'world2_level1' — City Entrance
      const heroRendererW2 =
        w.hero === 'carrot' ? renderers.carrot : renderers.potato;
      const shakeXW2 =
        w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
      const shakeYW2 =
        w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;

      ctx.save();
      ctx.translate(shakeXW2, shakeYW2);

      // Full-viewport aspect-safe bg_city_entrance backdrop + cracked sidewalk
      drawCityEntranceBackdrop(
        ctx,
        assets['bg_city_entrance'],
        canvasWidth,
        canvasHeight,
        w2.time,
      );
      // Interactive arched wooden hillside tunnel door (locked -> swinging open golden lantern glow!)
      drawTunnelDoor(
        ctx,
        w2.doorOpenProgress,
        w2.doorState === 'locked',
        w2.time,
      );
      // Loose rattling secret manhole cover on left-mid sidewalk (+ pop-open exit cover near tunnel door!)
      drawSidewalkManhole(
        ctx,
        sewerRef.current,
        w.player.x,
        w.player.w,
        w2.time,
        false,
      );
      if (sewerRef.current.exitPopTimer > 0) {
        drawSidewalkManhole(
          ctx,
          sewerRef.current,
          w.player.x,
          w.player.w,
          w2.time,
          true,
        );
      }
      // Two Building Material Brawlers (brawler_slab & brawler_pillar)
      for (const b of w2.brawlers) {
        drawBrawlerEntity(
          ctx,
          b,
          b.kind === 'slab' ? renderers.brawlerSlab : renderers.brawlerPillar,
          assets,
          0,
          w2.time,
        );
      }
      // Active Hero (Potato or Carrot) firmly grounded on sidewalk!
      const pW2 = w.player;
      const blinkSkipW2 =
        pW2.invulnTimer > 0 && Math.floor(pW2.invulnTimer * 12) % 2 === 1;
      if (pW2.isGrounded) {
        ctx.save();
        ctx.fillStyle = THEME.shadowInk;
        ctx.beginPath();
        ctx.ellipse(
          pW2.x + pW2.w * 0.5,
          pW2.y + pW2.h + 2,
          Math.max(0, pW2.w * 0.5),
          6,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      if (blinkSkipW2) ctx.globalAlpha = 0.35;
      ctx.translate(pW2.x + pW2.w * 0.5, pW2.y + pW2.h);
      ctx.scale(pW2.squashX, pW2.squashY);
      heroRendererW2.draw(
        ctx,
        pW2.animState,
        -pW2.drawW / 2,
        -pW2.drawH + 4,
        pW2.drawW,
        pW2.drawH,
        assets,
        pW2.facing === 'left',
      );
      drawHeroHat(
        ctx,
        selectedHatRef.current,
        0,
        -pW2.drawH + 4,
        pW2.drawW,
        pW2.drawH,
        pW2.facing === 'left' ? -1 : 1,
        pW2.hurtTimer > 0.05,
        w2.time,
        w.hero,
      );
      ctx.restore();

      drawW2Vfx(ctx, w2, renderers.poof, assets, 0);
      drawHeroRewardOverlay(ctx, w, 0, 0, canvasWidth, canvasHeight);

      // Soft warm sketchbook fade curtain bridging mirror ripple & tunnel entry
      if (w2.fadeAlpha > 0.01) {
        ctx.fillStyle = `rgba(250, 243, 227, ${w2.fadeAlpha})`;
        ctx.fillRect(-16, -16, canvasWidth + 32, canvasHeight + 32);
      }
      ctx.restore();
      return;
    }

    // 1. Seamless parallax sketchbook background OR static interior bakery backdrop
    drawBackground(
      ctx,
      assets[bgKey],
      canvasWidth,
      canvasHeight,
      THEME.paperBg,
      isBoss ? 0 : w.cameraX * 0.35,
      0,
    );

    // Subtle faint notebook lines on outdoor sketchbook pages
    if (!isBoss) {
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 172, 204, 0.14)';
      ctx.lineWidth = 1;
      for (let y = 78; y < canvasHeight; y += 44) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    const shakeX =
      w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;
    const shakeY =
      w.shakeTimer > 0 ? (Math.random() * 2 - 1) * w.shakeAmp : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 2. Background doodles
    drawBackgroundDoodles(ctx, w);

    // 2b. Level 1: Distant hand-drawn bakery visible far off on the horizon!
    if (w.levelDef.hasHorizonBakery) {
      drawHorizonBakery(
        ctx,
        w.cameraX,
        w.levelDef.worldWidth,
        w.levelDef.groundY,
        canvasWidth,
        w.time,
      );
    }

    // 2c. Level 3: Distant bakery door sightline preview when near the flour mill!
    if (w.levelDef.showMillBakerySightline) {
      drawDistantBakeryDoorSightline(
        ctx,
        w.cameraX,
        w.levelDef.worldWidth,
        w.levelDef.groundY,
        canvasWidth,
      );
    }

    // 2d. Level 2: Giant hand-drawn apple trees behind playfield!
    if (w.levelDef.appleTrees) {
      for (const tree of w.levelDef.appleTrees) {
        drawAppleTree(ctx, tree, w.cameraX, canvasWidth, w.time);
      }
    }
    // 2d-ii. Level 2 Optional Discovery: High trunk hollow + peeking red flag tip & exit chute
    if (w.levelDef.regularIndex === 2) {
      drawTrunkHollow(ctx, w.cameraX, canvasWidth, w.hasAppleFlag, w.time);
      drawSlideExitChute(ctx, w.cameraX, canvasWidth, w.hasAppleFlag);
    }

    // 2e. Level 3: Giant hand-drawn flour mill with slowly spinning sails!
    if (w.levelDef.millX !== undefined) {
      drawFlourMill(
        ctx,
        w.levelDef.millX,
        w.levelDef.groundY,
        w.cameraX,
        canvasWidth,
        w.time,
      );
    }

    // 3. Ground terrain (rolling hills OR flat sketch_ground tiles OR bakery arena floor line)
    if (w.levelDef.isRollingHills) {
      drawRollingHillsGround(ctx, w);
    } else if (isBoss) {
      // Subtle grounded arena counter edge matching bg_bakery wooden floor!
      ctx.save();
      ctx.strokeStyle = 'rgba(65, 48, 34, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(90, w.levelDef.groundY + 1);
      ctx.lineTo(1286, w.levelDef.groundY + 1);
      ctx.stroke();
      // Left/right subtle vertical wall pencil ticks
      ctx.strokeStyle = 'rgba(65, 48, 34, 0.18)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(96, 170);
      ctx.lineTo(96, w.levelDef.groundY);
      ctx.moveTo(1280, 170);
      ctx.lineTo(1280, w.levelDef.groundY);
      ctx.stroke();
      ctx.restore();
    } else {
      const groundImg = assets['sketch_ground'];
      const tileW = getConfig('assetSketchGroundWidth') as number;
      const tileRatio = getConfig('assetSketchGroundAspectRatio') as number;
      const tileH = Math.round(tileW / tileRatio);
      for (const plat of w.groundPlatforms) {
        const sx = plat.x - w.cameraX;
        if (sx + plat.w < -40 || sx > canvasWidth + 40) continue;

        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, plat.y, plat.w, plat.h + 40);
        ctx.clip();
        ctx.fillStyle = '#c89d68';
        ctx.fillRect(sx, plat.y + 8, plat.w, plat.h + 40);

        const cols = Math.ceil(plat.w / (tileW - 10));
        for (let c = 0; c < cols; c++) {
          const dx = sx + c * (tileW - 10) - 5;
          drawAsset(ctx, groundImg, dx, plat.y - 4, tileW, tileH, (fctx) => {
            fctx.fillStyle = '#c89d68';
            fctx.fillRect(dx, plat.y, tileW, tileH);
            fctx.fillStyle = THEME.grassSage;
            fctx.fillRect(dx, plat.y, tileW, 20);
          });
          if (plat.h > tileH - 12) {
            ctx.fillStyle = '#b98d59';
            ctx.fillRect(dx, plat.y + tileH - 12, tileW, plat.h - tileH + 50);
          }
        }
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(sx + 2, plat.y + 1);
        ctx.lineTo(sx + plat.w - 2, plat.y + 1);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3a. Shallow Creek / Safe Flour Dips
    if (w.levelDef.waterZones) {
      for (const wz of w.levelDef.waterZones) {
        drawShallowCreek(ctx, wz, w.cameraX, w.levelDef.groundY, canvasWidth, w.time);
      }
    }

    // 3a-ii. Level 2 Dual-Path Root Arches & Signpost
    if (w.levelDef.rootArches) {
      for (const arch of w.levelDef.rootArches) {
        drawRootArch(ctx, arch, w.cameraX, canvasWidth);
      }
    }
    if (w.levelDef.dualPathSignX !== undefined) {
      drawDualPathSign(ctx, w.levelDef.dualPathSignX, w.cameraX, canvasWidth);
    }
    if (w.levelDef.sketchSigns) {
      for (const sign of w.levelDef.sketchSigns) {
        drawSketchSign(ctx, sign, w.cameraX, canvasWidth, w.time);
      }
    }

    // Subtle retry-path dashed arc from Level 1 bouncy leaf up toward wide smiling cloud
    const showcaseCloud = w.clouds.find((c) => c.id === 'l1_showcase_cloud');
    const retryLeaf = w.props.find((pr) => pr.id === 'l1_leaf_retry');
    if (showcaseCloud && retryLeaf) {
      drawLeafRetryArcHint(
        ctx,
        retryLeaf.x + retryLeaf.w * 0.5,
        retryLeaf.y,
        showcaseCloud.x + showcaseCloud.w - 30,
        showcaseCloud.y,
        w.cameraX,
        canvasWidth,
        w.time,
      );
    }

    // 3a-iii. Checkpoints (Hollow Stump / Flour Mill Post)
    if (w.levelDef.checkpoints) {
      for (const cp of w.levelDef.checkpoints) {
        drawCheckpointProp(
          ctx,
          cp,
          Boolean(w.activatedCheckpoints[cp.id]),
          w.levelDef.groundY,
          w.cameraX,
          canvasWidth,
          w.time,
        );
      }
    }

    // 3a-iv. Finish Clearing Signpost Mound (visible ahead in Levels 1–3!)
    if (w.levelDef.isSideScroller && !w.goalCutscene.active) {
      const mw = 155;
      const mh = Math.round(mw / (getConfig('assetGoalMoundAspectRatio') as number));
      const gy = getGroundSurfaceAt(w.levelDef, w.levelDef.goalX);
      renderers.goalMound.draw(
        ctx,
        w.goalMoundAnim,
        w.levelDef.goalX - w.cameraX - mw / 2,
        gy - mh + 10,
        mw,
        mh,
        assets,
        false,
      );
    }

    // 3a-v. Procedural course platforms (wooden bridge, branches, bouncy leaf, flour sacks, conveyors, rising dough)
    for (const pr of w.props) {
      if (pr.kind === 'bridge') {
        drawWoodenBridge(
          ctx,
          pr.x,
          pr.y,
          pr.w,
          w.levelDef.groundY,
          w.cameraX,
          canvasWidth,
          w.time,
        );
        if (w.levelDef.regularIndex === 1) {
          drawL1BridgeHollowEntrance(
            ctx,
            w.cameraX,
            w.levelDef.groundY,
            canvasWidth,
            secretFlagsRef.current.firefly || w.hasFireflyFlag,
            w.time,
          );
        }
      } else if (pr.kind === 'branch') {
        drawBranchPlatform(ctx, pr.x, pr.y, pr.w, pr.h, w.cameraX, canvasWidth);
      } else if (pr.kind === 'bouncy_leaf') {
        drawBouncyLeaf(
          ctx,
          pr.x,
          pr.y,
          pr.w,
          pr.squish,
          w.cameraX,
          canvasWidth,
          w.time,
          pr.baseGroundY,
        );
      } else if (pr.kind === 'flour_sack') {
        drawFlourSack(ctx, pr.x, pr.y, pr.w, pr.h, pr.squish, w.cameraX, canvasWidth);
      } else if (pr.kind === 'conveyor') {
        drawBreadConveyor(
          ctx,
          pr.x,
          pr.y,
          pr.w,
          pr.h,
          pr.conveyorSpeed ?? 96,
          w.levelDef.groundY,
          w.cameraX,
          canvasWidth,
          w.time,
        );
      } else if (pr.kind === 'rising_dough') {
        drawRisingDough(
          ctx,
          pr.x,
          pr.y,
          pr.w,
          pr.h,
          pr.squish,
          w.cameraX,
          canvasWidth,
          w.time,
        );
      }
    }

    // 3b. Level 3: Hand-drawn cake crumb trail leading to the bakery door!
    if (w.crumbs.length > 0) {
      ctx.save();
      for (const cr of w.crumbs) {
        const sx = cr.x - w.cameraX;
        if (sx < -20 || sx > canvasWidth + 20) continue;
        ctx.save();
        ctx.translate(sx, cr.y);
        ctx.rotate(cr.rot);
        ctx.fillStyle = cr.color;
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 1.6;
        if (cr.kind === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(-cr.size, cr.size * 0.6);
          ctx.lineTo(0, -cr.size * 0.9);
          ctx.lineTo(cr.size, cr.size * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0, cr.size * 0.62), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // 3c. Level 3: Giant hand-drawn Bakery Door landmark!
    if (w.levelDef.hasBakeryDoor) {
      const doorH = getConfig('assetBakeryDoorHeight') as number;
      const doorRatio = getConfig('assetBakeryDoorAspectRatio') as number;
      const doorW = Math.round(doorH * doorRatio);
      const dx = (w.levelDef.bakeryDoorX ?? 7540) - w.cameraX - doorW / 2;
      const dy = w.levelDef.groundY - doorH + 10;

      // Captain Cake's two skinny stick arms rising excitedly behind the shaking bakery door!
      if (w.bakeryDoorState === 'wiggle_open' && w.cakeArmsProgress > 0.01) {
        drawCaptainCakePeekingArms(
          ctx,
          dx + doorW / 2,
          dy,
          w.cakeArmsProgress,
          w.time,
        );
      }

      // Fluffy pastel frosting peeking out when door wiggles open!
      if (w.bakeryDoorState === 'wiggle_open') {
        const peek = 0.7 + Math.sin(w.time * 7) * 0.3;
        ctx.save();
        ctx.fillStyle = '#ffe2ee';
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 2.4;
        const cx = dx + doorW * 0.52;
        const cy = dy + doorH * 0.62;
        ctx.beginPath();
        ctx.arc(cx - 10, cy + 6, Math.max(0, 22 * peek), 0, Math.PI * 2);
        ctx.arc(cx + 8, cy - 8, Math.max(0, 19 * peek), 0, Math.PI * 2);
        ctx.arc(cx + 6, cy + 20, Math.max(0, 18 * peek), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      const wiggleRot =
        w.bakeryDoorState === 'wiggle_open'
          ? Math.sin(w.time * 10) * 0.045
          : 0;
      ctx.save();
      ctx.translate(dx + doorW / 2, dy + doorH);
      ctx.rotate(wiggleRot);
      renderers.bakeryDoor.draw(
        ctx,
        w.bakeryDoorAnim,
        -doorW / 2,
        -doorH,
        doorW,
        doorH,
        assets,
        false,
      );
      ctx.restore();
    }

    // 3c-ii. Level 3: Cozy Flour Chute secret entrance beside the Flour Mill!
    if (w.levelDef.regularIndex === 3) {
      drawL3FlourChuteEntrance(
        ctx,
        w.cameraX,
        canvasWidth,
        secretFlagsRef.current.flourSack || w.hasFlourSackFlag,
        w.time,
      );
    }

    // 3d. Level 4: Serving Plate waiting for Captain Cake + "Staff Only" door!
    if (isBoss) {
      drawL4StaffOnlyDoor(
        ctx,
        w.doorReveal,
        secretFlagsRef.current.crown || w.hasCrownFlag,
        w.time,
      );
      const plateW = getConfig('assetBakeryPlateWidth') as number;
      const plateRatio = getConfig('assetBakeryPlateAspectRatio') as number;
      const plateH = Math.round(plateW / plateRatio);
      const px = (w.levelDef.plateX ?? 1055) - plateW / 2;
      const py = w.levelDef.groundY - plateH + 14;
      drawAsset(ctx, assets['bakery_plate'], px, py, plateW, plateH, (fctx) => {
        fctx.fillStyle = '#e8eff4';
        fctx.strokeStyle = THEME.ink;
        fctx.lineWidth = 3;
        fctx.beginPath();
        fctx.ellipse(
          px + plateW / 2,
          py + plateH * 0.55,
          Math.max(0, plateW * 0.48),
          Math.max(0, plateH * 0.36),
          0,
          0,
          Math.PI * 2,
        );
        fctx.fill();
        fctx.stroke();
      });
    }

    // 4. Grinning Cloud Platforms (steady flat landing top surface!)
    const cloudRatio = getConfig('assetCloudAspectRatio') as number;
    for (const c of w.clouds) {
      const sx = c.x - w.cameraX;
      if (sx + c.w < -60 || sx > canvasWidth + 60) continue;

      const isExtraWide = c.w > 280;
      const drawW = isExtraWide ? 248 : c.w + 18;
      const drawH = Math.round(drawW / cloudRatio);
      const visualOffsetY = Math.max(-2, c.squish);
      const scaleY = clamp(1 - visualOffsetY * 0.012, 0.84, 1.05);
      const scaleX = clamp(1 + visualOffsetY * 0.008, 0.96, 1.1);

      ctx.save();
      ctx.translate(sx + c.w / 2, c.y + 14 + visualOffsetY);
      ctx.scale(scaleX, scaleY);

      if (isExtraWide) {
        // Flanking fluffy hand-drawn cloud wings so wide smiling clouds stay low-profile
        // (leaving clear sky over Enemy 2!) while matching the full 360px landing width!
        const halfW = c.w * 0.5;
        ctx.fillStyle = '#f8fcff';
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        // Left fluffy wing puff
        ctx.arc(-halfW + 34, 24, 34, Math.PI * 0.55, Math.PI * 1.45);
        ctx.arc(-halfW + 78, 8, 28, Math.PI, Math.PI * 1.9);
        // Right fluffy wing puff
        ctx.lineTo(halfW - 78, -14);
        ctx.arc(halfW - 78, 8, 28, Math.PI * 1.1, Math.PI * 2);
        ctx.arc(halfW - 34, 24, 34, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Soft sky-blue colored-pencil bottom shade strip matching cloud_platform palette
        ctx.fillStyle = 'rgba(184, 221, 240, 0.65)';
        ctx.beginPath();
        ctx.roundRect(-halfW + 18, 28, c.w - 36, 26, 14);
        ctx.fill();

        // Re-stroke bottom contour softly
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-halfW + 26, 56);
        ctx.quadraticCurveTo(-halfW * 0.45, 68, 0, 62);
        ctx.quadraticCurveTo(halfW * 0.45, 68, halfW - 26, 56);
        ctx.stroke();
      }

      renderers.cloud.draw(
        ctx,
        c.animState,
        -drawW / 2,
        -18,
        drawW,
        drawH,
        assets,
        false,
      );
      ctx.restore();

      if (c.grinTimer > 0.15) {
        ctx.save();
        ctx.strokeStyle = THEME.cloudBlue;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx - 6, c.y + 20);
        ctx.lineTo(sx - 15, c.y + 14);
        ctx.moveTo(sx + c.w + 6, c.y + 20);
        ctx.lineTo(sx + c.w + 15, c.y + 14);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Collectible Stars (Practice mode: one above each ascending cloud!)
    const starSize = getConfig('assetStarSize') as number;
    for (const s of w.stars) {
      if (s.collected) continue;
      const sx = s.x - w.cameraX;
      if (sx < -60 || sx > canvasWidth + 60) continue;
      const bobY = Math.sin(w.time * 3.0 + s.bobOffset) * 7;

      ctx.save();
      const grad = ctx.createRadialGradient(
        sx,
        s.y + bobY,
        4,
        sx,
        s.y + bobY,
        starSize * 0.78,
      );
      grad.addColorStop(0, 'rgba(255, 224, 115, 0.55)');
      grad.addColorStop(1, 'rgba(255, 224, 115, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, s.y + bobY, Math.max(0, starSize * 0.78), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      renderers.star.draw(
        ctx,
        s.animState,
        sx - starSize / 2,
        s.y + bobY - starSize / 2,
        starSize,
        starSize,
        assets,
        false,
      );
    }

    // 5b. Hidden Golden Sketch Pencil (Practice & World 1 Levels 1–4)
    if (w.goldenPencil && !w.goldenPencil.collected) {
      const gpx = w.goldenPencil.x - w.cameraX;
      if (gpx > -70 && gpx < canvasWidth + 70) {
        drawGoldenPencil(ctx, gpx, w.goldenPencil.y, w.time, 1.0, {
          dimmed: w.goldenPencil.alreadyFound,
        });
      }
    }

    // 6. Goal Pocket-to-Pole Flag Cutscene
    if (w.goalCutscene.active) {
      const gc = w.goalCutscene;
      // Optional small sketch mound under the planted flag on outdoor levels
      if (!isBoss) {
        const mw = 135;
        const mh = Math.round(mw / (getConfig('assetGoalMoundAspectRatio') as number));
        renderers.goalMound.draw(
          ctx,
          w.goalMoundAnim,
          gc.flagX - w.cameraX - mw / 2,
          gc.flagGroundY - mh + 10,
          mw,
          mh,
          assets,
          false,
        );
      }

      const useFireflyFlagFinish = w.levelDef.regularIndex === 1 && w.hasFireflyFlag;
      const useAppleFlagFinish = w.levelDef.regularIndex === 2 && w.hasAppleFlag;
      const useFlourSackFlagFinish = w.levelDef.regularIndex === 3 && w.hasFlourSackFlag;

      if (gc.phase === 'reach_pocket') {
        const tProg = clamp(gc.phaseTimer / 0.65, 0, 1);
        const px = w.player.x - w.cameraX + w.player.w + 4;
        const py =
          w.player.y + w.player.h * 0.56 - Math.sin(tProg * Math.PI * 0.65) * 44;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.35 + tProg * 0.35);
        ctx.strokeStyle = '#7b5835';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 22);
        ctx.lineTo(0, -18);
        ctx.stroke();
        ctx.fillStyle = useFireflyFlagFinish ? '#283854' : '#fff9ea';
        ctx.strokeStyle = useAppleFlagFinish
          ? '#df453b'
          : useFireflyFlagFinish
            ? '#d99b18'
            : useFlourSackFlagFinish
              ? '#d17865'
              : THEME.ink;
        ctx.lineWidth = useAppleFlagFinish || useFireflyFlagFinish || useFlourSackFlagFinish ? 2.4 : 2;
        ctx.fillRect(2, -16, 22, 16);
        ctx.strokeRect(2, -16, 22, 16);
        if (useAppleFlagFinish) {
          drawSketchAppleEmblem(ctx, 13, -8, 4.6, 1.3);
        } else if (useFireflyFlagFinish) {
          ctx.fillStyle = '#ffe15c';
          ctx.beginPath();
          ctx.arc(13, -8, 4.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (useFlourSackFlagFinish) {
          ctx.fillStyle = '#d17865';
          ctx.fillRect(7, -11, 12, 6);
        } else {
          ctx.fillStyle = THEME.starGold;
          ctx.fillRect(6, -12, 12, 6);
        }
        ctx.restore();
      }

      if (gc.phase === 'plant' || gc.phase === 'unfurl' || gc.phase === 'done') {
        const unfurl =
          gc.phase === 'plant' ? 0.22 : Math.max(0.22, gc.unfurlProgress);
        if (useFireflyFlagFinish) {
          drawFireflyFlagPlanted(
            ctx,
            gc.flagX - w.cameraX,
            gc.flagGroundY,
            unfurl,
            w.time,
          );
        } else if (useAppleFlagFinish) {
          drawAppleFlagPlanted(
            ctx,
            gc.flagX - w.cameraX,
            gc.flagGroundY,
            unfurl,
            w.time,
          );
        } else if (useFlourSackFlagFinish) {
          drawFlourSackFlagPlanted(
            ctx,
            gc.flagX - w.cameraX,
            gc.flagGroundY,
            unfurl,
            w.time,
          );
        } else {
          const isPractice = w.levelDef.mode === 'practice';
          const flagH = (isPractice
            ? getConfig('assetFlagPracticeHeight')
            : getConfig('assetFlagRegularHeight')) as number;
          const flagRatio = (isPractice
            ? getConfig('assetFlagPracticeAspectRatio')
            : getConfig('assetFlagRegularAspectRatio')) as number;
          const flagW = Math.round(flagH * flagRatio);
          const flagRenderer = isPractice
            ? renderers.flagPractice
            : renderers.flagRegular;
          const fx = gc.flagX - w.cameraX - flagW * 0.25;
          const fy = gc.flagGroundY - flagH - 12;

          ctx.save();
          ctx.beginPath();
          ctx.rect(fx - 8, fy - 12, flagW * (0.28 + 0.78 * unfurl) + 16, flagH + 24);
          ctx.clip();
          flagRenderer.draw(
            ctx,
            gc.flagAnimState,
            fx,
            fy,
            flagW,
            flagH,
            assets,
            false,
          );
          ctx.restore();
        }
      }
    } else if (isBoss && w.victoryFlagPlanted) {
      // Keep the planted Level 4 victory flag standing proudly while player explores!
      const gc = w.goalCutscene;
      const flagH = getConfig('assetFlagRegularHeight') as number;
      const flagRatio = getConfig('assetFlagRegularAspectRatio') as number;
      const flagW = Math.round(flagH * flagRatio);
      const fx = gc.flagX - w.cameraX - flagW * 0.25;
      const fy = gc.flagGroundY - flagH - 12;
      renderers.flagRegular.draw(
        ctx,
        gc.flagAnimState,
        fx,
        fy,
        flagW,
        flagH,
        assets,
        false,
      );
    }

    // 7. One-at-a-Time Enemies (Levels 1–3)
    for (const e of w.enemies) {
      if (!e.spawned || e.state === 'defeated' || e.state === 'waiting') continue;
      const sx = e.x - w.cameraX;
      if (sx + e.drawW < -80 || sx > canvasWidth + 80) continue;

      const renderer = renderers.enemies[e.def.kind];
      const flipX = e.facing === 'left';
      const footX = sx + e.hitW / 2;
      const footY = e.y + e.hitH;

      // Ground contact shadow ellipse
      ctx.save();
      ctx.fillStyle = THEME.shadowInk;
      ctx.beginPath();
      ctx.ellipse(
        footX,
        footY + 2,
        Math.max(0, e.hitW * 0.52),
        Math.max(0, 7),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();

      // Forward-lean rotation for quick runners & dashing start-stop runners
      ctx.save();
      ctx.translate(footX, footY);
      if (Math.abs(e.leanAngle) > 0.005) {
        ctx.rotate(e.leanAngle);
      }
      if (e.state === 'stop_telegraph') {
        const sq = 1 + Math.sin(e.waveCycle * 22) * 0.07;
        ctx.scale(sq, 2 - sq);
      }
      renderer.draw(
        ctx,
        e.animState,
        -e.drawW / 2,
        -e.drawH + 6,
        e.drawW,
        e.drawH,
        assets,
        flipX,
      );
      ctx.restore();

      if (
        e.state === 'wave' ||
        e.state === 'charge' ||
        e.state === 'stop_telegraph' ||
        e.state === 'dash'
      ) {
        drawWaveTelegraph(ctx, e, sx);
      }
    }

    // 8. Level 4 Boss: Captain Cake!
    if (w.boss && w.boss.active) {
      const b = w.boss;
      const bx = b.x + b.w / 2;
      const by = b.y + b.h;
      const layerScale =
        b.state === 'defeated'
          ? 0.68
          : b.layers >= 3
            ? 1.0
            : b.layers === 2
              ? 0.88
              : 0.74;
      const drawW = b.drawW * (b.state === 'defeated' ? 0.92 : 1.0);
      const drawH = b.drawH * layerScale;

      // Ground shadow (skip when resting inside plate)
      if (b.state !== 'defeated') {
        ctx.save();
        ctx.fillStyle = THEME.shadowInk;
        ctx.beginPath();
        ctx.ellipse(bx, w.levelDef.groundY + 4, Math.max(0, b.w * 0.62), 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Wobble tilt while dizzy!
      const wobble =
        b.state === 'bonk_dizzy'
          ? Math.sin(b.wobblePhase * 11) * 0.08
          : b.state === 'charge_run'
            ? (b.vx >= 0 ? 1 : -1) * 0.07
            : 0;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(wobble);
      ctx.scale(b.squashX, b.squashY);
      renderers.captainCake.draw(
        ctx,
        b.animState,
        -drawW / 2,
        -drawH + 8,
        drawW,
        drawH,
        assets,
        b.facing === 'left',
      );
      ctx.restore();

      // Clear CHARGE_PREP telegraph ticks (~1s)
      if (b.state === 'charge_prep') {
        const pulse = Math.sin(b.wobblePhase * 22);
        ctx.save();
        ctx.strokeStyle = '#d9534f';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
          const sx = bx + side * 66;
          const sy = b.y + 18 + pulse * 4;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + side * 18, sy - 14);
          ctx.moveTo(sx + side * 4, sy + 14);
          ctx.lineTo(sx + side * 22, sy + 8);
          ctx.stroke();
        }
        ctx.fillStyle = '#fff9ea';
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(bx - 52, b.y - 44, 104, 28, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#c94139';
        ctx.font = `700 14px ${THEME.fontDisplay}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CHARGE!', bx, b.y - 29);
        ctx.restore();
      }

      // Clear BONK_DIZZY spiral + spinning star doodles + stomp cue (~3s window!)
      if (b.state === 'bonk_dizzy') {
        const dizzyDur = assistOnRef.current ? 3.5 : 3.0;
        const remainFrac = clamp(1 - b.stateTimer / dizzyDur, 0, 1);

        ctx.save();
        // Spinning oval orbit of cute sketched stars overhead
        const orbitY = b.y - 20;
        for (let i = 0; i < 3; i++) {
          const ang = b.wobblePhase * 4.5 + (i * Math.PI * 2) / 3;
          const sx = bx + Math.cos(ang) * 48;
          const sy = orbitY + Math.sin(ang) * 12;
          ctx.fillStyle = THEME.starGold;
          ctx.strokeStyle = THEME.ink;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Compact timer pill above stars: "STOMP!"
        ctx.fillStyle = '#fff9ea';
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(bx - 48, b.y - 68, 96, 26, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#3f7539';
        ctx.font = `700 13px ${THEME.fontDisplay}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.hitConsumedInDizzy ? 'OUCH!' : 'STOMP!', bx, b.y - 54);

        // Mini radial/line countdown under pill
        ctx.fillStyle = 'rgba(45, 40, 34, 0.2)';
        ctx.fillRect(bx - 36, b.y - 38, 72, 5);
        ctx.fillStyle = remainFrac > 0.3 ? '#68a65a' : '#e08b4c';
        ctx.fillRect(bx - 36, b.y - 38, 72 * remainFrac, 5);
        ctx.restore();
      }
    }

    // 9. Active Hero (Potato OR Carrot — identical hitbox!)
    const p = w.player;
    const psx = p.x - w.cameraX;
    const blinkSkip =
      p.invulnTimer > 0 && Math.floor(p.invulnTimer * 12) % 2 === 1;
    const heroRenderer =
      w.hero === 'carrot' ? renderers.carrot : renderers.potato;

    if (p.isGrounded) {
      ctx.save();
      ctx.fillStyle = THEME.shadowInk;
      ctx.beginPath();
      ctx.ellipse(
        psx + p.w / 2,
        p.y + p.h + 2,
        Math.max(0, p.w * 0.5),
        Math.max(0, 6),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }

    const flourVis = computeFlourVisualState(p.flourCoveredTimer, w.time);
    ctx.save();
    if (blinkSkip) ctx.globalAlpha = 0.35;
    const pAnchorX = psx + p.w / 2 + flourVis.offsetX;
    const pAnchorY = p.y + p.h;
    ctx.translate(pAnchorX, pAnchorY);
    ctx.scale(p.squashX * flourVis.scaleX, p.squashY * flourVis.scaleY);
    heroRenderer.draw(
      ctx,
      p.animState,
      -p.drawW / 2,
      -p.drawH + 4,
      p.drawW,
      p.drawH,
      assets,
      p.facing === 'left',
    );
    drawHeroHat(
      ctx,
      selectedHatRef.current,
      0,
      -p.drawH + 4,
      p.drawW,
      p.drawH,
      p.facing === 'left' ? -1 : 1,
      p.hurtTimer > 0.05,
      w.time,
      w.hero,
    );
    if (flourVis.alpha > 0.01) {
      drawFlourDustOverlay(
        ctx,
        w.hero,
        selectedHatRef.current,
        0,
        -p.drawH + 4,
        p.drawW,
        p.drawH,
        p.facing === 'left' ? -1 : 1,
        p.hurtTimer > 0.05,
        w.time,
        flourVis.alpha,
      );
    }
    ctx.restore();

    // 9b. Golden Sketch Shield, Sparkles & Loot Drops (World 1)
    if (w.secretRoom.active === 'none' && w.treehouse.mode === 'none') {
      drawHeroRewardOverlay(
        ctx,
        w,
        w.cameraX,
        0,
        canvasWidth,
        canvasHeight,
        !w.goalCutscene.active,
        !w.goalCutscene.active,
      );
    }

    // 10. Pencil Dust Poofs & Big Billowing Flour Puff Clouds
    const poofW = getConfig('assetPencilPoofWidth') as number;
    const poofRatio = getConfig('assetPencilPoofAspectRatio') as number;
    const poofH = Math.round(poofW / poofRatio);
    for (const pf of w.poofs) {
      const alpha = clamp(1 - pf.age / pf.maxAge, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      const rw = poofW * pf.scale;
      const rh = poofH * pf.scale;
      renderers.poof.draw(
        ctx,
        pf.animState,
        pf.x - w.cameraX - rw / 2,
        pf.y - rh / 2,
        rw,
        rh,
        assets,
        false,
      );
      ctx.restore();
    }
    for (const fc of w.flourClouds) {
      drawFlourCloudPuff(
        ctx,
        fc.x,
        fc.y,
        fc.age,
        fc.maxAge,
        fc.scale,
        fc.seed,
        w.cameraX,
        canvasWidth,
      );
    }

    // 11. Particles
    for (const pt of w.particles) {
      const alpha = clamp(1 - pt.life / pt.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x - w.cameraX, pt.y);
      ctx.rotate(pt.rotation);
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = 1.4;
      if (pt.shape === 'flour') {
        const r = Math.max(0, pt.size * 0.56);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = 'rgba(82, 74, 62, 0.34)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (pt.shape === 'confetti') {
        ctx.fillRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
        ctx.strokeRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
      } else if (pt.shape === 'frosting') {
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, pt.size * 0.55), 0, Math.PI * 2);
        ctx.arc(pt.size * 0.45, 2, Math.max(0, pt.size * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (pt.shape === 'spark') {
        ctx.beginPath();
        ctx.moveTo(-pt.size, 0);
        ctx.lineTo(pt.size, 0);
        ctx.moveTo(0, -pt.size);
        ctx.lineTo(0, pt.size);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else if (pt.shape === 'heart') {
        const s = pt.size * 0.8;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s * 1.4, 0, -s * 1.2, -s * 1.1, 0, -s * 0.3);
        ctx.bezierCurveTo(s * 1.2, -s * 1.1, s * 1.4, 0, 0, s);
        ctx.fill();
        ctx.stroke();
      } else if (pt.shape === 'swoosh') {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, pt.size * 0.65);
        ctx.quadraticCurveTo(pt.size * 0.22, 0, 0, -pt.size * 0.65);
        ctx.stroke();
      } else if (pt.shape === 'note') {
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size * 0.65, pt.size * 0.48, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pt.size * 0.55, 0);
        ctx.lineTo(pt.size * 0.55, -pt.size * 1.8);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, pt.size * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 12. Floating Sketch Score Text
    ctx.save();
    ctx.font = `700 22px ${THEME.fontDisplay}`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff9ea';
    for (const tx of w.texts) {
      const alpha = clamp(1 - tx.life / tx.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.strokeText(tx.text, tx.x - w.cameraX, tx.y);
      ctx.fillStyle = tx.color;
      ctx.fillText(tx.text, tx.x - w.cameraX, tx.y);
    }
    ctx.restore();

    // 13. Backtracking Missed-Enemy Arrow when reaching finish with < 5 defeated!
    if (
      w.showMissedEnemyArrow &&
      !w.goalCutscene.active &&
      w.treehouse.mode === 'none' &&
      w.secretRoom.active === 'none'
    ) {
      drawMissedEnemyArrow(ctx, canvasWidth, w.enemiesStomped, w.time);
    }

    // 13b. Secret Rooms (Level 1 Firefly Hollow, Level 3 Midnight Pantry, Level 4 Dressing Room + World 2 Portal!)
    if (w.secretRoom.active !== 'none') {
      const sr = w.secretRoom;
      const inMirrorRipple =
        sr.active === 'dressing_room' && sr.mirrorPortalState === 'rippling';
      const rippleP = inMirrorRipple
        ? clamp(sr.mirrorRippleTimer / MIRROR_RIPPLE_DURATION, 0, 1)
        : 0;

      if (sr.active === 'firefly_hollow') {
        drawFireflyHollowRoom(
          ctx,
          canvasWidth,
          canvasHeight,
          sr.litFireflies,
          w.hasFireflyFlag,
          w.time,
        );
      } else if (sr.active === 'midnight_pantry') {
        drawMidnightPantryRoom(
          ctx,
          canvasWidth,
          canvasHeight,
          sr.doughY,
          sr.tinSquish,
          w.hasFlourSackFlag,
          w.time,
        );
      } else if (sr.active === 'dressing_room') {
        drawDressingRoom(
          ctx,
          canvasWidth,
          canvasHeight,
          sr.candleLitTimers,
          sr.portraitGrinTimer,
          w.hasCrownFlag,
          w.time,
          {
            active: sr.mirrorPortalState !== 'inactive',
            proximity: sr.mirrorProximity,
            rippleProgress: rippleP,
          },
        );
      }

      // Draw hero inside active secret room (or diving/sinking into the mirror ripple!)
      if (inMirrorRipple) {
        const diveT = clamp(rippleP / 0.56, 0, 1);
        const ease = diveT * diveT;
        const mcx = L4_VANITY_MIRROR.x + L4_VANITY_MIRROR.w * 0.5;
        const mcy = L4_VANITY_MIRROR.y + L4_VANITY_MIRROR.h * 0.5;
        const hx = sr.mirrorDiveStartX + (mcx - sr.mirrorDiveStartX) * ease;
        const hy = sr.mirrorDiveStartY + (mcy - sr.mirrorDiveStartY) * ease - Math.sin(diveT * Math.PI) * 24;
        const hScale = Math.max(0.05, 1 - ease * 0.92);
        const hAlpha = clamp(1 - ease * 1.12, 0, 1);
        if (hAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = hAlpha;
          ctx.translate(hx, hy);
          ctx.rotate(ease * (p.facing === 'left' ? -0.45 : 0.45));
          ctx.scale(hScale, hScale);
          heroRenderer.draw(
            ctx,
            p.animState,
            -p.drawW / 2,
            -p.drawH * 0.5,
            p.drawW,
            p.drawH,
            assets,
            p.facing === 'left',
          );
          drawHeroHat(
            ctx,
            selectedHatRef.current,
            0,
            -p.drawH * 0.5,
            p.drawW,
            p.drawH,
            p.facing === 'left' ? -1 : 1,
            p.hurtTimer > 0.05,
            w.time,
            w.hero,
          );
          ctx.restore();
        }
      } else {
        if (p.isGrounded) {
          ctx.save();
          ctx.fillStyle = THEME.shadowInk;
          ctx.beginPath();
          ctx.ellipse(p.x + p.w * 0.5, p.y + p.h + 2, Math.max(0, p.w * 0.5), 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        const srFlourVis = computeFlourVisualState(p.flourCoveredTimer, w.time);
        ctx.save();
        ctx.translate(p.x + p.w * 0.5 + srFlourVis.offsetX, p.y + p.h);
        ctx.scale(p.squashX * srFlourVis.scaleX, p.squashY * srFlourVis.scaleY);
        heroRenderer.draw(
          ctx,
          p.animState,
          -p.drawW / 2,
          -p.drawH + 4,
          p.drawW,
          p.drawH,
          assets,
          p.facing === 'left',
        );
        drawHeroHat(
          ctx,
          selectedHatRef.current,
          0,
          -p.drawH + 4,
          p.drawW,
          p.drawH,
          p.facing === 'left' ? -1 : 1,
          p.hurtTimer > 0.05,
          w.time,
          w.hero,
        );
        if (srFlourVis.alpha > 0.01) {
          drawFlourDustOverlay(
            ctx,
            w.hero,
            selectedHatRef.current,
            0,
            -p.drawH + 4,
            p.drawW,
            p.drawH,
            p.facing === 'left' ? -1 : 1,
            p.hurtTimer > 0.05,
            w.time,
            srFlourVis.alpha,
          );
        }
        ctx.restore();
      }

      // Local secret room sparkle & flour particles
      for (const pt of sr.particles) {
          const alpha = clamp(1 - pt.life / pt.maxLife, 0, 1);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rotation);
          ctx.fillStyle = pt.color;
          ctx.strokeStyle = THEME.ink;
          ctx.lineWidth = 1.4;
          if (pt.shape === 'flour') {
            ctx.fillStyle = pt.color;
            ctx.strokeStyle = 'rgba(82, 74, 62, 0.32)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(0, pt.size * 0.56), 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (pt.shape === 'confetti') {
            ctx.fillRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
            ctx.strokeRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
          } else {
            ctx.beginPath();
            ctx.moveTo(-pt.size, 0);
            ctx.lineTo(pt.size, 0);
            ctx.moveTo(0, -pt.size);
            ctx.lineTo(0, pt.size);
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = 2.6;
            ctx.stroke();
          }
          ctx.restore();
        }

        // Local floating text
        ctx.save();
        ctx.font = `700 25px ${THEME.fontDisplay}`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = '#241f1a';
        for (const tx of sr.texts) {
          const alpha = clamp(1 - tx.life / tx.maxLife, 0, 1);
          ctx.globalAlpha = alpha;
          ctx.strokeText(tx.text, tx.x, tx.y);
          ctx.fillStyle = tx.color;
          ctx.fillText(tx.text, tx.x, tx.y);
        }
        ctx.restore();

      // Full-canvas concentric wavy ripple bloom bridging into World 2!
      if (inMirrorRipple) {
        drawWorld2RippleBloom(
          ctx,
          canvasWidth,
          canvasHeight,
          rippleP,
          L4_VANITY_MIRROR.x + L4_VANITY_MIRROR.w * 0.5,
          L4_VANITY_MIRROR.y + L4_VANITY_MIRROR.h * 0.5,
          w.time,
        );
      }
    }

    // 14. Level 2 Optional Discovery: Paper-whoosh enter transition, Cozy Treehouse Interior & Trunk Slide!
    if (w.levelDef.regularIndex === 2 && w.treehouse.mode !== 'none') {
      const th = w.treehouse;
      if (th.mode === 'entering') {
        const prog = clamp(th.timer / 0.36, 0, 1);
        const hcx = L2_HOLLOW.centerX - w.cameraX;
        const hcy = L2_HOLLOW.centerY;
        const maxR = Math.hypot(canvasWidth, canvasHeight);
        const radius = Math.max(0, maxR * (1 - prog * prog));
        ctx.save();
        ctx.fillStyle = `rgba(248, 235, 208, ${0.35 + prog * 0.62})`;
        ctx.beginPath();
        ctx.rect(0, 0, canvasWidth, canvasHeight);
        ctx.arc(hcx, hcy, radius, 0, Math.PI * 2, true);
        ctx.fill();
        ctx.restore();
      } else if (th.mode === 'inside') {
        drawTreehouseInteriorBack(
          ctx,
          canvasWidth,
          canvasHeight,
          w.hasAppleFlag,
          th.hatchOpenProgress,
          w.time,
        );
        if (!w.hasAppleFlag) {
          drawFoldedAppleFlagCollectible(
            ctx,
            L2_TREEHOUSE_ROOM.flagX,
            L2_TREEHOUSE_ROOM.flagY,
            w.time,
          );
        }

        // Ground shadow inside room
        if (p.isGrounded) {
          ctx.save();
          ctx.fillStyle = THEME.shadowInk;
          ctx.beginPath();
          ctx.ellipse(
            p.x + p.w * 0.5,
            L2_TREEHOUSE_ROOM.floorY + 2,
            Math.max(0, p.w * 0.5),
            6,
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.restore();
        }

        // Draw hero (Potato or Carrot) with full animation & squash/stretch!
        ctx.save();
        ctx.translate(p.x + p.w * 0.5, p.y + p.h);
        ctx.scale(p.squashX, p.squashY);
        heroRenderer.draw(
          ctx,
          p.animState,
          -p.drawW / 2,
          -p.drawH + 4,
          p.drawW,
          p.drawH,
          assets,
          p.facing === 'left',
        );
        drawHeroHat(
          ctx,
          selectedHatRef.current,
          0,
          -p.drawH + 4,
          p.drawW,
          p.drawH,
          p.facing === 'left' ? -1 : 1,
          p.hurtTimer > 0.05,
          w.time,
          w.hero,
        );
        ctx.restore();

        // Treehouse sparkle particles
        for (const pt of th.particles) {
          const alpha = clamp(1 - pt.life / pt.maxLife, 0, 1);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rotation);
          ctx.fillStyle = pt.color;
          ctx.strokeStyle = THEME.ink;
          ctx.lineWidth = 1.4;
          if (pt.shape === 'confetti') {
            ctx.fillRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
            ctx.strokeRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
          } else if (pt.shape === 'spark') {
            ctx.beginPath();
            ctx.moveTo(-pt.size, 0);
            ctx.lineTo(pt.size, 0);
            ctx.moveTo(0, -pt.size);
            ctx.lineTo(0, pt.size);
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = 2.6;
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(0, pt.size * 0.55), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Treehouse floating text ("Apple Flag!")
        ctx.save();
        ctx.font = `700 26px ${THEME.fontDisplay}`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = '#fff9ea';
        for (const tx of th.texts) {
          const alpha = clamp(1 - tx.life / tx.maxLife, 0, 1);
          ctx.globalAlpha = alpha;
          ctx.strokeText(tx.text, tx.x, tx.y);
          ctx.fillStyle = tx.color;
          ctx.fillText(tx.text, tx.x, tx.y);
        }
        ctx.restore();
      } else if (th.mode === 'sliding') {
        drawTrunkSlideCutaway(
          ctx,
          canvasWidth,
          canvasHeight,
          th.slideProgress,
          w.time,
          (hx, hy, ang) => {
            ctx.save();
            ctx.translate(hx, hy);
            ctx.rotate(ang);
            heroRenderer.draw(
              ctx,
              p.animState,
              -p.drawW / 2,
              -p.drawH + 6,
              p.drawW,
              p.drawH,
              assets,
              false,
            );
            drawHeroHat(
              ctx,
              selectedHatRef.current,
              0,
              -p.drawH + 6,
              p.drawW,
              p.drawH,
              1,
              false,
              w.time,
              w.hero,
            );
            ctx.restore();
          },
        );
      }
    }

    ctx.restore();
  };

  // --- REF-CACHED GAME LOOP ---
  const updateRef = useRef(update);
  const drawRef = useRef(draw);
  updateRef.current = update;
  drawRef.current = draw;

  const drawCanvasFrame = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawRef.current(ctx);
  }, []);

  const handleCancelInput = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    const cancelPressed = input.actions.cancel;
    if (cancelPressed && !lastCancelRef.current) {
      const currentStatus = gameStateRef.current.status;
      if (currentStatus === 'START') {
        if (isAudioSetupOpenRef.current) {
          setIsAudioSetupOpen(false);
          customAudioManager.stopAllLevelMusicImmediate();
          customAudioManager.stopBuiltInImmediate();
          if (!customAudioManager.isMusicMuted()) {
            const m = customAudioManager.getMusicMode();
            if (m !== 'builtin' && customAudioManager.hasPlayableCustomSlot('titleSong')) {
              customAudioManager.ensureTitleSongPlaying({restart: false, isTest: false});
            } else if (m === 'builtin' || m === 'automatic') {
              customAudioManager.ensureBuiltInPlaying('title', {restart: false, isTest: false});
            }
          }
        } else if (isHowToPlayOpenRef.current) {
          setIsHowToPlayOpen(false);
        } else {
          exitChat({}).catch(() => {});
        }
      } else if (currentStatus === 'PLAYING') {
        if (isHowToPlayOpenRef.current) {
          setIsHowToPlayOpen(false);
        } else {
          setIsGameMenuOpen((prev) => !prev);
        }
      } else if (
        currentStatus === 'GAME_OVER' ||
        currentStatus === 'VICTORY' ||
        currentStatus === 'LEVEL_COMPLETE'
      ) {
      stopJungleAmbience();
      isWorld3JungleActiveRef.current = false;
      setIsWorld3JungleActive(false);
      jungleLevel1Ref.current = null;
      bossVineRef.current = createInitialVineTransitionState();
      bossVineExploringRef.current = false;
      setBossVineExploring(false);
      setBossVineClimbing(false);
      jungleArrivalFadeRef.current = 0;
        clearHeroStompVoice(true);
        defeatVoicePlayedForAttemptRef.current = false;
        clearBossAudioTimersAndVoices(true);
        setBossMusicStarted(false);
        setBossDefeatedSilenced(false);
        customAudioManager.fadeOutAllLevelMusic(600);
        worldRef.current.world2 = createInitialWorld2State(null);
        inStarTownRef.current = false;
        starTownModeRef.current = 'village';
        world2StageRef.current = null;
        inSewerSecretRef.current = false;
        inRooftopScrambleRef.current = false;
        rooftopRef.current = createInitialRooftopState();
        setInStarTown(false);
        setStarTownMode('village');
        setStarTownNearInteract(null);
        setHudInDressingRoom(false);
        setHudMirrorRippling(false);
        setHudWorld2Arrival(false);
        setWorld2Stage(null);
        setInSewerSecret(false);
        setInRooftopScramble(false);
        setHudRooftopTransitioning(false);
        setRooftopMusicFading(false);
        setHudWorld2Brawlers(0);
        streetRaceRef.current = null;
        climbRef.current = null;
        hudClimbPhaseRef.current = 'playing';
        setHudClimbPhase('playing');
        setHudClimbStars([false, false, false]);
        setHudClimbBrawlers(0);
        sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
        setHudSewerRats(0);
        setHudRaceWinner('none');
        setHudSecretToast(null);
        resetRewardsUI();
        boss2Ref.current = null;
        hudB2PhaseRef.current = 'intro';
        setHudB2Hp(BB_ARENA.maxHp);
        setHudB2Phase('intro');
        setHudB2BarVisible(false);
        setHudB2Enraged(false);
        if (sewerToastTimerRef.current !== null) {
          window.clearTimeout(sewerToastTimerRef.current);
          sewerToastTimerRef.current = null;
        }
        clearPlayerFlour(worldRef.current.player);
        setStartView('levels');
        setGameState((prev) => ({...prev, status: 'START'}));
      }
    }
    lastCancelRef.current = cancelPressed;
  }, [
    clearBossAudioTimersAndVoices,
    clearHeroStompVoice,
    exitChat,
    inputRef,
    resetRewardsUI,
    setBossMusicStarted,
  ]);

  useEffect(() => {
    if (!isPageVisible) return;

    stepperRef.current = createFixedStepper(
      getConfig('stepMs') as number,
      getConfig('maxSubSteps') as number,
    );
    let raf = 0;
    const loop = (time: number) => {
      handleCancelInput();
      stepperRef.current?.(time, (dt) => updateRef.current(dt));
      drawCanvasFrame();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [assetsReady, drawCanvasFrame, handleCancelInput, isPageVisible]);

  const activeDef = getLevelDef(gameState.level);
  const isWorld2Level1 = world2Stage === 'world2_level1';
  const isWorld2Level2 = world2Stage === 'world2_level2';
  const isWorld2Level3 = world2Stage === WORLD2_LEVEL3_STAGE_ID;
  const isWorld2Level4 = world2Stage === WORLD2_LEVEL4_STAGE_ID;
  const isWorld2Rooftops = isWorld2Level1 && inRooftopScramble;
  const isWorld2Entrance = isWorld2Level1 && !inSewerSecret && !inRooftopScramble;
  const isWorld2Sewer = isWorld2Level1 && inSewerSecret;
  const isWorld2Active = world2Stage !== null;
  const isPractice = !isWorld3JungleActive && !isWorld2Active && activeDef.mode === 'practice';
  const isBoss = !isWorld3JungleActive && !isWorld2Active && Boolean(activeDef.isBossLevel);
  const isWavingMeadow = !isWorld3JungleActive && !isWorld2Active && activeDef.regularIndex === 1;
  const isWobblyOrchard = !isWorld3JungleActive && !isWorld2Active && activeDef.regularIndex === 2;
  const isCrumbTrailBakery = !isWorld3JungleActive && !isWorld2Active && activeDef.regularIndex === 3;
  const hasCustomTitleSong = Boolean(customAudioSnap.slots.titleSong);
  const hasCustomLevel1Music = Boolean(customAudioSnap.slots.level1Music);
  const hasCustomLevel2Music = Boolean(customAudioSnap.slots.level2Music);
  const hasCustomLevel3Music = Boolean(customAudioSnap.slots.level3Music);
  const hasCustomLevel4Music = Boolean(customAudioSnap.slots.level4Music);
  const hasCustomWorld2Level1Music = Boolean(
    customAudioSnap.slots.world2Level1Music,
  );
  const hasCustomWorld2Level2Music = Boolean(
    customAudioSnap.slots.world2Level2Music,
  );
  const hasCustomBgmWorld2Level3 = Boolean(
    customAudioSnap.slots.bgm_world2_level3,
  );
  const hasCustomBgmWorld2Level4 = Boolean(
    customAudioSnap.slots.bgm_world2_level4,
  );
  const hasCustomStarTownMusic = Boolean(customAudioSnap.slots.starTownMusic);
  const hasActiveCustomLevelMusic = inStarTown
    ? hasCustomStarTownMusic &&
      !customAudioSnap.customMusicFailed.starTownMusic
    : isWorld2Level2
      ? hasCustomWorld2Level2Music &&
        !customAudioSnap.customMusicFailed.world2Level2Music
      : isWorld2Level3
        ? hasCustomBgmWorld2Level3 &&
          !customAudioSnap.customMusicFailed.bgm_world2_level3
        : isWorld2Level4
          ? (hasCustomBgmWorld2Level4 &&
              !customAudioSnap.customMusicFailed.bgm_world2_level4) ||
            (hasCustomLevel4Music &&
              !customAudioSnap.customMusicFailed.level4Music)
          : isWorld2Level1
            ? hasCustomWorld2Level1Music &&
              !customAudioSnap.customMusicFailed.world2Level1Music
            : (isWavingMeadow && hasCustomLevel1Music) ||
              (isWobblyOrchard && hasCustomLevel2Music) ||
              (isCrumbTrailBakery && hasCustomLevel3Music) ||
              (isBoss && hasCustomLevel4Music);
  const isW2BossDefeated =
    isWorld2Level4 &&
    (hudB2Phase === 'victory' ||
      hudB2Phase === 'defeat_wobble' ||
      hudB2Phase === 'defeat_drop');
  const musicMode = customAudioSnap.musicMode;
  const isTestingCustomMusic =
    customAudioSnap.titleTesting ||
    customAudioSnap.level1Testing ||
    customAudioSnap.level2Testing ||
    customAudioSnap.level3Testing ||
    customAudioSnap.level4Testing ||
    customAudioSnap.world2Level1Testing ||
    customAudioSnap.world2Level2Testing ||
    customAudioSnap.bgmWorld2Level3Testing ||
    customAudioSnap.bgmWorld2Level4Testing ||
    customAudioSnap.starTownMusicTesting ||
    customAudioSnap.builtInTesting;
  const bossIntroOrVictorySilence =
    isW2BossDefeated ||
    (!isWorld2Active &&
      isBoss &&
      (!bossMusicStartedForAttempt || bossDefeatedSilenced));
  const customClipCount = Object.keys(customAudioSnap.slots).length;
  const isTitleScreen = gameState.status === 'START';
  const isPlayingPracticeBgm =
    !isTitleScreen &&
    !inStarTown &&
    !isWorld2Active &&
    isPractice;
  const titleUsesCustom =
    musicMode !== 'builtin' &&
    hasCustomTitleSong &&
    !customAudioSnap.customMusicFailed.titleSong;
  const titleUsesBuiltIn =
    isTitleScreen &&
    (musicMode === 'builtin' || (musicMode === 'automatic' && !titleUsesCustom));
  const levelUsesBuiltIn =
    !isTitleScreen &&
    (inStarTown ||
      musicMode === 'builtin' ||
      (musicMode === 'automatic' && !isPractice && !hasActiveCustomLevelMusic));
  const desiredBgmUrl = isPlayingPracticeBgm
    ? BGM_PRACTICE_URL
    : BGM_SKETCHBOOK_URL;
  const baseMusicVolume = getConfig('defaultMusicVolume') as number;
  const isMusicPlaying =
    !isWorld3JungleActive &&
    gameState.status !== 'GAME_OVER' &&
    !isGameMenuOpen &&
    !isHowToPlayOpen &&
    !bgmHandoffDelay &&
    !isTestingCustomMusic &&
    !bossIntroOrVictorySilence &&
    !titleUsesBuiltIn &&
    !levelUsesBuiltIn &&
    !(isTitleScreen && titleUsesCustom) &&
    !(!isTitleScreen && musicMode !== 'builtin' && hasActiveCustomLevelMusic);
  desiredBgmUrlRef.current = desiredBgmUrl;
  desiredBgmPlayingRef.current = isMusicPlaying;

  // Keep steady gentle volume during Practice (no ducking) so rising star chimes ring through clearly
  const effectiveBgmVolume =
    activeBgmUrl === BGM_PRACTICE_URL
      ? baseMusicVolume * bgmFadeGain
      : baseMusicVolume * bgmDuckFactor * bgmFadeGain;

  // Smooth sequential fade-out/fade-in handoff for bgm_practice so it never overlaps
  // Title song, bgm_sketchbook, or Level 1–4 music, while muting & boss defeat stop instantly.
  useEffect(() => {
    const cancelFade = () => {
      if (bgmFadeRafRef.current !== null) {
        window.cancelAnimationFrame(bgmFadeRafRef.current);
        bgmFadeRafRef.current = null;
      }
    };
    const commitUrl = (url: string) => {
      activeBgmUrlRef.current = url;
      setActiveBgmUrl(url);
    };
    const commitPlaying = (playing: boolean) => {
      activeBgmPlayingRef.current = playing;
      setActiveBgmPlaying(playing);
    };
    const commitGain = (val: number) => {
      bgmFadeGainRef.current = val;
      setBgmFadeGain(val);
    };
    const animateGain = (
      target: number,
      durMs: number,
      onDone?: () => void,
    ) => {
      cancelFade();
      const startVal = bgmFadeGainRef.current;
      if (durMs <= 0 || Math.abs(target - startVal) < 0.005) {
        commitGain(target);
        onDone?.();
        return;
      }
      const startAt = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startAt) / durMs);
        const eased = target > startVal ? t : 1 - t;
        const val =
          target > startVal
            ? startVal + (target - startVal) * eased
            : target + (startVal - target) * eased;
        commitGain(val);
        if (t < 1) {
          bgmFadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          bgmFadeRafRef.current = null;
          commitGain(target);
          onDone?.();
        }
      };
      bgmFadeRafRef.current = window.requestAnimationFrame(step);
    };

    // Immediate silence/switch on mute or Captain Cake defeat (zero tail!)
    if (musicMuted || (isBoss && bossDefeatedSilenced)) {
      cancelFade();
      commitUrl(desiredBgmUrl);
      commitPlaying(isMusicPlaying);
      commitGain(musicMuted ? 0 : 1);
      return;
    }

    const involvesPractice =
      desiredBgmUrl === BGM_PRACTICE_URL ||
      activeBgmUrlRef.current === BGM_PRACTICE_URL;

    if (!involvesPractice) {
      cancelFade();
      commitUrl(desiredBgmUrl);
      commitPlaying(isMusicPlaying);
      commitGain(1);
      return;
    }

    // Track switch while current track is audible -> fade out old track first (zero overlap!), then start new track
    if (
      activeBgmPlayingRef.current &&
      activeBgmUrlRef.current !== desiredBgmUrl
    ) {
      animateGain(0, 380, () => {
        const nextUrl = desiredBgmUrlRef.current;
        const nextPlay = desiredBgmPlayingRef.current;
        commitUrl(nextUrl);
        commitPlaying(nextPlay);
        if (nextPlay) {
          animateGain(1, 360);
        } else {
          commitGain(0);
        }
      });
      return;
    }

    // Leaving/pausing Practice while playing -> smooth fade-out before pausing/suspending
    if (activeBgmPlayingRef.current && !isMusicPlaying) {
      animateGain(0, 360, () => {
        const nextUrl = desiredBgmUrlRef.current;
        const nextPlay = desiredBgmPlayingRef.current;
        commitUrl(nextUrl);
        commitPlaying(nextPlay);
        if (nextPlay) {
          animateGain(1, 320);
        } else {
          commitGain(0);
        }
      });
      return;
    }

    // Not currently playing -> swap URL immediately (preloads bgm_practice during Title song fade!)
    if (!activeBgmPlayingRef.current && activeBgmUrlRef.current !== desiredBgmUrl) {
      cancelFade();
      commitUrl(desiredBgmUrl);
      commitGain(0);
    }

    // Starting or resuming Practice gently
    if (isMusicPlaying) {
      if (!activeBgmPlayingRef.current) {
        commitGain(0);
        commitPlaying(true);
      }
      animateGain(1, 340);
      return;
    }

    cancelFade();
    commitPlaying(false);
    commitGain(0);
  }, [desiredBgmUrl, isMusicPlaying, musicMuted, isBoss, bossDefeatedSilenced]);
  const maxHearts = isWorld3JungleActive ? JUNGLE_STARTING_HEARTS : Math.max(
    1,
    Math.round(getConfig('startingLives') as number),
  );
  const starsCollectedCount = hudStars.filter(Boolean).length;

  const allMuted = sfxMuted && musicMuted;

  const handleVoiceMutedTransition = (muted: boolean) => {
    if (!muted) return;
    stopAllNaturalSfx();
    clearHeroStompVoice(true);
    if (bossCreakTimerRef.current !== null) {
      window.clearTimeout(bossCreakTimerRef.current);
      bossCreakTimerRef.current = null;
    }
    if (bossDizzyTimerRef.current !== null) {
      window.clearTimeout(bossDizzyTimerRef.current);
      bossDizzyTimerRef.current = null;
    }
    gameAudio.stopBakeryDoorCreak();
    gameAudio.setDizzyRattleDucked(false);
    gameAudio.stopDizzyRattle();
    const curW = worldRef.current;
    if (
      curW.boss &&
      curW.boss.active &&
      curW.boss.state === 'intro' &&
      (bossIntroWaitingForClipRef.current || bossIntroTimerRef.current === null)
    ) {
      bossIntroWaitingForClipRef.current = false;
      scheduleBossIntroFallback(650, bossAudioGenRef.current);
    }
  };

  // Sync platform-level `playground-mute` events so pending stomp timers and SFX mute UI stay aligned
  const handleVoiceMutedTransitionRef = useRef(handleVoiceMutedTransition);
  handleVoiceMutedTransitionRef.current = handleVoiceMutedTransition;
  useEffect(() => {
    const onPlatformMute = (e: Event) => {
      const customEvent = e as CustomEvent<{muted?: boolean}>;
      if (typeof customEvent.detail?.muted !== 'boolean') return;
      const muted = customEvent.detail.muted;
      sfxMutedRef.current = muted;
      setSfxMuted(muted);
      setMusicMuted(muted);
      handleVoiceMutedTransitionRef.current(muted);
    };
    window.addEventListener('playground-mute', onPlatformMute);
    return () => {
      window.removeEventListener('playground-mute', onPlatformMute);
    };
  }, []);

  const handleToggleAllMute = () => {
    const nextMuted = !(sfxMuted && musicMuted);
    if (!nextMuted) {
      customAudioManager.unlock({skipAutoMusic: true});
    }
    sfxMutedRef.current = nextMuted;
    setSfxMuted(nextMuted);
    setMusicMuted(nextMuted);
    gameAudio.setMuted(nextMuted);
    customAudioManager.setMuted(nextMuted);
    handleVoiceMutedTransition(nextMuted);
    saveStoredMuted(nextMuted);
    if (!nextMuted) {
      gameAudio.resume();
      gameAudio.playCrispClick();
    }
  };

  const handleToggleSfx = () => {
    const newMuted = gameAudio.toggleMute();
    if (!newMuted) {
      customAudioManager.unlock({skipAutoMusic: true});
      gameAudio.resume();
    }
    sfxMutedRef.current = newMuted;
    setSfxMuted(newMuted);
    customAudioManager.setVoiceMuted(newMuted);
    handleVoiceMutedTransition(newMuted);
    saveStoredMuted(newMuted && musicMuted);
    if (!newMuted) gameAudio.playCrispClick();
  };

  const handleToggleMusic = () => {
    const nextMusic = !musicMuted;
    if (!nextMusic) {
      customAudioManager.unlock({skipAutoMusic: true});
    }
    setMusicMuted(nextMusic);
    customAudioManager.setMusicMuted(nextMusic);
    saveStoredMuted(sfxMuted && nextMusic);
    if (!sfxMuted) gameAudio.playCrispClick();
  };

  const openLevelSelect = () => {
      stopJungleAmbience();
      isWorld3JungleActiveRef.current = false;
      setIsWorld3JungleActive(false);
      jungleLevel1Ref.current = null;
      bossVineRef.current = createInitialVineTransitionState();
      bossVineExploringRef.current = false;
      setBossVineExploring(false);
      setBossVineClimbing(false);
      jungleArrivalFadeRef.current = 0;
    clearHeroStompVoice(true);
    defeatVoicePlayedForAttemptRef.current = false;
    clearBossAudioTimersAndVoices(true);
    setBossMusicStarted(false);
    setBossDefeatedSilenced(false);
    customAudioManager.fadeOutAllLevelMusic(600);
    gameAudio.playCrispClick();
    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    setHudInDressingRoom(false);
    worldRef.current.world2 = createInitialWorld2State(null);
    inStarTownRef.current = false;
    starTownModeRef.current = 'village';
    starTownInteractQueuedRef.current = false;
    world2StageRef.current = null;
    inSewerSecretRef.current = false;
    inRooftopScrambleRef.current = false;
    rooftopRef.current = createInitialRooftopState();
    setInStarTown(false);
    setStarTownMode('village');
    setStarTownNearInteract(null);
    setHudMirrorRippling(false);
    setHudWorld2Arrival(false);
    setWorld2Stage(null);
    setInSewerSecret(false);
    setInRooftopScramble(false);
    setHudRooftopTransitioning(false);
    setRooftopMusicFading(false);
    setHudWorld2Brawlers(0);
    streetRaceRef.current = null;
    climbRef.current = null;
    boss2Ref.current = null;
    hudClimbPhaseRef.current = 'playing';
    hudB2PhaseRef.current = 'intro';
    setHudClimbPhase('playing');
    setHudClimbStars([false, false, false]);
    setHudClimbBrawlers(0);
    setHudB2Hp(BB_ARENA.maxHp);
    setHudB2Phase('intro');
    setHudB2BarVisible(false);
    setHudB2Enraged(false);
    sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
    setHudSewerRats(0);
    setHudRaceWinner('none');
    setHudSecretToast(null);
    resetRewardsUI();
    resetRunTimer();
    clearPlayerFlour(worldRef.current.player);
    if (sewerToastTimerRef.current !== null) {
      window.clearTimeout(sewerToastTimerRef.current);
      sewerToastTimerRef.current = null;
    }
    setStartView('levels');
    setGameState((prev) => ({...prev, status: 'START'}));
  };

  const enterWorld3Level1 = (fromWorld2Boss = false) => {
    openLevelSelect();
    gameAudio.resume();
    customAudioManager.unlock({skipAutoMusic: true});
    stopAllNaturalSfx();
    customAudioManager.stopVoice();
    customAudioManager.stopTitleSongImmediate();
    customAudioManager.stopAllLevelMusicImmediate();
    customAudioManager.stopBuiltInImmediate();
    customAudioManager.setOnTitleScreen(false);
    worldRef.current = createInitialWorld(1, 0, selectedHeroRef.current);
    const initialJungle = createInitialJungleLevel1State(selectedHeroRef.current, fromWorld2Boss);
    customAudioManager.enterLevelTrack('bgm_world3_level1', {restart: true});
    startJungleAmbience();
    if (fromWorld2Boss) {
      initialJungle.platforms = [...initialJungle.platforms,
        {id: 'arrival_branch', x: 40, y: 380, w: 160, h: 24, kind: 'branch'}];
      initialJungle.playerY = 380 - 44;
      initialJungle.onGround = true;
      jungleArrivalFadeRef.current = 1;
    }
    jungleLevel1Ref.current = initialJungle;
    setBananaCount(0);
    pendingThrow.current = null;
    jungleVineHudRef.current = 'hidden';
    setJungleVineHud('hidden');
    wasJungleUpRef.current = false;
    lastVineGrabTapRef.current = 0;
    isWorld3JungleActiveRef.current = true;
    setIsWorld3JungleActive(true);
    beginWalletRun(WORLD3_STAGE_IDS.level1);
    setRunBreakdown(getRunBreakdown());
    runWonRef.current = false;
    wasJumpDownRef.current = false;
    lastTouchJumpTapRef.current = 0;
    touchRef.current.held = {};
    touchRef.current.taps = {};
    setHudHearts(JUNGLE_STARTING_HEARTS);
    setHudStars([false, false, false]);
    setHudStomps(0);
    setHudHasCheckpoint(false);
    const fresh: GameState = {status: 'PLAYING', level: 1, score: 0, lives: JUNGLE_STARTING_HEARTS};
    gameStateRef.current = fresh;
    setGameState(fresh);
  };

  return (
    <div
      className="fixed inset-0 overflow-hidden touch-none flex flex-col select-none"
      style={{
        backgroundColor: THEME.paperBg,
        color: THEME.ink,
        fontFamily: THEME.fontBody,
      }}>
      {!assetsReady && (
        <div
          className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-3"
          style={{backgroundColor: THEME.paperBg}}>
          <div
            className="text-2xl font-bold tracking-wide"
            style={{fontFamily: THEME.fontDisplay, color: THEME.ink}}>
            Opening Sketchbook...
          </div>
          <div className="w-40 h-2.5 rounded-full border-2 border-[#2d2822] bg-[#fffaf0] overflow-hidden">
            <div className="h-full w-2/3 bg-[#e6b86a] animate-pulse" />
          </div>
        </div>
      )}

      {/* Only load/initialize locked BackgroundMusic AudioContext when bundled BGM is active/pending
          so Title, World 1, and World 2 do not keep a 3rd idle suspended AudioContext on iPad Safari. */}
      <BackgroundMusic
        url={
          activeBgmPlaying || isMusicPlaying || isPlayingPracticeBgm
            ? activeBgmUrl
            : ''
        }
        isPlaying={activeBgmPlaying}
        isMuted={musicMuted}
        volume={effectiveBgmVolume}
      />

      {/* COMPACT TOP SKETCHBOOK HUD (<= 56px landscape, max 2 rows portrait, 0px overflow at 360px) */}
      {gameState.status !== 'START' && (
        <header
          className="w-full max-w-full overflow-x-hidden flex flex-wrap items-center justify-between gap-x-1.5 max-[400px]:gap-x-1 gap-y-1 pr-2 sm:pr-3 py-1 z-20 shrink-0 bg-[#fffaf0]/95 border-b-2 border-[#2d2822] shadow-[0_2px_0_rgba(45,40,34,0.14)]"
          style={{paddingLeft: 'max(84px, calc(env(safe-area-inset-left, 0px) + 72px))'}}>
          {/* Left group: Hearts (Regular Levels 1-4) OR Practice / Street Race / Star Town back button */}
          <div className="flex flex-wrap items-center gap-1 min-w-0 shrink-0">
            {inStarTown ? (
              <button
                type="button"
                data-testid={
                  starTownMode === 'spuds_shop'
                    ? 'header-exit-spuds-shop'
                    : 'header-star-town-levels'
                }
                onClick={() => {
                  if (starTownMode === 'spuds_shop') {
                    if (!sfxMutedRef.current) {
                      gameAudio.playDoorUnlockCreak();
                      gameAudio.playConfirmSelect();
                    }
                    requestStarTownTransition(starTownRef.current, 'village');
                  } else {
                    openLevelSelect();
                  }
                }}
                className="min-h-[38px] px-2.5 py-1 rounded-xl border-2 border-[#2d2822] bg-[#e2f4df] hover:bg-[#cdebc8] active:translate-y-0.5 text-[#224532] text-xs font-bold shadow-[1px_2px_0_#2d2822] flex items-center gap-1 whitespace-nowrap"
                style={{fontFamily: THEME.fontDisplay}}>
                <ArrowLeft size={15} />
                <span>{starTownMode === 'spuds_shop' ? 'Star Town' : 'Levels'}</span>
              </button>
            ) : isPractice ? (
              <span
                className="px-2 py-0.5 rounded-full border border-[#2d2822] bg-[#dcebf2] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                style={{fontFamily: THEME.fontDisplay}}>
                Practice
              </span>
            ) : isWorld2Level2 ? (
              <span
                className="px-2 py-0.5 rounded-full border border-[#2d2822] bg-[#ffe899] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                title="World 2 — Level 2: Onion Jim's Street Race"
                style={{fontFamily: THEME.fontDisplay}}>
                W2-L2<span className="max-[400px]:hidden">: Street Race</span>
              </span>
            ) : (
              <>
                {Array.from({length: maxHearts}).map((_, idx) => {
                  const alive = idx < hudHearts;
                  return (
                    <img
                      key={idx}
                      src={ASSETS_MANIFEST.heart_full}
                      alt={alive ? 'Heart' : 'Empty heart'}
                      className={`w-5 h-5 sm:w-6 sm:h-5 object-contain transition-all duration-200 ${
                        alive
                          ? 'scale-100 opacity-100'
                          : 'scale-90 opacity-25 grayscale'
                      }`}
                    />
                  );
                })}
                {isWorld3JungleActive && (
                  <span className="inline-flex items-center font-bold text-sm text-[#523615] ml-1"
                    title="Throw: F · Aim high: ↑ + F or swipe up"
                    aria-label={`${bananaCount} of ${bananaCapacity} bananas`}>
                    <img src={bananaUrl} alt="" className="w-6 h-6 object-contain" />
                    {bananaCount}/{bananaCapacity}
                  </span>
                )}
                {hudGoldenShield && (
                  <span
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full border-2 border-[#9a6800] bg-[#ffe888] shadow-[1px_1px_0_#2d2822] shrink-0"
                    title="Golden Sketch Shield Active!"
                    aria-label="Golden Sketch Shield Active">
                    <svg width="11" height="12" viewBox="0 0 12 14" aria-hidden="true">
                      <path
                        d="M6 1 L11 3 V7 C11 10 8.5 12 6 13 C3.5 12 1 10 1 7 V3 Z"
                        fill="#fff9db"
                        stroke="#9a6800"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
              </>
            )}
          </div>

          {/* Center group: stage-specific HUD */}
          <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 min-w-0">
            {isWorld3JungleActive ? (
              <>
                <span className="text-xs font-bold text-[#325b44]">Tanglewood Jungle</span>
                {hudStars.map((filled, idx) => <SketchStarIcon key={idx} filled={filled} size={19} />)}
              </>
            ) : inStarTown ? (
              <>
                <span
                  className="px-2 py-0.5 rounded-full border-2 border-[#325b44] bg-[#c7e9d2] text-[#1e422e] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  {starTownMode === 'spuds_shop'
                    ? "Spud's Style Shop"
                    : 'Star Town'}
                </span>
                <StarWalletPill balance={walletBalance} compact />
              </>
            ) : isWorld2Entrance ? (
              <>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#dcebf2] text-[10px] sm:text-xs font-bold whitespace-nowrap max-[400px]:hidden"
                  title="World 2 — Level 1: City Entrance"
                  style={{fontFamily: THEME.fontDisplay}}>
                  World 2 — Level 1<span className="hidden sm:inline">: City Entrance</span>
                </span>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#e9e4dc] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Brawlers {hudWorld2Brawlers}/2
                </span>
                {hudSewerFound && (
                  <span
                    className="px-1.5 py-0.5 rounded-full border border-[#3f7539] bg-[#e4f5df] text-[10px] sm:text-xs font-bold whitespace-nowrap text-[#2d5728]"
                    title="Secret Sewer Level Found!"
                    style={{fontFamily: THEME.fontDisplay}}>
                    ★ Sewer
                  </span>
                )}
              </>
            ) : isWorld2Rooftops ? (
              <>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#dcebf2] text-[10px] sm:text-xs font-bold whitespace-nowrap max-[400px]:hidden"
                  title="World 2 — Level 1: Rooftop Scramble"
                  style={{fontFamily: THEME.fontDisplay}}>
                  World 2 — Level 1<span className="hidden sm:inline">: Rooftop Scramble</span>
                </span>
                <div
                  className="flex items-center gap-0.5 px-1 py-0.5 rounded-full border border-[#2d2822] bg-[#faf3e3] shrink-0"
                  aria-label={`Stars ${hudRooftopStars.filter(Boolean).length} of 3`}>
                  {hudRooftopStars.map((filled, idx) => (
                    <SketchStarIcon key={idx} filled={filled} size={15} />
                  ))}
                </div>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#e9e4dc] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Brawlers {hudRooftopBrawlers}/2
                </span>
              </>
            ) : isWorld2Sewer ? (
              <>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#d8e0e6] text-[10px] sm:text-xs font-bold whitespace-nowrap max-[400px]:hidden"
                  title="World 2 — Secret Sewer Level"
                  style={{fontFamily: THEME.fontDisplay}}>
                  World 2 — Sewer
                </span>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#e9e4dc] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Rats {hudSewerRats}/{SEWER_COURSE.ratCount}
                </span>
              </>
            ) : isWorld2Level3 ? (
              <>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#f7e1a0] text-[10px] sm:text-xs font-bold whitespace-nowrap max-[400px]:hidden"
                  title="World 2 — Level 3: Construction Site Climb"
                  style={{fontFamily: THEME.fontDisplay}}>
                  World 2 — Level 3<span className="hidden sm:inline">: Construction Site</span>
                </span>
                <div
                  className="flex items-center gap-0.5 px-1 py-0.5 rounded-full border border-[#2d2822] bg-[#faf3e3] shrink-0"
                  aria-label={`Stars ${hudClimbStars.filter(Boolean).length} of 3`}>
                  {hudClimbStars.map((filled, idx) => (
                    <SketchStarIcon key={idx} filled={filled} size={15} />
                  ))}
                </div>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#e9e4dc] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Brawlers {hudClimbBrawlers}/{CLIMB_COURSE.brawlerCount}
                </span>
              </>
            ) : isWorld2Level4 ? (
              <>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#d8e0e6] text-[10px] sm:text-xs font-bold whitespace-nowrap max-[400px]:hidden"
                  title="World 2 — Level 4: Building Boss"
                  style={{fontFamily: THEME.fontDisplay}}>
                  World 2 — Level 4<span className="hidden sm:inline">: Building Boss</span>
                </span>
                {hudB2BarVisible && (
                  <div
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-full border-2 border-[#2d2822] shrink-0 transition-all duration-300 ${
                      hudB2Enraged ? 'bg-[#ffe4dc]' : 'bg-[#eef2f5]'
                    }`}
                    aria-label={`Building Boss HP: ${hudB2Hp} of ${BB_ARENA.maxHp}`}>
                    <span
                      className={`text-[10px] sm:text-xs font-bold whitespace-nowrap max-[400px]:hidden ${
                        hudB2Enraged ? 'text-[#a12c24]' : 'text-[#39454f]'
                      }`}
                      style={{fontFamily: THEME.fontDisplay}}>
                      Building Boss
                    </span>
                    <div className="flex items-center gap-1">
                      {[0, 1, 2, 3, 4].map((i) => {
                        const intact = i < hudB2Hp;
                        return (
                          <span
                            key={i}
                            className={`w-3.5 h-3 rounded-sm border border-[#2d2822] transition-all duration-200 ${
                              intact
                                ? hudB2Enraged
                                  ? 'bg-[#e86a4a] scale-100'
                                  : 'bg-[#f7d06b] scale-100'
                                : 'bg-[#cfd4d8] opacity-35 scale-90'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : isWorld2Level2 ? (
              <div
                className="flex flex-wrap items-center gap-1.5 min-w-0"
                aria-label={`Race Position ${hudRacePlace === 1 ? '1st' : '2nd'}`}>
                <span
                  className={`px-2 py-0.5 rounded-full border-2 border-[#2d2822] text-[10px] sm:text-xs font-bold whitespace-nowrap shadow-[1px_1px_0_#2d2822] ${
                    hudRacePlace === 1
                      ? 'bg-[#f7c948] text-[#2d2822]'
                      : 'bg-[#cfd8e0] text-[#2d2822]'
                  }`}
                  style={{fontFamily: THEME.fontDisplay}}>
                  {hudRacePlace === 1 ? '1st' : '2nd'}
                </span>
                {/* Slim hand-sketched progress bar: tunnel icon -> finish flag */}
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full border-2 border-[#2d2822] bg-[#faf3e3] shrink-0">
                  <span className="text-[10px] font-bold leading-none text-[#5a5248]" aria-hidden="true">
                    ⌸
                  </span>
                  <div className="relative w-24 sm:w-36 h-2.5 rounded-full bg-[#e4dccb] border border-[#2d2822]/60 overflow-visible">
                    {/* Onion Jim dot */}
                    <span
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#fffaf0] border-2 border-[#2d2822] shadow-sm transition-[left] duration-75"
                      style={{left: `${Math.round(hudRaceRivalPct * 100)}%`}}
                      title="Onion Jim"
                    />
                    {/* Player hero dot */}
                    <span
                      className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-[#2d2822] shadow-sm transition-[left] duration-75 z-10 ${
                        selectedHero === 'carrot' ? 'bg-[#f08c3a]' : 'bg-[#e6b86a]'
                      }`}
                      style={{left: `${Math.round(hudRacePlayerPct * 100)}%`}}
                      title={selectedHero === 'carrot' ? 'Carrot' : 'Potato'}
                    />
                  </div>
                  <span className="text-[10px] font-bold leading-none text-[#2d2822]" aria-hidden="true">
                    ⚑
                  </span>
                </div>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#fff5c8] text-[10px] sm:text-xs font-bold whitespace-nowrap max-[400px]:hidden"
                  style={{fontFamily: THEME.fontDisplay}}>
                  ★ {hudRaceStars}
                </span>
              </div>
            ) : isPractice ? (
              <div
                className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#faf3e3] shrink-0"
                aria-label={`Stars ${starsCollectedCount} of ${TOTAL_STARS_PER_MODE}`}>
                {hudStars.map((filled, idx) => (
                  <SketchStarIcon key={idx} filled={filled} size={19} />
                ))}
              </div>
            ) : isBoss ? (
              <div
                className="flex items-center gap-1 px-2 py-0.5 rounded-full border-2 border-[#2d2822] bg-[#ffeef4] shrink-0"
                aria-label={`Captain Cake frosting layers remaining: ${hudBossLayers} of 3`}>
                <span
                  className="text-[10px] sm:text-xs font-bold text-[#9c2f59] whitespace-nowrap max-[400px]:hidden"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Cake
                </span>
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((i) => {
                    const intact = i < hudBossLayers;
                    return (
                      <span
                        key={i}
                        className={`w-4 h-3 rounded-sm border border-[#2d2822] transition-all duration-200 ${
                          intact
                            ? 'bg-[#f7a9c4] scale-100'
                            : 'bg-[#e6dfd6] opacity-35 scale-90'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#dcebf2] text-[10px] sm:text-xs font-bold whitespace-nowrap max-[400px]:hidden"
                  style={{fontFamily: THEME.fontDisplay}}>
                  {activeDef.label}: {activeDef.subtitle}
                </span>
                <span
                  className="px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#eef2e1] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Enemies {hudStomps}/5
                </span>
                <div
                  className="flex items-center gap-0.5 px-1 py-0.5 rounded-full border border-[#2d2822] bg-[#faf3e3] shrink-0"
                  aria-label={`Bonus Stars ${starsCollectedCount} of ${TOTAL_STARS_PER_MODE}`}>
                  {hudStars.map((filled, idx) => (
                    <SketchStarIcon key={idx} filled={filled} size={15} />
                  ))}
                </div>
                {isWavingMeadow && hudHasFireflyFlag && (
                  <span
                    className="flex items-center px-1 py-0.5 rounded-full border border-[#d99b18] bg-[#fff9e2] shrink-0"
                    title="Firefly Flag Found!"
                    aria-label="Firefly Flag Found">
                    <SecretFlagBadge kind="firefly" found size={15} />
                  </span>
                )}
                {isWobblyOrchard && hudHasAppleFlag && (
                  <span
                    className="flex items-center px-1 py-0.5 rounded-full border border-[#df453b] bg-[#fff4ee] shrink-0"
                    title="Apple Flag Found!"
                    aria-label="Apple Flag Found">
                    <SketchAppleFlagIcon size={15} />
                  </span>
                )}
                {isCrumbTrailBakery && hudHasFlourSackFlag && (
                  <span
                    className="flex items-center px-1 py-0.5 rounded-full border border-[#d17865] bg-[#fff6e4] shrink-0"
                    title="Flour-Sack Flag Found!"
                    aria-label="Flour-Sack Flag Found">
                    <SecretFlagBadge kind="flourSack" found size={15} />
                  </span>
                )}
              </>
            )}
            {isBoss && hudHasCrownFlag && (
              <span
                className="flex items-center px-1 py-0.5 rounded-full border border-[#d99b18] bg-[#ffeef4] shrink-0"
                title="Crown Flag Found!"
                aria-label="Crown Flag Found">
                <SecretFlagBadge kind="crown" found size={15} />
              </span>
            )}

            {isWorld3JungleActive && <StarWalletPill balance={walletBalance} compact />}
            {!inStarTown && !isWorld3JungleActive && (
              <>
                <div
                  className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border text-[10px] sm:text-xs font-bold whitespace-nowrap transition-colors ${
                    hudStarPowerCount >= 8
                      ? 'border-[#b87a00] bg-[#ffe899] text-[#6e4500]'
                      : 'border-[#2d2822]/65 bg-[#fff8e1]/90 text-[#6e5a30]'
                  }`}
                  title={`Star Power: ${hudStarPowerCount}/10 (${hudGoldenShield ? 'Shield active — next 10 gives +1 Heart or refreshes Shield' : '10 stars = +1 Heart or Golden Sketch Shield'})`}
                  aria-label={`Star power progress ${hudStarPowerCount} of 10`}
                  style={{fontFamily: THEME.fontDisplay}}>
                  <span className="text-[#d99b18] leading-none" aria-hidden="true">
                    ★
                  </span>
                  <span>{hudStarPowerCount}/10</span>
                </div>

                <StarWalletPill balance={walletBalance} compact />

                <div
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-full border border-[#2d2822] bg-[#fffaf0] text-[10px] sm:text-xs font-bold whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <span>{gameState.score}</span>
                  <span className="max-[400px]:hidden text-[#5a5248]">pts</span>
                </div>
              </>
            )}
          </div>

          {/* Right group: Mute toggle (BGM + SFX) & Game Menu button */}
          <div className="flex flex-wrap items-center gap-1 shrink-0 min-w-0">
            <button
              type="button"
              onClick={handleToggleAllMute}
              aria-label={allMuted ? 'Unmute audio' : 'Mute audio'}
              aria-pressed={allMuted}
              title={allMuted ? 'Unmute audio' : 'Mute audio'}
              className={`shrink-0 min-w-[38px] min-h-[38px] px-2 py-1 rounded-lg border-2 border-[#2d2822] active:translate-y-0.5 text-[#2d2822] text-xs font-bold shadow-[1px_2px_0_#2d2822] flex items-center justify-center transition-colors ${
                allMuted
                  ? 'bg-[#f7d8d6] hover:bg-[#f2c3bf]'
                  : 'bg-[#fffaf0] hover:bg-[#f2e8d2]'
              }`}>
              {allMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setIsGameMenuOpen((prev) => !prev);
              }}
              aria-label="Open Game Menu"
              className="shrink-0 min-w-[44px] min-h-[38px] px-2.5 py-1 rounded-lg border-2 border-[#2d2822] bg-[#f4c95d] hover:bg-[#f7d881] active:translate-y-0.5 text-[#2d2822] text-xs font-bold shadow-[1px_2px_0_#2d2822] flex items-center gap-1 transition-colors"
              style={{fontFamily: THEME.fontDisplay}}>
              <Menu size={16} />
              <span className="max-[400px]:hidden">Menu</span>
            </button>
          </div>
        </header>
      )}

      {/* BRIEF ANIMATED GOLDEN STAR WALLET GAIN INDICATORS */}
      {gameState.status === 'PLAYING' && <WalletGainToasts toasts={walletToasts} />}

      {/* CELEBRATORY NON-BLOCKING "SECRET FOUND!" TOAST */}
      {hudSecretToast && (
        <div
          className="fixed top-14 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-4 py-1.5 rounded-2xl border-[3px] border-[#2d2822] bg-[#ffe899] text-[#2d2822] shadow-[3px_4px_0_#2d2822] text-sm sm:text-base font-bold whitespace-nowrap animate-bounce"
          role="status"
          aria-live="polite"
          style={{fontFamily: THEME.fontDisplay}}>
          ★ {hudSecretToast}
        </div>
      )}

      {/* GAME CANVAS WRAPPER */}
      {assetsReady && (
        <div className="flex-1 w-full min-h-0 relative flex items-center justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            style={{
              aspectRatio: `${canvasWidth} / ${canvasHeight}`,
              width: `min(100%, calc(100vh * ${canvasWidth} / ${canvasHeight}))`,
            }}
            className="h-auto max-w-full max-h-full block shadow-[0_6px_28px_rgba(45,40,34,0.18)]"
          />

          {inStarTown && starTownMode === 'spuds_shop' && starTownNearInteract === 'browse' &&
            gameState.status === 'PLAYING' && !isGameMenuOpen && !isHowToPlayOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 z-30 pointer-events-auto"
                style={{bottom: showTouchControls ? 'calc(118px + env(safe-area-inset-bottom, 0px))' : '28px'}}>
                {SPUDS_CATALOG.items.map(item => {
                  const owned = isShopItemOwned(item);
                  const missing = item.price - walletBalance;
                  return (
                    <button key={item.id} type="button" disabled={owned || missing > 0}
                      className="min-h-[48px] px-4 rounded-full border-[3px] border-[#224532] bg-[#b9e6c9] text-[#173624] font-bold text-sm whitespace-nowrap touch-manipulation"
                      style={{fontFamily: THEME.fontDisplay}}
                      onClick={() => executeShopPurchase(SPUDS_CATALOG, item, {
                        hearts: 0, maxHearts: 0, onRestoreHearts: () => {}, onEquipItem: equipShopItem,
                      })}>
                      {item.name} · {owned ? 'Owned' : missing > 0 ? `Need ${missing} more ★ (${item.price} ★)` : `Buy (${item.price} ★)`}
                    </button>
                  );
                })}
              </div>
            )}

          {/* ACCESSIBLE STAR TOWN / SPUD'S STYLE SHOP ENTER & EXIT ACTION PILL
              Cleanly centered above bottom safe area, completely clear of Left/Right/Jump touch buttons! */}
          {inStarTown &&
            gameState.status === 'PLAYING' &&
            !isGameMenuOpen &&
            !isHowToPlayOpen &&
            (starTownNearInteract === 'enter_spuds' ||
              starTownNearInteract === 'exit_shop') && (
              <div
                className="absolute left-1/2 -translate-x-1/2 z-30 pointer-events-auto"
                style={{
                  bottom: showTouchControls
                    ? 'calc(118px + env(safe-area-inset-bottom, 0px))'
                    : 'calc(28px + env(safe-area-inset-bottom, 0px))',
                }}>
                <button
                  type="button"
                  data-testid={
                    starTownNearInteract === 'enter_spuds'
                      ? 'enter-spuds-shop-button'
                      : 'exit-spuds-shop-button'
                  }
                  onClick={() => {
                    if (!sfxMutedRef.current) {
                      gameAudio.playDoorUnlockCreak();
                      gameAudio.playConfirmSelect();
                    }
                    requestStarTownTransition(
                      starTownRef.current,
                      starTownNearInteract === 'enter_spuds'
                        ? 'spuds_shop'
                        : 'village',
                    );
                  }}
                  className="min-h-[48px] px-5 py-2 rounded-full border-[3px] border-[#224532] bg-[#b9e6c9] hover:bg-[#a2ddba] active:translate-y-0.5 text-[#173624] font-bold text-sm sm:text-base shadow-[2px_4px_0_rgba(34,69,50,0.65)] whitespace-nowrap transition-colors"
                  style={{fontFamily: THEME.fontDisplay}}>
                  {starTownNearInteract === 'enter_spuds'
                    ? "Enter Spud's Shop"
                    : 'Exit to Star Town'}
                </button>
              </div>
            )}

          {isWorld2Level4 && bossVineExploring && !bossVineClimbing && !isGameMenuOpen && !isHowToPlayOpen && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-[#fffaf0]/95 border-2 border-[#325b44] rounded-xl px-3 py-1 text-[#325b44] text-xs sm:text-sm font-bold text-center">
              Walk to the vine, then {showTouchControls ? 'tap CLIMB' : 'press ↑ or Space'}.
            </div>
          )}

          {isWorld3JungleActive && gameState.status === 'PLAYING' && !isGameMenuOpen && !isHowToPlayOpen && jungleVineHud !== 'hidden' && !showTouchControls && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-[#fffaf0]/95 border-2 border-[#325b44] rounded-xl px-3 py-1 text-[#325b44] text-xs sm:text-sm font-bold text-center">
              {jungleVineHud === 'holding' ? '↑ / ↓ climb · ← / → swing · Space release' : 'Hold ↑ or W to grab the vine'}
            </div>
          )}

          {/* EXPLICIT MULTI-TOUCH LEFT / RIGHT / JUMP BUTTONS (useTouchMode ONLY!) */}
          {showTouchControls &&
            (gameState.status === 'PLAYING' ||
              (gameState.status === 'VICTORY' && isBoss)) &&
            !hudMirrorRippling &&
            !hudRooftopTransitioning &&
            hudRaceWinner === 'none' &&
            !(isWorld2Level3 && hudClimbPhase !== 'playing') &&
            !(
              isWorld2Level4 &&
              ((hudB2Phase === 'victory' && (!bossVineExploring || bossVineClimbing)) ||
                hudB2Phase === 'defeat_wobble' ||
                hudB2Phase === 'defeat_drop')
            ) &&
            !isGameMenuOpen &&
            !isHowToPlayOpen && (
              <div className="absolute inset-0 z-30 pointer-events-none">
                {/* Left thumb: explicit Left and Right HoldButtons */}
                <div
                  className="absolute left-8 flex items-end gap-3 max-w-[calc(50%-40px)]"
                  style={{bottom: 'calc(28px + env(safe-area-inset-bottom, 0px))'}}>
                  <HoldButton
                    touch={touchRef}
                    name="left"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#2d2822] bg-[#fffaf0]/80 text-[#2d2822] shadow-[2px_3px_0_#2d2822] flex items-center justify-center shrink-0">
                    <svg width="26" height="26" viewBox="0 0 26 26" aria-label="Left">
                      <path
                        d="M17 4 L7 13 L17 22"
                        fill="none"
                        stroke="#2d2822"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </HoldButton>
                  <HoldButton
                    touch={touchRef}
                    name="right"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#2d2822] bg-[#fffaf0]/80 text-[#2d2822] shadow-[2px_3px_0_#2d2822] flex items-center justify-center shrink-0">
                    <svg width="26" height="26" viewBox="0 0 26 26" aria-label="Right">
                      <path
                        d="M9 4 L19 13 L9 22"
                        fill="none"
                        stroke="#2d2822"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </HoldButton>
                </div>

                {isWorld3JungleActive && jungleVineHud !== 'hidden' && (
                  <div className="absolute right-8 flex items-end gap-2"
                    style={{bottom: 'calc(118px + env(safe-area-inset-bottom, 0px))'}}>
                    {jungleVineHud === 'holding' && (
                      <HoldButton touch={touchRef} name="vineDown"
                        className="w-16 h-16 rounded-full border-2 border-[#325b44] bg-[#fffaf0]/95 text-[#325b44] font-bold text-xs shadow-[2px_3px_0_#325b44] flex items-center justify-center">
                        DOWN ↓
                      </HoldButton>
                    )}
                    <HoldButton key="vine-up" touch={touchRef} name="vineUp"
                      className="w-16 h-16 rounded-full border-2 border-[#325b44] bg-[#d6eab1]/95 text-[#325b44] font-bold text-xs shadow-[2px_3px_0_#325b44] flex items-center justify-center">
                      {jungleVineHud === 'holding' ? 'UP ↑' : 'GRAB'}
                    </HoldButton>
                  </div>
                )}
                {isWorld3JungleActive && !isTradingPostOpen && bananaCount > 0 && (
                  <BananaThrowButton onThrow={up => {
                    pendingThrow.current = up || touchRef.current.held.vineUp ? 'up' : 'forward';
                  }} />
                )}
                {/* Right thumb: Jump HoldButton */}
                <div
                  className="absolute right-8 flex flex-wrap justify-end items-end gap-3 max-w-[calc(50%-40px)]"
                  style={{bottom: 'calc(28px + env(safe-area-inset-bottom, 0px))'}}>
                  <HoldButton
                    touch={touchRef}
                    name="jump"
                    className="w-20 h-20 rounded-full border-2 border-[#2d2822] bg-[#f7c948]/85 text-[#2d2822] font-bold text-sm shadow-[2px_3px_0_#2d2822] flex items-center justify-center shrink-0">
                    <span style={{fontFamily: THEME.fontDisplay}}>{isWorld2Level4 && bossVineExploring ? 'CLIMB' : isWorld3JungleActive && jungleVineHud === 'holding' ? 'RELEASE' : 'JUMP'}</span>
                  </HoldButton>
                </div>
              </div>
            )}
        </div>
      )}

      {/* START SCREEN: CHARACTER SELECT + MODE / LEVEL PICKER */}
      {gameState.status === 'START' && !autoStartPending && assetsReady && (
        <MenuOverlay
          tone="neutral"
          zIndex={40}
          backdropClassName="bg-[#2d2822]/25 backdrop-blur-[1px]">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[5px_6px_0_#2d2822]">
            {startView === 'main' ? (
              <>
                <div className="w-full flex flex-col items-center gap-0.5 text-center">
                  <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <span aria-hidden="true" />
                    <div className="flex items-center justify-center gap-1.5 [@media(max-height:450px)]:hidden">
                      <SketchStarIcon filled size={20} />
                      <SketchStarIcon filled size={24} />
                      <SketchStarIcon filled size={20} />
                    </div>
                    <div className="flex justify-end">
                      <StarWalletPill balance={walletBalance} />
                    </div>
                  </div>
                  <h1
                    className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold leading-tight text-[#2d2822] tracking-tight"
                    style={{fontFamily: THEME.fontDisplay}}>
                    Potato Sketch
                  </h1>
                  <p className="text-sm sm:text-base [@media(max-height:450px)]:hidden text-[#5a5248] line-clamp-2 leading-snug">
                    Pick your veggie hero, practice on smiling clouds, and face Captain Cake!
                  </p>
                </div>

                {/* Character Select with subtle Phase 3 trait labels */}
                <div className="w-full grid grid-cols-2 gap-2">
                  {(['potato', 'carrot'] as HeroKind[]).map((h) => {
                    const active = selectedHero === h;
                    const traitLabel = HERO_TRAITS[h].label;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => handleSelectHero(h)}
                        aria-label={traitLabel}
                        className={`min-h-[56px] px-1.5 sm:px-2 py-1.5 rounded-xl border-2 border-[#2d2822] flex flex-col items-center justify-center gap-0.5 transition-all ${
                          active
                            ? 'bg-[#ffe899] shadow-[2px_3px_0_#2d2822] scale-[1.01]'
                            : 'bg-[#faf3e3] hover:bg-[#f2e8d2] opacity-80'
                        }`}
                        style={{fontFamily: THEME.fontDisplay}}>
                        <HeroPreviewCanvas
                          hero={h}
                          selectedHat={selectedHat}
                          renderer={h === 'carrot' ? renderers.carrot : renderers.potato}
                          assets={assets}
                          size={42}
                        />
                        <span className="text-[11px] sm:text-xs font-bold text-[#2d2822] leading-tight text-center">
                          {traitLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Unlockable Hand-Drawn Hat Selector */}
                <div className="w-full flex flex-col gap-1">
                  <div
                    className="flex items-center justify-between px-0.5 text-[11px] font-bold text-[#5a5248]"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <span>Hats</span>
                    <span
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border border-[#2d2822]/45 bg-[#fff5c8] text-[#6e4500] text-[10px] leading-none font-bold"
                      aria-label={`Total best stars earned: ${totalBestStars}`}>
                      <span className="text-[#d99b18]" aria-hidden="true">
                        ★
                      </span>
                      <span>{totalBestStars}</span>
                    </span>
                  </div>
                  <div className="w-full grid grid-cols-4 gap-1.5">
                    {HAT_DEFS.map((hat) => {
                      const unlocked = isHatUnlocked(hat.id, totalBestStars);
                      const active = unlocked && selectedHat === hat.id;
                      const requirement = hat.id === 'explorer' ? `Shop · ${EXPLORER_HAT.price}★` : `${hat.requiredStars}★`;
                      return (
                        <button
                          key={hat.id}
                          type="button"
                          disabled={!unlocked}
                          aria-pressed={active}
                          aria-label={
                            unlocked
                              ? `Equip ${hat.name}`
                              : `${hat.name} locked, requires ${requirement}`
                          }
                          title={
                            unlocked
                              ? hat.name
                              : `${hat.name} — ${requirement}`
                          }
                          data-testid={`hat-select-${hat.id}`}
                          onClick={() => handleSelectHat(hat.id)}
                          className={`min-h-[44px] px-1 py-1 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all ${
                            active
                              ? 'border-[#2d2822] bg-[#ffe899] shadow-[1px_2px_0_#2d2822] text-[#2d2822]'
                              : unlocked
                                ? 'border-[#2d2822]/70 bg-[#faf3e3] hover:bg-[#f2e8d2] text-[#2d2822]'
                                : 'border-[#2d2822]/35 bg-[#e9e3d8] text-[#6d6459] opacity-80 cursor-not-allowed'
                          }`}
                          style={{fontFamily: THEME.fontDisplay}}>
                          <HatPreviewSvg
                            hatId={hat.id}
                            size={22}
                            locked={!unlocked}
                          />
                          {unlocked ? (
                            <span className="text-[9px] sm:text-[10px] font-bold leading-none whitespace-nowrap">
                              {hat.shortName}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold leading-none whitespace-nowrap text-[#6d6459]">
                              <Lock size={8} aria-hidden="true" />
                              <span>{requirement}</span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Mode Buttons (side-by-side in short landscape) */}
                <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2">
                  <button
                    type="button"
                    autoFocus
                    data-testid="start-button"
                    onClick={() => {
                      customAudioManager.unlock();
                      gameAudio.resume();
                      gameAudio.playConfirmSelect();
                      setStartView('levels');
                    }}
                    className="w-full min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822] font-bold text-base sm:text-lg [@media(max-height:450px)]:text-sm shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-2 transition-colors"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <Play size={19} />
                    Regular Level
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playConfirmSelect();
                      startRun(1, 0);
                    }}
                    className="w-full min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#e8f3f8] active:translate-y-0.5 text-[#2d2822] font-bold text-base sm:text-lg [@media(max-height:450px)]:text-sm shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-2 transition-colors"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <Star size={18} />
                    Practice Level
                  </button>
                </div>

                <div className="w-full grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="audio-setup-button"
                    onClick={() => {
                      customAudioManager.unlock();
                      void customAudioManager.rehydrateIfNeeded();
                      gameAudio.playCrispClick();
                      setIsAudioSetupOpen(true);
                    }}
                    className="min-h-[44px] px-3 py-1.5 rounded-xl border-2 border-[#2d2822] bg-[#f4e6d2] hover:bg-[#ebd7bb] active:translate-y-0.5 text-[#2d2822] text-sm font-bold shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5 transition-colors"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <Music size={16} />
                    <span>Audio Setup</span>
                    {customClipCount > 0 && (
                      <span
                        className="px-1.5 py-0.5 rounded-full border border-[#2d2822]/40 bg-[#ffe899] text-[#2d2822] text-[10px] leading-none font-bold"
                        aria-label={`${customClipCount} custom clips saved`}>
                        {customClipCount}
                      </span>
                    )}
                  </button>

                        <button
        type="button"
        onClick={handleOpenSaveModal}
        className="w-full min-h-[44px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f4ebd9] text-[#2d2822] font-bold"
        style={{ fontFamily: THEME.fontDisplay }}
      >
        Save / Sync Code
      </button>
                  <button
                    type="button"
                    onClick={() => {
                      customAudioManager.unlock();
                      gameAudio.playCrispClick();
                      setIsHowToPlayOpen(true);
                    }}
                    className="min-h-[44px] px-3 py-1.5 rounded-xl border-2 border-[#2d2822]/70 bg-[#faf3e3] hover:bg-[#f2e8d2] text-[#2d2822] text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <HelpCircle size={16} />
                    <span>How to Play</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-full flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setStartView('main');
                    }}
                    className="min-h-[42px] px-2.5 py-1 rounded-lg border-2 border-[#2d2822] bg-[#faf3e3] hover:bg-[#f2e8d2] text-[#2d2822] text-xs font-bold flex items-center gap-1"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <ArrowLeft size={15} />
                    Back
                  </button>
                  <h2
                    className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl font-bold text-[#2d2822]"
                    style={{fontFamily: THEME.fontDisplay}}>
                    Level Select
                  </h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <StarWalletPill balance={walletBalance} compact />
                    <span
                      className="px-2 py-0.5 rounded-full border border-[#2d2822] bg-[#ffe899] text-xs font-bold text-[#2d2822]"
                      style={{fontFamily: THEME.fontDisplay}}>
                      {selectedHero === 'potato' ? 'Potato' : 'Carrot'}
                    </span>
                  </div>
                </div>

                {/* World 1: 2x2 Grid of Regular Levels 1-4 with Secret Flag Badges */}
                <div className="w-full flex flex-col gap-1.5">
                  <div
                    className="flex items-center justify-between px-1 text-xs font-bold uppercase tracking-wide text-[#5a5248]"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <span>World 1</span>
                  </div>
                  <div className="w-full grid grid-cols-2 gap-2">
                    {REGULAR_LEVELS_LIST.map((lvl) => {
                      const idx = lvl.regularIndex ?? 1;
                      const unlocked = idx <= unlockedRegularLevel;
                      const flagKind: SecretFlagKind =
                        idx === 1
                          ? 'firefly'
                          : idx === 2
                            ? 'apple'
                            : idx === 3
                              ? 'flourSack'
                              : 'crown';
                      const flagFound = Boolean(secretFlags[flagKind]);
                      return (
                        <button
                          key={lvl.levelNumber}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => {
                            if (!unlocked) return;
                            gameAudio.playConfirmSelect();
                            startRun(lvl.levelNumber, 0);
                          }}
                          className={`min-h-[64px] [@media(max-height:450px)]:min-h-[50px] p-2 rounded-xl border-2 border-[#2d2822] flex items-center justify-between text-left gap-1.5 transition-all ${
                            unlocked
                              ? lvl.isBossLevel
                                ? 'bg-[#ffdde9] hover:bg-[#ffcce0] shadow-[2px_3px_0_#2d2822] text-[#2d2822]'
                                : 'bg-[#f7e5a8] hover:bg-[#ffefb8] shadow-[2px_3px_0_#2d2822] text-[#2d2822]'
                              : 'bg-[#e9e3d8] text-[#7a7165] opacity-65 cursor-not-allowed'
                          }`}
                          style={{fontFamily: THEME.fontDisplay}}>
                          <div className="flex flex-col min-w-0 gap-0.5">
                            <div className="flex items-center gap-1 text-sm sm:text-base font-bold leading-tight">
                              {!unlocked && <Lock size={13} />}
                              <span>{lvl.label}</span>
                            </div>
                            <span className="text-[11px] sm:text-xs font-medium opacity-85 leading-tight truncate">
                              {lvl.subtitle}
                            </span>
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              <LevelSelectStars
                                tier={levelStars[`world1_level${idx}`] ?? 0}
                                size={12}
                              />
                              <GoldenPencilBadge
                                found={Boolean(goldenPencils[`world1_level${idx}`])}
                                size={14}
                              />
                              {bestTimes[`world1_level${idx}`] !== undefined && (
                                <span className="text-[9px] sm:text-[10px] font-bold text-[#5a5248] whitespace-nowrap">
                                  Best {formatTime(bestTimes[`world1_level${idx}`])}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-center shrink-0">
                            <SecretFlagBadge kind={flagKind} found={flagFound} size={22} />
                            <span
                              className={`text-[9px] font-bold leading-none mt-0.5 ${
                                flagFound ? 'text-[#2d2822]' : 'text-[#7a7165]'
                              }`}>
                              {flagFound ? SECRET_FLAG_META[flagKind].shortName : 'Flag'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Star Town — Phase 2 Peaceful Shopping Village Card */}
                <button
                  type="button"
                  disabled={!starTownUnlocked}
                  data-testid="level-select-star-town"
                  onClick={() => {
                    if (!starTownUnlocked) return;
                    gameAudio.playConfirmSelect();
                    enterStarTown();
                  }}
                  className={`w-full min-h-[54px] px-3.5 py-2 rounded-xl border-2 border-[#2d2822] flex items-center justify-between gap-2 text-left transition-all ${
                    starTownUnlocked
                      ? 'bg-[#e2f4df] hover:bg-[#d2edd0] active:translate-y-0.5 shadow-[2px_3px_0_#2d2822] text-[#1c3d29]'
                      : 'bg-[#ebe6db] text-[#7a7165] opacity-75 cursor-not-allowed'
                  }`}
                  style={{fontFamily: THEME.fontDisplay}}>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm sm:text-base font-bold leading-tight flex items-center gap-1.5">
                      {!starTownUnlocked && <Lock size={14} />}
                      <span>
                        {starTownUnlocked
                          ? 'Star Town — Shopping Village'
                          : 'Star Town'}
                      </span>
                    </span>
                    <span className="text-[11px] sm:text-xs font-medium opacity-90 leading-tight">
                      {starTownUnlocked
                        ? '4 Cozy Shops · Peaceful Explore'
                        : 'Clear World 1 — Level 1 to unlock'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {starTownUnlocked && (
                      <StarWalletPill balance={walletBalance} compact />
                    )}
                  </div>
                </button>

                {/* World 2: Two Always-Accessible Distinct Level Buttons ('world2_level1' & 'world2_level2') */}
                <div className="w-full flex flex-col gap-1.5">
                  <div
                    className="flex items-center justify-between px-1 text-xs font-bold uppercase tracking-wide text-[#3d5c6e]"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <span>World 2</span>
                    {hudSewerFound && (
                      <span className="text-[10px] text-[#3f7539] normal-case tracking-normal">
                        ★ Secret Sewer Found
                      </span>
                    )}
                  </div>
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="level-select-world2-level1"
                      onClick={() => {
                        gameAudio.playConfirmSelect();
                        enterWorld2Stage('world2_level1');
                      }}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#d8e8f2] hover:bg-[#c5dfee] active:translate-y-0.5 shadow-[2px_3px_0_#2d2822] text-[#2d2822] flex flex-col items-start justify-center text-left transition-colors"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <span className="text-xs sm:text-sm font-bold leading-tight">
                        World 2 - Level 1: City Entrance &amp; Rooftop Scramble (+ Secret Sewer)
                      </span>
                      <div className="w-full flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 mt-0.5">
                        <span className="text-[10px] sm:text-[11px] text-[#455a66] leading-tight">
                          Brawlers, secret sewer &amp; rooftops!
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {bestTimes.world2_level1 !== undefined && (
                            <span className="text-[10px] font-bold text-[#2d4857] whitespace-nowrap">
                              Best {formatTime(bestTimes.world2_level1)}
                            </span>
                          )}
                          <GoldenPencilBadge
                            found={Boolean(goldenPencils.world2_level1)}
                            size={14}
                          />
                          <LevelSelectStars
                            tier={levelStars.world2_level1 ?? 0}
                            size={12}
                          />
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      data-testid="level-select-world2-level2"
                      onClick={() => {
                        gameAudio.playConfirmSelect();
                        enterWorld2Stage(WORLD2_LEVEL2_STAGE_ID);
                      }}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#ffe899] hover:bg-[#ffdf73] active:translate-y-0.5 shadow-[2px_3px_0_#2d2822] text-[#2d2822] flex flex-col items-start justify-center text-left transition-colors"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <span className="text-xs sm:text-sm font-bold leading-tight">
                        World 2 - Level 2: Onion Jim&apos;s Street Race
                      </span>
                      <div className="w-full flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 mt-0.5">
                        <span className="text-[10px] sm:text-[11px] text-[#5e4c21] leading-tight">
                          Kart race through the city!
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {bestTimes.world2_level2 !== undefined && (
                            <span className="text-[10px] font-bold text-[#5e4c21] whitespace-nowrap">
                              Best {formatTime(bestTimes.world2_level2)}
                            </span>
                          )}
                          <GoldenPencilBadge
                            found={Boolean(goldenPencils.world2_level2)}
                            size={14}
                          />
                          <LevelSelectStars
                            tier={levelStars.world2_level2 ?? 0}
                            size={12}
                          />
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      data-testid="level-select-world2-level3"
                      onClick={() => {
                        gameAudio.playConfirmSelect();
                        enterWorld2Stage(WORLD2_LEVEL3_STAGE_ID);
                      }}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7d89c] hover:bg-[#f2ca7d] active:translate-y-0.5 shadow-[2px_3px_0_#2d2822] text-[#2d2822] flex flex-col items-start justify-center text-left transition-colors"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <span className="text-xs sm:text-sm font-bold leading-tight">
                        World 2 - Level 3: Construction Site Climb
                      </span>
                      <div className="w-full flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 mt-0.5">
                        <span className="text-[10px] sm:text-[11px] text-[#5c4824] leading-tight">
                          Cranes, cement pads &amp; Boulder Hill!
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {bestTimes.world2_level3 !== undefined && (
                            <span className="text-[10px] font-bold text-[#5c4824] whitespace-nowrap">
                              Best {formatTime(bestTimes.world2_level3)}
                            </span>
                          )}
                          <GoldenPencilBadge
                            found={Boolean(goldenPencils.world2_level3)}
                            size={14}
                          />
                          <LevelSelectStars
                            tier={levelStars.world2_level3 ?? 0}
                            size={12}
                          />
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      data-testid="level-select-world2-level4"
                      onClick={() => {
                        gameAudio.playConfirmSelect();
                        enterWorld2Stage(WORLD2_LEVEL4_STAGE_ID);
                      }}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#d8e0e6] hover:bg-[#c5d1da] active:translate-y-0.5 shadow-[2px_3px_0_#2d2822] text-[#2d2822] flex flex-col items-start justify-center text-left transition-colors"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <span className="text-xs sm:text-sm font-bold leading-tight">
                        World 2 - Level 4: Building Boss
                      </span>
                      <div className="w-full flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 mt-0.5">
                        <span className="text-[10px] sm:text-[11px] text-[#3c4b57] leading-tight">
                          5-HP skyscraper showdown!
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {bestTimes.world2_level4 !== undefined && (
                            <span className="text-[10px] font-bold text-[#3c4b57] whitespace-nowrap">
                              Best {formatTime(bestTimes.world2_level4)}
                            </span>
                          )}
                          <GoldenPencilBadge
                            found={Boolean(goldenPencils.world2_level4)}
                            size={14}
                          />
                          <LevelSelectStars
                            tier={levelStars.world2_level4 ?? 0}
                            size={12}
                          />
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="mt-2 w-full rounded-xl border-2 border-[#2d2822] bg-[#e9f2e4] p-2.5 space-y-2">
                  <div className="text-xs font-bold text-[#325b44]">World 3 — Tanglewood Jungle</div>
                  <button type="button" data-testid="level-select-world3-level1"
                    onClick={() => enterWorld3Level1(false)}
                    className="w-full min-h-[48px] p-2 rounded-xl border-2 border-[#2d2822] bg-[#b9dfb0] text-[#2d2822] font-bold text-left shadow-[2px_3px_0_#2d2822]">
                    Level 1 — Tanglewood Jungle
                    <span className="flex items-center gap-2">
                      <LevelSelectStars tier={levelStars.world3_level1 ?? 0} size={14} />
                      {bestTimes.world3_level1 !== undefined && <span className="text-xs">Best {formatTime(bestTimes.world3_level1)}</span>}
                    </span>
                  </button>
                  <div className="grid grid-cols-3 gap-1">
                    {WORLD3_RESERVED_STAGES.map(stage => <div key={stage.id} aria-disabled="true" className="rounded-lg border border-[#2d2822]/50 bg-[#dfe6dc] p-1 text-[11px] text-center">{stage.label}<div>{stage.status === 'locked' ? 'Locked' : 'Coming soon'}</div></div>)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    startRun(1, 0);
                  }}
                  className="w-full min-h-[44px] px-4 py-1.5 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#e8f3f8] text-[#2d2822] font-bold text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-between gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                    <Star size={16} className="shrink-0" />
                    <span className="truncate">Practice — Three Smiling Clouds</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    {bestTimes.practice !== undefined && (
                      <span className="text-[10px] font-bold text-[#455a66] whitespace-nowrap">
                        Best {formatTime(bestTimes.practice)}
                      </span>
                    )}
                    <GoldenPencilBadge
                      found={Boolean(goldenPencils.practice)}
                      size={14}
                    />
                    <LevelSelectStars tier={levelStars.practice ?? 0} size={13} />
                  </span>
                </button>
              </>
            )}
          </div>
        </MenuOverlay>
      )}

      {/* GAME MENU / PAUSE OVERLAY */}
      {isGameMenuOpen && gameState.status === 'PLAYING' && (
        <MenuOverlay
          tone="neutral"
          zIndex={45}
          backdropClassName="bg-[#2d2822]/75">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[5px_6px_0_#2d2822]">
            <h2
              className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold leading-tight text-[#2d2822]"
              style={{fontFamily: THEME.fontDisplay}}>
              Game Menu
            </h2>
            {inStarTown && (
              <p className="text-xs sm:text-sm [@media(max-height:450px)]:hidden font-bold text-[#22543d] text-center">
                {starTownMode === 'spuds_shop'
                  ? "Star Town — Spud's Style Shop"
                  : 'Star Town — Shopping Village'}
              </p>
            )}
            {isWorld3JungleActive && <p className="text-xs font-bold text-[#325b44]">World 3 — Tanglewood Jungle</p>}
            {isWorld2Active && (
              <p className="text-xs sm:text-sm [@media(max-height:450px)]:hidden font-bold text-[#5a5248] text-center">
                {isWorld2Sewer
                  ? 'World 2 — Secret Sewer Level'
                  : isWorld2Rooftops
                    ? 'World 2 — Level 1: Rooftop Scramble'
                    : isWorld2Level1
                      ? 'World 2 — Level 1: City Entrance'
                      : isWorld2Level3
                        ? 'World 2 — Level 3: Construction Site Climb'
                        : isWorld2Level4
                          ? 'World 2 — Level 4: Building Boss'
                          : "World 2 — Level 2: Onion Jim's Street Race"}
              </p>
            )}

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsGameMenuOpen(false);
              }}
              className="w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] text-[#2d2822] font-bold text-base sm:text-lg [@media(max-height:450px)]:text-sm shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-2 transition-colors"
              style={{fontFamily: THEME.fontDisplay}}>
              <Play size={18} />
              Resume
            </button>

            <div className="w-full grid grid-cols-2 gap-2 [@media(max-height:450px)]:gap-1.5">
              {inStarTown && starTownMode === 'spuds_shop' ? (
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsGameMenuOpen(false);
                    requestStarTownTransition(starTownRef.current, 'village');
                  }}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#e2f4df] hover:bg-[#d2edd0] text-[#1c3d29] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <ArrowLeft size={16} />
                  Back to Star Town
                </button>
              ) : inStarTown ? (
                <button
                  type="button"
                  onClick={openLevelSelect}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <Star size={16} />
                  World Select
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsGameMenuOpen(false);
                    if (isWorld3JungleActive) {
                      enterWorld3Level1(false);
                    } else if (isWorld2Sewer) {
                      restartSewerLevel();
                    } else if (isWorld2Level1) {
                      enterWorld2Stage('world2_level1');
                    } else if (isWorld2Level2) {
                      enterWorld2Stage(WORLD2_LEVEL2_STAGE_ID, {skipTransit: true});
                    } else if (isWorld2Level3) {
                      enterWorld2Stage(WORLD2_LEVEL3_STAGE_ID);
                    } else if (isWorld2Level4) {
                      enterWorld2Stage(WORLD2_LEVEL4_STAGE_ID);
                    } else {
                      startRun(gameStateRef.current.level, levelStartScoreRef.current);
                    }
                  }}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#faf3e3] hover:bg-[#efe3c8] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <RotateCw size={16} />
                  {isWorld2Level1 && !isWorld2Sewer
                    ? 'Restart Level 1'
                    : isWorld2Level3
                      ? 'Restart Climb'
                      : isWorld2Level4
                        ? 'Restart Boss'
                        : 'Try Level Again'}
                </button>
              )}

              {isWorld2Sewer ? (
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    exitSewerToEntrance(false);
                  }}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#e4f0d8] hover:bg-[#d2e6bf] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <ArrowLeft size={16} />
                  City Entrance
                </button>
              ) : inStarTown && starTownMode !== 'spuds_shop' ? (
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsGameMenuOpen(false);
                    requestStarTownTransition(starTownRef.current, 'spuds_shop');
                  }}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#e2f4df] hover:bg-[#d2edd0] text-[#1c3d29] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <Play size={16} />
                  Spud&apos;s Shop
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openLevelSelect}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <Star size={16} />
                  {inStarTown ? 'World Select' : 'Level Select'}
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleMusic}
                className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#fffaf0] hover:bg-[#f2e8d2] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                style={{fontFamily: THEME.fontDisplay}}>
                {musicMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                Music: {musicMuted ? 'Off' : 'On'}
              </button>

              <button
                type="button"
                onClick={handleToggleSfx}
                className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#fffaf0] hover:bg-[#f2e8d2] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                style={{fontFamily: THEME.fontDisplay}}>
                {sfxMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                SFX: {sfxMuted ? 'Off' : 'On'}
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setAssistOn((prev) => !prev);
                }}
                className={`min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5 ${
                  assistOn
                    ? 'bg-[#c9e6c1] hover:bg-[#b8dcaf] text-[#2d2822]'
                    : 'bg-[#fffaf0] hover:bg-[#f2e8d2] text-[#2d2822]'
                }`}
                style={{fontFamily: THEME.fontDisplay}}>
                Assist: {assistOn ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#fffaf0] hover:bg-[#f2e8d2] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                style={{fontFamily: THEME.fontDisplay}}>
                <HelpCircle size={16} />
                How to Play
              </button>

              {hudHasCheckpoint && (
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsGameMenuOpen(false);
                    if (isWorld3JungleActive && jungleLevel1Ref.current) {
                      const j = jungleLevel1Ref.current;
                      onJungleRespawn(j.activeRespawnX);
                      jungleLevel1Ref.current = {...j, pursuit: null, monkeyAttack: {kind: 'waiting', remaining: 2}, playerX: j.activeRespawnX, playerY: j.activeRespawnY, vx: 0, vy: 0, onGround: false, coyoteSec: 0, jumpBufferSec: 0, playerVine: {...createInitialPlayerVineState(), grabCooldown: 0.2}, vineAirborne: false};
                      jungleVineHudRef.current = 'hidden';
                      setJungleVineHud('hidden');
                      return;
                    }
                    const w = worldRef.current;
                    w.treehouse = createInitialTreehouse();
                    w.secretRoom = createInitialSecretRoom();
                    w.player.x = w.checkpointX;
                    w.player.y = w.checkpointY;
                    w.player.vx = 0;
                    w.player.vy = 0;
                    w.player.isGrounded = true;
                    w.player.invulnTimer = 1.2;
                    w.activeAttackerIdx = -1;
                    setHudInDressingRoom(false);
                    setHudMirrorRippling(false);
                    setHudWorld2Arrival(false);
                  }}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#e4f0d8] hover:bg-[#d2e6bf] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <RotateCw size={16} />
                  Checkpoint
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (isWorld3JungleActive) {
                    openLevelSelect();
                    setStartView('main');
                    return;
                  }
                  clearHeroStompVoice(true);
                  defeatVoicePlayedForAttemptRef.current = false;
                  clearBossAudioTimersAndVoices(true);
                  setBossMusicStarted(false);
                  setBossDefeatedSilenced(false);
                  customAudioManager.fadeOutAllLevelMusic(600);
                  gameAudio.playCrispClick();
                  worldRef.current.world2 = createInitialWorld2State(null);
                  inStarTownRef.current = false;
                  starTownModeRef.current = 'village';
                  starTownInteractQueuedRef.current = false;
                  world2StageRef.current = null;
                  inSewerSecretRef.current = false;
                  inRooftopScrambleRef.current = false;
                  rooftopRef.current = createInitialRooftopState();
                  setIsGameMenuOpen(false);
                  setIsHowToPlayOpen(false);
                  setInStarTown(false);
                  setStarTownMode('village');
                  setStarTownNearInteract(null);
                  setHudInDressingRoom(false);
                  setHudMirrorRippling(false);
                  setHudWorld2Arrival(false);
                  setWorld2Stage(null);
                  setInSewerSecret(false);
                  setInRooftopScramble(false);
                  setHudRooftopTransitioning(false);
                  setRooftopMusicFading(false);
                  setHudWorld2Brawlers(0);
                  streetRaceRef.current = null;
                  climbRef.current = null;
                  boss2Ref.current = null;
                  hudClimbPhaseRef.current = 'playing';
                  hudB2PhaseRef.current = 'intro';
                  setHudClimbPhase('playing');
                  setHudClimbStars([false, false, false]);
                  setHudClimbBrawlers(0);
                  setHudB2Hp(BB_ARENA.maxHp);
                  setHudB2Phase('intro');
                  setHudB2BarVisible(false);
                  setHudB2Enraged(false);
                  sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
                  setHudSewerRats(0);
                  setHudRaceWinner('none');
                  setHudSecretToast(null);
                  resetRewardsUI();
                  clearPlayerFlour(worldRef.current.player);
                  if (sewerToastTimerRef.current !== null) {
                    window.clearTimeout(sewerToastTimerRef.current);
                    sewerToastTimerRef.current = null;
                  }
                  setStartView('main');
                  setGameState((prev) => ({...prev, status: 'START'}));
                }}
                className={`${hudHasCheckpoint ? '' : 'col-span-2 '}min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7d8d6] hover:bg-[#f2c3bf] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5`}
                style={{fontFamily: THEME.fontDisplay}}>
                <Home size={16} />
                Quit to Menu
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* AUDIO SETUP OVERLAY */}
      {isWorld3JungleActive && gameState.status === 'PLAYING' && !isTradingPostOpen && jungleLevel1Ref.current && isPlayerNearShopEntrance(jungleLevel1Ref.current.playerX, jungleLevel1Ref.current.playerY, 34, 44, TANGLEWOOD_TRADING_POST.entrance) && (<button type="button" onPointerDown={(e) => { e.stopPropagation(); }} onClick={(e) => { e.stopPropagation(); openTradingPost(); }} className="fixed bottom-24 right-4 z-40 touch-none min-h-[48px] rounded-2xl border-[3px] border-[#2d2822] bg-[#f7d97e] px-4 py-2 text-sm font-bold text-[#2d2822] shadow-[3px_4px_0_#2d2822]" style={{fontFamily: THEME.fontDisplay}}>Enter Shop</button>)}
      {isTradingPostOpen && jungleLevel1Ref.current && (<TanglewoodTradingPostModal shop={TANGLEWOOD_TRADING_POST} hearts={jungleLevel1Ref.current.hearts} maxHearts={jungleLevel1Ref.current.maxHearts} onRestoreHearts={(newHearts) => {
            if (!jungleLevel1Ref.current) return;
            jungleLevel1Ref.current = {...jungleLevel1Ref.current, hearts: newHearts};
            gameStateRef.current = {...gameStateRef.current, lives: newHearts};
            setHudHearts(newHearts);
            setGameState((prev) => ({...prev, lives: newHearts}));
          }} onEquipItem={equipShopItem} onClose={closeTradingPost} />)}
      {isAudioSetupOpen && (
        <AudioSetupModal
          snapshot={customAudioSnap}
          isMuted={allMuted}
          musicMuted={musicMuted}
          sfxMuted={sfxMuted}
          onUnmuteAll={() => {
            customAudioManager.unlock({skipAutoMusic: true});
            setSfxMuted(false);
            setMusicMuted(false);
            gameAudio.setMuted(false);
            customAudioManager.setMuted(false);
            saveStoredMuted(false);
            gameAudio.playCrispClick();
          }}
          onClose={() => {
            setIsAudioSetupOpen(false);
            // Stop any Level 1-4 or Built-In backup preview so it doesn't linger on the title screen
            customAudioManager.stopAllLevelMusicImmediate();
            customAudioManager.stopBuiltInImmediate();
            // Smoothly return Title music per the active Music Source mode
            if (
              gameStateRef.current.status === 'START' &&
              !customAudioManager.isMusicMuted()
            ) {
              const mode = customAudioManager.getMusicMode();
              if (
                mode !== 'builtin' &&
                customAudioManager.hasPlayableCustomSlot('titleSong')
              ) {
                customAudioManager.ensureTitleSongPlaying({
                  restart: false,
                  isTest: false,
                });
              } else if (mode === 'builtin' || mode === 'automatic') {
                customAudioManager.ensureBuiltInPlaying('title', {
                  restart: false,
                  isTest: false,
                  fadeInSec: 0.25,
                });
              }
            }
          }}
        />
      )}
      {isSaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-xl border border-amber-400/40 bg-slate-900 p-5 text-white shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">Save / Sync Code</h2>
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="rounded px-2 py-1 text-sm text-slate-300 hover:bg-slate-800"
              >
                Close
              </button>
            </div>

            <p className="mb-2 text-xs text-slate-300">
              Copy this code to back up your progress, or paste a code from another device to load it.
            </p>

            <textarea
              value={saveCodeText}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              onChange={(e) => {
                setSaveCodeText(e.target.value);
                setPendingImportedSave(null);
                setSaveStatusMsg(null);
              }}
              rows={4}
              className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-xs text-amber-200"
            />

            {saveStatusMsg && (
              <p className="mb-3 text-xs font-medium text-amber-300">{saveStatusMsg}</p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopySaveCode}
                className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-black hover:bg-amber-400"
              >
                Copy Code
              </button>
              <button
                type="button"
                onClick={handlePreviewSaveCode}
                className="rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-sky-500"
              >
                Preview Load
              </button>
              {pendingImportedSave && (
                <button
                  type="button"
                  onClick={handleApplyImportedSave}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-500"
                >
                  Confirm & Load Save
                </button>
              )}
            </div>

            {pendingImportedSave && (
              <div className="mt-3 rounded-lg border border-emerald-500/40 bg-emerald-950/40 p-2.5 text-xs text-emerald-100">
                This will replace the corresponding saved progress on this device. Ready to load: Hero <strong>{pendingImportedSave.selectedHero}</strong>, Level{' '}
                <strong>{pendingImportedSave.unlockedLevel}</strong>, Stars{' '}
                <strong>{pendingImportedSave.totalStars}</strong>.
              </div>
            )}
          </div>
        </div>
      )}
      {/* HOW TO PLAY OVERLAY */}
      {isHowToPlayOpen && (
        <MenuOverlay
          tone="neutral"
          zIndex={60}
          backdropClassName="bg-[#1b1814]/80">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[5px_6px_0_#2d2822]">
            <h2
              className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl font-bold text-[#2d2822]"
              style={{fontFamily: THEME.fontDisplay}}>
              How to Play
            </h2>
            <div className="w-full rounded-xl border-2 border-[#2d2822] bg-[#faf3e3] p-3 text-sm sm:text-base [@media(max-height:450px)]:text-xs text-[#2d2822] flex flex-col gap-1.5 leading-snug">
              <p>
                <strong>Move:</strong> Left / Right Arrows, A / D, or Left &amp; Right touch buttons.
              </p>
              <p>
                <strong>Jump:</strong> Spacebar, W, Up Arrow, or Jump button. Hold longer for higher jumps!
              </p>
              <p>
                <strong>Practice:</strong> Hop up all three smiling clouds to collect the 3 rising-pitch stars. Zero heart loss!
              </p>
              <p>
                <strong>Waving Enemies:</strong> Watch their goofy wave before they charge, then stomp their heads!
              </p>
              <p>
                <strong>Super Bounce:</strong> Hold Jump as you land on an enemy&apos;s head to bounce super high!
              </p>
              <p>
                <strong>Captain Cake:</strong> Jump over his charge so he bonks the wall dizzy, then stomp him while dizzy!
              </p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(false);
              }}
              className="w-full min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] text-[#2d2822] font-bold text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-2"
              style={{fontFamily: THEME.fontDisplay}}>
              <X size={18} />
              Close
            </button>
          </div>
        </MenuOverlay>
      )}

      {/* GAME OVER OVERLAY */}
      {gameState.status === 'GAME_OVER' && (
        <MenuOverlay
          tone="danger"
          zIndex={45}
          backdropClassName="bg-[#4b1f1c]/75">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[5px_6px_0_#2d2822]">
            <h2
              className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-[#c94139] leading-tight"
              style={{fontFamily: THEME.fontDisplay}}>
              Game Over
            </h2>
            <p className="text-base sm:text-lg [@media(max-height:450px)]:text-sm text-[#5a5248] text-center">
              {isWorld3JungleActive ? (
                <strong className="text-[#2d2822]">Tanglewood Jungle</strong>
              ) : isWorld2Sewer ? (
                <strong className="text-[#2d2822]">World 2 — Secret Sewer Level</strong>
              ) : isWorld2Rooftops ? (
                <strong className="text-[#2d2822]">World 2 — Level 1: Rooftop Scramble</strong>
              ) : isWorld2Level1 ? (
                <strong className="text-[#2d2822]">World 2 — Level 1: City Entrance</strong>
              ) : isWorld2Level2 ? (
                <strong className="text-[#2d2822]">World 2 — Level 2: Onion Jim&apos;s Street Race</strong>
              ) : isWorld2Level3 ? (
                <strong className="text-[#2d2822]">World 2 — Level 3: Construction Site Climb</strong>
              ) : isWorld2Level4 ? (
                <strong className="text-[#2d2822]">World 2 — Level 4: Building Boss</strong>
              ) : (
                <>
                  {activeDef.label}: <strong className="text-[#2d2822]">{activeDef.subtitle}</strong>
                </>
              )}{' '}
              &bull; Score: <strong className="text-[#2d2822]">{gameState.score}</strong>
            </p>

            <button
              type="button"
              autoFocus
              data-testid="start-button"
              onClick={() => {
                gameAudio.playConfirmSelect();
                if (isWorld3JungleActive) {
                  enterWorld3Level1(false);
                } else if (isWorld2Sewer) {
                  restartSewerLevel();
                } else if (isWorld2Rooftops) {
                  restartRooftopScramble();
                } else if (isWorld2Level1) {
                  enterWorld2Stage('world2_level1');
                } else if (isWorld2Level2) {
                  enterWorld2Stage(WORLD2_LEVEL2_STAGE_ID, {skipTransit: true});
                } else if (isWorld2Level3) {
                  enterWorld2Stage(WORLD2_LEVEL3_STAGE_ID);
                } else if (isWorld2Level4) {
                  enterWorld2Stage(WORLD2_LEVEL4_STAGE_ID);
                } else {
                  startRun(gameStateRef.current.level, levelStartScoreRef.current);
                }
              }}
              className="w-full min-h-[58px] px-6 py-3 [@media(max-height:450px)]:py-2 rounded-2xl border-[3px] border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822] font-bold text-xl [@media(max-height:450px)]:text-lg shadow-[3px_4px_0_#2d2822] flex items-center justify-center gap-2 transition-colors"
              style={{fontFamily: THEME.fontDisplay}}>
              <RotateCw size={22} />
              Try Again
            </button>

            <div className="w-full grid grid-cols-2 gap-2">
              {isWorld2Sewer ? (
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    exitSewerToEntrance(false);
                  }}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#e4f0d8] hover:bg-[#d2e6bf] text-[#2d2822] font-bold text-sm shadow-[1px_2px_0_#2d2822]"
                  style={{fontFamily: THEME.fontDisplay}}>
                  City Entrance
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openLevelSelect}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-sm shadow-[1px_2px_0_#2d2822]"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Level Select
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (isWorld3JungleActive) {
                    openLevelSelect();
                    setStartView('main');
                    return;
                  }
                  clearHeroStompVoice(true);
                  defeatVoicePlayedForAttemptRef.current = false;
                  clearBossAudioTimersAndVoices(true);
                  setBossMusicStarted(false);
                  setBossDefeatedSilenced(false);
                  customAudioManager.fadeOutAllLevelMusic(600);
                  gameAudio.playCrispClick();
                  worldRef.current.world2 = createInitialWorld2State(null);
                  world2StageRef.current = null;
                  inSewerSecretRef.current = false;
                  inRooftopScrambleRef.current = false;
                  rooftopRef.current = createInitialRooftopState();
                  setHudInDressingRoom(false);
                  setHudMirrorRippling(false);
                  setHudWorld2Arrival(false);
                  setWorld2Stage(null);
                  setInSewerSecret(false);
                  setInRooftopScramble(false);
                  setHudRooftopTransitioning(false);
                  setRooftopMusicFading(false);
                  setHudWorld2Brawlers(0);
                  streetRaceRef.current = null;
                  climbRef.current = null;
                  boss2Ref.current = null;
                  hudClimbPhaseRef.current = 'playing';
                  hudB2PhaseRef.current = 'intro';
                  setHudClimbPhase('playing');
                  setHudClimbStars([false, false, false]);
                  setHudClimbBrawlers(0);
                  setHudB2Hp(BB_ARENA.maxHp);
                  setHudB2Phase('intro');
                  setHudB2BarVisible(false);
                  setHudB2Enraged(false);
                  sewerRef.current = createInitialSewerState(loadWorld2SewerFound());
                  setHudSewerRats(0);
                  setHudRaceWinner('none');
                  setHudSecretToast(null);
                  resetRewardsUI();
                  clearPlayerFlour(worldRef.current.player);
                  if (sewerToastTimerRef.current !== null) {
                    window.clearTimeout(sewerToastTimerRef.current);
                    sewerToastTimerRef.current = null;
                  }
                  setStartView('main');
                  setGameState((prev) => ({...prev, status: 'START'}));
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#faf3e3] hover:bg-[#efe3c8] text-[#2d2822] font-bold text-sm shadow-[1px_2px_0_#2d2822]"
                style={{fontFamily: THEME.fontDisplay}}>
                Title Menu
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* WORLD 2 — LEVEL 2 STREET RACE: 1st Place! / So Close! / Level 3 Teaser */}
      {isWorld2Level2 && hudRaceWinner !== 'none' && !isGameMenuOpen && (
        <MenuOverlay
          tone={hudRaceWinner === 'player' ? 'victory' : 'neutral'}
          zIndex={45}
          backdropClassName={
            hudRaceWinner === 'player' ? 'bg-[#233a27]/72' : 'bg-[#3b342c]/72'
          }>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[5px_6px_0_#2d2822]">
            {hudRaceWinner === 'player' ? (
                <>
                  <p
                    className="text-xs [@media(max-height:450px)]:hidden font-bold text-[#5a5248] text-center"
                    style={{fontFamily: THEME.fontDisplay}}>
                    World 2 — Level 2: Onion Jim&apos;s Street Race
                  </p>
                  <h2
                    className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-[#3f7539] leading-tight text-center"
                    style={{fontFamily: THEME.fontDisplay}}>
                    1st Place!
                  </h2>
                  <p className="text-sm sm:text-base [@media(max-height:450px)]:text-xs text-[#5a5248] text-center">
                    <strong className="text-[#2d2822]">
                      {selectedHero === 'potato' ? 'Potato' : 'Carrot'}
                    </strong>{' '}
                    beat Onion Jim! &bull; Score:{' '}
                    <strong className="text-[#2d2822]">{gameState.score}</strong> &bull; ★{' '}
                    <strong className="text-[#2d2822]">{hudRaceStars}</strong>
                  </p>
                  <VictoryRecordBadge
                    runTimeSec={lastRunTimeSec}
                    isNewRecord={lastRunIsNewRecord}
                  />
                  <WalletBreakdownCard breakdown={runBreakdown} />
                  <button
                    type="button"
                    autoFocus
                    data-testid="next-world2-level3-button"
                    onClick={() => {
                      gameAudio.playConfirmSelect();
                      enterWorld2Stage(WORLD2_LEVEL3_STAGE_ID);
                    }}
                    className="w-full min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-2 transition-colors"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <Play size={18} />
                    Next Level → Construction Site
                  </button>
                  <div className="w-full grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playConfirmSelect();
                        enterWorld2Stage(WORLD2_LEVEL2_STAGE_ID, {skipTransit: true});
                      }}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7d89c] hover:bg-[#f2ca7d] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <RotateCw size={16} />
                      Play Again
                    </button>
                    <button
                      type="button"
                      onClick={openLevelSelect}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <Star size={16} />
                      Level Select
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p
                    className="text-xs [@media(max-height:450px)]:hidden font-bold text-[#5a5248] text-center"
                    style={{fontFamily: THEME.fontDisplay}}>
                    World 2 — Level 2: Onion Jim&apos;s Street Race
                  </p>
                  <h2
                    className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-[#c47a1c] leading-tight text-center"
                    style={{fontFamily: THEME.fontDisplay}}>
                    So Close! Rematch?
                  </h2>
                  <p className="text-sm sm:text-base [@media(max-height:450px)]:text-xs text-[#5a5248] text-center">
                    Onion Jim barely crossed first! Jump those boxes and hit the turbo strips!
                  </p>
                  <WalletBreakdownCard breakdown={runBreakdown} />
                  <button
                    type="button"
                    autoFocus
                    data-testid="next-world2-level3-button"
                    onClick={() => {
                      gameAudio.playConfirmSelect();
                      enterWorld2Stage(WORLD2_LEVEL3_STAGE_ID);
                    }}
                    className="w-full min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-2 transition-colors"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <Play size={18} />
                    Next Level → Construction Site
                  </button>
                  <div className="w-full grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playConfirmSelect();
                        enterWorld2Stage(WORLD2_LEVEL2_STAGE_ID, {skipTransit: true});
                      }}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7d89c] hover:bg-[#f2ca7d] active:translate-y-0.5 text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5 transition-colors"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <RotateCw size={16} />
                      Rematch!
                    </button>
                    <button
                      type="button"
                      onClick={openLevelSelect}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] active:translate-y-0.5 text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5 transition-colors"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <Star size={16} />
                      Level Select
                    </button>
                  </div>
                </>
              )}
            </div>
          </MenuOverlay>
        )}

      {/* WORLD 2 — LEVEL 3 CONSTRUCTION SITE CLIMB: SUMMIT COMPLETE CARD */}
      {isWorld2Level3 && hudClimbPhase === 'complete' && !isGameMenuOpen && (
        <MenuOverlay
          tone="victory"
          zIndex={45}
          backdropClassName="bg-[#233a27]/72">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[5px_6px_0_#2d2822]">
            <h2
              className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl font-bold text-[#3f7539] leading-tight text-center"
              style={{fontFamily: THEME.fontDisplay}}>
              World 2 — Level 3 Complete!
            </h2>
            <div className="flex items-center gap-1.5">
              {hudClimbStars.map((filled, idx) => (
                <SketchStarIcon key={idx} filled={filled} size={24} />
              ))}
            </div>
            <p className="text-sm sm:text-base [@media(max-height:450px)]:text-xs text-[#5a5248] text-center">
              Hero:{' '}
              <strong className="text-[#2d2822]">
                {selectedHero === 'potato' ? 'Potato' : 'Carrot'}
              </strong>{' '}
              &bull; Score: <strong className="text-[#2d2822]">{gameState.score}</strong>{' '}
              &bull; Brawlers:{' '}
              <strong className="text-[#2d2822]">
                {hudClimbBrawlers}/{CLIMB_COURSE.brawlerCount}
              </strong>
            </p>
            <VictoryRecordBadge
              runTimeSec={lastRunTimeSec}
              isNewRecord={lastRunIsNewRecord}
            />
            <WalletBreakdownCard breakdown={runBreakdown} />
            {hudCleanSweep && (
              <span
                className="px-3 py-0.5 rounded-full border-2 border-[#3f7539] bg-[#e4f5df] text-[#2d5728] text-xs sm:text-sm font-bold"
                style={{fontFamily: THEME.fontDisplay}}>
                Clean Sweep! +500
              </span>
            )}
            <button
              type="button"
              autoFocus
              data-testid="fight-building-boss-button"
              onClick={() => {
                gameAudio.playConfirmSelect();
                enterWorld2Stage(WORLD2_LEVEL4_STAGE_ID);
              }}
              className="w-full min-h-[50px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] text-[#2d2822] font-bold text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-2"
              style={{fontFamily: THEME.fontDisplay}}>
              <Play size={18} />
              Fight Building Boss!
            </button>
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  enterWorld2Stage(WORLD2_LEVEL3_STAGE_ID);
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7e5a8] hover:bg-[#ffefb8] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1"
                style={{fontFamily: THEME.fontDisplay}}>
                <RotateCw size={15} />
                Replay Climb
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  enterWorld2Stage(WORLD2_LEVEL2_STAGE_ID, {skipTransit: true});
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#ffe899] hover:bg-[#ffdf73] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822]"
                style={{fontFamily: THEME.fontDisplay}}>
                Replay Race
              </button>
              <button
                type="button"
                onClick={openLevelSelect}
                className="col-span-2 min-h-[44px] px-3 py-1.5 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822]"
                style={{fontFamily: THEME.fontDisplay}}>
                Level Select
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* WORLD 2 — LEVEL 4 BUILDING BOSS: "WORLD 2 CLEARED!" CELEBRATION CARD */}
      {isWorld2Level4 && hudB2Phase === 'victory' && !bossVineExploring && !isGameMenuOpen && (
        <MenuOverlay
          tone="victory"
          zIndex={45}
          backdropClassName="bg-[#233a27]/72">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[5px_6px_0_#2d2822]">
            <div className="flex items-center gap-2 [@media(max-height:450px)]:hidden">
              <SketchStarIcon filled size={22} />
              <SketchStarIcon filled size={28} />
              <SketchStarIcon filled size={22} />
            </div>
            <h2
              className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-[#3f7539] leading-tight text-center"
              style={{fontFamily: THEME.fontDisplay}}>
              World 2 Cleared!
            </h2>
            <p className="text-sm sm:text-base [@media(max-height:450px)]:text-xs text-[#5a5248] text-center">
              <strong className="text-[#2d2822]">
                {selectedHero === 'potato' ? 'Potato' : 'Carrot'}
              </strong>{' '}
              toppled the Building Boss! &bull; Score:{' '}
              <strong className="text-[#2d2822]">{gameState.score}</strong>
            </p>
            <VictoryRecordBadge
              runTimeSec={lastRunTimeSec}
              isNewRecord={lastRunIsNewRecord}
            />
            <WalletBreakdownCard breakdown={runBreakdown} />
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                autoFocus
                data-testid="play-again-building-boss"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  enterWorld2Stage(WORLD2_LEVEL4_STAGE_ID);
                }}
                className="min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5"
                style={{fontFamily: THEME.fontDisplay}}>
                <RotateCw size={18} />
                Play Again
              </button>
              <button
                type="button"
                onClick={openLevelSelect}
                className="min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5"
                style={{fontFamily: THEME.fontDisplay}}>
                <Star size={18} />
                Level Select
              </button>
            </div>
            <button type="button" data-testid="enter-world3-jungle-button"
              onClick={() => {
                if (boss2Ref.current?.phase !== 'victory') return;
                gameAudio.resume();
                customAudioManager.unlock({skipAutoMusic: true});
                customAudioManager.stopBgmWorld2Level4Immediate();
                customAudioManager.stopBuiltInImmediate();
                bossVineRef.current = activateBossVineTransition(bossVineRef.current);
                bossVineExploringRef.current = true;
                setBossVineExploring(true);
                setBossVineClimbing(false);
                const player = worldRef.current.player;
                player.y = BB_ARENA.floorY - player.h;
                player.vx = 0;
                player.vy = 0;
                player.isGrounded = true;
                player.invulnTimer = 0;
                player.hurtTimer = 0;
                player.squashX = 1;
                player.squashY = 1;
                touchRef.current.held = {};
                touchRef.current.taps = {};
                wasJumpDownRef.current = false;
                lastTouchJumpTapRef.current = 0;
                runTimeFrozenRef.current = true;
              }}
              className="w-full min-h-[48px] p-2 rounded-xl border-2 border-[#2d2822] bg-[#8fd18b] font-bold text-sm shadow-[2px_3px_0_#2d2822]">
              Explore &amp; Climb Hanging Vine
            </button>
          </div>
        </MenuOverlay>
      )}

      {/* LEVEL 4 BOSS VICTORY: COMPACT NON-BLOCKING TOP-RIGHT BANNER (keeps left doorway wall & animation 100% clear!) */}
      {gameState.status === 'VICTORY' && isBoss && !hudInDressingRoom && !hudWorld2Arrival && !hudMirrorRippling && !isWorld2Active && (
        <div
          className="fixed top-12 sm:top-14 right-2 sm:right-4 z-30 flex justify-end max-w-[calc(100%-16px)] pointer-events-none"
          role="region"
          aria-label="Victory">
          <div className="pointer-events-auto max-w-md bg-[#fffaf0]/95 border-[3px] border-[#2d2822] rounded-2xl px-3 py-2 flex flex-wrap items-center justify-end gap-x-2.5 gap-y-1.5 shadow-[3px_4px_0_#2d2822]">
            <div className="flex flex-col min-w-0">
              <h2
                className="text-sm sm:text-lg font-bold text-[#3f7539] leading-tight whitespace-nowrap"
                style={{fontFamily: THEME.fontDisplay}}>
                Captain Cake Served!
              </h2>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-[#5a5248]">
                <span>
                  Score: <strong className="text-[#2d2822]">{gameState.score}</strong>
                </span>
                <VictoryRecordBadge
                  runTimeSec={lastRunTimeSec}
                  isNewRecord={lastRunIsNewRecord}
                  compact
                />
                {hudHasCrownFlag && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border border-[#d99b18] bg-[#ffeef4] text-[#8c3354] font-bold">
                    <SecretFlagBadge kind="crown" found size={14} />
                    <span>Crown Flag!</span>
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {hudStaffDoorOpen && (
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    enterDressingRoomFromVictory();
                  }}
                  className="min-h-[38px] px-2.5 py-1 rounded-xl border-2 border-[#2d2822] bg-[#ffd4e5] hover:bg-[#ffc0d9] text-[#2d2822] font-bold text-xs shadow-[1px_2px_0_#2d2822] whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  ← Door open
                </button>
              )}
              <button
                type="button"
                data-testid="start-button"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  startRun(5, 0);
                }}
                className="min-h-[38px] px-2.5 py-1 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] whitespace-nowrap"
                style={{fontFamily: THEME.fontDisplay}}>
                Play Again
              </button>
              <button
                type="button"
                onClick={openLevelSelect}
                className="min-h-[38px] px-2.5 py-1 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] whitespace-nowrap"
                style={{fontFamily: THEME.fontDisplay}}>
                Level Select
              </button>
            </div>
            <WalletBreakdownCard breakdown={runBreakdown} compact />
          </div>
        </div>
      )}

      {isWorld3JungleActive && gameState.status === 'VICTORY' && (
        <MenuOverlay tone="victory" zIndex={45} backdropClassName="bg-[#233a27]/72">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 gap-3 shadow-[5px_6px_0_#2d2822]">
            <h2 className="text-2xl font-bold text-[#3f7539]">Tanglewood Jungle Cleared!</h2>
            <LevelSelectStars tier={jungleLevel1Ref.current?.starsEarned ?? 0} size={24} />
            <VictoryRecordBadge runTimeSec={lastRunTimeSec} isNewRecord={lastRunIsNewRecord} />
            <WalletBreakdownCard breakdown={runBreakdown} />
            <p className="text-sm">World 3 — Level 2 coming soon!</p>
            <div className="w-full grid grid-cols-2 gap-2">
              <button type="button" autoFocus onClick={() => enterWorld3Level1(false)} className="min-h-[48px] rounded-xl border-2 border-[#2d2822] bg-[#f7c948] font-bold">Play Again</button>
              <button type="button" onClick={openLevelSelect} className="min-h-[48px] rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] font-bold">Level Select</button>
            </div>
          </div>
        </MenuOverlay>
      )}
      {/* VICTORY / LEVEL COMPLETE OVERLAY (Practice & Levels 1-3) */}
      {!isWorld3JungleActive && (gameState.status === 'LEVEL_COMPLETE' ||
        (gameState.status === 'VICTORY' && !isBoss)) && (
        <MenuOverlay
          tone="victory"
          zIndex={45}
          backdropClassName="bg-[#233a27]/72">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[5px_6px_0_#2d2822]">
            <h2
              className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-[#3f7539] leading-tight text-center"
              style={{fontFamily: THEME.fontDisplay}}>
              {isPractice
                ? 'Practice Clear!'
                : isBoss
                  ? 'Captain Cake Served!'
                  : `${activeDef.label} Clear!`}
            </h2>

            <VictoryFlagBadge
              mode={isPractice ? 'practice' : 'regular'}
              isBoss={isBoss}
              specialFlag={
                isWavingMeadow && hudHasFireflyFlag
                  ? 'firefly'
                  : isWobblyOrchard && hudHasAppleFlag
                    ? 'apple'
                    : isCrumbTrailBakery && hudHasFlourSackFlag
                      ? 'flourSack'
                      : null
              }
            />

            {!isBoss && (
              <div className="flex items-center gap-1.5">
                {hudStars.map((filled, idx) => (
                  <SketchStarIcon key={idx} filled={filled} size={isPractice ? 26 : 22} />
                ))}
              </div>
            )}

            <p className="text-sm sm:text-base [@media(max-height:450px)]:text-xs text-[#5a5248] text-center">
              Hero: <strong className="text-[#2d2822]">{selectedHero === 'potato' ? 'Potato' : 'Carrot'}</strong>{' '}
              &bull; Score: <strong className="text-[#2d2822]">{gameState.score}</strong>
              {!isPractice && !isBoss && (
                <>
                  {' '}
                  &bull; Enemies <strong className="text-[#2d2822]">{hudStomps}/5</strong>
                </>
              )}
            </p>

            <VictoryRecordBadge
              runTimeSec={lastRunTimeSec}
              isNewRecord={lastRunIsNewRecord}
            />

            <WalletBreakdownCard breakdown={runBreakdown} />

            {hudCleanSweep && !isPractice && !isBoss && (
              <span
                className="px-3 py-0.5 rounded-full border-2 border-[#3f7539] bg-[#e4f5df] text-[#2d5728] text-xs sm:text-sm font-bold"
                style={{fontFamily: THEME.fontDisplay}}>
                Clean Sweep! +500
              </span>
            )}

            {isPractice ? (
              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  autoFocus
                  data-testid="start-button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    startRun(1, 0);
                  }}
                  className="min-h-[50px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#e8f3f8] text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <RotateCw size={18} />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={openLevelSelect}
                  className="min-h-[50px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <Play size={18} />
                  Regular Levels
                </button>
              </div>
            ) : isBoss ? (
              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  autoFocus
                  data-testid="start-button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    startRun(5, 0);
                  }}
                  className="min-h-[50px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <RotateCw size={18} />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={openLevelSelect}
                  className="min-h-[50px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <Star size={18} />
                  Level Select
                </button>
              </div>
            ) : (
              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  autoFocus
                  data-testid="start-button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    startRun(gameState.level + 1, gameState.score);
                  }}
                  className="min-h-[50px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <Play size={18} />
                  Next Level
                </button>
                <button
                  type="button"
                  onClick={openLevelSelect}
                  className="min-h-[50px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] font-bold text-sm sm:text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5"
                  style={{fontFamily: THEME.fontDisplay}}>
                  <Star size={18} />
                  Level Select
                </button>
              </div>
            )}
          </div>
        </MenuOverlay>
      )}
    </div>
  );
}