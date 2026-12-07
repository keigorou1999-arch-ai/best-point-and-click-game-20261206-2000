// Everything Ines can carry: its name, what she says looking at it, and its icon, drawn into a
// square cell of the inventory strip (and onto the cursor while it is held).
import { glow } from './paint/brush.js';
import { PALETTE } from './config.js';

export const ITEMS = {
  pole: {
    name: 'Lighting pole',
    short: 'Pole',
    look: () => "Tobiah's lighting pole. Ash wood, a brass hook, worn smooth where his hands went for forty years.",
  },
  matches: {
    name: 'Box of matches',
    short: 'Matches',
    look: (s) => `Safety matches from the Co-op. I've struck ${s.counters.matchesStruck} tonight.`,
  },
  wicks: {
    name: "Tobiah's wicks",
    short: 'Wicks',
    look: () => 'Wicks rolled in oilcloth, dry as the day he hid them. A "T" is stitched on the cloth.',
  },
  loaf: {
    name: "Pell's loaf",
    short: "Pell's loaf",
    look: (s) => (s.flags.loafBitten ? 'Warm, a gull scored into the crust... and one corner missing. That was me.' : 'Still warm. A gull is scored into the crust: a sign meant for one person.'),
  },
  oil: {
    name: 'Jar of lamp oil',
    short: 'Lamp oil',
    look: () => "Maren's stone jar of lamp oil, stopped with a cork and a rag. Her own, and the last on the quay.",
  },
  lantern: {
    name: 'Storm lantern',
    short: 'Lantern',
    look: () => "Maren's storm lantern. A tall glass chimney, a full well of oil, and cold.",
  },
  lanternLit: {
    name: 'Lit storm lantern',
    short: 'Lit lantern',
    look: () => 'Burning low and steady behind the glass. The wind cannot get at it in there.',
  },
  logbook: {
    name: "Tobiah's logbook",
    short: 'Logbook',
    look: () => null,
  },
};

/** Draw an item's icon centred on (x, y) in a cell `size` wide. */
export function drawItemIcon(ctx, id, x, y, size, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  const k = size / 64;
  ctx.scale(k, k);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (id) {
    case 'pole':
      ctx.rotate(-0.7);
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(-28, -2.5, 52, 5);
      ctx.strokeStyle = '#d8b25a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(28, 0);
      ctx.arc(28, -7, 7, Math.PI / 2, -Math.PI / 2, true);
      ctx.stroke();
      break;
    case 'matches':
      ctx.rotate(-0.15);
      ctx.fillStyle = '#b8402e';
      ctx.fillRect(-20, -13, 40, 26);
      ctx.fillStyle = '#efe4c8';
      ctx.fillRect(-14, -7, 28, 14);
      ctx.fillStyle = '#2b2b2b';
      ctx.fillRect(-20, 9, 40, 4);
      ctx.fillStyle = '#b8402e';
      ctx.font = 'bold 9px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('CO-OP', 0, 3);
      ctx.fillStyle = '#d9c9a0';
      ctx.fillRect(14, -20, 2.5, 14);
      ctx.fillStyle = '#7a1e14';
      ctx.fillRect(13.5, -22, 3.5, 4);
      break;
    case 'wicks':
      ctx.fillStyle = '#3d4a3a';
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.lineTo(18, -14);
      ctx.lineTo(22, 8);
      ctx.lineTo(-18, 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#efe4c8';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(-12 + i * 9, -20 + i);
        ctx.lineTo(-6 + i * 9, 18);
        ctx.stroke();
      }
      ctx.fillStyle = '#c9a14a';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText('T', 8, 8);
      break;
    case 'loaf':
      ctx.fillStyle = '#b8743a';
      ctx.beginPath();
      ctx.ellipse(0, 4, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d6974e';
      ctx.beginPath();
      ctx.ellipse(-2, 0, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      // The scored gull: two shallow arcs.
      ctx.strokeStyle = '#7a4520';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-7, 2, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.arc(7, 2, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      break;
    case 'oil':
      ctx.fillStyle = '#9a8a6a';
      ctx.beginPath();
      ctx.moveTo(-14, -12);
      ctx.quadraticCurveTo(-22, 4, -14, 22);
      ctx.lineTo(14, 22);
      ctx.quadraticCurveTo(22, 4, 14, -12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6a5a44';
      ctx.fillRect(-8, -20, 16, 9);
      ctx.fillStyle = '#c9b48a';
      ctx.fillRect(-10, -24, 20, 5);
      ctx.fillStyle = '#4a6a7a';
      ctx.fillRect(-15, 2, 30, 6);
      break;
    case 'lantern':
    case 'lanternLit': {
      const lit = id === 'lanternLit';
      if (lit) glow(ctx, 0, 4, 34, PALETTE.amber, 0.7);
      ctx.strokeStyle = '#1c1d22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -20, 8, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#2a2b30';
      ctx.fillRect(-14, -16, 28, 6);
      ctx.fillRect(-14, 18, 28, 6);
      ctx.fillStyle = lit ? '#ffe2a0' : '#5a6478';
      ctx.fillRect(-11, -10, 22, 28);
      if (lit) {
        const f = 1 + Math.sin(t * 15) * 0.12;
        ctx.fillStyle = '#fff6da';
        ctx.beginPath();
        ctx.ellipse(0, 8, 3.5, 7 * f, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#1c1d22';
      ctx.lineWidth = 2;
      ctx.strokeRect(-11, -10, 22, 28);
      break;
    }
    case 'logbook':
      ctx.rotate(0.1);
      ctx.fillStyle = '#4a2f22';
      ctx.fillRect(-20, -24, 40, 48);
      ctx.fillStyle = '#efe4c8';
      ctx.fillRect(-17, -21, 36, 44);
      ctx.fillStyle = '#5a3a28';
      ctx.fillRect(-20, -24, 34, 48);
      ctx.fillStyle = '#c9a14a';
      ctx.fillRect(-14, -12, 22, 3);
      ctx.fillRect(-14, -6, 16, 2);
      break;
    default:
      break;
  }
  ctx.restore();
}
