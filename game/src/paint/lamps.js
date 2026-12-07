// The town's street lamps, the beacon's iron cage and the flame inside them. The post is painted
// once into a background; the head is drawn every frame because its flame flickers once lit.
import { PALETTE } from '../config.js';
import { glow, rgba } from './brush.js';

/** An iron lamp post from its foot up to the bracket that holds the head. */
export function paintLampPost(ctx, x, footY, topY) {
  ctx.save();
  ctx.fillStyle = '#1e2026';
  // Fluted base, a tapering column, a collar and a ladder bar the lamplighter rests the pole on.
  ctx.beginPath();
  ctx.moveTo(x - 13, footY);
  ctx.lineTo(x + 13, footY);
  ctx.lineTo(x + 9, footY - 18);
  ctx.lineTo(x + 5, footY - 26);
  ctx.lineTo(x + 3.5, topY + 12);
  ctx.lineTo(x - 3.5, topY + 12);
  ctx.lineTo(x - 5, footY - 26);
  ctx.lineTo(x - 9, footY - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 7, footY - 30, 14, 5);
  ctx.fillRect(x - 6, topY + 8, 12, 5);
  ctx.fillRect(x - 15, topY + 40, 30, 3);
  ctx.strokeStyle = rgba('#8aa0b8', 0.35);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 1.5, footY - 28);
  ctx.lineTo(x - 1.5, topY + 14);
  ctx.stroke();
  ctx.restore();
}

/** A wall bracket: a curled iron arm reaching out from a house wall to hold a lamp head. */
export function paintWallBracket(ctx, wallX, y, reach) {
  ctx.save();
  ctx.strokeStyle = '#1e2026';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(wallX, y + 10);
  ctx.lineTo(wallX + reach, y + 10);
  ctx.moveTo(wallX, y + 34);
  ctx.quadraticCurveTo(wallX + reach * 0.4, y + 30, wallX + reach * 0.8, y + 12);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(wallX + reach * 0.35, y + 22, 6, 0, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
}

/**
 * The lamp head: a four-paned lantern with a cap and finial. `state` is 'dark', 'wicked' (a new wick,
 * not lit) or 'lit'; `t` is the clock in seconds for the flicker.
 */
export function drawLampHead(ctx, x, y, size, state, t) {
  const w = 22 * size;
  const h = 30 * size;
  ctx.save();
  if (state === 'lit') {
    const flicker = 0.9 + Math.sin(t * 13.1) * 0.04 + Math.sin(t * 7.3) * 0.05;
    glow(ctx, x, y + h * 0.55, 70 * size * flicker, PALETTE.amber, 0.45);
  }
  // Glass panes: dark and salt-dulled, or full of light.
  ctx.fillStyle = state === 'lit' ? '#ffe2a0' : '#3a4256';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + 6 * size);
  ctx.lineTo(x + w / 2, y + 6 * size);
  ctx.lineTo(x + w * 0.38, y + h);
  ctx.lineTo(x - w * 0.38, y + h);
  ctx.closePath();
  ctx.fill();
  if (state !== 'lit') {
    ctx.fillStyle = rgba('#9fb2c8', 0.25);
    ctx.fillRect(x - w * 0.36, y + 8 * size, w * 0.18, h * 0.6);
  }
  if (state === 'wicked') {
    ctx.fillStyle = '#efe4c8';
    ctx.fillRect(x - 1.2 * size, y + h - 9 * size, 2.4 * size, 5 * size);
  }
  if (state === 'lit') {
    const f = 1 + Math.sin(t * 17) * 0.12;
    ctx.fillStyle = '#fff6da';
    ctx.beginPath();
    ctx.ellipse(x, y + h - 9 * size, 3.2 * size, 7 * size * f, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Frame, cap and finial.
  ctx.strokeStyle = '#16181e';
  ctx.lineWidth = 2 * size;
  ctx.beginPath();
  ctx.moveTo(x, y + 6 * size);
  ctx.lineTo(x, y + h);
  ctx.moveTo(x - w / 2, y + 6 * size);
  ctx.lineTo(x - w * 0.38, y + h);
  ctx.moveTo(x + w / 2, y + 6 * size);
  ctx.lineTo(x + w * 0.38, y + h);
  ctx.stroke();
  ctx.fillStyle = '#16181e';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y + 7 * size);
  ctx.lineTo(x, y - 6 * size);
  ctx.lineTo(x + w * 0.62, y + 7 * size);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - w * 0.42, y + h - 1, w * 0.84, 4 * size);
  ctx.beginPath();
  ctx.arc(x, y - 8 * size, 2.6 * size, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The beacon: a broad iron cage on the tower top with a fire basket, cold or roaring. */
export function drawBeaconCage(ctx, x, y, lit, t) {
  ctx.save();
  if (lit) {
    const pulse = 1 + Math.sin(t * 3) * 0.05;
    glow(ctx, x, y + 10, 210 * pulse, PALETTE.amber, 0.5);
    glow(ctx, x, y + 10, 70, '#fff0c0', 0.8);
    // Flames: overlapping tongues that lick upward at different rates.
    for (let i = 0; i < 7; i += 1) {
      const fx = x - 18 + i * 6;
      const fh = 22 + Math.sin(t * (6 + i) + i) * 7;
      ctx.fillStyle = i % 2 ? '#ffcf6a' : '#ff9d3a';
      ctx.beginPath();
      ctx.moveTo(fx - 6, y + 22);
      ctx.quadraticCurveTo(fx - 3, y + 22 - fh * 0.6, fx + Math.sin(t * 9 + i) * 3, y + 22 - fh);
      ctx.quadraticCurveTo(fx + 4, y + 22 - fh * 0.5, fx + 6, y + 22);
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#121318';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = -2; i <= 2; i += 1) {
    ctx.moveTo(x + i * 12, y - 18);
    ctx.lineTo(x + i * 10, y + 26);
  }
  ctx.moveTo(x - 30, y - 18);
  ctx.lineTo(x + 30, y - 18);
  ctx.moveTo(x - 24, y + 26);
  ctx.lineTo(x + 24, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#121318';
  ctx.beginPath();
  ctx.moveTo(x - 36, y - 18);
  ctx.lineTo(x, y - 40);
  ctx.lineTo(x + 36, y - 18);
  ctx.closePath();
  ctx.fill();
  if (!lit) {
    // Cold coals in the basket.
    ctx.fillStyle = '#3a3330';
    ctx.beginPath();
    ctx.ellipse(x, y + 22, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
