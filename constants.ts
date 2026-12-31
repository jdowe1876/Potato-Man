import {SpriteConfig} from './utils/helper';

export const THEME = {
  paperBg: '#faf3e3',
  paperCard: '#fffaf0',
  paperBorder: '#2f2a24',
  ink: '#2d2822',
  inkSoft: '#5a5248',
  skyWash: '#dcebf2',
  potatoTan: '#e6b86a',
  potatoShade: '#c98e3e',
  starGold: '#f7c948',
  starGlow: '#ffe28a',
  cloudBlue: '#b8ddf0',
  heartCoral: '#e85d56',
  grassSage: '#789e64',
  shadowInk: 'rgba(45, 40, 34, 0.22)',
  fontDisplay: "'Fredoka', 'Comic Sans MS', 'Chalkboard SE', cursive",
  fontBody: "'Patrick Hand', 'Comic Sans MS', 'Chalkboard SE', cursive",
  // Enemy thematic accents
  enemyNoodle: '#7c8f4b',
  enemyAntenna: '#7c82c4',
  enemyFlipper: '#e08b4c',
  enemyRibbon: '#a68bbd',
  enemyWig: '#4fa39a',
};

/**
 * Configuration for the game.
 */
export const CONFIG = {
  // Preserved template key
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },

  // --- GAME ---
  title: {
    value: 'Potato Sketch',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  baseCanvasWidth: {
    value: 1376,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 768,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },

  // --- SYSTEM ---
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },

  // --- THEME ---
  backgroundColor: {
    value: '#faf3e3',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#e6b86a',
    type: 'color',
    label: 'Primary Color',
    group: 'THEME',
  },
  fontFamily: {
    value: "'Fredoka', 'Comic Sans MS', cursive",
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },

  // --- AUDIO ---
  defaultMusicVolume: {
    value: 0.2,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.62,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },

  // --- Rules ---
  startingLives: {
    value: 3,
    type: 'number',
    label: 'Starting Hearts',
    group: 'Rules',
  },
  scorePerStar: {
    value: 250,
    type: 'number',
    label: 'Score Per Star',
    group: 'Rules',
  },
  scorePerStomp: {
    value: 150,
    type: 'number',
    label: 'Score Per Stomp',
    group: 'Rules',
  },
  scorePerGoal: {
    value: 500,
    type: 'number',
    label: 'Score Per Flag Plant',
    group: 'Rules',
  },
  invulnerabilityDuration: {
    value: 2.0,
    type: 'number',
    label: 'Recovery Blink (s)',
    group: 'Rules',
  },
  hitStopDuration: {
    value: 0.045,
    type: 'number',
    label: 'Stomp Hit-Stop (s)',
    group: 'Rules',
  },

  // --- Physics ---
  playerMaxSpeedX: {
    value: 380,
    type: 'number',
    label: 'Player Max Speed',
    group: 'Physics',
  },
  playerJumpForce: {
    value: -690,
    type: 'number',
    label: 'Jump Force',
    group: 'Physics',
  },
  stompBounceForce: {
    value: -560,
    type: 'number',
    label: 'Stomp Bounce',
    group: 'Physics',
  },
  stompBounceBoostForce: {
    value: -840,
    type: 'number',
    label: 'Super Bounce (Hold Jump)',
    group: 'Physics',
  },
  gravityRising: {
    value: 1480,
    type: 'number',
    label: 'Gravity (Rising)',
    group: 'Physics',
  },
  gravityApex: {
    value: 900,
    type: 'number',
    label: 'Gravity (Apex Float)',
    group: 'Physics',
  },
  gravityFalling: {
    value: 2050,
    type: 'number',
    label: 'Gravity (Falling)',
    group: 'Physics',
  },
  apexThreshold: {
    value: 95,
    type: 'number',
    label: 'Apex Threshold',
    group: 'Physics',
  },
  groundAccel: {
    value: 2600,
    type: 'number',
    label: 'Ground Acceleration',
    group: 'Physics',
  },
  groundDecel: {
    value: 2800,
    type: 'number',
    label: 'Ground Friction',
    group: 'Physics',
  },
  skidDecel: {
    value: 4400,
    type: 'number',
    label: 'Ground Skid Decel',
    group: 'Physics',
  },
  airAccel: {
    value: 1650,
    type: 'number',
    label: 'Air Acceleration',
    group: 'Physics',
  },
  airDecel: {
    value: 460,
    type: 'number',
    label: 'Air Friction',
    group: 'Physics',
  },
  maxFallSpeed: {
    value: 980,
    type: 'number',
    label: 'Terminal Fall Speed',
    group: 'Physics',
  },
  jumpCutMultiplier: {
    value: 0.48,
    type: 'number',
    label: 'Jump Cut Factor',
    group: 'Physics',
  },
  coyoteTimeSec: {
    value: 0.11,
    type: 'number',
    label: 'Coyote Time (s)',
    group: 'Physics',
  },
  jumpBufferSec: {
    value: 0.11,
    type: 'number',
    label: 'Jump Buffer (s)',
    group: 'Physics',
  },
  knockbackX: {
    value: 270,
    type: 'number',
    label: 'Hurt Knockback X',
    group: 'Physics',
  },
  knockbackY: {
    value: -380,
    type: 'number',
    label: 'Hurt Knockback Y',
    group: 'Physics',
  },
  enemyChargeSpeed: {
    value: 165,
    type: 'number',
    label: 'Enemy Charge Speed',
    group: 'Physics',
  },
  enemyWaveDuration: {
    value: 1.0,
    type: 'number',
    label: 'Enemy Wave Telegraph (s)',
    group: 'Physics',
  },
  cameraLeadX: {
    value: 140,
    type: 'number',
    label: 'Camera Forward Lead',
    group: 'Physics',
  },
  cameraSmoothRate: {
    value: 6.5,
    type: 'number',
    label: 'Camera Smooth Rate',
    group: 'Physics',
  },

  // --- CONTROLS ---
  touchDeadZone: {
    value: 0.14,
    type: 'number',
    label: 'Touch Stick Dead Zone',
    group: 'CONTROLS',
  },
  touchSteerExpo: {
    value: 1.45,
    type: 'number',
    label: 'Touch Stick Expo',
    group: 'CONTROLS',
  },
  stickRadiusPx: {
    value: 58,
    type: 'number',
    label: 'Touch Stick Radius (px)',
    group: 'CONTROLS',
  },

  // --- ASSETS (derived from read_assets_metadata) ---
  assetBgSketchbookAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Sketchbook BG Aspect Ratio',
    group: 'ASSETS',
  },
  assetBgSketchbookWidth: {
    value: 1376,
    type: 'number',
    label: 'Sketchbook BG Width',
    group: 'ASSETS',
  },
  assetBgSketchbookHeight: {
    value: 768,
    type: 'number',
    label: 'Sketchbook BG Height',
    group: 'ASSETS',
  },
  assetSketchGroundAspectRatio: {
    value: 724 / 602,
    type: 'number',
    label: 'Ground Block Aspect Ratio',
    group: 'ASSETS',
  },
  assetSketchGroundWidth: {
    value: 120,
    type: 'number',
    label: 'Ground Block Width',
    group: 'ASSETS',
  },
  assetSketchGroundHeight: {
    value: 100,
    type: 'number',
    label: 'Ground Block Height',
    group: 'ASSETS',
  },
  assetHeartFullAspectRatio: {
    value: 743 / 666,
    type: 'number',
    label: 'Heart Icon Aspect Ratio',
    group: 'ASSETS',
  },
  assetHeartFullWidth: {
    value: 31,
    type: 'number',
    label: 'Heart Icon Width',
    group: 'ASSETS',
  },
  assetHeartFullHeight: {
    value: 28,
    type: 'number',
    label: 'Heart Icon Height',
    group: 'ASSETS',
  },
  assetStarOutlineAspectRatio: {
    value: 648 / 629,
    type: 'number',
    label: 'Star Outline Aspect Ratio',
    group: 'ASSETS',
  },
  assetStarOutlineWidth: {
    value: 29,
    type: 'number',
    label: 'Star Outline Width',
    group: 'ASSETS',
  },
  assetStarOutlineHeight: {
    value: 28,
    type: 'number',
    label: 'Star Outline Height',
    group: 'ASSETS',
  },
  assetPotatoHeroHeight: {
    value: 96,
    type: 'number',
    label: 'Potato Hero Height',
    group: 'ASSETS',
  },
  assetPotatoHeroAspectRatio: {
    value: 278 / 384,
    type: 'number',
    label: 'Potato Hero Aspect Ratio',
    group: 'ASSETS',
  },
  assetCloudWidth: {
    value: 210,
    type: 'number',
    label: 'Cloud Width',
    group: 'ASSETS',
  },
  assetCloudAspectRatio: {
    value: 431 / 191,
    type: 'number',
    label: 'Cloud Aspect Ratio',
    group: 'ASSETS',
  },
  assetStarSize: {
    value: 60,
    type: 'number',
    label: 'Collectible Star Size',
    group: 'ASSETS',
  },
  assetGoalMoundWidth: {
    value: 220,
    type: 'number',
    label: 'Goal Mound Width',
    group: 'ASSETS',
  },
  assetGoalMoundAspectRatio: {
    value: 425 / 185,
    type: 'number',
    label: 'Goal Mound Aspect Ratio',
    group: 'ASSETS',
  },
  assetFlagPracticeHeight: {
    value: 195,
    type: 'number',
    label: 'Practice Flag Height',
    group: 'ASSETS',
  },
  assetFlagPracticeAspectRatio: {
    value: 207 / 345,
    type: 'number',
    label: 'Practice Flag Aspect Ratio',
    group: 'ASSETS',
  },
  assetFlagRegularHeight: {
    value: 215,
    type: 'number',
    label: 'Regular Flag Height',
    group: 'ASSETS',
  },
  assetFlagRegularAspectRatio: {
    value: 207 / 431,
    type: 'number',
    label: 'Regular Flag Aspect Ratio',
    group: 'ASSETS',
  },
  assetPencilPoofWidth: {
    value: 120,
    type: 'number',
    label: 'Pencil Poof Width',
    group: 'ASSETS',
  },
  assetPencilPoofAspectRatio: {
    value: 397 / 279,
    type: 'number',
    label: 'Pencil Poof Aspect Ratio',
    group: 'ASSETS',
  },
  assetCarrotHeroHeight: {
    value: 102,
    type: 'number',
    label: 'Carrot Hero Height',
    group: 'ASSETS',
  },
  assetCarrotHeroAspectRatio: {
    value: 202 / 402,
    type: 'number',
    label: 'Carrot Hero Aspect Ratio',
    group: 'ASSETS',
  },
  assetBakeryDoorHeight: {
    value: 270,
    type: 'number',
    label: 'Bakery Door Height',
    group: 'ASSETS',
  },
  assetBakeryDoorAspectRatio: {
    value: 264 / 431,
    type: 'number',
    label: 'Bakery Door Aspect Ratio',
    group: 'ASSETS',
  },
  assetBakeryPlateWidth: {
    value: 230,
    type: 'number',
    label: 'Bakery Plate Width',
    group: 'ASSETS',
  },
  assetBakeryPlateAspectRatio: {
    value: 869 / 272,
    type: 'number',
    label: 'Bakery Plate Aspect Ratio',
    group: 'ASSETS',
  },
  assetCaptainCakeHeight: {
    value: 210,
    type: 'number',
    label: 'Captain Cake Height',
    group: 'ASSETS',
  },
  assetCaptainCakeAspectRatio: {
    value: 232 / 431,
    type: 'number',
    label: 'Captain Cake Aspect Ratio',
    group: 'ASSETS',
  },
};

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

