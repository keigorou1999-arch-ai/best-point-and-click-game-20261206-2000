// Scene 1, The Quay: the harbour wall at dusk. Maren mends nets on an upturned crate, the quay lamp
// stands dark at the centre, the Teeth (the rocks that guard the harbour mouth) break the water on
// the left, and the town of Gull Stair climbs the hill on the right to the beacon at its top.
import { PALETTE } from '../config.js';
import { range } from '../rng.js';
import { glow, masonry, mix, paintedShape, rgba, shade, strokes, verticalWash, grain } from '../paint/brush.js';
import { drawLampHead, paintLampPost } from '../paint/lamps.js';
import { drawMaren, drawPetrel } from '../actors.js';

export const QUAY_LAMP = { x: 560, y: 176, size: 1.25 };
export const MAREN_SEAT = { x: 236, y: 398 };
export const PETREL_FAR = { x: 300, y: 212 };
const STAIR_LAMP_FAR = { x: 742, y: 168 };
const BEACON_FAR = { x: 910, y: 18 };

function paintSky(ctx, rng) {
  verticalWash(ctx, 0, 0, 960, 222, [
    [0, '#1b2035'],
    [0.4, '#3a3f63'],
    [0.72, '#8a6f86'],
    [0.9, '#c98b78'],
    [1, '#e2ad86'],
  ]);
  // Long rose and slate cloud bands, laid with the brush flat.
  strokes(ctx, rng, { x: -40, y: 40, w: 1040, h: 120 }, { colours: ['#6e6585', '#8d7087', '#4b4d70'], count: 260, length: 70, width: 5, angle: 0, spread: 0.04, alpha: 0.35 });
  strokes(ctx, rng, { x: -40, y: 150, w: 1040, h: 50 }, { colours: ['#e9b48c', '#d89a80'], count: 120, length: 60, width: 3, angle: 0, spread: 0.03, alpha: 0.3 });
}

function paintSea(ctx, rng) {
  verticalWash(ctx, 0, 214, 960, 120, [
    [0, '#7d6f7c'],
    [0.12, '#4d6472'],
    [1, '#1f3540'],
  ]);
  strokes(ctx, rng, { x: 0, y: 216, w: 960, h: 115 }, { colours: ['#6f8c95', '#2b4954', '#c99a86'], count: 520, length: 26, width: 1.6, angle: 0, spread: 0.02, alpha: 0.35 });
  // The Teeth: three black rock fangs with a white lick of surf around each.
  const teeth = [
    [70, 262, 40, 34],
    [128, 252, 30, 44],
    [176, 266, 46, 26],
  ];
  for (const [x, y, w, h] of teeth) {
    paintedShape(ctx, rng, [[x - w / 2, y + 12], [x - w * 0.3, y - h * 0.5], [x - 4, y - h], [x + w * 0.2, y - h * 0.6], [x + w / 2, y + 12]], '#1a1d24', { colours: ['#3a4050', '#0e1016'], density: 30, length: 6, angle: 1.4, alpha: 0.5 });
    strokes(ctx, rng, { x: x - w * 0.7, y: y + 6, w: w * 1.4, h: 8 }, { colours: ['#d9e2e4', '#9fb4ba'], count: 26, length: 10, width: 2, angle: 0, spread: 0.1, alpha: 0.55 });
  }
}

