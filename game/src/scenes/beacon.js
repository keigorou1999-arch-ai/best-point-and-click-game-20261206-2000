// Scene 3, The Beacon: the bare hilltop above the town, where the wind never stops. The round beacon
// tower stands inside a dry-stone wall with a latched iron gate; Tobiah's logbook lies on the bench,
// and his spyglass on its tripod looks out over the fog to where the Petrel is searching.
import { PALETTE } from '../config.js';
import { range } from '../rng.js';
import { glow, masonry, paintedShape, rgba, shade, strokes, verticalWash, grain } from '../paint/brush.js';
import { drawBeaconCage } from '../paint/lamps.js';

export const BEACON = { x: 668, y: 104 };
export const GATE = { x: 528, y: 396 };

function paintNight(ctx, rng) {
  verticalWash(ctx, 0, 0, 960, 250, [
    [0, '#121628'],
    [0.55, '#2c3150'],
    [0.9, '#6c5f78'],
    [1, '#9b7a80'],
  ]);
  // First stars, few and faint: the fog is coming.
  for (let i = 0; i < 60; i += 1) {
    ctx.fillStyle = rgba('#e8e6f0', range(rng, 0.2, 0.7));
    const s = range(rng, 0.8, 1.8);
    ctx.fillRect(range(rng, 0, 960), range(rng, 0, 150), s, s);
  }
  strokes(ctx, rng, { x: -50, y: 120, w: 1060, h: 110 }, { colours: ['#4a4a6a', '#7a6a80', '#2a2e48'], count: 200, length: 80, width: 5, angle: 0, spread: 0.03, alpha: 0.3 });
  // The sea far below, then fog banks rolling over it.
  verticalWash(ctx, 0, 236, 960, 110, [
    [0, '#4b5870'],
    [1, '#1c2c38'],
  ]);
  strokes(ctx, rng, { x: 0, y: 238, w: 960, h: 100 }, { colours: ['#6a8090', '#1a2a34'], count: 260, length: 30, width: 1.4, angle: 0, spread: 0.02, alpha: 0.3 });
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = rgba('#b8c0d0', 0.1);
    ctx.beginPath();
    ctx.ellipse(range(rng, 0, 960), range(rng, 250, 320), range(rng, 120, 260), range(rng, 10, 20), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintHill(ctx, rng) {
  // The hill's crown: a cliff edge at the left, rising gently to the tower yard.
  paintedShape(ctx, rng, [[0, 360], [70, 338], [200, 330], [420, 326], [700, 320], [960, 314], [960, 440], [0, 440]], '#3a4630', { colours: ['#566444', '#26301e', '#6b7550'], density: 18, length: 14, angle: -1.25, spread: 0.35, alpha: 0.45 });
  // Wind-bent grass along the crest.
  strokes(ctx, rng, { x: 0, y: 316, w: 960, h: 40 }, { colours: ['#7d8a5c', '#4a5636', '#a39a6a'], count: 600, length: 16, width: 1.4, angle: -1.15, spread: 0.2, alpha: 0.55 });
  // The worn path, a pale ribbon from the stair head to the gate.
  paintedShape(ctx, rng, [[0, 400], [200, 392], [520, 388], [720, 384], [720, 404], [520, 410], [200, 416], [0, 424]], '#7a7462', { colours: ['#968e74', '#5a5446'], density: 20, length: 10, angle: 0, alpha: 0.35 });
}

function paintTower(ctx, rng) {
  // A round tower, shaded so it reads as a cylinder: light on the seaward left, dark on the right.
  const x0 = 620;
  const x1 = 716;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, 128, x1 - x0, 268);
  ctx.clip();
  masonry(ctx, rng, { x: x0, y: 128, w: x1 - x0, h: 268 }, { base: '#8f8a7e', rowHeight: 14, blockWidth: 24, joint: '#3a393c' });
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, 'rgba(255,240,220,0.12)');
  g.addColorStop(0.35, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(12,14,26,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(x0, 128, x1 - x0, 268);
  ctx.restore();
  // Gallery: a stone lip and an iron rail around the top.
  ctx.fillStyle = '#6d6a64';
  ctx.fillRect(x0 - 10, 124, x1 - x0 + 20, 8);
  ctx.strokeStyle = '#15161c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0 - 8, 110);
  ctx.lineTo(x1 + 8, 110);
  for (let x = x0 - 8; x <= x1 + 8; x += 12) {
    ctx.moveTo(x, 110);
    ctx.lineTo(x, 124);
  }
  ctx.stroke();
  // A low arched door and an iron ladder running up the outside to the gallery.
  ctx.fillStyle = '#1c1a20';
  ctx.beginPath();
  ctx.moveTo(652, 396);
  ctx.lineTo(652, 352);
  ctx.quadraticCurveTo(668, 334, 684, 352);
  ctx.lineTo(684, 396);
  ctx.fill();
  ctx.strokeStyle = '#22232a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(698, 130);
  ctx.lineTo(698, 392);
  ctx.moveTo(708, 130);
  ctx.lineTo(708, 392);
  for (let y = 140; y < 392; y += 14) {
    ctx.moveTo(698, y);
    ctx.lineTo(708, y);
  }
  ctx.stroke();
}

function paintYard(ctx, rng) {
  // Dry-stone wall around the tower yard, with a gap for the gate.
  const stones = (xa, xb) => {
    for (let x = xa; x < xb; x += range(rng, 10, 16)) {
      for (let row = 0; row < 3; row += 1) {
        ctx.fillStyle = shade('#76726a', range(rng, -0.2, 0.12));
        ctx.beginPath();
        ctx.ellipse(x + range(rng, -2, 2), 392 - row * 10 + range(rng, -1, 1), range(rng, 6, 9), range(rng, 4, 6), range(rng, -0.3, 0.3), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
  stones(470, 512);
  stones(546, 618);
  stones(722, 960);
  ctx.fillStyle = '#3a3638';
  ctx.fillRect(510, 352, 6, 46);
  ctx.fillRect(542, 352, 6, 46);
}

function paintBenchAndSpyglass(ctx, rng) {
  // Bench: two stone legs and a weathered plank.
  ctx.fillStyle = '#6a665e';
  ctx.fillRect(282, 372, 12, 26);
  ctx.fillRect(348, 372, 12, 26);
  paintedShape(ctx, rng, [[272, 364], [372, 364], [372, 374], [272, 374]], '#7a6248', { colours: ['#9a8060', '#4a3a28'], density: 10, length: 16, angle: 0, alpha: 0.4, wobble: 0.5 });
  // Spyglass on its tripod at the cliff edge, pointing out to sea.
  ctx.strokeStyle = '#2a2622';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(150, 348);
  ctx.lineTo(136, 398);
  ctx.moveTo(150, 348);
  ctx.lineTo(164, 398);
  ctx.moveTo(150, 348);
  ctx.lineTo(150, 400);
  ctx.stroke();
  ctx.save();
  ctx.translate(150, 344);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#a8813e';
  ctx.fillRect(-34, -4, 50, 8);
  ctx.fillStyle = '#7a5a28';
  ctx.fillRect(-42, -5, 10, 10);
  ctx.fillRect(14, -3, 8, 6);
  ctx.restore();
}

/** What moves on the hilltop: the beacon cage, the gate, the logbook on the bench, the Petrel's light. */
export function drawBeaconLive(ctx, view) {
  const { s, t } = view;
  // The Petrel: a wandering red light far out, or, once the beacon burns, close in, waiting by the Teeth.
  const far = !s.lit.beacon;
  const px = far ? 300 + Math.sin(t * 0.3) * 40 : 380;
  const py = far ? 246 : 290;
  if (Math.sin(t * 2.4) > -0.6) {
    glow(ctx, px, py, far ? 8 : 14, '#ff4a3a', 0.9);
    ctx.fillStyle = '#ff7a60';
    ctx.fillRect(px - 1, py - 1, far ? 2.5 : 3.5, far ? 2.5 : 3.5);
  }
  drawBeaconCage(ctx, BEACON.x, BEACON.y, s.lit.beacon, t);
  // The yard gate: shut across the path, or swung back against the wall.
  ctx.strokeStyle = '#1a1b20';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (s.flags.gateOpen) {
    for (let i = 0; i < 4; i += 1) {
      ctx.moveTo(548 + i * 3, 356);
      ctx.lineTo(548 + i * 3, 398);
    }
    ctx.moveTo(548, 362);
    ctx.lineTo(558, 362);
    ctx.moveTo(548, 390);
    ctx.lineTo(558, 390);
  } else {
    for (let x = 518; x <= 540; x += 5.5) {
      ctx.moveTo(x, 358);
      ctx.lineTo(x, 398);
    }
    ctx.moveTo(516, 362);
    ctx.lineTo(542, 362);
    ctx.moveTo(516, 390);
    ctx.lineTo(542, 390);
  }
  ctx.stroke();
  ctx.fillStyle = '#7a6a4a';
  ctx.fillRect(540, 352, 6, 4);
  if (!s.inventory.includes('logbook')) {
    ctx.save();
    ctx.translate(320, 360);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#4a2f22';
    ctx.fillRect(-18, -5, 36, 6);
    ctx.fillStyle = '#efe4c8';
    ctx.fillRect(-16, -7, 32, 3);
    ctx.restore();
  }
}

export function paintBeacon(ctx, rng) {
  paintNight(ctx, rng);
  paintHill(ctx, rng);
  paintTower(ctx, rng);
  paintYard(ctx, rng);
  paintBenchAndSpyglass(ctx, rng);
  grain(ctx, rng, 960, 440, 3500);
}

export const beaconScene = {
  id: 'beacon',
  title: 'The Beacon',
  seed: 37,
  paint: paintBeacon,
  drawLive: drawBeaconLive,
  speakers: {},
  track: [[36, 412], [200, 404], [400, 400], [528, 398], [640, 396]],
  scale: () => 0.92,
  darkness: 0.9,
  /** The gate stops Ines short of the tower yard until it is unlatched. */
  limit: (s) => (s.flags.gateOpen ? Infinity : 492),
  hotspots: [
    { id: 'beacon', name: 'The beacon', rect: [606, 60, 124, 76], stand: [640, 396], face: 'right', verb: 'use' },
    { id: 'tower', name: 'Beacon tower', rect: [620, 136, 96, 260], stand: [640, 396], face: 'right', verb: 'look' },
    { id: 'gate', name: 'Yard gate', rect: [508, 340, 44, 60], stand: [488, 400], face: 'right', verb: 'use', when: (s) => !s.flags.gateOpen },
    { id: 'logbook', name: "Tobiah's logbook", rect: [296, 352, 50, 16], stand: [320, 402], face: 'right', verb: 'take', when: (s) => !s.inventory.includes('logbook') },
    { id: 'bench', name: 'Bench', rect: [270, 362, 104, 38], stand: [320, 402], face: 'right', verb: 'look' },
    { id: 'spyglass', name: 'Spyglass', rect: [100, 330, 80, 70], stand: [190, 405], face: 'left', verb: 'use' },
    { id: 'fogSea', name: 'Fog over the sea', rect: [180, 236, 400, 90], stand: [240, 404], face: 'left', verb: 'look' },
    { id: 'toStairTop', name: 'Down Gull Stair', rect: [0, 360, 48, 80], stand: [36, 412], face: 'left', verb: 'exit', to: 'stair', arrive: 'top' },
  ],
  entries: { path: [60, 410] },
  lights: [{ id: 'beacon', x: BEACON.x, y: BEACON.y + 10, radius: 520 }],
};
