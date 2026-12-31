import {SpriteActionConfig} from './SpriteRenderer';

export type HeroKind = 'potato' | 'carrot';
export type EnemyKind = 'noodle' | 'antenna' | 'flipper' | 'ribbon' | 'wig';
export type EnemyBehavior = 'standard' | 'slow' | 'quick' | 'start_stop';

export type GameMode = 'practice' | 'regular';

export type PlatformKind =
  | 'ground'
  | 'cloud'
  | 'bridge'
  | 'branch'
  | 'bouncy_leaf'
  | 'flour_sack'
  | 'conveyor'
  | 'rising_dough';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  isCheckpoint?: boolean;
  // Moving cloud (horizontal)
  moveMinX?: number;
  moveMaxX?: number;
  moveSpeed?: number;
  // Rising dough (vertical)
  moveMinY?: number;
  moveMaxY?: number;
  // Conveyor belt rightward velocity (px/s)
  conveyorSpeed?: number;
  // Bouncy leaf upward launch velocity
  bounceVelocity?: number;
  // Optional anchor ground Y for props like bouncy_leaf on flat terraces
  baseGroundY?: number;
  // Visual label / hint
  label?: string;
}

export interface SketchSignDef {
  id: string;
  x: number;
  groundY: number;
  lines: string[];
  tilt?: number;
}

export interface StarDef {
  id: number;
  x: number;
  y: number;
}

export interface EnemyDef {
  id: string;
  kind: EnemyKind;
  name: string;
  x: number; // left X home spot
  groundY: number; // floor Y surface at home spot
  patrolMinX: number;
  patrolMaxX: number;
  sightRange: number;
  behavior: EnemyBehavior;
  wavePauseMultiplier?: number;
  speedMultiplier?: number;
  // Optional elevated terrain floor Y (for steps/terraces)
  surfaceY?: number;
}

export interface WaterZoneDef {
  id: string;
  x: number;
  w: number;
  surfaceY: number;
  bedY: number;
  label?: string;
}

export interface AppleTreeDef {
  x: number;
  trunkW: number;
  height: number;
  canopyRadius: number;
  appleCount: number;
  isWidest?: boolean;
  seed: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  kind: 'hollow_stump' | 'flour_mill';
  label?: string;
}

export interface RootArchDef {
  x: number;
  w: number;
  h: number;
  seed: number;
}

export interface GroundSegmentDef {
  x: number;
  w: number;
  y: number;
}

export interface LevelDef {
  levelNumber: number; // 1 = Practice, 2 = Reg 1, 3 = Reg 2, 4 = Reg 3, 5 = Reg 4 (Boss)
  regularIndex?: number; // 1..4 for regular levels
  mode: GameMode;
  label: string;
  subtitle: string;
  bgAsset: 'bg_sketchbook' | 'bg_bakery';
  worldWidth: number;
  spawnX: number;
  spawnY: number;
  groundY: number;
  goalX: number;
  goalGroundY: number;
  isRollingHills?: boolean;
  isBossLevel?: boolean;
  hasHorizonBakery?: boolean;
  hasBakeryDoor?: boolean;
  bakeryDoorX?: number;
  showMillBakerySightline?: boolean;
  millX?: number;
  plateX?: number;
  arenaLeftX?: number;
  arenaRightX?: number;
  oneAtATime?: boolean;
  requireAllStars?: boolean;
  isSideScroller?: boolean; // Levels 1-3 redesigned 6-screen-width courses
  groundSegments?: GroundSegmentDef[];
  waterZones?: WaterZoneDef[];
  appleTrees?: AppleTreeDef[];
  checkpoints?: CheckpointDef[];
  rootArches?: RootArchDef[];
  dualPathSignX?: number;
  sketchSigns?: SketchSignDef[];
  goldenPencil?: {x: number; y: number};
  platforms: PlatformDef[];
  stars: StarDef[];
  enemies: EnemyDef[];
  backgroundDoodles: Array<{
    x: number;
    y: number;
    kind: 'arrow' | 'swirl' | 'spark' | 'cloud_tiny' | 'note';
    scale: number;
  }>;
}

