// The puzzles of Gull Stair. Every click on a hotspot, with or without an item, comes here and gets
// back a script: a list of steps (lines to say, items to give or take, flags to set, lamps to light)
// that game.js plays in order. The rule for every puzzle: the answer is something a person in the
// town tells you or something Tobiah wrote down, never "try every item on everything".
import { ITEMS } from './items.js';

export const say = (who, text) => ({ say: who, text });
const give = (item) => ({ give: item });
const take = (item) => ({ take: item });
const set = (flag, value = true) => ({ set: flag, value });
const sound = (name) => ({ sound: name });
const reach = () => ({ pose: 'reach', seconds: 0.5 });
const light = (lamp) => ({ light: lamp });

/** A fresh game. */
export function newState() {
  return {
    scene: 'quay',
    x: 380,
    facing: 1,
    inventory: ['pole', 'matches'],
    flags: {},
    counters: { matchesStruck: 0, lanternAsks: 0, bellRings: 0 },
    lit: { quayLamp: false, stairLamp: false, beacon: false },
    order: [],
    done: false,
  };
}

/** The pages of Tobiah's logbook, shown when it is read. */
export const LOGBOOK = [
  '12 Oct. Wind NE, hard. Beacon lit at dusk with M.\'s storm lantern. Never strike a match at the top: the wind eats them.',
  '3 Nov. Petrel in at nine on the leading lights: QUAY LAMP UNDER STAIR LAMP, one atop t\'other, and she runs straight between the Teeth.',
  '9 Nov. Spare wicks under the step that sings. Gulls can\'t get at them there, nor Pell.',
  '20 Nov. Knees bad. The girl Ines starts Monday. She has good eyes. Tell her about the step.',
];

function lightLamp(s, lamp, line) {
  s.counters.matchesStruck += 1;
  return [sound('strike'), reach(), light(lamp), sound('lit'), say('ines', line)];
}

/** Right-click, or a hotspot whose only verb is looking. */
export function lookAt(id, s) {
  switch (id) {
    case 'maren': return [say('ines', s.flags.metMaren ? 'Maren, mending by feel. Her son Ansel is on the Petrel.' : 'An old woman mending nets on a crate, very fast, in very little light.')];
    case 'quayLamp': return [say('ines', s.lit.quayLamp ? 'The quay lamp, burning. Its light lies on the wet stones like spilt honey.' : 'The quay lamp. First on my round, and dark.')];
    case 'tideBell': return [say('ines', 'The tide bell. A plate on the post: "RING FOR THE LIFEBOAT ONLY".')];
    case 'nets': return [say('ines', 'Every cork float has a letter burnt into it: A. For Ansel, I suppose.')];
    case 'dinghy': return [say('ines', "The Kittiwake, Maren's rowing boat. No use to anyone in this fog.")];
    case 'teeth': return [set('sawTeeth'), say('ines', 'The Teeth. Three black rocks across the harbour mouth. In fog, you only see them once you have hit them.')];
    case 'horizon': return [say('ines', s.lit.beacon ? 'The Petrel\'s red light, close now, holding off outside the Teeth.' : 'Far out, a red speck comes and goes. The Petrel\'s port light, lost in the fog.')];
    case 'lobsterPot': return [say('ines', 'A lobster pot. Empty, and it smells as if it was not always.')];
    case 'pell': return [say('ines', 'Pell the baker, filling his half-door. He keeps glancing down the stair at the sea.')];
    case 'stairLamp': return [say('ines', s.lit.stairLamp ? 'The stair lamp, burning above the quay lamp. Two lights, one atop the other.' : 'The stair lamp on its bracket. Second on my round.')];
    case 'stepHole': return [say('ines', 'Where the wicks lay. Someone scratched a "T" into the stone, a long time ago.')];
    case 'singingStep': return [say('ines', 'The step that sang. There is a crack along the tread, just wide enough for a hook.')];
    case 'bakeryWindow': return [say('ines', 'Loaves cooling in rows, and Pell\'s reflection pacing behind them.')];
    case 'cat': return [say('ines', s.flags.heardStep ? 'The cat watches me with the look of someone who knew about that step all along.' : 'A black cat on the sill, staring very hard at the lower flight of steps.')];
    case 'blueDoor': return [say('ines', 'Widow Saul\'s door, painted the blue of a kingfisher. Shut against the fog.')];
    case 'laundry': return [say('ines', 'Shirts on a line across the stair. They will be wetter by morning than when they went up.')];
    case 'beacon': return [say('ines', s.lit.beacon ? 'The beacon, roaring. They will see it from ten miles out.' : 'The beacon cage on the tower top. Coals laid, dry and cold.')];
    case 'tower': return [say('ines', 'The beacon tower. An iron ladder runs up the side to the gallery.')];
    case 'gate': return [say('ines', 'The yard gate. Latched from the inside, the latch high on the post.')];
    case 'logbook': return [say('ines', "Tobiah's logbook, left on the bench. The pages are swollen with damp.")];
    case 'bench': return [say('ines', 'A stone bench, worn into two shallow seats. Tobiah sat here forty years.')];
    case 'spyglass': return [say('ines', "Tobiah's brass spyglass on its tripod, pointed out to sea.")];
    case 'fogSea': return [say('ines', 'Fog, rolling in over the water like wet wool.')];
    default: return [say('ines', 'Nothing to see there.')];
  }
}

