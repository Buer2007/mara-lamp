// The visible interface: a scene canvas, three hotspots that look usable, a dialogue line,
// and an inventory strip that shows up to two objects. The cursor changes over hotspots.
import { PALETTE as P, roundRect } from './art/palette.js';
import { DESIGN } from './art/scenery.js';
import { paintKeeperRoom, paintGallery, paintChartRoom } from './art/scenery.js';
import { paintKeeper } from './art/character.js';
import { SCENES, gullLine, LINES } from './story.js';

export const HOTSPOTS = {
  [SCENES.KEEPER]: [
    { id: 'look-window', x: 965, y: 250, r: 130, label: 'The storm window', verb: 'Watch the glass' },
    { id: 'look-lamp', x: 215, y: 390, r: 105, label: 'The cold lantern', verb: 'Inspect the lantern' },
    { id: 'look-table', x: 600, y: 500, r: 130, label: 'Mara\'s chart', verb: 'Read the chart' },
  ],
  [SCENES.GALLERY]: [
    { id: 'ignite-lens', x: 640, y: 300, r: 170, label: 'The great lens', verb: 'Turn the lens to the sea' },
    { id: 'look-window', x: 1080, y: 450, r: 90, label: 'The lost boat', verb: 'Watch the boat' },
    { id: 'go-keeper', x: 120, y: 620, r: 80, label: 'Down the ladder', verb: 'Climb down' },
  ],
  [SCENES.CHART]: [
    { id: 'read-log', x: 940, y: 440, r: 150, label: 'The open log', verb: 'Read Mara\'s log' },
    { id: 'take-crust', x: 770, y: 250, r: 70, label: 'A drawer of hardtack', verb: 'Search the drawer' },
    { id: 'go-keeper', x: 120, y: 620, r: 80, label: 'Back to the lamp room', verb: 'Go back' },
  ],
};

// The always-on action buttons make the three key choices unmistakable in a screenshot.
export function actionsFor(state) {
  if (state.scene === SCENES.KEEPER) {
    return [
      { id: state.gullFed ? 'look-clock' : 'feed-gull', label: state.gullFed ? 'Read the clock' : 'Feed the gull' },
      { id: 'take-oil', label: 'Take oil can' },
      { id: 'take-match', label: 'Take storm match' },
      { id: state.lampLit ? 'go-gallery' : 'light-lamp', label: state.lampLit ? 'Climb to gallery' : 'Light the lamp' },
    ];
  }
  if (state.scene === SCENES.GALLERY) {
    return [{ id: 'ignite-lens', label: 'Turn the lens to the sea' }, { id: 'go-keeper', label: 'Climb down' }];
  }
  return [
    { id: state.hasLog ? 'go-keeper' : 'read-log', label: state.hasLog ? 'Go back' : 'Read the log' },
    { id: 'take-crust', label: 'Search the drawer' },
  ];
}

function paintScene(ctx, state, time) {
  if (state.scene === SCENES.GALLERY) paintGallery(ctx, state);
  else if (state.scene === SCENES.CHART) paintChartRoom(ctx, state);
  else paintKeeperRoom(ctx, state);

  // The character, always present in the keeper room; a silhouette in the others.
  if (state.scene === SCENES.KEEPER) {
    paintKeeper(ctx, 330, 565, 1.15, state.lampLit ? 'work' : 'idle');
  } else if (state.scene === SCENES.GALLERY) {
    paintKeeper(ctx, 240, 610, 0.9, state.lampLit ? 'work' : 'idle');
  } else {
    paintKeeper(ctx, 560, 610, 0.92, 'idle');
  }

  // Hotspot hints: soft rings that say "this answers back" without a UI chrome look.
  for (const h of HOTSPOTS[state.scene]) {
    const pulse = 0.5 + 0.5 * Math.sin(time / 600 + h.x);
    ctx.strokeStyle = `rgba(255,207,107,${0.18 + pulse * 0.22})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.8, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  // The gull, perched at the window once fed: the NPC that remembers.
  if (state.gullFed && state.scene === SCENES.KEEPER) {
    ctx.fillStyle = '#e8e4d8';
    ctx.beginPath(); ctx.ellipse(965, 118, 20, 12, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9aa0a0'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = P.lampGold;
    ctx.beginPath(); ctx.moveTo(985, 116); ctx.lineTo(996, 120); ctx.lineTo(985, 122); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(978, 114, 2, 0, Math.PI * 2); ctx.fill();
  }

  // A dialogue line, as a painted ribbon of text at the bottom of the scene.
  const text = state.won ? LINES.win : (state.dialogue || gullLine(state));
  ctx.save();
  ctx.fillStyle = 'rgba(9,18,28,0.82)';
  roundRect(ctx, 60, 596, 1160, 92, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,107,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = P.lampGold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('MARA\'S LAMP  ·  A HARBOR TALE', 84, 622);
  ctx.fillStyle = P.ink;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, text, 84, 650, 1110, 24, 2);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '', n = 0;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + n * lineHeight);
      line = w; n++;
      if (n >= maxLines) return;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y + n * lineHeight);
}

// The inventory strip: two slots, always visible, filled as objects are found.
function paintInventory(ctx, state) {
  const slots = [state.items[0] || null, state.items[1] || null];
  const baseY = 24;
  slots.forEach((item, i) => {
    const x = 24 + i * 118;
    ctx.fillStyle = 'rgba(9,18,28,0.7)';
    roundRect(ctx, x, baseY, 106, 60, 8); ctx.fill();
    ctx.strokeStyle = item ? P.lampGold : 'rgba(243,234,215,0.3)';
    ctx.lineWidth = 1.5; ctx.stroke();
    if (!item) {
      ctx.fillStyle = 'rgba(243,234,215,0.35)';
      ctx.font = '12px Georgia, serif';
      ctx.fillText('empty', x + 34, baseY + 36);
      return;
    }
    const icon = { 'oil-can': '⚗', 'storm-match': '✦', 'torn-log': '✎' }[item] || '◆';
    ctx.fillStyle = P.lampGold;
    ctx.font = '26px Georgia, serif';
    ctx.fillText(icon, x + 12, baseY + 40);
    ctx.fillStyle = P.ink;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(item.replace('-', ' '), x + 44, baseY + 36);
  });
  // Also show the key, which is not carried in the strip but unlocks the ladder.
  if (state.hasKey) {
    ctx.fillStyle = 'rgba(9,18,28,0.7)';
    roundRect(ctx, 260, baseY, 150, 60, 8); ctx.fill();
    ctx.strokeStyle = P.lampGold; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = P.lampGold; ctx.font = '24px Georgia, serif';
    ctx.fillText('⚿', 272, baseY + 40);
    ctx.fillStyle = P.ink; ctx.font = '12px Georgia, serif';
    ctx.fillText('brass key', 302, baseY + 36);
  }
}

export function render(ctx, state, time, hover) {
  ctx.save();
  const s = Math.min(ctx.canvas.width / DESIGN.w, ctx.canvas.height / DESIGN.h);
  ctx.translate((ctx.canvas.width - DESIGN.w * s) / 2, (ctx.canvas.height - DESIGN.h * s) / 2);
  ctx.scale(s, s);
  paintScene(ctx, state, time);
  paintInventory(ctx, state);
  // The cursor says what answers back.
  if (hover) {
    ctx.fillStyle = 'rgba(255,207,107,0.16)';
    roundRect(ctx, hover.x - hover.r, hover.y - hover.r, hover.r * 2, hover.r * 2, 16);
    ctx.fill();
  }
  ctx.restore();
}