export const ASSETS_MANIFEST: Record<string, string> = {
  bg_sketchbook: 'assets/images/bg_sketchbook.png',
  bg_bakery: 'assets/images/bg_bakery.png',
  bg_city_entrance: 'assets/images/bg_city_entrance.png',
  sketch_ground: 'assets/images/sketch_ground.png',
  heart_full: 'assets/images/heart_full.png',
  star_outline_hud: 'assets/images/star_outline_hud.png',
  bakery_plate: 'assets/images/bakery_plate.png',

  potato_hero_idle: 'assets/images/potato_hero_idle.png',
  potato_hero_run: 'assets/images/potato_hero_run.png',
  potato_hero_jump: 'assets/images/potato_hero_jump.png',
  potato_hero_hurt: 'assets/images/potato_hero_hurt.png',
  potato_hero_plant_flag: 'assets/images/potato_hero_plant_flag.png',

  carrot_hero_idle: 'assets/images/carrot_hero_idle.png',
  carrot_hero_run: 'assets/images/carrot_hero_run.png',
  carrot_hero_jump: 'assets/images/carrot_hero_jump.png',
  carrot_hero_hurt: 'assets/images/carrot_hero_hurt.png',
  carrot_hero_plant_flag: 'assets/images/carrot_hero_plant_flag.png',

  cloud_platform_idle: 'assets/images/cloud_platform_idle.png',
  cloud_platform_grin: 'assets/images/cloud_platform_grin.png',

  star_collectible_idle: 'assets/images/star_collectible_idle.png',
  star_collectible_other: 'assets/images/star_collectible_other.png',

  goal_mound_idle: 'assets/images/goal_mound_idle.png',
  goal_mound_other: 'assets/images/goal_mound_other.png',

  pencil_poof_idle: 'assets/images/pencil_poof_idle.png',
  pencil_poof_other: 'assets/images/pencil_poof_other.png',

  flag_practice_idle: 'assets/images/flag_practice_idle.png',
  flag_practice_other: 'assets/images/flag_practice_other.png',
  flag_regular_idle: 'assets/images/flag_regular_idle.png',
  flag_regular_other: 'assets/images/flag_regular_other.png',

  bakery_door_idle: 'assets/images/bakery_door_idle.png',
  bakery_door_wiggle_open: 'assets/images/bakery_door_wiggle_open.png',

  captain_cake_idle: 'assets/images/captain_cake_idle.png',
  captain_cake_charge_prep: 'assets/images/captain_cake_charge_prep.png',
  captain_cake_charge_run: 'assets/images/captain_cake_charge_run.png',
  captain_cake_bonk_dizzy: 'assets/images/captain_cake_bonk_dizzy.png',
  captain_cake_defeated: 'assets/images/captain_cake_defeated.png',

  enemy_noodle_idle: 'assets/images/enemy_noodle_idle.png',
  enemy_noodle_wave: 'assets/images/enemy_noodle_wave.png',
  enemy_noodle_run: 'assets/images/enemy_noodle_run.png',

  enemy_antenna_idle: 'assets/images/enemy_antenna_idle.png',
  enemy_antenna_wave: 'assets/images/enemy_antenna_wave.png',
  enemy_antenna_run: 'assets/images/enemy_antenna_run.png',

  enemy_flipper_idle: 'assets/images/enemy_flipper_idle.png',
  enemy_flipper_wave: 'assets/images/enemy_flipper_wave.png',
  enemy_flipper_run: 'assets/images/enemy_flipper_run.png',

  enemy_ribbon_idle: 'assets/images/enemy_ribbon_idle.png',
  enemy_ribbon_wave: 'assets/images/enemy_ribbon_wave.png',
  enemy_ribbon_run: 'assets/images/enemy_ribbon_run.png',

  enemy_wig_idle: 'assets/images/enemy_wig_idle.png',
  enemy_wig_wave: 'assets/images/enemy_wig_wave.png',
  enemy_wig_run: 'assets/images/enemy_wig_run.png',

  brawler_slab_idle: 'assets/images/brawler_slab_idle.png',
  brawler_slab_walk: 'assets/images/brawler_slab_walk.png',
  brawler_slab_attack: 'assets/images/brawler_slab_attack.png',
  brawler_slab_hurt: 'assets/images/brawler_slab_hurt.png',

  brawler_pillar_idle: 'assets/images/brawler_pillar_idle.png',
  brawler_pillar_walk: 'assets/images/brawler_pillar_walk.png',
  brawler_pillar_attack: 'assets/images/brawler_pillar_attack.png',
  brawler_pillar_hurt: 'assets/images/brawler_pillar_hurt.png',

  bg_street_race: 'assets/images/bg_street_race.png',

  onion_jim_kart_idle: 'assets/images/onion_jim_kart_idle.png',
  onion_jim_kart_drive: 'assets/images/onion_jim_kart_drive.png',
  onion_jim_kart_jump: 'assets/images/onion_jim_kart_jump.png',
  onion_jim_kart_hurt: 'assets/images/onion_jim_kart_hurt.png',

  potato_kart_idle: 'assets/images/potato_kart_idle.png',
  potato_kart_drive: 'assets/images/potato_kart_drive.png',
  potato_kart_jump: 'assets/images/potato_kart_jump.png',
  potato_kart_hurt: 'assets/images/potato_kart_hurt.png',

  carrot_kart_idle: 'assets/images/carrot_kart_idle.png',
  carrot_kart_drive: 'assets/images/carrot_kart_drive.png',
  carrot_kart_jump: 'assets/images/carrot_kart_jump.png',
  carrot_kart_hurt: 'assets/images/carrot_kart_hurt.png',

  bg_sewer_secret: 'assets/images/bg_sewer_secret.png',

  sewer_rat_idle: 'assets/images/sewer_rat_idle.png',
  sewer_rat_walk: 'assets/images/sewer_rat_walk.png',
  sewer_rat_hurt: 'assets/images/sewer_rat_hurt.png',

  sewer_rat_leader_idle: 'assets/images/sewer_rat_leader_idle.png',
  sewer_rat_leader_walk: 'assets/images/sewer_rat_leader_walk.png',
  sewer_rat_leader_attack: 'assets/images/sewer_rat_leader_attack.png',
  sewer_rat_leader_hurt: 'assets/images/sewer_rat_leader_hurt.png',

  // Phase 2: Star Town portable village & shop assets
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
};

export const NPC_SHOPKEEPER_SPUD_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/npc_shopkeeper_spud_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 88, y: 38, width: 323, height: 431},
    anchor: 'grounded',
  },
};

export const SEWER_RAT_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/sewer_rat_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 222, width: 394, height: 247},
    anchor: 'grounded',
  },
  walk: {
    imageUrl: 'assets/images/sewer_rat_walk.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 213, width: 407, height: 257},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/sewer_rat_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 40, y: 198, width: 396, height: 271},
    anchor: 'grounded',
  },
};

export const SEWER_RAT_LEADER_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/sewer_rat_leader_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 148, width: 401, height: 321},
    anchor: 'grounded',
  },
  walk: {
    imageUrl: 'assets/images/sewer_rat_leader_walk.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 219, width: 373, height: 251},
    anchor: 'grounded',
  },
  attack: {
    imageUrl: 'assets/images/sewer_rat_leader_attack.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 40, y: 268, width: 374, height: 201},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/sewer_rat_leader_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 40, y: 209, width: 360, height: 261},
    anchor: 'grounded',
  },
};

export const ONION_JIM_KART_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/onion_jim_kart_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 164, width: 396, height: 305},
    anchor: 'grounded',
  },
  drive: {
    imageUrl: 'assets/images/onion_jim_kart_drive.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 204, width: 384, height: 265},
    anchor: 'grounded',
  },
  jump: {
    imageUrl: 'assets/images/onion_jim_kart_jump.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 40, y: 198, width: 382, height: 271},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/onion_jim_kart_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 40, y: 210, width: 403, height: 260},
    anchor: 'grounded',
  },
};

export const POTATO_KART_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/potato_kart_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 62, y: 66, width: 410, height: 403},
    anchor: 'grounded',
  },
  drive: {
    imageUrl: 'assets/images/potato_kart_drive.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 142, width: 394, height: 328},
    anchor: 'grounded',
  },
  jump: {
    imageUrl: 'assets/images/potato_kart_jump.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 40, y: 83, width: 389, height: 387},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/potato_kart_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 74, y: 93, width: 398, height: 377},
    anchor: 'grounded',
  },
};

