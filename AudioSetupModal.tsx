// tslint:disable
/* eslint-disable */
import {
  Music,
  Package,
  Play,
  Square,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {THEME} from './constants';
import {
  BUILT_IN_TRACK_INFO,
  BuiltInTrackId,
  customAudioManager,
  CustomAudioSnapshot,
  MusicMode,
  PreparedAudioPack,
} from './customAudioManager';
import {
  AUDIO_PACK_FILENAME,
  CUSTOM_AUDIO_SLOTS,
  CustomAudioSlot,
  formatFileSize,
  SLOT_DISPLAY_NAMES,
} from './customAudioStore';
import {gameAudio, MenuOverlay} from './utils/helper';

function SketchShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
      <path
        d="M10 12V3m0 0L6.5 6.5M10 3l3.5 3.5M4.5 9.5v6a1.5 1.5 0 001.5 1.5h8a1.5 1.5 0 001.5-1.5v-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function buildSlotsFingerprint(snapshot: CustomAudioSnapshot): string {
  return CUSTOM_AUDIO_SLOTS.map((slot) => {
    const meta = snapshot.slots[slot];
    if (!meta) return `${slot}:-`;
    return `${slot}:${meta.fileName}:${meta.size}:${meta.updatedAt}`;
  }).join('|');
}

function safeRevokeObjectUrl(url: string | null | undefined) {
  if (!url) return;
  try {
    URL.revokeObjectURL(url);
  } catch {
    // Ignore revoke errors
  }
}

function formatShareError(err: unknown): string {
  if (!err) return 'Share failed: Unknown error';
  if (typeof err === 'object') {
    const e = err as {name?: unknown; message?: unknown};
    const name = typeof e.name === 'string' && e.name.trim() ? e.name.trim() : 'Error';
    const msg = typeof e.message === 'string' && e.message.trim() ? e.message.trim() : '';
    return msg ? `Share failed: ${name} — ${msg}` : `Share failed: ${name}`;
  }
  return `Share failed: ${String(err)}`;
}

function SketchExportIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
      <path
        d="M10 3v9m0 0l-3.5-3.5M10 12l3.5-3.5M3.5 14v2a1.5 1.5 0 001.5 1.5h10a1.5 1.5 0 001.5-1.5v-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SketchImportIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
      <path
        d="M10 13V4m0 0L6.5 7.5M10 4l3.5 3.5M3.5 14v2a1.5 1.5 0 001.5 1.5h10a1.5 1.5 0 001.5-1.5v-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type RowIconKind =
  | 'music'
  | 'meadow'
  | 'orchard'
  | 'bakery'
  | 'bossBattle'
  | 'world2Level1'
  | 'world2Level2'
  | 'world2Level3'
  | 'world2Level4'
  | 'starTown'
  | 'potato'
  | 'carrot'
  | 'potatoStomp'
  | 'carrotStomp'
  | 'cakeIntro'
  | 'cakeCharge'
  | 'cakeDizzy'
  | 'cakeDefeated'
  | 'flourPuff';

interface AudioSetupRowDef {
  slot: CustomAudioSlot;
  label: string;
  hint: string;
  badgeBg: string;
  icon: RowIconKind;
  backupTrack?: BuiltInTrackId;
}

const MUSIC_MODE_OPTIONS: readonly {
  mode: MusicMode;
  label: string;
  desc: string;
}[] = [
  {
    mode: 'automatic',
    label: 'Automatic',
    desc: 'Uses your custom MP3 whenever saved; seamlessly plays the built-in backup if empty or unreadable.',
  },
  {
    mode: 'custom',
    label: 'Custom',
    desc: 'Uses your custom MP3s strictly (empty slots fall back to bundled tracks without changing saved slots).',
  },
  {
    mode: 'builtin',
    label: 'Built-In',
    desc: 'Plays the hand-crafted Web Audio backup soundtrack across Title, Practice, and Levels 1–4.',
  },
] as const;

interface AudioSetupGroupDef {
  id: 'music' | 'heroes' | 'potatoStomps' | 'carrotStomps' | 'boss' | 'sfx';
  title: string;
  rows: readonly AudioSetupRowDef[];
}

const AUDIO_GROUPS: readonly AudioSetupGroupDef[] = [
  {
    id: 'music',
    title: 'Music',
    rows: [
      {
        slot: 'titleSong',
        label: 'Title song',
        hint: 'Loops gently on the title screen',
        badgeBg: '#dcebf2',
        icon: 'music',
        backupTrack: 'title',
      },
      {
        slot: 'level1Music',
        label: 'Level 1 music',
        hint: 'Loops during Waving Meadow',
        badgeBg: '#e4f0d8',
        icon: 'meadow',
        backupTrack: 'level1',
      },
      {
        slot: 'level2Music',
        label: 'Level 2 music',
        hint: 'Loops during The Wobbly Orchard',
        badgeBg: '#f9e1d8',
        icon: 'orchard',
        backupTrack: 'level2',
      },
      {
        slot: 'level3Music',
        label: 'Level 3 — Crumb Trail Bakery',
        hint: 'Loops through the bakery yard',
        badgeBg: '#fae7d0',
        icon: 'bakery',
        backupTrack: 'level3',
      },
      {
        slot: 'level4Music',
        label: 'Level 4 — Captain Cake Battle',
        hint: 'Starts when Captain Cake first raises his arms',
        badgeBg: '#ffdbe8',
        icon: 'bossBattle',
        backupTrack: 'level4',
      },
      {
        slot: 'world2Level1Music',
        label: 'World 2, Level 1',
        hint: 'Loops during World 2, Level 1 (City Rooftops)',
        badgeBg: '#dce6f2',
        icon: 'world2Level1',
        backupTrack: 'level1',
      },
      {
        slot: 'world2Level2Music',
        label: 'World 2, Level 2',
        hint: 'Loops during World 2, Level 2 (ready for upcoming stage)',
        badgeBg: '#d8e3f0',
        icon: 'world2Level2',
        backupTrack: 'level2',
      },
      {
        slot: 'bgm_world2_level3',
        label: 'World 2 - Level 3 Music (Construction Climb)',
        hint: 'Loops during World 2, Level 3 (Construction Site Climb)',
        badgeBg: '#f7e1a0',
        icon: 'world2Level3',
        backupTrack: 'level3',
      },
      {
        slot: 'bgm_world2_level4',
        label: 'World 2 - Level 4 Music (Building Boss)',
        hint: 'Loops across both phases of World 2, Level 4 (Building Boss)',
        badgeBg: '#d8e0e6',
        icon: 'world2Level4',
        backupTrack: 'level4',
      },
      {
        slot: 'starTownMusic',
        label: 'Star Town Music',
        hint: "Loops continuously across Star Town & Spud's Style Shop",
        badgeBg: '#e2f4df',
        icon: 'starTown',
        backupTrack: 'starTown',
      },
    ],
  },
  {
    id: 'heroes',
    title: 'Hero Voices',
    rows: [
      {
        slot: 'potatoVoice',
        label: 'Potato voice',
        hint: 'Plays when picking Potato',
        badgeBg: '#ffe899',
        icon: 'potato',
      },
      {
        slot: 'carrotVoice',
        label: 'Carrot voice',
        hint: 'Plays when picking Carrot',
        badgeBg: '#ffdcc4',
        icon: 'carrot',
      },
    ],
  },
  {
    id: 'potatoStomps',
    title: 'Potato Stomp Clips',
    rows: [
      {
        slot: 'potatoStomp1',
        label: 'Potato stomp 1',
        hint: 'Optional line after bop! on regular enemies',
        badgeBg: '#fff0b3',
        icon: 'potatoStomp',
      },
      {
        slot: 'potatoStomp2',
        label: 'Potato stomp 2',
        hint: 'Optional line after bop! on regular enemies',
        badgeBg: '#fff0b3',
        icon: 'potatoStomp',
      },
      {
        slot: 'potatoStomp3',
        label: 'Potato stomp 3',
        hint: 'Optional line after bop! on regular enemies',
        badgeBg: '#fff0b3',
        icon: 'potatoStomp',
      },
    ],
  },
  {
    id: 'carrotStomps',
    title: 'Carrot Stomp Clips',
    rows: [
      {
        slot: 'carrotStomp1',
        label: 'Carrot stomp 1',
        hint: 'Optional line after bop! on regular enemies',
        badgeBg: '#ffe5d1',
        icon: 'carrotStomp',
      },
      {
        slot: 'carrotStomp2',
        label: 'Carrot stomp 2',
        hint: 'Optional line after bop! on regular enemies',
        badgeBg: '#ffe5d1',
        icon: 'carrotStomp',
      },
      {
        slot: 'carrotStomp3',
        label: 'Carrot stomp 3',
        hint: 'Optional line after bop! on regular enemies',
        badgeBg: '#ffe5d1',
        icon: 'carrotStomp',
      },
    ],
  },
  {
    id: 'boss',
    title: 'Captain Cake Voices',
    rows: [
      {
        slot: 'captainCakeIntro',
        label: 'Captain Cake Intro',
        hint: 'Plays before his first wind-up in Level 4',
        badgeBg: '#ffe3ee',
        icon: 'cakeIntro',
      },
      {
        slot: 'captainCakeChargeWarning',
        label: 'Charge Warning',
        hint: 'Plays once each time his arms rise to charge',
        badgeBg: '#fde0d4',
        icon: 'cakeCharge',
      },
      {
        slot: 'captainCakeDizzyVoice',
        label: 'Dizzy Voice',
        hint: 'Plays 0.25s after he bonks the wall dizzy',
        badgeBg: '#efe4fa',
        icon: 'cakeDizzy',
      },
      {
        slot: 'captainCakeDefeated',
        label: 'Captain Cake Defeated',
        hint: 'Plays once the instant the victory flag is planted',
        badgeBg: '#e2f4df',
        icon: 'cakeDefeated',
      },
    ],
  },
  {
    id: 'sfx',
    title: 'Sound Effects',
    rows: [
      {
        slot: 'flourBagPuff',
        label: 'Flour bag puff',
        hint: 'Soft optional puff when bouncing on Level 3 flour bags',
        badgeBg: '#f6efe4',
        icon: 'flourPuff',
      },
    ],
  },
] as const;