export type ConfigKey = keyof typeof CONFIG;

export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

export const PRESETS = {};

export const BGM_SKETCHBOOK_URL = 'assets/audio/bgm_sketchbook.mp3';
export const BGM_PRACTICE_URL = 'assets/audio/bgm_practice.mp3';

export const STAR_CHIME_FREQUENCIES = [783.99, 987.77, 1174.66]; // G5 -> B5 -> D6 clearly rising bright triad
export const TOTAL_STARS_PER_MODE = 3;
export const TOTAL_REGULAR_LEVELS = 4;
export const TOTAL_LEVELS = 5; // 1 = Practice, 2 = Regular 1, 3 = Regular 2, 4 = Regular 3, 5 = Regular 4 (Boss)
export const HERO_STORAGE_KEY = 'potato_sketch_hero';
export const UNLOCKED_LEVEL_STORAGE_KEY = 'potato_sketch_unlocked_level';
export const MUTE_STORAGE_KEY = 'potato_sketch_muted';
export const MUSIC_MODE_STORAGE_KEY = 'potato_sketch_music_mode';
export const SECRET_FLAGS_STORAGE_KEY = 'potato_sketch_secret_flags';
export const WORLD2_SEWER_FOUND_STORAGE_KEY = 'potato_sketch_world2_sewer_found';