function paintTown(ctx, rng) {
  // The hill, then cottages stepping up it, then the beacon tower on the crown.
  paintedShape(ctx, rng, [[560, 226], [640, 200], [720, 150], [800, 96], [860, 62], [920, 56], [960, 60], [960, 226]], '#2b3047', { colours: ['#3d4360', '#22263a', '#4a4f5f'], density: 40, length: 12, angle: -0.6, alpha: 0.4 });
  const houses = [
    [640, 196, 40, 30], [688, 180, 34, 34], [728, 160, 44, 30], [772, 132, 36, 34], [812, 112, 42, 30], [700, 206, 46, 20], [760, 176, 40, 34], [850, 92, 34, 28], [820, 150, 50, 36], [880, 120, 44, 44],
  ];
  houses.forEach(([x, y, w, h], i) => {
    const wall = mix('#cfc7b6', '#8e8fa0', range(rng, 0.25, 0.6));
    paintedShape(ctx, rng, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], wall, { colours: ['#ffffff', '#6f7080'], density: 25, length: 5, angle: 1.57, alpha: 0.2, wobble: 0.7 });
    paintedShape(ctx, rng, [[x - 4, y + 1], [x + w / 2, y - h * 0.45], [x + w + 4, y + 1]], '#2a2730', { colours: ['#463b40'], density: 25, length: 5, angle: 0.5, alpha: 0.35, wobble: 0.7 });
    if (i % 3 !== 1) {
      ctx.fillStyle = i % 2 ? '#f0b866' : '#e7a556';
      ctx.fillRect(x + w * 0.3, y + h * 0.35, 5, 7);
      glow(ctx, x + w * 0.3 + 2.5, y + h * 0.35 + 3, 14, PALETTE.amber, 0.35);
    } else {
      ctx.fillStyle = '#2d3142';
      ctx.fillRect(x + w * 0.55, y + h * 0.35, 5, 7);
    }
  });
  // Beacon tower, small and dark against the last of the light: the place the whole evening leads to.
  paintedShape(ctx, rng, [[902, 58], [918, 58], [916, 24], [904, 24]], '#1a1c26', null);
  ctx.strokeStyle = '#1a1c26';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(901, 12, 18, 12);
}

