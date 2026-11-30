// Canvas rendering: dusk arena, vector-drawn fighters, particles, HUD
// and banners. Everything is drawn from the game state each frame.
import { VIEW } from './config.js';

function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

function rr(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function text(ctx, s, x, y, size, color, align = 'center', font = 'Arial Black') {
  ctx.fillStyle = color;
  ctx.font = `${size}px "${font}", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function outlinedText(ctx, s, x, y, size, color, align = 'center') {
  ctx.font = `${size}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(10,6,20,0.9)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// ---------------------------------------------------------------- stage

function drawStage(ctx, t) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.GROUND_Y);
  sky.addColorStop(0, '#1b1035');
  sky.addColorStop(0.55, '#7a2d4d');
  sky.addColorStop(1, '#e8734a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.W, VIEW.GROUND_Y + 2);
  // Low sun: a tight bright core inside a warm middle ring, so it reads
  // as a sunset instead of a flat pale disc.
  const glow = ctx.createRadialGradient(1050, 150, 10, 1050, 150, 190);
  glow.addColorStop(0, 'rgba(255,207,122,0.45)');
  glow.addColorStop(1, 'rgba(255,207,122,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(830, -70, 440, 440);
  circle(ctx, 1050, 150, 64, '#ffcf7a');
  circle(ctx, 1050, 150, 40, '#fff3d0');
  // Far mountains.
  poly(ctx, [[0, 520], [180, 380], [330, 500], [520, 360], [700, 510], [900, 400], [1080, 505], [1280, 420], [1280, 620], [0, 620]], '#3a1f4d');
  poly(ctx, [[0, 560], [240, 470], [470, 560], [760, 460], [1020, 560], [1280, 480], [1280, 620], [0, 620]], '#2a1638');
  // Stone pillars with torches.
  for (const px of [150, 1130]) {
    rr(ctx, px - 26, 300, 52, 318, 6, '#4a3f5e');
    rr(ctx, px - 34, 282, 68, 26, 4, '#5d5178');
    rr(ctx, px - 34, 596, 68, 22, 4, '#5d5178');
    // Torch flame, flickering.
    const fl = Math.sin(t * 0.35 + px) * 3;
    poly(ctx, [[px - 8, 282], [px + fl, 252], [px + 8, 282]], '#ffb347');
    poly(ctx, [[px - 4, 282], [px + fl * 0.5, 264], [px + 4, 282]], '#ffe08a');
    circle(ctx, px, 286, 6, '#7a5a34');
  }
  // Crowd along the back wall: seated figures at two heights, so the
  // row reads as people instead of a line of dark blobs.
  for (let i = 0; i < 26; i++) {
    const cx = 30 + i * 48 + Math.sin(t * 0.05 + i * 1.7) * 2;
    const bob = Math.sin(t * 0.12 + i * 2.3) * 2;
    const tall = i % 2 === 0;
    ctx.fillStyle = 'rgba(36,26,56,0.8)';
    ctx.beginPath();
    ctx.arc(cx, (tall ? 590 : 598) + bob, tall ? 12 : 10, 0, Math.PI * 2);
    ctx.fill();
    // Shoulders: a trapezoid wider than the head.
    ctx.beginPath();
    ctx.moveTo(cx - 17, 616 + bob);
    ctx.lineTo(cx - 11, (tall ? 600 : 606) + bob);
    ctx.lineTo(cx + 11, (tall ? 600 : 606) + bob);
    ctx.lineTo(cx + 17, 616 + bob);
    ctx.closePath();
    ctx.fill();
  }
  // Stone floor.
  ctx.fillStyle = '#3a3348';
  ctx.fillRect(0, VIEW.GROUND_Y, VIEW.W, VIEW.H - VIEW.GROUND_Y);
  ctx.fillStyle = '#453d58';
  ctx.fillRect(0, VIEW.GROUND_Y, VIEW.W, 4);
  ctx.strokeStyle = 'rgba(20,14,32,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = 80 + i * 140;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.GROUND_Y + 4);
    ctx.lineTo(x - 30, VIEW.H);
    ctx.stroke();
  }
  // Centre emblem.
  ctx.strokeStyle = 'rgba(255,210,63,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 672, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 672, 22, 0, Math.PI * 2);
  ctx.stroke();
}

// ---------------------------------------------------------------- fighters

function drawLance(ctx, f, pose) {
  // Vera's long lance, drawn from the hand forward.
  const hx = 10;
  const hy = -104;
  const ang = pose.weaponAngle;
  const len = 150;
  const tipX = hx + Math.cos(ang) * len;
  const tipY = hy + Math.sin(ang) * len;
  line(ctx, hx - Math.cos(ang) * 26, hy - Math.sin(ang) * 26, tipX, tipY, 5, '#c8ccd4');
  poly(ctx, [[tipX, tipY], [tipX - Math.cos(ang) * 22 - Math.sin(ang) * 7, tipY - Math.sin(ang) * 22 + Math.cos(ang) * 7], [tipX - Math.cos(ang) * 22 + Math.sin(ang) * 7, tipY - Math.sin(ang) * 22 - Math.cos(ang) * 7]], '#eef6ff');
  if (pose.glow) {
    ctx.strokeStyle = 'rgba(47,216,207,0.7)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    // Bright cyan point on the spear tip while the weapon is charged.
    circle(ctx, tipX, tipY, 6, '#b9fff6');
    circle(ctx, tipX, tipY, 3, '#ffffff');
  }
}

function drawMaul(ctx, f, pose) {
  // Grom's stone maul, drawn from the hand forward.
  const hx = 12;
  const hy = -108;
  const ang = pose.weaponAngle;
  const len = 92;
  const tipX = hx + Math.cos(ang) * len;
  const tipY = hy + Math.sin(ang) * len;
  line(ctx, hx - Math.cos(ang) * 20, hy - Math.sin(ang) * 20, tipX, tipY, 8, '#6b4a2f');
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(ang);
  rr(ctx, -8, -26, 34, 52, 8, '#8d8578');
  rr(ctx, -8, -26, 34, 12, 6, '#a89e8c');
  // Stone cracks across the maul head.
  line(ctx, -2, -20, 10, 2, 2, '#6b6257');
  line(ctx, 18, -24, 12, 20, 2, '#6b6257');
  ctx.restore();
}

// Pose numbers from the fighter's state. Angles are in the local space
// where +x is the direction the fighter faces.
function poseFor(f, t) {
  const p = { lean: 0, weaponAngle: -0.7, legSpread: 10, crouch: 0, armUp: false, glow: false };
  const bob = Math.sin(t * 0.08) * 2;
  p.bob = bob;
  switch (f.state) {
    case 'walk': {
      p.legSpread = 16 + Math.sin(f.walkPhase) * 10;
      p.weaponAngle = -0.5 + Math.sin(f.walkPhase * 0.5) * 0.08;
      break;
    }
    case 'jump':
      p.legSpread = 6;
      p.crouch = 10;
      p.weaponAngle = -0.9;
      break;
    case 'attack': {
      const kind = f.attackKind;
      const total = f.attackT;
      if (kind === 'light') {
        p.weaponAngle = total < 6 ? -0.4 : 0.05;
        p.lean = 0.22;
        p.legSpread = 22;
      } else if (kind === 'heavy') {
        p.weaponAngle = total < 12 ? -2.2 : 0.7;
        p.lean = 0.3;
        p.legSpread = 24;
      } else if (kind === 'air') {
        // Overhead chop: weapon points down-forward, body leans in.
        p.weaponAngle = 0.9;
        p.lean = 0.25;
        p.legSpread = 18;
        p.crouch = 4;
      } else {
        p.weaponAngle = 0.0;
        p.lean = 0.35;
        p.legSpread = 26;
        p.glow = true;
      }
      break;
    }
    case 'block':
      p.weaponAngle = -1.35;
      p.lean = -0.08;
      p.legSpread = 14;
      break;
    case 'blockstun':
      p.weaponAngle = -1.2;
      p.lean = -0.18;
      p.legSpread = 12;
      break;
    case 'hit':
      p.lean = -0.3;
      p.weaponAngle = -1.6;
      p.legSpread = 14;
      break;
    case 'ko':
      p.lean = 0;
      break;
    case 'win':
      p.weaponAngle = -2.6;
      p.armUp = true;
      p.lean = 0.08;
      break;
    default:
      p.weaponAngle = -0.7 + Math.sin(t * 0.08) * 0.05;
      break;
  }
  return p;
}

function drawFighter(ctx, f, t) {
  const d = f.def;
  const isVera = d.id === 'vera';
  // Ground shadow.
  ctx.fillStyle = 'rgba(10,6,20,0.4)';
  ctx.beginPath();
  ctx.ellipse(f.x, VIEW.GROUND_Y + 8, f.w * 0.75, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  // Scale the whole figure up from the v2 base height (152). The scale
  // centre is the feet, so they stay planted on the ground.
  const s = f.h / 152;
  ctx.scale(s, s);
  if (f.state === 'ko') {
    ctx.rotate(1.35);
    ctx.translate(0, -6);
  } else {
    ctx.rotate(0);
  }
  const p = poseFor(f, t);
  const lean = p.lean;
  const hipY = -78 + p.crouch;
  const shoulderY = -126 + p.crouch + p.bob * 0.4;

  // Legs.
  const spread = p.legSpread;
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 12 : 0;
  const legColor = isVera ? '#20303e' : '#4a3220';
  if (f.state === 'ko') {
    line(ctx, 0, hipY, -34, -6, 11, legColor);
    line(ctx, 0, hipY, 30, -2, 11, legColor);
  } else if (!f.onGround) {
    line(ctx, 0, hipY, -14, -34, 11, legColor);
    line(ctx, 0, hipY, 18, -40, 11, legColor);
  } else {
    line(ctx, 0, hipY, -spread + step, 0, 11, legColor);
    line(ctx, 0, hipY, spread - step, 0, 11, legColor);
  }
  // Boots: a small block at the end of each standing leg.
  if (f.state !== 'ko' && f.onGround) {
    rr(ctx, -spread + step - 7, -8, 16, 8, 2, isVera ? '#d8c8b0' : '#5d3a1c');
    rr(ctx, spread - step - 9, -8, 16, 8, 2, isVera ? '#d8c8b0' : '#5d3a1c');
  }

  // Torso, leaning with the pose.
  ctx.save();
  ctx.translate(0, shoulderY + 24);
  ctx.rotate(lean);
  ctx.translate(0, -(shoulderY + 24));
  if (isVera) {
    // Cape: flows back from the shoulders, rippling with the headband.
    const capeWave = Math.sin(t * 0.15) * 6;
    poly(ctx, [[-14, shoulderY + 2], [-20, shoulderY + 10], [-46, hipY - 8 + capeWave], [-40, hipY + 4], [-16, hipY - 2]], d.dark);
    poly(ctx, [[-16, hipY], [16, hipY], [20, shoulderY + 8], [-20, shoulderY + 8]], d.color);
    poly(ctx, [[-16, hipY], [16, hipY], [15, hipY - 12], [-15, hipY - 12]], d.light);
    // Sash.
    line(ctx, -17, hipY - 4, 17, hipY - 4, 5, '#ffd23f');
  } else {
    rr(ctx, -30, shoulderY - 2, 60, hipY - shoulderY + 4, 12, d.color);
    // Belt with a copper buckle.
    rr(ctx, -30, hipY - 14, 60, 12, 5, '#5d3a1c');
    rr(ctx, -6, hipY - 15, 12, 14, 2, '#c98a3d');
    // Shoulder pads, bigger than before.
    circle(ctx, -28, shoulderY + 4, 19, '#8d8578');
    circle(ctx, 28, shoulderY + 4, 19, '#8d8578');
    circle(ctx, -28, shoulderY + 4, 12, '#a89e8c');
    circle(ctx, 28, shoulderY + 4, 12, '#a89e8c');
    // Knee pads on the standing legs.
    circle(ctx, -spread * 0.5, hipY / 2, 7, '#8d8578');
    circle(ctx, spread * 0.5, hipY / 2, 7, '#8d8578');
  }
  ctx.restore();

  // Head.
  const headY = shoulderY - 14;
  circle(ctx, 2, headY, 13, d.skin);
  if (isVera) {
    // Swept-back white hair and a teal headband with ribbons.
    poly(ctx, [[-10, headY - 6], [4, headY - 18], [16, headY - 8], [12, headY - 2], [-8, headY - 2]], d.hair);
    line(ctx, -11, headY - 6, 13, headY - 6, 4, d.dark);
    const wave = Math.sin(t * 0.15) * 4;
    line(ctx, -10, headY - 4, -30, headY + 2 + wave, 3, d.color);
    line(ctx, -10, headY - 2, -26, headY + 10 + wave, 3, d.dark);
  } else {
    poly(ctx, [[-10, headY - 8], [2, headY - 16], [14, headY - 8], [12, headY - 14], [-10, headY - 12]], d.hair);
    // Beard.
    poly(ctx, [[-8, headY + 6], [10, headY + 6], [6, headY + 18], [-4, headY + 18]], '#6b4a2f');
    // Headband.
    line(ctx, -11, headY - 8, 13, headY - 8, 4, '#ffd23f');
  }

  // Weapon arm and weapon.
  if (f.state !== 'ko') {
    const armAng = p.weaponAngle;
    const handX = 10 + Math.cos(armAng) * 16;
    const handY = shoulderY + 6 + Math.sin(armAng) * 16;
    line(ctx, 4, shoulderY + 8, handX, handY, 9, d.skin);
    if (isVera) drawLance(ctx, f, p);
    else drawMaul(ctx, f, p);
    // Block shield arc.
    if (f.state === 'block' || f.state === 'blockstun') {
      ctx.strokeStyle = 'rgba(185,255,246,0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(34, -84, 44, -1.1, 1.1);
      ctx.stroke();
    }
  } else {
    // Dropped weapon beside the fallen fighter. It is drawn pointing up
    // in local space so that, after the body's 77-degree fall rotation,
    // it lies flat along the ground instead of poking through the floor.
    line(ctx, 10, 8, 28, -58, 6, '#c8ccd4');
  }
  ctx.restore();

  // Hit flash: a soft white veil over the torso, not the whole body box.
  if (f.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${0.3 * (f.flash / 4)})`;
    ctx.fillRect(f.x - f.w / 2 + 6, f.y - f.h + 24, f.w - 12, f.h - 30);
  }
}

// ---------------------------------------------------------------- particles

function drawParticles(ctx, g) {
  for (const pt of g.particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    if (pt.kind === 'spark') {
      ctx.strokeStyle = pt.color;
      ctx.globalAlpha = a;
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const ang = pt.seed + (i * Math.PI) / 3;
        const r = pt.size * (0.5 + a * 0.5);
        ctx.beginPath();
        ctx.moveTo(pt.x + Math.cos(ang) * r * 0.3, pt.y + Math.sin(ang) * r * 0.3);
        ctx.lineTo(pt.x + Math.cos(ang) * r, pt.y + Math.sin(ang) * r);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (pt.kind === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.globalAlpha = a;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1.6 - a * 0.6), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = a * 0.7;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * a + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

// ---------------------------------------------------------------- HUD

function healthBar(ctx, x, y, w, h, frac, ghostFrac, color, dark, flip) {
  ctx.save();
  ctx.beginPath();
  const slant = 10;
  if (!flip) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - slant, y + h);
    ctx.lineTo(x, y + h);
  } else {
    ctx.moveTo(x + slant, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
  }
  ctx.closePath();
  ctx.fillStyle = '#2a0e14';
  ctx.fill();
  ctx.clip();
  // Ghost of recent damage drains toward the real value.
  const gw = w * ghostFrac;
  const fw = w * frac;
  ctx.fillStyle = '#f5f0e6';
  if (!flip) ctx.fillRect(x, y, gw, h);
  else ctx.fillRect(x + w - gw, y, gw, h);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  if (!flip) ctx.fillRect(x, y, fw, h);
  else ctx.fillRect(x + w - fw, y, fw, h);
  ctx.restore();
  ctx.strokeStyle = '#0c0a14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (!flip) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - slant, y + h);
    ctx.lineTo(x, y + h);
  } else {
    ctx.moveTo(x + slant, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawPortrait(ctx, def, x, y, r) {
  const isVera = def.id === 'vera';
  // Round badge in the fighter's colour.
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0c0a14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  // Simple face: skin, hair, headband.
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(x, y + 2, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  if (isVera) {
    ctx.fillStyle = def.hair;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.28, r * 0.55, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = def.dark;
    ctx.fillRect(x - r * 0.55, y - r * 0.32, r * 1.1, r * 0.16);
  } else {
    ctx.fillStyle = def.hair;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.3, r * 0.55, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.4, y + r * 0.3);
    ctx.lineTo(x + r * 0.4, y + r * 0.3);
    ctx.lineTo(x + r * 0.15, y + r * 0.62);
    ctx.lineTo(x - r * 0.15, y + r * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(x - r * 0.55, y - r * 0.38, r * 1.1, r * 0.16);
  }
}

function drawHUD(ctx, g) {
  const [a, b] = g.fighters;
  // Health bars.
  healthBar(ctx, 40, 34, 520, 22, a.health / 100, g.ghost[0] / 100, a.def.color, a.def.dark, false);
  healthBar(ctx, 720, 34, 520, 22, b.health / 100, g.ghost[1] / 100, b.def.color, b.def.dark, true);
  // Portraits on top of the bars, at the inner ends.
  drawPortrait(ctx, a.def, 66, 45, 15);
  drawPortrait(ctx, b.def, 1214, 45, 15);
  text(ctx, `${a.name} — ${a.def.epithet}`, 40, 20, 15, '#ffffff', 'left');
  text(ctx, `${b.name} — ${b.def.epithet}${g.mode === 'cpu' ? ' · CPU' : ''}`, 1240, 20, 15, '#ffffff', 'right');
  // Round pips.
  for (let i = 0; i < 2; i++) {
    circle(ctx, 56 + i * 26, 70, 8, i < a.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)');
    circle(ctx, 1224 - i * 26, 70, 8, i < b.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)');
  }
  // Timer.
  circle(ctx, 640, 47, 30, '#171226');
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 47, 30, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, String(Math.max(0, Math.ceil(g.timerFrames / 60))), 640, 48, 26, '#ffffff');
  // Meters.
  for (const [f, x, flip] of [[a, 40, false], [b, 1240, true]]) {
    const w = 260;
    const frac = f.meter / 100;
    ctx.fillStyle = 'rgba(12,10,20,0.7)';
    ctx.fillRect(flip ? x - w : x, 682, w, 12);
    ctx.fillStyle = f.meter >= 50 ? '#ffd23f' : f.def.color;
    const fw = w * frac;
    if (!flip) ctx.fillRect(x, 682, fw, 12);
    else ctx.fillRect(x - fw, 682, fw, 12);
    ctx.strokeStyle = '#0c0a14';
    ctx.lineWidth = 2;
    ctx.strokeRect(flip ? x - w : x, 682, w, 12);
    text(ctx, f.meter >= 50 ? `${f.def.specialName} READY` : 'METER', flip ? x - w : x, 668, 12, f.meter >= 50 ? '#ffd23f' : 'rgba(255,255,255,0.75)', flip ? 'right' : 'left');
  }
  // Combo callouts.
  for (const f of [a, b]) {
    if (f.combo >= 2) {
      const cx = f === a ? 200 : 1080;
      const pulse = 1 + Math.sin(g.time * 0.3) * 0.08;
      ctx.save();
      ctx.translate(cx, 130);
      ctx.scale(pulse, pulse);
      outlinedText(ctx, `${f.combo} HITS!`, 0, 0, 30, '#ffd23f');
      ctx.restore();
    }
  }
  // Floating popups (COUNTER! and the like).
  for (const p of g.popups) {
    const a2 = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = a2;
    outlinedText(ctx, p.text, p.x, p.y - (p.maxLife - p.life) * 0.5, 26, p.color);
    ctx.globalAlpha = 1;
  }
  // Centre banner.
  if (g.banner) {
    const bn = g.banner;
    const inT = Math.min(1, (bn.max - bn.life) / 10);
    const scale = 0.7 + 0.3 * inT;
    ctx.save();
    ctx.translate(640, 300);
    ctx.scale(scale, scale);
    outlinedText(ctx, bn.text, 0, 0, 64, bn.color || '#ffffff');
    if (bn.sub) outlinedText(ctx, bn.sub, 0, 64, 26, '#ffe9b0');
    ctx.restore();
  }
}

// ---------------------------------------------------------------- screens

function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(12,8,24,0.45)';
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  outlinedText(ctx, 'STORMBREAK', 640, 112, 76, '#ffd23f');
  outlinedText(ctx, 'ARENA', 640, 186, 76, '#2fd8cf');
  text(ctx, '1P vs CPU or 2P duel — first to 2 rounds takes the match', 640, 238, 19, '#ffffff');
  // Mode select: two chips, the chosen one lit gold. Keys 1 and 2 pick.
  const modes = [
    { label: '1 · 1P VS CPU', mode: 'cpu', cx: 535 },
    { label: '2 · 2P DUEL', mode: 'versus', cx: 745 },
  ];
  for (const m of modes) {
    const selected = g.mode === m.mode;
    ctx.fillStyle = selected ? 'rgba(255,210,63,0.20)' : 'rgba(12,10,20,0.65)';
    ctx.fillRect(m.cx - 95, 268, 190, 44);
    ctx.strokeStyle = selected ? '#ffd23f' : 'rgba(255,255,255,0.30)';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(m.cx - 95, 268, 190, 44);
    text(ctx, m.label, m.cx, 291, 18, selected ? '#ffd23f' : 'rgba(255,255,255,0.75)');
  }
  // Difficulty row, only in CPU mode: EASY / NORMAL / HARD, D cycles.
  if (g.mode === 'cpu') {
    text(ctx, 'DIFFICULTY', 428, 336, 14, 'rgba(255,255,255,0.65)', 'right');
    const levels = [
      { label: 'EASY', cx: 520 },
      { label: 'NORMAL', cx: 640 },
      { label: 'HARD', cx: 760 },
    ];
    for (const lv of levels) {
      const selected = g.difficulty === lv.label.toLowerCase();
      ctx.fillStyle = selected ? 'rgba(255,210,63,0.20)' : 'rgba(12,10,20,0.65)';
      ctx.fillRect(lv.cx - 55, 322, 110, 28);
      ctx.strokeStyle = selected ? '#ffd23f' : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = selected ? 2 : 1;
      ctx.strokeRect(lv.cx - 55, 322, 110, 28);
      text(ctx, lv.label, lv.cx, 337, 14, selected ? '#ffd23f' : 'rgba(255,255,255,0.7)');
    }
    text(ctx, 'D to change', 830, 336, 13, 'rgba(255,255,255,0.55)', 'left');
  }
  // Control cards on the flanks, leaving the two fighters visible
  // facing off in the centre of the stage. Each card lists the moves
  // with their damage, so the match-up reads at a glance.
  const [fa, fb] = g.fighters;
  for (const [x, title, keys, def, color] of [
    [190, 'PLAYER 1 — VERA', ['A / D', 'W', 'S', 'F', 'G', 'H'], fa.def, '#2fd8cf'],
    [1090, 'PLAYER 2 — GROM', ['LEFT / RIGHT', 'UP', 'DOWN', ',', '.', '/'], fb.def, '#ff7a2f'],
  ]) {
    const lines = [
      `Move  ${keys[0]}`,
      `Jump  ${keys[1]}`,
      `Block  ${keys[2]}`,
      `Light  ${keys[3]} · ${def.power.light} dmg`,
      `Heavy  ${keys[4]} · ${def.power.heavy} dmg`,
      `Special  ${keys[5]} · ${def.power.special} dmg`,
      'Air: jump + attack',
    ];
    ctx.fillStyle = 'rgba(12,10,20,0.72)';
    ctx.fillRect(x - 150, 380, 300, 220);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 150, 380, 300, 220);
    text(ctx, title, x, 404, 18, color);
    lines.forEach((ln, i) => text(ctx, ln, x, 430 + i * 21, 15, '#ffffff'));
  }
  const blink = 0.6 + 0.4 * Math.sin(g.time * 0.1);
  ctx.globalAlpha = blink;
  outlinedText(ctx, 'PRESS ENTER OR CLICK TO FIGHT', 640, 668, 26, '#ffffff');
  ctx.globalAlpha = 1;
}

function drawMatchEnd(ctx, g) {
  ctx.fillStyle = 'rgba(12,8,24,0.5)';
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  const w = g.fighters[g.winnerIndex];
  outlinedText(ctx, `${w.name} WINS`, 640, 300, 72, w.def.color);
  outlinedText(ctx, 'THE MATCH', 640, 372, 40, '#ffffff');
  const blink = 0.6 + 0.4 * Math.sin(g.time * 0.1);
  ctx.globalAlpha = blink;
  text(ctx, 'Press R for a rematch', 640, 440, 22, '#ffe9b0');
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- entry

export function drawGame(ctx, g) {
  ctx.save();
  if (g.shakeT > 0) {
    const m = g.shakeMag;
    ctx.translate((Math.random() * 2 - 1) * m, (Math.random() * 2 - 1) * m);
  }
  drawStage(ctx, g.time);
  for (const f of g.fighters) drawFighter(ctx, f, g.time);
  drawParticles(ctx, g);
  ctx.restore();
  // Special-hit flash: a brief full-screen white wash.
  if (g.flashT > 0) {
    ctx.fillStyle = `rgba(255,255,255,${0.12 * (g.flashT / 6)})`;
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  }
  if (g.state !== 'title') drawHUD(ctx, g);
  if (g.state === 'title') {
    drawTitle(ctx, g);
  } else if (g.state === 'matchEnd') {
    drawMatchEnd(ctx, g);
  }
  // Pause overlay: dim the arena and say so, so a paused frame never
  // reads as a frozen game.
  if (g.paused) {
    ctx.fillStyle = 'rgba(12,8,24,0.55)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    outlinedText(ctx, 'PAUSED', 640, 330, 64, '#ffffff');
    text(ctx, 'Press P to resume', 640, 400, 22, '#ffe9b0');
  }
}
