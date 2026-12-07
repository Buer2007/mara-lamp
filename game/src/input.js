// Pointer and keyboard input. Every hotspot is reachable by click; the action
// buttons are also numbered so the game is playable from the keyboard.
import { HOTSPOTS, actionsFor } from './ui.js';
import { evaluateAction } from './story.js';

export function attachInput(canvas, getState, apply, refreshButtons) {
  let hover = null;

  function toDesign(ev) {
    const rect = canvas.getBoundingClientRect();
    const s = Math.min(rect.width / 1280, rect.height / 720);
    return {
      x: (ev.clientX - rect.left - (rect.width - 1280 * s) / 2) / s,
      y: (ev.clientY - rect.top - (rect.height - 720 * s) / 2) / s,
    };
  }

  function hotspotAt(p) {
    for (const h of HOTSPOTS[getState().scene]) {
      if (Math.hypot(p.x - h.x, p.y - h.y) < h.r) return h;
    }
    return null;
  }

  canvas.addEventListener('mousemove', (ev) => {
    const h = hotspotAt(toDesign(ev));
    hover = h ? { x: h.x, y: h.y, r: h.r } : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', () => { hover = null; });

  canvas.addEventListener('click', (ev) => {
    const h = hotspotAt(toDesign(ev));
    if (!h) return;
    apply(evaluateAction(h.id, getState()));
    refreshButtons();
  });

  window.addEventListener('keydown', (ev) => {
    const actions = actionsFor(getState());
    const n = parseInt(ev.key, 10);
    if (n >= 1 && n <= actions.length) {
      apply(evaluateAction(actions[n - 1].id, getState()));
      refreshButtons();
    }
  });

  return () => hover;
}
