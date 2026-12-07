// Painted backgrounds for the three rooms of the harbor. Each painter works at a fixed
// 1280x720 design size; the renderer scales it to the viewport.
import { PALETTE as P, roundRect, glow } from './palette.js';
import { inkLine, shape, hatch, specks, starfield, seeded } from './brush.js';

export const DESIGN = { w: 1280, h: 720 };

function skyAndSea(ctx, lampOn) {
  const g = ctx.createLinearGradient(0, 0, 0, DESIGN.h);
  g.addColorStop(0, P.nightDeep);
  g.addColorStop(0.55, P.night);
  g.addColorStop(1, P.sea);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, DESIGN.w, DESIGN.h);
  starfield(ctx, DESIGN.w, DESIGN.h, 11);

  // Distant horizon and storm swell, drawn as overlapping inked waves.
  const rnd = seeded(21);
  for (let row = 0; row < 5; row++) {
    const y = 470 + row * 52;
    ctx.fillStyle = row % 2 ? P.sea : P.storm;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= DESIGN.w; x += 40) {
      ctx.lineTo(x, y + Math.sin(x / 90 + row) * 8 + (rnd() - 0.5) * 6);
    }
    ctx.lineTo(DESIGN.w, DESIGN.h); ctx.lineTo(0, DESIGN.h); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = row % 2 ? '#1c5566' : '#2a6480';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // The lamp's beam: only drawn once the lamp is lit.
  if (lampOn) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const beam = ctx.createLinearGradient(0, 90, 0, 620);
    beam.addColorStop(0, 'rgba(255,225,150,0.42)');
    beam.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(300, 110); ctx.lineTo(1180, 470);
    ctx.lineTo(1180, 660); ctx.lineTo(300, 150); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// The keeper's room: a lamp-lit interior with a window onto the storm.
