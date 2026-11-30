// CPU opponent: a brain that plays the second fighter through the same
// Controls interface the keyboard uses, so the game loop never knows
// whether player 2 is a person or the machine. Pure logic — no DOM, no
// canvas — so it can be unit-tested in Node.
//
// The brain re-decides on a schedule: the gap between decisions is its
// reaction time, and it is what the difficulty levels tune. Between
// decisions it holds its movement and its block, the way a player holds
// a button while they think.
import { attackPhase } from './combat.js';

// Reaction time, aggression and habits per difficulty. Easy thinks
// slowly and rarely blocks; hard reacts in a blink, blocks half the
// swings it sees coming and spends its meter.
export const AI_LEVELS = {
  easy:   { thinkEvery: 20, aggression: 0.35, blockChance: 0.15, specialUse: 0.10, jumpChance: 0.05, dashChance: 0.05, punish: 0.20 },
  normal: { thinkEvery: 13, aggression: 0.55, blockChance: 0.30, specialUse: 0.25, jumpChance: 0.10, dashChance: 0.12, punish: 0.50 },
  hard:   { thinkEvery: 8,  aggression: 0.75, blockChance: 0.50, specialUse: 0.45, jumpChance: 0.16, dashChance: 0.20, punish: 0.85 },
};
export const AI_LEVEL_NAMES = ['easy', 'normal', 'hard'];

export class CpuBrain {
  constructor(level = 'normal') {
    this.setLevel(level);
    // Held intents: movement and block persist until the next decision.
    this.dir = 0;
    this.blocking = false;
    this.blockT = 0;
    // One-shot intents: cleared the moment the controls read them.
    this.wantJump = false;
    this.wantLight = false;
    this.wantHeavy = false;
    this.wantSpecial = false;
    this.wantDash = 0;
    this.thinkT = 0;
    this.cooldown = 0;
    // Swing tracking: set when a swing ends, so the next decision can
    // step back and reset instead of mashing into a guard.
    this.wasAttacking = false;
    this.justFinishedAttack = false;
  }

  setLevel(level) {
    this.level = AI_LEVELS[level] ? level : 'normal';
    this.cfg = AI_LEVELS[this.level];
  }

  // One decision tick. Called every game step; only re-decides when the
  // reaction timer runs out, so the CPU has a human-shaped delay.
  think(self, foe) {
    // Track the end of a swing across steps, so the next decision can
    // react to it even when it lands between decision ticks.
    if (this.wasAttacking && self.state !== 'attack') this.justFinishedAttack = true;
    this.wasAttacking = self.state === 'attack';
    if (this.blockT > 0) this.blockT--;
    if (this.cooldown > 0) this.cooldown--;
    if (this.thinkT > 0) {
      this.thinkT--;
      return;
    }
    this.thinkT = this.cfg.thinkEvery;
    const justFinished = this.justFinishedAttack;
    this.justFinishedAttack = false;

    this.wantJump = false;
    this.wantLight = false;
    this.wantHeavy = false;
    this.wantSpecial = false;
    this.wantDash = 0;

    // Staggered, knocked out or celebrating: hold still, decide nothing.
    if (self.state === 'hit' || self.state === 'blockstun' || self.state === 'ko' || self.state === 'win') {
      this.dir = 0;
      this.blocking = false;
      return;
    }
    // Mid-swing: let the attack finish before thinking again.
    if (self.state === 'attack') return;

    const gap = Math.abs(self.x - foe.x) - (self.w + foe.w) / 2;
    const towards = foe.x > self.x ? 1 : -1;
    const foeAttacking = foe.state === 'attack';
    const foePhase = attackPhase(foe);
    const inLight = gap <= self.def.reach.light;
    const inHeavy = gap <= self.def.reach.heavy;

    // Block: the foe is winding up a swing within reach. Hold it briefly.
    if (foeAttacking && foePhase === 'startup' && gap <= self.def.reach.heavy + 40 && Math.random() < this.cfg.blockChance) {
      this.blocking = true;
      this.blockT = 14 + Math.floor(Math.random() * 10);
      this.dir = 0;
      return;
    }
    if (this.blockT > 0) {
      this.blocking = true;
      this.dir = 0;
      return;
    }
    this.blocking = false;

    // Punish: the foe whiffed and is recovering — step in and hit hard.
    if (foe.state === 'attack' && foePhase === 'recovery' && inHeavy && Math.random() < this.cfg.punish) {
      this.wantHeavy = true;
      this.cooldown = 20;
      return;
    }

    // Reset: the swing just ended and the foe is free — step back and
    // breathe instead of mashing into a guard that is ready to punish.
    if (justFinished && foe.state !== 'hit' && foe.state !== 'blockstun' && Math.random() < 0.4) {
      this.dir = -towards;
      return;
    }

    // Cornered against a wall with the foe pressing in: jump out over
    // them toward the centre instead of backing into the wall.
    const nearWall = (self.x < 220 && foe.x > self.x) || (self.x > 1060 && foe.x < self.x);
    if (nearWall && gap < 200 && self.onGround && Math.random() < 0.6) {
      this.wantJump = true;
      this.dir = towards;
      return;
    }

    // Out of range: close the distance, sometimes with a dash or a jump.
    if (!inLight) {
      this.dir = towards;
      if (Math.random() < this.cfg.dashChance) this.wantDash = towards;
      if (Math.random() < this.cfg.jumpChance) this.wantJump = true;
      return;
    }

    // In range: pick a strike. A full meter buys a special; otherwise a
    // light jab most of the time, a heavy swing when the foe is open.
    const roll = Math.random();
    if (self.meter >= 50 && roll < this.cfg.specialUse) {
      this.wantSpecial = true;
    } else if (roll < this.cfg.aggression) {
      const foeOpen = foe.state === 'hit' || foe.state === 'blockstun';
      if (foeOpen || Math.random() < 0.35) this.wantHeavy = true;
      else this.wantLight = true;
    } else {
      // Back off and reset instead of swinging into a guard.
      this.dir = -towards;
    }
    this.cooldown = 12;
  }
}

// The Controls-shaped wrapper the game loop talks to. It owns one brain
// and the two fighters it plays between, and turns the brain's intents
// into the same button presses a keyboard would produce.
export class AiControls {
  constructor(level, self, foe) {
    this.brain = new CpuBrain(level);
    this.self = self;
    this.foe = foe;
    this.dash = 0;
    this._jump = false;
    this._light = false;
    this._heavy = false;
    this._special = false;
  }

  get left() { return this.brain.dir < 0; }
  get right() { return this.brain.dir > 0; }
  get blockHeld() { return this.brain.blocking; }

  axis() {
    return this.brain.dir;
  }

  // Refresh the brain, then latch its one-shot intents for this step.
  update() {
    this.brain.think(this.self, this.foe);
    this._jump = this.brain.wantJump;
    this._light = this.brain.wantLight;
    this._heavy = this.brain.wantHeavy;
    this._special = this.brain.wantSpecial;
    this.brain.wantJump = false;
    this.brain.wantLight = false;
    this.brain.wantHeavy = false;
    this.brain.wantSpecial = false;
    this.dash = this.brain.wantDash;
    this.brain.wantDash = 0;
  }

  // True once per latched press; consumes it.
  consume(action) {
    if (action === 'jump' && this._jump) { this._jump = false; return true; }
    if (action === 'light' && this._light) { this._light = false; return true; }
    if (action === 'heavy' && this._heavy) { this._heavy = false; return true; }
    if (action === 'special' && this._special) { this._special = false; return true; }
    return false;
  }
}
