// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between three screens: title,
// play and win (delivered).
//
// ?seed=N fixes the room's decorations. ?shot=cover|play|crane|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot. ?shot scenes never touch the audio: no gesture has happened yet.
import { BEST_KEY, HOTSPOTS, INVENTORY_BAR, SLOT_GAP, SLOT_SIZE, STEP } from './config.js';
import { createAudio } from './audio.js';
import { ITEM_BLURBS, ITEM_NAMES, createInventory } from './inventory.js';
import { createDialogue } from './dialogue.js';
import { createPuzzle } from './puzzle.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_RESTART, createInput } from './input.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createRenderer } from './render.js';
import { SHOT_TIME, stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const inventory = createInventory();
const dialogue = createDialogue();
const puzzle = createPuzzle(inventory, dialogue);
const renderer = createRenderer(canvas, seed);

let screen = SCREEN_TITLE;
let clicks = 0;
let muted = false;
let best = readBest();
let time = 0;
let flightT = null;
let lastClick = null;
let hoverId = null;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** The plain view the renderer paints: puzzle flags, dialogue, inventory, and the clock. */
function viewState() {
  return {
    drawerOpen: puzzle.drawerOpen,
    mailboxOpen: puzzle.mailboxOpen,
    delivered: puzzle.delivered,
    flightT,
    hoverId,
    dialogue,
    inventory,
    clicks,
    muted,
    best,
    lastClick,
  };
}

/** The slot rectangles the playtest clicks, in stage coordinates. */
function slotRect(index) {
  return {
    x: 120 + index * (SLOT_SIZE + SLOT_GAP),
    y: INVENTORY_BAR.y + 10,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

function hotspotAt(x, y) {
  const order = ['crane', 'mailbox', 'wren', 'pip', 'drawer', 'cat'];
  for (const id of order) {
    if (id === 'crane' && !puzzle.mailboxOpen) continue;
    const r = HOTSPOTS[id];
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return id;
  }
  return null;
}

function playSound(name) {
  if (typeof audio[name] === 'function') audio[name]();
}

/** One hotspot click, the same path the mouse and the screenshot scenes both use. */
function clickHotspot(id) {
  clicks += 1;
  let sound = 'click';
  if (id === 'drawer') sound = puzzle.openDrawer();
  else if (id === 'mailbox') sound = puzzle.useMailbox();
  else if (id === 'crane') sound = puzzle.giveToCrane(inventory.selected);
  else if (id === 'wren') sound = puzzle.talkToWren();
  else if (id === 'pip') sound = puzzle.talkToPip();
  else if (id === 'cat') sound = puzzle.petCat();
  playSound(sound);
  if (puzzle.delivered) {
    flightT = 0;
    screen = SCREEN_WIN;
    if (best === 0 || clicks < best) {
      best = clicks;
      saveBest(best);
    }
    status.textContent = `Delivered! Your letter is on its way to the Moon, in ${clicks} clicks.`;
  } else {
    status.textContent = dialogue.text;
  }
  return sound;
}

/** Pick an inventory item up, or combine it with the one already in hand. */
function clickInventoryItem(id) {
  clicks += 1;
  const held = inventory.selected;
  if (held === null) {
    inventory.select(id);
    dialogue.narrator(`${ITEM_NAMES[id]} — ${ITEM_BLURBS[id]}`);
    playSound('click');
    return 'click';
  }
  if (held === id) {
    inventory.select(id);
    playSound('click');
    return 'click';
  }
  const sound = puzzle.combineItems(held, id);
  playSound(sound);
  status.textContent = dialogue.text;
  return sound;
}

function selectItem(id) {
  if (inventory.has(id)) inventory.select(id);
}

function resetGame() {
  inventory.reset();
  dialogue.reset();
  puzzle.reset();
  clicks = 0;
  flightT = null;
  lastClick = null;
  hoverId = null;
}

function startGame() {
  audio.ensure();
  resetGame();
  screen = SCREEN_PLAY;
  audio.click();
  status.textContent = dialogue.text;
}

// The handle the playtest and the screenshot scenes drive: the same clicks a player makes.
const game = {
  reset: resetGame,
  clickHotspot,
  clickInventoryItem,
  selectItem,
  get stage() {
    return puzzle.stage;
  },
  get screen() {
    return screen;
  },
};

function runShot(name) {
  const scene = stageShot(name, game);
  screen = scene.screen;
  time = scene.time;
  let painted = 0;
  function paint() {
    renderer.draw(viewState(), screen, time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      audio.ensure();
      muted = audio.toggleMute();
      status.textContent = muted ? 'Sound off.' : 'Sound on.';
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_WIN)) {
      startGame();
    } else if (actions & ACTION_RESTART && screen !== SCREEN_TITLE) {
      startGame();
    }
    const digit = input.takeDigit();
    if (digit > 0 && screen === SCREEN_PLAY) {
      const items = inventory.items;
      if (digit <= items.length) clickInventoryItem(items[digit - 1]);
    }
  }

  function handleClick() {
    const click = input.takeClick();
    if (!click) return;
    lastClick = { x: click.x, y: click.y, t: time };
    if (screen === SCREEN_TITLE || screen === SCREEN_WIN) {
      startGame();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    // Inventory slots first: they sit on top of the scene.
    if (click.y >= INVENTORY_BAR.y && click.y < INVENTORY_BAR.y + INVENTORY_BAR.h) {
      for (let i = 0; i < inventory.items.length; i += 1) {
        const r = slotRect(i);
        if (click.x >= r.x && click.x < r.x + r.w && click.y >= r.y && click.y < r.y + r.h) {
          clickInventoryItem(inventory.items[i]);
          return;
        }
      }
      return;
    }
    const id = hotspotAt(click.x, click.y);
    if (id) clickHotspot(id);
  }

  function updateHover() {
    const h = input.hover;
    hoverId = null;
    if (h.inside && screen === SCREEN_PLAY) {
      if (h.y >= INVENTORY_BAR.y) {
        for (let i = 0; i < inventory.items.length; i += 1) {
          const r = slotRect(i);
          if (h.x >= r.x && h.x < r.x + r.w && h.y >= r.y && h.y < r.y + r.h) hoverId = `slot-${i}`;
        }
      } else {
        hoverId = hotspotAt(h.x, h.y);
      }
    }
    canvas.style.cursor = hoverId ? 'pointer' : 'default';
  }

  function frame(now) {
    requestAnimationFrame(frame);
    time += STEP;
    if (flightT !== null) flightT += STEP;
    handleActions();
    handleClick();
    updateHover();
    renderer.draw(viewState(), screen, time);
  }

  status.textContent = 'Letters to the Moon. Press Space or click to begin.';
  // Read-only handle for automated playtests (screen + puzzle state, no cheats).
  window.__postoffice = {
    game,
    puzzle,
    inventory,
    dialogue,
    hotspots: HOTSPOTS,
    slotRect,
    get screen() {
      return screen;
    },
    get clicks() {
      return clicks;
    },
    get muted() {
      return muted;
    },
    get best() {
      return best;
    },
    get time() {
      return time;
    },
  };
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