export function paintKeeperRoom(ctx, state) {
  skyAndSea(ctx, state.lampLit);

  // Stone floor.
  ctx.fillStyle = P.cliff;
  ctx.fillRect(0, 560, DESIGN.w, 160);
  hatch(ctx, 0, 560, DESIGN.w, 160, '#1b232c', 14, 5);
  inkLine(ctx, 0, 560, DESIGN.w, 560, P.stone, 3, 9);

  // Round window with the storm beyond.
  ctx.save();
  ctx.beginPath(); ctx.arc(965, 250, 150, 0, Math.PI * 2); ctx.clip();
  const wg = ctx.createLinearGradient(0, 100, 0, 400);
  wg.addColorStop(0, P.nightDeep); wg.addColorStop(1, P.storm);
  ctx.fillStyle = wg; ctx.fillRect(815, 100, 300, 300);
  starfield(ctx, 300, 300, 33);
  // A little boat tossing in the window.
  shape(ctx, [[880, 300], [990, 300], [972, 322], [900, 322]], P.boatDark, P.rope, 2, 4);
  inkLine(ctx, 935, 300, 935, 258, P.rope, 2, 4);
  shape(ctx, [[937, 260], [937, 294], [962, 288]], P.inkSoft, null, 0, 4);
  ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = P.cliffLight;
  ctx.beginPath(); ctx.arc(965, 250, 150, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = P.stone;
  ctx.beginPath(); ctx.arc(965, 250, 138, 0, Math.PI * 2); ctx.stroke();
  inkLine(ctx, 965, 100, 965, 400, P.stone, 4, 8);
  inkLine(ctx, 815, 250, 1115, 250, P.stone, 4, 8);

  // The great lamp mechanism on the left, with a visible glass housing.
  ctx.fillStyle = P.cliffLight;
  ctx.fillRect(120, 300, 190, 260);
  hatch(ctx, 120, 300, 190, 260, '#222c36', 12, 6);
  ctx.strokeStyle = P.stone; ctx.lineWidth = 4;
  ctx.strokeRect(120, 300, 190, 260);
  // Glass lantern.
  const lit = state.lampLit;
  if (lit) glow(ctx, 215, 380, 130, 'rgba(255,220,140,0.85)', 'rgba(255,220,140,0)');
  ctx.fillStyle = lit ? P.lampGold : P.lampDim;
  roundRect(ctx, 165, 330, 100, 120, 10); ctx.fill();
  ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 3; ctx.stroke();
  if (lit) { glow(ctx, 215, 390, 42, P.lampCore, 'rgba(255,240,190,0)'); }
  inkLine(ctx, 215, 330, 215, 450, lit ? P.lampCore : P.stone, 2, 12);
  // Gears and crank at the base.
  ctx.fillStyle = P.coatDark;
  for (const gx of [160, 270]) {
    ctx.beginPath(); ctx.arc(gx, 505, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.rope; ctx.lineWidth = 2; ctx.stroke();
  }

  // The keeper's worktable with a chart and a brass key.
  shape(ctx, [[430, 500], [760, 500], [790, 545], [405, 545]], P.boat, P.rope, 3, 15);
  inkLine(ctx, 445, 545, 445, 620, P.boatDark, 12, 3);
  inkLine(ctx, 745, 545, 745, 620, P.boatDark, 12, 3);
  ctx.save();
  ctx.translate(600, 505); ctx.rotate(-0.04);
  ctx.fillStyle = '#d9cba6'; ctx.fillRect(-130, -34, 260, 62);
  ctx.strokeStyle = P.boatDark; ctx.lineWidth = 2; ctx.strokeRect(-130, -34, 260, 62);
  // Chart marks.
  inkLine(ctx, -110, -10, 100, 18, '#8d7c58', 1.5, 6);
  inkLine(ctx, -60, -28, 20, 24, '#8d7c58', 1.5, 7);
  ctx.fillStyle = P.coatDark;
  ctx.beginPath(); ctx.arc(-70, 8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  specks(ctx, 0, 0, DESIGN.w, DESIGN.h, P.inkSoft, 60, 44);
}

// The lantern gallery: the heart of the puzzle, reached after the lamp is lit.
export function paintGallery(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, DESIGN.h);
  g.addColorStop(0, P.nightDeep); g.addColorStop(1, P.storm);
  ctx.fillStyle = g; ctx.fillRect(0, 0, DESIGN.w, DESIGN.h);
  starfield(ctx, DESIGN.w, DESIGN.h, 51);

  // Floor stones and railing.
  ctx.fillStyle = P.cliff; ctx.fillRect(0, 600, DESIGN.w, 120);
  hatch(ctx, 0, 600, DESIGN.w, 120, '#1b232c', 14, 9);
  inkLine(ctx, 0, 600, DESIGN.w, 600, P.stone, 3, 2);
  ctx.strokeStyle = P.stone; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, 520); ctx.lineTo(DESIGN.w, 520); ctx.stroke();
  for (let x = 40; x < DESIGN.w; x += 150) inkLine(ctx, x, 520, x, 600, P.stone, 6, x);

  // The great lens at centre.
  if (state.lampLit) glow(ctx, 640, 300, 270, 'rgba(255,224,150,0.55)', 'rgba(255,224,150,0)');
  ctx.fillStyle = state.lampLit ? 'rgba(255,236,180,0.35)' : 'rgba(120,140,150,0.25)';
  ctx.beginPath(); ctx.ellipse(640, 300, 120, 170, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(640, 300, 120, 170, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = state.lampLit ? P.lampCore : P.stone;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(640, 300, 120 + i * 4, 170 + i * 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (state.lampLit) glow(ctx, 640, 300, 70, P.lampCore, 'rgba(255,240,190,0)');

  // A ship far out at sea, tiny against the swell.
  shape(ctx, [[1020, 470], [1130, 470], [1112, 486], [1038, 486]], P.boatDark, P.rope, 2, 18);
  inkLine(ctx, 1075, 470, 1075, 430, P.rope, 2, 18);
  shape(ctx, [[1077, 432], [1077, 462], [1098, 456]], P.inkSoft, null, 0, 18);

  specks(ctx, 0, 0, DESIGN.w, DESIGN.h, P.inkSoft, 50, 61);
}

// The chart alcove: where the code book and the lost log live.
export function paintChartRoom(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, DESIGN.h);
  g.addColorStop(0, '#101d2c'); g.addColorStop(1, '#1b2b39');
  ctx.fillStyle = g; ctx.fillRect(0, 0, DESIGN.w, DESIGN.h);

  // Wooden shelves.
  for (const sy of [150, 300, 450]) {
    ctx.fillStyle = P.boat; ctx.fillRect(120, sy, 520, 22);
    inkLine(ctx, 120, sy, 640, sy, P.boatDark, 3, sy);
    for (let i = 0; i < 7; i++) {
      const bx = 150 + i * 68, bh = 70 + (i % 3) * 12;
      ctx.fillStyle = [P.coat, '#3b6b6b', P.boatDark, '#7a6234'][i % 4];
      ctx.fillRect(bx, sy - bh, 46, bh);
      ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 1; ctx.strokeRect(bx, sy - bh, 46, bh);
      inkLine(ctx, bx + 8, sy - bh + 18, bx + 38, sy - bh + 18, 'rgba(255,255,255,0.25)', 1, i);
    }
  }
  hatch(ctx, 0, 0, DESIGN.w, DESIGN.h, '#0a1420', 18, 12);

  // A reading desk with an open log book and a lens.
  shape(ctx, [[700, 470], [1180, 470], [1210, 520], [670, 520]], P.boat, P.rope, 3, 27);
  inkLine(ctx, 730, 520, 730, 640, P.boatDark, 14, 3);
  inkLine(ctx, 1140, 520, 1140, 640, P.boatDark, 14, 3);
  ctx.save(); ctx.translate(940, 455); ctx.rotate(-0.03);
  ctx.fillStyle = '#e6dcc0'; ctx.fillRect(-150, -60, 300, 110);
  ctx.strokeStyle = P.boatDark; ctx.lineWidth = 2; ctx.strokeRect(-150, -60, 300, 110);
  inkLine(ctx, 0, -60, 0, 50, P.boatDark, 2, 5);
  for (let i = 0; i < 4; i++) {
    inkLine(ctx, -135, -40 + i * 22, -20, -40 + i * 22, '#9a8b6a', 1.5, i);
    inkLine(ctx, 20, -40 + i * 22, 135, -40 + i * 22, '#9a8b6a', 1.5, i + 9);
  }
  ctx.restore();

  specks(ctx, 0, 0, DESIGN.w, DESIGN.h, P.inkSoft, 45, 71);
}
