// Painting the night market: one canvas per panel, everything in code.
//
// Both panels are painted by the same function from their object lists, so
// the pictures differ only where the difference injector changed the list.
// Found differences get a golden ring on both panels; a hint paints a soft
// searchlight over the rough area of one unfound difference; a wrong click
// flashes a red cross where it landed.

import { SCENE_W, SCENE_H } from './scene.js';

function drawSky(ctx, setIndex) {
  const gradient = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  gradient.addColorStop(0, '#1b1040');
  gradient.addColorStop(0.45, '#3b1d5e');
  gradient.addColorStop(0.72, '#7c2d5e');
  gradient.addColorStop(1, '#b45309');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 137) % SCENE_W;
    const y = (i * 89) % 150;
    ctx.globalAlpha = 0.35 + ((i * 7) % 10) / 16;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Moon.
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(548, 52, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1650';
  ctx.beginPath();
  ctx.arc(557, 47, 14, 0, Math.PI * 2);
  ctx.fill();
  // Ground.
  const ground = ctx.createLinearGradient(0, 268, 0, SCENE_H);
  ground.addColorStop(0, '#4a2c3a');
  ground.addColorStop(1, '#2a1626');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 268, SCENE_W, SCENE_H - 268);
  ctx.fillStyle = 'rgba(255,190,90,0.12)';
  ctx.fillRect(0, 268, SCENE_W, 5);
  // Warm pools of stall light and scattered market litter on the ground:
  // fixed decoration, identical in both pictures.
  for (const x of [70, 210, 350, 490]) {
    const pool = ctx.createRadialGradient(x, 300, 6, x, 300, 95);
    pool.addColorStop(0, 'rgba(251,191,36,0.16)');
    pool.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = pool;
    ctx.fillRect(x - 95, 268, 190, 90);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 26; i += 1) {
    ctx.fillRect((i * 173) % SCENE_W, 286 + ((i * 61) % 140), 5, 2);
  }
  // Two lamp posts framing the lane.
  for (const x of [16, SCENE_W - 16]) {
    ctx.strokeStyle = '#241a33';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 330);
    ctx.lineTo(x, 210);
    ctx.stroke();
    const lampGlow = ctx.createRadialGradient(x, 202, 3, x, 202, 34);
    lampGlow.addColorStop(0, 'rgba(253,224,171,0.75)');
    lampGlow.addColorStop(1, 'rgba(253,224,171,0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(x - 34, 168, 68, 68);
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(x, 202, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (setIndex === 2) {
    ctx.fillStyle = 'rgba(251,191,36,0.08)';
    ctx.fillRect(0, 268, SCENE_W, SCENE_H - 268);
  }
}

function drawWheel(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.strokeStyle = 'rgba(253,224,171,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 78, Math.sin(a) * 78);
    ctx.stroke();
    ctx.fillStyle = ['#ef4444', '#facc15', '#38bdf8', '#4ade80'][i % 4];
    ctx.fillRect(Math.cos(a) * 78 - 6, Math.sin(a) * 78 - 2, 12, 10);
  }
  ctx.strokeStyle = 'rgba(253,224,171,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-30, 96);
  ctx.moveTo(0, 0);
  ctx.lineTo(30, 96);
  ctx.stroke();
  ctx.restore();
}

function drawStall(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.scale(item.scale, item.scale);
  // Counter and body.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-52, 6, 104, 52);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(-52, 6, 104, 10);
  // Food mounds on the counter.
  const foods = ['#f59e0b', '#ef4444', '#84cc16', '#fde68a'];
  foods.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(-36 + i * 24, 2, 10, 6, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  });
  // Poles.
  ctx.fillStyle = '#3f2a16';
  ctx.fillRect(-54, -52, 5, 62);
  ctx.fillRect(49, -52, 5, 62);
  // Striped awning.
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? item.color : '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(-60 + i * 20, -38);
    ctx.lineTo(-40 + i * 20, -38);
    ctx.lineTo(-44 + i * 20, -56);
    ctx.lineTo(-56 + i * 20, -56);
    ctx.closePath();
    ctx.fill();
  }
  // Sign board.
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(-42, -34, 84, 20);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-42, -34, 84, 20);
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(item.sign || '', 0, -20);
  ctx.restore();
}

function drawLantern(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.scale(item.scale, item.scale);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
  glow.addColorStop(0, 'rgba(255,200,90,0.55)');
  glow.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-26, -26, 52, 52);
  ctx.fillStyle = item.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,53,15,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-4, -15, 8, 3);
  ctx.fillRect(-4, 12, 8, 3);
  ctx.restore();
}

function drawFlag(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.fillStyle = item.color;
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(11, 0);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrate(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.scale(item.scale, item.scale);
  ctx.fillStyle = item.color;
  ctx.fillRect(-20, -14, 40, 28);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-20, -14, 40, 28);
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(20, 0);
  ctx.stroke();
  ctx.restore();
}

function drawStool(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.fillStyle = item.color;
  ctx.fillRect(-13, -10, 26, 7);
  ctx.fillRect(-11, -3, 4, 14);
  ctx.fillRect(7, -3, 4, 14);
  ctx.restore();
}

function drawBalloon(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.fillStyle = item.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-4, -5, 3, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(3, 26, 0, 38);
  ctx.stroke();
  ctx.restore();
}

