// The inventory strip: what Pip carries, in order, and which item is in hand. The player
// starts with a letter and a stamp; the brass key and the stamped letter join later. Clicking
// a slot picks the item up (click again to put it down); using an item means clicking a
// hotspot while it is in hand, or clicking another inventory slot to combine the two.
export const ITEM_LETTER = 'letter';
export const ITEM_STAMP = 'stamp';
export const ITEM_KEY = 'key';
export const ITEM_STAMPED = 'stamped';

export const ITEM_NAMES = {
  [ITEM_LETTER]: 'Letter to the Moon',
  [ITEM_STAMP]: 'Postage Stamp',
  [ITEM_KEY]: 'Brass Key',
  [ITEM_STAMPED]: 'Stamped Letter',
};

export const ITEM_BLURBS = {
  [ITEM_LETTER]: 'A letter addressed, in careful ink, "To the Moon".',
  [ITEM_STAMP]: 'A star stamp, still sticky on the back.',
  [ITEM_KEY]: 'A small brass key, warm from the drawer.',
  [ITEM_STAMPED]: 'Stamped and proper. The crane will fly for this one.',
};

export function createInventory() {
  const items = [ITEM_LETTER, ITEM_STAMP];
  let selected = null;

  return {
    get items() {
      return [...items];
    },
    get selected() {
      return selected;
    },
    has(id) {
      return items.includes(id);
    },
    add(id) {
      if (!items.includes(id)) items.push(id);
    },
    remove(id) {
      const at = items.indexOf(id);
      if (at >= 0) items.splice(at, 1);
      if (selected === id) selected = null;
    },
    /** Toggle the item in hand; returns the newly selected item or null. */
    select(id) {
      selected = selected === id ? null : id;
      return selected;
    },
    clearSelection() {
      selected = null;
    },
    reset() {
      items.length = 0;
      items.push(ITEM_LETTER, ITEM_STAMP);
      selected = null;
    },
  };
}
