// Conversations with Maren and Pell. Each opens with a greeting chosen from what Ines has done so
// far (a rung bell, a lit lamp, a bitten loaf), then offers topics that appear only once she has a
// reason to ask. The two of them have not spoken in thirty years; Ines carries what passes between them.
import { say } from './story.js';

const set = (flag, value = true) => ({ set: flag, value });
const give = (item) => ({ give: item });

function marenGreeting(s) {
  if (!s.flags.metMaren) return [set('metMaren'), say('maren', "You'll be Tobiah's girl. Ines. You're late, and the Petrel's still out.")];
  if (s.flags.rangBell && !s.flags.marenForgaveBell) return [set('marenForgaveBell'), say('maren', 'Ring that bell again and I\'ll have your hat for a bait bucket.')];
  if (s.lit.quayLamp && !s.flags.marenThankedLamp) {
    const first = s.order[0] === 'quayLamp';
    return [set('marenThankedLamp'), say('maren', first ? 'There. Water first, like Tobiah always did. I can see my own knots again.' : 'You lit the stair before the water? Tobiah would turn in his chair. Still. I can see my knots.')];
  }
  if (s.flags.loafGiven) return [say('maren', 'Has that old flour-sack said anything else?')];
  return [say('maren', 'Still here. Still mending.')];
}

const MAREN_TOPICS = [
  {
    id: 'petrel',
    label: () => "Who's out on the Petrel?",
    when: (s) => !s.flags.askedPetrel,
    run: () => [set('askedPetrel'), say('maren', 'My Ansel. And Pell\'s girl, Wren. She would go with him.'), say('maren', 'Pell says it\'s my boy\'s fault. Pell says a lot.')],
  },
  {
    id: 'wicks',
    label: () => 'Where would Tobiah keep spare wicks?',
    when: (s) => s.flags.quayLampLooked && !s.flags.quayWick && !s.flags.askedTobiah,
    run: () => [set('askedTobiah'), say('maren', 'Tobiah hid everything where he could hear it.'), say('maren', '"Under the step that sings," he used to say. Somewhere on the Stair. My knees never let me look.')],
  },
  {
    id: 'pell',
    label: () => 'You and Pell don\'t speak?',
    when: (s) => s.flags.askedPetrel && !s.flags.loafGiven && !s.flags.marenOnPell,
    run: () => [set('marenOnPell'), say('maren', 'Not past "good morning", not in thirty years.'), say('maren', 'He blames my son for taking his daughter to sea. As if Wren ever did a thing she hadn\'t chosen.')],
  },
  {
    id: 'oil',
    label: () => 'Have you any lamp oil?',
    when: (s) => s.flags.stairLampLooked && !s.flags.loafGiven && !s.flags.askedMarenOil,
    run: () => [set('askedMarenOil'), say('maren', 'One jar. My own.'), say('maren', 'Pell has a barrel of it up there, frying his doughnuts. Ask him. No, don\'t. He\'d sooner drown than lend to me.')],
  },
  {
    id: 'lantern',
    label: (s) => (s.counters.lanternAsks > 0 ? 'About your lantern again...' : 'May I borrow your storm lantern?'),
    when: (s) => !s.flags.lanternGiven,
    run: (s) => {
      if (s.lit.quayLamp) {
        return [set('lanternGiven'), give('lantern'), say('maren', 'Now I\'ve the quay lamp, I can spare it. Take it.'), say('maren', 'Tobiah never struck a match at the top. The wind up there eats them. He lit this down below and carried the fire up.')];
      }
      s.counters.lanternAsks += 1;
      if (s.counters.lanternAsks >= 3) return [say('maren', `That's ${s.counters.lanternAsks} times you've asked. The answer is still the quay lamp.`)];
      return [say('maren', 'And sit here in the black? Light my quay lamp first, then we\'ll talk.')];
    },
  },
  {
    id: 'teeth',
    label: () => 'How does a boat get past the Teeth?',
    when: (s) => (s.flags.sawTeeth || s.lit.beacon) && !s.flags.knowsLeading,
    run: () => [set('knowsLeading'), say('maren', 'The beacon brings them close. The Teeth they pass on the leading lights.'), say('maren', 'Quay lamp under stair lamp, one atop the other. Keep them in line and you run straight through. Both lit, mind.')],
  },
  {
    id: 'bye',
    label: () => 'I\'ll get on.',
    when: () => true,
    run: () => [say('maren', 'Go on, then.'), { endTalk: true }],
  },
];

