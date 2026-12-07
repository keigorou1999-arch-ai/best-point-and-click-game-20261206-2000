// Scene 2, Gull Stair: the stepped street that climbs from the harbour to the hill. A landing halfway
// up holds Pell's bakery and the stair lamp on its iron bracket; one worn step on the lower flight
// sings when it is trodden on, which is where old Tobiah hid his spare wicks.
import { PALETTE } from '../config.js';
import { range } from '../rng.js';
import { glow, masonry, mix, paintedShape, rgba, shade, strokes, verticalWash, grain } from '../paint/brush.js';
import { drawLampHead, paintWallBracket } from '../paint/lamps.js';
import { drawCat, drawPell } from '../actors.js';

export const STAIR_LAMP = { x: 676, y: 176, size: 1.05 };
/** The singing step: where it lies on the lower flight, as an x range along the track. */
export const SINGING_STEP = { x0: 214, x1: 246, y: 366 };
export const PELL_DOOR = { x: 494, y: 306 };
export const CAT_SILL = { x: 800, y: 150 };

const LOWER = { x0: 40, y0: 426, x1: 380, y1: 306 };
const UPPER = { x0: 620, y0: 306, x1: 920, y1: 170 };

function stairY(x) {
  if (x <= LOWER.x1) return LOWER.y0 + ((x - LOWER.x0) / (LOWER.x1 - LOWER.x0)) * (LOWER.y1 - LOWER.y0);
  if (x <= UPPER.x0) return LOWER.y1;
  return UPPER.y0 + ((x - UPPER.x0) / (UPPER.x1 - UPPER.x0)) * (UPPER.y1 - UPPER.y0);
}

function paintView(ctx, rng) {
  // A gap between roofs looks back down at the harbour: sky, then sea with the Teeth small in it.
  verticalWash(ctx, 0, 0, 960, 200, [
    [0, '#1c2136'],
    [0.6, '#4a4668'],
    [1, '#a77a7e'],
  ]);
  strokes(ctx, rng, { x: 0, y: 20, w: 960, h: 120 }, { colours: ['#5d5a7c', '#7a6880', '#3a3e5e'], count: 180, length: 60, width: 4, angle: 0, spread: 0.05, alpha: 0.3 });
  verticalWash(ctx, 0, 128, 400, 60, [
    [0, '#5b6a7a'],
    [1, '#263c47'],
  ]);
  strokes(ctx, rng, { x: 0, y: 130, w: 400, h: 50 }, { colours: ['#7c96a0', '#1f3540'], count: 120, length: 18, width: 1.4, angle: 0, spread: 0.02, alpha: 0.35 });
  for (const [x, w] of [[96, 10], [112, 7], [126, 12]]) {
    paintedShape(ctx, rng, [[x - w / 2, 150], [x, 140], [x + w / 2, 150]], '#171a22', null);
  }
}

function paintHouse(ctx, rng, x, w, roofY, baseY, wall) {
  paintedShape(ctx, rng, [[x, roofY], [x + w, roofY], [x + w, baseY], [x, baseY]], wall, { colours: ['#ffffff', shade(wall, -0.3), '#b7b9a8'], density: 30, length: 10, angle: 1.57, spread: 0.2, alpha: 0.18, wobble: 1 });
  // Slate roof edge and a chimney.
  paintedShape(ctx, rng, [[x - 10, roofY + 4], [x + w + 10, roofY + 4], [x + w, roofY - 26], [x, roofY - 26]], '#2c2a33', { colours: ['#4a4650', '#1c1b22'], density: 20, length: 14, angle: 0, alpha: 0.4 });
  ctx.fillStyle = '#3a3438';
  ctx.fillRect(x + w * 0.7, roofY - 52, 18, 30);
  // Weathering streaks below the eaves.
  strokes(ctx, rng, { x, y: roofY + 6, w, h: 30 }, { colours: ['#6d6a68'], count: Math.round(w / 6), length: 18, width: 1.2, angle: 1.57, spread: 0.05, alpha: 0.22 });
}