export const CARROT_KART_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/carrot_kart_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 80, y: 112, width: 392, height: 358},
    anchor: 'grounded',
  },
  drive: {
    imageUrl: 'assets/images/carrot_kart_drive.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 157, width: 418, height: 312},
    anchor: 'grounded',
  },
  jump: {
    imageUrl: 'assets/images/carrot_kart_jump.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 40, y: 83, width: 424, height: 387},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/carrot_kart_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 58, y: 132, width: 414, height: 337},
    anchor: 'grounded',
  },
};

export const BRAWLER_SLAB_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/brawler_slab_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 121, y: 144, width: 351, height: 325},
    anchor: 'grounded',
  },
  walk: {
    imageUrl: 'assets/images/brawler_slab_walk.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 115, y: 134, width: 357, height: 336},
    anchor: 'grounded',
  },
  attack: {
    imageUrl: 'assets/images/brawler_slab_attack.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 75, y: 214, width: 397, height: 255},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/brawler_slab_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 147, y: 226, width: 325, height: 243},
    anchor: 'grounded',
  },
};

export const BRAWLER_PILLAR_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/brawler_pillar_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 182, y: 38, width: 143, height: 431},
    anchor: 'grounded',
  },
  walk: {
    imageUrl: 'assets/images/brawler_pillar_walk.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 175, y: 38, width: 158, height: 432},
    anchor: 'grounded',
  },
  attack: {
    imageUrl: 'assets/images/brawler_pillar_attack.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 63, y: 38, width: 323, height: 431},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/brawler_pillar_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 152, y: 38, width: 231, height: 431},
    anchor: 'grounded',
  },
};

// Exact frameWidth/frameHeight/totalFrames/fps/contentBox/anchor from read_assets_metadata
export const POTATO_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/potato_hero_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 125, y: 88, width: 278, height: 384},
    anchor: 'grounded',
  },
  run: {
    imageUrl: 'assets/images/potato_hero_run.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: true,
    contentBox: {x: 115, y: 89, width: 294, height: 383},
    anchor: 'grounded',
  },
  jump: {
    imageUrl: 'assets/images/potato_hero_jump.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 74, y: 85, width: 365, height: 387},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/potato_hero_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 10,
    loop: true,
    contentBox: {x: 91, y: 84, width: 343, height: 388},
    anchor: 'grounded',
  },
  plant_flag: {
    imageUrl: 'assets/images/potato_hero_plant_flag.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 123, y: 75, width: 340, height: 397},
    anchor: 'grounded',
  },
};

export const CARROT_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/carrot_hero_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 164, y: 70, width: 202, height: 402},
    anchor: 'grounded',
  },
  run: {
    imageUrl: 'assets/images/carrot_hero_run.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: true,
    contentBox: {x: 170, y: 77, width: 197, height: 395},
    anchor: 'grounded',
  },
  jump: {
    imageUrl: 'assets/images/carrot_hero_jump.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 142, y: 71, width: 229, height: 401},
    anchor: 'grounded',
  },
  hurt: {
    imageUrl: 'assets/images/carrot_hero_hurt.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 139, y: 63, width: 265, height: 409},
    anchor: 'grounded',
  },
  plant_flag: {
    imageUrl: 'assets/images/carrot_hero_plant_flag.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: false,
    contentBox: {x: 153, y: 64, width: 224, height: 408},
    anchor: 'grounded',
  },
};

export const BAKERY_DOOR_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/bakery_door_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 125, y: 38, width: 264, height: 431},
    anchor: 'grounded',
  },
  wiggle_open: {
    imageUrl: 'assets/images/bakery_door_wiggle_open.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 10,
    loop: true,
    contentBox: {x: 128, y: 38, width: 258, height: 432},
    anchor: 'grounded',
  },
};

export const CAPTAIN_CAKE_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/captain_cake_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 141, y: 38, width: 232, height: 431},
    anchor: 'grounded',
  },
  charge_prep: {
    imageUrl: 'assets/images/captain_cake_charge_prep.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 10,
    loop: true,
    contentBox: {x: 121, y: 38, width: 267, height: 431},
    anchor: 'grounded',
  },
  charge_run: {
    imageUrl: 'assets/images/captain_cake_charge_run.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: true,
    contentBox: {x: 139, y: 38, width: 237, height: 432},
    anchor: 'grounded',
  },
  bonk_dizzy: {
    imageUrl: 'assets/images/captain_cake_bonk_dizzy.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 10,
    loop: true,
    contentBox: {x: 120, y: 38, width: 261, height: 432},
    anchor: 'grounded',
  },
  defeated: {
    imageUrl: 'assets/images/captain_cake_defeated.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 128, y: 38, width: 243, height: 431},
    anchor: 'grounded',
  },
};

export const CLOUD_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/cloud_platform_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 41, y: 167, width: 431, height: 191},
    anchor: 'center',
  },
  grin: {
    imageUrl: 'assets/images/cloud_platform_grin.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 171, width: 432, height: 181},
    anchor: 'center',
  },
};

export const STAR_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/star_collectible_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 75, y: 40, width: 358, height: 409},
    anchor: 'center',
  },
  other: {
    imageUrl: 'assets/images/star_collectible_other.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 10,
    loop: true,
    contentBox: {x: 75, y: 40, width: 358, height: 409},
    anchor: 'center',
  },
};

export const GOAL_MOUND_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/goal_mound_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 40, y: 284, width: 425, height: 185},
    anchor: 'grounded',
  },
  other: {
    imageUrl: 'assets/images/goal_mound_other.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 10,
    loop: true,
    contentBox: {x: 40, y: 284, width: 425, height: 185},
    anchor: 'grounded',
  },
};

export const PENCIL_POOF_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/pencil_poof_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
    contentBox: {x: 75, y: 109, width: 397, height: 279},
    anchor: 'center',
  },
  other: {
    imageUrl: 'assets/images/pencil_poof_other.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 24,
    loop: false,
    contentBox: {x: 75, y: 109, width: 397, height: 279},
    anchor: 'center',
  },
};

export const FLAG_PRACTICE_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/flag_practice_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 166, y: 127, width: 207, height: 345},
    anchor: 'grounded',
  },
  other: {
    imageUrl: 'assets/images/flag_practice_other.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 10,
    loop: true,
    contentBox: {x: 166, y: 127, width: 207, height: 345},
    anchor: 'grounded',
  },
};

export const FLAG_REGULAR_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/flag_regular_idle.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
    contentBox: {x: 182, y: 38, width: 207, height: 431},
    anchor: 'grounded',
  },
  other: {
    imageUrl: 'assets/images/flag_regular_other.png',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 10,
    loop: true,
    contentBox: {x: 182, y: 38, width: 207, height: 431},
    anchor: 'grounded',
  },
};

