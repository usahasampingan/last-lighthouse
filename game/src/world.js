// The Last Lighthouse — pure game state machine. No DOM, no canvas, no
// sound here: just the rules. The renderer reads this state, input writes
// intentions into it, and the fixed-timestep update moves Mara and fires
// queued actions. A smoke test can drive the whole puzzle through this file.

import { FLOOR, HOTSPOTS, MARA_START, WALK_SPEED, ARRIVE_DISTANCE, STEP } from './config.js';
import { INTRO_LINE, interactLines } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export function createWorld(seed = 1) {
  return {
    seed,
    screen: SCREEN_TITLE,
    elapsed: 0,
    winTimer: 0,
    maraX: MARA_START.x,
    maraY: MARA_START.y,
    facing: -1, // -1 faces left, 1 faces right
    walking: false,
    walkTarget: null, // x Mara is walking toward, or null
    pendingAction: null, // { hotspotId, item } fired on arrival
    dialogueQueue: [], // lines waiting to be shown
    dialogue: null, // line currently on the plaque, or null
    dialogueTimer: 0,
    inventory: [],
    selectedItem: null,
    hoveredHotspot: null,
    focusedHotspot: null, // keyboard focus, cycles with Tab
    hoverX: 0,
    hoverY: 0,
    mouseX: 0,
    mouseY: 0,
    // Puzzle flags
    drawerOpened: false,
    oilCanCollected: false,
    doorUnlocked: false,
    lampFilled: false,
    lampLit: false,
    talkedToTockCount: 0,
    tockHintedDrawer: false,
    glanceDrawerTimer: 0, // Tock turns toward the drawer while > 0
    muted: false,
    justWon: false,
  };
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  fresh.muted = world.muted;
  Object.assign(world, fresh);
}

export function startGame(world) {
  resetWorld(world);
  world.screen = SCREEN_PLAY;
  queueDialogue(world, [INTRO_LINE]);
}

export function queueDialogue(world, lines) {
  for (const line of lines) world.dialogueQueue.push(line);
  if (!world.dialogue && world.dialogueQueue.length > 0) {
    world.dialogue = world.dialogueQueue.shift();
    world.dialogueTimer = 0;
  }
}

// Advance the dialogue plaque to the next queued line. Returns true when a
// line was advanced or the plaque was cleared.
export function advanceDialogue(world) {
  if (world.dialogueQueue.length > 0) {
    world.dialogue = world.dialogueQueue.shift();
    world.dialogueTimer = 0;
    return true;
  }
  if (world.dialogue) {
    world.dialogue = null;
    return true;
  }
  return false;
}

export function hasItem(world, item) {
  return world.inventory.includes(item);
}

export function selectItem(world, item) {
  if (item === null || hasItem(world, item)) {
    world.selectedItem = world.selectedItem === item ? null : item;
    return true;
  }
  return false;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

export function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      // The oil can leaves the scene once collected.
      if (spot.id === 'oilCan' && world.oilCanCollected) continue;
      return spot;
    }
  }
  return null;
}

export function isOnFloor(x, y) {
  return y >= FLOOR.yTop && y <= FLOOR.yBottom && x >= 0 && x <= 1280;
}

export function clampWalkX(x) {
  return Math.max(FLOOR.xMin, Math.min(FLOOR.xMax, x));
}

// Mara walks toward a hotspot, then the interaction fires on arrival.
export function walkToHotspot(world, hotspotId) {
  const spot = hotspotById(hotspotId);
  if (!spot) return false;
  world.walkTarget = clampWalkX(spot.walkToX);
  world.pendingAction = { hotspotId, item: world.selectedItem };
  world.walking = true;
  return true;
}

// A plain floor click: walk there, cancelling any queued interaction.
export function walkToFloor(world, x) {
  world.walkTarget = clampWalkX(x);
  world.pendingAction = null;
  world.walking = true;
}

// Walk straight toward a direction while a key is held (-1 left, 1 right).
export function walkDirection(world, dir) {
  world.pendingAction = null;
  world.walkTarget = null;
  world.walking = true;
  world.facing = dir;
  world.maraX = clampWalkX(world.maraX + dir * WALK_SPEED * STEP);
}

export function stopWalking(world) {
  world.walking = false;
  world.walkTarget = null;
}

// Run one interaction's rules: queue its lines and apply its changes.
export function executeInteraction(world, hotspotId, item) {
  const result = interactLines(world, hotspotId, item ?? null);
  const changes = result.changes;
  if (changes.drawerOpened) world.drawerOpened = true;
  if (changes.oilCanCollected) world.oilCanCollected = true;
  if (changes.doorUnlocked) world.doorUnlocked = true;
  if (changes.lampFilled) world.lampFilled = true;
  if (changes.lampLit) world.lampLit = true;
  if (changes.addItem && !hasItem(world, changes.addItem)) world.inventory.push(changes.addItem);
  if (changes.removeItem) {
    world.inventory = world.inventory.filter((i) => i !== changes.removeItem);
    if (world.selectedItem === changes.removeItem) world.selectedItem = null;
  }
  if (changes.talkedToTock) {
    world.talkedToTockCount += 1;
    // First talk, before the drawer is opened, is the hint: Tock glances
    // at the desk drawer and remembers that he told Mara about it.
    if (world.talkedToTockCount === 1 && !world.drawerOpened) {
      world.tockHintedDrawer = true;
      world.glanceDrawerTimer = 2.5;
    }
  }
  queueDialogue(world, result.lines);
  if (changes.win) {
    world.screen = SCREEN_WIN;
    world.winTimer = 0;
    world.justWon = true;
  }
  return result.lines;
}

// One fixed 1/60s simulation step: clock, Mara's walk, Tock's glance.
export function updateWorld(world, dt = STEP) {
  world.elapsed += dt;
  if (world.dialogue) world.dialogueTimer += dt;
  if (world.glanceDrawerTimer > 0) world.glanceDrawerTimer = Math.max(0, world.glanceDrawerTimer - dt);
  if (world.screen === SCREEN_WIN) world.winTimer += dt;

  if (world.walking && world.walkTarget !== null) {
    const dx = world.walkTarget - world.maraX;
    const distance = Math.abs(dx);
    if (distance <= ARRIVE_DISTANCE) {
      world.maraX = world.walkTarget;
      world.walking = false;
      world.walkTarget = null;
      const action = world.pendingAction;
      world.pendingAction = null;
      if (action) executeInteraction(world, action.hotspotId, action.item);
    } else {
      const dir = Math.sign(dx);
      world.facing = dir;
      world.maraX = clampWalkX(world.maraX + dir * WALK_SPEED * dt);
    }
  }
}

// Snapshot the puzzle-relevant state as plain JSON (determinism checks).
export function worldSnapshot(world) {
  return JSON.stringify({
    screen: world.screen,
    maraX: Math.round(world.maraX),
    inventory: world.inventory,
    drawerOpened: world.drawerOpened,
    oilCanCollected: world.oilCanCollected,
    doorUnlocked: world.doorUnlocked,
    lampFilled: world.lampFilled,
    lampLit: world.lampLit,
    talkedToTockCount: world.talkedToTockCount,
    tockHintedDrawer: world.tockHintedDrawer,
    dialogue: world.dialogue,
    queue: world.dialogueQueue,
  });
}