function paintQuayFloor(ctx, rng) {
  // Coping stones along the edge, then the flagged quay floor, getting larger toward the viewer.
  masonry(ctx, rng, { x: 0, y: 318, w: 960, h: 16 }, { base: '#9a968c', rowHeight: 16, blockWidth: 58, joint: '#4a4848', variance: 0.08 });
  verticalWash(ctx, 0, 334, 960, 106, [
    [0, '#6f6d6b'],
    [1, '#4c4a4d'],
  ]);
  let y = 334;
  let rowH = 14;
  let row = 0;
  while (y < 440) {
    let x = -range(rng, 0, 40);
    const blockW = rowH * 3.4;
    while (x < 960) {
      const w = blockW * range(rng, 0.7, 1.3);
      ctx.fillStyle = shade('#77736e', range(rng, -0.12, 0.1));
      ctx.fillRect(x + 1.5, y + 1.5, w - 3, rowH - 3);
      ctx.fillStyle = rgba('#ffffff', 0.05);
      ctx.fillRect(x + 2, y + 2, w - 4, 2);
      x += w;
    }
    y += rowH;
    rowH *= 1.22;
    row += 1;
  }
  strokes(ctx, rng, { x: 0, y: 336, w: 960, h: 104 }, { colours: ['#9e9a90', '#3b3a3d', '#5c6a5a'], count: 700, length: 9, width: 1.5, angle: 0, spread: 0.4, alpha: 0.25 });
  // Wet patches that will catch the lamplight.
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = rgba('#2a3240', 0.25);
    ctx.beginPath();
    ctx.ellipse(range(rng, 300, 800), range(rng, 360, 430), range(rng, 30, 70), range(rng, 4, 8), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintStairArch(ctx, rng) {
  // A stone arch in the harbour wall at the right edge, steps rising into the dark behind it.
  masonry(ctx, rng, { x: 840, y: 190, w: 120, h: 150 }, { base: '#8b877f', rowHeight: 15, blockWidth: 30, joint: '#3f3d40' });
  ctx.fillStyle = '#121420';
  ctx.beginPath();
  ctx.moveTo(864, 340);
  ctx.lineTo(864, 250);
  ctx.quadraticCurveTo(900, 214, 936, 250);
  ctx.lineTo(936, 340);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = shade('#4a4a52', -i * 0.08);
    ctx.fillRect(866, 330 - i * 12, 68, 4);
  }
  // A carved name stone over the arch.
  ctx.fillStyle = '#b6b0a2';
  ctx.fillRect(866, 196, 70, 16);
  ctx.fillStyle = '#3c3a3a';
  ctx.font = "bold 9px Georgia, serif";
  ctx.textAlign = 'center';
  ctx.fillText('GULL STAIR', 901, 208);
}

function paintProps(ctx, rng) {
  // Tide bell: a timber frame with a green-bronze bell, on the quay's seaward corner.
  ctx.fillStyle = '#3a2b20';
  ctx.fillRect(74, 292, 6, 92);
  ctx.fillRect(114, 292, 6, 92);
  ctx.fillRect(70, 288, 54, 7);
  paintedShape(ctx, rng, [[86, 300], [108, 300], [112, 328], [118, 334], [76, 334], [82, 328]], '#5d7a5c', { colours: ['#8fb08a', '#34463a'], density: 20, length: 5, angle: 1.4, alpha: 0.4, wobble: 0.6 });
  ctx.fillStyle = '#2b2a22';
  ctx.beginPath();
  ctx.arc(97, 336, 3, 0, Math.PI * 2);
  ctx.fill();
  // The moored dinghy, low in the water, its painter rope running to a bollard.
  paintedShape(ctx, rng, [[318, 286], [430, 286], [418, 302], [330, 302]], '#7a3d2c', { colours: ['#a65a40', '#4a2218'], density: 30, length: 10, angle: 0, alpha: 0.4 });
  ctx.fillStyle = '#d9d2c0';
  ctx.fillRect(320, 284, 108, 3);
  ctx.font = "italic 8px Georgia, serif";
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('KITTIWAKE', 352, 298);
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(426, 288);
  ctx.quadraticCurveTo(440, 312, 452, 322);
  ctx.stroke();
  ctx.fillStyle = '#232428';
  ctx.fillRect(446, 314, 14, 16);
  ctx.beginPath();
  ctx.ellipse(453, 314, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Nets heaped over a barrel beside Maren's crate, floats strung along them.
  paintedShape(ctx, rng, [[132, 398], [140, 360], [170, 346], [204, 352], [214, 398]], '#5b5a48', { colours: ['#7d7a60', '#33332a', '#8c8768'], density: 12, length: 8, angle: 0.8, spread: 1.4, alpha: 0.5 });
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 ? '#c4643c' : '#d8a24a';
    ctx.beginPath();
    ctx.arc(146 + i * 14, 362 + Math.sin(i) * 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Maren's crate.
  paintedShape(ctx, rng, [[214, 360], [262, 360], [262, 400], [214, 400]], '#6b4a30', { colours: ['#8a6440', '#3e2a1c'], density: 20, length: 12, angle: 0, alpha: 0.4, wobble: 0.6 });
  // A lobster pot and coiled rope, to the right of the lamp.
  ctx.strokeStyle = '#3d2c1e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(712, 400, 24 - i * 0.5, Math.PI, 0);
    ctx.stroke();
  }
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(686, 398, 52, 5);
  ctx.strokeStyle = '#b39a6c';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(780, 410, 22 - i * 4, 7 - i, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/**
 * What moves on the quay: the lamp head, Maren at her nets, the Petrel's light far out (or, at the
 * end, the Petrel herself coming in between the Teeth), and lamplight shivering on the wet stones.
 */
export function drawQuayLive(ctx, view) {
  const { s, t, speaker, ending } = view;
  if (s.lit.quayLamp) {
    for (let i = 0; i < 6; i += 1) {
      const y = 360 + i * 12;
      const w = 10 + i * 6 + Math.sin(t * 3 + i) * 4;
      ctx.fillStyle = rgba(PALETTE.amber, 0.16 - i * 0.018);
      ctx.fillRect(QUAY_LAMP.x - w / 2 + Math.sin(t * 2 + i * 1.7) * 3, y, w, 3);
    }
  }
  drawLampHead(ctx, QUAY_LAMP.x, QUAY_LAMP.y, QUAY_LAMP.size, s.lit.quayLamp ? 'lit' : s.flags.quayWick ? 'wicked' : 'dark', t);
  // The other two lights of the round, seen from down here: the stair lamp among the houses, the beacon on the crown.
  if (s.lit.stairLamp) {
    glow(ctx, STAIR_LAMP_FAR.x, STAIR_LAMP_FAR.y, 16, PALETTE.amber, 0.9);
    ctx.fillStyle = PALETTE.amberHot;
    ctx.fillRect(STAIR_LAMP_FAR.x - 1.5, STAIR_LAMP_FAR.y - 2, 3, 4);
  }
  if (s.lit.beacon) {
    glow(ctx, BEACON_FAR.x, BEACON_FAR.y, 40 + Math.sin(t * 3) * 3, PALETTE.amber, 0.95);
    ctx.fillStyle = '#fff0c0';
    ctx.fillRect(BEACON_FAR.x - 4, BEACON_FAR.y - 3, 8, 6);
  }
  if (ending) {
    // The Petrel comes in from the open sea, threads the gap between the Teeth and slides to the wall by Maren.
    const p = Math.min(1, ending / 9);
    const ease = 1 - (1 - p) ** 3;
    drawPetrel(ctx, -60 + ease * 330, 252 + ease * 54, 0.45 + ease * 0.7, t);
  } else if (Math.sin(t * 2.4) > -0.6) {
    glow(ctx, PETREL_FAR.x, PETREL_FAR.y, 9, '#ff4a3a', 0.9);
    ctx.fillStyle = '#ff7a60';
    ctx.fillRect(PETREL_FAR.x - 1, PETREL_FAR.y - 1, 2.5, 2.5);
  }
  // Maren a little larger than life-size on her crate, so her bowed shape reads even in a thumbnail.
  ctx.save();
  ctx.translate(MAREN_SEAT.x, MAREN_SEAT.y);
  ctx.scale(MAREN_SCALE, MAREN_SCALE);
  drawMaren(ctx, 0, 0, t, speaker === 'maren', s.flags.rangBell && !s.flags.marenForgaveBell ? 'cross' : 'calm');
  ctx.restore();
}
const MAREN_SCALE = 1.14;

/** The whole background, painted once into an offscreen canvas. */
export function paintQuay(ctx, rng) {
  paintSky(ctx, rng);
  paintTown(ctx, rng);
  paintSea(ctx, rng);
  paintQuayFloor(ctx, rng);
  paintProps(ctx, rng);
  paintStairArch(ctx, rng);
  paintLampPost(ctx, QUAY_LAMP.x, 398, QUAY_LAMP.y + 30);
  grain(ctx, rng, 960, 440, 3500);
}

export const quayScene = {
  id: 'quay',
  title: 'The Quay',
  seed: 11,
  paint: paintQuay,
  drawLive: drawQuayLive,
  speakers: { maren: [MAREN_SEAT.x + 30, MAREN_SEAT.y - 136] },
  track: [[52, 404], [300, 404], [620, 406], [850, 398], [900, 390]],
  scale: () => 1.12,
  darkness: 0.88,
  hotspots: [
    { id: 'maren', name: 'Maren', rect: [196, 280, 78, 122], stand: [312, 404], face: 'left', verb: 'talk' },
    { id: 'quayLamp', name: 'Quay lamp', rect: [534, 160, 52, 240], stand: [516, 405], face: 'right', verb: 'use' },
    { id: 'tideBell', name: 'Tide bell', rect: [66, 284, 60, 100], stand: [128, 404], face: 'left', verb: 'use' },
    { id: 'nets', name: 'Heap of nets', rect: [130, 342, 70, 58], stand: [170, 404], face: 'left', verb: 'look' },
    { id: 'dinghy', name: 'The Kittiwake', rect: [316, 280, 118, 26], stand: [400, 404], face: 'left', verb: 'look' },
    { id: 'teeth', name: 'The Teeth', rect: [40, 214, 200, 60], stand: [150, 404], face: 'left', verb: 'look' },
    { id: 'horizon', name: 'Open sea', rect: [240, 196, 340, 40], stand: [330, 404], face: 'left', verb: 'look' },
    { id: 'lobsterPot', name: 'Lobster pot', rect: [684, 370, 60, 36], stand: [660, 405], face: 'right', verb: 'look' },
    { id: 'toStair', name: 'Up Gull Stair', rect: [858, 214, 86, 130], stand: [900, 390], face: 'right', verb: 'exit', to: 'stair', arrive: 'bottom' },
  ],
  entries: { start: [380, 404], bottom: [880, 394] },
  lights: [
    { id: 'quayLamp', x: QUAY_LAMP.x, y: QUAY_LAMP.y + 40, radius: 230 },
    { id: 'quayLamp', x: QUAY_LAMP.x, y: 410, radius: 210, strength: 0.9 },
    { id: 'stairLamp', x: STAIR_LAMP_FAR.x, y: STAIR_LAMP_FAR.y, radius: 70, strength: 0.8 },
    { id: 'beacon', x: BEACON_FAR.x, y: BEACON_FAR.y + 20, radius: 220, strength: 0.9 },
  ],
};