function RowSketchIcon({kind}: {kind: RowIconKind}) {
  if (kind === 'music') {
    return <Music size={18} strokeWidth={2.5} className="text-[#3b6d8c]" />;
  }
  if (kind === 'meadow') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M3 18 Q8 13 12 16 Q17 12 21 18 L21 20 L3 20 Z"
          fill="#88b86d"
          stroke={THEME.ink}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="9.5" cy="11.5" r="2.1" fill="#3f7539" stroke={THEME.ink} strokeWidth="1.3" />
        <path
          d="M11.6 11.5 L11.6 5.2 L16.5 4 L16.5 10.2"
          fill="none"
          stroke={THEME.ink}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="14.5" cy="10.2" r="2" fill="#3f7539" stroke={THEME.ink} strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === 'orchard') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 6.8 C12 4.6 13.4 3.4 15.2 3.2"
          fill="none"
          stroke="#6b4a2c"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M11.8 6.4 Q9.4 3.5 6.8 4.8 Q8.2 7.6 11.8 6.4 Z"
          fill="#78a85b"
          stroke={THEME.ink}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M12 7.6 C8.4 6.2 4.8 9.2 5.2 13.4 C5.6 17.8 8.8 20.6 11.2 20.2 C11.7 20.1 12.3 20.1 12.8 20.2 C15.2 20.6 18.4 17.8 18.8 13.4 C19.2 9.2 15.6 6.2 12 7.6 Z"
          fill="#e0654e"
          stroke={THEME.ink}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M8.6 11.2 Q9.2 9.6 10.6 9.4"
          fill="none"
          stroke="#ffe5dc"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'bakery') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4.5 14.2 Q4.5 8.5 12 8.5 Q19.5 8.5 19.5 14.2 L18.5 18.2 Q12 19.2 5.5 18.2 Z"
          fill="#e4a967"
          stroke={THEME.ink}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 10.2 L10 13.2 M12.2 9.8 L13.4 13 M15.6 10.6 L16.2 13.1"
          stroke="#fff3d6"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="7.2" cy="20.4" r="1.1" fill="#d88f54" stroke={THEME.ink} strokeWidth="0.9" />
        <circle cx="11.6" cy="21" r="0.9" fill="#f7b6c8" stroke={THEME.ink} strokeWidth="0.8" />
        <circle cx="16.5" cy="20.4" r="1.1" fill="#e4a967" stroke={THEME.ink} strokeWidth="0.9" />
      </svg>
    );
  }
  if (kind === 'world2Level1') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <rect
          x="3"
          y="9"
          width="6"
          height="12"
          fill="#c7d6e6"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <rect
          x="9"
          y="5"
          width="7"
          height="16"
          fill="#a9bfd6"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <rect
          x="16"
          y="11"
          width="5"
          height="10"
          fill="#dce6f2"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M11 8.5h1m2 0h1M11 12h1m2 0h1M5 12.5h1m0 3h-1"
          stroke="#fffaf0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'world2Level2') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <rect
          x="2.5"
          y="11"
          width="7.5"
          height="10"
          fill="#b8cbe0"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <rect
          x="10"
          y="4"
          width="11.5"
          height="17"
          fill="#9ab4d1"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M14 4 L15.75 1.8 L17.5 4"
          fill="none"
          stroke={THEME.ink}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="6.2" cy="7.5" r="2.2" fill="#f7c948" stroke={THEME.ink} strokeWidth="1.3" />
        <path
          d="M13 8h1.5m2.5 0h1.5M13 12h1.5m2.5 0h1.5M13 16h1.5m2.5 0h1.5"
          stroke="#fffaf0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'world2Level3') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 21V5h12v2.5M6 11h6m-6 5h6M6 5l4 6M6 11l4 5"
          fill="none"
          stroke="#d99b18"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 7.5v6.5"
          stroke={THEME.ink}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect
          x="14.5"
          y="14"
          width="7"
          height="4"
          rx="0.9"
          fill="#e89a4d"
          stroke={THEME.ink}
          strokeWidth="1.5"
        />
        <path
          d="M3.5 21h17"
          stroke={THEME.ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'world2Level4') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <rect
          x="5"
          y="3.5"
          width="14"
          height="16"
          rx="1.5"
          fill="#b8c4cf"
          stroke={THEME.ink}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M5 11.5L2.5 14M19 11.5L21.5 14M9 19.5v2M15 19.5v2"
          stroke={THEME.ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M7.8 8.2L10.4 9.6M16.2 8.2L13.6 9.6"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="9.2" cy="10.4" r="1" fill="#c94139" />
        <circle cx="14.8" cy="10.4" r="1" fill="#c94139" />
        <path
          d="M8.4 15.2l1.8-1.4 1.8 1.4 1.8-1.4 1.8 1.4"
          fill="none"
          stroke={THEME.ink}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'starTown') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M3.5 11.5 L12 4.5 L20.5 11.5 Z"
          fill="#e7a592"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <rect
          x="5.5"
          y="11.5"
          width="13"
          height="9"
          rx="1"
          fill="#fff5dc"
          stroke={THEME.ink}
          strokeWidth="1.7"
        />
        <rect
          x="7.8"
          y="14"
          width="4.2"
          height="6.5"
          rx="0.8"
          fill="#a9dec2"
          stroke={THEME.ink}
          strokeWidth="1.4"
        />
        <polygon
          points="15.8,12.8 16.5,14.3 18.1,14.5 16.9,15.6 17.2,17.2 15.8,16.4 14.4,17.2 14.7,15.6 13.5,14.5 15.1,14.3"
          fill="#f7c948"
          stroke={THEME.ink}
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'bossBattle') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <rect
          x="10.8"
          y="4.2"
          width="2.4"
          height="3.8"
          rx="0.9"
          fill="#fff6dc"
          stroke={THEME.ink}
          strokeWidth="1.3"
        />
        <path
          d="M12 1.8 Q13.4 3 12 4.2 Q10.6 3 12 1.8 Z"
          fill="#f7c948"
          stroke={THEME.ink}
          strokeWidth="1.1"
        />
        <rect
          x="6.5"
          y="8"
          width="11"
          height="4.4"
          rx="1.8"
          fill="#f7a9c4"
          stroke={THEME.ink}
          strokeWidth="1.5"
        />
        <rect
          x="4.5"
          y="12.4"
          width="15"
          height="6.2"
          rx="2.1"
          fill="#ffe6ef"
          stroke={THEME.ink}
          strokeWidth="1.7"
        />
        <path
          d="M8.5 14.8 L10.7 15.8 M15.5 14.8 L13.3 15.8"
          stroke={THEME.ink}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M18.6 6.2 L20.4 4.4 M19.2 8.2 L21.4 7.8 M5.4 6.2 L3.6 4.4"
          stroke="#c94139"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'potato') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <ellipse
          cx="12"
          cy="12.5"
          rx="7.5"
          ry="8.5"
          fill="#e6b86a"
          stroke={THEME.ink}
          strokeWidth="2.1"
        />
        <circle cx="9.5" cy="11" r="1.2" fill={THEME.ink} />
        <circle cx="14.5" cy="11" r="1.2" fill={THEME.ink} />
        <path
          d="M9.6 15 Q12 17 14.4 15"
          fill="none"
          stroke={THEME.ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'carrot') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 6 C11 3.5 9.2 3 8.5 3.8 M12 6 C13 3.2 14.8 2.8 15.5 3.8 M12 6 L12 2.5"
          fill="none"
          stroke="#4f8b45"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M8.2 7.5 Q12 6.2 15.8 7.5 L12.4 20.8 Q12 21.6 11.6 20.8 Z"
          fill="#ef8c46"
          stroke={THEME.ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="10.7" cy="11.2" r="1.0" fill={THEME.ink} />
        <circle cx="13.3" cy="11.2" r="1.0" fill={THEME.ink} />
      </svg>
    );
  }
  if (kind === 'potatoStomp') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <ellipse
          cx="12"
          cy="10"
          rx="6.2"
          ry="6.6"
          fill="#e6b86a"
          stroke={THEME.ink}
          strokeWidth="1.9"
        />
        <circle cx="10" cy="9" r="1.0" fill={THEME.ink} />
        <circle cx="14" cy="9" r="1.0" fill={THEME.ink} />
        <path
          d="M9.8 12.2 Q12 13.8 14.2 12.2"
          fill="none"
          stroke={THEME.ink}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M6.5 19.5 Q12 16 17.5 19.5"
          fill="none"
          stroke="#c98e3e"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M4.5 17.5 L6.5 19.5 M19.5 17.5 L17.5 19.5"
          stroke={THEME.ink}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'carrotStomp') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 4.8 C11 2.8 9.6 2.5 9 3.2 M12 4.8 C13 2.8 14.4 2.5 15 3.2"
          fill="none"
          stroke="#4f8b45"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M8.8 6 Q12 4.9 15.2 6 L12.3 16.5 Q12 17.2 11.7 16.5 Z"
          fill="#ef8c46"
          stroke={THEME.ink}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="10.8" cy="9.4" r="0.9" fill={THEME.ink} />
        <circle cx="13.2" cy="9.4" r="0.9" fill={THEME.ink} />
        <path
          d="M6.5 19.5 Q12 16.2 17.5 19.5"
          fill="none"
          stroke="#d96b27"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M4.5 17.5 L6.5 19.5 M19.5 17.5 L17.5 19.5"
          stroke={THEME.ink}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'cakeIntro') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <rect
          x="10.8"
          y="4.5"
          width="2.4"
          height="4.2"
          rx="1"
          fill="#fff6dc"
          stroke={THEME.ink}
          strokeWidth="1.4"
        />
        <path
          d="M12 2.2 Q13.4 3.4 12 4.6 Q10.6 3.4 12 2.2 Z"
          fill="#f7c948"
          stroke={THEME.ink}
          strokeWidth="1.1"
        />
        <rect
          x="6.5"
          y="8.7"
          width="11"
          height="4.6"
          rx="2"
          fill="#f7a9c4"
          stroke={THEME.ink}
          strokeWidth="1.6"
        />
        <rect
          x="4.5"
          y="13.3"
          width="15"
          height="6.2"
          rx="2.2"
          fill="#ffe6ef"
          stroke={THEME.ink}
          strokeWidth="1.7"
        />
        <circle cx="9.6" cy="16.4" r="1.0" fill={THEME.ink} />
        <circle cx="14.4" cy="16.4" r="1.0" fill={THEME.ink} />
      </svg>
    );
  }
  if (kind === 'cakeCharge') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 9.5 L3 5 M19 9.5 L21 5"
          stroke={THEME.ink}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <rect
          x="5.5"
          y="9.2"
          width="13"
          height="10.5"
          rx="2.6"
          fill="#f7b29c"
          stroke={THEME.ink}
          strokeWidth="1.8"
        />
        <path
          d="M8.5 13 L11 14.3 M15.5 13 L13 14.3"
          stroke={THEME.ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M9.6 17 Q12 15.6 14.4 17"
          fill="none"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M12 2.5 L12 6.2"
          stroke="#c94139"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="7.6" r="0.9" fill="#c94139" />
      </svg>
    );
  }
  if (kind === 'flourPuff') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6.5 16.5 C4.2 16.5 3.4 13.5 5.6 12.2 C5.2 9.4 8.2 7.5 10.6 9 C11.8 6.8 15.6 7 16.4 9.6 C19 9.2 21 11.4 20.1 13.7 C21.2 15.4 19.6 17.2 17.5 16.9 L6.5 16.9 Z"
          fill="#fffdf7"
          stroke={THEME.ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="8" cy="5.5" r="1.1" fill="#d9cebe" />
        <circle cx="16.8" cy="5.2" r="0.9" fill="#d9cebe" />
        <circle cx="12.6" cy="4.2" r="1.0" fill="#e6dccb" />
        <path
          d="M7.5 19.6 H16.5"
          stroke="#d17865"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'cakeDefeated') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <ellipse
          cx="12"
          cy="19"
          rx="9.5"
          ry="2.4"
          fill="#e8eff4"
          stroke={THEME.ink}
          strokeWidth="1.6"
        />
        <rect
          x="5.5"
          y="10.6"
          width="13"
          height="7.6"
          rx="2.3"
          fill="#ffe6ef"
          stroke={THEME.ink}
          strokeWidth="1.8"
        />
        <path
          d="M12.5 10.6 L15.5 6.8"
          stroke={THEME.ink}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="16.4" cy="5.7" r="1.4" fill={THEME.starGold} stroke={THEME.ink} strokeWidth="1" />
        <path
          d="M18.6 13.6 L21.2 11.2"
          stroke={THEME.ink}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="9.5" cy="13.8" r="1.0" fill={THEME.ink} />
        <circle cx="14.5" cy="13.8" r="1.0" fill={THEME.ink} />
        <path
          d="M9.5 16.1 Q12 17.6 14.5 16.1"
          fill="none"
          stroke={THEME.ink}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <ellipse
        cx="12"
        cy="6.2"
        rx="7.5"
        ry="2.6"
        fill="none"
        stroke="#7c5aa8"
        strokeWidth="1.5"
        strokeDasharray="2.6 2"
      />
      <circle cx="6.2" cy="5.8" r="1.5" fill={THEME.starGold} stroke={THEME.ink} strokeWidth="1.1" />
      <circle cx="18" cy="6.6" r="1.5" fill={THEME.starGold} stroke={THEME.ink} strokeWidth="1.1" />
      <rect
        x="5.5"
        y="10.2"
        width="13"
        height="9.4"
        rx="2.6"
        fill="#f0dcf7"
        stroke={THEME.ink}
        strokeWidth="1.8"
      />
      <circle cx="9.5" cy="14.2" r="1.6" fill="none" stroke={THEME.ink} strokeWidth="1.4" />
      <circle cx="14.5" cy="14.2" r="1.6" fill="none" stroke={THEME.ink} strokeWidth="1.4" />
      <path
        d="M9.8 17.5 Q12 16.4 14.2 17.5"
        fill="none"
        stroke={THEME.ink}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface AudioSetupModalProps {
  snapshot: CustomAudioSnapshot;
  isMuted: boolean;
  musicMuted?: boolean;
  sfxMuted?: boolean;
  onUnmuteAll: () => void;
  onClose: () => void;
}

