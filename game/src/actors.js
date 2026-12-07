// The people of Gull Stair, drawn as silhouettes first: Ines's wide hat and long lighting pole, Maren
// hunched over her nets in a rust shawl, Pell filling his half-door like a loaf in a tin. Each draw
// function takes the point the figure stands (or sits) on and the clock for its idle motion.
import { glow } from './paint/brush.js';
import { PALETTE } from './config.js';

const COAT = '#2c4636';
const COAT_DARK = '#1c2e24';
const SKIN = '#d9a684';
const SCARF = '#c4873a';

/**
 * Ines, the new lamplighter. `pose` is 'stand', 'walk' or 'reach' (pole raised to a lamp);
 * `phase` advances with distance walked; `carry` names what hangs from her free hand.
 */
export function drawInes(ctx, x, y, scale, facing, pose, phase, t, carry) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  // A soft contact shadow so she sits on the ground.
  ctx.fillStyle = 'rgba(10,12,20,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const stride = pose === 'walk' ? Math.sin(phase) : 0;
  const bob = pose === 'walk' ? Math.abs(Math.cos(phase)) * 2.5 : Math.sin(t * 1.6) * 0.6;
  ctx.translate(0, -bob);
  // Legs and boots, swinging.
  ctx.fillStyle = '#23242c';
  ctx.save();
  ctx.translate(-4, -30);
  ctx.rotate(stride * 0.45);
  ctx.fillRect(-3.5, 0, 7, 28);
  ctx.fillStyle = '#3b2a20';
  ctx.fillRect(-4, 24, 12, 6);
  ctx.restore();
  ctx.save();
  ctx.translate(5, -30);
  ctx.rotate(-stride * 0.45);
  ctx.fillStyle = '#23242c';
  ctx.fillRect(-3.5, 0, 7, 28);
  ctx.fillStyle = '#3b2a20';
  ctx.fillRect(-4, 24, 12, 6);
  ctx.restore();
  // The long coat, flaring at the hem and swinging against the stride.
  const sway = stride * 4;
  ctx.fillStyle = COAT;
  ctx.beginPath();
  ctx.moveTo(-12, -88);
  ctx.lineTo(12, -88);
  ctx.quadraticCurveTo(16, -60, 22 - sway, -26);
  ctx.lineTo(-20 - sway, -26);
  ctx.quadraticCurveTo(-15, -60, -12, -88);
  ctx.fill();
  ctx.fillStyle = COAT_DARK;
  ctx.beginPath();
  ctx.moveTo(2, -86);
  ctx.lineTo(4, -26);
  ctx.lineTo(-2 - sway, -26);
  ctx.closePath();
  ctx.fill();
  // Brass buttons and the satchel strap.
  ctx.fillStyle = '#c9a14a';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(5, -78 + i * 12, 2.5, 2.5);
  ctx.strokeStyle = '#5a3d26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -88);
  ctx.lineTo(10, -50);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(4, -54, 14, 12);
  // Scarf and head.
  ctx.fillStyle = SCARF;
  ctx.fillRect(-9, -94, 18, 8);
  ctx.fillRect(-12, -92, 5, 18);
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(1, -102, 7.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1e18';
  ctx.fillRect(4, -104, 2, 2);
  // Dark plait down the back.
  ctx.strokeStyle = '#2a1e18';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -104);
  ctx.quadraticCurveTo(-12, -92, -9, -80);
  ctx.stroke();
  // The wide-brimmed hat: the shape you know her by.
  ctx.fillStyle = '#1f2228';
  ctx.beginPath();
  ctx.ellipse(0, -108, 21, 4.5, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-9, -108);
  ctx.lineTo(-7, -121);
  ctx.quadraticCurveTo(0, -125, 8, -121);
  ctx.lineTo(10, -108);
  ctx.fill();
  ctx.fillStyle = '#8a3a2a';
  ctx.fillRect(-8.5, -112, 18, 3);
  // The lighting pole, a long ash staff with a brass hook, held in the front hand.
  const reach = pose === 'reach';
  const poleAngle = reach ? -1.2 : -1.38 + stride * 0.05;
  const handX = reach ? 10 : 9;
  const handY = reach ? -86 : -64;
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(poleAngle);
  ctx.fillStyle = '#7a5a36';
  ctx.fillRect(-30, -1.6, 150, 3.2);
  ctx.strokeStyle = '#c9a14a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(118, 0);
  ctx.lineTo(126, 0);
  ctx.arc(126, -5, 5, Math.PI / 2, -Math.PI / 2, true);
  ctx.stroke();
  ctx.restore();
  // Front arm over the coat, holding the pole.
  ctx.strokeStyle = COAT;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -84);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(handX, handY, 3.2, 0, Math.PI * 2);
  ctx.fill();
  if (carry === 'lanternLit' || carry === 'lantern') {
    // The storm lantern hangs from the back hand.
    ctx.strokeStyle = COAT;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-8, -84);
    ctx.lineTo(-14, -56);
    ctx.stroke();
    if (carry === 'lanternLit') glow(ctx, -14, -40, 46, PALETTE.amber, 0.55);
    ctx.fillStyle = '#1c1d22';
    ctx.fillRect(-20, -50, 12, 3);
    ctx.fillStyle = carry === 'lanternLit' ? '#ffd98e' : '#4a5064';
    ctx.fillRect(-19, -47, 10, 12);
    ctx.fillStyle = '#1c1d22';
    ctx.fillRect(-20, -35, 12, 3);
    ctx.strokeStyle = '#1c1d22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-14, -52, 4, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