export const ENEMY_SPRITE_CONFIGS: Record<
  EnemyKind,
  Record<string, SpriteActionConfig>
> = {
  noodle: {
    idle: {
      imageUrl: 'assets/images/enemy_noodle_idle.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 49, y: 109, width: 423, height: 310},
      anchor: 'center',
    },
    wave: {
      imageUrl: 'assets/images/enemy_noodle_wave.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 40, y: 79, width: 431, height: 351},
      anchor: 'center',
    },
    run: {
      imageUrl: 'assets/images/enemy_noodle_run.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 40, y: 128, width: 431, height: 275},
      anchor: 'center',
    },
  },
  antenna: {
    idle: {
      imageUrl: 'assets/images/enemy_antenna_idle.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 146, y: 40, width: 219, height: 383},
      anchor: 'center',
    },
    wave: {
      imageUrl: 'assets/images/enemy_antenna_wave.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 143, y: 40, width: 247, height: 376},
      anchor: 'center',
    },
    run: {
      imageUrl: 'assets/images/enemy_antenna_run.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 143, y: 40, width: 242, height: 384},
      anchor: 'center',
    },
  },
  flipper: {
    idle: {
      imageUrl: 'assets/images/enemy_flipper_idle.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 92, y: 40, width: 323, height: 401},
      anchor: 'center',
    },
    wave: {
      imageUrl: 'assets/images/enemy_flipper_wave.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 82, y: 40, width: 365, height: 395},
      anchor: 'center',
    },
    run: {
      imageUrl: 'assets/images/enemy_flipper_run.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 87, y: 40, width: 336, height: 412},
      anchor: 'center',
    },
  },
  ribbon: {
    idle: {
      imageUrl: 'assets/images/enemy_ribbon_idle.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 69, y: 59, width: 371, height: 413},
      anchor: 'grounded',
    },
    wave: {
      imageUrl: 'assets/images/enemy_ribbon_wave.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 61, y: 69, width: 379, height: 403},
      anchor: 'grounded',
    },
    run: {
      imageUrl: 'assets/images/enemy_ribbon_run.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 66, y: 66, width: 375, height: 406},
      anchor: 'grounded',
    },
  },
  wig: {
    idle: {
      imageUrl: 'assets/images/enemy_wig_idle.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 42, y: 50, width: 427, height: 422},
      anchor: 'grounded',
    },
    wave: {
      imageUrl: 'assets/images/enemy_wig_wave.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 44, y: 66, width: 428, height: 373},
      anchor: 'center',
    },
    run: {
      imageUrl: 'assets/images/enemy_wig_run.png',
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 103, y: 40, width: 353, height: 431},
      anchor: 'grounded',
    },
  },
};

export const ENEMY_SPECS: Record<
  EnemyKind,
  {
    drawW: number;
    drawH: number;
    hitW: number;
    hitH: number;
    accentColor: string;
    label: string;
    waveStyle: 'windmill' | 'wipers' | 'clap' | 'ribbons' | 'jazz';
  }
> = {
  noodle: {
    drawW: 122,
    drawH: 100,
    hitW: 62,
    hitH: 76,
    accentColor: '#7c8f4b',
    label: 'Noodle Arm',
    waveStyle: 'windmill',
  },
  antenna: {
    drawW: 72,
    drawH: 108,
    hitW: 54,
    hitH: 78,
    accentColor: '#7c82c4',
    label: 'Antenna Hopper',
    waveStyle: 'wipers',
  },
  flipper: {
    drawW: 94,
    drawH: 104,
    hitW: 68,
    hitH: 74,
    accentColor: '#e08b4c',
    label: 'Flipper Crab',
    waveStyle: 'clap',
  },
  ribbon: {
    drawW: 104,
    drawH: 112,
    hitW: 56,
    hitH: 82,
    accentColor: '#a68bbd',
    label: 'Ribbon Ghost',
    waveStyle: 'ribbons',
  },
  wig: {
    drawW: 106,
    drawH: 98,
    hitW: 64,
    hitH: 78,
    accentColor: '#4fa39a',
    label: 'Spiky Wig',
    waveStyle: 'jazz',
  },
};

// Shared authoritative gentle undulating orchard ground for Level 2 ("The Wobbly Orchard")
// Flattens gracefully around key landmarks (bouncy leaf, hollow stump, dual-path tree, finish).
export function getLevel2HillY(x: number): number {
  const base = 618;
  // Gentle waves across the orchard
  const wave =
    Math.sin(x * 0.0028) * 28 + Math.sin(x * 0.0062 + 0.7) * 10;
  // Subtle damping factor near bouncy leaf (1520..1800), stump (3150..3550), finish (7100..7680)
  const damp = (cx: number, r: number) => {
    const d = Math.abs(x - cx);
    if (d >= r) return 1;
    const t = d / r;
    return t * t;
  };
  const rootUndulation =
    x > 4600 && x < 5840 ? Math.sin((x - 4600) * 0.011) * 14 : 0;
  const f =
    damp(1560, 260) *
    damp(3340, 240) *
    damp(7420, 260);
  return base - wave * f + rootUndulation;
}

// Unified surface lookup for any level (rolling hills, water dips, ground segments, flat ground)
export function getCourseGroundY(def: LevelDef, x: number): number {
  if (def.isRollingHills) {
    return getLevel2HillY(x);
  }
  if (def.waterZones) {
    for (const wz of def.waterZones) {
      if (x >= wz.x && x <= wz.x + wz.w) {
        // Gentle low walkable bank slopes on both edges (38px wide)
        const bank = 38;
        if (x < wz.x + bank) {
          const t = (x - wz.x) / bank;
          return def.groundY + (wz.bedY - def.groundY) * t;
        }
        if (x > wz.x + wz.w - bank) {
          const t = (wz.x + wz.w - x) / bank;
          return def.groundY + (wz.bedY - def.groundY) * t;
        }
        return wz.bedY;
      }
    }
  }
  return def.groundY;
}

