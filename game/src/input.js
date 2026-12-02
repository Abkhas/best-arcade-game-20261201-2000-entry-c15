// VOID WINGMAN — input.js
// The keys, and nothing else. Arrows steer the comet; B, O, D and S are the
// four priced systems; R restarts instantly. Keys answer on the same frame
// they are pressed — the handler fires on keydown, never on a timer.

export const KEYS = Object.freeze({
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  burst: ['b', 'B'],
  orbitLock: ['o', 'O'],
  deploy: ['d', 'D'],
  recall: ['s', 'S'],
});

/** The live key state: held directions plus edge-triggered actions. */
export function freshInput() {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    burst: false,
    orbitLock: false,
    deploy: false,
    recall: false,
    restart: false,
  };
}

/** Wire the keyboard to a state object. Returns an unbind function. */
export function bindInput(input, onAction) {
  const down = (event) => {
    if (KEYS.left.includes(event.key)) input.left = true;
    if (KEYS.right.includes(event.key)) input.right = true;
    if (KEYS.up.includes(event.key)) input.up = true;
    if (KEYS.down.includes(event.key)) input.down = true;
    if (KEYS.burst.includes(event.key) && !event.repeat) onAction('burst');
    if (KEYS.orbitLock.includes(event.key) && !event.repeat) onAction('orbitLock');
    if (KEYS.deploy.includes(event.key) && !event.repeat) onAction('deploy');
    if (KEYS.recall.includes(event.key) && !event.repeat) onAction('recall');
    if (event.key === 'r' || event.key === 'R') onAction('restart');
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
      event.preventDefault();
    }
  };
  const up = (event) => {
    if (KEYS.left.includes(event.key)) input.left = false;
    if (KEYS.right.includes(event.key)) input.right = false;
    if (KEYS.up.includes(event.key)) input.up = false;
    if (KEYS.down.includes(event.key)) input.down = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

/** A scripted input for the headless sim: which keys are held this frame. */
export function scriptedInput(held) {
  return {
    left: held.includes('left'),
    right: held.includes('right'),
    up: held.includes('up'),
    down: held.includes('down'),
    burst: false,
    orbitLock: false,
    deploy: false,
    recall: false,
    restart: false,
  };
}
