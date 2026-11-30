// Stormbreak Arena — game loop, match flow and frame effects.
// Entry point: game/index.html loads this module.
import { ROUND_SECONDS, ROUNDS_TO_WIN, FIGHTER_DEFS, KEYS } from './config.js';
import { bindKeyboard, endFrame, Controls } from './input.js';
import { SoundBank } from './audio.js';
import { Fighter } from './fighter.js';
import { resolveHits, separate } from './combat.js';
import { AiControls, AI_LEVEL_NAMES } from './ai.js';
import { drawGame } from './render.js';
import { applyShot } from './shots.js';

const STEP = 1000 / 60;

function rand(a, b) {
  return a + Math.random() * (b - a);
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = new SoundBank();
    this.controls = [new Controls(KEYS.P1), new Controls(KEYS.P2)];
    this.fighters = [
      new Fighter(FIGHTER_DEFS.vera, 420, 1),
      new Fighter(FIGHTER_DEFS.grom, 860, -1),
    ];
    this.state = 'title';
    // Mode: 'cpu' (one player against the machine) or 'versus' (two
    // players sharing the keyboard). CPU is the default, so the game is
    // playable the moment it opens, alone or with a friend.
    this.mode = 'cpu';
    this.difficulty = 'normal';
    // Pause: P or Escape freezes a fight; the same key resumes it.
    this.paused = false;
    this.time = 0;
    this.round = 1;
    this.timerFrames = ROUND_SECONDS * 60;
    this.introT = 0;
    this.roundEndT = 0;
    this.lastWinner = -1;
    this.winnerIndex = -1;
    this.drawnRound = false;
    this.hitstop = 0;
    this.slowmo = 0;
    this.shakeT = 0;
    this.shakeMag = 0;
    this.particles = [];
    this.popups = [];
    this.ghost = [100, 100];
    this.banner = null;
    this.frozen = false;
    this.flashT = 0;
    this.firstHitDone = false;
    this.acc = 0;
    this.lastTs = 0;
    bindKeyboard();
    canvas.addEventListener('click', () => this.pressStart());
    const shot = new URLSearchParams(window.location.search).get('shot');
    if (shot) {
      const n = parseInt(shot, 10);
      if (n >= 1 && n <= 4) applyShot(this, n);
    }
    window.__stormbreak = this;
    requestAnimationFrame((ts) => this.loop(ts));
  }

  pressStart() {
    if (this.state !== 'title') return;
    this.sound.ensure();
    this.sound.click();
    this.sound.startMusic();
    this.startMatch();
  }

  startMatch() {
    this.fighters[0].roundsWon = 0;
    this.fighters[1].roundsWon = 0;
    this.round = 1;
    // Player 2 is the machine in CPU mode, a second keyboard in versus.
    this.controls = this.mode === 'cpu'
      ? [new Controls(KEYS.P1), new AiControls(this.difficulty, this.fighters[1], this.fighters[0])]
      : [new Controls(KEYS.P1), new Controls(KEYS.P2)];
    this.startRound();
  }

  // Cycle the CPU difficulty: easy -> normal -> hard -> easy.
  cycleDifficulty() {
    const i = AI_LEVEL_NAMES.indexOf(this.difficulty);
    this.difficulty = AI_LEVEL_NAMES[(i + 1) % AI_LEVEL_NAMES.length];
    this.sound.click();
  }

  startRound() {
    const [a, b] = this.fighters;
    a.reset(420, 1);
    b.reset(860, -1);
    this.ghost = [100, 100];
    this.timerFrames = ROUND_SECONDS * 60;
    this.state = 'intro';
    this.introT = 70;
    this.firstHitDone = false;
    this.banner = {
      text: `ROUND ${this.round}`,
      sub: this.round === 1 ? 'First to 2 rounds takes the match' : null,
      color: '#ffffff', life: 70, max: 70,
    };
  }

  endRoundByKo() {
    const [a, b] = this.fighters;
    const winner = a.health > 0 ? 0 : 1;
    this.finishRound(winner, 'K.O.!');
  }

  endRoundByTime() {
    const [a, b] = this.fighters;
    if (a.health === b.health) {
      this.drawnRound = true;
      this.state = 'roundEnd';
      this.roundEndT = 110;
      this.banner = { text: 'DRAW', sub: 'The round is replayed', color: '#ffffff', life: 110, max: 110 };
      return;
    }
    const winner = a.health > b.health ? 0 : 1;
    this.finishRound(winner, 'TIME UP');
  }

  finishRound(winner, headline) {
    const w = this.fighters[winner];
    w.roundsWon += 1;
    w.celebrate();
    this.lastWinner = winner;
    this.drawnRound = false;
    this.state = 'roundEnd';
    this.roundEndT = 110;
    this.banner = {
      text: headline,
      sub: `${w.name} takes the round`,
      color: '#ffd23f', life: 110, max: 110,
    };
  }

  loop(ts) {
    requestAnimationFrame((t) => this.loop(t));
    if (!this.lastTs) this.lastTs = ts;
    let dt = ts - this.lastTs;
    this.lastTs = ts;
    if (dt > 250) dt = 250;
    this.acc += dt;
    let steps = 0;
    while (this.acc >= STEP && steps < 4) {
      this.update();
      this.acc -= STEP;
      steps++;
    }
    drawGame(this.ctx, this);
    endFrame();
  }

  updateFx() {
    // Particles.
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life--;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      if (p.kind === 'dust' || p.kind === 'spark') p.vy += 0.15;
      if (p.kind === 'ring') p.size += 7;
    }
    // Popups.
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life--;
      if (p.life <= 0) this.popups.splice(i, 1);
    }
    // Health-bar ghosts drain toward the real value.
    for (let i = 0; i < 2; i++) {
      const h = this.fighters[i].health;
      if (this.ghost[i] > h) this.ghost[i] = Math.max(h, this.ghost[i] - 0.5);
      else this.ghost[i] = h;
    }
    // Banner.
    if (this.banner) {
      this.banner.life--;
      if (this.banner.life <= 0) this.banner = null;
    }
    if (this.shakeT > 0) this.shakeT--;
    if (this.flashT > 0) this.flashT--;
  }

  playStateSounds(f, prev) {
    if (f.state === 'attack' && f.attackT === 1) {
      if (f.attackKind === 'special') this.sound.special();
      else this.sound.swing();
    }
    if (f.dashT > 0 && prev.dashT <= 0) this.sound.whoosh();
    if (f.state === 'jump' && prev.state !== 'jump') this.sound.jump();
    if (!prev.onGround && f.onGround) {
      this.sound.land();
      for (let i = 0; i < 5; i++) {
        this.particles.push({
          x: f.x + rand(-16, 16), y: f.y - 2, vx: rand(-1, 1), vy: rand(-1.4, -0.2),
          life: 16, maxLife: 16, kind: 'dust', color: '#8d8578', size: 4, seed: 0,
        });
      }
    }
  }

  applyFx(fx) {
    if (fx.hitstop > 0) this.hitstop = Math.max(this.hitstop, fx.hitstop);
    if (fx.shake > 0) {
      this.shakeT = 8;
      this.shakeMag = fx.shake;
    }
    for (const s of fx.sparks) {
      const colors = s.kind === 'block'
        ? ['#b9fff6', '#7fd8ff']
        : s.kind === 'special'
          ? ['#2fd8cf', '#ffd23f', '#ffffff']
          : ['#ffd23f', '#ff7a2f', '#ffffff'];
      for (let i = 0; i < s.n; i++) {
        const ang = rand(0, Math.PI * 2);
        const sp = rand(2, 6);
        this.particles.push({
          x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          life: Math.floor(rand(14, 24)), maxLife: 24, kind: 'spark',
          color: colors[i % colors.length], size: rand(14, 26), seed: rand(0, Math.PI),
        });
      }
    }
    for (const r of fx.rings) {
      this.particles.push({
        x: r.x, y: r.y, vx: 0, vy: 0, life: 22, maxLife: 22,
        kind: 'ring', color: '#ffd23f', size: 12, seed: 0,
      });
    }
    for (const p of fx.popups) {
      this.popups.push({ ...p, maxLife: p.life });
    }
    if (fx.flash > 0) this.flashT = Math.max(this.flashT, fx.flash);
    if (fx.ko) {
      this.sound.ko();
      this.slowmo = 45;
    }
  }

  update() {
    this.time++;
    // Pause: P or Escape freezes the fight; the same key resumes it.
    // The fighters hold still while paused, so a break never costs a round.
    if (this.paused) {
      if (Controls.pressed('KeyP') || Controls.pressed('Escape')) this.paused = false;
      return;
    }
    if ((this.state === 'fight' || this.state === 'intro') &&
      (Controls.pressed('KeyP') || Controls.pressed('Escape'))) {
      this.paused = true;
      return;
    }
    if (this.frozen) return;
    this.updateFx();

    switch (this.state) {
      case 'title': {
        if (Controls.pressed('Digit1') && this.mode !== 'cpu') {
          this.mode = 'cpu';
          this.sound.ensure();
          this.sound.click();
        }
        if (Controls.pressed('Digit2') && this.mode !== 'versus') {
          this.mode = 'versus';
          this.sound.ensure();
          this.sound.click();
        }
        if (this.mode === 'cpu' && Controls.pressed('KeyD')) this.cycleDifficulty();
        if (Controls.pressed('Enter')) this.pressStart();
        break;
      }
      case 'intro': {
        this.introT--;
        if (this.introT <= 0) {
          this.state = 'fight';
          this.banner = { text: 'FIGHT!', sub: null, color: '#ffd23f', life: 32, max: 32 };
          this.sound.bell();
        }
        break;
      }
      case 'fight': {
        if (this.hitstop > 0) {
          this.hitstop--;
          break;
        }
        if (this.slowmo > 0) {
          this.slowmo--;
          if (this.time % 2 === 0) break;
        }
        this.timerFrames--;
        if (this.timerFrames <= 0) {
          this.endRoundByTime();
          break;
        }
        for (const c of this.controls) c.update(this.time);
        const [a, b] = this.fighters;
        const prevA = { state: a.state, onGround: a.onGround, dashT: a.dashT };
        const prevB = { state: b.state, onGround: b.onGround, dashT: b.dashT };
        const metersBefore = [a.meter, b.meter];
        a.faceFoe(b);
        b.faceFoe(a);
        a.update(this.controls[0], b);
        b.update(this.controls[1], a);
        separate(a, b);
        this.playStateSounds(a, prevA);
        this.playStateSounds(b, prevB);
        // Dash afterimages: a fading puff where the fighter just was.
        for (const f of [a, b]) {
          if (f.dashT > 0 && this.time % 2 === 0) {
            this.particles.push({
              x: f.x, y: f.y - f.h / 2, vx: 0, vy: 0,
              life: 12, maxLife: 12, kind: 'dust', color: f.def.color, size: 12, seed: 0,
            });
          }
        }
        // Meter-ready chime: fires once, the frame a fighter crosses 50.
        for (let i = 0; i < 2; i++) {
          if (metersBefore[i] < 50 && this.fighters[i].meter >= 50) this.sound.ready();
        }
        const fx = { sparks: [], rings: [], popups: [], hitstop: 0, shake: 0, ko: false, flash: 0, firstHitDone: this.firstHitDone, sound: this.sound };
        resolveHits(a, b, fx);
        resolveHits(b, a, fx);
        this.firstHitDone = fx.firstHitDone;
        this.applyFx(fx);
        if (fx.ko) this.endRoundByKo();
        break;
      }
      case 'roundEnd': {
        this.roundEndT--;
        if (this.roundEndT <= 0) {
          if (!this.drawnRound && this.fighters[this.lastWinner].roundsWon >= ROUNDS_TO_WIN) {
            this.state = 'matchEnd';
            this.winnerIndex = this.lastWinner;
            this.banner = null;
          } else {
            if (!this.drawnRound) this.round += 1;
            this.startRound();
          }
        }
        break;
      }
      case 'matchEnd': {
        if (Controls.pressed('KeyR') || Controls.pressed('Enter')) this.startMatch();
        break;
      }
      default:
        break;
    }
  }
}

// Boot the game when this module loads.
const canvas = document.getElementById('game');
new Game(canvas);