// ============================================================================
// PRACTICE: THE THREE SMILING CLOUDS (levelNumber: 1) — PRESERVED INTACT
// Safe floor underneath (zero heart loss!), 3 ascending clouds, 3 stars -> pocket flag
// ============================================================================
export const PRACTICE_LEVEL: LevelDef = {
  levelNumber: 1,
  mode: 'practice',
  label: 'Practice',
  subtitle: 'The Three Smiling Clouds',
  bgAsset: 'bg_sketchbook',
  worldWidth: 1376,
  spawnX: 120,
  spawnY: 530,
  groundY: 635,
  goalX: 1190,
  goalGroundY: 635,
  requireAllStars: true,
  platforms: [
    {id: 'p_floor', x: 0, y: 635, w: 1376, h: 170, kind: 'ground', isCheckpoint: true},
    {id: 'p_c1', x: 320, y: 525, w: 225, h: 42, kind: 'cloud'},
    {id: 'p_c2', x: 590, y: 415, w: 225, h: 42, kind: 'cloud'},
    {id: 'p_c3', x: 860, y: 305, w: 225, h: 42, kind: 'cloud'},
  ],
  goldenPencil: {x: 1165, y: 240}, // Playful reward spot just right/above the 3rd smiling cloud!
  stars: [
    {id: 0, x: 432, y: 452}, // C5
    {id: 1, x: 702, y: 342}, // E5
    {id: 2, x: 972, y: 232}, // G5
  ],
  enemies: [],
  backgroundDoodles: [
    {x: 245, y: 460, kind: 'arrow', scale: 0.9},
    {x: 525, y: 320, kind: 'note', scale: 0.95},
    {x: 825, y: 215, kind: 'spark', scale: 1.1},
    {x: 1150, y: 260, kind: 'cloud_tiny', scale: 1.0},
    {x: 1220, y: 420, kind: 'swirl', scale: 0.85},
  ],
};

// ============================================================================
// REGULAR LEVEL 1: WAVING MEADOW (~6 screen-widths = 7680px)
// Distant bakery horizon -> Flat Spot 1 -> Grassy Steps Spot 2 -> Shallow Creek
// Spot 3 -> Two Smiling Clouds + Star -> Terrace Spot 4 -> Little Wooden Bridge
// -> Spot 5 -> Finish Clearing
// ============================================================================
export const REGULAR_LEVEL_1: LevelDef = {
  levelNumber: 2,
  regularIndex: 1,
  mode: 'regular',
  label: 'Level 1',
  subtitle: 'Waving Meadow',
  bgAsset: 'bg_sketchbook',
  worldWidth: 7680,
  spawnX: 140,
  spawnY: 530,
  groundY: 625,
  goalX: 7440,
  goalGroundY: 625,
  hasHorizonBakery: true,
  isSideScroller: true,
  oneAtATime: true,
  waterZones: [
    // Shallow creek: walkable banks both sides, NO heart loss!
    {id: 'l1_creek', x: 3420, w: 540, surfaceY: 632, bedY: 682, label: 'Shallow Creek'},
    // Streamlet under the charming wooden bridge
    {id: 'l1_bridge_stream', x: 6340, w: 480, surfaceY: 642, bedY: 684},
  ],
  platforms: [
    // Main base floor outside creek dips (with safe continuous collision underneath)
    {id: 'l1_floor_a', x: 0, y: 625, w: 3420, h: 190, kind: 'ground', isCheckpoint: true},
    {id: 'l1_floor_b', x: 3960, y: 625, w: 2380, h: 190, kind: 'ground'},
    {id: 'l1_floor_c', x: 6820, y: 625, w: 860, h: 190, kind: 'ground'},

    // Grassy Steps climbing to upper meadow terrace (comfortable 75px steps!)
    {id: 'l1_step1', x: 1580, y: 550, w: 340, h: 80, kind: 'ground'},
    // Wide flat grassy showcase stretch beneath Enemy 2 (Super Bounce tutorial!)
    {id: 'l1_step2', x: 1960, y: 475, w: 1060, h: 155, kind: 'ground'},
    {id: 'l1_step_down', x: 3060, y: 550, w: 220, h: 80, kind: 'ground'},

    // Wide smiling cloud directly above Enemy 2 (y=268 is 207px above 475: ~44px above normal jump!)
    // Normal jump apex feet: ~312-318 (cannot reach 268).
    // Super Bounce from Enemy 2 head (397) with vy=-840 reaches feet ~164 (+104px above 268!).
    {id: 'l1_showcase_cloud', x: 2340, y: 268, w: 360, h: 42, kind: 'cloud'},

    // Forgiving side path springy bouncy leaf beside/past Enemy 2 reaching the same smiling cloud!
    // Launches from y=432 with vy=-835 -> apex feet ~201 (+67px above cloud top 268!).
    {
      id: 'l1_leaf_retry',
      x: 2815,
      y: 432,
      w: 138,
      h: 28,
      kind: 'bouncy_leaf',
      bounceVelocity: -835,
      baseGroundY: 475,
    },

    // Rolling meadow terrace after the two smiling clouds
    {id: 'l1_terrace', x: 5480, y: 555, w: 660, h: 75, kind: 'ground'},

    // Two Smiling Clouds rising toward Bonus Star 2
    {id: 'l1_c1', x: 4870, y: 505, w: 220, h: 42, kind: 'cloud'},
    {id: 'l1_c2', x: 5170, y: 390, w: 220, h: 42, kind: 'cloud'},

    // Little Wooden Bridge over the streamlet
    {id: 'l1_bridge', x: 6320, y: 585, w: 520, h: 32, kind: 'bridge'},
  ],
  sketchSigns: [
    // Charming hand-drawn wooden sketchbook sign just before Enemy 2
    {
      id: 'l1_super_bounce_sign',
      x: 2115,
      groundY: 475,
      lines: ['Hold Jump to', 'bounce higher!'],
      tilt: -0.045,
    },
  ],
  goldenPencil: {x: 5460, y: 285}, // Upper cloud alcove past l1_c2!
  stars: [
    // Star 1: Floating above the wide smiling cloud directly over Enemy 2!
    // (Unreachable by normal ground jump from underneath; earned via Super Bounce or bouncy leaf!)
    {id: 0, x: 2520, y: 180},
    // Star 2: Floating above the Two Smiling Clouds!
    {id: 1, x: 5280, y: 285},
    // Star 3: Floating cheerfully above the wooden bridge arch!
    {id: 2, x: 6580, y: 465},
  ],
  enemies: [
    // Spot 1: Starting Flat Meadow (long sightline)
    {
      id: 'l1_noodle',
      kind: 'noodle',
      name: 'Noodle Arm',
      x: 920,
      groundY: 625,
      surfaceY: 625,
      patrolMinX: 520,
      patrolMaxX: 1460,
      sightRange: 720,
      behavior: 'standard',
      wavePauseMultiplier: 1.55,
      speedMultiplier: 0.9,
    },
    // Spot 2: Wide flat showcase stretch beneath the wide smiling cloud!
    {
      id: 'l1_antenna',
      kind: 'antenna',
      name: 'Antenna Hopper',
      x: 2490,
      groundY: 475,
      surfaceY: 475,
      patrolMinX: 2210,
      patrolMaxX: 2770,
      sightRange: 640,
      behavior: 'standard',
      wavePauseMultiplier: 1.25,
      speedMultiplier: 0.98,
    },
    // Spot 3: Meadow clearing past the Shallow Creek
    {
      id: 'l1_flipper',
      kind: 'flipper',
      name: 'Flipper Crab',
      x: 4340,
      groundY: 625,
      surfaceY: 625,
      patrolMinX: 4030,
      patrolMaxX: 4760,
      sightRange: 660,
      behavior: 'standard',
      wavePauseMultiplier: 1.2,
      speedMultiplier: 1.04,
    },
    // Spot 4: Rolling meadow terrace below/after the Two Smiling Clouds
    {
      id: 'l1_ribbon',
      kind: 'ribbon',
      name: 'Ribbon Ghost',
      x: 5830,
      groundY: 555,
      surfaceY: 555,
      patrolMinX: 5530,
      patrolMaxX: 6080,
      sightRange: 640,
      behavior: 'standard',
      wavePauseMultiplier: 1.15,
      speedMultiplier: 1.08,
    },
    // Spot 5: Beyond the Wooden Bridge, finish clearing visible!
    {
      id: 'l1_wig',
      kind: 'wig',
      name: 'Spiky Wig',
      x: 7090,
      groundY: 625,
      surfaceY: 625,
      patrolMinX: 6870,
      patrolMaxX: 7310,
      sightRange: 660,
      behavior: 'standard',
      wavePauseMultiplier: 1.1,
      speedMultiplier: 1.1,
    },
  ],
  backgroundDoodles: [
    {x: 340, y: 390, kind: 'arrow', scale: 0.95},
    {x: 1120, y: 290, kind: 'cloud_tiny', scale: 1.0},
    {x: 1850, y: 250, kind: 'swirl', scale: 0.9},
    {x: 2650, y: 230, kind: 'note', scale: 1.0},
    {x: 3560, y: 310, kind: 'cloud_tiny', scale: 1.1},
    {x: 4250, y: 270, kind: 'spark', scale: 1.0},
    {x: 5050, y: 215, kind: 'note', scale: 0.95},
    {x: 5950, y: 280, kind: 'swirl', scale: 0.9},
    {x: 6580, y: 260, kind: 'arrow', scale: 0.95},
    {x: 7280, y: 320, kind: 'spark', scale: 1.1},
  ],
};

