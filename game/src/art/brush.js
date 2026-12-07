// A tiny deterministic brush: hand-drawn-looking strokes without any external asset.
// Every scene is painted from code, so the game loads nothing over the network.

export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// A slightly wobbly line, as if drawn by hand on paper.
export function inkLine(ctx, x1, y1, x2, y2, color, width = 2, seed = 1) {
  const rnd = seeded(seed);
  const steps = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 24));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const jitter = (rnd() - 0.5) * width * 1.6;
    ctx.lineTo(x1 + (x2 - x1) * t + jitter, y1 + (y2 - y1) * t - jitter);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// A filled polygon with a soft hand-inked outline.
export function shape(ctx, points, fill, stroke = null, width = 2, seed = 1) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) inkLine(ctx, points[0][0], points[0][1], points[points.length - 1][0], points[points.length - 1][1], stroke, width, seed);
}

// Slanted hatching gives the flat colours a printed, illustrative feel.
export function hatch(ctx, x, y, w, h, color, gap = 9, seed = 2) {
  const rnd = seeded(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = color; ctx.lineWidth = 1;
  for (let i = -h; i < w; i += gap) {
    const j = (rnd() - 0.5) * 3;
    ctx.beginPath(); ctx.moveTo(x + i + j, y + h); ctx.lineTo(x + i + h + j, y); ctx.stroke();
  }
  ctx.restore();
}

// Warm noise specks: salt spray, dust in the lamp room.
export function specks(ctx, x, y, w, h, color, count = 40, seed = 7) {
  const rnd = seeded(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    const r = 0.5 + rnd() * 1.4;
    ctx.globalAlpha = 0.15 + rnd() * 0.5;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function starfield(ctx, w, h, seed = 3) {
  const rnd = seeded(seed);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w, y = rnd() * h * 0.6;
    const r = rnd() * 1.3;
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.fillStyle = '#dfe8ee';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
