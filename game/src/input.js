// Mouse and keyboard input, translated into stage coordinates (the canvas is 1280x800 in
// game space, scaled to the window). Clicks queue up one per frame; the mouse position is
// always available for hotspot hover; Space/Enter confirms, M mutes, R restarts, and 1-4
// pick an inventory slot.
export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_RESTART = 4;

export function createInput(canvas) {
  let click = null;
  let hover = { x: -1, y: -1, inside: false };
  let actions = 0;
  let digit = 0;

  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 1280,
      y: ((clientY - rect.top) / rect.height) * 800,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toStage(event.clientX, event.clientY);
    hover = { x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('mouseleave', () => {
    hover = { x: -1, y: -1, inside: false };
  });
  canvas.addEventListener('click', (event) => {
    const p = toStage(event.clientX, event.clientY);
    click = p;
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyM') {
      actions |= ACTION_MUTE;
    } else if (event.code === 'KeyR') {
      actions |= ACTION_RESTART;
    } else if (event.code.startsWith('Digit')) {
      const n = Number(event.code.slice(5));
      if (n >= 1 && n <= 4) digit = n;
    }
  });

  return {
    takeClick() {
      const c = click;
      click = null;
      return c;
    },
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
    takeDigit() {
      const d = digit;
      digit = 0;
      return d;
    },
    get hover() {
      return hover;
    },
  };
}
