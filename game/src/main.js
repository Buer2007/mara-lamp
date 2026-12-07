// Entry point: create the state, wire the canvas and the action strip, run the paint loop.
import { initialState } from './story.js';
import { render, actionsFor } from './ui.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const actionsEl = document.getElementById('actions');
const statusEl = document.getElementById('status');

let state = initialState();

// ?shot=... fixes the frame for screenshots, taken by the maker in a real browser.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'chart') {
  state = {
    ...state, scene: 'chart', hasLog: false, crustTaken: false,
    dialogue: 'You take the torn log. In Mara\'s hand: "The lamp only answers the hour the tide turned. The window knows it. Feed the gull and it will show you."',
  };
} else if (shot === 'gallery') {
  state = {
    ...state, scene: 'gallery', lampLit: true, items: ['oil-can', 'storm-match'], hasKey: true, ladderOpen: true,
    dialogue: 'The lantern turns over a slow amber breath. Somewhere outside, a bell answers.',
  };
} else if (shot === 'win') {
  state = {
    ...state, scene: 'gallery', lampLit: true, won: true, items: ['oil-can', 'storm-match'], hasKey: true, ladderOpen: true,
  };
} else if (shot === 'fed') {
  state = {
    ...state, gullFed: true, crustTaken: false, items: ['oil-can', 'storm-match'], hasKey: false,
    dialogue: 'You crumble the crust against the glass. The gull takes it, then turns its head to the window clock — as if it knew you would ask.',
  };
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function apply(result) {
  state = { ...state, ...result.state, dialogue: result.say };
  statusEl.textContent = result.say;
}

function refreshButtons() {
  const actions = actionsFor(state);
  actionsEl.innerHTML = '';
  actions.forEach((a, i) => {
    const b = document.createElement('button');
    b.className = 'action';
    b.innerHTML = `<span class="key">${i + 1}</span><span>${a.label}</span>`;
    b.addEventListener('click', () => {
      // reuse the same dispatcher the canvas and keyboard use
      window.__dispatch(a.id);
    });
    actionsEl.appendChild(b);
  });
  document.getElementById('scene-name').textContent =
    state.scene === 'keeper' ? 'THE KEEPER\'S ROOM' : state.scene === 'gallery' ? 'THE LANTERN GALLERY' : 'THE CHART ALCOVE';
}

window.__dispatch = (id) => {
  import('./story.js').then(({ evaluateAction }) => {
    apply(evaluateAction(id, state));
    refreshButtons();
  });
};

const getHover = attachInput(canvas, () => state, apply, refreshButtons);
refreshButtons();

function frame(t) {
  render(ctx, state, t, getHover());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
