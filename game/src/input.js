// The Last Lighthouse — pointer and keyboard input. Mouse positions are
// translated into the 1280x720 logical field; clicks walk Mara to a
// hotspot (or the floor) and fire the interaction on arrival; hover sets
// the cursor verb and tooltip. Keyboard mirrors every mouse action.

import { UI, HOTSPOTS } from './config.js';
import {
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_WIN,
  startGame, resetWorld, advanceDialogue, selectItem, hotspotAt, isOnFloor,
  walkToHotspot, walkToFloor, walkDirection, stopWalking,
} from './world.js';
import { unlockAudio, setMuted, playEventSound } from './audio.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / 1280, rect.height / 720);
  const offsetX = (rect.width - 1280 * scale) / 2;
  const offsetY = (rect.height - 720 * scale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

function pointIn(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

function inventorySlotAt(world, x, y) {
  // Slot geometry lives in config (UI.slot); recompute the hit boxes here.
  const { w, h, gap, firstX, y: slotY } = UI.slot;
  for (let i = 0; i < 4; i += 1) {
    const sx = firstX + i * (w + gap);
    if (x >= sx && x <= sx + w && y >= slotY && y <= slotY + h) return i;
  }
  return -1;
}

export function attachInput(canvas, world, liveRegion) {
  const keysHeld = new Set();

  function refreshHover(x, y) {
    world.mouseX = x;
    world.mouseY = y;
    world.hoverX = x;
    world.hoverY = y;
    const spot = world.screen === SCREEN_PLAY ? hotspotAt(world, x, y) : null;
    world.hoveredHotspot = spot ? spot.id : null;
    if (spot && liveRegion) liveRegion.textContent = spot.label;
  }

  function clickAt(x, y) {
    unlockAudio();
    if (world.screen === SCREEN_TITLE) {
      if (pointIn(UI.beginButton, x, y)) {
        playEventSound('click');
        startGame(world);
      }
      return;
    }
    if (world.screen === SCREEN_WIN) {
      if (pointIn(UI.againButton, x, y)) {
        playEventSound('click');
        startGame(world);
      }
      return;
    }
    // Sound pill is always clickable.
    if (pointIn(UI.soundPill, x, y)) {
      world.muted = !world.muted;
      setMuted(world.muted);
      return;
    }
    // Clicking the dialogue plaque advances it; a click elsewhere while
    // reading replaces the line cleanly (pacing never stalls).
    if (pointIn(UI.dialogue, x, y)) {
      advanceDialogue(world);
      return;
    }
    const slot = inventorySlotAt(world, x, y);
    if (slot >= 0) {
      const item = world.inventory[slot] ?? null;
      if (item) {
        selectItem(world, item);
        playEventSound('click');
      }
      return;
    }
    const spot = hotspotAt(world, x, y);
    if (spot) {
      walkToHotspot(world, spot.id);
      return;
    }
    if (isOnFloor(x, y)) {
      walkToFloor(world, x);
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    refreshHover(p.x, p.y);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    refreshHover(p.x, p.y);
    if (event.button === 2) {
      world.selectedItem = null;
      return;
    }
    clickAt(p.x, p.y);
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  function toggleMute() {
    world.muted = !world.muted;
    setMuted(world.muted);
  }

  function cycleFocus(dir) {
    const ids = HOTSPOTS.map((h) => h.id);
    const current = world.focusedHotspot ? ids.indexOf(world.focusedHotspot) : -1;
    const next = (current + dir + ids.length) % ids.length;
    world.focusedHotspot = ids[next];
    const spot = HOTSPOTS[next];
    world.hoveredHotspot = spot.id;
    world.hoverX = spot.x + spot.w / 2;
    world.hoverY = spot.y + spot.h / 2;
    world.mouseX = world.hoverX;
    world.mouseY = world.hoverY;
    if (liveRegion) liveRegion.textContent = spot.label;
  }

  function useFocused() {
    if (world.dialogue) {
      advanceDialogue(world);
      return;
    }
    const id = world.focusedHotspot ?? world.hoveredHotspot;
    if (id) walkToHotspot(world, id);
  }

  window.addEventListener('keydown', (event) => {
    unlockAudio();
    const key = event.key;
    if (key === 'm' || key === 'M') {
      toggleMute();
      return;
    }
    if (key === 'Escape') {
      world.selectedItem = null;
      return;
    }
    if (world.screen === SCREEN_TITLE) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        startGame(world);
      }
      return;
    }
    if (world.screen === SCREEN_WIN) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        startGame(world);
      }
      return;
    }
    if (key === 'Tab') {
      event.preventDefault();
      cycleFocus(event.shiftKey ? -1 : 1);
      return;
    }
    if (key === '1' || key === '2') {
      const item = world.inventory[Number(key) - 1] ?? null;
      if (item) selectItem(world, item);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      useFocused();
      return;
    }
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      event.preventDefault();
      keysHeld.add('left');
      walkDirection(world, -1);
      return;
    }
    if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      event.preventDefault();
      keysHeld.add('right');
      walkDirection(world, 1);
      return;
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') keysHeld.delete('left');
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') keysHeld.delete('right');
    if (keysHeld.size === 0 && world.walking && world.walkTarget === null) {
      stopWalking(world);
    }
  });

  return { refreshHover, clickAt };
}
