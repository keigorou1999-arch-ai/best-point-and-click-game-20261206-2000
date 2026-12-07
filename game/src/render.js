// One frame, back to front: the painted background, the scene's moving parts, Ines, the dusk veil
// with its lamp-holes, drifting fog, then the UI (hints, speech, strip, overlays) and the cursor.
import { PAINT_SCALE, SCENE, SCREEN } from './config.js';
import { SCENES } from './scenes/index.js';
import { makeRng } from './rng.js';
import { drawInes } from './actors.js';
import { activeLights, drawFog, drawLighting } from './lighting.js';
import { drawCursor, drawEndingCard, drawFade, drawHints, drawLogbook, drawRipple, drawSpeech, drawStrip, drawTitle } from './ui.js';

/** Paint every scene's background once, at PAINT_SCALE, into its own canvas. */
export function paintBackgrounds() {
  const out = {};
  for (const [id, scene] of Object.entries(SCENES)) {
    const c = document.createElement('canvas');
    c.width = SCENE.width * PAINT_SCALE;
    c.height = SCENE.height * PAINT_SCALE;
    const ctx = c.getContext('2d');
    ctx.scale(PAINT_SCALE, PAINT_SCALE);
    scene.paint(ctx, makeRng(scene.seed));
    out[id] = c;
  }
  return out;
}

/** The size and offset that fit the logical screen inside the window, letterboxed. */
export function fitView(width, height) {
  const scale = Math.min(width / SCREEN.width, height / SCREEN.height);
  return { scale, x: (width - SCREEN.width * scale) / 2, y: (height - SCREEN.height * scale) / 2 };
}

/** What Ines has in her free hand, drawn on her: the storm lantern, lit or cold. */
function carried(s) {
  if (s.inventory.includes('lanternLit')) return 'lanternLit';
  if (s.inventory.includes('lantern')) return 'lantern';
  return null;
}

export function renderFrame(ctx, game, backgrounds, view, pixelRatio, hasSave) {
  const canvas = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0c14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const k = view.scale * pixelRatio;
  ctx.setTransform(k, 0, 0, k, view.x * pixelRatio, view.y * pixelRatio);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCREEN.width, SCREEN.height);
  ctx.clip();

  const s = game.state;
  const scene = SCENES[s.scene];
  ctx.drawImage(backgrounds[s.scene], 0, 0, SCENE.width, SCENE.height);
  const ending = game.ending ? game.t - game.ending.start : 0;
  scene.drawLive(ctx, { s, t: game.t, speaker: game.speaker, ending });
  const ines = game.ines;
  const walking = game.walker.x !== game.walker.target;
  const pose = game.pose ? game.pose.name : walking ? 'walk' : 'stand';
  drawInes(ctx, ines.x, ines.y, ines.scale, ines.facing, pose, game.walker.phase, game.t, carried(s));
  drawLighting(ctx, scene, s, activeLights(scene, s, ines, game.t));
  drawFog(ctx, game.t, s.scene !== 'stair');

  if (game.mode === 'title') {
    drawTitle(ctx, game, hasSave);
  } else {
    drawRipple(ctx, game);
    drawHints(ctx, game);
    drawSpeech(ctx, game);
    drawStrip(ctx, game, k);
    drawLogbook(ctx, game);
    drawEndingCard(ctx, game);
    drawFade(ctx, game);
  }
  drawCursor(ctx, game, game.hoverInfo());
  ctx.restore();
}