// ============================================================================
// REGULAR LEVEL 2: THE WOBBLY ORCHARD (~6 screen-widths = 7680px)
// Giant apple trees, bouncy leaf -> overhead branch star, hollow stump checkpoint,
// widest tree dual paths (moving smiling cloud vs winding root path), 5 mixed-speed foes!
// ============================================================================
export const REGULAR_LEVEL_2: LevelDef = {
  levelNumber: 3,
  regularIndex: 2,
  mode: 'regular',
  label: 'Level 2',
  subtitle: 'The Wobbly Orchard',
  bgAsset: 'bg_sketchbook',
  worldWidth: 7680,
  spawnX: 140,
  spawnY: 500,
  groundY: 618,
  goalX: 7450,
  goalGroundY: getLevel2HillY(7450),
  isRollingHills: true,
  isSideScroller: true,
  oneAtATime: true,
  dualPathSignX: 4540,
  appleTrees: [
    {x: 420, trunkW: 72, height: 390, canopyRadius: 155, appleCount: 4, seed: 11},
    {x: 1120, trunkW: 80, height: 420, canopyRadius: 170, appleCount: 5, seed: 23},
    {x: 1920, trunkW: 94, height: 470, canopyRadius: 210, appleCount: 6, seed: 37},
    {x: 2740, trunkW: 78, height: 410, canopyRadius: 165, appleCount: 5, seed: 41},
    {x: 3720, trunkW: 86, height: 435, canopyRadius: 185, appleCount: 6, seed: 53},
    {x: 5220, trunkW: 150, height: 540, canopyRadius: 340, appleCount: 10, isWidest: true, seed: 71},
    {x: 6360, trunkW: 82, height: 415, canopyRadius: 175, appleCount: 5, seed: 89},
    {x: 7160, trunkW: 76, height: 395, canopyRadius: 160, appleCount: 4, seed: 97},
  ],
  checkpoints: [
    {id: 'l2_stump_cp', x: 3340, kind: 'hollow_stump', label: 'Stump Checkpoint'},
  ],
  rootArches: [
    {x: 4680, w: 220, h: 118, seed: 1},
    {x: 5000, w: 260, h: 132, seed: 2},
    {x: 5380, w: 240, h: 122, seed: 3},
    {x: 5640, w: 195, h: 105, seed: 4},
  ],
  platforms: [
    // Overhead branch above the bouncy-leaf tree (Star 1 sits right on top!)
    {
      id: 'l2_branch_1',
      x: 1710,
      y: 350,
      w: 360,
      h: 28,
      kind: 'branch',
    },
    // Bouncy leaf right nearby on safe flat ground -> launches cleanly onto branch!
    {
      id: 'l2_leaf_1',
      x: 1510,
      y: 575,
      w: 138,
      h: 28,
      kind: 'bouncy_leaf',
      bounceVelocity: -920,
    },

    // Widest Tree — Upper Route:
    // Entry smiling cloud -> Left Branch -> Moving Smiling Cloud -> Right Branch
    {id: 'l2_up_entry', x: 4520, y: 490, w: 190, h: 40, kind: 'cloud'},
    {id: 'l2_up_left_br', x: 4740, y: 375, w: 220, h: 28, kind: 'branch'},
    {
      id: 'l2_moving_cloud',
      x: 5040,
      y: 355,
      w: 210,
      h: 42,
      kind: 'cloud',
      moveMinX: 4990,
      moveMaxX: 5360,
      moveSpeed: 92,
    },
    {id: 'l2_up_right_br', x: 5580, y: 380, w: 230, h: 28, kind: 'branch'},

    // Orchard finish approach cloud holding Bonus Star 3
    {id: 'l2_end_cloud', x: 6680, y: 465, w: 205, h: 42, kind: 'cloud'},
  ],
  goldenPencil: {x: 5735, y: 295}, // Far upper right treehouse canopy branch (l2_up_right_br)!
  stars: [
    // Star 1: Visibly resting on high overhead tree branch above the bouncy leaf!
    {id: 0, x: 1905, y: 295},
    // Star 2: High above the widest tree's moving smiling cloud (upper route)!
    {id: 1, x: 5270, y: 255},
    // Star 3: Floating above the smiling cloud approaching the orchard finish!
    {id: 2, x: 6782, y: 360},
  ],
  enemies: [
    // Spot 1: Opening orchard lane (slow wave-and-run)
    {
      id: 'l2_noodle',
      kind: 'noodle',
      name: 'Noodle Arm',
      x: 960,
      groundY: getLevel2HillY(960),
      patrolMinX: 520,
      patrolMaxX: 1380,
      sightRange: 720,
      behavior: 'slow',
      wavePauseMultiplier: 1.45,
      speedMultiplier: 0.86,
    },
    // Spot 2: Beyond the bouncy-leaf tree (quick forward-leaning wave-and-run!)
    {
      id: 'l2_antenna',
      kind: 'antenna',
      name: 'Antenna Hopper',
      x: 2520,
      groundY: getLevel2HillY(2520),
      patrolMinX: 2150,
      patrolMaxX: 2960,
      sightRange: 680,
      behavior: 'quick',
      wavePauseMultiplier: 0.92,
      speedMultiplier: 1.48,
    },
    // Spot 3: Mid-orchard hill past the hollow stump checkpoint (slow)
    {
      id: 'l2_flipper',
      kind: 'flipper',
      name: 'Flipper Crab',
      x: 4050,
      groundY: getLevel2HillY(4050),
      patrolMinX: 3620,
      patrolMaxX: 4440,
      sightRange: 680,
      behavior: 'slow',
      wavePauseMultiplier: 1.35,
      speedMultiplier: 0.9,
    },
    // Spot 4: After the rejoined dual-path tree (quick)
    {
      id: 'l2_ribbon',
      kind: 'ribbon',
      name: 'Ribbon Ghost',
      x: 6180,
      groundY: getLevel2HillY(6180),
      patrolMinX: 5860,
      patrolMaxX: 6560,
      sightRange: 680,
      behavior: 'quick',
      wavePauseMultiplier: 0.88,
      speedMultiplier: 1.54,
    },
    // Spot 5: Approaching orchard finish clearing (quick)
    {
      id: 'l2_wig',
      kind: 'wig',
      name: 'Spiky Wig',
      x: 7090,
      groundY: getLevel2HillY(7090),
      patrolMinX: 6780,
      patrolMaxX: 7330,
      sightRange: 680,
      behavior: 'quick',
      wavePauseMultiplier: 0.85,
      speedMultiplier: 1.56,
    },
  ],
  backgroundDoodles: [
    {x: 340, y: 260, kind: 'swirl', scale: 0.9},
    {x: 1380, y: 215, kind: 'cloud_tiny', scale: 1.0},
    {x: 2240, y: 230, kind: 'note', scale: 1.0},
    {x: 3180, y: 250, kind: 'spark', scale: 1.0},
    {x: 4380, y: 245, kind: 'arrow', scale: 0.95},
    {x: 5220, y: 175, kind: 'cloud_tiny', scale: 1.1},
    {x: 6040, y: 260, kind: 'note', scale: 0.95},
    {x: 6840, y: 235, kind: 'spark', scale: 1.05},
  ],
};

