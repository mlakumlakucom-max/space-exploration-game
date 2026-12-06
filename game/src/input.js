// Keyboard and mouse input. WASD / arrows fly the ship, E scans, M mutes,
// Space brakes, Enter starts. A mouse click sets an autopilot waypoint;
// clicking a planet targets it instead.
export function createInput() {
  return {
    up: false, down: false, left: false, right: false,
    scan: false,
    autopilot: false,
    waypoint: null,
    targetPlanet: null,
    click: null, // {x, y} in screen pixels, consumed by the game each frame
    pressedEnter: false,
    pressedMute: false,
    pressedRestart: false,
  };
}

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  KeyE: 'scan',
};

export function bindInput(input, canvas) {
  window.addEventListener('keydown', (event) => {
    const mapped = KEYMAP[event.code];
    if (mapped) {
      input[mapped] = true;
      event.preventDefault();
    }
    if (event.code === 'Space') { input.down = true; event.preventDefault(); }
    if (event.code === 'Enter') input.pressedEnter = true;
    if (event.code === 'KeyM') input.pressedMute = true;
    if (event.code === 'KeyR') input.pressedRestart = true;
  });
  window.addEventListener('keyup', (event) => {
    const mapped = KEYMAP[event.code];
    if (mapped) input[mapped] = false;
    if (event.code === 'Space') input.down = false;
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.click = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  });
  window.addEventListener('blur', () => {
    input.up = input.down = input.left = input.right = input.scan = false;
  });
}

export function consumePresses(input) {
  const pressed = {
    enter: input.pressedEnter,
    mute: input.pressedMute,
    restart: input.pressedRestart,
  };
  input.pressedEnter = false;
  input.pressedMute = false;
  input.pressedRestart = false;
  return pressed;
}
