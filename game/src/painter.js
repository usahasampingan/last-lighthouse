// The Last Lighthouse — the static watchroom painting.
// One offscreen 1280x720 canvas, painted once per seed with layered
// gouache dabs: granite masonry, the vaulted ceiling, the spiral stair,
// the oak desk, the supply crate and the barometer wall. Everything that
// moves (sea, ship, characters, lamp flame) is drawn over it each frame.

import { PALETTE, WINDOW } from './config.js';
import { createRandom, range } from './random.js';

// Paint one soft-edged brush dab: an ellipse with a jittered rim, the
// basic unit of the gouache look.
function dab(ctx, rng, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, (rng() - 0.5) * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Paint a masonry course: staggered stone blocks with mortar seams and a
// cool highlight on the window-facing edge.
function paintMasonry(ctx, rng, x, y, w, h) {
  const rows = 9;
  const rowH = h / rows;
  for (let r = 0; r < rows; r += 1) {
    const offset = (r % 2) * 34;
    const blockW = 92;
    for (let bx = -1; bx * blockW < w + blockW; bx += 1) {
      const bx0 = x + bx * blockW + offset;
      const by0 = y + r * rowH;
      const tone = range(rng, -8, 10);
      ctx.fillStyle = shade(PALETTE.weatheredGranite, tone);
      ctx.fillRect(bx0 + 2, by0 + 2, blockW - 4, rowH - 4);
      // Brush texture inside each block.
      for (let d = 0; d < 6; d += 1) {
        dab(ctx, rng, bx0 + range(rng, 8, blockW - 8), by0 + range(rng, 6, rowH - 6),
          range(rng, 8, 22), range(rng, 3, 7),
          rng() < 0.5 ? PALETTE.seaMistSlate : PALETTE.graniteShadow, 0.10);
      }
      ctx.fillStyle = 'rgba(232, 168, 107, 0.10)';
      ctx.fillRect(bx0 + 2, by0 + 2, blockW - 4, 3);
    }
    ctx.fillStyle = PALETTE.graniteShadow;
    ctx.fillRect(x, y + r * rowH, w, 2);
  }
}

// Shift a hex colour's lightness by a small amount.
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amount));
  return `rgb(${r},${g},${b})`;
}

// The spiral stair on the left wall: eleven iron-trimmed steps climbing
// from the floor to the landing by the lamp-room door, with a curved rail.
function paintStairs(ctx, rng) {
  ctx.save();
  ctx.strokeStyle = PALETTE.varnishedTimber;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(268, 470);
  ctx.quadraticCurveTo(190, 380, 158, 268);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.tarnishedBronze;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(268, 470);
  ctx.quadraticCurveTo(190, 380, 158, 268);
  ctx.stroke();
  for (let i = 0; i < 11; i += 1) {
    const t = i / 10;
    const sx = 245 - t * 96 + range(rng, -2, 2);
    const sy = 468 - t * 196;
    const sw = 58 - t * 14;
    ctx.fillStyle = i % 2 === 0 ? PALETTE.keepersOak : PALETTE.varnishedTimber;
    ctx.fillRect(sx - sw / 2, sy, sw, 9);
    ctx.fillStyle = 'rgba(243, 210, 122, 0.18)';
    ctx.fillRect(sx - sw / 2, sy, sw, 2);
  }
  ctx.restore();
}

// The keeper's oak desk on the right: top slab, apron, legs, a logbook and
// a quill. The drawer itself is dynamic (it slides open), so only the
// frame is painted here.
function paintDesk(ctx, rng) {
  ctx.save();
  // Legs and shadow.
  ctx.fillStyle = PALETTE.oakDark;
  ctx.fillRect(800, 374, 18, 118);
  ctx.fillRect(1094, 374, 18, 118);
  ctx.fillRect(786, 486, 340, 8);
  // Apron.
  ctx.fillStyle = PALETTE.keepersOak;
  ctx.fillRect(786, 374, 340, 34);
  ctx.fillStyle = PALETTE.tarnishedBronze;
  ctx.fillRect(786, 374, 340, 3);
  // Top slab with a warm varnish sheen.
  ctx.fillStyle = PALETTE.varnishedTimber;
  ctx.fillRect(786, 350, 340, 26);
  for (let d = 0; d < 26; d += 1) {
    dab(ctx, rng, range(rng, 790, 1120), range(rng, 352, 372),
      range(rng, 10, 30), range(rng, 2, 4), PALETTE.keepersOak, 0.16);
  }
  ctx.fillStyle = 'rgba(243, 210, 122, 0.22)';
  ctx.fillRect(786, 350, 340, 3);
  // Logbook and quill on the slab.
  ctx.fillStyle = '#6d3a2a';
  ctx.fillRect(804, 326, 102, 26);
  ctx.fillStyle = '#f3ead8';
  ctx.fillRect(808, 329, 94, 20);
  ctx.strokeStyle = '#8b5b3d';
  ctx.lineWidth = 2;
  for (let l = 0; l < 3; l += 1) {
    ctx.beginPath();
    ctx.moveTo(814, 335 + l * 5);
    ctx.lineTo(896, 335 + l * 5);
    ctx.stroke();
  }
  ctx.strokeStyle = '#e8e0cc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(928, 344);
  ctx.quadraticCurveTo(946, 330, 962, 326);
  ctx.stroke();
  ctx.restore();
}

