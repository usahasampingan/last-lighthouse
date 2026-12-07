// The Last Lighthouse — boot and game loop.
// Normal play runs a fixed 1/60s simulation and paints every animation
// frame. With ?shot=start|play|puzzle|end&seed=1 the page instead stages
// that scene deterministically, paints two frames, and raises
// window.__shotReady so a screenshot tool knows the frame is settled.

import { STEP } from './config.js';
import { createWorld, updateWorld } from './world.js';
import { paintBackground } from './painter.js';
import { createRenderer } from './render.js';
import { attachInput } from './input.js';
import { stageShot, SHOT_NAMES } from './shots.js';
import { playEventSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const liveRegion = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) && seedParam > 0 ? seedParam : 1;
const shotName = params.get('shot');

const world = createWorld(seed);
const background = paintBackground(seed);
const renderer = createRenderer(background);
attachInput(canvas, world, liveRegion);

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = 1280 * dpr;
  canvas.height = 720 * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function drawFrame() {
  renderer.render(ctx, world, world.elapsed);
}

// Small sound watcher: when a puzzle flag flips during play, play the
// matching effect once.
let lastFlags = snapshotFlags(world);
function snapshotFlags(w) {
  return {
    drawerOpened: w.drawerOpened,
    oilCanCollected: w.oilCanCollected,
    doorUnlocked: w.doorUnlocked,
    lampFilled: w.lampFilled,
    lampLit: w.lampLit,
    talkedToTockCount: w.talkedToTockCount,
    screen: w.screen,
  };
}
function playNewSounds() {
  const now = snapshotFlags(world);
  if (world.muted) {
    lastFlags = now;
    return;
  }
  if (now.drawerOpened && !lastFlags.drawerOpened) playEventSound('drawer');
  if (now.oilCanCollected && !lastFlags.oilCanCollected) playEventSound('pickup');
  if (now.doorUnlocked && !lastFlags.doorUnlocked) {
    playEventSound('padlock');
    playEventSound('door');
  }
  if (now.lampFilled && !lastFlags.lampFilled) playEventSound('pour');
  if (now.lampLit && !lastFlags.lampLit) playEventSound('ignite');
  if (now.talkedToTockCount > lastFlags.talkedToTockCount) playEventSound('chirp');
  if (now.screen === 'win' && lastFlags.screen !== 'win') playEventSound('win');
  lastFlags = now;
}

if (shotName && SHOT_NAMES.includes(shotName)) {
  // Screenshot mode: stage, paint twice, signal readiness.
  stageShot(world, shotName, seed);
  drawFrame();
  drawFrame();
  window.__shotReady = true;
} else {
  // Normal play: fixed-step simulation, render every animation frame.
  let accumulator = 0;
  let lastTime = performance.now();
  let stepCount = 0;
  function frame(now) {
    const elapsedMs = Math.min(now - lastTime, 100);
    lastTime = now;
    accumulator += elapsedMs / 1000;
    while (accumulator >= STEP) {
      updateWorld(world, STEP);
      accumulator -= STEP;
      stepCount += 1;
      // A soft footstep tick every half second while Mara walks.
      if (world.walking && stepCount % 30 === 0 && !world.muted) playEventSound('step');
    }
    playNewSounds();
    drawFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
