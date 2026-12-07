// Everything drawn over the scene: the inventory strip along the bottom (an oak board with carved
// pockets, and the three lamps of the round on the right), spoken lines over the speaker's head,
// the dialogue choices, the hotspot markers, the cursor and its label, the logbook, the title and
// the closing card.
import { FONT_SERIF, PALETTE, SCREEN, STRIP } from './config.js';
import { drawItemIcon, ITEMS } from './items.js';
import { LOGBOOK } from './story.js';
import { makeRng, range } from './rng.js';
import { rgba, shade, strokes } from './paint/brush.js';
import { drawLampHead } from './paint/lamps.js';

const SLOT = { x: 22, y: STRIP.y + 12, size: 76, gap: 10, count: 7 };
const SPEECH_COLOURS = { ines: PALETTE.speechInes, maren: PALETTE.speechMaren, pell: PALETTE.speechPell, narrator: PALETTE.speechNarrator };
const SPEAKER_NAMES = { ines: 'Ines', maren: 'Maren', pell: 'Pell' };
const TALK = { y: 398, line: 22, x: 40, colWidth: 440 };

let board = null;

/** The oak board behind the strip, grained once and kept. */
function boardCanvas(scale) {
  if (board && board.scale === scale) return board.canvas;
  const c = document.createElement('canvas');
  c.width = SCREEN.width * scale;
  c.height = STRIP.height * scale;
  const b = c.getContext('2d');
  b.scale(scale, scale);
  const rng = makeRng(5);
  const g = b.createLinearGradient(0, 0, 0, STRIP.height);
  g.addColorStop(0, '#4a3220');
  g.addColorStop(0.08, '#3a2717');
  g.addColorStop(1, '#22160d');
  b.fillStyle = g;
  b.fillRect(0, 0, SCREEN.width, STRIP.height);
  strokes(b, rng, { x: -30, y: 0, w: SCREEN.width + 60, h: STRIP.height }, { colours: ['#5b3d26', '#1e140c', '#6a4a2e'], count: 900, length: 60, width: 1.2, angle: 0, spread: 0.02, alpha: 0.4 });
  b.fillStyle = '#6a4a2e';
  b.fillRect(0, 0, SCREEN.width, 2);
  // Carved pockets: a dark recess with a lit lower lip, square-cornered like chisel work.
  for (let i = 0; i < SLOT.count; i += 1) {
    const x = SLOT.x + i * (SLOT.size + SLOT.gap);
    b.fillStyle = '#170f09';
    b.fillRect(x, SLOT.y, SLOT.size, SLOT.size);
    b.fillStyle = 'rgba(0,0,0,0.5)';
    b.fillRect(x, SLOT.y, SLOT.size, 4);
    b.fillStyle = 'rgba(160,110,60,0.35)';
    b.fillRect(x, SLOT.y + SLOT.size - 2, SLOT.size, 2);
    b.fillStyle = rgba('#efe4c8', 0.25);
    b.font = `11px ${FONT_SERIF}`;
    b.fillText(String(i + 1), x + 4, SLOT.y + 13);
  }
  for (let i = 0; i < 40; i += 1) {
    b.fillStyle = 'rgba(0,0,0,0.2)';
    b.fillRect(range(rng, 0, SCREEN.width), range(rng, 0, STRIP.height), 1.5, 1.5);
  }
  board = { canvas: c, scale };
  return c;
}

/** Which inventory pocket is under (x, y), or -1. */
export function slotAt(x, y) {
  if (y < SLOT.y || y > SLOT.y + SLOT.size) return -1;
  const i = Math.floor((x - SLOT.x) / (SLOT.size + SLOT.gap));
  if (i < 0 || i >= SLOT.count) return -1;
  const within = x - SLOT.x - i * (SLOT.size + SLOT.gap);
  return within <= SLOT.size ? i : -1;
}

function talkLayout(options) {
  const perCol = 6;
  return options.map((o, i) => ({ x: TALK.x + Math.floor(i / perCol) * TALK.colWidth, y: TALK.y + 30 + (i % perCol) * TALK.line }));
}

/** Which dialogue choice is under (x, y), or -1. */
export function choiceAt(options, x, y) {
  const layout = talkLayout(options);
  for (let i = 0; i < layout.length; i += 1) {
    const l = layout[i];
    if (x >= l.x - 8 && x <= l.x + TALK.colWidth - 20 && y >= l.y - 16 && y <= l.y + 5) return i;
  }
  return -1;
}