export function AudioSetupModal({
  snapshot,
  isMuted,
  musicMuted,
  sfxMuted,
  onUnmuteAll,
  onClose,
}: AudioSetupModalProps) {
  const effectiveMusicMuted = musicMuted ?? isMuted;
  const effectiveSfxMuted = sfxMuted ?? isMuted;
  const anyMuted = isMuted || effectiveMusicMuted || effectiveSfxMuted;
  const inputRefs = useRef<Partial<Record<CustomAudioSlot, HTMLInputElement | null>>>({});
  const packImportRef = useRef<HTMLInputElement | null>(null);
  const [statusMessages, setStatusMessages] = useState<
    Partial<Record<CustomAudioSlot, {text: string; tone: 'ok' | 'warn' | 'error'}>>
  >({});
  const [busySlot, setBusySlot] = useState<CustomAudioSlot | null>(null);
  const [packBusy, setPackBusy] = useState<'export' | 'import' | null>(null);
  const [packStatus, setPackStatus] = useState<{
    text: string;
    tone: 'ok' | 'warn' | 'error';
  } | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);

  const handleSelectMusicMode = (mode: MusicMode) => {
    customAudioManager.unlock({skipAutoMusic: true});
    if (!effectiveSfxMuted) gameAudio.playCrispClick();
    setBackupNotice(null);
    customAudioManager.setMusicMode(mode);
  };

  const handlePreviewBackup = (track: BuiltInTrackId) => {
    customAudioManager.unlock({skipAutoMusic: true});
    if (effectiveMusicMuted) {
      setBackupNotice('Music is muted — tap Unmute to preview the backup soundtrack.');
      return;
    }
    setBackupNotice(null);
    customAudioManager.testBuiltInTrack(track);
  };

  const activeModeInfo =
    MUSIC_MODE_OPTIONS.find((o) => o.mode === snapshot.musicMode) ??
    MUSIC_MODE_OPTIONS[0];
  const emptyMusicSlotCount = (
    [
      'titleSong',
      'level1Music',
      'level2Music',
      'level3Music',
      'level4Music',
      'world2Level1Music',
      'world2Level2Music',
      'bgm_world2_level3',
      'bgm_world2_level4',
      'starTownMusic',
    ] as const
  ).filter((slot) => !snapshot.slots[slot]).length;

  // Two-step Prepare -> Share state for iPad Safari / Preview reliability
  const [preparedPack, setPreparedPack] = useState<PreparedAudioPack | null>(null);
  const [preparedFingerprint, setPreparedFingerprint] = useState<string | null>(null);
  const [packSaveState, setPackSaveState] = useState<'ready' | 'shared' | 'downloaded'>('ready');
  const [packStatusNote, setPackStatusNote] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [packMarkedStale, setPackMarkedStale] = useState(false);

  const preparedPackRef = useRef<PreparedAudioPack | null>(null);
  preparedPackRef.current = preparedPack;
  const mountedRef = useRef(true);

  const currentFingerprint = useMemo(
    () => buildSlotsFingerprint(snapshot),
    [snapshot],
  );
  const packStale =
    Boolean(preparedPack) &&
    (packMarkedStale ||
      (preparedFingerprint !== null && preparedFingerprint !== currentFingerprint));

  const dismissPreparedPack = useCallback((playClick = false) => {
    if (playClick && !effectiveSfxMuted) gameAudio.playCrispClick();
    if (preparedPackRef.current?.objectUrl) {
      safeRevokeObjectUrl(preparedPackRef.current.objectUrl);
    }
    preparedPackRef.current = null;
    setPreparedPack(null);
    setPreparedFingerprint(null);
    setPackSaveState('ready');
    setPackStatusNote(null);
    setShareError(null);
    setPackMarkedStale(false);
  }, [effectiveSfxMuted]);

  // Revoke any alive ObjectURL cleanly on unmount (NEVER while card is displayed!)
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (preparedPackRef.current?.objectUrl) {
        safeRevokeObjectUrl(preparedPackRef.current.objectUrl);
        preparedPackRef.current = null;
      }
    };
  }, []);

  // Safely retry IndexedDB read if a prior wake-up had a transient error
  // (never wipes or overwrites any already-loaded slot in memory).
  useEffect(() => {
    void customAudioManager.rehydrateIfNeeded();
  }, []);

  const savedSlotCount = Object.keys(snapshot.slots).length;
  const migratedNames = (snapshot.migratedSlots ?? []).map(
    (s) => SLOT_DISPLAY_NAMES[s],
  );
  const missingMetaDiagnostics = CUSTOM_AUDIO_SLOTS.filter(
    (s) => !snapshot.slots[s] && snapshot.corruptMeta?.[s]?.fileName,
  ).map((s) => ({
    slot: s,
    label: SLOT_DISPLAY_NAMES[s],
    fileName: snapshot.corruptMeta[s]!.fileName!,
  }));

  const handleExportPack = async () => {
    if (packBusy) return;
    customAudioManager.unlock({skipAutoMusic: true});
    if (!effectiveSfxMuted) gameAudio.playCrispClick();
    setPackBusy('export');
    setPackStatus(null);
    setShareError(null);
    setPackStatusNote(null);

    const res = await customAudioManager.prepareAudioPack();
    if (!mountedRef.current) {
      safeRevokeObjectUrl(res.pack?.objectUrl);
      return;
    }

    setPackBusy(null);
    if (!res.ok || !res.pack) {
      setPackStatus({
        text: res.message,
        tone: res.savedSlots.length === 0 && !res.error ? 'warn' : 'error',
      });
      return;
    }

    // Revoke previous prepared URL only once the new pack is ready
    if (preparedPackRef.current?.objectUrl) {
      safeRevokeObjectUrl(preparedPackRef.current.objectUrl);
    }
    const preparedSnapshotFingerprint = buildSlotsFingerprint(
      customAudioManager.getSnapshot(),
    );
    preparedPackRef.current = res.pack;
    setPreparedPack(res.pack);
    setPreparedFingerprint(preparedSnapshotFingerprint);
    setPackSaveState('ready');
    setPackMarkedStale(false);
    setShareError(null);
    setPackStatusNote(null);
    if (!effectiveSfxMuted) gameAudio.playConfirmSelect();
  };

  /**
   * Step 2: MUST call `navigator.share({ files: [preparedPack.file], title })`
   * SYNCHRONOUSLY inside the user's tap handler (ZERO `await` beforehand!)
   * so iPadOS Safari keeps the user gesture token and opens the native Share sheet.
   */
  const handleSharePack = () => {
    const pack = preparedPackRef.current;
    if (!pack || packStale) return;

    if (typeof File !== 'function' || !pack.file) {
      setShareError(
        "File sharing isn't available in this preview (File API unavailable).",
      );
      setPackStatusNote('Use the download link below to save the file directly.');
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      typeof navigator.share !== 'function'
    ) {
      setShareError(
        "File sharing isn't available in this preview (navigator.share unavailable).",
      );
      setPackStatusNote('Use the download link below to save the file directly.');
      return;
    }

    if (typeof navigator.canShare === 'function') {
      try {
        if (!navigator.canShare({files: [pack.file]})) {
          setShareError(
            "This preview browser doesn't allow sharing this file type (canShare returned false).",
          );
          setPackStatusNote('Use the download link below to save the file directly.');
          return;
        }
      } catch (err) {
        setShareError(formatShareError(err));
        setPackStatusNote('Use the download link below to save the file directly.');
        return;
      }
    }

    const activeUrl = pack.objectUrl;
    let sharePromise: Promise<void>;
    try {
      sharePromise = navigator.share({
        files: [pack.file],
        title: 'Potato Sketch Audio Pack',
      });
    } catch (err) {
      setPackSaveState('ready');
      setShareError(formatShareError(err));
      setPackStatusNote('Use the download link below to save the file directly.');
      return;
    }

    sharePromise
      .then(() => {
        if (!mountedRef.current || preparedPackRef.current?.objectUrl !== activeUrl) {
          return;
        }
        setShareError(null);
        setPackSaveState('shared');
        setPackStatusNote('Sent to Share sheet — tap again or download below if needed.');
        if (!effectiveSfxMuted) gameAudio.playConfirmSelect();
      })
      .catch((err: unknown) => {
        if (!mountedRef.current || preparedPackRef.current?.objectUrl !== activeUrl) {
          return;
        }
        const errName =
          err && typeof err === 'object' && 'name' in err
            ? String((err as {name?: unknown}).name ?? '')
            : '';
        if (errName === 'AbortError') {
          setShareError(null);
          setPackSaveState('ready');
          setPackStatusNote('Share cancelled — still ready to save.');
          return;
        }
        setPackSaveState('ready');
        setShareError(formatShareError(err));
        setPackStatusNote('Use the download link below to save the file directly.');
      });
  };

  const handleDownloadLinkClick = () => {
    if (!preparedPack || packStale) return;
    if (!effectiveSfxMuted) gameAudio.playCrispClick();
    setPackSaveState('downloaded');
    setPackStatusNote('Download started — check Files or Downloads.');
  };

  const handleImportPackChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPackBusy('import');
    setPackStatus(null);
    const res = await customAudioManager.importAudioPack(file);
    setPackBusy(null);

    if (!res.ok) {
      setPackStatus({
        text: res.message,
        tone: 'error',
      });
      return;
    }

    if (preparedPackRef.current) {
      setPackMarkedStale(true);
    }

    // Clear stale local messages on slots that were freshly restored
    setStatusMessages((prev) => {
      const next = {...prev};
      for (const slot of res.restoredSlots) {
        delete next[slot];
      }
      return next;
    });
    setPackStatus({
      text: res.message,
      tone: res.failedSlots.length > 0 ? 'warn' : 'ok',
    });
    if (!effectiveSfxMuted) gameAudio.playConfirmSelect();
  };

  const handleFileChange = async (
    slot: CustomAudioSlot,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    // Reset input value so re-selecting the exact same file triggers onChange again
    e.target.value = '';
    if (!file) return;

    setBusySlot(slot);
    setStatusMessages((prev) => {
      const next = {...prev};
      delete next[slot];
      return next;
    });
    const res = await customAudioManager.setClip(slot, file);
    setBusySlot(null);

    if (!res.ok) {
      setStatusMessages((prev) => ({
        ...prev,
        [slot]: {text: res.error ?? 'Could not load that file.', tone: 'error'},
      }));
      return;
    }

    if (preparedPackRef.current) {
      setPackMarkedStale(true);
    }

    if (res.warning) {
      setStatusMessages((prev) => ({
        ...prev,
        [slot]: {text: res.warning!, tone: 'warn'},
      }));
    } else {
      const sizeText =
        typeof res.size === 'number' && res.size > 0
          ? formatFileSize(res.size)
          : formatFileSize(file.size);
      const dur =
        typeof res.durationSec === 'number' &&
        Number.isFinite(res.durationSec) &&
        res.durationSec > 0
          ? `, ${res.durationSec.toFixed(1)}s`
          : '';
      const via = res.method ? ` · ${res.method}` : '';
      setStatusMessages((prev) => ({
        ...prev,
        [slot]: {
          text: `Saved ${file.name} (${sizeText}${dur})${via}`,
          tone: 'ok',
        },
      }));
    }
    if (!effectiveSfxMuted) gameAudio.playConfirmSelect();
  };

  const handleTest = (slot: CustomAudioSlot) => {
    // Route ALL 23 slots through the exact same hardened synchronous playback pipeline!
    const result = customAudioManager.testSlot(slot);
    if (result.state === 'idle' && !result.message) {
      setStatusMessages((prev) => {
        const next = {...prev};
        delete next[slot];
        return next;
      });
      return;
    }
    if (result.state === 'error' || result.state === 'warn') {
      setStatusMessages((prev) => ({
        ...prev,
        [slot]: {
          text: result.message,
          tone: result.state === 'error' ? 'error' : 'warn',
        },
      }));
      return;
    }
    // Live playing / loading state comes straight from snapshot.slotStatus
    setStatusMessages((prev) => {
      const next = {...prev};
      delete next[slot];
      return next;
    });
  };

  const handleClear = async (slot: CustomAudioSlot) => {
    if (!effectiveSfxMuted) gameAudio.playCrispClick();
    await customAudioManager.clearClip(slot);
    if (preparedPackRef.current) {
      setPackMarkedStale(true);
    }
    setStatusMessages((prev) => ({
      ...prev,
      [slot]: {text: 'Removed. Using default sound.', tone: 'ok'},
    }));
  };

  return (
    <MenuOverlay
      tone="neutral"
      zIndex={60}
      backdropClassName="bg-[#1b1814]/65 backdrop-blur-[1px]">
      <div
        className="w-full max-w-lg max-h-[min(90vh,calc(100dvh-16px))] overflow-y-auto flex flex-col bg-[#fffaf0] border-[3px] border-[#2d2822] rounded-2xl p-4 sm:p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-2 shadow-[5px_6px_0_#2d2822]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(130, 172, 204, 0.14) 28px)',
        }}>
        {/* Header */}
        <div className="w-full flex items-center justify-between gap-2 pb-1 border-b-2 border-dashed border-[#2d2822]/30">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-9 h-9 rounded-xl border-2 border-[#2d2822] bg-[#ffe899] shadow-[1px_2px_0_#2d2822] flex items-center justify-center shrink-0">
              <Volume2 size={19} className="text-[#2d2822]" />
            </span>
            <div className="min-w-0">
              <h2
                className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl font-bold leading-tight text-[#2d2822]"
                style={{fontFamily: THEME.fontDisplay}}>
                Audio Setup
              </h2>
              <p className="text-xs sm:text-sm [@media(max-height:450px)]:hidden text-[#5a5248] leading-tight">
                Load your own MP3 recordings &mdash; saved on this device!
              </p>
            </div>
          </div>

          {anyMuted && (
            <button
              type="button"
              onClick={onUnmuteAll}
              className="shrink-0 min-h-[44px] px-2.5 py-1 rounded-xl border-2 border-[#2d2822] bg-[#f7d8d6] hover:bg-[#f2c3bf] text-[#2d2822] text-xs font-bold shadow-[1px_2px_0_#2d2822] flex items-center gap-1"
              style={{fontFamily: THEME.fontDisplay}}>
              <VolumeX size={15} />
              <span>Unmute</span>
            </button>
          )}
        </div>

        {/* Music Source Mode Switcher (Automatic / Custom / Built-In) */}
        <section
          aria-label="Music Source"
          className="w-full rounded-xl border-2 border-[#2d2822] bg-[#eef4f7] p-2.5 sm:p-3 [@media(max-height:450px)]:p-2 shadow-[2px_3px_0_rgba(45,40,34,0.18)] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-lg border-2 border-[#2d2822] bg-[#dcebf2] flex items-center justify-center shrink-0">
                <Music size={15} className="text-[#2d2822]" />
              </span>
              <h3
                className="text-sm sm:text-base font-bold text-[#2d2822] leading-tight"
                style={{fontFamily: THEME.fontDisplay}}>
                Music Source
              </h3>
            </div>
            <span
              className="shrink-0 px-2 py-0.5 rounded-full border border-[#2d2822]/40 bg-[#fffaf0] text-[10px] font-bold text-[#2d2822] whitespace-nowrap"
              style={{fontFamily: THEME.fontDisplay}}>
              {activeModeInfo.label}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Music Source mode"
            className="w-full grid grid-cols-3 gap-1.5">
            {MUSIC_MODE_OPTIONS.map((opt) => {
              const active = snapshot.musicMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-testid={`music-mode-${opt.mode}`}
                  onClick={() => handleSelectMusicMode(opt.mode)}
                  className={`min-h-[44px] px-2 py-1.5 rounded-xl border-2 border-[#2d2822] font-bold text-xs sm:text-sm flex items-center justify-center transition-all ${
                    active
                      ? 'bg-[#f7c948] text-[#2d2822] shadow-[2px_2px_0_#2d2822]'
                      : 'bg-[#fffaf0] text-[#5a5248] hover:bg-[#f2e8d2] shadow-[1px_1px_0_rgba(45,40,34,0.25)]'
                  }`}
                  style={{fontFamily: THEME.fontDisplay}}>
                  {opt.label}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] sm:text-xs text-[#4a4239] leading-snug">
            {activeModeInfo.desc}
            {snapshot.musicMode === 'custom' && emptyMusicSlotCount > 0 && (
              <span className="text-[#734900] font-semibold">
                {' '}
                ({emptyMusicSlotCount} custom music {emptyMusicSlotCount === 1 ? 'slot is' : 'slots are'} empty.)
              </span>
            )}
          </p>

          {backupNotice && (
            <p
              role="status"
              className="text-xs leading-snug text-[#8c5a00] font-semibold bg-[#fff3d6] border border-[#8c5a00]/45 rounded-lg px-2 py-1">
              {backupNotice}
            </p>
          )}
        </section>

        {/* Audio Pack Backup Strip (Single Portable File — Partial Import Merges Safely!) */}
        <section
          aria-label="Audio Pack Backup"
          className="w-full rounded-xl border-2 border-[#2d2822] bg-[#f4ead4] p-2.5 sm:p-3 [@media(max-height:450px)]:p-2 shadow-[2px_3px_0_rgba(45,40,34,0.18)] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-lg border-2 border-[#2d2822] bg-[#ffe899] flex items-center justify-center shrink-0">
                <Package size={15} className="text-[#2d2822]" />
              </span>
              <div className="min-w-0">
                <h3
                  className="text-sm sm:text-base font-bold text-[#2d2822] leading-tight"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Audio Pack Backup
                </h3>
                <p className="text-[11px] text-[#5a5248] leading-tight [@media(max-height:450px)]:hidden">
                  Save all {savedSlotCount > 0 ? `${savedSlotCount} saved ` : ''}slots to one file, or import a backup (partial packs keep your other slots).
                </p>
              </div>
            </div>
            <span
              className="shrink-0 px-2 py-0.5 rounded-full border border-[#2d2822]/40 bg-[#fffaf0] text-[10px] font-bold text-[#2d2822] whitespace-nowrap"
              style={{fontFamily: THEME.fontDisplay}}>
              {savedSlotCount}/{CUSTOM_AUDIO_SLOTS.length}
            </span>
          </div>

          <input
            ref={packImportRef}
            type="file"
            accept=".json,application/json,*/*"
            className="hidden"
            onChange={(e) => void handleImportPackChange(e)}
            aria-label={`Import ${AUDIO_PACK_FILENAME} backup file`}
          />

          <div className="w-full grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="export-audio-pack-button"
              disabled={packBusy !== null}
              onClick={() => void handleExportPack()}
              className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border-2 border-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 ${
                savedSlotCount === 0
                  ? 'bg-[#e8e1d5] text-[#5a5248] hover:bg-[#dfd6c6]'
                  : 'bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822]'
              }`}
              style={{fontFamily: THEME.fontDisplay}}>
              <SketchExportIcon />
              <span>{packBusy === 'export' ? 'Preparing...' : 'Export Audio Pack'}</span>
            </button>

            <button
              type="button"
              data-testid="import-audio-pack-button"
              disabled={packBusy !== null}
              onClick={() => {
                customAudioManager.unlock({skipAutoMusic: true});
                if (!effectiveSfxMuted) gameAudio.playCrispClick();
                packImportRef.current?.click();
              }}
              className="min-h-[44px] px-2.5 py-1.5 rounded-xl border-2 border-[#2d2822] bg-[#dcebf2] hover:bg-[#cde4f0] active:translate-y-0.5 text-[#2d2822] font-bold text-xs sm:text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
              style={{fontFamily: THEME.fontDisplay}}>
              <SketchImportIcon />
              <span>{packBusy === 'import' ? 'Importing...' : 'Import Audio Pack'}</span>
            </button>
          </div>

          {/* Prepared Pack Card (Two-Step Prepare -> Share / Visible Download Link) */}
          {preparedPack && (() => {
            const effectiveShareReason = shareError ?? preparedPack.shareUnavailableReason;
            const shareAllowed = preparedPack.canShareFiles && !packStale;
            const showDownloadAsPrimary =
              !packStale && (!preparedPack.canShareFiles || Boolean(shareError));

            const badgeText = packStale
              ? 'Outdated'
              : packSaveState === 'shared'
                ? 'Sent to Share sheet'
                : packSaveState === 'downloaded'
                  ? 'Download started'
                  : 'Ready to save';
            const badgeStyle = packStale
              ? 'border-[#b6322b]/50 bg-[#fce9e8] text-[#9c2a24]'
              : packSaveState === 'shared' || packSaveState === 'downloaded'
                ? 'border-[#2d5728]/45 bg-[#d8ecd2] text-[#245020]'
                : 'border-[#9a6300]/55 bg-[#ffe07d] text-[#3e2800]';

            return (
              <div
                data-testid="prepared-audio-pack-card"
                role="region"
                aria-label="Prepared Audio Pack"
                className="w-full rounded-xl border-2 border-[#2d2822] bg-[#fffaf0] p-2.5 sm:p-3 shadow-[2px_3px_0_#2d2822] flex flex-col gap-2">
                {/* Top Row: Badge + Filename / Size + Clear/Dismiss */}
                <div className="w-full flex items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        data-testid="prepared-pack-status-badge"
                        className={`px-2 py-0.5 rounded-full border-2 text-[11px] font-bold leading-none whitespace-nowrap ${badgeStyle}`}
                        style={{fontFamily: THEME.fontDisplay}}>
                        {badgeText}
                      </span>
                      <span className="text-[11px] font-semibold text-[#5a5248] whitespace-nowrap">
                        {formatFileSize(preparedPack.byteLength)} &middot;{' '}
                        {preparedPack.savedSlots.length}{' '}
                        {preparedPack.savedSlots.length === 1 ? 'slot' : 'slots'}
                      </span>
                    </div>
                    <p
                      data-testid="prepared-pack-filename"
                      className="text-xs sm:text-sm font-bold text-[#2d2822] break-all leading-tight"
                      style={{fontFamily: THEME.fontDisplay}}>
                      {preparedPack.fileName}
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid="dismiss-prepared-pack-button"
                    onClick={() => dismissPreparedPack(true)}
                    aria-label="Dismiss prepared audio pack"
                    className="shrink-0 min-h-[44px] min-w-[44px] px-2 rounded-lg border-2 border-[#2d2822]/45 bg-[#faf3e3] hover:bg-[#f7d8d6] text-[#2d2822] text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                    style={{fontFamily: THEME.fontDisplay}}>
                    <X size={14} />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                </div>

                {/* Exact List of Slots Included */}
                <div className="w-full flex flex-wrap gap-1">
                  {preparedPack.slotNames.map((name) => (
                    <span
                      key={name}
                      className="px-1.5 py-0.5 rounded-md border border-[#2d2822]/30 bg-[#f4ead4] text-[11px] leading-tight text-[#2d2822] font-medium">
                      {name}
                    </span>
                  ))}
                </div>

                {/* Stale warning when user modified/removed/imported a slot after preparing */}
                {packStale ? (
                  <div className="w-full flex flex-col gap-2">
                    <p
                      role="status"
                      className="text-xs leading-snug text-[#9c2a24] font-semibold bg-[#fce9e8] border border-[#b6322b]/45 rounded-lg px-2.5 py-1.5">
                      Your saved recordings changed after this pack was prepared. Tap below to rebuild before saving so you don&apos;t save an outdated backup.
                    </p>
                    <button
                      type="button"
                      disabled={packBusy !== null}
                      onClick={() => void handleExportPack()}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822] font-bold text-sm shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                      style={{fontFamily: THEME.fontDisplay}}>
                      <SketchExportIcon />
                      <span>Prepare Updated Pack</span>
                    </button>
                  </div>
                ) : (
                  <div className="w-full flex flex-col gap-2">
                    {/* Bold synchronous Share Audio Pack CTA (no await before navigator.share!) */}
                    <button
                      type="button"
                      data-testid="share-audio-pack-button"
                      disabled={!shareAllowed}
                      onClick={handleSharePack}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-xl border-2 border-[#2d2822] font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors ${
                        shareAllowed
                          ? 'bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822] shadow-[2px_3px_0_#2d2822]'
                          : 'bg-[#e8e1d5] text-[#665c50] border-[#2d2822]/45 cursor-not-allowed'
                      }`}
                      style={{fontFamily: THEME.fontDisplay}}>
                      <SketchShareIcon />
                      <span>Share Audio Pack</span>
                    </button>

                    {/* Specific reason why sharing is unavailable or rejected */}
                    {effectiveShareReason && (
                      <p
                        data-testid="share-fallback-reason"
                        role="status"
                        className="w-full rounded-lg border border-[#8c5a00]/45 bg-[#fff3d6] px-2.5 py-1.5 text-xs leading-snug text-[#734900] font-medium break-words">
                        {effectiveShareReason}
                      </p>
                    )}

                    {/* Gentle lifecycle status note (cancelled / sent to Share sheet / download started) */}
                    {packStatusNote && (
                      <p
                        data-testid="prepared-pack-note"
                        role="status"
                        className={`w-full rounded-lg border px-2.5 py-1.5 text-xs leading-snug break-words ${
                          packSaveState === 'shared' || packSaveState === 'downloaded'
                            ? 'border-[#2d5728]/40 bg-[#e6f4e2] text-[#245020] font-medium'
                            : 'border-[#2d2822]/25 bg-[#faf3e3] text-[#4a4239] font-medium'
                        }`}>
                        {packStatusNote}
                      </p>
                    )}

                    {/* Visible direct download link (keeps ObjectURL alive while card is open!) */}
                    {preparedPack.objectUrl && (
                      <a
                        data-testid="download-audio-pack-link"
                        href={preparedPack.objectUrl}
                        download={preparedPack.fileName}
                        onClick={handleDownloadLinkClick}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl border-2 border-[#2d2822] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 text-center transition-colors break-words ${
                          showDownloadAsPrimary
                            ? 'bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822] shadow-[2px_3px_0_#2d2822]'
                            : 'bg-[#dcebf2] hover:bg-[#cde4f0] active:translate-y-0.5 text-[#2d2822] shadow-[1px_2px_0_#2d2822]'
                        }`}
                        style={{fontFamily: THEME.fontDisplay}}>
                        <SketchExportIcon />
                        <span>Download {preparedPack.fileName}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          {packStatus && (
            <div
              data-testid="audio-pack-status"
              role={packStatus.tone === 'error' ? 'alert' : 'status'}
              className={`w-full rounded-lg border px-2.5 py-1.5 text-xs leading-snug break-words ${
                packStatus.tone === 'error'
                  ? 'border-[#b6322b]/50 bg-[#fce9e8] text-[#9c2a24] font-semibold'
                  : packStatus.tone === 'warn'
                    ? 'border-[#8c5a00]/45 bg-[#fff3d6] text-[#734900] font-semibold'
                    : 'border-[#2d5728]/40 bg-[#e6f4e2] text-[#245020] font-medium'
              }`}>
              {packStatus.text}
            </div>
          )}

          {/* Friendly save/restore audit notes (only shown when relevant) */}
          {snapshot.dbReadFailed && (
            <p
              role="status"
              className="w-full rounded-lg border border-[#8c5a00]/45 bg-[#fff3d6] px-2.5 py-1 text-[11px] text-[#734900] leading-snug">
              Device storage was temporarily busy ({snapshot.dbError ?? 'read error'}). Closing and reopening Audio Setup will retry safely without deleting your recordings.
            </p>
          )}
          {migratedNames.length > 0 && (
            <p
              role="status"
              className="w-full rounded-lg border border-[#3b6d8c]/40 bg-[#e8f3f8] px-2.5 py-1 text-[11px] text-[#294d63] leading-snug">
              Recovered &amp; upgraded saved storage for: <strong>{migratedNames.join(', ')}</strong>.
            </p>
          )}
          {missingMetaDiagnostics.length > 0 && (
            <p
              role="status"
              className="w-full rounded-lg border border-[#b6322b]/40 bg-[#fce9e8] px-2.5 py-1 text-[11px] text-[#8f241f] leading-snug">
              Saved audio data missing for:{' '}
              <strong>
                {missingMetaDiagnostics
                  .map((d) => `${d.label} (${d.fileName})`)
                  .join(', ')}
              </strong>{' '}
              &mdash; reselect the MP3 or use Import Audio Pack.
            </p>
          )}
        </section>

        {/* Grouped Recording Sections: Music, Hero Voices, Hero Stomp Clips, Captain Cake Voices */}
        <div className="w-full flex flex-col gap-3.5 [@media(max-height:450px)]:gap-2">
          {AUDIO_GROUPS.map((group) => (
            <section
              key={group.id}
              aria-label={group.title}
              className="w-full flex flex-col gap-2 [@media(max-height:450px)]:gap-1.5">
              <div className="flex items-center gap-2 px-0.5">
                <h3
                  className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#5a5248] whitespace-nowrap"
                  style={{fontFamily: THEME.fontDisplay}}>
                  {group.title}
                </h3>
                <span className="h-[1.5px] flex-1 border-b border-dashed border-[#2d2822]/30" />
              </div>

              {group.rows.map((row) => {
                const meta = snapshot.slots[row.slot];
                const corruptMsg = snapshot.corruptSlots[row.slot];
                const corruptInfo = snapshot.corruptMeta?.[row.slot];
                const readiness = snapshot.slotReadiness[row.slot];
                const liveStatus = snapshot.slotStatus[row.slot];
                const localStatus = statusMessages[row.slot];
                const isBusy = busySlot === row.slot;
                const rowMuted =
                  group.id === 'music'
                    ? effectiveMusicMuted
                    : effectiveSfxMuted;
                const isPlayingThis =
                  row.slot === 'titleSong'
                    ? snapshot.titleTesting && snapshot.titlePlaying
                    : row.slot === 'level1Music'
                      ? snapshot.level1Testing && snapshot.level1Playing
                      : row.slot === 'level2Music'
                        ? snapshot.level2Testing && snapshot.level2Playing
                        : row.slot === 'level3Music'
                          ? snapshot.level3Testing && snapshot.level3Playing
                          : row.slot === 'level4Music'
                            ? snapshot.level4Testing && snapshot.level4Playing
                            : row.slot === 'world2Level1Music'
                              ? snapshot.world2Level1Testing &&
                                snapshot.world2Level1Playing
                              : row.slot === 'world2Level2Music'
                                ? snapshot.world2Level2Testing &&
                                  snapshot.world2Level2Playing
                                : row.slot === 'bgm_world2_level3'
                                  ? snapshot.bgmWorld2Level3Testing &&
                                    snapshot.bgmWorld2Level3Playing
                                  : row.slot === 'bgm_world2_level4'
                                    ? snapshot.bgmWorld2Level4Testing &&
                                      snapshot.bgmWorld2Level4Playing
                                    : row.slot === 'starTownMusic'
                                      ? snapshot.starTownMusicTesting &&
                                        snapshot.starTownMusicPlaying
                                      : row.slot === 'flourBagPuff'
                                        ? snapshot.activeSfx === row.slot
                                        : snapshot.activeVoice === row.slot;

                // Prioritize live manager playback/error status, then local action status, then corrupt error
                const activeFeedback: {text: string; tone: 'ok' | 'warn' | 'error'} | null =
                  liveStatus && liveStatus.message
                    ? {
                        text: liveStatus.message,
                        tone:
                          liveStatus.state === 'error'
                            ? 'error'
                            : liveStatus.state === 'warn'
                              ? 'warn'
                              : 'ok',
                      }
                    : localStatus
                      ? localStatus
                      : corruptMsg
                        ? {text: corruptMsg, tone: 'error'}
                        : !meta && corruptInfo?.reason
                          ? {text: corruptInfo.reason, tone: 'warn'}
                          : null;

                const badgeLabel = (corruptMsg || (!meta && corruptInfo?.fileName)) && !meta
                  ? 'Missing'
                  : readiness === 'ready'
                    ? 'Ready'
                    : readiness === 'fallback'
                      ? 'HTML Audio'
                      : readiness === 'decoding'
                        ? 'Loading...'
                        : meta?.persisted
                          ? 'Saved'
                          : 'Session';

                const badgeClass = (corruptMsg || (!meta && corruptInfo?.fileName)) && !meta
                  ? 'border-[#b6322b]/50 bg-[#f7d8d6] text-[#9c2a24]'
                  : readiness === 'ready'
                    ? 'border-[#2d5728]/40 bg-[#d8ecd2] text-[#245020]'
                    : readiness === 'fallback'
                      ? 'border-[#8c5a00]/40 bg-[#ffe8b3] text-[#734900]'
                      : 'border-[#2d2822]/40 bg-[#e4f0d8] text-[#2d5728]';

                return (
                  <div
                    key={row.slot}
                    data-audio-slot={row.slot}
                    className="w-full rounded-xl border-2 border-[#2d2822] bg-[#faf3e3]/95 p-2.5 sm:p-3 [@media(max-height:450px)]:p-2 shadow-[2px_3px_0_rgba(45,40,34,0.18)] flex flex-col gap-2 [@media(max-height:450px)]:gap-1.5">
                    {/* Hidden File Input (broad iPad/Safari compatibility prioritizing MP3) */}
                    <input
                      ref={(el) => {
                        inputRefs.current[row.slot] = el;
                      }}
                      type="file"
                      accept="audio/mpeg,audio/mp3,.mp3,audio/*"
                      className="hidden"
                      onChange={(e) => void handleFileChange(row.slot, e)}
                      aria-label={`Upload MP3 for ${row.label}`}
                    />

                    {/* Top line: Label + Filename / Readiness Badge */}
                    <div className="w-full flex items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className="w-8 h-8 rounded-lg border-2 border-[#2d2822] flex items-center justify-center shrink-0"
                          style={{backgroundColor: row.badgeBg}}>
                          <RowSketchIcon kind={row.icon} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className="text-base sm:text-lg [@media(max-height:450px)]:text-sm font-bold text-[#2d2822] leading-tight"
                              style={{fontFamily: THEME.fontDisplay}}>
                              {row.label}
                            </span>
                            {(meta || corruptMsg || corruptInfo?.fileName) && (
                              <span
                                className={`px-1.5 py-0.5 rounded-full border text-[10px] font-bold leading-none whitespace-nowrap ${badgeClass}`}>
                                {badgeLabel}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#5a5248] truncate leading-tight">
                            {meta
                              ? `${meta.fileName} (${formatFileSize(meta.size)})`
                              : corruptInfo?.fileName
                                ? `${corruptInfo.fileName} — missing audio data`
                                : row.hint}
                          </p>
                        </div>
                      </div>

                      {(meta || corruptMsg) && (
                        <button
                          type="button"
                          onClick={() => void handleClear(row.slot)}
                          aria-label={`Remove ${row.label}`}
                          title={`Remove ${row.label}`}
                          className="shrink-0 min-w-[44px] min-h-[44px] rounded-lg border-2 border-[#2d2822]/55 bg-[#fffaf0] hover:bg-[#f7d8d6] text-[#2d2822] flex items-center justify-center transition-colors">
                          <X size={17} />
                        </button>
                      )}
                    </div>

                    {/* Action buttons: Choose MP3 + Test (always tappable to report clear reason!) */}
                    <div className="w-full flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          customAudioManager.unlock({skipAutoMusic: true});
                          if (!effectiveSfxMuted) gameAudio.playCrispClick();
                          inputRefs.current[row.slot]?.click();
                        }}
                        className="flex-1 min-w-[128px] min-h-[44px] px-3 py-1.5 rounded-xl border-2 border-[#2d2822] bg-[#fffaf0] hover:bg-[#f2e8d2] active:translate-y-0.5 text-[#2d2822] font-bold text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                        style={{fontFamily: THEME.fontDisplay}}>
                        <Upload size={16} />
                        <span>{isBusy ? 'Saving...' : 'Choose MP3'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTest(row.slot)}
                        className={`min-w-[104px] min-h-[44px] px-3 py-1.5 rounded-xl border-2 border-[#2d2822] font-bold text-sm shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1.5 transition-colors ${
                          !meta
                            ? 'bg-[#e8e1d5] text-[#6a6156] border-[#2d2822]/45 hover:bg-[#dfd6c6]'
                            : isPlayingThis
                              ? 'bg-[#f7d8d6] hover:bg-[#f2c3bf] text-[#2d2822]'
                              : rowMuted
                                ? 'bg-[#f5e5c8] hover:bg-[#eed8ad] text-[#5e3d00]'
                                : 'bg-[#d8ecd2] hover:bg-[#c6e4be] text-[#2d2822] active:translate-y-0.5'
                        }`}
                        style={{fontFamily: THEME.fontDisplay}}>
                        {isPlayingThis ? (
                          <>
                            <Square size={14} className="fill-current" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Play size={15} className="fill-current" />
                            <span>Test</span>
                          </>
                        )}
                      </button>

                      {row.backupTrack && (() => {
                        const trackId = row.backupTrack;
                        const isPreviewingBackup =
                          snapshot.builtInTesting &&
                          snapshot.builtInPlaying &&
                          snapshot.builtInTrack === trackId;
                        const backupTestId =
                          row.slot === 'world2Level1Music' ||
                          row.slot === 'world2Level2Music' ||
                          row.slot === 'bgm_world2_level3' ||
                          row.slot === 'bgm_world2_level4' ||
                          row.slot === 'starTownMusic'
                            ? `preview-backup-${row.slot}`
                            : `preview-backup-${trackId}`;
                        return (
                          <button
                            type="button"
                            data-testid={backupTestId}
                            onClick={() => handlePreviewBackup(trackId)}
                            title={`Preview built-in ${BUILT_IN_TRACK_INFO[trackId].title} backup track`}
                            className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border-2 border-[#2d2822] font-bold text-xs shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                              isPreviewingBackup
                                ? 'bg-[#f7d8d6] hover:bg-[#f2c3bf] text-[#2d2822]'
                                : 'bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] active:translate-y-0.5'
                            }`}
                            style={{fontFamily: THEME.fontDisplay}}>
                            {isPreviewingBackup ? (
                              <>
                                <Square size={12} className="fill-current" />
                                <span>Stop Backup</span>
                              </>
                            ) : (
                              <>
                                <Music size={13} />
                                <span>Preview Backup</span>
                              </>
                            )}
                          </button>
                        );
                      })()}

                      {/* Inline status / error message right beside the Test button on wide layouts */}
                      {activeFeedback && (
                        <p
                          role={activeFeedback.tone === 'error' ? 'alert' : 'status'}
                          className={`text-xs leading-snug break-words flex-1 min-w-[140px] px-1 ${
                            activeFeedback.tone === 'error'
                              ? 'text-[#b6322b] font-semibold'
                              : activeFeedback.tone === 'warn'
                                ? 'text-[#8c5a00] font-semibold'
                                : 'text-[#2f6329] font-medium'
                          }`}>
                          {activeFeedback.text}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Compact Practice Backup audition row (no MP3 slot — preserves strictly 23 optional IndexedDB slots!) */}
              {group.id === 'music' && (() => {
                const isPreviewingPractice =
                  snapshot.builtInTesting &&
                  snapshot.builtInPlaying &&
                  snapshot.builtInTrack === 'practice';
                const pInfo = BUILT_IN_TRACK_INFO.practice;
                return (
                  <div
                    data-testid="practice-backup-row"
                    className="w-full rounded-xl border-2 border-dashed border-[#2d2822]/70 bg-[#eef5fa]/95 p-2.5 sm:p-3 [@media(max-height:450px)]:p-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="w-8 h-8 rounded-lg border-2 border-[#2d2822] bg-[#dcebf2] flex items-center justify-center shrink-0">
                        <Music size={16} className="text-[#3b6d8c]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className="text-sm sm:text-base font-bold text-[#2d2822] leading-tight"
                            style={{fontFamily: THEME.fontDisplay}}>
                            Practice — {pInfo.title}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-full border border-[#3b6d8c]/40 bg-[#fffaf0] text-[10px] font-bold leading-none text-[#294d63] whitespace-nowrap">
                            Built-In Backup
                          </span>
                        </div>
                        <p className="text-xs text-[#5a5248] truncate leading-tight">
                          {pInfo.subtitle}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid="preview-backup-practice"
                      onClick={() => handlePreviewBackup('practice')}
                      className={`min-h-[44px] px-3 py-1.5 rounded-xl border-2 border-[#2d2822] font-bold text-xs shadow-[1px_2px_0_#2d2822] flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                        isPreviewingPractice
                          ? 'bg-[#f7d8d6] hover:bg-[#f2c3bf] text-[#2d2822]'
                          : 'bg-[#dcebf2] hover:bg-[#cde4f0] text-[#2d2822] active:translate-y-0.5'
                      }`}
                      style={{fontFamily: THEME.fontDisplay}}>
                      {isPreviewingPractice ? (
                        <>
                          <Square size={12} className="fill-current" />
                          <span>Stop Backup</span>
                        </>
                      ) : (
                        <>
                          <Play size={13} className="fill-current" />
                          <span>Preview Backup</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })()}
            </section>
          ))}
        </div>

        {/* Helpful tiny tip (hidden in ultra-short landscape so Done stays visible) */}
        <p className="text-[11px] sm:text-xs text-[#5a5248] text-center leading-snug [@media(max-height:450px)]:hidden">
          Tip: Level 1&ndash;3, World 2 Levels 1&ndash;4, and Star Town music loop individually. Star Town music keeps playing smoothly inside Spud&apos;s Style Shop!
        </p>

        {/* Close / Done CTA */}
        <button
          type="button"
          autoFocus
          onClick={() => {
            if (!effectiveSfxMuted) gameAudio.playCrispClick();
            onClose();
          }}
          className="w-full min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2d2822] bg-[#f7c948] hover:bg-[#ffe07d] active:translate-y-0.5 text-[#2d2822] font-bold text-base shadow-[2px_3px_0_#2d2822] flex items-center justify-center gap-2 transition-colors shrink-0"
          style={{fontFamily: THEME.fontDisplay}}>
          <X size={18} />
          Done
        </button>
      </div>
    </MenuOverlay>
  );
}