function paintHouses(ctx, rng) {
  paintHouse(ctx, rng, -20, 300, 168, 440, '#cdc6b4');
  paintHouse(ctx, rng, 280, 120, 120, 440, '#bdb8a8');
  paintHouse(ctx, rng, 400, 250, 136, 440, '#d6ccb2');
  paintHouse(ctx, rng, 650, 330, 70, 440, '#c4c0b2');
  // Lower cottage: a blue door and a shuttered window.
  ctx.fillStyle = '#34506a';
  ctx.fillRect(118, 246, 40, 72);
  ctx.fillStyle = '#1f2f40';
  ctx.fillRect(122, 250, 32, 30);
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath();
  ctx.arc(150, 288, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d5a48';
  ctx.fillRect(196, 214, 18, 34);
  ctx.fillRect(238, 214, 18, 34);
  ctx.fillStyle = '#20252e';
  ctx.fillRect(214, 214, 24, 34);
  // Pell's bakery: a wide bowed window full of warm light and loaves, the half-door, a hanging sign.
  ctx.fillStyle = '#5b3a24';
  ctx.fillRect(536, 200, 98, 76);
  ctx.fillStyle = '#f1c27a';
  ctx.fillRect(542, 206, 86, 64);
  glow(ctx, 585, 238, 90, PALETTE.amber, 0.45);
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = shade('#b9773c', range(rng, -0.1, 0.1));
    ctx.beginPath();
    ctx.ellipse(556 + i * 20, 258, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba('#5b3a24', 0.6);
    ctx.beginPath();
    ctx.moveTo(551 + i * 20, 256);
    ctx.lineTo(561 + i * 20, 258);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5b3a24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(585, 206);
  ctx.lineTo(585, 270);
  ctx.moveTo(542, 238);
  ctx.lineTo(628, 238);
  ctx.stroke();
  // Doorway: the dark interior behind Pell, with the oven's glow at the back.
  ctx.fillStyle = '#2a1c14';
  ctx.fillRect(462, 196, 64, 110);
  glow(ctx, 494, 240, 40, '#ff9a4a', 0.4);
  ctx.fillStyle = '#6b4428';
  ctx.fillRect(460, 262, 68, 44);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(460, 258, 68, 6);
  // Sign: a wooden board on a bracket, a loaf and a gull painted on it.
  ctx.strokeStyle = '#1e2026';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(440, 166);
  ctx.lineTo(490, 166);
  ctx.moveTo(452, 166);
  ctx.lineTo(452, 172);
  ctx.moveTo(480, 166);
  ctx.lineTo(480, 172);
  ctx.stroke();
  ctx.fillStyle = '#7a4e2c';
  ctx.fillRect(440, 172, 52, 26);
  ctx.fillStyle = '#efe4c8';
  ctx.font = "bold 9px Georgia, serif";
  ctx.textAlign = 'center';
  ctx.fillText('PELL', 466, 183);
  ctx.font = "italic 8px Georgia, serif";
  ctx.fillText('bread & oil', 466, 193);
  // Upper house: a sash window with a sill where the cat sits.
  ctx.fillStyle = '#263044';
  ctx.fillRect(776, 104, 50, 46);
  ctx.strokeStyle = '#e8e2d2';
  ctx.lineWidth = 3;
  ctx.strokeRect(776, 104, 50, 46);
  ctx.beginPath();
  ctx.moveTo(776, 127);
  ctx.lineTo(826, 127);
  ctx.stroke();
  ctx.fillStyle = '#b6b0a2';
  ctx.fillRect(770, 150, 62, 6);
  // Laundry strung across the gap: a shirt, a striped vest and two cloths.
  ctx.strokeStyle = '#2a2a30';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(280, 92);
  ctx.quadraticCurveTo(350, 112, 410, 100);
  ctx.stroke();
  const cloth = [[300, '#d8d0bc', 18, 22], [326, '#5d7590', 16, 26], [350, '#d8d0bc', 12, 14], [372, '#a2583c', 14, 18]];
  for (const [cx, colour, cw, ch] of cloth) {
    const cy = 96 + Math.sin((cx - 280) / 40) * 6;
    paintedShape(ctx, rng, [[cx, cy], [cx + cw, cy], [cx + cw - 1, cy + ch], [cx + 1, cy + ch]], colour, { colours: [shade(colour, -0.2)], density: 10, length: 5, angle: 1.57, alpha: 0.3, wobble: 0.8 });
  }
}

function paintSteps(ctx, rng) {
  // The stone mass under the steps, then each tread and riser, then the iron handrail in front.
  ctx.beginPath();
  ctx.moveTo(LOWER.x0 - 60, 440);
  ctx.lineTo(LOWER.x0 - 60, LOWER.y0);
  ctx.lineTo(LOWER.x1, LOWER.y1);
  ctx.lineTo(UPPER.x0, UPPER.y0);
  ctx.lineTo(UPPER.x1, UPPER.y1);
  ctx.lineTo(980, UPPER.y1);
  ctx.lineTo(980, 440);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  masonry(ctx, rng, { x: 0, y: 160, w: 960, h: 280 }, { base: '#7b776f', rowHeight: 18, blockWidth: 40, joint: '#38373b' });
  verticalWash(ctx, 0, 160, 960, 280, [
    [0, 'rgba(20,22,34,0)'],
    [1, 'rgba(20,22,34,0.55)'],
  ]);
  ctx.restore();
  const flights = [LOWER, UPPER];
  for (const f of flights) {
    const n = Math.round((f.y0 - f.y1) / 12);
    const stepW = (f.x1 - f.x0) / n;
    const stepH = (f.y0 - f.y1) / n;
    for (let i = 0; i < n; i += 1) {
      const x = f.x0 + i * stepW;
      const y = f.y0 - i * stepH;
      const worn = f === LOWER && x + stepW / 2 > SINGING_STEP.x0 && x + stepW / 2 < SINGING_STEP.x1;
      ctx.fillStyle = shade(worn ? '#a29a8a' : '#948f86', range(rng, -0.06, 0.06));
      ctx.fillRect(x - 2, y - stepH - 3, stepW + 4, 5);
      ctx.fillStyle = '#4a4848';
      ctx.fillRect(x - 2, y - stepH + 2, stepW + 4, stepH - 2);
      if (worn) {
        // A hairline crack and a dip worn into the tread: easy to miss until it sings.
        ctx.strokeStyle = '#3a3836';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 4, y - stepH);
        ctx.lineTo(x + stepW * 0.5, y - stepH + 3);
        ctx.lineTo(x + stepW - 3, y - stepH + 1);
        ctx.stroke();
      }
    }
  }
  ctx.fillStyle = '#948f86';
  ctx.fillRect(LOWER.x1, LOWER.y1 - 3, UPPER.x0 - LOWER.x1, 6);
  // Handrail posts and the rail, a strong dark line on the open side of the stair.
  ctx.strokeStyle = '#17181e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const railLift = 54;
  ctx.moveTo(LOWER.x0, LOWER.y0 - railLift);
  ctx.lineTo(LOWER.x1, LOWER.y1 - railLift);
  ctx.moveTo(UPPER.x0, UPPER.y0 - railLift);
  ctx.lineTo(UPPER.x1, UPPER.y1 - railLift);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let x = LOWER.x0 + 10; x < 940; x += 46) {
    if (x > LOWER.x1 && x < UPPER.x0) continue;
    const y = stairY(x);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - railLift);
    ctx.stroke();
  }
}

