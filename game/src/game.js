// The running game: what a click means, Ines walking to things, and the script runner that plays
// the lines and effects story.js and dialogue.js hand back. Everything that must survive a reload
// lives in `state` (saved after each script); the rest is the moment-to-moment of play.
import { LINE_BASE, LINE_PER_CHAR, SCENE, STRIP } from './config.js';
import { SCENES } from './scenes/index.js';
import { ITEMS } from './items.js';
import { combine, endingScript, lookAt, newState, onWalkOver, petrelCanEnter, say, useHotspot, useItemOn, LOGBOOK } from './story.js';
import { CHOICES, NPCS, topicsFor } from './dialogue.js';
import { clampToTrack, isBarred, stepWalker, trackY } from './walker.js';
import { playSound } from './audio.js';
import { saveGame } from './save.js';
import { slotAt, choiceAt } from './ui.js';

const VERB_WORD = { talk: 'Talk to', use: 'Use', take: 'Pick up', look: 'Look at' };

export class Game {
  constructor() {
    this.state = newState();
    this.mode = 'title';
    this.t = 0;
    this.reset();
  }

  /** Clear everything that is not saved. */
  reset() {
    this.queue = [];
    this.line = null;
    this.walker = { x: this.state.x, target: this.state.x, facing: this.state.facing, phase: 0 };
    this.pending = null;
    this.pose = null;
    this.selected = null;
    this.talk = null;
    this.reading = null;
    this.fade = null;
    this.hintsUntil = this.t + 2.2;
    this.hintsHeld = false;
    this.mouse = { x: -100, y: -100 };
    this.ending = null;
    this.flash = null;
    this.ripple = null;
  }

  get scene() {
    return SCENES[this.state.scene];
  }

  /** Ines's place on screen this frame. */
  get ines() {
    const scene = this.scene;
    const scale = scene.scale(this.walker.x);
    return { x: this.walker.x, y: trackY(scene.track, this.walker.x), scale, facing: this.walker.facing };
  }

  get busy() {
    return this.line !== null || this.queue.length > 0;
  }

  start(fresh, saved) {
    this.state = fresh || !saved ? newState() : saved;
    this.mode = 'play';
    this.reset();
    if (fresh || !saved) this.run([say('narrator', 'Gull Stair, the last evening in November. Fog is coming in, and the fishing boat Petrel is still at sea.'), say('ines', 'Three lights tonight: the quay, the stair, the beacon. My first round. Tobiah\'s round.')]);
  }

  hotspots() {
    return this.scene.hotspots.filter((h) => !h.when || h.when(this.state));
  }

  hotspotAt(x, y) {
    if (y >= SCENE.height) return null;
    return this.hotspots().find((h) => x >= h.rect[0] && x <= h.rect[0] + h.rect[2] && y >= h.rect[1] && y <= h.rect[1] + h.rect[3]) ?? null;
  }

  inesAt(x, y) {
    const i = this.ines;
    return x > i.x - 18 * i.scale && x < i.x + 18 * i.scale && y > i.y - 122 * i.scale && y < i.y;
  }

  /** What the pointer is over and what a click would do there: drives the cursor and its label. */
  hoverInfo() {
    const { x, y } = this.mouse;
    if (this.mode !== 'play' || this.reading || this.ending) return { cursor: 'point', label: null };
    if (this.talk) {
      const i = choiceAt(this.talkOptions(), x, y);
      return { cursor: i >= 0 ? 'talk' : 'point', label: null };
    }
    if (y >= STRIP.y) {
      const slot = slotAt(x, y);
      const item = slot >= 0 ? this.state.inventory[slot] : null;
      if (!item) return { cursor: this.selected ? 'item' : 'point', label: null };
      if (this.selected && this.selected !== item) return { cursor: 'item', label: `Use ${ITEMS[this.selected].name} with ${ITEMS[item].name}` };
      return { cursor: 'use', label: this.selected === item ? `${ITEMS[item].name} (right-click to look)` : ITEMS[item].name };
    }
    if (this.selected && this.inesAt(x, y)) return { cursor: 'item', label: `Use ${ITEMS[this.selected].name} on Ines` };
    const h = this.hotspotAt(x, y);
    if (!h) return { cursor: this.selected ? 'item' : 'walk', label: null };
    if (this.selected) return { cursor: 'item', label: `Use ${ITEMS[this.selected].name} on ${h.name}`, hotspot: h };
    if (h.verb === 'exit') return { cursor: h.stand[0] > 480 ? (h.to === 'beacon' || h.to === 'stair' ? 'exitUp' : 'exitRight') : 'exitLeft', label: h.name, hotspot: h };
    return { cursor: h.verb, label: `${VERB_WORD[h.verb]} ${h.name}`, hotspot: h };
  }

