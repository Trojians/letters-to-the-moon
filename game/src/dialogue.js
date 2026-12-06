// Every line anyone says in the post office, keyed by puzzle stage. Mrs. Wren remembers what
// you have done: her hint is always the next step, never a repeat of the last one. Pip and
// Miso get a line each, and the narrator covers the small discoveries in between.
import { STAGE } from './config.js';

export const WREN_LINES = {
  [STAGE.START]:
    '“Tonight is the Moon Post, dear — but the Moon Mailbox is locked, and the key has gone wandering. Poke about the old desk, would you?”',
  [STAGE.HAS_KEY]:
    '“A brass key! That will open the Moon Mailbox, up on the wall. Mind the crane inside — she only flies for a stamped letter.”',
  [STAGE.MAILBOX_OPEN]:
    '“There she is. A crane flies for a stamped letter and nothing else — stamp yours first, then give it to her.”',
  [STAGE.LETTER_STAMPED]:
    '“Stamped and proper! Now give the letter to the crane, and mind you wave her off nicely.”',
  [STAGE.DELIVERED]:
    '“Off she goes! The Moon will read your letter by morning. You did the post office proud, Pip.”',
};

export const PIP_LINES = {
  [STAGE.START]: 'That is you, Pip — night clerk of the Starlight Post Office, and the Moon Post will not wait.',
  [STAGE.HAS_KEY]: 'You jingle the brass key. Somewhere above, a small mailbox waits to be opened.',
  [STAGE.MAILBOX_OPEN]: 'The crane is awake and watching you. She has carried a thousand letters and never lost one.',
  [STAGE.LETTER_STAMPED]: 'The letter is stamped. All it needs now is a crane with somewhere to fly.',
  [STAGE.DELIVERED]: 'You did it. Somewhere above the hills, a paper crane is beating toward the Moon.',
};

export const CAT_LINES = [
  'Miso purrs. She has seen everything in this post office and tells nothing.',
  'Miso opens one eye, considers the Moon Post, and goes back to sleep.',
  'Miso kneads the windowsill. The mail can wait; the sunbeam cannot.',
];

export function createDialogue() {
  let speaker = 'Mrs. Wren';
  let text = WREN_LINES[STAGE.START];
  let catIndex = 0;

  return {
    get speaker() {
      return speaker;
    },
    get text() {
      return text;
    },
    say(nextSpeaker, nextText) {
      speaker = nextSpeaker;
      text = nextText;
    },
    wren(stage) {
      this.say('Mrs. Wren', WREN_LINES[stage]);
    },
    pip(stage) {
      this.say('Pip', PIP_LINES[stage]);
    },
    cat() {
      this.say('Miso', CAT_LINES[catIndex % CAT_LINES.length]);
      catIndex += 1;
    },
    narrator(nextText) {
      this.say('', nextText);
    },
    reset() {
      speaker = 'Mrs. Wren';
      text = WREN_LINES[STAGE.START];
      catIndex = 0;
    },
  };
}