/** What moves on the stair: the lamp head, Pell at his door, the cat, and the step once it has sung. */
export function drawStairLive(ctx, view) {
  const { s, t, speaker } = view;
  drawLampHead(ctx, STAIR_LAMP.x, STAIR_LAMP.y, STAIR_LAMP.size, s.lit.stairLamp ? 'lit' : 'dark', t);
  drawPell(ctx, PELL_DOOR.x, 262, t, speaker === 'pell');
  drawCat(ctx, CAT_SILL.x, CAT_SILL.y, t, s.lit.stairLamp);
  if (s.flags.stepOpened) {
    ctx.fillStyle = '#16151a';
    ctx.fillRect(SINGING_STEP.x0 + 4, SINGING_STEP.y - 6, SINGING_STEP.x1 - SINGING_STEP.x0 - 6, 6);
    ctx.fillStyle = '#948f86';
    ctx.save();
    ctx.translate(SINGING_STEP.x1 + 8, SINGING_STEP.y - 4);
    ctx.rotate(0.35);
    ctx.fillRect(-12, -3, 24, 6);
    ctx.restore();
  } else if (s.flags.heardStep) {
    // A faint pale line along the tread that sang, once you know to look.
    ctx.fillStyle = rgba('#e8e0c8', 0.25 + Math.sin(t * 2) * 0.08);
    ctx.fillRect(SINGING_STEP.x0 + 4, SINGING_STEP.y - 7, SINGING_STEP.x1 - SINGING_STEP.x0 - 6, 2);
  }
}