function drawPerson(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.scale(item.scale * (item.flip ? -1 : 1), item.scale);
  // Legs.
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(-6, 26);
  ctx.moveTo(0, 6);
  ctx.lineTo(7, 26);
  ctx.stroke();
  // Torso.
  ctx.strokeStyle = item.color;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(1, -14);
  ctx.stroke();
  // Arm.
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1, -10);
  ctx.lineTo(11, 2);
  ctx.stroke();
  if (item.bag) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(8, 0, 10, 12);
  }
  // Head and hair or hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(2, -22, 8, 0, Math.PI * 2);
  ctx.fill();
  if (item.hat) {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-7, -29, 18, 4);
    ctx.fillRect(-3, -34, 11, 6);
  } else {
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(2, -24, 8, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCat(ctx, item) {
  // A sitting cat: haunches, chest, round head with ears, curled tail.
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.scale(item.flip ? -1 : 1, 1);
  ctx.fillStyle = item.color;
  ctx.strokeStyle = item.color;
  ctx.beginPath();
  ctx.ellipse(-3, 4, 12, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, -2, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(8, -14, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(3, -19);
  ctx.lineTo(4, -25);
  ctx.lineTo(8, -20);
  ctx.moveTo(10, -20);
  ctx.lineTo(14, -25);
  ctx.lineTo(15, -18);
  ctx.fill();
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, 8);
  ctx.quadraticCurveTo(-24, 8, -22, -4);
  ctx.stroke();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(11, -14, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBicycle(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.strokeStyle = item.color;
  ctx.lineWidth = 2.6;
  for (const dx of [-16, 16]) {
    ctx.beginPath();
    ctx.arc(dx, 8, 11, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.lineTo(-2, -8);
  ctx.lineTo(16, 8);
  ctx.lineTo(0, 8);
  ctx.lineTo(-2, -8);
  ctx.moveTo(16, 8);
  ctx.lineTo(13, -12);
  ctx.moveTo(9, -12);
  ctx.lineTo(17, -12);
  ctx.moveTo(-6, -12);
  ctx.lineTo(2, -12);
  ctx.stroke();
  ctx.restore();
}

function drawPlant(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.scale(item.scale * (item.flip ? -1 : 1), item.scale);
  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(11, 0);
  ctx.lineTo(8, 16);
  ctx.lineTo(-8, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (const bend of [-14, -6, 2, 10]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(bend, -14, bend * 1.5, -26);
    ctx.stroke();
  }
  ctx.restore();
}

const DRAWERS = {
  wheel: drawWheel,
  stall: drawStall,
  lantern: drawLantern,
  flag: drawFlag,
  crate: drawCrate,
  stool: drawStool,
  balloon: drawBalloon,
  person: drawPerson,
  cat: drawCat,
  bicycle: drawBicycle,
  plant: drawPlant,
};

/** Paint one panel: sky, string wires, objects back-to-front, then markers. */
export function drawPanel(ctx, objects, view) {
  drawSky(ctx, view.setIndex);
  // Lantern strings: a sagging wire per row.
  ctx.strokeStyle = 'rgba(20,10,30,0.7)';
  ctx.lineWidth = 1.6;
  const rows = new Map();
  for (const item of objects) {
    if (item.kind === 'lantern') {
      if (!rows.has(item.group)) rows.set(item.group, []);
      rows.get(item.group).push(item);
    }
  }
  for (const row of rows.values()) {
    const sorted = row.slice().sort((a, b) => a.x - b.x);
    ctx.beginPath();
    ctx.moveTo(0, sorted[0].y - 16);
    for (const item of sorted) ctx.lineTo(item.x, item.y - 14);
    ctx.lineTo(SCENE_W, sorted[sorted.length - 1].y - 16);
    ctx.stroke();
  }
  // Bunting wire.
  ctx.beginPath();
  ctx.moveTo(20, 124);
  ctx.quadraticCurveTo(SCENE_W / 2, 162, SCENE_W - 20, 124);
  ctx.stroke();

  const order = { wheel: 0, stall: 1, lantern: 2, flag: 3, crate: 4, plant: 5, balloon: 6, stool: 7, bicycle: 8, person: 9, cat: 10 };
  const sorted = objects.slice().sort((a, b) => (order[a.kind] - order[b.kind]) || (a.y - b.y));
  for (const item of sorted) {
    const drawer = DRAWERS[item.kind];
    if (drawer) drawer(ctx, item);
  }

  // Hint searchlight: a soft ring over the rough area of one difference.
  if (view.hint) {
    const pulse = 1 + Math.sin(view.animTime * 4) * 0.06;
    const radius = 62 * pulse;
    const glow = ctx.createRadialGradient(view.hint.x, view.hint.y, 6, view.hint.x, view.hint.y, radius);
    glow.addColorStop(0, 'rgba(253,224,71,0.34)');
    glow.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(view.hint.x, view.hint.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,224,71,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.arc(view.hint.x, view.hint.y, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Found markers: a golden ring and a tick, on both panels.
  for (const diff of view.found) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.radius + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(253,224,71,0.35)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.radius + 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Wrong-click crosses, fading.
  for (const mark of view.wrongMarks) {
    ctx.globalAlpha = Math.max(0, 1 - mark.age / 0.9);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mark.x - 11, mark.y - 11);
    ctx.lineTo(mark.x + 11, mark.y + 11);
    ctx.moveTo(mark.x + 11, mark.y - 11);
    ctx.lineTo(mark.x - 11, mark.y + 11);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