// ============================================================================
// REGULAR LEVEL 3: CRUMB TRAIL BAKERY (~6 screen-widths = 7680px)
// Cake crumb trail -> Solo Flour Sacks -> Solo Bread Conveyor -> Solo Rising Dough
// -> Giant Flour Mill Checkpoint (bakery door visible ahead!) -> Combined A (Sack+Conveyor)
// -> Combined B (Conveyor+Rising Dough) -> 5th Enemy on Doorstep -> Wiggle Door + Captain Cake Arms!
// ============================================================================
export const REGULAR_LEVEL_3: LevelDef = {
  levelNumber: 4,
  regularIndex: 3,
  mode: 'regular',
  label: 'Level 3',
  subtitle: 'Crumb Trail Bakery',
  bgAsset: 'bg_sketchbook',
  worldWidth: 7680,
  spawnX: 140,
  spawnY: 530,
  groundY: 625,
  goalX: 7375,
  goalGroundY: 625,
  hasBakeryDoor: true,
  bakeryDoorX: 7540,
  showMillBakerySightline: true,
  millX: 4360,
  isSideScroller: true,
  oneAtATime: true,
  checkpoints: [
    {id: 'l3_mill_cp', x: 4280, kind: 'flour_mill', label: 'Flour Mill Checkpoint'},
  ],
  waterZones: [
    // Safe shallow flour-dusted dips under solo Rising Dough & Combined B (walk/jump right out!)
    {id: 'l3_dough_pit', x: 2990, w: 380, surfaceY: 678, bedY: 678},
    {id: 'l3_combo_pit', x: 6160, w: 630, surfaceY: 680, bedY: 680},
  ],
  platforms: [
    // Base floor outside shallow safe dips
    {id: 'l3_floor_a', x: 0, y: 625, w: 2990, h: 190, kind: 'ground', isCheckpoint: true},
    {id: 'l3_floor_b', x: 3370, y: 625, w: 2790, h: 190, kind: 'ground'},
    {id: 'l3_floor_c', x: 6790, y: 625, w: 890, h: 190, kind: 'ground'},

    // 1. SOLO INTRO: Flour Sacks on safe flat ground
    {id: 'l3_sack_solo_1', x: 410, y: 555, w: 128, h: 70, kind: 'flour_sack'},
    {id: 'l3_sack_solo_2', x: 585, y: 495, w: 140, h: 130, kind: 'flour_sack'},

    // 2. SOLO INTRO: Slow Bread Conveyor on safe flat ground
    {
      id: 'l3_conv_solo',
      x: 1680,
      y: 552,
      w: 470,
      h: 46,
      kind: 'conveyor',
      conveyorSpeed: 96,
    },

    // 3. SOLO INTRO: Rising Dough Platform crossing shallow safe dip
    {
      id: 'l3_dough_solo',
      x: 3080,
      y: 525,
      w: 205,
      h: 42,
      kind: 'rising_dough',
      moveMinY: 430,
      moveMaxY: 600,
      moveSpeed: 74,
    },

    // 5. COMBINED A: Flour Sack stepping directly onto a Slow Bread Conveyor
    {id: 'l3_sack_combo_a', x: 4820, y: 550, w: 136, h: 75, kind: 'flour_sack'},
    {
      id: 'l3_conv_combo_a',
      x: 4990,
      y: 495,
      w: 420,
      h: 46,
      kind: 'conveyor',
      conveyorSpeed: 108,
    },

    // 6. COMBINED B: Slow Bread Conveyor leading to a Rising Dough Platform
    {
      id: 'l3_conv_combo_b',
      x: 6160,
      y: 555,
      w: 295,
      h: 46,
      kind: 'conveyor',
      conveyorSpeed: 98,
    },
    {
      id: 'l3_dough_combo_b',
      x: 6535,
      y: 510,
      w: 205,
      h: 42,
      kind: 'rising_dough',
      moveMinY: 395,
      moveMaxY: 580,
      moveSpeed: 78,
    },
  ],
  goldenPencil: {x: 3182, y: 315}, // High alcove above the solo rising dough platform peak!
  stars: [
    // Star 1: Floating above the solo flour sacks!
    {id: 0, x: 655, y: 400},
    // Star 2: Floating above Combined A (flour sack -> conveyor)!
    {id: 1, x: 5200, y: 395},
    // Star 3: Floating above Combined B's rising dough peak!
    {id: 2, x: 6637, y: 300},
  ],
  enemies: [
    // Spot 1: Start-and-stop runner introduced on flat open ground with plenty of space!
    {
      id: 'l3_noodle',
      kind: 'noodle',
      name: 'Noodle Arm',
      x: 1160,
      groundY: 625,
      surfaceY: 625,
      patrolMinX: 820,
      patrolMaxX: 1580,
      sightRange: 720,
      behavior: 'start_stop',
      wavePauseMultiplier: 1.4,
      speedMultiplier: 0.96,
    },
    // Spot 2: Past the solo Slow Bread Conveyor on a clear landing pad
    {
      id: 'l3_antenna',
      kind: 'antenna',
      name: 'Antenna Hopper',
      x: 2530,
      groundY: 625,
      surfaceY: 625,
      patrolMinX: 2210,
      patrolMaxX: 2900,
      sightRange: 660,
      behavior: 'slow',
      wavePauseMultiplier: 1.25,
      speedMultiplier: 0.92,
    },
    // Spot 3: Dough yard clearing after solo Rising Dough
    {
      id: 'l3_flipper',
      kind: 'flipper',
      name: 'Flipper Crab',
      x: 3740,
      groundY: 625,
      surfaceY: 625,
      patrolMinX: 3440,
      patrolMaxX: 4080,
      sightRange: 660,
      behavior: 'start_stop',
      wavePauseMultiplier: 1.15,
      speedMultiplier: 1.06,
    },
    // Spot 4: Yard terrace past Combined A
    {
      id: 'l3_ribbon',
      kind: 'ribbon',
      name: 'Ribbon Ghost',
      x: 5760,
      groundY: 625,
      surfaceY: 625,
      patrolMinX: 5460,
      patrolMaxX: 6090,
      sightRange: 660,
      behavior: 'start_stop',
      wavePauseMultiplier: 1.05,
      speedMultiplier: 1.1,
    },
    // Spot 5: Right on the doorstep in front of the giant bakery door!
    {
      id: 'l3_wig',
      kind: 'wig',
      name: 'Spiky Wig',
      x: 7165,
      groundY: 625,
      surfaceY: 625,
      patrolMinX: 6850,
      patrolMaxX: 7370,
      sightRange: 680,
      behavior: 'start_stop',
      wavePauseMultiplier: 1.0,
      speedMultiplier: 1.14,
    },
  ],
  backgroundDoodles: [
    {x: 310, y: 340, kind: 'arrow', scale: 0.95},
    {x: 1380, y: 290, kind: 'note', scale: 1.0},
    {x: 2380, y: 265, kind: 'cloud_tiny', scale: 1.05},
    {x: 3580, y: 290, kind: 'swirl', scale: 0.95},
    {x: 4680, y: 260, kind: 'spark', scale: 1.0},
    {x: 5580, y: 280, kind: 'note', scale: 0.95},
    {x: 6440, y: 240, kind: 'cloud_tiny', scale: 1.0},
    {x: 7240, y: 265, kind: 'spark', scale: 1.15},
  ],
};

