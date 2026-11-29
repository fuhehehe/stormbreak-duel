// Hit resolution: attack phases, range checks, blocking, counters,
// combos, meter gain, hitstop and sparks. Pure logic, no canvas.
import { ATTACKS, attackTotal } from './config.js';

// Which part of the swing the attacker is in.
export function attackPhase(f) {
  if (f.state !== 'attack' || !f.attackKind) return 'none';
  const a = ATTACKS[f.attackKind];
  const t = f.attackT;
  if (t < a.startup) return 'startup';
  if (t < a.startup + a.active) return 'active';
  if (t < attackTotal(f.attackKind)) return 'recovery';
  return 'done';
}

// Keep two fighters from walking through each other.
export function separate(a, b) {
  const minGap = (a.w + b.w) / 2 * 0.85;
  const dx = b.x - a.x;
  const overlap = minGap - Math.abs(dx);
  if (overlap <= 0) return;
  if (a.top() > b.y || b.top() > a.y) return; // different heights: no push
  const push = overlap / 2;
  const dir = dx >= 0 ? 1 : -1;
  a.x -= push * dir;
  b.x += push * dir;
}

// Resolve one attacker's active frames against one defender.
// fx carries the frame effects: sparks, shake, hitstop, sound, popups.
export function resolveHits(att, def, fx) {
  if (att.state !== 'attack' || attackPhase(att) !== 'active') return;
  if (def.state === 'ko') return;
  if (def.lastHitBy === att.attackUid) return;

  // The defender must be on the side the attacker faces.
  if ((def.x - att.x) * att.facing <= -def.w / 2) return;
  // Edge-to-edge gap must be inside the attack's reach.
  const gap = Math.abs(att.x - def.x) - (att.w + def.w) / 2;
  if (gap > att.def.reach[att.attackKind]) return;
  // Vertical overlap, so a high jump can whiff a grounded foe.
  if (att.top() > def.y || def.top() > att.y) return;

  const a = ATTACKS[att.attackKind];
  const dir = att.facing;
  const contactX = att.x + dir * (att.w / 2 + Math.max(0, gap) + 6);
  const contactY = def.y - def.h * 0.62;
  def.lastHitBy = att.attackUid;

  const blocking = def.state === 'block' || def.state === 'blockstun';
  if (blocking) {
    def.applyBlock(a.chip, a.blockstun, a.push, dir);
    fx.hitstop = Math.max(fx.hitstop, 2);
    fx.sparks.push({ x: contactX, y: contactY, kind: 'block', n: 12 });
    fx.sound.block();
    att.meter = Math.min(100, att.meter + 3);
    return;
  }

  // A counter hit: catching the defender in their own startup pays extra.
  const counter = def.state === 'attack' && attackPhase(def) === 'startup';
  let dmg = att.def.power[att.attackKind];
  if (counter) dmg = Math.round(dmg * 1.5);
  def.applyHit(dmg, a.hitstun, a.push, dir);
  att.combo += 1;
  att.comboT = 60;
  att.meter = Math.min(100, att.meter + a.meterGain);
  fx.hitstop = Math.max(fx.hitstop, a.hitstop);
  fx.shake = Math.max(fx.shake, att.attackKind === 'light' ? 2 : att.attackKind === 'heavy' ? 4 : 7);
  fx.sparks.push({ x: contactX, y: contactY, kind: att.attackKind === 'special' ? 'special' : 'hit', n: counter ? 24 : 18 });
  fx.sound.hit(att.attackKind === 'light' ? 0.8 : att.attackKind === 'heavy' ? 1.1 : 1.4);
  // Floating damage number, so every hit reads at a glance. Counters pay
  // 1.5x, so their number shows in gold.
  fx.popups.push({ x: contactX, y: contactY - 70, text: `-${dmg}`, color: counter ? '#ffd23f' : '#ffffff', life: 40 });
  if (counter) fx.popups.push({ x: contactX, y: contactY - 46, text: 'COUNTER!', color: '#ffd23f', life: 50 });
  // The very first clean hit of the round gets a callout.
  if (!fx.firstHitDone) {
    fx.popups.push({ x: 640, y: 220, text: 'FIRST HIT!', color: '#ffffff', life: 55 });
    fx.firstHitDone = true;
  }
  if (att.attackKind === 'special') {
    fx.rings.push({ x: att.x + dir * 60, y: att.y, r: 12, max: 190 });
    fx.sound.special();
    fx.flash = 6;
  }
  // A heavy hit lands with its own smaller shockwave ring.
  if (att.attackKind === 'heavy') {
    fx.rings.push({ x: contactX, y: contactY, r: 8, max: 120 });
  }
  if (def.health <= 0) {
    def.knockOut();
    fx.ko = true;
  }
}
