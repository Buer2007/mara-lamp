// The harbour's colour voice: deep indigo night, salt-worn teal, and the amber of a lamp being lit.
export const PALETTE = Object.freeze({
  night: '#0d1b2a',
  nightDeep: '#07111c',
  storm: '#152a3d',
  sea: '#123a4d',
  seaFoam: '#2b7a84',
  cliff: '#26303b',
  cliffLight: '#3b4753',
  stone: '#5b6672',
  lampGold: '#ffcf6b',
  lampCore: '#fff3c4',
  lampDim: '#7a6234',
  ink: '#f3ead7',
  inkSoft: '#c9c0ae',
  skin: '#d9a377',
  coat: '#8c3b3b',
  coatDark: '#5e2727',
  boat: '#6b4b32',
  boatDark: '#3e2c1d',
  rope: '#b89b6a',
  glass: '#9fd5d8',
});

// Small helpers shared by every scene painter.
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function glow(ctx, x, y, radius, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}
