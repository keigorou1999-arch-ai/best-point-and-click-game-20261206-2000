// Brush helpers the scene painters share. Everything is drawn with paths and many short, slightly
// transparent strokes, so the flat shapes pick up the texture of a gouache painting instead of the
// clean fills of vector clip art.
import { range } from '../rng.js';

/** Parse '#rrggbb' to [r, g, b]. */
export function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** A colour string with alpha. */
export function rgba(hex, alpha) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Mix two hex colours, t = 0 gives a, 1 gives b. */
export function mix(a, b, t) {
  const ca = rgb(a);
  const cb = rgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Lighten (amount > 0) or darken (amount < 0) toward white or black. */
export function shade(hex, amount) {
  return amount >= 0 ? mix(hex, '#ffffff', amount) : mix(hex, '#000000', -amount);
}

/** A vertical gradient fill of a rectangle; stops are [offset, colour] pairs. */
export function verticalWash(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [offset, colour] of stops) g.addColorStop(offset, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/**
 * Short strokes scattered over a rectangle: the brush texture laid over every flat area.
 * `angle` is the stroke direction in radians, `spread` how far each stroke may turn from it.
 */
export function strokes(ctx, rng, area, options) {
  const { colours, count, length = 14, width = 2, angle = 0, spread = 0.25, alpha = 0.25 } = options;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const x = range(rng, area.x, area.x + area.w);
    const y = range(rng, area.y, area.y + area.h);
    const a = angle + range(rng, -spread, spread);
    const l = length * range(rng, 0.5, 1.3);
    ctx.strokeStyle = rgba(colours[i % colours.length], alpha * range(rng, 0.5, 1));
    ctx.lineWidth = width * range(rng, 0.6, 1.4);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + range(rng, -2, 2), y + Math.sin(a) * l * 0.5 + range(rng, -2, 2), x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  ctx.restore();
}

/** Fill a polygon whose edges wobble a little, like a hand-cut paper shape. */
export function roughShape(ctx, rng, points, fill, wobble = 1.5) {
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    const px = x + range(rng, -wobble, wobble);
    const py = y + range(rng, -wobble, wobble);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Fill a polygon and then texture it with strokes clipped to it. */
export function paintedShape(ctx, rng, points, fill, texture) {
  ctx.save();
  roughShape(ctx, rng, points, fill, texture?.wobble ?? 1.5);
  if (texture) {
    ctx.clip();
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const area = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
    strokes(ctx, rng, area, { count: Math.max(8, Math.round((area.w * area.h) / (texture.density ?? 90))), ...texture });
  }
  ctx.restore();
}

/** Rows of dressed stone blocks with uneven joints, for quay walls and house walls. */
export function masonry(ctx, rng, area, options) {
  const { base, rowHeight = 16, blockWidth = 34, joint = '#3b3a3f', variance = 0.12 } = options;
  ctx.save();
  ctx.beginPath();
  ctx.rect(area.x, area.y, area.w, area.h);
  ctx.clip();
  ctx.fillStyle = joint;
  ctx.fillRect(area.x, area.y, area.w, area.h);
  let row = 0;
  for (let y = area.y; y < area.y + area.h; y += rowHeight) {
    let x = area.x - (row % 2 ? blockWidth / 2 : 0) - range(rng, 0, 8);
    while (x < area.x + area.w) {
      const w = blockWidth * range(rng, 0.7, 1.35);
      ctx.fillStyle = shade(base, range(rng, -variance, variance));
      ctx.beginPath();
      ctx.moveTo(x + 1.5, y + 1.5 + range(rng, -0.6, 0.6));
      ctx.lineTo(x + w - 1.5, y + 1.5 + range(rng, -0.6, 0.6));
      ctx.lineTo(x + w - 1.5, y + rowHeight - 1.5 + range(rng, -0.6, 0.6));
      ctx.lineTo(x + 1.5, y + rowHeight - 1.5 + range(rng, -0.6, 0.6));
      ctx.closePath();
      ctx.fill();
      // A lighter top lip and a darker bottom edge give each block a little weight.
      ctx.fillStyle = rgba('#ffffff', 0.07);
      ctx.fillRect(x + 2, y + 2, w - 4, 2);
      ctx.fillStyle = rgba('#000000', 0.12);
      ctx.fillRect(x + 2, y + rowHeight - 4, w - 4, 2);
      x += w;
    }
    row += 1;
  }
  strokes(ctx, rng, area, { colours: [shade(base, 0.25), shade(base, -0.3)], count: Math.round((area.w * area.h) / 160), length: 6, width: 1.4, angle: 0, spread: 1.5, alpha: 0.25 });
  ctx.restore();
}

/** Soft round glow, used for windows and lamp halos painted into a background. */
export function glow(ctx, x, y, radius, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, rgba(colour, alpha));
  g.addColorStop(1, rgba(colour, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** Speckle grain over the whole canvas, the last pass of every background. */
export function grain(ctx, rng, w, h, amount) {
  ctx.save();
  for (let i = 0; i < amount; i += 1) {
    const light = rng() < 0.5;
    ctx.fillStyle = light ? 'rgba(255,248,230,0.05)' : 'rgba(10,12,24,0.07)';
    const s = range(rng, 0.6, 1.8);
    ctx.fillRect(range(rng, 0, w), range(rng, 0, h), s, s);
  }
  ctx.restore();
}