  // ---- input ----

  pointerMove(x, y) {
    this.mouse = { x, y };
  }

  click(x, y, button, double) {
    if (this.mode !== 'play') return;
    if (this.fade) return;
    if (this.ending) {
      if (this.ending.card && this.t - this.ending.cardAt > 1) this.mode = 'title';
      else if (this.line) this.nextLine();
      return;
    }
    if (this.reading) {
      this.turnPage(button === 2 ? -1 : 1);
      return;
    }
    // A line on screen: a click ends it now; if a script is still running, it goes on to the next step.
    if (this.line) {
      this.nextLine();
      if (this.queue.length > 0 || this.talk) return;
    } else if (this.queue.length > 0) return;
    if (this.talk) {
      this.clickTalk(x, y);
      return;
    }
    if (y >= STRIP.y) {
      this.clickStrip(x, y, button);
      return;
    }
    if (button === 2) {
      // Right click: look, wherever it is, at once. On nothing, it puts down the held item.
      const h = this.hotspotAt(x, y);
      if (h && h.verb !== 'exit') this.run(lookAt(h.id, this.state));
      else this.selected = null;
      return;
    }
    if (this.selected && this.inesAt(x, y)) {
      const item = this.selected;
      this.selected = null;
      this.run(combine(item, 'self', this.state));
      return;
    }
    const h = this.hotspotAt(x, y);
    if (!h) {
      this.walkTo(x, null);
      // A ring on the ground where she is headed: the click is answered before she arrives.
      const tx = this.walker.target;
      this.ripple = { x: tx, y: trackY(this.scene.track, tx), at: this.t };
      return;
    }
    if (this.selected) {
      const item = this.selected;
      this.selected = null;
      this.walkTo(h.stand[0], () => this.run(useItemOn(item, h.id, this.state)), h);
      return;
    }
    if (h.verb === 'look') {
      // Looking needs no walk: the answer comes at once, and Ines turns to face the thing.
      this.walker.facing = h.rect[0] + h.rect[2] / 2 < this.walker.x ? -1 : 1;
      this.run(lookAt(h.id, this.state));
      return;
    }
    if (h.verb === 'exit') {
      if (double) this.changeScene(h.to, h.arrive);
      else this.walkTo(h.stand[0], () => this.changeScene(h.to, h.arrive), h);
      return;
    }
    if (h.verb === 'talk' && NPCS[h.id]) {
      this.walkTo(h.stand[0], () => this.openTalk(h.id), h);
      return;
    }
    this.walkTo(h.stand[0], () => this.run(useHotspot(h.id, this.state)), h);
  }

  clickStrip(x, y, button) {
    const slot = slotAt(x, y);
    const item = slot >= 0 ? this.state.inventory[slot] : null;
    if (!item) {
      this.selected = null;
      return;
    }
    if (button === 2) {
      this.lookItem(item);
      return;
    }
    if (this.selected && this.selected !== item) {
      const other = this.selected;
      this.selected = null;
      this.run(combine(other, item, this.state));
      return;
    }
    this.selected = this.selected === item ? null : item;
  }

