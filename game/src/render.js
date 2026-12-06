// Every picture in the game, painted in canvas vectors: the post office at night, Pip the
// clerk, Mrs. Wren, Miso the cat, the brass Moon Mailbox and the paper crane, the glowing
// hotspots, the dialogue parchment and the inventory strip, plus the title and win screens.
// Decorations (stars, dust, wood grain) come from a seeded generator, so the same seed always
// paints the same room. Animation time is passed in, never read from the clock here, so a
// screenshot staged at a fixed time is byte-identical every run.
import { DIALOGUE, FLOOR_Y, HOTSPOTS, INVENTORY_BAR, PALETTE, SLOT_GAP, SLOT_SIZE, VIEW_H, VIEW_W } from './config.js';
import { ITEM_KEY, ITEM_LETTER, ITEM_NAMES, ITEM_STAMP, ITEM_STAMPED } from './inventory.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Trebuchet MS", Verdana, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The origami paper crane, drawn from folded triangles; `fly` tilts it for flight. */
function drawCrane(ctx, x, y, scale, fly) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(fly ? -0.35 : 0);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#b8c4d8';
  ctx.lineWidth = 1.5;
  // Body: a long diamond.
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(0, -12);
  ctx.lineTo(38, 6);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Raised wing.
  ctx.fillStyle = '#eef2fa';
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(6, -42);
  ctx.lineTo(16, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Tail.
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.lineTo(-52, -10);
  ctx.lineTo(-44, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Neck and head, folded up.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(26, -2);
  ctx.lineTo(34, -34);
  ctx.lineTo(42, -30);
  ctx.lineTo(38, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Beak.
  ctx.fillStyle = '#f2b544';
  ctx.beginPath();
  ctx.moveTo(34, -34);
  ctx.lineTo(48, -30);
  ctx.lineTo(36, -26);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.arc(37, -31, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A small icon for an inventory item, drawn inside a slot. */
function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === ITEM_LETTER || id === ITEM_STAMPED) {
    // An envelope addressed to the Moon.
    ctx.fillStyle = '#fff8e7';
    ctx.strokeStyle = '#8a6a3f';
    ctx.lineWidth = 2;
    roundRect(ctx, -s * 0.42, -s * 0.28, s * 0.84, s * 0.56, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, -s * 0.28);
    ctx.lineTo(0, s * 0.06);
    ctx.lineTo(s * 0.42, -s * 0.28);
    ctx.stroke();
    // A crescent moon in the corner.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(s * 0.24, -s * 0.12, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.arc(s * 0.28, -s * 0.14, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
    if (id === ITEM_STAMPED) {
      // The star stamp, top right.
      ctx.fillStyle = '#7fb3d5';
      ctx.strokeStyle = '#2e6f9e';
      ctx.lineWidth = 1.5;
      ctx.fillRect(s * 0.16, -s * 0.26, s * 0.22, s * 0.22);
      ctx.strokeRect(s * 0.16, -s * 0.26, s * 0.22, s * 0.22);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(s * 0.27, -s * 0.15, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === ITEM_STAMP) {
    // A star stamp, perforated edges.
    ctx.fillStyle = '#7fb3d5';
    ctx.strokeStyle = '#2e6f9e';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.fillRect(-s * 0.26, -s * 0.26, s * 0.52, s * 0.52);
    ctx.strokeRect(-s * 0.26, -s * 0.26, s * 0.52, s * 0.52);
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e6f9e';
    ctx.font = `bold ${Math.round(s * 0.16)}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 0, 1);
  } else if (id === ITEM_KEY) {
    // A small brass key.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-s * 0.16, 0, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.02, 0);
    ctx.lineTo(s * 0.34, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.22, 0);
    ctx.lineTo(s * 0.22, s * 0.14);
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.34, s * 0.14);
    ctx.stroke();
  }
  ctx.restore();
}

export function createRenderer(canvas, seed = 20261206) {
  const ctx = canvas.getContext('2d');
  const rng = createRandom(seed);
  // Fixed decorations, placed once from the seed.
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rng.range(70, 420), y: rng.range(55, 330), r: rng.range(1, 2.6), phase: rng.range(0, 6.28), speed: rng.range(0.6, 1.8) });
  }
  const skyStars = [];
  for (let i = 0; i < 130; i += 1) {
    skyStars.push({ x: rng.range(0, VIEW_W), y: rng.range(0, 560), r: rng.range(1, 2.8), phase: rng.range(0, 6.28), speed: rng.range(0.5, 1.6) });
  }
  const motes = [];
  for (let i = 0; i < 24; i += 1) {
    motes.push({ x: rng.range(40, 1240), y: rng.range(80, 540), r: rng.range(1, 2.2), phase: rng.range(0, 6.28) });
  }
  const grain = [];
  for (let i = 0; i < 60; i += 1) {
    grain.push({ x: rng.range(0, 1280), y: rng.range(480, 708), len: rng.range(20, 90) });
  }

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEW_W * dpr;
    canvas.height = VIEW_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fitCanvas();

  function drawWindow(time) {
    // Arched window: night sky, moon, hills, and a sleeping cat on the sill.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(60, 400);
    ctx.lineTo(60, 150);
    ctx.quadraticCurveTo(60, 40, 245, 40);
    ctx.quadraticCurveTo(430, 40, 430, 150);
    ctx.lineTo(430, 400);
    ctx.closePath();
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 40, 0, 400);
    sky.addColorStop(0, PALETTE.nightDeep);
    sky.addColorStop(1, '#3a4a7d');
    ctx.fillStyle = sky;
    ctx.fillRect(60, 40, 370, 360);
    for (const s of stars) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * s.speed + s.phase));
      ctx.globalAlpha = tw;
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The Moon, big and cratered.
    const glow = ctx.createRadialGradient(300, 150, 10, 300, 150, 120);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(170, 20, 260, 260);
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(300, 150, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.moonShade;
    ctx.beginPath();
    ctx.arc(282, 132, 10, 0, Math.PI * 2);
    ctx.arc(318, 168, 13, 0, Math.PI * 2);
    ctx.arc(308, 122, 6, 0, Math.PI * 2);
    ctx.fill();
    // Hills under the moon.
    ctx.fillStyle = '#22335c';
    ctx.beginPath();
    ctx.moveTo(60, 400);
    ctx.quadraticCurveTo(180, 300, 300, 360);
    ctx.quadraticCurveTo(380, 395, 430, 350);
    ctx.lineTo(430, 400);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Frame and sill.
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(60, 400);
    ctx.lineTo(60, 150);
    ctx.quadraticCurveTo(60, 40, 245, 40);
    ctx.quadraticCurveTo(430, 40, 430, 150);
    ctx.lineTo(430, 400);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(245, 44);
    ctx.lineTo(245, 400);
    ctx.moveTo(60, 220);
    ctx.lineTo(430, 220);
    ctx.stroke();
    ctx.fillStyle = PALETTE.woodLight;
    roundRect(ctx, 44, 398, 402, 18, 6);
    ctx.fill();
  }

  function drawCat(time) {
    // Miso, curled asleep on the windowsill, tail tip twitching.
    const wag = Math.sin(time * 1.4) * 4;
    ctx.save();
    ctx.translate(372, 396);
    ctx.fillStyle = '#e08a3c';
    ctx.strokeStyle = '#b96a24';
    ctx.lineWidth = 2;
    // Tail curled around the loaf.
    ctx.beginPath();
    ctx.ellipse(0, -4, 52, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e08a3c';
    ctx.beginPath();
    ctx.ellipse(0, -16, 46, 24, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    // Head tucked in, one ear up.
    ctx.beginPath();
    ctx.arc(30, -30, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, -44);
    ctx.lineTo(22, -58);
    ctx.lineTo(30, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Stripes and a closed eye.
    ctx.strokeStyle = '#b96a24';
    ctx.beginPath();
    ctx.moveTo(-28, -34);
    ctx.lineTo(-20, -34);
    ctx.moveTo(-8, -38);
    ctx.lineTo(0, -38);
    ctx.moveTo(18, -38);
    ctx.lineTo(26, -38);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(32, -30, 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    // Tail tip.
    ctx.fillStyle = '#f2c184';
    ctx.beginPath();
    ctx.arc(48 + wag, -2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDesk(state) {
    // The sorting desk with its old drawer.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(64, 470, 320, 16);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(76, 486, 14, 74);
    ctx.fillRect(358, 486, 14, 74);
    // Drawer front: pulled open once the key has been found, dark hole behind it.
    const dy = state.drawerOpen ? 26 : 0;
    if (state.drawerOpen) {
      ctx.fillStyle = '#241a10';
      ctx.fillRect(110, 498, 200, 62);
    }
    ctx.fillStyle = '#9c6a35';
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 3;
    roundRect(ctx, 110, 498 + dy, 200, 62, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(210, 529 + dy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    // A stack of letters and a pot of pens on top.
    ctx.fillStyle = '#fff8e7';
    ctx.save();
    ctx.translate(330, 462);
    ctx.rotate(-0.06);
    ctx.fillRect(-26, -6, 52, 12);
    ctx.fillRect(-24, -14, 48, 10);
    ctx.restore();
    ctx.fillStyle = '#5b7a99';
    ctx.fillRect(96, 440, 26, 30);
    ctx.strokeStyle = '#3d5a73';
    ctx.beginPath();
    ctx.moveTo(102, 440);
    ctx.lineTo(98, 420);
    ctx.moveTo(112, 440);
    ctx.lineTo(114, 418);
    ctx.stroke();
  }

  function drawPigeonholes() {
    // Wall of little cubbies, each holding the valley's letters.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(470, 110, 150, 230);
    const cols = ['#f6e7c9', '#e8b4b8', '#b8d8e8', '#d8e8b8', '#f2cf7d'];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const x = 478 + c * 48;
        const y = 118 + r * 74;
        ctx.fillStyle = '#5f3a1e';
        ctx.fillRect(x, y, 42, 66);
        ctx.fillStyle = cols[(r * 3 + c) % cols.length];
        ctx.save();
        ctx.translate(x + 21, y + 36);
        ctx.rotate(((r * 3 + c) % 3 - 1) * 0.12);
        ctx.fillRect(-14, -20, 28, 40);
        ctx.restore();
      }
    }
  }

  function drawPip() {
    // Pip, the night clerk: round hat, red scarf, teal coat, mailbag at her side.
    const cx = 707;
    ctx.save();
    // Boots.
    ctx.fillStyle = '#4a3220';
    roundRect(ctx, cx - 38, 532, 30, 28, 8);
    ctx.fill();
    roundRect(ctx, cx + 8, 532, 30, 28, 8);
    ctx.fill();
    // Coat.
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath();
    ctx.moveTo(cx - 52, 380);
    ctx.quadraticCurveTo(cx - 62, 470, cx - 48, 530);
    ctx.lineTo(cx + 48, 530);
    ctx.quadraticCurveTo(cx + 62, 470, cx + 52, 380);
    ctx.closePath();
    ctx.fill();
    // Coat shading and buttons.
    ctx.fillStyle = PALETTE.tealDark;
    ctx.beginPath();
    ctx.moveTo(cx - 52, 380);
    ctx.quadraticCurveTo(cx - 62, 470, cx - 48, 530);
    ctx.lineTo(cx - 22, 530);
    ctx.quadraticCurveTo(cx - 30, 460, cx - 26, 380);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, 420, 4, 0, Math.PI * 2);
    ctx.arc(cx, 455, 4, 0, Math.PI * 2);
    ctx.arc(cx, 490, 4, 0, Math.PI * 2);
    ctx.fill();
    // Apron pocket.
    ctx.fillStyle = PALETTE.cream;
    roundRect(ctx, cx - 34, 470, 68, 40, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Left arm resting, right arm holding the mailbag.
    ctx.strokeStyle = PALETTE.tealDark;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 50, 400);
    ctx.lineTo(cx - 66, 470);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 50, 400);
    ctx.lineTo(cx + 74, 452);
    ctx.stroke();
    // Mailbag.
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, cx + 58, 448, 56, 66, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx + 86, 470, 6, 0, Math.PI * 2);
    ctx.fill();
    // Scarf.
    ctx.fillStyle = PALETTE.red;
    roundRect(ctx, cx - 34, 356, 68, 22, 10);
    ctx.fill();
    ctx.save();
    ctx.translate(cx + 22, 376);
    ctx.rotate(0.35);
    ctx.fillRect(0, 0, 14, 52);
    ctx.restore();
    // Head.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(cx, 322, 34, 0, Math.PI * 2);
    ctx.fill();
    // Smile, eyes, blush.
    ctx.fillStyle = '#2a2a2a';
    ctx.beginPath();
    ctx.arc(cx - 13, 318, 3.4, 0, Math.PI * 2);
    ctx.arc(cx + 13, 318, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4a2a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, 330, 10, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.fillStyle = 'rgba(224, 122, 95, 0.55)';
    ctx.beginPath();
    ctx.arc(cx - 22, 330, 6, 0, Math.PI * 2);
    ctx.arc(cx + 22, 330, 6, 0, Math.PI * 2);
    ctx.fill();
    // Round hat, tilted, with a red band.
    ctx.fillStyle = PALETTE.tealDark;
    ctx.beginPath();
    ctx.ellipse(cx, 296, 52, 12, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, 290, 30, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.red;
    ctx.fillRect(cx - 30, 286, 60, 8);
    ctx.restore();
  }

  function drawWren() {
    // Mrs. Wren behind the counter: grey bun, spectacles, purple shawl, kind eyes.
    const cx = 1054;
    ctx.save();
    // Shawl shoulders.
    ctx.fillStyle = '#7d6a9e';
    ctx.beginPath();
    ctx.moveTo(cx - 78, 480);
    ctx.quadraticCurveTo(cx - 84, 400, cx - 40, 372);
    ctx.lineTo(cx + 40, 372);
    ctx.quadraticCurveTo(cx + 84, 400, cx + 78, 480);
    ctx.closePath();
    ctx.fill();
    // Shawl pattern.
    ctx.strokeStyle = '#5d4a7e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 60, 420);
    ctx.quadraticCurveTo(cx, 450, cx + 60, 420);
    ctx.moveTo(cx - 56, 450);
    ctx.quadraticCurveTo(cx, 476, cx + 56, 450);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(cx, 330, 36, 0, Math.PI * 2);
    ctx.fill();
    // Grey bun.
    ctx.fillStyle = '#cfc8bd';
    ctx.beginPath();
    ctx.arc(cx, 292, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 30, 306, 10, 0, Math.PI * 2);
    ctx.arc(cx + 30, 306, 10, 0, Math.PI * 2);
    ctx.fill();
    // Spectacles.
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx - 15, 328, 11, 0, Math.PI * 2);
    ctx.arc(cx + 15, 328, 11, 0, Math.PI * 2);
    ctx.moveTo(cx - 4, 328);
    ctx.lineTo(cx + 4, 328);
    ctx.stroke();
    ctx.fillStyle = '#2a2a2a';
    ctx.beginPath();
    ctx.arc(cx - 15, 328, 2.6, 0, Math.PI * 2);
    ctx.arc(cx + 15, 328, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Smile and rosy cheeks.
    ctx.strokeStyle = '#7a4a2a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, 344, 11, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.fillStyle = 'rgba(224, 122, 95, 0.5)';
    ctx.beginPath();
    ctx.arc(cx - 26, 342, 6, 0, Math.PI * 2);
    ctx.arc(cx + 26, 342, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCounter() {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(880, 470, 360, 18);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(888, 488, 344, 72);
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.strokeRect(904 + i * 84, 500, 68, 48);
    }
    // A little bell and a ledger on the counter.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(920, 458, 12, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(914, 458, 12, 4);
    ctx.fillStyle = '#fdf3d8';
    ctx.save();
    ctx.translate(1180, 458);
    ctx.rotate(0.05);
    ctx.fillRect(-30, -10, 60, 20);
    ctx.restore();
  }

  function drawMailbox(state) {
    // The brass Moon Mailbox on the wall, crescent emblem and all.
    const x = 1042;
    const y = 128;
    ctx.save();
    ctx.fillStyle = PALETTE.brass;
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, 184, 176, 10);
    ctx.fill();
    ctx.stroke();
    // Crescent emblem.
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.arc(x + 92, y + 58, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 102, y + 52, 23, 0, Math.PI * 2);
    ctx.fill();
    // Slot.
    ctx.fillStyle = '#3a2a18';
    roundRect(ctx, x + 32, y + 104, 120, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#3a2a18';
    ctx.font = `bold 17px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MOON POST', x + 92, y + 150);
    if (state.mailboxOpen) {
      // Door swung open: dark inside, crane perched at the top.
      ctx.fillStyle = '#241a10';
      roundRect(ctx, x + 8, y + 8, 168, 160, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.save();
      ctx.translate(x + 14, y + 88);
      ctx.rotate(-0.9);
      ctx.fillRect(0, -40, 10, 80);
      ctx.restore();
      drawCrane(ctx, x + 92, y + 42, 0.85, false);
    } else {
      // Little padlock.
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(x + 80, y + 168, 24, 20);
      ctx.strokeStyle = '#6b4423';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + 92, y + 166, 10, Math.PI, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHotspots(state, time) {
    const visible = [
      { rect: HOTSPOTS.drawer, show: true },
      { rect: HOTSPOTS.cat, show: true },
      { rect: HOTSPOTS.pip, show: true },
      { rect: HOTSPOTS.wren, show: true },
      { rect: HOTSPOTS.mailbox, show: true },
      { rect: HOTSPOTS.crane, show: state.mailboxOpen && !state.delivered },
    ];
    for (const { rect, show } of visible) {
      if (!show) continue;
      const hovered = state.hoverId === rect.id;
      const pulse = 0.55 + 0.45 * Math.sin(time * 2.2 + rect.x);
      ctx.save();
      ctx.globalAlpha = hovered ? 0.95 : 0.45 + 0.3 * pulse;
      ctx.strokeStyle = hovered ? '#ffd94d' : '#ffe9a8';
      ctx.lineWidth = hovered ? 4 : 2.5;
      ctx.setLineDash([10, 7]);
      roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = hovered ? 1 : 0.9;
      // Label chip: above the hotspot, except Mrs. Wren's, which sits to her left so it
      // never covers the mailbox's MOON POST lettering.
      ctx.font = `bold 16px ${SANS}`;
      const labelW = ctx.measureText(rect.label).width + 22;
      let lx = Math.max(8, Math.min(VIEW_W - labelW - 8, rect.x + rect.w / 2 - labelW / 2));
      let ly = rect.y - 34;
      if (rect.id === 'wren') {
        lx = rect.x - labelW - 12;
        ly = rect.y + 4;
      }
      ctx.fillStyle = 'rgba(42, 32, 18, 0.88)';
      roundRect(ctx, lx, ly, labelW, 26, 13);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rect.label, lx + labelW / 2, ly + 14);
      ctx.restore();
    }
  }

  function drawDialogue(state) {
    const d = DIALOGUE;
    ctx.save();
    ctx.fillStyle = 'rgba(253, 243, 216, 0.96)';
    ctx.strokeStyle = PALETTE.parchmentEdge;
    ctx.lineWidth = 3;
    roundRect(ctx, d.x, d.y, d.w, d.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    let y = d.y + 14;
    if (state.dialogue.speaker) {
      ctx.font = `bold 19px ${SANS}`;
      ctx.fillStyle = '#8a5a33';
      ctx.fillText(state.dialogue.speaker, d.x + 22, y);
      y += 26;
    }
    ctx.font = `italic 25px ${SERIF}`;
    ctx.fillStyle = PALETTE.ink;
    const lines = wrapText(ctx, state.dialogue.text, d.w - 44);
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, d.x + 22, y);
      y += 30;
    }
    ctx.restore();
  }

  function drawInventory(state) {
    const bar = INVENTORY_BAR;
    ctx.save();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(bar.x, bar.y, bar.w, 6);
    ctx.font = `bold 17px ${SANS}`;
    ctx.fillStyle = '#f2dfc0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('POCKET', 24, bar.y + 24);
    let x = 120;
    state.inventory.items.forEach((id, i) => {
      const selected = state.inventory.selected === id;
      ctx.fillStyle = selected ? '#f2cf7d' : '#e8d9b8';
      ctx.strokeStyle = selected ? '#ffd94d' : '#6b4423';
      ctx.lineWidth = selected ? 4 : 2;
      roundRect(ctx, x, bar.y + 10, SLOT_SIZE, SLOT_SIZE, 10);
      ctx.fill();
      ctx.stroke();
      drawItemIcon(ctx, id, x + SLOT_SIZE / 2, bar.y + 48, 58);
      if (selected) {
        ctx.fillStyle = '#3a2a18';
        ctx.font = `bold 15px ${SANS}`;
        ctx.textAlign = 'left';
        ctx.fillText(ITEM_NAMES[id], x + 8, bar.y + 82);
      }
      x += SLOT_SIZE + SLOT_GAP;
    });
    // What is in hand, and the running click count.
    const held = state.inventory.selected;
    ctx.font = `17px ${SANS}`;
    ctx.fillStyle = '#f2dfc0';
    ctx.textAlign = 'left';
    ctx.fillText(held ? `In hand: ${ITEM_NAMES[held]}` : 'Click an item to pick it up', 560, bar.y + 30);
    ctx.fillText('Click a hotspot to use it · 1–4 pick a pocket item', 560, bar.y + 58);
    ctx.textAlign = 'right';
    ctx.fillText(`Clicks: ${state.clicks}`, 1240, bar.y + 30);
    ctx.fillText(state.muted ? 'M — sound off' : 'M — mute', 1240, bar.y + 58);
    ctx.restore();
  }

  function drawRoom(state, time) {
    // Wall and wainscot.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.wallShade;
    ctx.fillRect(0, 470, VIEW_W, 90);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, 466, VIEW_W, 6);
    // Floor planks.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, FLOOR_Y, VIEW_W, 148);
    ctx.strokeStyle = PALETTE.floorLine;
    ctx.lineWidth = 2;
    for (let y = FLOOR_Y + 24; y < 708; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(95, 58, 30, 0.5)';
    for (const g of grain) {
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.lineTo(g.x + g.len, g.y);
      ctx.stroke();
    }
    // Dust motes drifting in the lamplight.
    for (const m of motes) {
      const dx = Math.sin(time * 0.3 + m.phase) * 8;
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(time + m.phase);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(m.x + dx, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Hanging lamp glow over the counter.
    const lampGlow = ctx.createRadialGradient(1050, 120, 10, 1050, 120, 260);
    lampGlow.addColorStop(0, 'rgba(255, 220, 140, 0.20)');
    lampGlow.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(790, 0, 520, 380);
    // The room's furniture and people.
    drawWindow(time);
    drawCat(time);
    drawPigeonholes();
    drawDesk(state);
    drawCounter();
    drawWren();
    drawMailbox(state);
    drawPip();
    // Crane in flight once the letter is delivered (a soft arc toward the moon).
    if (state.delivered && state.flightT !== null) {
      const t = Math.min(1, state.flightT);
      const fx = 1134 + (300 - 1134) * t;
      const fy = 170 + (150 - 170) * t - Math.sin(t * Math.PI) * 120;
      drawCrane(ctx, fx, fy, 1 + t * 0.4, true);
    }
  }

  function drawTitle(state, time) {
    drawRoom(state, time);
    ctx.save();
    ctx.fillStyle = 'rgba(16, 26, 56, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Moon behind the title.
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(640, 210, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.moonShade;
    ctx.beginPath();
    ctx.arc(618, 190, 12, 0, Math.PI * 2);
    ctx.arc(660, 228, 15, 0, Math.PI * 2);
    ctx.fill();
    drawCrane(ctx, 760, 150, 1.1, true);
    ctx.fillStyle = '#fff8e7';
    ctx.font = `bold 84px ${SERIF}`;
    ctx.fillText('Letters to the Moon', 640, 360);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `italic 34px ${SERIF}`;
    ctx.fillText('A Starlight Post Office Tale', 640, 436);
    const blink = 0.65 + 0.35 * Math.sin(time * 2.4);
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 30px ${SANS}`;
    ctx.fillText('Click or press Space to begin', 640, 540);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f2dfc0';
    ctx.font = `20px ${SANS}`;
    ctx.fillText('Find the key · Open the Moon Mailbox · Stamp the letter · Send the crane', 640, 606);
    ctx.fillText('M mutes the sound · R restarts', 640, 640);
    ctx.restore();
  }

  function drawWin(state, time) {
    // Night sky, the Moon, and the crane flying home with the letter.
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    sky.addColorStop(0, PALETTE.nightDeep);
    sky.addColorStop(1, '#2c3f6e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    for (const s of skyStars) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * s.speed + s.phase));
      ctx.globalAlpha = tw;
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(640, 260, 20, 640, 260, 260);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(380, 0, 520, 520);
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(640, 260, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.moonShade;
    ctx.beginPath();
    ctx.arc(600, 220, 20, 0, Math.PI * 2);
    ctx.arc(680, 300, 26, 0, Math.PI * 2);
    ctx.arc(660, 200, 12, 0, Math.PI * 2);
    ctx.fill();
    // The crane, circling the Moon with the letter.
    const orbit = time * 0.35;
    const cx = 640 + Math.cos(orbit) * 230;
    const cy = 260 + Math.sin(orbit) * 110;
    drawCrane(ctx, cx, cy, 1.4, true);
    // Hills.
    ctx.fillStyle = '#16223f';
    ctx.beginPath();
    ctx.moveTo(0, 800);
    ctx.lineTo(0, 640);
    ctx.quadraticCurveTo(320, 560, 640, 630);
    ctx.quadraticCurveTo(960, 690, 1280, 600);
    ctx.lineTo(1280, 800);
    ctx.closePath();
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff8e7';
    ctx.font = `bold 76px ${SERIF}`;
    ctx.fillText('DELIVERED!', 640, 500);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `italic 30px ${SERIF}`;
    ctx.fillText('Your letter is on its way to the Moon.', 640, 566);
    ctx.fillStyle = '#f2dfc0';
    ctx.font = `24px ${SANS}`;
    const best = state.best === null ? '—' : String(state.best);
    ctx.fillText(`Delivered in ${state.clicks} clicks · Fewest clicks: ${best}`, 640, 624);
    const blink = 0.65 + 0.35 * Math.sin(time * 2.4);
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 26px ${SANS}`;
    ctx.fillText('Press R or click to play again', 640, 680);
    ctx.globalAlpha = 1;
  }

  function drawClickSparkle(state, time) {
    const last = state.lastClick;
    if (!last) return;
    const age = time - last.t;
    if (age < 0 || age > 0.5) return;
    const alpha = 1 - age / 0.5;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(last.x, last.y, 8 + age * 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(last.x, last.y, 4 + age * 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  return {
    draw(state, screen, time) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      if (screen === SCREEN_TITLE) {
        drawTitle(state, time);
      } else if (screen === SCREEN_WIN) {
        drawWin(state, time);
      } else {
        drawRoom(state, time);
        drawHotspots(state, time);
        drawClickSparkle(state, time);
        drawDialogue(state);
        drawInventory(state);
      }
    },
  };
}