/** Left click on a hotspot with empty hands: the hotspot's own verb. */
export function useHotspot(id, s) {
  switch (id) {
    case 'quayLamp':
      if (s.lit.quayLamp) return [say('ines', 'Burning steady. Maren can see her knots again.')];
      if (s.flags.quayWick) return [reach(), say('ines', 'New wick, full reservoir. It only wants a flame.')];
      return [reach(), set('quayLampLooked'), say('ines', "I hook the hatch open. The oil's full, but the wick is burnt down to a black stub."), say('ines', 'Tobiah used it to the last thread. I need a new wick.')];
    case 'tideBell':
      s.counters.bellRings += 1;
      if (s.counters.bellRings > 1) return [say('ines', 'Better not. Maren is still glaring at me.')];
      return [sound('bell'), set('rangBell'), say('ines', 'I give the bell one swing. It booms out over the water.'), say('maren', 'Ines! That bell calls the lifeboat men out of their beds. Leave it be.')];
    case 'stairLamp':
      if (s.lit.stairLamp) return [say('ines', 'Burning. From the quay it will sit right above the quay lamp.')];
      if (s.flags.stairOil) return [reach(), say('ines', 'Full of oil, good wick. It wants a flame.')];
      return [reach(), set('stairLampLooked'), say('ines', 'Good wick on this one, but the reservoir is bone dry.'), say('ines', 'I need lamp oil. Pell sells it; Pell also fries in it.')];
    case 'singingStep':
      return [reach(), sound('stone'), set('stepOpened'), give('wicks'), say('ines', 'I work the hook into the crack and lever. The stone lifts with a groan.'), say('ines', 'Underneath, wrapped in oilcloth: a bundle of wicks. Thank you, Tobiah.')];
    case 'blueDoor':
      return [sound('knock'), say('ines', 'I knock. Nothing. Widow Saul goes to bed at five o\'clock, out of principle.')];
    case 'gate':
      return [reach(), say('ines', 'Latched from the inside, high on the post. Tobiah was a head taller than me.')];
    case 'beacon':
      if (s.lit.beacon) return [say('ines', 'Roaring. Nothing more to do up here.')];
      return [say('ines', 'I climb the ladder to the gallery. The coals are laid, dry and ready.'), say('ines', 'The wind up here is like a hand over my mouth. It needs a flame that can stand it.')];
    case 'logbook':
      return [give('logbook'), sound('pickup'), say('ines', 'I take the logbook. Tobiah would want it kept dry.'), { read: true }];
    case 'spyglass':
      if (s.lit.beacon && !(s.lit.quayLamp && s.lit.stairLamp)) return [say('ines', 'She has turned toward the beacon... and stopped dead, outside the Teeth.'), say('ines', 'She cannot find the channel. Something else has to be lit down there.')];
      return [say('ines', 'A red light, far out past the Teeth, wandering. The Petrel, hunting for home in the fog.')];
    case 'cat':
      return [sound('mew'), say('ines', 'Hello, puss.'), say('narrator', 'The cat says "mrrp" and looks pointedly at the lower flight of steps.')];
    default:
      return lookAt(id, s);
  }
}