function pellGreeting(s) {
  if (!s.flags.metPell) return [set('metPell'), say('pell', 'Lamplighter! About time. This stair\'s black as the floor of my oven.')];
  if (s.flags.loafGiven && !s.flags.pellHeardBack) return [say('pell', 'Well? Did she take it? What did she say?')];
  if (s.lit.stairLamp && !s.flags.pellThanked) return [set('pellThanked'), say('pell', 'That\'s better. I can see my own step for once.')];
  return [say('pell', 'Still no sign of them?')];
}

const PELL_TOPICS = [
  {
    id: 'oilFromMaren',
    label: () => 'Maren gave me her oil for the stair lamp.',
    when: (s) => s.flags.loafGiven && !s.flags.pellHeardBack,
    run: () => [say('pell', 'Her oil? Her own jar?'), { choose: 'pellTruth' }],
  },
  {
    id: 'oil',
    label: () => 'Can you spare lamp oil?',
    when: (s) => s.flags.stairLampLooked && !s.flags.loafGiven && !s.flags.askedPellOil,
    run: () => [set('askedPellOil'), say('pell', 'Every drop in that barrel is tomorrow\'s doughnuts. It\'s my living.'), say('pell', 'Besides, my mind\'s not on lamps tonight.')],
  },
  {
    id: 'wren',
    label: () => 'Is someone you know at sea?',
    when: (s) => !s.flags.askedWren,
    run: () => [set('askedWren'), say('pell', 'My Wren. On the Petrel, with that woman\'s boy.'), say('pell', 'Nineteen and she thinks the sea is a road.')],
  },
  {
    id: 'maren',
    label: () => 'Maren is worried sick too.',
    when: (s) => s.flags.askedPetrel && !s.flags.pellSentLoaf,
    run: () => [set('pellSentLoaf'), say('pell', '...Is she.'), say('pell', 'Thirty years. Over a boat, and a boy, and a word I shouldn\'t have said.'), say('pell', 'Here. Take her this. A gull on the crust: she\'ll know what it means. I can\'t leave the oven.'), give('loaf'), { sound: 'pickup' }],
  },
  {
    id: 'tobiah',
    label: () => 'Did Tobiah ever mention a singing step?',
    when: (s) => s.flags.askedTobiah && !s.flags.stepOpened && !s.flags.pellOnStep,
    run: () => [set('pellOnStep'), say('pell', 'Every night, going up past my door. "Mind the singer." I thought it was a hymn.'), say('pell', 'It\'s somewhere below me, on the lower flight. You hear it in the evenings.')],
  },
  {
    id: 'bye',
    label: () => 'I\'d better get on.',
    when: () => true,
    run: () => [say('pell', 'Light them well.'), { endTalk: true }],
  },
];

/** Choices that are a decision rather than a question; what Ines picks changes the ending. */
export const CHOICES = {
  pellTruth: [
    {
      label: 'She said to tell you it was from her.',
      run: () => [set('pellHeardBack'), set('toldPellTruth'), say('pell', 'From her.'), say('pell', 'Then I\'ll be on the quay when they come in. Never mind the oven.')],
    },
    {
      label: 'She didn\'t say much.',
      run: () => [set('pellHeardBack'), say('pell', 'No. She wouldn\'t.'), say('pell', 'Well. I\'ll watch for them from here.')],
    },
  ],
};

export const NPCS = {
  maren: { greeting: marenGreeting, topics: MAREN_TOPICS },
  pell: { greeting: pellGreeting, topics: PELL_TOPICS },
};

/** The topics an NPC offers right now, in order, with their labels resolved. */
export function topicsFor(npc, s) {
  return NPCS[npc].topics.filter((t) => t.when(s)).map((t) => ({ id: t.id, label: t.label(s), run: t.run }));
}
