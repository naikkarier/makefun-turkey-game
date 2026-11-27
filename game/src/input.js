// Keyboard and pointer input for Gobble Dash. The game reads one intent per
// frame: jump, slide, start, restart, pause and mute. A held key never repeats
// an action; each press is consumed once.

export function makeInput(canvas) {
  const intent = {
    jump: false,
    slide: false,
    start: false,
    restart: false,
    pause: false,
    mute: false,
    pointerX: 0,
    pointerY: 0,
    pointerDown: false,
  };

  function pressJump() {
    intent.jump = true;
  }

  function pressStart() {
    intent.start = true;
  }

  function pressRestart() {
    intent.restart = true;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        event.preventDefault();
        pressJump();
        pressStart();
        break;
      case 'ArrowDown':
      case 'KeyS':
        event.preventDefault();
        intent.slide = true;
        break;
      case 'Enter':
        pressStart();
        pressRestart();
        break;
      case 'KeyR':
        pressRestart();
        break;
      case 'KeyP':
      case 'Escape':
        intent.pause = true;
        break;
      case 'KeyM':
        intent.mute = true;
        break;
      default:
        break;
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    intent.pointerX = (event.clientX - rect.left) * (canvas.width / rect.width);
    intent.pointerY = (event.clientY - rect.top) * (canvas.height / rect.height);
    intent.pointerDown = true;
    pressJump();
    pressStart();
  });

  return {
    intent,
    /** Read the intent once per frame and clear the one-shot flags. */
    take() {
      const snap = { ...intent };
      intent.jump = false;
      intent.slide = false;
      intent.start = false;
      intent.restart = false;
      intent.pause = false;
      intent.mute = false;
      intent.pointerDown = false;
      return snap;
    },
  };
}