/** Left click on a hotspot while holding an item. */
export function useItemOn(item, id, s) {
  const key = `${item}>${id}`;
  switch (key) {
    case 'wicks>quayLamp':
      if (s.flags.quayWick) return [say('ines', 'It already has a new wick.')];
      return [reach(), set('quayWick'), say('ines', 'Out with the stub, in with one of Tobiah\'s wicks. It drinks the oil at once.')];
    case 'wicks>stairLamp':
      return [say('ines', 'This one has a good wick already. It is oil it lacks.')];
    case 'matches>quayLamp':
      if (s.lit.quayLamp) return [say('ines', 'It is already lit.')];
      if (!s.flags.quayWick) return [sound('strike'), say('ines', 'A match on a burnt stub just sputters. It needs a new wick first.')];
      return lightLamp(s, 'quayLamp', 'It catches. The quay lamp is lit, and the whole harbour wall comes out of the dark.');
    case 'matches>stairLamp':
      if (s.lit.stairLamp) return [say('ines', 'It is already lit.')];
      if (!s.flags.stairOil) return [say('ines', 'With no oil, the wick would burn to ash in a minute. Oil first.')];
      return lightLamp(s, 'stairLamp', 'The stair lamp takes the flame. The whole stair steps out of the shadow.');
    case 'oil>stairLamp':
      return [reach(), take('oil'), set('stairOil'), sound('pour'), say('ines', 'I fill the reservoir to the brim with Maren\'s oil. The jar is empty now.')];
    case 'oil>quayLamp':
      return [say('ines', 'The quay lamp has oil. It is the stair lamp that is dry.')];
    case 'matches>beacon':
      if (s.lit.beacon) return [say('ines', 'It is already roaring.')];
      s.counters.matchesStruck += 2;
      return [sound('strike'), say('ines', 'I strike a match. The wind takes it before it even flares. Another. Gone.'), say('ines', 'Tobiah can\'t have done it like this.')];
    case 'lantern>beacon':
      return [say('ines', 'A cold lantern is no use against cold coals. It needs lighting somewhere out of the wind.')];
    case 'lanternLit>beacon':
      if (s.lit.beacon) return [say('ines', 'It is already roaring.')];
      return [reach(), say('ines', 'I open the lantern\'s door inside the cage, out of the wind, and touch the flame to the coals.'), light('beacon'), sound('roar'), set('beaconLit'),
        ...(s.lit.quayLamp && s.lit.stairLamp ? [say('ines', 'The beacon roars up. Out at sea, the red light turns toward us.')] : [say('ines', 'The beacon roars up. Out at sea, the red light turns toward us...'), say('ines', '...and stops, outside the Teeth. They can see the hill. They can\'t see the way in.')])];
    case 'lantern>quayLamp':
    case 'lantern>stairLamp':
      if (s.lit[id]) return [take('lantern'), give('lanternLit'), sound('lit'), say('ines', 'I open the lantern and take a flame from the lamp. It burns steady behind the glass.')];
      return [say('ines', 'That lamp is dark. Nothing to borrow a flame from.')];
    case 'pole>gate':
      return [reach(), sound('latch'), set('gateOpen'), say('ines', 'I reach up with the hook and lift the latch. The gate swings in with a shriek.')];
    case 'pole>singingStep':
      return useHotspot('singingStep', s);
    case 'pole>quayLamp':
    case 'pole>stairLamp':
      return useHotspot(id, s);
    case 'loaf>maren':
      return giveLoafToMaren(s);
    case 'loaf>pell':
      return [say('pell', 'That one\'s not for me, lamplighter. You know who it\'s for.')];
    case 'oil>pell':
      return [{ talk: 'pell', topic: 'oilFromMaren' }];
    case 'logbook>pell':
      return [say('pell', 'Tobiah\'s book! He wrote down every loaf I ever burnt, I\'d bet.')];
    case 'logbook>maren':
      return [say('maren', 'His spidery hand. Read it, girl. He wrote it for you more than anyone.')];
    case 'lanternLit>maren':
      return [say('maren', 'Not to me. Up the hill with it, and don\'t let it go out.')];
    default:
      return fallback(item, id, s);
  }
}

function giveLoafToMaren(s) {
  const steps = [take('loaf'), set('loafGiven')];
  if (s.flags.loafBitten) steps.push(say('maren', 'There\'s a corner gone. Pell never sent a loaf short in his life.'), say('maren', 'You\'ve been at it, haven\'t you?'), say('narrator', 'She laughs, despite herself.'));
  steps.push(
    say('maren', 'A gull on the crust. He used to score that on my loaves, when we were young and stupid.'),
    say('maren', 'Thirty years.'),
    say('maren', 'Here. My oil jar, for the stair lamp. And you tell that flour-sack it\'s from me.'),
    give('oil'),
    sound('pickup'),
  );
  return steps;
}

