// A fighter: position, physics, state machine, health and meter.
// Pure logic — no DOM, no canvas — so it can be unit-tested in Node.
import { VIEW, ATTACKS, SPECIAL_COST, GRAVITY, DASH, attackTotal } from './config.js';

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.name = def.name;
    this.x = x;
    this.y = VIEW.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.w = def.w;
    this.h = def.h;
    this.facing = facing;
    this.state = 'idle';
    this.stateT = 0;
    this.attackKind = null;
    this.attackT = 0;
    this.attackUid = 0;
    this.health = 100;
    this.meter = 0;
    this.roundsWon = 0;
    this.onGround = true;
    this.walkPhase = 0;
    this.lastHitBy = -1;
    this.combo = 0;
    this.comboT = 0;
    this.flash = 0;
    this.dashT = 0;
    this.dashDir = 0;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' ||
      this.state === 'blockstun' || this.state === 'ko' || this.state === 'win';
  }

  // Front edge in the direction the fighter faces.
  get front() { return this.x + this.facing * (this.w / 2); }
  top() { return this.y - this.h; }

  reset(x, facing) {
    this.x = x;
    this.y = VIEW.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.state = 'idle';
    this.stateT = 0;
    this.attackKind = null;
    this.attackT = 0;
    this.health = 100;
    this.meter = 0;
    this.onGround = true;
    this.lastHitBy = -1;
    this.combo = 0;
    this.comboT = 0;
    this.flash = 0;
    this.dashT = 0;
    this.dashDir = 0;
  }

  faceFoe(foe) {
    if (this.onGround && (this.state === 'idle' || this.state === 'walk' || this.state === 'block')) {
      this.facing = foe.x >= this.x ? 1 : -1;
    }
  }

  startAttack(kind) {
    if (this.state !== 'idle' && this.state !== 'walk' && this.state !== 'jump') return false;
    // A special needs both feet on the ground and a full half-bar.
    if (kind === 'special' && !this.onGround) return false;
    if (kind === 'special' && this.meter < SPECIAL_COST) return false;
    if (kind === 'special') this.meter -= SPECIAL_COST;
    // Light or heavy pressed mid-air becomes a downward air chop instead.
    if (!this.onGround && (kind === 'light' || kind === 'heavy')) kind = 'air';
    this.state = 'attack';
    this.stateT = 0;
    this.attackKind = kind;
    this.attackT = 0;
    this.attackUid++;
    this.vx = 0;
    this.dashT = 0;
    return true;
  }

  // A clean hit: damage, stun, knockback away from the attacker.
  applyHit(dmg, stun, push, dir) {
    this.health = Math.max(0, this.health - dmg);
    this.meter = Math.min(100, this.meter + 4);
    this.state = 'hit';
    this.stateT = stun;
    this.attackKind = null;
    this.vx = push * dir;
    this.flash = 4;
    this.comboT = 0;
  }

  // A blocked hit: chip damage only, shorter stun, smaller push.
  applyBlock(chip, stun, push, dir) {
    this.health = Math.max(0, this.health - chip);
    this.meter = Math.min(100, this.meter + 3);
    this.state = 'blockstun';
    this.stateT = stun;
    this.attackKind = null;
    this.vx = push * 0.5 * dir;
  }

  knockOut() {
    this.state = 'ko';
    this.stateT = 0;
    this.attackKind = null;
    this.vy = -6;
    this.onGround = false;
  }

  celebrate() {
    this.state = 'win';
    this.stateT = 0;
    this.attackKind = null;
    this.vx = 0;
  }

  update(controls, foe) {
    this.stateT++;
    if (this.flash > 0) this.flash--;
    if (this.comboT > 0) {
      this.comboT--;
      if (this.comboT === 0) this.combo = 0;
    }

    switch (this.state) {
      case 'ko':
      case 'win':
        break;
      case 'hit':
      case 'blockstun':
        if (this.stateT <= 0) {
          this.state = 'idle';
          this.stateT = 0;
        }
        break;
      case 'attack': {
        this.attackT++;
        const a = ATTACKS[this.attackKind];
        // A short forward lunge while the attack is coming out.
        if (this.attackT <= a.startup + a.active) {
          this.vx = this.facing * a.lunge;
        } else {
          this.vx = 0;
        }
        if (this.attackT >= attackTotal(this.attackKind)) {
          this.state = this.onGround ? 'idle' : 'jump';
          this.attackKind = null;
          this.stateT = 0;
        }
        break;
      }
      case 'block': {
        const away = (foe.x < this.x && controls.right) || (foe.x > this.x && controls.left);
        if (!controls.blockHeld && !away) {
          this.state = 'idle';
          this.stateT = 0;
        }
        this.vx = 0;
        break;
      }
      case 'jump':
      case 'idle':
      case 'walk': {
        // Dash: a double-tap starts a short burst, only from the ground.
        // (dash is 0 when idle, so a missing field is treated as no dash.)
        if (controls.dash) {
          if (this.onGround && (this.state === 'idle' || this.state === 'walk') && this.dashT <= 0) {
            this.dashDir = controls.dash;
            this.dashT = DASH.frames;
          }
          controls.dash = 0;
        }
        // Walk.
        const axis = controls.axis();
        if (this.state !== 'jump') {
          if (axis !== 0) {
            this.state = 'walk';
            this.walkPhase += 0.25;
            this.vx = axis * this.def.walk;
          } else {
            this.state = 'idle';
            this.vx = 0;
          }
        } else {
          this.vx = axis * this.def.walk * 0.85;
        }
        // A dash overrides normal horizontal speed while it lasts.
        if (this.dashT > 0) {
          this.dashT--;
          this.vx = this.dashDir * this.def.walk * DASH.speedMul;
        }
        // Block: hold the block key, or hold away from the opponent.
        const away = (foe.x < this.x && controls.right) || (foe.x > this.x && controls.left);
        if (this.onGround && (controls.blockHeld || away) && this.state !== 'jump') {
          this.state = 'block';
          this.stateT = 0;
          this.vx = 0;
        }
        // Jump.
        if (this.onGround && controls.consume('jump')) {
          this.vy = this.def.jumpV;
          this.onGround = false;
          this.state = 'jump';
          this.stateT = 0;
        }
        // Attacks, in priority order: special, heavy, light.
        if (controls.consume('special')) this.startAttack('special');
        else if (controls.consume('heavy')) this.startAttack('heavy');
        else if (controls.consume('light')) this.startAttack('light');
        break;
      }
      default:
        this.state = 'idle';
        break;
    }

    // Gravity and ground.
    if (!this.onGround) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= VIEW.GROUND_Y) {
        this.y = VIEW.GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') {
          this.state = 'idle';
          this.stateT = 0;
        }
      }
    }

    // Horizontal motion and arena bounds.
    this.x += this.vx;
    if (this.state === 'hit' || this.state === 'blockstun') {
      this.vx *= 0.86;
    }
    if (this.x < VIEW.LEFT + this.w / 2) this.x = VIEW.LEFT + this.w / 2;
    if (this.x > VIEW.RIGHT - this.w / 2) this.x = VIEW.RIGHT - this.w / 2;
  }
}