function outlinedText(ctx, text, x, y, fill, outline = 'rgba(8,10,20,0.9)', width = 4) {
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = width;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** The inventory strip, or the dialogue choices while a conversation is open. */
export function drawStrip(ctx, game, scale) {
  ctx.drawImage(boardCanvas(scale), 0, STRIP.y, SCREEN.width, STRIP.height);
  const s = game.state;
  const hover = slotAt(game.mouse.x, game.mouse.y);
  s.inventory.forEach((item, i) => {
    const x = SLOT.x + i * (SLOT.size + SLOT.gap);
    if (game.selected === item) {
      ctx.fillStyle = rgba(PALETTE.amber, 0.22);
      ctx.fillRect(x, SLOT.y, SLOT.size, SLOT.size);
      ctx.strokeStyle = PALETTE.amber;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, SLOT.y + 1, SLOT.size - 2, SLOT.size - 2);
    } else if (hover === i && !game.talk) {
      ctx.strokeStyle = rgba(PALETTE.paper, 0.5);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1, SLOT.y + 1, SLOT.size - 2, SLOT.size - 2);
    }
    const fresh = game.flash && game.flash.item === item && game.t - game.flash.at < 1.2;
    const lift = fresh ? Math.sin((game.t - game.flash.at) * 12) * 3 * (1.2 - (game.t - game.flash.at)) : 0;
    if (game.selected !== item || hover === i) drawItemIcon(ctx, item, x + SLOT.size / 2, SLOT.y + SLOT.size / 2 - 4 + lift, 56, game.t);
    ctx.font = `10px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = rgba(PALETTE.paper, 0.75);
    ctx.fillText(ITEMS[item].short, x + SLOT.size / 2, SLOT.y + SLOT.size - 6);
    ctx.textAlign = 'left';
  });
  drawRound(ctx, s, game.t);
  if (game.talk) drawTalk(ctx, game);
}

/** The three lamps of the round at the right of the strip: dark, or lit, as Ines lights them. */
function drawRound(ctx, s, t) {
  const lamps = [['quayLamp', 'Quay'], ['stairLamp', 'Stair'], ['beacon', 'Beacon']];
  ctx.font = `italic 12px ${FONT_SERIF}`;
  ctx.fillStyle = rgba(PALETTE.paper, 0.6);
  ctx.textAlign = 'center';
  ctx.fillText("Tonight's round", 850, STRIP.y + 20);
  lamps.forEach(([id, label], i) => {
    const x = 790 + i * 60;
    drawLampHead(ctx, x, STRIP.y + 34, 0.95, s.lit[id] ? 'lit' : 'dark', t);
    ctx.font = `12px ${FONT_SERIF}`;
    ctx.fillStyle = s.lit[id] ? PALETTE.amberHot : rgba(PALETTE.paper, 0.55);
    ctx.fillText(label, x, STRIP.y + 86);
  });
  ctx.textAlign = 'left';
}

function drawTalk(ctx, game) {
  const options = game.talkOptions();
  ctx.fillStyle = 'rgba(26,17,10,0.94)';
  ctx.fillRect(0, TALK.y, SCREEN.width, SCREEN.height - TALK.y);
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(0, TALK.y, SCREEN.width, 2);
  ctx.font = `italic 13px ${FONT_SERIF}`;
  ctx.fillStyle = rgba(PALETTE.paper, 0.6);
  const who = game.talk.choiceSet ? 'What do you tell him?' : `Talking with ${SPEAKER_NAMES[game.talk.npc]}`;
  ctx.fillText(who, TALK.x, TALK.y + 16);
  // While a line is being spoken the choices stay in view, dimmed, so the next question can be read ahead.
  const hover = game.busy ? -1 : choiceAt(options, game.mouse.x, game.mouse.y);
  const layout = talkLayout(options);
  ctx.font = `17px ${FONT_SERIF}`;
  options.forEach((o, i) => {
    const l = layout[i];
    const on = hover === i;
    ctx.fillStyle = on ? PALETTE.amberHot : game.busy ? rgba(PALETTE.paper, 0.45) : PALETTE.paper;
    ctx.fillText(`${i + 1}.  ${o.label}`, l.x + (on ? 6 : 0), l.y);
  });
}

/** Where a speaker's line hangs: over Ines's hat, over an NPC, or across the top for the narrator. */
function speechAnchor(game, who) {
  if (who === 'ines') {
    const i = game.ines;
    return [i.x, i.y - 136 * i.scale];
  }
  const fixed = game.scene.speakers?.[who];
  if (fixed) return fixed;
  return null;
}

/** Where the current line's words go: wrapped lines and the box they fill. */
function speechLayout(ctx, game) {
  const line = game.line;
  if (!line) return null;
  const anchor = speechAnchor(game, line.who);
  if (!anchor) {
    ctx.font = `italic 18px ${FONT_SERIF}`;
    const lines = wrap(ctx, line.text, 760);
    return { narrator: true, lines, box: [0, 10, SCREEN.width, 18 + lines.length * 24] };
  }
  ctx.font = `19px ${FONT_SERIF}`;
  const lines = wrap(ctx, line.text, 380);
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const x = Math.max(widest / 2 + 12, Math.min(SCREEN.width - widest / 2 - 12, anchor[0]));
  const top = Math.max(16, anchor[1] - lines.length * 23);
  return { narrator: false, lines, x, top, box: [x - widest / 2 - 6, top, widest + 12, lines.length * 23 + 8] };
}

export function drawSpeech(ctx, game) {
  const layout = speechLayout(ctx, game);
  if (!layout) return;
  ctx.textAlign = 'center';
  if (layout.narrator) {
    // Narration: an italic band across the top of the scene.
    ctx.font = `italic 18px ${FONT_SERIF}`;
    ctx.fillStyle = 'rgba(12,14,26,0.62)';
    ctx.fillRect(...layout.box);
    layout.lines.forEach((l, i) => outlinedText(ctx, l, SCREEN.width / 2, 34 + i * 24, SPEECH_COLOURS.narrator, 'rgba(8,10,20,0.6)', 3));
    ctx.textAlign = 'left';
    return;
  }
  // A soft shadow of dusk behind the words keeps them readable over a busy painting.
  ctx.font = `19px ${FONT_SERIF}`;
  ctx.save();
  ctx.shadowColor = 'rgba(6,8,16,0.9)';
  ctx.shadowBlur = 10;
  layout.lines.forEach((l, i) => outlinedText(ctx, l, layout.x, layout.top + i * 23 + 18, SPEECH_COLOURS[game.line.who] ?? PALETTE.paper));
  ctx.restore();
  ctx.textAlign = 'left';
}

function overlaps(a, b) {
  return a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
}

/** Small markers on everything usable in the scene, with names: shown on entering, and while H is held. */
export function drawHints(ctx, game) {
  if (!game.hintsShown || game.talk) return;
  const speech = speechLayout(ctx, game);
  ctx.font = `13px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  for (const h of game.hotspots()) {
    if (game.line && h.id === game.line.who) continue;
    const [x, y, w, hh] = h.rect;
    // A marker hidden under the words being spoken would only muddle them.
    if (speech && overlaps(speech.box, [x + w / 2 - 50, y + hh / 2 - 26, 100, 34])) continue;
    const cx = x + w / 2;
    const cy = y + hh / 2;
    const pulse = 1 + Math.sin(game.t * 4) * 0.12;
    ctx.strokeStyle = rgba(PALETTE.paper, 0.9);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 7 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
    outlinedText(ctx, h.name, cx, cy - 13, PALETTE.paper, 'rgba(8,10,20,0.85)', 3);
  }
  ctx.textAlign = 'left';
}

/** The pointer: a different shape for each thing a click would do, and the held item when there is one. */
export function drawCursor(ctx, game, info) {
  const { x, y } = game.mouse;
  if (x < 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const ink = '#14161f';
  const paper = PALETTE.paper;
  switch (info.cursor) {
    case 'walk':
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = paper;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = paper;
      ctx.fillRect(-1, -1, 2, 2);
      break;
    case 'look':
      ctx.fillStyle = paper;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(0, -12, 14, 0);
      ctx.quadraticCurveTo(0, 12, -14, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a5a7a';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'talk':
      ctx.fillStyle = paper;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -12);
      ctx.lineTo(14, -12);
      ctx.lineTo(14, 6);
      ctx.lineTo(-2, 6);
      ctx.lineTo(-9, 13);
      ctx.lineTo(-8, 6);
      ctx.lineTo(-14, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      for (let i = -1; i <= 1; i += 1) ctx.fillRect(i * 7 - 1.5, -4, 3, 3);
      break;
    case 'use':
    case 'take':
      // A hand: palm and fingers, reaching (use) or open to grab (take).
      ctx.fillStyle = paper;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 14);
      ctx.lineTo(-9, 2);
      if (info.cursor === 'use') {
        ctx.lineTo(-3, 0);
        ctx.lineTo(-3, -14);
        ctx.quadraticCurveTo(0, -17, 2, -14);
        ctx.lineTo(2, -3);
        ctx.lineTo(9, -2);
      } else {
        ctx.lineTo(-7, -8);
        ctx.lineTo(-3, -9);
        ctx.lineTo(-2, -3);
        ctx.lineTo(0, -12);
        ctx.lineTo(4, -12);
        ctx.lineTo(4, -3);
        ctx.lineTo(7, -9);
        ctx.lineTo(10, -7);
      }
      ctx.lineTo(9, 8);
      ctx.lineTo(6, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'exitLeft':
    case 'exitRight':
    case 'exitUp': {
      const a = info.cursor === 'exitLeft' ? Math.PI : info.cursor === 'exitRight' ? 0 : -Math.PI / 4;
      ctx.rotate(a);
      ctx.fillStyle = paper;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, -5);
      ctx.lineTo(2, -5);
      ctx.lineTo(2, -12);
      ctx.lineTo(15, 0);
      ctx.lineTo(2, 12);
      ctx.lineTo(2, 5);
      ctx.lineTo(-12, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'item':
      if (game.selected) drawItemIcon(ctx, game.selected, 10, 10, 40, game.t);
      ctx.fillStyle = paper;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 12);
      ctx.lineTo(4, 9);
      ctx.lineTo(9, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    default:
      ctx.fillStyle = paper;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 17);
      ctx.lineTo(5, 13);
      ctx.lineTo(9, 21);
      ctx.lineTo(12, 19);
      ctx.lineTo(8, 12);
      ctx.lineTo(14, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
  }
  ctx.restore();
  if (info.label) {
    ctx.font = `16px ${FONT_SERIF}`;
    const w = ctx.measureText(info.label).width;
    const lx = Math.max(8, Math.min(SCREEN.width - w - 8, x - w / 2));
    const ly = y > 60 ? y - 24 : y + 40;
    outlinedText(ctx, info.label, lx, ly, PALETTE.amberHot, 'rgba(8,10,20,0.92)', 4);
  }
}

/** The ring that marks where a walk click landed, widening and fading over half a second. */
export function drawRipple(ctx, game) {
  const r = game.ripple;
  if (!r) return;
  const age = game.t - r.at;
  if (age > 0.6) return;
  const k = age / 0.6;
  ctx.strokeStyle = rgba(PALETTE.paper, 0.8 * (1 - k));
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(r.x, r.y, 6 + k * 22, 2 + k * 6, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawFade(ctx, game) {
  if (!game.fade) return;
  const f = game.fade.t < 0.22 ? game.fade.t / 0.22 : 1 - (game.fade.t - 0.22) / 0.23;
  ctx.fillStyle = `rgba(8,9,16,${Math.max(0, Math.min(1, f))})`;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
}

/** Tobiah's logbook, open across the screen: one entry a page. */
export function drawLogbook(ctx, game) {
  if (!game.reading) return;
  ctx.fillStyle = 'rgba(8,9,16,0.7)';
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
  const x = 220;
  const y = 90;
  const w = 520;
  const h = 300;
  ctx.fillStyle = '#4a2f22';
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  ctx.fillStyle = '#e9dcbc';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(120,90,50,0.12)';
  for (let i = 0; i < 9; i += 1) ctx.fillRect(x + 30, y + 70 + i * 24, w - 60, 1);
  ctx.fillStyle = '#5a3a28';
  ctx.font = `italic 15px ${FONT_SERIF}`;
  ctx.fillText(`Tobiah Rusk, Lamplighter. Log, page ${game.reading.page + 1} of ${LOGBOOK.length}`, x + 30, y + 40);
  ctx.font = `italic 20px ${FONT_SERIF}`;
  ctx.fillStyle = '#2a2a3a';
  wrap(ctx, LOGBOOK[game.reading.page], w - 70).forEach((l, i) => ctx.fillText(l, x + 34, y + 92 + i * 30));
  ctx.font = `13px ${FONT_SERIF}`;
  ctx.fillStyle = '#7a6a50';
  ctx.fillText('Click or Space: next page  ·  Right-click: back  ·  Esc: close', x + 30, y + h - 20);
}

/** The title screen, over the quay at dusk. */
export function drawTitle(ctx, game, hasSave) {
  ctx.fillStyle = 'rgba(10,12,24,0.45)';
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
  ctx.textAlign = 'center';
  ctx.font = `italic 22px ${FONT_SERIF}`;
  outlinedText(ctx, 'The Lamplighter of', SCREEN.width / 2, 120, PALETTE.paper, 'rgba(8,10,20,0.8)', 4);
  ctx.font = `bold 58px ${FONT_SERIF}`;
  outlinedText(ctx, 'Gull Stair', SCREEN.width / 2, 178, PALETTE.amberHot, 'rgba(8,10,20,0.85)', 6);
  ctx.font = `17px ${FONT_SERIF}`;
  outlinedText(ctx, 'Fog is coming in. The Petrel is still at sea. Light the three lamps and bring her home.', SCREEN.width / 2, 216, PALETTE.paper, 'rgba(8,10,20,0.8)', 4);
  const items = titleItems(hasSave);
  items.forEach((item) => {
    const on = game.mouse.y > item.y - 26 && game.mouse.y < item.y + 8 && Math.abs(game.mouse.x - SCREEN.width / 2) < 120;
    ctx.font = `${on ? 'bold ' : ''}26px ${FONT_SERIF}`;
    outlinedText(ctx, item.label, SCREEN.width / 2, item.y, on ? PALETTE.amberHot : PALETTE.paper, 'rgba(8,10,20,0.85)', 5);
  });
  ctx.font = `14px ${FONT_SERIF}`;
  outlinedText(ctx, 'Click to walk and use  ·  Right-click to look  ·  Hold H to see what you can use  ·  1-7 pick up items  ·  M mutes', SCREEN.width / 2, 520, rgba(PALETTE.paper, 0.85), 'rgba(8,10,20,0.8)', 3);
  ctx.textAlign = 'left';
}

export function titleItems(hasSave) {
  return hasSave ? [{ id: 'continue', label: 'Continue', y: 300 }, { id: 'new', label: 'Begin again', y: 344 }] : [{ id: 'new', label: 'Begin', y: 310 }];
}

/** The closing card: what happened tonight, built from what Ines actually did. */
export function drawEndingCard(ctx, game) {
  const e = game.ending;
  if (!e || !e.card) return;
  const s = game.state;
  const a = Math.min(1, (game.t - e.cardAt) / 1.2);
  ctx.fillStyle = `rgba(10,11,20,${0.78 * a})`;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.font = `bold 40px ${FONT_SERIF}`;
  outlinedText(ctx, 'The Petrel is home.', SCREEN.width / 2, 110, PALETTE.amberHot);
  const names = { quayLamp: 'the quay lamp', stairLamp: 'the stair lamp', beacon: 'the beacon' };
  const lines = [
    `Lit, in this order: ${s.order.map((l) => names[l]).join(', ')}.`,
    `Matches struck: ${s.counters.matchesStruck}.${s.counters.matchesStruck <= 3 ? ' Tobiah would approve.' : ' The wind had a few.'}`,
    s.flags.loafBitten ? 'The loaf reached Maren one corner short.' : 'The loaf reached Maren whole.',
    s.flags.toldPellTruth ? 'Pell came down to the quay, apron and all.' : 'Pell watched from the stair, and lifted a hand.',
    s.flags.rangBell ? 'The lifeboat men are still grumbling about that bell.' : 'The lifeboat bell was left in peace.',
    s.flags.readLogbook ? "You read Tobiah's log to the last page." : "Tobiah's log is still on the bench, unread.",
  ];
  ctx.font = `19px ${FONT_SERIF}`;
  lines.forEach((l, i) => outlinedText(ctx, l, SCREEN.width / 2, 178 + i * 36, PALETTE.paper, 'rgba(8,10,20,0.7)', 3));
  ctx.font = `italic 15px ${FONT_SERIF}`;
  outlinedText(ctx, 'The Lamplighter of Gull Stair  ·  click to return to the title', SCREEN.width / 2, 470, rgba(PALETTE.paper, 0.7), 'rgba(8,10,20,0.7)', 3);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
  void shade;
}