  lookItem(item) {
    if (item === 'logbook') {
      this.openLogbook();
      return;
    }
    this.run([say('ines', ITEMS[item].look(this.state))]);
  }

  /** Keys: 1-8 pick up an inventory item, Esc puts it down or closes a page, Space skips a line, H shows hotspots. */
  key(code) {
    if (this.mode !== 'play') return;
    if (code === 'Space' || code === 'Enter') {
      if (this.line) this.nextLine();
      else if (this.reading) this.turnPage(1);
      return;
    }
    if (code === 'Escape') {
      if (this.reading) this.reading = null;
      else if (this.line) this.nextLine();
      else this.selected = null;
      return;
    }
    const digit = /^Digit([1-8])$/.exec(code);
    if (digit) {
      const n = Number(digit[1]) - 1;
      if (this.talk) {
        const options = this.talkOptions();
        if (!this.busy && options[n]) this.chooseOption(options[n]);
      } else if (this.state.inventory[n]) {
        this.selected = this.selected === this.state.inventory[n] ? null : this.state.inventory[n];
      }
      return;
    }
    if (code === 'ArrowRight' && this.reading) this.turnPage(1);
    if (code === 'ArrowLeft' && this.reading) this.turnPage(-1);
  }

  // ---- walking ----

  walkTo(x, then, hotspot) {
    const scene = this.scene;
    if (hotspot && isBarred(scene, this.state, x)) {
      // The gate is in the way: walk up to it and say so, instead of doing nothing.
      this.walker.target = clampToTrack(scene, this.state, x);
      this.pending = () => this.run([say('ines', 'The yard gate is latched. I can\'t get to the tower until it\'s open.')]);
      if (Math.abs(this.walker.target - this.walker.x) < 2) this.arrive();
      return;
    }
    this.walker.target = clampToTrack(scene, this.state, x);
    this.pending = then ? { then, face: hotspot?.face } : null;
    if (Math.abs(this.walker.target - this.walker.x) < 2) this.arrive();
  }

  arrive() {
    const p = this.pending;
    this.pending = null;
    if (!p) return;
    if (typeof p === 'function') {
      p();
      return;
    }
    if (p.face) this.walker.facing = p.face === 'left' ? -1 : 1;
    p.then();
  }

  // ---- scenes ----

  changeScene(to, entry) {
    this.fade = { t: 0, to, entry };
    playSound('step');
  }

  enterScene(to, entry) {
    const scene = SCENES[to];
    this.state.scene = to;
    const [x] = scene.entries[entry] ?? scene.entries[Object.keys(scene.entries)[0]];
    this.walker = { x, target: x, facing: x > 480 ? -1 : 1, phase: 0 };
    this.state.x = x;
    this.hintsUntil = this.t + 2.2;
    saveGame(this.state);
  }

  // ---- conversation ----

  openTalk(npc) {
    this.talk = { npc, choiceSet: null };
    this.run(NPCS[npc].greeting(this.state));
  }

  talkOptions() {
    if (!this.talk) return [];
    if (this.talk.choiceSet) return CHOICES[this.talk.choiceSet].map((c) => ({ label: c.label, run: c.run }));
    return topicsFor(this.talk.npc, this.state);
  }

  clickTalk(x, y) {
    if (this.busy) return;
    const options = this.talkOptions();
    const i = choiceAt(options, x, y);
    if (i >= 0) this.chooseOption(options[i]);
  }

  chooseOption(option) {
    if (this.talk.choiceSet) this.talk.choiceSet = null;
    this.run([say('ines', option.label), ...option.run(this.state)]);
  }

  // ---- the logbook ----

  openLogbook() {
    this.reading = { page: 0 };
    playSound('page');
  }

  turnPage(d) {
    const next = this.reading.page + d;
    if (next < 0) return;
    if (next >= LOGBOOK.length) {
      this.reading = null;
      this.state.flags.readLogbook = true;
      return;
    }
    this.reading.page = next;
    playSound('page');
  }

