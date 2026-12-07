// The game's one idea, made visible: dusk lies over each painted scene as a blue-black veil, and
// every lamp Ines lights cuts a warm hole in it. The veil is drawn at half resolution into its own
// canvas (it is all soft gradients) and laid over the scene; the lamps' glow is then added on top.
import { PALETTE, SCENE } from './config.js';
import { rgba } from './paint/brush.js';

const VEIL_SCALE = 0.5;
let veil = null;

function veilCanvas() {
  if (!veil) {
    veil = document.createElement('canvas');
    veil.width = SCENE.width * VEIL_SCALE;
    veil.height = SCENE.height * VEIL_SCALE;
  }
  return veil;
}

/**
 * The lights burning in a scene right now: its lamps that are lit, its always-on windows, and the
 * small circle of dusk-light Ines carries so she never vanishes (larger with a lit lantern).
 */
export function activeLights(scene, s, ines, t) {
  const lights = [];
  for (const l of scene.lights) {
    const on = l.id === 'always' || s.lit[l.id];
    if (!on) continue;
    const flicker = 1 + Math.sin(t * 11 + l.x) * 0.015 + Math.sin(t * 5.3) * 0.02;
    lights.push({ x: l.x, y: l.y, radius: l.radius * flicker, strength: l.strength ?? 1, warm: true });
  }
  if (ines) {
    const lantern = s.inventory.includes('lanternLit');
    lights.push({ x: ines.x, y: ines.y - 60 * ines.scale, radius: lantern ? 190 : 120, strength: lantern ? 0.95 : 0.55, warm: lantern });
  }
  return lights;
}

/** How dark the veil is: each lamp lit anywhere thins the whole town's dusk a little. */
export function veilAlpha(scene, s) {
  const lit = Object.values(s.lit).filter(Boolean).length;
  return Math.max(0.55, scene.darkness - lit * 0.05);
}

/** Lay the veil, with its holes, over the scene, then add each warm light's glow. */
export function drawLighting(ctx, scene, s, lights) {
  const c = veilCanvas();
  const v = c.getContext('2d');
  v.setTransform(VEIL_SCALE, 0, 0, VEIL_SCALE, 0, 0);
  v.globalCompositeOperation = 'source-over';
  v.clearRect(0, 0, SCENE.width, SCENE.height);
  // Deeper at the top of the sky and in the foreground corners, lighter at the horizon.
  const a = veilAlpha(scene, s);
  const g = v.createLinearGradient(0, 0, 0, SCENE.height);
  g.addColorStop(0, rgba('#0b0e22', a * 0.85));
  g.addColorStop(0.45, rgba('#141a34', a * 0.7));
  g.addColorStop(1, rgba('#0a0c1a', a));
  v.fillStyle = g;
  v.fillRect(0, 0, SCENE.width, SCENE.height);
  v.globalCompositeOperation = 'destination-out';
  for (const l of lights) {
    const r = v.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.radius);
    r.addColorStop(0, `rgba(0,0,0,${l.strength})`);
    r.addColorStop(0.3, `rgba(0,0,0,${l.strength * 0.8})`);
    r.addColorStop(0.7, `rgba(0,0,0,${l.strength * 0.25})`);
    r.addColorStop(1, 'rgba(0,0,0,0)');
    v.fillStyle = r;
    v.fillRect(l.x - l.radius, l.y - l.radius, l.radius * 2, l.radius * 2);
  }
  ctx.drawImage(c, 0, 0, SCENE.width, SCENE.height);
  // Warm light washes the stone it falls on.
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  for (const l of lights) {
    if (!l.warm) continue;
    const r = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.radius * 0.8);
    r.addColorStop(0, rgba(PALETTE.amber, 0.55 * l.strength));
    r.addColorStop(1, rgba(PALETTE.amber, 0));
    ctx.fillStyle = r;
    ctx.fillRect(l.x - l.radius, l.y - l.radius, l.radius * 2, l.radius * 2);
  }
  // And a little real added light near each flame, so lit stone glows rather than merely shows.
  ctx.globalCompositeOperation = 'lighter';
  for (const l of lights) {
    if (!l.warm) continue;
    const r = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.radius * 0.55);
    r.addColorStop(0, rgba(PALETTE.amber, 0.16 * l.strength));
    r.addColorStop(1, rgba(PALETTE.amber, 0));
    ctx.fillStyle = r;
    ctx.fillRect(l.x - l.radius, l.y - l.radius, l.radius * 2, l.radius * 2);
  }
  ctx.restore();
}

/** Slow banks of fog drifting across the low part of a scene, over everything but the UI. */
export function drawFog(ctx, t, heavy) {
  ctx.save();
  for (let i = 0; i < 5; i += 1) {
    const speed = 6 + i * 3;
    const w = 340 + i * 60;
    const x = ((t * speed + i * 260) % (SCENE.width + w)) - w / 2;
    const y = 340 + (i % 3) * 30;
    const g = ctx.createRadialGradient(x, y, 0, x, y, w / 2);
    g.addColorStop(0, `rgba(190,200,215,${heavy ? 0.12 : 0.07})`);
    g.addColorStop(1, 'rgba(190,200,215,0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.18);
    ctx.translate(-x, -y);
    ctx.fillRect(x - w / 2, y - w / 2, w, w);
    ctx.restore();
  }
  ctx.restore();
}
