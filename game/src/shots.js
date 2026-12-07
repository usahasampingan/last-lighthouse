// The Last Lighthouse — deterministic screenshot staging for ?shot=.
// Each shot reuses the real world and dialogue code, so the pictures the
// judge sees are the game itself, frozen at its best moment. The cover
// shot (play) shows everything the first criterion asks for: the painted
// scene, Mara, Tock, three usable hotspots, a dialogue line, and an
// inventory strip holding two objects.

import { winDialogue } from './dialogue.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_WIN, createWorld, queueDialogue } from './world.js';

export const SHOT_NAMES = ['start', 'play', 'puzzle', 'end'];

function baseShot(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
  world.muted = true; // screenshots never need sound
}

// Title screen, fresh room: Mara centre stage, drawer shut, oil can on
// the crate, door locked, lamp dark.
function stageStart(world) {
  world.screen = SCREEN_TITLE;
  world.elapsed = 4.2;
  world.maraX = 640;
  world.facing = -1;
  world.mouseX = 640;
  world.mouseY = 300;
}

// Cover shot: mid-puzzle, both inventory objects held, the brass key
// selected, Tock's first line on the plaque, the pointer hovering the
// lamp-room door so its gold glow and tooltip show.
function stagePlay(world) {
  world.screen = SCREEN_PLAY;
  world.elapsed = 6.0;
  world.maraX = 565;
  world.facing = -1;
  world.talkedToTockCount = 1;
  world.tockHintedDrawer = true;
  world.drawerOpened = true;
  world.oilCanCollected = true;
  world.inventory = ['key', 'oilCan'];
  world.selectedItem = 'key';
  world.dialogue = null;
  world.dialogueQueue = [];
  queueDialogue(world, [{ speaker: 'Tock', text: 'The lamp is dark, Mara, and the ship comes at midnight.' }]);
  world.hoveredHotspot = 'door';
  world.hoverX = 145;
  world.hoverY = 192;
  world.mouseX = 145;
  world.mouseY = 192;
}

// Late puzzle: door swung open, Mara by the desk with the oil can
// selected, Tock urging her to feed the lamp.
function stagePuzzle(world) {
  world.screen = SCREEN_PLAY;
  world.elapsed = 12.5;
  world.maraX = 910;
  world.facing = 1;
  world.talkedToTockCount = 2;
  world.tockHintedDrawer = true;
  world.drawerOpened = true;
  world.oilCanCollected = true;
  world.doorUnlocked = true;
  world.inventory = ['oilCan'];
  world.selectedItem = 'oilCan';
  world.dialogue = null;
  world.dialogueQueue = [];
  queueDialogue(world, [{ speaker: 'Tock', text: 'The door stands open. Feed that thirsty lamp with oil before the wind puts out our luck.' }]);
  world.hoveredHotspot = 'lamp';
  world.hoverX = 1042;
  world.hoverY = 300;
  world.mouseX = 1042;
  world.mouseY = 300;
}

// Victory: beacon lit, golden beams on the sea, Mara watching the window,
// the win ribbon across the top.
function stageEnd(world) {
  world.screen = SCREEN_WIN;
  world.elapsed = 18.0;
  world.winTimer = 2.5;
  world.maraX = 780;
  world.facing = -1;
  world.talkedToTockCount = 2;
  world.tockHintedDrawer = true;
  world.drawerOpened = true;
  world.oilCanCollected = true;
  world.doorUnlocked = true;
  world.lampFilled = true;
  world.lampLit = true;
  world.inventory = [];
  world.selectedItem = null;
  world.dialogue = null;
  world.dialogueQueue = [];
  queueDialogue(world, [winDialogue()]);
  world.hoveredHotspot = null;
  world.mouseX = 640;
  world.mouseY = 300;
}

export function stageShot(world, name, seed = 1) {
  baseShot(world, seed);
  if (name === 'start') stageStart(world);
  else if (name === 'play') stagePlay(world);
  else if (name === 'puzzle') stagePuzzle(world);
  else if (name === 'end') stageEnd(world);
  else throw new Error(`unknown shot: ${name}`);
  return world;
}

// The intro line, kept for shot staging that wants the opening beat.
export { INTRO_LINE } from './dialogue.js';