  // ---- scripts ----

  run(steps) {
    this.queue.push(...steps);
    if (!this.line) this.advance();
  }

  nextLine() {
    this.line = null;
    this.advance();
  }

  /** Play steps until one has to wait (a spoken line), then stop until it ends or is clicked away. */
  advance() {
    const s = this.state;
    while (this.queue.length > 0 && !this.line) {
      const step = this.queue.shift();
      if (step.say) {
        const text = step.text;
        this.line = { who: step.say, text, until: this.t + LINE_BASE + text.length * LINE_PER_CHAR };
      } else if (step.give) {
        if (!s.inventory.includes(step.give)) s.inventory.push(step.give);
        this.flash = { item: step.give, at: this.t };
      } else if (step.take) {
        s.inventory = s.inventory.filter((i) => i !== step.take);
        if (this.selected === step.take) this.selected = null;
      } else if (step.set) {
        s.flags[step.set] = step.value;
      } else if (step.sound) {
        playSound(step.sound);
      } else if (step.pose) {
        this.pose = { name: step.pose, until: this.t + step.seconds };
      } else if (step.light) {
        if (!s.lit[step.light]) {
          s.lit[step.light] = true;
          s.order.push(step.light);
        }
      } else if (step.talk) {
        this.talk = { npc: step.talk, choiceSet: null };
        const topic = NPCS[step.talk].topics.find((t) => t.id === step.topic);
        if (topic && topic.when(s)) this.queue.unshift(...topic.run(s));
        else this.queue.unshift(...NPCS[step.talk].greeting(s));
      } else if (step.endTalk) {
        this.talk = null;
      } else if (step.choose) {
        this.talk.choiceSet = step.choose;
      } else if (step.read) {
        this.openLogbook();
      } else if (step.ending) {
        this.ending.card = true;
        this.ending.cardAt = this.t;
        s.done = true;
      }
    }
    if (!this.line && this.queue.length === 0) this.scriptDone();
  }

  scriptDone() {
    if (this.ending) return;
    saveGame(this.state);
    if (petrelCanEnter(this.state) && !this.state.done) this.beginEnding();
  }

  beginEnding() {
    this.talk = null;
    this.selected = null;
    this.ending = { start: this.t, card: false, cardAt: 0 };
    this.state.scene = 'quay';
    this.walker = { x: 640, target: 640, facing: -1, phase: 0 };
    playSound('horn');
    this.run(endingScript(this.state));
  }

  // ---- the clock ----

  update(dt) {
    this.t += dt;
    if (this.mode !== 'play') return;
    if (this.fade) {
      this.fade.t += dt;
      if (this.fade.t >= 0.22 && !this.fade.switched) {
        this.fade.switched = true;
        this.enterScene(this.fade.to, this.fade.entry);
      }
      if (this.fade.t >= 0.45) this.fade = null;
      return;
    }
    if (this.walker.x !== this.walker.target) {
      const from = this.walker.x;
      const covered = stepWalker(this.walker, dt, this.ines.scale);
      if (Math.floor((this.walker.phase) / Math.PI) !== Math.floor((this.walker.phase - covered * 0.11) / Math.PI)) playSound('step');
      const event = onWalkOver(this.state.scene, from, this.walker.x, this.state);
      if (event) this.run(event);
      this.state.x = this.walker.x;
      this.state.facing = this.walker.facing;
      if (this.walker.x === this.walker.target) this.arrive();
    }
    if (this.line && this.t >= this.line.until) this.nextLine();
    if (this.pose && this.t >= this.pose.until) this.pose = null;
  }

  /** Who is speaking right now, so the right figure nods along. */
  get speaker() {
    return this.line ? this.line.who : null;
  }

  /** Whether hotspot markers show: held H, the first moments in a scene, or a screenshot that asks. */
  get hintsShown() {
    return this.hintsHeld || this.t < this.hintsUntil;
  }
}
