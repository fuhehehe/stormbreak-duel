// Keyboard input: one global key set plus per-player control maps with
// edge detection and a short input buffer, so an attack pressed a few
// frames early still comes out when the fighter is free.
import { DASH } from './config.js';

const down = new Set();
const edge = new Set();
let bound = false;

export function bindKeyboard() {
  if (bound) return;
  bound = true;
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    down.add(e.code);
    edge.add(e.code);
    // Keep arrows and space from scrolling the page mid-fight.
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    down.delete(e.code);
  });
  window.addEventListener('blur', () => {
    down.clear();
    edge.clear();
  });
}

// Call once per rendered frame, after the game has read the edges.
export function endFrame() {
  edge.clear();
}

const BUFFER_FRAMES = 6;

export class Controls {
  constructor(map) {
    this.map = map;
    this.buf = { light: 0, heavy: 0, special: 0, jump: 0 };
    // Dash state: set to -1/1 when a double-tap is seen; the fighter
    // reads it and clears it.
    this.dash = 0;
    this.lastTapDir = 0;
    this.lastTapFrame = -1;
    this.prevLeft = false;
    this.prevRight = false;
  }

  get left() { return down.has(this.map.left); }
  get right() { return down.has(this.map.right); }
  get blockHeld() { return down.has(this.map.block); }

  // -1, 0 or 1 from the walk keys.
  axis() {
    return (this.right ? 1 : 0) - (this.left ? 1 : 0);
  }

  // Refresh the buffered presses. A press stays live for a few frames.
  // frame is the game's step counter; it also drives double-tap timing.
  update(frame) {
    for (const k of ['light', 'heavy', 'special', 'jump']) {
      if (edge.has(this.map[k])) this.buf[k] = BUFFER_FRAMES;
      else if (this.buf[k] > 0) this.buf[k]--;
    }
    // Double-tap detection, from raw key transitions (not the shared
    // edge set, which can be seen twice when a frame runs two steps).
    const l = down.has(this.map.left);
    const r = down.has(this.map.right);
    if (l && !this.prevLeft) this.tap(-1, frame);
    if (r && !this.prevRight) this.tap(1, frame);
    this.prevLeft = l;
    this.prevRight = r;
  }

  tap(dir, frame) {
    if (this.lastTapDir === dir && frame - this.lastTapFrame <= DASH.window) {
      this.dash = dir;
      this.lastTapDir = 0;
    } else {
      this.lastTapDir = dir;
      this.lastTapFrame = frame;
    }
  }

  // True once per buffered press; consumes it.
  consume(action) {
    if (this.buf[action] > 0) {
      this.buf[action] = 0;
      return true;
    }
    return false;
  }

  // Raw edge test for one-off keys such as Enter.
  static pressed(code) {
    return edge.has(code);
  }
}
