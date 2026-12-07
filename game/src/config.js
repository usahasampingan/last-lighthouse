// The Last Lighthouse — central numbers, palette and item data.
// Every coordinate lives in the fixed 1280x720 logical playfield; the
// renderer scales that field to whatever window the browser gives us.

export const FIELD = { width: 1280, height: 720 };

// Walkable strip of flagstone floor Mara may stand on.
export const FLOOR = { yTop: 455, yBottom: 526, xMin: 250, xMax: 980, maraY: 490 };

export const WALK_SPEED = 250; // logical px per second
export const ARRIVE_DISTANCE = 8; // px from walk target before acting
export const STEP = 1 / 60; // fixed simulation timestep, seconds

export const PALETTE = {
  abyss: '#0a0d14',
  stormIndigo: '#17223b',
  duskPlum: '#6b4c6e',
  copperSunset: '#c46d5e',
  amberDusk: '#e8a86b',
  atlanticSlate: '#13263a',
  waveTeal: '#1f3d58',
  graniteShadow: '#222938',
  weatheredGranite: '#343e52',
  seaMistSlate: '#54627a',
  oakDark: '#382319',
  keepersOak: '#593827',
  varnishedTimber: '#8b5b3d',
  tarnishedBronze: '#7d5822',
  maritimeBrass: '#c9973b',
  beaconGold: '#f3d27a',
  copper: '#b85335',
  copperShadow: '#7d3424',
  copperSheen: '#e5885c',
  maraCoat: '#1f4a5a',
  maraBoots: '#181414',
  keepersOchre: '#d4823b',
  tockFur: '#1a1d24',
  tockRim: '#50607a',
  tockEye: '#f5b841',
  velvetNavy: '#121824',
  parchment: '#f3ead8',
  fogPewter: '#9aa6ba',
};

export const FONTS = {
  title: '700 64px Georgia, "Times New Roman", serif',
  banner: '700 34px Georgia, "Times New Roman", serif',
  dialogue: '400 21px Georgia, "Times New Roman", serif',
  speaker: '700 15px Georgia, "Times New Roman", serif',
  tooltip: '600 16px Georgia, "Times New Roman", serif',
  inventory: '600 14px Georgia, "Times New Roman", serif',
  hint: '400 14px Georgia, "Times New Roman", serif',
  button: '700 20px Georgia, "Times New Roman", serif',
};

// Every clickable thing in the watchroom. Bounds are hit boxes in logical
// pixels; walkToX is where Mara stops before the interaction fires.
export const HOTSPOTS = [
  {
    id: 'door',
    label: 'Lamp-Room Door',
    x: 88, y: 112, w: 110, h: 158,
    walkToX: 265,
  },
  {
    id: 'window',
    label: 'Round Sea Window',
    x: 526, y: 112, w: 188, h: 170,
    walkToX: 620,
  },
  {
    id: 'oilCan',
    label: 'Copper Oil Can',
    x: 314, y: 364, w: 72, h: 62,
    walkToX: 398,
  },
  {
    id: 'tock',
    label: 'Tock the Cat',
    x: 470, y: 276, w: 80, h: 86,
    walkToX: 545,
  },
  {
    id: 'drawer',
    label: 'Desk Drawer',
    x: 844, y: 378, w: 138, h: 52,
    walkToX: 886,
  },
  {
    id: 'lamp',
    label: 'Storm Oil Lamp',
    x: 1004, y: 248, w: 76, h: 104,
    walkToX: 965,
  },
];

export const WINDOW = { cx: 620, cy: 222, rOuter: 132, rGlass: 112 };
export const SHIP = { cx: 686, cy: 236, w: 38, h: 34 };
export const TOCK = { x: 470, y: 276, w: 80, h: 86, anchorX: 510, anchorY: 336 };
export const MARA_START = { x: 640, y: 490 };
export const MARA_SIZE = { w: 56, h: 154 };

// User interface geometry (dialogue plaque, inventory dock, sound pill).
export const UI = {
  dialogue: { x: 170, y: 528, w: 940, h: 88 },
  portrait: { x: 184, y: 538, w: 68, h: 68 },
  dialogueTextX: 268,
  inventory: { x: 310, y: 624, w: 660, h: 84 },
  slot: { w: 146, h: 66, gap: 12, firstX: 330, y: 633 },
  soundPill: { x: 1162, y: 18, w: 96, h: 32 },
  titleBanner: { x: 340, y: 20, w: 600, h: 88 },
  winRibbon: { x: 290, y: 20, w: 700, h: 56 },
  beginButton: { x: 540, y: 452, w: 200, h: 54 },
  againButton: { x: 540, y: 452, w: 200, h: 54 },
};

// Inventory item metadata, shown in the dock and beside the cursor.
export const ITEMS = {
  key: { name: 'Brass Key', short: 'Key', color: '#c9973b', glint: '#f3d27a' },
  oilCan: { name: 'Oil Can', short: 'Oil Can', color: '#b85335', glint: '#e5885c' },
};

export const INVENTORY_SLOTS = 4;

// Verb words shown beside the custom cursor for each hotspot answer.
export const CURSOR_VERBS = {
  hand: 'Take',
  eye: 'Look',
  talk: 'Talk',
  use: 'Use',
  flame: 'Light',
  walk: 'Walk',
};
