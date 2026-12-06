// The puzzle chain, one state machine: find the brass key in the drawer, open the Moon
// Mailbox with it, stamp the letter, and give the stamped letter to the paper crane. Every
// action updates the dialogue and the inventory and names the sound it wants; main.js plays
// it. Wrong uses get a gentle refusal instead of a dead end, and Mrs. Wren's hint always
// names the next step.
import { STAGE } from './config.js';
import { ITEM_KEY, ITEM_LETTER, ITEM_STAMP, ITEM_STAMPED } from './inventory.js';

export function createPuzzle(inventory, dialogue) {
  let stage = STAGE.START;
  let drawerOpen = false;
  let mailboxOpen = false;
  let stampedEarly = false;

  function openDrawer() {
    if (stage === STAGE.START) {
      drawerOpen = true;
      inventory.add(ITEM_KEY);
      stage = STAGE.HAS_KEY;
      dialogue.narrator('Inside the drawer, under a pile of undelivered birthday cards — a small brass key!');
      return 'pickup';
    }
    dialogue.narrator('The drawer is empty now, apart from a pencil stub and three paperclips.');
    return 'click';
  }

  function useMailbox() {
    if (!mailboxOpen) {
      if (stage === STAGE.START) {
        dialogue.narrator('Locked tight. The key must be somewhere in this room.');
        return 'wrong';
      }
      mailboxOpen = true;
      stage = stampedEarly ? STAGE.LETTER_STAMPED : STAGE.MAILBOX_OPEN;
      dialogue.narrator(
        'The brass key turns — and the mailbox door swings open. Inside, folded small as a secret, sleeps a paper crane.',
      );
      return 'unlock';
    }
    dialogue.narrator('The mailbox stands open. The paper crane waits inside, patient as moonlight.');
    return 'click';
  }

  /** Combine two inventory items; only the stamp and the letter fit together. */
  function combineItems(first, second) {
    const pair = [first, second].sort().join('+');
    if (pair === [ITEM_LETTER, ITEM_STAMP].sort().join('+')) {
      inventory.remove(ITEM_LETTER);
      inventory.remove(ITEM_STAMP);
      inventory.add(ITEM_STAMPED);
      if (stage === STAGE.MAILBOX_OPEN) stage = STAGE.LETTER_STAMPED;
      else stampedEarly = true;
      dialogue.narrator('You lick the stamp — it tastes of stars — and press it onto the letter. Stamped and proper!');
      return 'stamp';
    }
    dialogue.narrator('Those two do not fit together. The post office frowns on improvisation.');
    return 'wrong';
  }

  function giveToCrane(selected) {
    if (!mailboxOpen) return 'click';
    if (selected === ITEM_STAMPED) {
      inventory.remove(ITEM_STAMPED);
      stage = STAGE.DELIVERED;
      dialogue.narrator('The crane takes the letter in her beak, unfolds her wings — and off she goes, up through the window, toward the Moon.');
      return 'flight';
    }
    if (selected === ITEM_LETTER) {
      dialogue.narrator('The crane blinks, sleepy. She only flies for a stamped letter.');
      return 'wrong';
    }
    if (selected === ITEM_STAMP) {
      dialogue.narrator('The crane has no use for a bare stamp. It belongs on a letter first.');
      return 'wrong';
    }
    if (selected === ITEM_KEY) {
      dialogue.narrator('The crane rattles the key with her beak, then loses interest. Not food, not mail.');
      return 'wrong';
    }
    dialogue.narrator('The crane watches you, waiting. She flies for a stamped letter — and nothing else.');
    return 'click';
  }

  function talkToWren() {
    dialogue.wren(stage);
    return 'click';
  }

  function talkToPip() {
    dialogue.pip(stage);
    return 'click';
  }

  function petCat() {
    dialogue.cat();
    return 'meow';
  }

  return {
    get stage() {
      return stage;
    },
    get drawerOpen() {
      return drawerOpen;
    },
    get mailboxOpen() {
      return mailboxOpen;
    },
    get delivered() {
      return stage === STAGE.DELIVERED;
    },
    openDrawer,
    useMailbox,
    combineItems,
    giveToCrane,
    talkToWren,
    talkToPip,
    petCat,
    reset() {
      stage = STAGE.START;
      drawerOpen = false;
      mailboxOpen = false;
      stampedEarly = false;
    },
  };
}
