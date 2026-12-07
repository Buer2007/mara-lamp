// The story of Lumen Harbor. The puzzle is solved by *reading*, not by trying every combination:
// the old keeper's log says the lamp answers to "the hour the tide turned", and the window clock
// shows that hour only when you look at it. The gull remembers whether you fed it earlier.

export const SCENES = Object.freeze({
  KEEPER: 'keeper',
  GALLERY: 'gallery',
  CHART: 'chart',
});

export const ITEMS = Object.freeze({
  KEY: 'brass-key',
  OIL: 'oil-can',
  LOG: 'torn-log',
  MATCH: 'storm-match',
});

// Each line is written to sound like a person, not a tutorial.
export const LINES = Object.freeze({
  intro: [
    'The storm has been blowing since supper. Old Mara left you the lamp and one instruction: "Make it speak before the third bell."',
    'Three things in this room are not where she left them. Look closely.',
  ],
  keeperWindow: 'Through the glass: a boat with no running lights, drifting toward the teeth of the point.',
  keeperWindowFed: 'The gull wheels once above the glass, then settles. It has had your crust; it watches with you.',
  keeperLamp: 'The great lantern is cold. A brass key is missing from the crank, and the oil can sits empty.',
  keeperLampLit: 'The lantern turns over a slow amber breath. Somewhere outside, a bell answers.',
  keeperTable: 'Mara\'s chart is pinned flat. A line is scratched under the hour of the turning tide.',
  ladderLocked: 'The ladder to the gallery is chained. The lock is small, but the key is nowhere in this room.',
  ladderOpen: 'The chain falls away. The gallery is above you, and the sea is very loud.',
  noOil: 'The wick is dry as a bone. Oil first, then fire.',
  noFire: 'Oil, yes — but a wick does not light itself. You need a flame.',
  galleryLit: 'The lens catches the flame and throws it out across the water. The dark boat turns, slowly, toward the light.',
  galleryDark: 'The lens is a cold eye. Without the lantern behind it, it sees nothing.',
  chartShelf: 'Books of tide tables, salt-stiff. Mara wrote in the margins of one of them.',
  chartLogFound: 'You take the torn log. In Mara\'s hand: "The lamp only answers the hour the tide turned. The window knows it. Feed the gull and it will show you."',
  chartLogNeedGull: 'The margin says: "Feed the gull and it will show you the hour." You have nothing to feed it.',
  gullNoCrust: 'A gull taps at the glass, hungry. Its eyes are bright with something like impatience.',
  gullFed: 'You crumble the crust against the glass. The gull takes it, then turns its head to the window clock — as if it knew you would ask.',
  clockHour: 'The window clock reads 9 — the hour the tide turned, the hour Mara underlined. The brass key hangs behind the clock face, where only a watching gull would look.',
  clockWrong: 'The clock reads 4. Mara underlined a different hour. The key does not move.',
  keyGot: 'The brass key. Cold, and worn smooth by Mara\'s hand.',
  oilGot: 'A can of lamp oil, left half full in the cupboard.',
  matchGot: 'A storm match in a glass jar, still dry. One strike only.',
  fedAlready: 'The gull is perched on the rail now, digesting. It has told you all it knows.',
  alreadyLit: 'The lamp is lit. The boat is turning. There is nothing left to do but watch.',
  noCrust: 'Nothing edible in the room. Mara kept hardtack in the chart alcove, in the desk drawer.',
  crustGot: 'A piece of hardtack. The gull will like this more than you will.',
  drawerEmpty: 'The drawer is empty now.',
  win: 'The boat rights itself and runs before the wind, its lamps still dark but its bow aimed true. You hear Mara\'s old bell ring once — not from the tower, but from somewhere in the story of this place.',
});

// The NPC is a gull with a memory. It changes what it says and where it looks
// depending on whether you fed it, and it never forgets.
export function gullLine(state) {
  if (state.gullFed) return LINES.gullFed;
  if (state.crustTaken) return 'The gull follows the crust in your hand, head cocked. It knows you have something.';
  return LINES.gullNoCrust;
}

// The one true solution path. The clues are in story text, so a player who reads wins.
export function evaluateAction(action, state) {
  switch (action) {
    case 'look-window':
      return { say: state.gullFed ? LINES.keeperWindowFed : LINES.keeperWindow, state: {} };
    case 'look-lamp':
      return { say: state.lampLit ? LINES.keeperLampLit : LINES.keeperLamp, state: {} };
    case 'look-table':
      return { say: LINES.keeperTable, state: {} };
    case 'take-key':
      if (state.lampLit) return { say: LINES.alreadyLit, state: {} };
      return { say: LINES.keyGot, state: { hasKey: true } };
    case 'take-oil':
      return { say: LINES.oilGot, state: { items: ITEMS.OIL } };
    case 'take-match':
      return { say: LINES.matchGot, state: { items: ITEMS.MATCH } };
    case 'take-crust':
      return state.crustTaken
        ? { say: LINES.drawerEmpty, state: {} }
        : { say: LINES.crustGot, state: { crustTaken: true } };
    case 'feed-gull':
      if (state.gullFed) return { say: LINES.fedAlready, state: {} };
      if (!state.crustTaken) return { say: LINES.noCrust, state: {} };
      return { say: LINES.gullFed, state: { gullFed: true, crustTaken: false } };
    case 'look-clock':
      if (state.gullFed) {
        return { say: LINES.clockHour, state: { hasKey: true, clueHour: true } };
      }
      return { say: 'The window clock reads 4. Mara underlined a different hour. Something in this room might know which one.', state: {} };
    case 'unlock-ladder':
      return state.hasKey
        ? { say: LINES.ladderOpen, state: { ladderOpen: true } }
        : { say: LINES.ladderLocked, state: {} };
    case 'go-gallery':
      return state.ladderOpen
        ? { say: 'You climb into the lantern room.', state: { scene: SCENES.GALLERY } }
        : { say: LINES.ladderLocked, state: {} };
    case 'go-chart':
      return { say: 'You step into the chart alcove.', state: { scene: SCENES.CHART } };
    case 'go-keeper':
      return { say: 'You go back down to the keeper\'s room.', state: { scene: SCENES.KEEPER } };
    case 'read-log':
      return { say: LINES.chartLogFound, state: { hasLog: true, items: ITEMS.LOG } };
    case 'light-lamp': {
      if (state.lampLit) return { say: LINES.alreadyLit, state: {} };
      if (!state.items.includes(ITEMS.OIL)) return { say: LINES.noOil, state: {} };
      if (!state.items.includes(ITEMS.MATCH)) return { say: LINES.noFire, state: {} };
      return { say: LINES.keeperLampLit, state: { lampLit: true } };
    }
    case 'ignite-lens':
      return state.lampLit
        ? { say: LINES.galleryLit, state: { won: true, scene: SCENES.GALLERY } }
        : { say: LINES.galleryDark, state: {} };
    default:
      return { say: 'Nothing happens.', state: {} };
  }
}

export function initialState() {
  return {
    scene: SCENES.KEEPER,
    items: [],
    hasKey: false,
    hasLog: false,
    crustTaken: false,
    gullFed: false,
    clueHour: false,
    ladderOpen: false,
    lampLit: false,
    won: false,
    dialogue: LINES.intro[0],
  };
}
