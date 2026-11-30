// Deterministic poses for screenshots: ?shot=1..4 renders one frozen,
// fully-posed frame of the game's own code. No gameplay is faked — the
// pose only sets the same fields a real fight would have set.
export function applyShot(g, n) {
  const [a, b] = g.fighters;
  g.frozen = true;
  g.time = 120;

  if (n === 1) {
    // Title screen: both fighters idle, facing off in the centre gap
    // between the two control cards, CPU mode selected at NORMAL.
    g.state = 'title';
    g.mode = 'cpu';
    g.difficulty = 'normal';
    a.reset(540, 1);
    b.reset(740, -1);
    return;
  }

  if (n === 2) {
    // Mid-fight against the CPU: Vera jumps in with an overhead air chop
    // and catches Grom clean. Her feet are off the ground, the lance
    // points down-forward onto Grom's chest.
    g.state = 'fight';
    g.mode = 'cpu';
    g.difficulty = 'normal';
    g.round = 1;
    g.timerFrames = 47 * 60;
    a.reset(640, 1);
    b.reset(720, -1);
    a.health = 82;
    b.health = 64;
    a.meter = 35;
    b.meter = 60;
    g.ghost = [82, 78];
    a.y = 500;
    a.onGround = false;
    a.state = 'attack';
    a.attackKind = 'air';
    a.attackT = 8;
    a.attackUid = 3;
    a.combo = 2;
    a.comboT = 50;
    b.state = 'hit';
    b.stateT = 8;
    b.flash = 3;
    b.lastHitBy = 3;
    g.particles = [];
    for (let i = 0; i < 18; i++) {
      const ang = (i * Math.PI) / 9;
      g.particles.push({
        x: 740, y: 500, vx: Math.cos(ang) * 4, vy: Math.sin(ang) * 4,
        life: 20, maxLife: 24, kind: 'spark',
        color: ['#ffd23f', '#ff7a2f', '#ffffff'][i % 3], size: 20, seed: ang,
      });
    }
    // Damage number floating above the impact, next to the 2 HITS! callout.
    g.popups = [{ x: 740, y: 430, text: '-7', color: '#ffffff', life: 40, maxLife: 40 }];
    return;
  }

  if (n === 3) {
    // Special: Grom's Quake Slam meets Vera's block.
    g.state = 'fight';
    g.round = 2;
    g.timerFrames = 23 * 60;
    a.reset(580, 1);
    b.reset(760, -1);
    a.health = 46;
    b.health = 38;
    a.meter = 12;
    b.meter = 55;
    a.roundsWon = 1;
    b.roundsWon = 0;
    g.ghost = [46, 52];
    b.state = 'attack';
    b.attackKind = 'special';
    b.attackT = 15;
    b.attackUid = 7;
    a.state = 'blockstun';
    a.stateT = 10;
    a.lastHitBy = 7;
    g.particles = [
      { x: 700, y: 618, vx: 0, vy: 0, life: 20, maxLife: 22, kind: 'ring', color: '#ffd23f', size: 90, seed: 0 },
    ];
    for (let i = 0; i < 14; i++) {
      const ang = (i * Math.PI) / 7;
      g.particles.push({
        x: 606, y: 500, vx: Math.cos(ang) * 3, vy: Math.sin(ang) * 3,
        life: 18, maxLife: 24, kind: 'spark',
        color: ['#b9fff6', '#7fd8ff'][i % 2], size: 14, seed: ang,
      });
    }
    for (let i = 0; i < 8; i++) {
      g.particles.push({
        x: 700 + (i - 4) * 26, y: 616, vx: (i - 4) * 0.4, vy: -1.5,
        life: 16, maxLife: 16, kind: 'dust', color: '#8d8578', size: 5, seed: 0,
      });
    }
    return;
  }

  // Shot 4: the match ends — Grom wins, Vera is down.
  g.state = 'matchEnd';
  g.round = 3;
  g.timerFrames = 12 * 60;
  a.reset(520, 1);
  b.reset(820, -1);
  a.health = 0;
  b.health = 41;
  a.meter = 20;
  b.meter = 65;
  a.roundsWon = 1;
  b.roundsWon = 2;
  g.ghost = [0, 41];
  a.state = 'ko';
  b.state = 'win';
  g.winnerIndex = 1;
  g.banner = null;
  // Dust kicked up where Vera fell.
  g.particles = [];
  for (let i = 0; i < 8; i++) {
    g.particles.push({
      x: 520 + (i - 4) * 24, y: 614, vx: (i - 4) * 0.5, vy: -1.6,
      life: 16, maxLife: 16, kind: 'dust', color: '#8d8578', size: 6, seed: 0,
    });
  }
}
