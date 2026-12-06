// The screenshot scenes behind ?shot=cover|play|crane|end. Each one plays the real rules
// forward from a fresh game, using the same click actions a player would (open the drawer,
// unlock the mailbox, stamp the letter, hand it to the crane), so the frame is what a short
// game really looks like — and the same seed always gives the same frame, painted at a fixed
// animation time.
import { ITEM_LETTER, ITEM_STAMP, ITEM_STAMPED } from './inventory.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/** The fixed animation time every staged scene is painted at. */
export const SHOT_TIME = 2.5;

/**
 * Set `game` to the named scene (cover, play, crane or end; any other name is cover) and
 * return the screen to draw over it.
 */
export function stageShot(name, game) {
  game.reset();
  if (name === 'play') {
    game.clickHotspot('drawer');
    game.clickHotspot('wren');
    return { screen: SCREEN_PLAY, time: SHOT_TIME };
  }
  if (name === 'crane') {
    game.clickHotspot('drawer');
    game.clickHotspot('mailbox');
    game.selectItem(ITEM_STAMP);
    game.clickInventoryItem(ITEM_LETTER);
    return { screen: SCREEN_PLAY, time: SHOT_TIME };
  }
  if (name === 'end') {
    game.clickHotspot('drawer');
    game.clickHotspot('mailbox');
    game.selectItem(ITEM_STAMP);
    game.clickInventoryItem(ITEM_LETTER);
    game.selectItem(ITEM_STAMPED);
    game.clickHotspot('crane');
    return { screen: SCREEN_WIN, time: SHOT_TIME };
  }
  return { screen: SCREEN_TITLE, time: SHOT_TIME };
}
