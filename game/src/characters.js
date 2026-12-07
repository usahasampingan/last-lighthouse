// The Last Lighthouse — articulated painters for Mara and Tock.
// Both are drawn from simple shapes with rim light and a little motion:
// Mara's coat and scarf sway as she walks, Tock breathes, blinks, waves
// his tail, and turns his head toward the desk drawer when he hints.

import { PALETTE } from './config.js';

// Mara, the aging keeper: tall flared teal oilskin coat, trailing ochre
// scarf, silver-streaked bun, sea boots. Drawn standing at (x, y) where y
// is the floor under her boots; she is about 154 px tall.
export function drawMara(ctx, world, time) {
  const x = world.maraX;
  const y = world.maraY;
  const facing = world.facing;
  const walking = world.walking && world.walkTarget !== null;
  const stride = walking ? Math.sin(time * 11) * 7 : 0;
  const sway = walking ? Math.sin(time * 11) * 0.06 : Math.sin(time * 1.4) * 0.02;
  const scarfWave = Math.sin(time * 2.2 + 1) * 4;

  ctx.save();
  ctx.translate(x, y);

  // Shadow on the flagstones.
  ctx.fillStyle = 'rgba(10, 13, 20, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots.
  ctx.fillStyle = PALETTE.maraBoots;
  ctx.fillRect(-14 + stride * 0.6, -14, 11, 14);
  ctx.fillRect(4 - stride * 0.6, -14, 11, 14);

  // Flared oilskin coat, rim-lit on the window side.
  ctx.beginPath();
  ctx.moveTo(-13, -108);
  ctx.quadraticCurveTo(-26, -60, -24, -12);
  ctx.lineTo(24, -12);
  ctx.quadraticCurveTo(26, -60, 13, -108);
  ctx.closePath();
  ctx.fillStyle = PALETTE.maraCoat;
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 168, 107, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, -108);
  ctx.quadraticCurveTo(-26, -60, -24, -12);
  ctx.stroke();
  // A fainter rim on the far edge so her silhouette reads from both sides.
  ctx.strokeStyle = 'rgba(232, 168, 107, 0.28)';
  ctx.beginPath();
  ctx.moveTo(13, -108);
  ctx.quadraticCurveTo(26, -60, 24, -12);
  ctx.stroke();
  // Coat hem and buttons.
  ctx.fillStyle = 'rgba(10, 13, 20, 0.35)';
  ctx.fillRect(-24, -18, 48, 6);
  ctx.fillStyle = PALETTE.maritimeBrass;
  for (let b = 0; b < 3; b += 1) {
    ctx.beginPath();
    ctx.arc(0, -92 + b * 16, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arms: one hangs, one swings with the stride.
  ctx.strokeStyle = PALETTE.maraCoat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -96);
  ctx.quadraticCurveTo(-20 - stride * 0.5, -70, -17, -46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -96);
  ctx.quadraticCurveTo(20 + stride * 0.5, -70, 17, -46);
  ctx.stroke();

  // Trailing ochre scarf, waving behind her.
  ctx.save();
  ctx.rotate(sway * 2 - 0.12);
  ctx.fillStyle = PALETTE.keepersOchre;
  ctx.beginPath();
  ctx.moveTo(-8, -104);
  ctx.quadraticCurveTo(-30 - facing * 6, -96 + scarfWave, -44, -84 + scarfWave * 1.6);
  ctx.lineTo(-40, -74 + scarfWave);
  ctx.quadraticCurveTo(-22, -84, -4, -94);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Head, silver-streaked bun, weathered face.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(0, -126, 15, 0, Math.PI * 2);
  ctx.fill();
  // Hair and bun.
  ctx.fillStyle = '#8a8d94';
  ctx.beginPath();
  ctx.arc(0, -130, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-facing * 4, -142, 7, 0, Math.PI * 2);
  ctx.fill();
  // Eye and a hint of a lined cheek, facing the walk direction.
  ctx.fillStyle = '#1a1d24';
  ctx.beginPath();
  ctx.arc(facing * 6, -126, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(26, 29, 36, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(facing * 2, -116);
  ctx.lineTo(facing * 9, -116);
  ctx.stroke();

  ctx.restore();
}

// Tock, the one-eyed charcoal cat on the windowsill. Anchor is the sill
// position; he sits about 60 px tall with a curled tail and a crimson
// collar. `time` drives breathing, blinking and tail sway.
export function drawTock(ctx, world, time) {
  const x = 510;
  const y = 336;
  const glancing = world.glanceDrawerTimer > 0;
  const blink = (time % 3.7) < 0.12;
  const breathe = Math.sin(time * 1.8) * 1.5;
  const tailSway = Math.sin(time * 1.6) * 5;

  ctx.save();
  ctx.translate(x, y);

  // Curled tail, waving gently.
  ctx.strokeStyle = PALETTE.tockFur;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.quadraticCurveTo(34, -2 + tailSway * 0.4, 30, -22 + tailSway);
  ctx.quadraticCurveTo(28, -34, 20, -30);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.tockRim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.quadraticCurveTo(34, -2 + tailSway * 0.4, 30, -22 + tailSway);
  ctx.stroke();

  // Seated body, breathing.
  ctx.fillStyle = PALETTE.tockFur;
  ctx.beginPath();
  ctx.ellipse(0, -18 + breathe * 0.3, 20, 22 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  // Slate rim light on the window side.
  ctx.strokeStyle = PALETTE.tockRim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -18 + breathe * 0.3, 20, 22 + breathe, 0, -Math.PI * 0.7, Math.PI * 0.15);
  ctx.stroke();

  // Head, turning toward the drawer while glancing.
  const headX = glancing ? 8 : 0;
  const headY = -46;
  ctx.beginPath();
  ctx.arc(headX, headY, 13, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.tockFur;
  ctx.fill();
  // Ears: the left one notched.
  ctx.beginPath();
  ctx.moveTo(headX - 10, headY - 8);
  ctx.lineTo(headX - 13, headY - 20);
  ctx.lineTo(headX - 4, headY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.tockRim;
  ctx.beginPath();
  ctx.moveTo(headX - 10, headY - 12);
  ctx.lineTo(headX - 11, headY - 17);
  ctx.lineTo(headX - 7, headY - 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.tockFur;
  ctx.beginPath();
  ctx.moveTo(headX + 4, headY - 12);
  ctx.lineTo(headX + 10, headY - 22);
  ctx.lineTo(headX + 12, headY - 9);
  ctx.closePath();
  ctx.fill();

  // The single glowing amber eye (closed to a slit while blinking).
  if (blink) {
    ctx.strokeStyle = PALETTE.tockEye;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(headX + (glancing ? 4 : 2), headY - 1);
    ctx.lineTo(headX + (glancing ? 10 : 8), headY - 1);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.tockEye;
    ctx.beginPath();
    ctx.ellipse(headX + (glancing ? 7 : 5), headY - 1, 3.4, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1d24';
    ctx.beginPath();
    ctx.ellipse(headX + (glancing ? 7 : 5), headY - 1, 1.4, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(243, 210, 122, 0.35)';
    ctx.beginPath();
    ctx.arc(headX + (glancing ? 7 : 5), headY - 1, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crimson collar with a brass tag.
  ctx.strokeStyle = '#8e2f2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(headX, headY + 11, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = PALETTE.tockEye;
  ctx.beginPath();
  ctx.arc(headX, headY + 21, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
