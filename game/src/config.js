// Fixed numbers the whole game shares: the logical screen, the painted scene above the inventory
// strip, walking speed, and the palette every painter and UI piece draws from.

/** Logical screen size; the canvas is scaled to fit the window and keeps this aspect. */
export const SCREEN = { width: 960, height: 540 };
/** The painted scene fills the top; the inventory strip (or the dialogue choices) the bottom. */
export const SCENE = { width: 960, height: 440 };
export const STRIP = { y: 440, height: 100 };
/** Backgrounds are painted once at this multiple of logical pixels so they stay sharp when scaled up. */
export const PAINT_SCALE = 2;

/** Ines walks this many logical pixels a second along a scene's track (fast enough that a click answers at once). */
export const WALK_SPEED = 230;
/** Seconds a spoken line stays up: a base plus a little per character. A click skips it. */
export const LINE_BASE = 1.4;
export const LINE_PER_CHAR = 0.045;

export const FONT_SERIF = "Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', serif";

/** Dusk over a North Sea harbour: slate and ink blues, salt-whitened stone, and the one warm colour, lamp amber. */
export const PALETTE = {
  ink: '#141826',
  night: '#1d2236',
  slate: '#323b57',
  dusk: '#5a5f7e',
  rose: '#b97b72',
  peach: '#dca27f',
  sea: '#24404b',
  seaLight: '#3e6470',
  stone: '#8c8a86',
  stoneDark: '#57565a',
  lime: '#d9d2c0',
  moss: '#4e5a3c',
  rust: '#9b4a2e',
  oak: '#5b3b25',
  oakLight: '#86603d',
  amber: '#f2b45a',
  amberHot: '#ffd98e',
  paper: '#efe4c8',
  coat: '#2f4a3a',
  speechInes: '#f4e7c4',
  speechMaren: '#e9b7a0',
  speechPell: '#cfe0b4',
  speechNarrator: '#c9d3e6',
};
