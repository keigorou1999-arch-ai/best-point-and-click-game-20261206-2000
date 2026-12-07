// Where Ines can stand. Each scene has a track: a line of points running left to right along the
// quay, up the stair or across the hilltop. A click anywhere is projected onto the track, so she
// always walks somewhere sensible, and her height on screen follows the track's slope.
import { WALK_SPEED } from './config.js';

/** The y of the track at x (the track is a polyline whose x always increases). */
export function trackY(track, x) {
  if (x <= track[0][0]) return track[0][1];
  for (let i = 1; i < track.length; i += 1) {
    const [x1, y1] = track[i];
    const [x0, y0] = track[i - 1];
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return track[track.length - 1][1];
}

/** Keep x on the track and on this side of anything barring the way (the beacon's latched gate). */
export function clampToTrack(scene, s, x) {
  const min = scene.track[0][0];
  const max = Math.min(scene.track[scene.track.length - 1][0], scene.limit ? scene.limit(s) : Infinity);
  return Math.max(min, Math.min(max, x));
}

/** Is a spot past the barrier? Then a click there cannot be walked to. */
export function isBarred(scene, s, x) {
  return Boolean(scene.limit) && x > scene.limit(s);
}

/**
 * Move a walker one frame toward its target. Returns the distance covered; `walker.phase` advances
 * with it so the stride matches the ground covered, and `facing` turns toward the target.
 */
export function stepWalker(walker, dt, scale) {
  const dx = walker.target - walker.x;
  const max = WALK_SPEED * dt * (0.6 + 0.4 * scale);
  if (Math.abs(dx) <= max) {
    walker.x = walker.target;
    return Math.abs(dx);
  }
  walker.facing = dx > 0 ? 1 : -1;
  walker.x += Math.sign(dx) * max;
  walker.phase += max * 0.11;
  return max;
}
