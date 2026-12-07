// Mouse and keyboard, turned into logical-screen coordinates and handed to the game. The browser's
// own cursor is hidden over the canvas: the game draws a cursor that says what a click will do.
import { fitView } from './render.js';

export function bindInput(canvas, handlers) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    const view = fitView(rect.width, rect.height);
    return { x: (event.clientX - rect.left - view.x) / view.scale, y: (event.clientY - rect.top - view.y) / view.scale };
  };
  let lastClick = { t: 0, x: 0, y: 0 };
  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(e);
    handlers.move(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => handlers.move(-100, -100));
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = toLogical(e);
    const now = performance.now();
    const double = now - lastClick.t < 380 && Math.hypot(p.x - lastClick.x, p.y - lastClick.y) < 12;
    lastClick = { t: now, x: p.x, y: p.y };
    handlers.move(p.x, p.y);
    handlers.click(p.x, p.y, e.button, double);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Tab') e.preventDefault();
    handlers.keyDown(e.code);
  });
  window.addEventListener('keyup', (e) => handlers.keyUp(e.code));
}