/** Maren, sitting on her crate with a net across her knees; `talking` nods her head. */
export function drawMaren(ctx, x, y, t, talking, mood) {
  ctx.save();
  ctx.translate(x, y);
  const nod = talking ? Math.sin(t * 9) * 1.2 : Math.sin(t * 1.3) * 0.5;
  // Skirt over the crate edge and feet.
  ctx.fillStyle = '#3a3f52';
  ctx.beginPath();
  ctx.moveTo(-18, -38);
  ctx.lineTo(20, -38);
  ctx.lineTo(30, -6);
  ctx.lineTo(14, 0);
  ctx.lineTo(-10, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2224';
  ctx.fillRect(18, -6, 14, 6);
  // Hunched back under the rust shawl.
  ctx.fillStyle = '#8f4330';
  ctx.beginPath();
  ctx.moveTo(-20, -36);
  ctx.quadraticCurveTo(-24, -76, -2, -84);
  ctx.quadraticCurveTo(16, -84, 20, -60);
  ctx.lineTo(22, -36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e3022';
  ctx.beginPath();
  ctx.moveTo(-4, -80);
  ctx.lineTo(18, -44);
  ctx.lineTo(6, -40);
  ctx.closePath();
  ctx.fill();
  // Fringe on the shawl.
  ctx.strokeStyle = '#b0644a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-18 + i * 5, -37);
    ctx.lineTo(-19 + i * 5, -31);
    ctx.stroke();
  }
  // Head, bowed forward, white hair in a bun.
  ctx.save();
  ctx.translate(10, -88 + nod);
  ctx.fillStyle = '#d4a080';
  ctx.beginPath();
  ctx.ellipse(4, 0, 7.5, 8.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4dc';
  ctx.beginPath();
  ctx.ellipse(-2, -4, 7, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-7, -6, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1e18';
  ctx.fillRect(8, -1, 2, 1.6);
  if (mood === 'cross') {
    ctx.strokeStyle = '#2a1e18';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(6, -4);
    ctx.lineTo(10, -3);
    ctx.stroke();
  }
  ctx.restore();
  // Hands working the net shuttle.
  const work = talking ? 0 : Math.sin(t * 4) * 3;
  ctx.fillStyle = '#d4a080';
  ctx.beginPath();
  ctx.arc(22 + work, -44, 3.2, 0, Math.PI * 2);
  ctx.arc(14 - work, -42, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,150,110,0.8)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(10 + i * 4, -42);
    ctx.lineTo(24 + i * 3, -14);
    ctx.stroke();
  }
  ctx.restore();
}

/** Pell, leaning on his half-door: broad shoulders, flour-white apron, flat cap, big moustache. */
export function drawPell(ctx, x, doorTopY, t, talking) {
  ctx.save();
  ctx.translate(x, doorTopY);
  const breathe = Math.sin(t * 1.5) * 0.8;
  // Broad shoulders in a blue work shirt, sloping down from a thick neck.
  ctx.fillStyle = '#5f7a92';
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.quadraticCurveTo(-36, -38 - breathe, -12, -46 - breathe);
  ctx.lineTo(12, -46 - breathe);
  ctx.quadraticCurveTo(36, -38 - breathe, 34, 4);
  ctx.closePath();
  ctx.fill();
  // The flour-white apron, its bib and neck strap, a round belly pressing at the door.
  ctx.fillStyle = '#e7dcc4';
  ctx.beginPath();
  ctx.moveTo(-16, -32 - breathe);
  ctx.lineTo(16, -32 - breathe);
  ctx.quadraticCurveTo(26, -10, 22, 4);
  ctx.lineTo(-22, 4);
  ctx.quadraticCurveTo(-26, -10, -16, -32 - breathe);
  ctx.fill();
  ctx.strokeStyle = '#e7dcc4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, -32 - breathe);
  ctx.lineTo(-7, -46 - breathe);
  ctx.moveTo(14, -32 - breathe);
  ctx.lineTo(7, -46 - breathe);
  ctx.stroke();
  // Forearms folded on the ledge of the half-door, sleeves rolled to the elbow.
  ctx.fillStyle = '#5f7a92';
  ctx.beginPath();
  ctx.ellipse(-26, -10, 9, 7, 0.3, 0, Math.PI * 2);
  ctx.ellipse(26, -10, 9, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cf9a78';
  ctx.beginPath();
  ctx.moveTo(-30, -6);
  ctx.quadraticCurveTo(-4, -14, 14, -6);
  ctx.lineTo(14, 1);
  ctx.quadraticCurveTo(-4, -6, -30, 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -8);
  ctx.quadraticCurveTo(6, -14, -10, -4);
  ctx.lineTo(-10, 2);
  ctx.quadraticCurveTo(6, -6, 30, -1);
  ctx.closePath();
  ctx.fill();
  // The half-door in front of him: planks, a ledge, an iron strap hinge.
  ctx.fillStyle = '#6b4428';
  ctx.fillRect(-34, 0, 68, 44);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(-36, -2, 72, 5);
  ctx.strokeStyle = 'rgba(30,18,10,0.6)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 13, 4);
    ctx.lineTo(i * 13, 44);
    ctx.stroke();
  }
  ctx.fillStyle = '#1e1c20';
  ctx.fillRect(-34, 12, 26, 3);
  ctx.fillRect(-34, 32, 26, 3);
  // Head, moustache, cap.
  ctx.save();
  ctx.translate(0, -58 - breathe + (talking ? Math.sin(t * 10) * 1 : 0));
  ctx.fillStyle = '#cf9a78';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath();
  ctx.ellipse(-5, 5, 7, 3, 0.3, 0, Math.PI * 2);
  ctx.ellipse(5, 5, 7, 3, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1e18';
  ctx.fillRect(-5, -2, 2, 2);
  ctx.fillRect(4, -2, 2, 2);
  ctx.fillStyle = '#4a4a50';
  ctx.beginPath();
  ctx.ellipse(1, -9, 13, 5, -0.1, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -10, 26, 3);
  ctx.restore();
  // Flour on the apron.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(-8, -24, 3, 2);
  ctx.fillRect(6, -14, 4, 2);
  ctx.restore();
}

/** The sill cat: a black loaf of a cat whose tail curls and whose eyes catch any light. */
export function drawCat(ctx, x, y, t, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#111217';
  ctx.beginPath();
  ctx.ellipse(0, -9, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(12, -18, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(7, -23);
  ctx.lineTo(9, -30);
  ctx.lineTo(12, -24);
  ctx.moveTo(13, -24);
  ctx.lineTo(17, -30);
  ctx.lineTo(18, -22);
  ctx.fill();
  ctx.strokeStyle = '#111217';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.quadraticCurveTo(-24, 4 + Math.sin(t * 2) * 4, -22, 14 + Math.sin(t * 2) * 2);
  ctx.stroke();
  ctx.fillStyle = lit ? '#f2d060' : '#8a8a50';
  ctx.fillRect(10, -20, 2.5, 2);
  ctx.fillRect(15, -20, 2.5, 2);
  ctx.restore();
}

/** The Petrel: a small wooden fishing boat with a wheelhouse, a mast and her red and green lights. */
export function drawPetrel(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.8) * 1.5 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#1a1c24';
  ctx.beginPath();
  ctx.moveTo(-40, -8);
  ctx.lineTo(42, -10);
  ctx.lineTo(32, 6);
  ctx.lineTo(-34, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-8, -24, 18, 15);
  ctx.fillRect(-26, -58, 2.5, 50);
  ctx.strokeStyle = '#1a1c24';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-25, -58);
  ctx.lineTo(40, -10);
  ctx.moveTo(-25, -58);
  ctx.lineTo(-40, -8);
  ctx.stroke();
  ctx.fillStyle = '#f2d080';
  ctx.fillRect(-4, -20, 4, 4);
  ctx.fillRect(3, -20, 4, 4);
  glow(ctx, -30, -12, 14, '#ff3a2a', 0.8);
  ctx.fillStyle = '#ff5a44';
  ctx.fillRect(-32, -14, 4, 4);
  glow(ctx, 36, -14, 14, '#3aff7a', 0.6);
  ctx.fillStyle = '#7affa0';
  ctx.fillRect(34, -16, 4, 4);
  glow(ctx, -25, -60, 12, '#fff0c0', 0.8);
  ctx.restore();
}