// ============================================================================
// Reusable Portable Star Town Assets (Phase 2 — Shopping Village)
// Exact dimensions & content bounds verified via read_assets_metadata.
// ============================================================================
export const STAR_TOWN_ASSETS = {
  bg_star_town: 'assets/images/bg_star_town.png',
  bg_spuds_shop_interior: 'assets/images/bg_spuds_shop_interior.png',
  shop_spuds_style: 'assets/images/shop_spuds_style.png',
  shop_happy_feet: 'assets/images/shop_happy_feet.png',
  shop_windup_garage: 'assets/images/shop_windup_garage.png',
  shop_golden_emporium: 'assets/images/shop_golden_emporium.png',
  npc_shopkeeper_spud_idle: 'assets/images/npc_shopkeeper_spud_idle.png',
  prop_star_town_lamp: 'assets/images/prop_star_town_lamp.png',
  prop_star_town_bench: 'assets/images/prop_star_town_bench.png',
  prop_star_town_planter: 'assets/images/prop_star_town_planter.png',
  prop_spuds_rack: 'assets/images/prop_spuds_rack.png',
  prop_spuds_mirror: 'assets/images/prop_spuds_mirror.png',
  prop_spuds_shelves: 'assets/images/prop_spuds_shelves.png',
} as const;

