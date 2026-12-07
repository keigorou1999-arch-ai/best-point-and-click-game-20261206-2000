// The screenshot scenes behind ?shot=quay|stair|beacon|homecoming. Each one plays the real story
// steps from a new game up to a moment of the evening (through the same story functions a player's
// clicks call), then holds the clock still, so the same URL always renders the same frame.
import { newState, useHotspot, useItemOn, combine, lookAt } from './story.js';
import { NPCS } from './dialogue.js';

/** Apply a script's lasting effects to the state without waiting for its lines. */
function apply(state, steps) {
  for (const step of steps) {
    if (step.give && !state.inventory.includes(step.give)) state.inventory.push(step.give);
    if (step.take) state.inventory = state.inventory.filter((i) => i !== step.take);
    if (step.set) state.flags[step.set] = step.value;
    if (step.light && !state.lit[step.light]) {
      state.lit[step.light] = true;
      state.order.push(step.light);
    }
  }
}

function topic(state, npc, id) {
  apply(state, NPCS[npc].topics.find((t) => t.id === id).run(state));
}

/** The evening played forward: the walkthrough a player follows, in story order. */
function playTo(stage) {
  const s = newState();
  apply(s, NPCS.maren.greeting(s));
  topic(s, 'maren', 'petrel');
  apply(s, useHotspot('quayLamp', s));
  topic(s, 'maren', 'wicks');
  s.scene = 'stair';
  apply(s, [{ set: 'heardStep', value: true }]);
  apply(s, useHotspot('singingStep', s));
  apply(s, useHotspot('stairLamp', s));
  if (stage === 'stair') return s;
  apply(s, NPCS.pell.greeting(s));
  topic(s, 'pell', 'maren');
  s.scene = 'quay';
  apply(s, useItemOn('wicks', 'quayLamp', s));
  apply(s, useItemOn('matches', 'quayLamp', s));
  if (stage === 'quay') return s;
  apply(s, useItemOn('loaf', 'maren', s));
  topic(s, 'maren', 'lantern');
  topic(s, 'maren', 'teeth');
  s.scene = 'stair';
  apply(s, useItemOn('oil', 'stairLamp', s));
  apply(s, useItemOn('matches', 'stairLamp', s));
  apply(s, combine('lantern', 'matches', s));
  s.scene = 'beacon';
  apply(s, useHotspot('logbook', s));
  apply(s, useItemOn('pole', 'gate', s));
  apply(s, useItemOn('lanternLit', 'beacon', s));
  apply(s, lookAt('spyglass', s));
  return s;
}

const SHOTS = {
  quay(game) {
    game.state = playTo('quay');
    game.state.flags.marenThankedLamp = false;
    game.walker = { x: 318, target: 318, facing: -1, phase: 0 };
    game.line = { who: 'maren', text: 'There. Water first, like Tobiah always did. I can see my own knots again.', until: Infinity };
    game.mouse = { x: 566, y: 248 };
    game.hintsHeld = true;
  },
  stair(game) {
    game.state = playTo('stair');
    game.walker = { x: 414, target: 414, facing: 1, phase: 0 };
    game.talk = { npc: 'pell', choiceSet: null };
    game.state.flags.metPell = true;
    game.state.flags.askedWren = true;
    game.line = { who: 'pell', text: 'My Wren. On the Petrel, with that woman\'s boy. Nineteen, and she thinks the sea is a road.', until: Infinity };
    game.mouse = { x: 260, y: 474 };
  },
  beacon(game) {
    // The hasty route: up the hill with the lantern before the stair lamp is lit. The beacon burns,
    // and the spyglass shows the Petrel stopped outside the Teeth: the leading lights are the answer.
    const s = playTo('quay');
    apply(s, useItemOn('loaf', 'maren', s));
    topic(s, 'maren', 'lantern');
    apply(s, combine('lantern', 'matches', s));
    s.scene = 'beacon';
    apply(s, useItemOn('pole', 'gate', s));
    apply(s, useItemOn('lanternLit', 'beacon', s));
    game.state = s;
    game.walker = { x: 190, target: 190, facing: -1, phase: 0 };
    game.line = { who: 'ines', text: 'She has turned toward the beacon... and stopped dead, outside the Teeth. She cannot find the channel.', until: Infinity };
    game.mouse = { x: 322, y: 358 };
  },
  homecoming(game) {
    game.state = playTo('beacon');
    game.state.scene = 'quay';
    game.walker = { x: 640, target: 640, facing: -1, phase: 0 };
    game.ending = { start: game.t - 6.5, card: false, cardAt: 0 };
    game.line = { who: 'narrator', text: 'Ten past nine. The Petrel comes between the Teeth on the line of the two lamps, quay under stair, and slides in to the wall.', until: Infinity };
    game.mouse = { x: -100, y: -100 };
  },
};

/** Stage a screenshot by name; returns false for an unknown name. */
export function stageShot(game, name) {
  const stage = SHOTS[name];
  if (!stage) return false;
  game.mode = 'play';
  game.t = 11.9;
  game.reset();
  game.hintsUntil = 0;
  stage(game);
  return true;
}