/** A sash window: dark glass, or curtained and lit from inside. */
function paintWindow(ctx, x, y, w, h, lit) {
  ctx.fillStyle = '#e4ddcc';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = lit ? '#e9b064' : '#28324a';
  ctx.fillRect(x, y, w, h);
  if (lit) {
    glow(ctx, x + w / 2, y + h / 2, w * 1.4, PALETTE.amber, 0.3);
    ctx.fillStyle = '#9b4a2e';
    ctx.fillRect(x, y, w * 0.22, h);
    ctx.fillRect(x + w * 0.78, y, w * 0.22, h);
  } else {
    ctx.fillStyle = 'rgba(160,180,210,0.18)';
    ctx.fillRect(x + 3, y + 3, w * 0.3, h * 0.4);
  }
  ctx.strokeStyle = '#e4ddcc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.fillStyle = '#b6b0a2';
  ctx.fillRect(x - 5, y + h + 3, w + 10, 4);
}

/** The lived-in things on the walls: more windows, drainpipes, a pot of geraniums, ivy, a house number. */
function paintHouseDetails(ctx, rng) {
  paintWindow(ctx, 40, 206, 40, 44, true);
  paintWindow(ctx, 332, 150, 30, 34, false);
  paintWindow(ctx, 692, 132, 34, 40, false);
  paintWindow(ctx, 880, 92, 40, 46, true);
  // Geraniums on the lit window's sill.
  ctx.fillStyle = '#8a4a2a';
  ctx.fillRect(44, 254, 32, 9);
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = i % 3 ? '#4e6a3a' : '#c4443a';
    ctx.beginPath();
    ctx.arc(46 + i * 3.6, 250 - (i % 2) * 3, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cast-iron drainpipes, each with a hopper at the top.
  for (const [x, top] of [[272, 150], [758, 70]]) {
    ctx.fillStyle = '#2a2c34';
    ctx.fillRect(x, top, 5, 440 - top);
    ctx.fillRect(x - 4, top, 13, 8);
    for (let y = top + 40; y < 440; y += 60) ctx.fillRect(x - 1.5, y, 8, 3);
  }
  // Ivy climbing the upper house from the stair.
  strokes(ctx, rng, { x: 840, y: 150, w: 70, h: 90 }, { colours: ['#3e5a34', '#56743e', '#2a3e24'], count: 160, length: 6, width: 3, angle: -1.2, spread: 1.6, alpha: 0.85 });
  // The blue door's number, painted on the lintel.
  ctx.fillStyle = '#e8e2d2';
  ctx.font = "bold 10px Georgia, serif";
  ctx.textAlign = 'center';
  ctx.fillText('7', 138, 240);
  ctx.textAlign = 'left';
  // Damp and soot where the walls meet the steps.
  strokes(ctx, rng, { x: 0, y: 300, w: 960, h: 60 }, { colours: ['#4a4a4e', '#5e5a52'], count: 220, length: 22, width: 2, angle: 1.57, spread: 0.1, alpha: 0.18 });
}

export function paintStair(ctx, rng) {
  paintView(ctx, rng);
  paintHouses(ctx, rng);
  paintHouseDetails(ctx, rng);
  paintWallBracket(ctx, 650, STAIR_LAMP.y - 6, 30);
  paintSteps(ctx, rng);
  // Low fog pooling in the bottom-left, where the stair goes down toward the water.
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = rgba(mix('#9aa6b8', '#5a6278', i / 6), 0.08);
    ctx.beginPath();
    ctx.ellipse(range(rng, 0, 360), range(rng, 380, 440), range(rng, 120, 220), range(rng, 18, 30), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  grain(ctx, rng, 960, 440, 3500);
}

export const stairScene = {
  id: 'stair',
  title: 'Gull Stair',
  seed: 23,
  paint: paintStair,
  drawLive: drawStairLive,
  speakers: { pell: [PELL_DOOR.x, 186] },
  track: [[50, 422], [380, 306], [620, 306], [912, 172], [944, 170]],
  scale: () => 0.84,
  darkness: 0.88,
  hotspots: [
    { id: 'pell', name: 'Pell the baker', rect: [462, 200, 64, 106], stand: [414, 306], face: 'right', verb: 'talk' },
    { id: 'stairLamp', name: 'Stair lamp', rect: [652, 150, 48, 66], stand: [640, 298], face: 'right', verb: 'use' },
    { id: 'singingStep', name: 'Singing step', rect: [206, 348, 50, 26], stand: [196, 376], face: 'right', verb: 'use', when: (s) => s.flags.heardStep && !s.flags.stepOpened },
    { id: 'stepHole', name: 'Hollow under the step', rect: [206, 348, 50, 26], stand: [196, 376], face: 'right', verb: 'look', when: (s) => s.flags.stepOpened },
    { id: 'bakeryWindow', name: 'Bakery window', rect: [538, 202, 96, 72], stand: [584, 306], face: 'right', verb: 'look' },
    { id: 'cat', name: 'Cat on the sill', rect: [770, 118, 64, 40], stand: [790, 226], face: 'right', verb: 'talk' },
    { id: 'blueDoor', name: 'Blue door', rect: [114, 242, 48, 80], stand: [140, 390], face: 'left', verb: 'use' },
    { id: 'laundry', name: 'Washing line', rect: [284, 88, 130, 40], stand: [330, 324], face: 'right', verb: 'look' },
    { id: 'toQuay', name: 'Down to the quay', rect: [0, 330, 70, 110], stand: [50, 422], face: 'left', verb: 'exit', to: 'quay', arrive: 'bottom' },
    { id: 'toBeacon', name: 'Up to the beacon', rect: [880, 80, 80, 90], stand: [944, 170], face: 'right', verb: 'exit', to: 'beacon', arrive: 'path' },
  ],
  entries: { bottom: [70, 415], top: [920, 170] },
  lights: [
    { id: 'always', x: 60, y: 228, radius: 70, strength: 0.6 },
    { id: 'always', x: 900, y: 115, radius: 70, strength: 0.6 },
    { id: 'stairLamp', x: STAIR_LAMP.x, y: STAIR_LAMP.y + 40, radius: 230 },
    { id: 'stairLamp', x: STAIR_LAMP.x - 20, y: 300, radius: 200, strength: 0.9 },
    { id: 'always', x: 585, y: 240, radius: 120, strength: 0.7 },
  ],
  stairY,
};