export type StarTownAssetId = keyof typeof STAR_TOWN_ASSETS;

export const STAR_TOWN_ASSET_META = {
  bg_star_town: {width: 1376, height: 768, ratio: 1376 / 768},
  bg_spuds_shop_interior: {width: 1376, height: 768, ratio: 1376 / 768},
  shop_spuds_style: {
    width: 622,
    height: 803,
    ratio: 0.773,
    contentBounds: {x: 1, y: 1, width: 619, height: 801},
  },
  shop_happy_feet: {
    width: 811,
    height: 891,
    ratio: 0.91,
    contentBounds: {x: 0, y: 0, width: 810, height: 890},
  },
  shop_windup_garage: {
    width: 563,
    height: 904,
    ratio: 0.621,
    contentBounds: {x: 2, y: 1, width: 560, height: 902},
  },
  shop_golden_emporium: {
    width: 533,
    height: 870,
    ratio: 0.614,
    contentBounds: {x: 0, y: 2, width: 532, height: 866},
  },
  npc_shopkeeper_spud_idle: {
    width: 8192,
    height: 512,
    frameWidth: 512,
    frameHeight: 512,
    totalFrames: 16,
    fps: 8,
    contentBox: {x: 88, y: 38, width: 323, height: 431},
    contentAspectRatio: 0.749,
    anchor: 'grounded' as const,
  },
  prop_star_town_lamp: {
    width: 266,
    height: 915,
    ratio: 0.29,
    contentBounds: {x: 2, y: 4, width: 263, height: 907},
  },
  prop_star_town_bench: {
    width: 840,
    height: 473,
    ratio: 1.756,
    contentBounds: {x: 10, y: 1, width: 829, height: 472},
  },
  prop_star_town_planter: {
    width: 596,
    height: 646,
    ratio: 0.922,
    contentBounds: {x: 1, y: 1, width: 593, height: 643},
  },
  prop_spuds_rack: {
    width: 635,
    height: 854,
    ratio: 0.756,
    contentBounds: {x: 2, y: 14, width: 632, height: 836},
  },
  prop_spuds_mirror: {
    width: 428,
    height: 893,
    ratio: 0.476,
    contentBounds: {x: 2, y: 2, width: 423, height: 889},
  },
  prop_spuds_shelves: {
    width: 534,
    height: 951,
    ratio: 0.56,
    contentBounds: {x: 1, y: 0, width: 532, height: 950},
  },
} as const;
