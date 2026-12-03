// Compound Quest — keyboard and mouse input.
// The renderer registers the clickable rectangles of the current frame
// (tiles, buttons) by name; this module turns raw events into named actions
// the world understands, and reports the mouse position for hover feedback.

export function createInput(canvas) {
  const state = {
    mouse: { x: -1, y: -1, down: false },
    pressed: [], // keys pressed since the last step, consumed by endStep
    clicked: [], // named hit-areas clicked since the last step
    areas: new Map(), // name -> {x, y, w, h} in logical 1280x720 space
  };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  function hitName(point) {
    for (const [name, area] of state.areas) {
      if (point.x >= area.x && point.x <= area.x + area.w && point.y >= area.y && point.y <= area.y + area.h) {
        return name;
      }
    }
    return null;
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toLogical(event);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
  });

  canvas.addEventListener('mousedown', (event) => {
    const point = toLogical(event);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
    state.mouse.down = true;
    const name = hitName(point);
    if (name !== null) state.clicked.push(name);
  });

  canvas.addEventListener('mouseup', () => {
    state.mouse.down = false;
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouse.x = -1;
    state.mouse.y = -1;
    state.mouse.down = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    state.pressed.push(key);
  });

  return {
    get mouse() {
      return state.mouse;
    },
    // Register this frame's clickable rectangles, replacing last frame's.
    setAreas(areas) {
      state.areas = new Map(Object.entries(areas));
    },
    hoverName() {
      if (state.mouse.x < 0) return null;
      return hitName(state.mouse);
    },
    // True once for a key pressed since the last step.
    consumeKey(key) {
      const index = state.pressed.indexOf(key);
      if (index === -1) return false;
      state.pressed.splice(index, 1);
      return true;
    },
    // True once for a click on a named area since the last step.
    consumeClick(name) {
      const index = state.clicked.indexOf(name);
      if (index === -1) return false;
      state.clicked.splice(index, 1);
      return true;
    },
    // Drop this step's unhandled presses and clicks.
    endStep() {
      state.pressed.length = 0;
      state.clicked.length = 0;
    },
  };
}
