// The Last Lighthouse — frame compositor. Each frame: blit the painted
// background, animate the round window (dusk sky, rolling sea, the distant
// brigantine, rain), draw the dynamic hotspot states, Mara and Tock, the
// beacon beams on a win, then the HUD (title banner, dialogue plaque,
// inventory dock, hover tooltip, sound pill, custom cursor).

import { PALETTE, FONTS, UI, WINDOW, SHIP, HOTSPOTS, ITEMS, INVENTORY_SLOTS, CURSOR_VERBS } from './config.js';
import { createRandom } from './random.js';
import { hotspotLabel, hotspotCursor } from './dialogue.js';
import { drawMara, drawTock } from './characters.js';

const MOTES = (() => {
  const rng = createRandom(7);
  const motes = [];
  for (let i = 0; i < 42; i += 1) {
    motes.push({ x: rng() * 1280, y: rng() * 520, r: 0.8 + rng() * 1.8, s: 4 + rng() * 9, p: rng() * Math.PI * 2 });
  }
  return motes;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// The animated heart of the scene: dusk sky, stars, drifting clouds,
// rolling sea, rain streaks and the brigantine with its blinking masthead
// light — all clipped inside the round window glass.
function drawWindowSea(ctx, world, time) {
  const { cx, cy, rGlass } = WINDOW;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rGlass, 0, Math.PI * 2);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, cy - rGlass, 0, cy + rGlass);
  sky.addColorStop(0, PALETTE.stormIndigo);
  sky.addColorStop(0.45, PALETTE.duskPlum);
  sky.addColorStop(0.72, PALETTE.copperSunset);
  sky.addColorStop(1, PALETTE.amberDusk);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - rGlass, cy - rGlass, rGlass * 2, rGlass * 2);

  // Stars fading in the upper sky.
  ctx.fillStyle = 'rgba(243, 234, 216, 0.8)';
  const starRng = createRandom(11);
  for (let i = 0; i < 26; i += 1) {
    const sx = cx - rGlass + starRng() * rGlass * 2;
    const sy = cy - rGlass + starRng() * rGlass * 0.8;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.8 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;

  // Drifting storm clouds.
  ctx.fillStyle = 'rgba(23, 34, 59, 0.5)';
  for (let i = 0; i < 4; i += 1) {
    const cxx = cx - rGlass + ((time * (6 + i * 2) + i * 90) % (rGlass * 2 + 120)) - 60;
    const cyy = cy - 78 + i * 18;
    ctx.beginPath();
    ctx.ellipse(cxx, cyy, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling sea: layered sine swells.
  const horizonY = cy + 18;
  ctx.fillStyle = PALETTE.atlanticSlate;
  ctx.fillRect(cx - rGlass, horizonY, rGlass * 2, rGlass);
  for (let layer = 0; layer < 3; layer += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - rGlass, horizonY + 6 + layer * 22);
    for (let px = 0; px <= rGlass * 2; px += 8) {
      const wave = Math.sin(px * 0.045 + time * (1.2 + layer * 0.4) + layer * 2) * (5 + layer * 3);
      ctx.lineTo(cx - rGlass + px, horizonY + 6 + layer * 22 + wave);
    }
    ctx.lineTo(cx + rGlass, cy + rGlass);
    ctx.lineTo(cx - rGlass, cy + rGlass);
    ctx.closePath();
    ctx.fillStyle = layer === 0 ? PALETTE.waveTeal : 'rgba(19, 38, 58, 0.85)';
    ctx.fill();
    // Amber crest glints.
    ctx.strokeStyle = 'rgba(232, 168, 107, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let px = 0; px <= rGlass * 2; px += 8) {
      const wave = Math.sin(px * 0.045 + time * (1.2 + layer * 0.4) + layer * 2) * (5 + layer * 3);
      const wy = horizonY + 6 + layer * 22 + wave;
      if (px === 0) ctx.moveTo(cx - rGlass, wy);
      else ctx.lineTo(cx - rGlass + px, wy);
    }
    ctx.stroke();
  }

  // The distant brigantine, rolling gently on the horizon.
  const shipBob = Math.sin(time * 0.9) * 2.5;
  const shipY = SHIP.cy + shipBob;
  ctx.save();
  ctx.translate(SHIP.cx, shipY);
  ctx.rotate(Math.sin(time * 0.7) * 0.05);
  ctx.fillStyle = '#0a0d14';
  ctx.beginPath();
  ctx.moveTo(-19, 6);
  ctx.lineTo(19, 6);
  ctx.lineTo(14, 13);
  ctx.lineTo(-14, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-2, -22, 3, 28);
  ctx.fillRect(-12, -16, 3, 22);
  ctx.fillStyle = 'rgba(243, 234, 216, 0.75)';
  ctx.beginPath();
  ctx.moveTo(1, -22);
  ctx.lineTo(13, -12);
  ctx.lineTo(1, -10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-11, -16);
  ctx.lineTo(-2, -8);
  ctx.lineTo(-11, -6);
  ctx.closePath();
  ctx.fill();
  // Blinking masthead light.
  const blinkOn = (time % 1.6) < 0.9;
  if (blinkOn) {
    ctx.fillStyle = PALETTE.tockEye;
    ctx.beginPath();
    ctx.arc(0, -24, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 184, 65, 0.3)';
    ctx.beginPath();
    ctx.arc(0, -24, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Diagonal twilight rain outside the glass.
  ctx.strokeStyle = 'rgba(154, 166, 186, 0.28)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 26; i += 1) {
    const rx = cx - rGlass + ((i * 53 + time * 160) % (rGlass * 2));
    const ry = cy - rGlass + ((i * 71 + time * 240) % (rGlass * 2));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }

  // Stone mullion cross over the glass, drawn after the sea so the waves
  // never paint over the bars.
  ctx.fillStyle = PALETTE.graniteShadow;
  ctx.fillRect(cx - 3, cy - rGlass, 6, rGlass * 2);
  ctx.fillRect(cx - rGlass, cy - 3, rGlass * 2, 6);
  ctx.fillStyle = 'rgba(232, 168, 107, 0.25)';
  ctx.fillRect(cx - 3, cy - rGlass, 2, rGlass * 2);

  // Golden beacon beams sweeping the sea once the lamp is lit.
  if (world.lampLit) {
    const beam = ctx.createLinearGradient(cx, cy, cx + rGlass, cy + 40);
    beam.addColorStop(0, 'rgba(243, 210, 122, 0.55)');
    beam.addColorStop(1, 'rgba(243, 210, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 10);
    ctx.lineTo(cx + rGlass, cy + 58);
    ctx.lineTo(cx + rGlass, cy + 96);
    ctx.lineTo(cx, cy + 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Dynamic states painted over the static background: the ajar drawer, the
// swung-open door with starlight, the oil can (until collected), the lamp
// with its oil level and flame.
function drawDynamicProps(ctx, world, time) {
  // Desk drawer: slides out and reveals the brass key's empty nest.
  if (world.drawerOpened) {
    ctx.fillStyle = PALETTE.varnishedTimber;
    ctx.fillRect(844, 378, 138, 20);
    ctx.fillStyle = PALETTE.keepersOak;
    ctx.fillRect(844, 398, 138, 30);
    ctx.fillStyle = PALETTE.tarnishedBronze;
    ctx.beginPath();
    ctx.arc(913, 412, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.graniteShadow;
    ctx.fillRect(850, 402, 126, 4);
  } else {
    // Closed drawer with its brass pull ring and a specular glint.
    ctx.fillStyle = PALETTE.keepersOak;
    ctx.fillRect(844, 378, 138, 52);
    ctx.strokeStyle = PALETTE.maritimeBrass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(913, 404, 9, 0, Math.PI * 2);
    ctx.stroke();
    const glint = 0.5 + 0.5 * Math.sin(time * 1.5);
    ctx.fillStyle = `rgba(243, 210, 122, ${0.35 + glint * 0.45})`;
    ctx.beginPath();
    ctx.arc(910, 400, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lamp-room door: swung ajar with blue-gold stair glow when unlocked.
  if (world.doorUnlocked) {
    const glow = ctx.createLinearGradient(88, 112, 198, 270);
    glow.addColorStop(0, '#2c3a5e');
    glow.addColorStop(1, '#e8a86b');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(88, 270);
    ctx.lineTo(88, 150);
    ctx.quadraticCurveTo(143, 104, 198, 150);
    ctx.lineTo(198, 270);
    ctx.closePath();
    ctx.fill();
    // The door leaf, swung inward to the left.
    ctx.fillStyle = PALETTE.keepersOak;
    ctx.beginPath();
    ctx.moveTo(88, 270);
    ctx.lineTo(88, 150);
    ctx.lineTo(118, 158);
    ctx.lineTo(118, 270);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(243, 210, 122, 0.35)';
    ctx.fillRect(118, 158, 4, 112);
  }

  // Copper oil can on the crate, until Mara picks it up.
  if (!world.oilCanCollected) {
    ctx.save();
    ctx.translate(350, 394);
    ctx.fillStyle = PALETTE.copperShadow;
    ctx.beginPath();
    ctx.ellipse(0, 2, 30, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.copper;
    ctx.beginPath();
    ctx.ellipse(0, -2, 28, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.copperSheen;
    ctx.beginPath();
    ctx.ellipse(-8, -10, 12, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Long brass spout and handle.
    ctx.strokeStyle = PALETTE.maritimeBrass;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(24, -8);
    ctx.lineTo(38, -22);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.copperShadow;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.quadraticCurveTo(-36, -16, -28, -26);
    ctx.stroke();
    ctx.restore();
  }

  // Storm oil lamp on the desk: brass cage, glass dome, oil level, flame.
  ctx.save();
  ctx.translate(1042, 300);
  // Glass dome.
  ctx.fillStyle = 'rgba(243, 234, 216, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -18, 22, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Amber oil level.
  if (world.lampFilled || world.lampLit) {
    ctx.fillStyle = 'rgba(232, 168, 107, 0.85)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-18, -6, 36, 8);
  }
  // Brass cage ribs and base.
  ctx.strokeStyle = PALETTE.maritimeBrass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -18, 22, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.tarnishedBronze;
  ctx.fillRect(-24, 10, 48, 10);
  ctx.fillStyle = PALETTE.maritimeBrass;
  ctx.beginPath();
  ctx.arc(0, -50, 5, 0, Math.PI * 2);
  ctx.fill();
  // Flame, flickering when lit.
  if (world.lampLit) {
    const flick = Math.sin(time * 9) * 2 + Math.sin(time * 23) * 1.2;
    const flameGlow = ctx.createRadialGradient(0, -20, 2, 0, -20, 46);
    flameGlow.addColorStop(0, 'rgba(243, 210, 122, 0.55)');
    flameGlow.addColorStop(1, 'rgba(243, 210, 122, 0)');
    ctx.fillStyle = flameGlow;
    ctx.beginPath();
    ctx.arc(0, -20, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beaconGold;
    ctx.beginPath();
    ctx.moveTo(0, -40 + flick);
    ctx.quadraticCurveTo(9, -24, 4, -12);
    ctx.quadraticCurveTo(0, -6, -4, -12);
    ctx.quadraticCurveTo(-9, -24, 0, -40 + flick);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(0, -32 + flick);
    ctx.quadraticCurveTo(5, -22, 2, -14);
    ctx.quadraticCurveTo(0, -10, -2, -14);
    ctx.quadraticCurveTo(-5, -22, 0, -32 + flick);
    ctx.fill();
  }
  ctx.restore();
}

// Golden hover glow around a hotspot's bounds.
function drawHoverGlow(ctx, spot) {
  ctx.save();
  ctx.strokeStyle = 'rgba(243, 210, 122, 0.9)';
  ctx.lineWidth = 3;
  ctx.shadowColor = PALETTE.beaconGold;
  ctx.shadowBlur = 18;
  roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
  ctx.stroke();
  ctx.restore();
}

// Floating dust motes drifting in the lamplight.
function drawMotes(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(243, 234, 216, 0.5)';
  for (const mote of MOTES) {
    const mx = mote.x + Math.sin(time * 0.3 + mote.p) * 12;
    const my = mote.y + Math.sin(time * 0.2 + mote.p * 2) * 8 - (time * mote.s * 0.2 % 520);
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time + mote.p);
    ctx.beginPath();
    ctx.arc(((mx % 1280) + 1280) % 1280, ((my % 520) + 520) % 520, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPortrait(ctx, speaker, x, y, w, h, time) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#2c3a4e';
  ctx.fill();
  ctx.clip();
  if (speaker === 'Tock') {
    ctx.fillStyle = PALETTE.tockFur;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 + 12, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 12, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 14, y + h / 2 - 24);
    ctx.lineTo(x + w / 2 - 18, y + h / 2 - 40);
    ctx.lineTo(x + w / 2 - 6, y + h / 2 - 28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + 6, y + h / 2 - 28);
    ctx.lineTo(x + w / 2 + 14, y + h / 2 - 42);
    ctx.lineTo(x + w / 2 + 16, y + h / 2 - 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.tockEye;
    ctx.beginPath();
    ctx.arc(x + w / 2 + 5, y + h / 2 - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mara: teal hood of the coat and silver bun.
    ctx.fillStyle = PALETTE.maraCoat;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 + 14, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b48f';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 10, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a8d94';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 16, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w / 2 - 6, y + h / 2 - 30, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.keepersOchre;
    ctx.fillRect(x + w / 2 - 26, y + h / 2 + 22, 52, 7);
  }
  ctx.restore();
  ctx.strokeStyle = PALETTE.maritimeBrass;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
}

function drawDialoguePlaque(ctx, world) {
  const box = UI.dialogue;
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = PALETTE.velvetNavy;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.maritimeBrass;
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.stroke();

  if (!world.dialogue) {
    ctx.fillStyle = PALETTE.fogPewter;
    ctx.font = FONTS.hint;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Click a hotspot, or press Tab to look around the watchroom.', UI.dialogueTextX, box.y + box.h / 2);
    ctx.restore();
    return;
  }
  drawPortrait(ctx, world.dialogue.speaker, UI.portrait.x, UI.portrait.y, UI.portrait.w, UI.portrait.h, world.elapsed);
  ctx.fillStyle = PALETTE.beaconGold;
  ctx.font = FONTS.speaker;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(world.dialogue.speaker.toUpperCase(), UI.dialogueTextX, box.y + 26);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = FONTS.dialogue;
  const lines = wrapText(ctx, world.dialogue.text, box.w - (UI.dialogueTextX - box.x) - 24);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, UI.dialogueTextX, box.y + 52 + i * 26);
  });
  if (world.dialogueQueue.length > 0) {
    ctx.fillStyle = PALETTE.fogPewter;
    ctx.font = FONTS.hint;
    ctx.textAlign = 'right';
    ctx.fillText('Click or Space for more', box.x + box.w - 16, box.y + box.h - 12);
  }
  ctx.restore();
}

function drawInventory(ctx, world) {
  const box = UI.inventory;
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = PALETTE.velvetNavy;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.maritimeBrass;
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.stroke();

  for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
    const sx = UI.slot.firstX + i * (UI.slot.w + UI.slot.gap);
    const sy = UI.slot.y;
    const itemId = world.inventory[i] ?? null;
    const selected = itemId !== null && world.selectedItem === itemId;
    roundRect(ctx, sx, sy, UI.slot.w, UI.slot.h, 8);
    ctx.fillStyle = selected ? 'rgba(201, 151, 59, 0.35)' : 'rgba(84, 98, 122, 0.25)';
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.beaconGold : PALETTE.seaMistSlate;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (itemId) {
      const item = ITEMS[itemId];
      // Mini icon: a brass key or a copper can.
      ctx.save();
      ctx.translate(sx + 28, sy + 33);
      if (itemId === 'key') {
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-6, 0, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(14, 7);
        ctx.moveTo(18, 0);
        ctx.lineTo(18, 7);
        ctx.stroke();
      } else {
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = item.glint;
        ctx.beginPath();
        ctx.ellipse(-4, -4, 5, 3, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.maritimeBrass;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(11, -3);
        ctx.lineTo(18, -10);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = PALETTE.parchment;
      ctx.font = FONTS.inventory;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name, sx + 52, sy + 26);
      ctx.fillStyle = PALETTE.fogPewter;
      ctx.font = FONTS.hint;
      ctx.fillText(selected ? 'Selected' : `Press ${i + 1}`, sx + 52, sy + 46);
    } else {
      ctx.fillStyle = PALETTE.fogPewter;
      ctx.font = FONTS.hint;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Empty', sx + UI.slot.w / 2, sy + UI.slot.h / 2);
    }
  }
  ctx.restore();
}

function drawTooltip(ctx, world) {
  const spot = world.hoveredHotspot ? HOTSPOTS.find((h) => h.id === world.hoveredHotspot) : null;
  if (!spot) return;
  const label = hotspotLabel(world, spot.id);
  ctx.save();
  ctx.font = FONTS.tooltip;
  const tw = ctx.measureText(label).width + 28;
  let tx = Math.max(12, Math.min(1280 - tw - 12, world.hoverX + 16));
  let ty = Math.max(12, world.hoverY - 42);
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = PALETTE.velvetNavy;
  roundRect(ctx, tx, ty, tw, 30, 15);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.beaconGold;
  ctx.lineWidth = 1.5;
  roundRect(ctx, tx, ty, tw, 30, 15);
  ctx.stroke();
  ctx.fillStyle = PALETTE.parchment;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, tx + 14, ty + 16);
  ctx.restore();
}

// The custom cursor: a small painted pointer whose badge says the verb.
function drawCursor(ctx, world) {
  const x = world.mouseX;
  const y = world.mouseY;
  if (x === 0 && y === 0) return; // no pointer yet (touch / screenshot staging sets it)
  ctx.save();
  let verb = null;
  let color = PALETTE.parchment;
  if (world.hoveredHotspot) {
    const kind = hotspotCursor(world, world.hoveredHotspot);
    verb = CURSOR_VERBS[kind] ?? null;
    color = PALETTE.beaconGold;
  } else if (isFloorHover(world)) {
    verb = CURSOR_VERBS.walk;
  }
  // Pointer dot and ring.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.stroke();
  // Verb badge.
  if (verb) {
    ctx.font = FONTS.tooltip;
    const vw = ctx.measureText(verb).width + 20;
    ctx.fillStyle = 'rgba(18, 24, 36, 0.92)';
    roundRect(ctx, x + 14, y - 24, vw, 24, 12);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 14, y - 24, vw, 24, 12);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(verb, x + 24, y - 11);
  }
  // Held-item badge beside the pointer.
  if (world.selectedItem) {
    const item = ITEMS[world.selectedItem];
    ctx.font = FONTS.hint;
    const iw = ctx.measureText(item.short).width + 34;
    ctx.fillStyle = 'rgba(18, 24, 36, 0.92)';
    roundRect(ctx, x + 14, y + 8, iw, 22, 11);
    ctx.fill();
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 14, y + 8, iw, 22, 11);
    ctx.stroke();
    ctx.fillStyle = item.glint;
    ctx.beginPath();
    ctx.arc(x + 24, y + 19, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.short, x + 32, y + 19);
  }
  ctx.restore();
}

function isFloorHover(world) {
  return world.mouseY >= 455 && world.mouseY <= 526;
}

function drawTitle(ctx, world, time) {
  const box = UI.titleBanner;
  ctx.save();
  ctx.globalAlpha = 0.94;
  ctx.fillStyle = PALETTE.velvetNavy;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.maritimeBrass;
  ctx.lineWidth = 2.5;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.beaconGold;
  ctx.lineWidth = 1;
  roundRect(ctx, box.x + 6, box.y + 6, box.w - 12, box.h - 12, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = FONTS.title;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE LAST LIGHTHOUSE', 640, box.y + 40);
  ctx.fillStyle = PALETTE.fogPewter;
  ctx.font = FONTS.hint;
  ctx.fillText('A point-and-click mystery in one stormy watchroom', 640, box.y + 72);
  ctx.restore();

  // Begin Watch button, gently pulsing.
  const btn = UI.beginButton;
  const pulse = 0.75 + 0.25 * Math.sin(time * 2);
  ctx.save();
  ctx.fillStyle = PALETTE.maritimeBrass;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.fillStyle = `rgba(243, 210, 122, ${0.25 + pulse * 0.3})`;
  roundRect(ctx, btn.x + 3, btn.y + 3, btn.w - 6, btn.h - 6, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.abyss;
  ctx.font = FONTS.button;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Begin Watch', 640, btn.y + btn.h / 2 + 1);
  ctx.restore();

  ctx.fillStyle = PALETTE.fogPewter;
  ctx.font = FONTS.hint;
  ctx.textAlign = 'center';
  ctx.fillText('Mouse or keyboard — Tab to look, Enter to act, M for sound', 640, 530);
}

function drawWinRibbon(ctx, world) {
  const box = UI.winRibbon;
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = PALETTE.velvetNavy;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.beaconGold;
  ctx.lineWidth = 2.5;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.beaconGold;
  ctx.font = FONTS.banner;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BEACON LIT — THE SHIP IS SAFE', 640, box.y + box.h / 2 + 1);
  ctx.restore();

  const btn = UI.againButton;
  ctx.save();
  ctx.fillStyle = PALETTE.maritimeBrass;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.abyss;
  ctx.font = FONTS.button;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play Again', 640, btn.y + btn.h / 2 + 1);
  ctx.restore();
  ctx.fillStyle = PALETTE.fogPewter;
  ctx.font = FONTS.hint;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Press Space to play again, or keep looking around the lit room', 640, 517);
}

function drawSoundPill(ctx, world) {
  const pill = UI.soundPill;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = PALETTE.velvetNavy;
  roundRect(ctx, pill.x, pill.y, pill.w, pill.h, 16);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.maritimeBrass;
  ctx.lineWidth = 1.5;
  roundRect(ctx, pill.x, pill.y, pill.w, pill.h, 16);
  ctx.stroke();
  ctx.fillStyle = world.muted ? PALETTE.fogPewter : PALETTE.parchment;
  ctx.font = FONTS.hint;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(world.muted ? 'Sound: Off (M)' : 'Sound: On (M)', pill.x + pill.w / 2, pill.y + pill.h / 2 + 1);
  ctx.restore();
}

// Volumetric beacon beams across the room on a win.
function drawBeaconBeams(ctx, world, time) {
  if (world.screen !== 'win') return;
  ctx.save();
  const sweep = Math.sin(time * 0.5) * 40;
  const beam = ctx.createLinearGradient(1042, 300, 620 + sweep, 222);
  beam.addColorStop(0, 'rgba(243, 210, 122, 0.35)');
  beam.addColorStop(1, 'rgba(243, 210, 122, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(1042, 288);
  ctx.lineTo(620 + sweep, 190);
  ctx.lineTo(620 + sweep, 254);
  ctx.lineTo(1042, 312);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function createRenderer(backgroundCanvas) {
  return {
    background: backgroundCanvas,
    render(ctx, world, time) {
      ctx.clearRect(0, 0, 1280, 720);
      ctx.drawImage(this.background, 0, 0);
      drawWindowSea(ctx, world, time);
      drawDynamicProps(ctx, world, time);
      drawMotes(ctx, time);
      drawTock(ctx, world, time);
      drawMara(ctx, world, time);
      drawBeaconBeams(ctx, world, time);

      // Hover glow over the hotspot under the pointer.
      if (world.hoveredHotspot && world.screen === 'play') {
        const spot = HOTSPOTS.find((h) => h.id === world.hoveredHotspot);
        if (spot) drawHoverGlow(ctx, spot);
      }

      if (world.screen === 'title') drawTitle(ctx, world, time);
      if (world.screen === 'win') drawWinRibbon(ctx, world);
      if (world.screen !== 'title') {
        drawDialoguePlaque(ctx, world);
        drawInventory(ctx, world);
      }
      drawSoundPill(ctx, world);
      if (world.screen === 'play') drawTooltip(ctx, world);
      drawCursor(ctx, world);
    },
  };
}
