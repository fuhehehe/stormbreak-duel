// Deterministic poses for screenshots: ?shot=1..4 renders one frozen,
// fully-posed frame of the game's own code. No gameplay is faked — the
// pose only sets the same fields a real fight would have set.
export function applyShot(g, n) {
  const [a, b] = g.fighters;
  g.frozen = true;
  g.time = 120;

  if (n === 1) {
    // Title screen: both fighters idle, facing off in the centre gap
    // between the two control cards.
    g.state = 'title';
    a.reset(560, 1);
    b.reset(720, -1);
    return;
  }

  if (n === 2) {
    // Mid-fight: Vera's light lance thrust lands on Grom.
    g.state = 'fight';
    g.round = 1;
    g.timerFrames = 47 * 60;
    a.reset(560, 1);
    b.reset(700, -1);
    a.health = 82;
    b.health = 64;
    a.meter = 35;
    b.meter = 60;
    g.ghost = [82, 78];
    a.state = 'attack';
    a.attackKind = 'light';
    a.attackT = 7;
    a.attackUid = 3;
    a.combo = 2;
    a.comboT = 50;
    b.state = 'hit';
    b.stateT = 8;
    b.flash = 3;
    b.lastHitBy = 3;
    g.particles = [];
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI) / 6;
      g.particles.push({
        x: 663, y: 514, vx: Math.cos(ang) * 4, vy: Math.sin(ang) * 4,
        life: 20, maxLife: 24, kind: 'spark',
        color: ['#ffd23f', '#ff7a2f', '#ffffff'][i % 3], size: 14, seed: ang,
      });
    }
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
      { x: 700, y: 618, vx: 0, vy: 0, life: 20, maxLife: 22, kind: 'ring', color: '#ffd23f', size: 60, seed: 0 },
    ];
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      g.particles.push({
        x: 610, y: 514, vx: Math.cos(ang) * 3, vy: Math.sin(ang) * 3,
        life: 18, maxLife: 24, kind: 'spark',
        color: ['#b9fff6', '#7fd8ff'][i % 2], size: 12, seed: ang,
      });
    }
    for (let i = 0; i < 6; i++) {
      g.particles.push({
        x: 700 + (i - 3) * 26, y: 616, vx: (i - 3) * 0.4, vy: -1.5,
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
  g.particles = [];
}