// Supply crate under the oil can, barometer and coiled rope on the right wall.
function paintProps(ctx, rng) {
  ctx.save();
  // Crate.
  ctx.fillStyle = PALETTE.keepersOak;
  ctx.fillRect(296, 422, 108, 72);
  ctx.fillStyle = PALETTE.oakDark;
  ctx.fillRect(296, 422, 108, 6);
  ctx.fillRect(296, 488, 108, 6);
  ctx.fillStyle = PALETTE.varnishedTimber;
  ctx.fillRect(296, 452, 108, 5);
  for (let d = 0; d < 12; d += 1) {
    dab(ctx, rng, range(rng, 300, 400), range(rng, 428, 488),
      range(rng, 6, 16), range(rng, 2, 4), PALETTE.oakDark, 0.2);
  }
  // Barometer: brass ring, pale face, needle.
  ctx.beginPath();
  ctx.arc(1180, 170, 34, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.maritimeBrass;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1180, 170, 28, 0, Math.PI * 2);
  ctx.fillStyle = '#efe6cf';
  ctx.fill();
  ctx.strokeStyle = PALETTE.graniteShadow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1180, 170);
  ctx.lineTo(1194, 152);
  ctx.stroke();
  ctx.fillStyle = PALETTE.graniteShadow;
  ctx.beginPath();
  ctx.arc(1180, 170, 3, 0, Math.PI * 2);
  ctx.fill();
  // Coiled rope hanging below the barometer.
  ctx.strokeStyle = '#a8845a';
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(1180, 226 + i * 16, 26 - i * 3, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// The round sea window's stone frame and sill; the sky and sea inside the
// glass are animated and drawn every frame by the renderer.
function paintWindowFrame(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(WINDOW.cx, WINDOW.cy, WINDOW.rOuter, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.seaMistSlate;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(WINDOW.cx, WINDOW.cy, WINDOW.rOuter - 10, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.graniteShadow;
  ctx.fill();
  // Sill the cat sits on.
  ctx.fillStyle = PALETTE.seaMistSlate;
  ctx.fillRect(486, 330, 268, 16);
  ctx.fillStyle = 'rgba(243, 210, 122, 0.20)';
  ctx.fillRect(486, 330, 268, 3);
  // The stone mullion cross is drawn by the renderer AFTER the animated
  // sea, or the waves would paint straight over it.
  ctx.restore();
}

// The lamp-room door, closed: arched oak planks, iron bands, brass padlock.
// When unlocked the renderer draws it swung ajar over this painting.
function paintDoor(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(88, 270);
  ctx.lineTo(88, 150);
  ctx.quadraticCurveTo(143, 104, 198, 150);
  ctx.lineTo(198, 270);
  ctx.closePath();
  ctx.fillStyle = PALETTE.keepersOak;
  ctx.fill();
  ctx.strokeStyle = PALETTE.oakDark;
  ctx.lineWidth = 3;
  for (let p = 0; p < 4; p += 1) {
    const px = 104 + p * 28;
    ctx.beginPath();
    ctx.moveTo(px, 128);
    ctx.lineTo(px, 270);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.graniteShadow;
  ctx.fillRect(88, 150, 110, 10);
  ctx.fillRect(88, 218, 110, 10);
  // Brass padlock.
  ctx.fillStyle = PALETTE.maritimeBrass;
  ctx.fillRect(168, 192, 26, 24);
  ctx.strokeStyle = PALETTE.maritimeBrass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(181, 192, 10, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.beaconGold;
  ctx.beginPath();
  ctx.arc(181, 204, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Flagstone floor: large slabs with warm lamp-light pooling near the desk.
function paintFloor(ctx, rng) {
  ctx.save();
  ctx.fillStyle = '#2a3145';
  ctx.fillRect(0, 455, 1280, 71);
  for (let r = 0; r < 2; r += 1) {
    const offset = r % 2 ? 60 : 0;
    for (let s = -1; s < 12; s += 1) {
      const sx = s * 120 + offset;
      const sy = 455 + r * 35;
      ctx.fillStyle = shade(PALETTE.weatheredGranite, range(rng, -6, 8));
      ctx.fillRect(sx + 2, sy + 2, 116, 31);
      for (let d = 0; d < 5; d += 1) {
        dab(ctx, rng, sx + range(rng, 8, 112), sy + range(rng, 6, 28),
          range(rng, 6, 18), range(rng, 2, 5), PALETTE.graniteShadow, 0.12);
      }
    }
  }
  // Warm pool of lamplight on the stones.
  const glow = ctx.createRadialGradient(1010, 470, 10, 1010, 470, 180);
  glow.addColorStop(0, 'rgba(232, 168, 107, 0.20)');
  glow.addColorStop(1, 'rgba(232, 168, 107, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(830, 400, 360, 126);
  ctx.restore();
}

// A fine linen canvas grain over the whole painting.
function paintGrain(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 2600; i += 1) {
    const x = rng() * 1280;
    const y = rng() * 526;
    ctx.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  ctx.restore();
}

// Build the whole static background once for a seed. Returns a canvas the
// renderer blits every frame; `document` is only touched here, never in
// the pure world logic.
export function paintBackground(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  const rng = createRandom(seed);

  // Back wall and vaulted ceiling ribs.
  ctx.fillStyle = PALETTE.weatheredGranite;
  ctx.fillRect(0, 0, 1280, 455);
  paintMasonry(ctx, rng, 0, 0, 1280, 455);
  ctx.fillStyle = 'rgba(10, 13, 20, 0.28)';
  ctx.fillRect(0, 0, 1280, 60);
  for (let i = 0; i < 5; i += 1) {
    const rx = 120 + i * 260;
    ctx.fillStyle = 'rgba(34, 41, 56, 0.5)';
    ctx.beginPath();
    ctx.ellipse(rx, 0, 26, 120, 0, 0, Math.PI);
    ctx.fill();
  }

  paintDoor(ctx);
  paintStairs(ctx, rng);
  paintWindowFrame(ctx);
  paintDesk(ctx, rng);
  paintProps(ctx, rng);
  paintFloor(ctx, rng);
  paintGrain(ctx, rng);
  return canvas;
}
