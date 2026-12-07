// The apprentice keeper, drawn as a strong silhouette with a coat that reads at thumbnail size.
import { PALETTE as P } from './palette.js';
import { shape, inkLine } from './brush.js';

export function paintKeeper(ctx, x, y, scale = 1, mood = 'idle') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Shadow on the floor.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 4, 70, 14, 0, 0, Math.PI * 2); ctx.fill();

  // Coat: a flared triangular silhouette.
  shape(ctx, [[-42, -180], [42, -180], [58, -20], [-58, -20]], P.coat, P.coatDark, 3, 4);
  shape(ctx, [[-58, -20], [58, -20], [50, 0], [-50, 0]], P.coatDark, null, 0, 4);
  // Coat front seam and buttons.
  inkLine(ctx, 0, -180, 0, -20, P.coatDark, 3, 6);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = P.lampGold;
    ctx.beginPath(); ctx.arc(10, -140 + i * 40, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Arms; one raised when the lamp is being tended.
  const raised = mood === 'work';
  if (raised) {
    shape(ctx, [[38, -170], [62, -230], [78, -220], [54, -150]], P.coat, P.coatDark, 2, 7);
  } else {
    shape(ctx, [[38, -170], [60, -90], [46, -84], [28, -160]], P.coat, P.coatDark, 2, 7);
  }
  shape(ctx, [[-38, -170], [-58, -96], [-44, -90], [-26, -160]], P.coat, P.coatDark, 2, 8);

  // Head and a wool cap.
  ctx.fillStyle = P.skin;
  ctx.beginPath(); ctx.arc(0, -210, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.coatDark; ctx.lineWidth = 2; ctx.stroke();
  shape(ctx, [[-34, -228], [34, -228], [26, -250], [-26, -250]], '#3a4a55', P.inkSoft, 2, 9);
  inkLine(ctx, -34, -228, 40, -234, '#3a4a55', 8, 9);
  // A simple face: eyes and, when working, a determined brow.
  ctx.fillStyle = P.ink;
  ctx.beginPath(); ctx.arc(-10, -212, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -212, 2.6, 0, Math.PI * 2); ctx.fill();
  if (mood === 'work') inkLine(ctx, -16, -222, 16, -222, P.coatDark, 2, 3);

  ctx.restore();
}
