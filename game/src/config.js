// The fixed stage: every hotspot, character and panel lives in these coordinates, and the
// renderer scales the 1280x800 canvas to the window. All colours are the post office's warm
// night palette: cream walls, honey wood, teal coats and a deep blue sky.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const STEP = 1 / 60;
export const BEST_KEY = 'letters-to-the-moon-best-clicks';

/** The floor line every standing character's feet rest on. */
export const FLOOR_Y = 560;
/** The dialogue parchment sits above the inventory strip. */
export const DIALOGUE = { x: 40, y: 592, w: 1200, h: 104 };
/** The inventory strip is always visible along the bottom. */
export const INVENTORY_BAR = { x: 0, y: 708, w: 1280, h: 92 };
export const SLOT_SIZE = 76;
export const SLOT_GAP = 12;

/** Hotspot rectangles in stage coordinates, in the order they are drawn (last is on top). */
export const HOTSPOTS = {
  drawer: { id: 'drawer', x: 96, y: 498, w: 216, h: 92, label: 'Old drawer' },
  cat: { id: 'cat', x: 316, y: 344, w: 132, h: 56, label: 'Miso the cat' },
  pip: { id: 'pip', x: 632, y: 268, w: 150, h: 292, label: 'Pip' },
  wren: { id: 'wren', x: 948, y: 296, w: 212, h: 184, label: 'Mrs. Wren' },
  mailbox: { id: 'mailbox', x: 1042, y: 128, w: 184, h: 176, label: 'Moon Mailbox' },
  crane: { id: 'crane', x: 1052, y: 96, w: 164, h: 128, label: 'Paper crane' },
};

/** The four puzzle stages, in order. */
export const STAGE = {
  START: 0,
  HAS_KEY: 1,
  MAILBOX_OPEN: 2,
  LETTER_STAMPED: 3,
  DELIVERED: 4,
};

export const PALETTE = {
  wall: '#f2dfc0',
  wallShade: '#e3c99e',
  wood: '#8a5a33',
  woodDark: '#6b4423',
  woodLight: '#a9743f',
  floor: '#7a4e2a',
  floorLine: '#5f3a1e',
  night: '#1c2b52',
  nightDeep: '#101a38',
  moon: '#ffe9a8',
  moonShade: '#f2cf7d',
  teal: '#2e7f7a',
  tealDark: '#1f5f5b',
  red: '#c0392b',
  brass: '#d9a441',
  brassDark: '#a87c2a',
  parchment: '#fdf3d8',
  parchmentEdge: '#c9a86a',
  ink: '#3a2a18',
  cream: '#fff8e7',
  star: '#ffe9a8',
};