/** Things Ines says when an item is used somewhere it does not belong: specific, never a shrug. */
function fallback(item, id, s) {
  if (id === 'maren') {
    const lines = { matches: 'I have my own, thank you.', wicks: 'Those are Tobiah\'s. Put them in a lamp, not in my lap.', pole: 'Point that thing somewhere else.', oil: 'That\'s for the stair lamp, not for me.', lantern: 'Light it before you go up. Not at the top.' };
    return [say('maren', lines[item] ?? 'What would I want with that?')];
  }
  if (id === 'pell') {
    const lines = { matches: 'I\'ve an oven full of fire, lamplighter.', wicks: 'Wicks? Tobiah\'s, by the look. Lamps, girl, lamps.', pole: 'Mind my sign with that.', lantern: 'Light it at a lamp. Mine are all oven.' };
    return [say('pell', lines[item] ?? 'Not for me.')];
  }
  const name = ITEMS[item].name.toLowerCase();
  const lines = {
    matches: 'Setting fire to that will not bring the Petrel home.',
    pole: 'I poke it with the hook. Nothing comes of it.',
    wicks: 'The wicks are for a lamp. The quay lamp\'s is burnt out.',
    loaf: 'This loaf has somewhere to be. Pell made it for one person.',
    oil: 'Lamp oil is for lamps, and this is the last jar on the quay.',
    lantern: 'The lantern wants lighting, not waving about.',
    lanternLit: 'Careful with that. It is going up the hill.',
    logbook: 'Tobiah\'s handwriting won\'t help with that.',
  };
  void s;
  return [say('ines', lines[item] ?? `The ${name} won't help there.`)];
}

/** Using one carried item on another (or on Ines herself, `self`). */
export function combine(a, b, s) {
  const pair = [a, b].sort().join('+');
  switch (pair) {
    case 'lantern+matches':
      if (s.scene === 'beacon') {
        s.counters.matchesStruck += 1;
        return [sound('strike'), say('ines', 'Up here? The wind snuffs the match before it reaches the wick. Light it below.')];
      }
      s.counters.matchesStruck += 1;
      return [sound('strike'), take('lantern'), give('lanternLit'), sound('lit'), say('ines', 'I shelter the match in my hat and light the lantern. Now to carry it up without a gust getting in.')];
    case 'loaf+self':
      if (s.flags.loafBitten) return [say('ines', 'One corner was already too many.')];
      return [set('loafBitten'), sound('crunch'), say('ines', 'I tear off one corner. It is very good bread.'), say('ines', 'Somebody is going to notice that.')];
    case 'logbook+self':
      return [{ read: true }];
    case 'matches+self':
      return [say('ines', 'I am not that cold.')];
    case 'oil+self':
      return [say('ines', 'No.')];
    default:
      if (b === 'self' || a === 'self') return [say('ines', 'I would rather not.')];
      return [say('ines', `The ${ITEMS[a].name.toLowerCase()} and the ${ITEMS[b].name.toLowerCase()} don't go together.`)];
  }
}

/** Something that happens when Ines walks across a spot: the step that sings. */
export function onWalkOver(sceneId, fromX, toX, s) {
  if (sceneId !== 'stair' || s.flags.heardStep) return null;
  const lo = Math.min(fromX, toX);
  const hi = Math.max(fromX, toX);
  if (hi >= 222 && lo <= 238) {
    return [set('heardStep'), sound('creak'), say('narrator', 'A step on the lower flight lets out a long, hollow note under Ines\'s boot.'), say('ines', 'That step sang.')];
  }
  return null;
}

/** True once the Petrel can come home: the beacon and both leading lights burn. */
export function petrelCanEnter(s) {
  return s.lit.beacon && s.lit.quayLamp && s.lit.stairLamp;
}

/** The closing lines on the quay, shaped by what Ines did on the way. */
export function endingScript(s) {
  const steps = [
    say('narrator', 'Ten past nine. The Petrel comes between the Teeth on the line of the two lamps, quay under stair, and slides in to the wall.'),
  ];
  if (s.flags.toldPellTruth) {
    steps.push(say('narrator', 'Pell comes down Gull Stair still in his apron. He stops a yard from Maren. Then less.'));
    steps.push(say('pell', 'Your oil lit that lamp, Maren.'));
    steps.push(say('maren', 'Your bread fed the lamplighter. Corner and all.'));
  } else if (s.flags.loafGiven) {
    steps.push(say('narrator', 'Pell watches from the top of the stair. Maren lifts a hand to him. After a long moment, he lifts one back.'));
  }
  steps.push(say('maren', s.flags.rangBell ? 'Ansel! And no thanks to the lifeboat, whatever the bell said.' : 'Ansel! You great fool. Come here.'));
  steps.push({ ending: true });
  return steps;
}