// ============================================================================
// REGULAR LEVEL 4: CAPTAIN CAKE (levelNumber: 5, regularIndex: 4 — BOSS!) — PRESERVED
// Walled bakery interior using bg_bakery, flat floor, bakery_plate, Captain Cake
// ============================================================================
export const REGULAR_LEVEL_4: LevelDef = {
  levelNumber: 5,
  regularIndex: 4,
  mode: 'regular',
  label: 'Level 4',
  subtitle: 'Captain Cake',
  bgAsset: 'bg_bakery',
  worldWidth: 1376,
  spawnX: 220,
  spawnY: 540,
  groundY: 645,
  goalX: 880,
  goalGroundY: 645,
  isBossLevel: true,
  plateX: 1055,
  arenaLeftX: 96,
  arenaRightX: 1280,
  platforms: [
    {id: 'l4_floor', x: 0, y: 645, w: 1376, h: 140, kind: 'ground', isCheckpoint: true},
  ],
  goldenPencil: {x: 1210, y: 488}, // Far-right bakery corner jump above the serving plate edge!
  stars: [],
  enemies: [],
  backgroundDoodles: [],
};

export const REGULAR_LEVELS_LIST: LevelDef[] = [
  REGULAR_LEVEL_1,
  REGULAR_LEVEL_2,
  REGULAR_LEVEL_3,
  REGULAR_LEVEL_4,
];

export const LEVELS: Record<number, LevelDef> = {
  1: PRACTICE_LEVEL,
  2: REGULAR_LEVEL_1,
  3: REGULAR_LEVEL_2,
  4: REGULAR_LEVEL_3,
  5: REGULAR_LEVEL_4,
};

export function getLevelDef(level: number): LevelDef {
  return LEVELS[level] ?? REGULAR_LEVEL_1;
}
