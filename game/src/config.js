// Stormbreak Arena — shared constants: arena, fighters, keys, balance.
// All numbers are tuned for a 60 fps fixed-step loop.

export const VIEW = { W: 1280, H: 720, GROUND_Y: 618, LEFT: 64, RIGHT: 1216 };
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;
export const SPECIAL_COST = 50;
export const GRAVITY = 0.7;

// Dash: double-tap a direction within this many frames to burst forward.
export const DASH = { window: 12, frames: 10, speedMul: 3 };

export const KEYS = {
  P1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH', start: 'Enter',
  },
  P2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    light: 'Comma', heavy: 'Period', special: 'Slash',
  },
};

// Attack frame data shared by both fighters. Ranges and damage come from
// each fighter's own definition, so the two play differently.
export const ATTACKS = {
  light: { startup: 6, active: 3, recover: 9, hitstun: 13, blockstun: 7, push: 2.6, hitstop: 4, meterGain: 7, lunge: 2.2, chip: 1 },
  heavy: { startup: 12, active: 4, recover: 17, hitstun: 19, blockstun: 11, push: 5.0, hitstop: 6, meterGain: 10, lunge: 3.4, chip: 1 },
  special: { startup: 14, active: 6, recover: 24, hitstun: 27, blockstun: 15, push: 8.0, hitstop: 9, meterGain: 14, lunge: 7.0, chip: 3 },
  // Air attack: a downward chop, only available while airborne. Shorter
  // reach than a grounded heavy, but it lets a jump-in stay threatening.
  air: { startup: 7, active: 4, recover: 12, hitstun: 16, blockstun: 9, push: 4.0, hitstop: 5, meterGain: 8, lunge: 1.5, chip: 1 },
};

export function attackTotal(kind) {
  const a = ATTACKS[kind];
  return a.startup + a.active + a.recover;
}

export const FIGHTER_DEFS = {
  vera: {
    id: 'vera', name: 'VERA', epithet: 'Storm Lance',
    color: '#2fd8cf', dark: '#0d6f74', light: '#b9fff6',
    skin: '#f2c79b', hair: '#eef6ff',
    w: 64, h: 190, walk: 4.8, jumpV: -14.6,
    reach: { light: 125, heavy: 155, special: 290, air: 120 },
    power: { light: 5, heavy: 10, special: 16, air: 7 },
    specialName: 'GALE RUSH',
    blurb: 'A sky-priestess duellist. Fast feet, long lance, light hits.',
  },
  grom: {
    id: 'grom', name: 'GROM', epithet: 'Stone Maul',
    color: '#ff7a2f', dark: '#8a3c10', light: '#ffd2a8',
    skin: '#d8a06a', hair: '#3a2a1c',
    w: 96, h: 208, walk: 3.2, jumpV: -13.4,
    reach: { light: 92, heavy: 122, special: 185, air: 95 },
    power: { light: 7, heavy: 13, special: 20, air: 9 },
    specialName: 'QUAKE SLAM',
    blurb: 'A quarry-born brawler. Slow, heavy, and impossible to ignore.',
  },
};
