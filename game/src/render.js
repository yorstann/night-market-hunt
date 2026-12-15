// Canvas painting for Night Market Hunt: one panel at a time. The background
// (dusk sky, stars, moon, ferris wheel, lantern wires, bunting, ground and
// lamp posts) is identical for both panels; only the object list differs, so
// any visual difference a player sees comes from the seven injected changes.
// Found rings, the hint searchlight and wrong-click crosses are drawn last,
// on both panels alike.

import { createRandom } from './random.js';
import { BALLOON_OFFSETS, SETS, lanternRowY } from './scene.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function glow(ctx, x, y, radius, colour, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Each set gets its own dusk: Set 1 warm orange, Set 2 deep violet, Set 3 a
// magenta festival night — the difficulty climb is visible at a glance.
// Extreme contrast: near-black night skies so the saturated market objects
// blaze against them and the panels read at thumbnail size.
const SKY_PALETTES = [
  ['#050210', '#170a33', '#3b1145', '#5c2418'],
  ['#04020f', '#12082e', '#2e0f4a', '#571f10'],
  ['#070114', '#22063d', '#4a0a3d', '#571f10'],
];

function drawSky(ctx, setIndex, seed) {
  const palette = SKY_PALETTES[setIndex];
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, palette[0]);
  sky.addColorStop(0.55, palette[1]);
  sky.addColorStop(0.85, palette[2]);
  sky.addColorStop(1, palette[3]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 300);

  const stars = createRandom(4242 + setIndex * 131 + (seed % 97));
  ctx.fillStyle = '#fef9c3';
  const starCount = setIndex === 2 ? 115 : 70;
  for (let i = 0; i < starCount; i += 1) {
    ctx.globalAlpha = 0.25 + stars.next() * 0.6;
    ctx.beginPath();
    ctx.arc(stars.range(4, 596), stars.range(4, 190), stars.range(0.6, 1.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Crescent moon, top right.
  glow(ctx, 528, 56, 44, '#fde68a', 0.35);
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(528, 56, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241547';
  ctx.beginPath();
  ctx.arc(537, 50, 14, 0, Math.PI * 2);
  ctx.fill();
}

function drawFerrisWheel(ctx, wheel) {
  const cx = wheel.x;
  const cy = wheel.y;
  const radius = 128;
  const magenta = wheel.palette === 'magenta';
  ctx.save();
  glow(ctx, cx, cy, radius * 1.3, magenta ? '#ff2e93' : '#f59e0b', magenta ? 0.3 : 0.2);
  ctx.strokeStyle = magenta ? '#ff5fb0' : '#ffe9a8';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  const cabinColours = magenta
    ? ['#ff2e93', '#bf5af2', '#ff6bff', '#ff4d6d', '#a855f7', '#ec4899']
    : ['#ff4d6d', '#ffd60a', '#38bdf8', '#30d158', '#bf5af2', '#ff9500'];
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + 0.4;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    ctx.strokeStyle = magenta ? 'rgba(255,95,176,0.6)' : 'rgba(253,224,171,0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = cabinColours[i % cabinColours.length];
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = magenta ? '#ff5fb0' : '#fde68a';
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = magenta ? 'rgba(255,95,176,0.75)' : 'rgba(253,224,171,0.7)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 52, 300);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 52, 300);
  ctx.stroke();
  ctx.restore();
}

function drawGround(ctx, setIndex, seed) {
  const festival = setIndex === 2;
  const ground = ctx.createLinearGradient(0, 285, 0, 450);
  ground.addColorStop(0, festival ? '#33102a' : '#2a1626');
  ground.addColorStop(0.25, festival ? '#220a1e' : '#1d0f1e');
  ground.addColorStop(1, festival ? '#0d0410' : '#0d0610');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 285, 600, 165);
  ctx.fillStyle = 'rgba(253,224,171,0.16)';
  ctx.fillRect(0, 285, 600, 3);

  [80, 224, 368, 512].forEach((x) => glow(ctx, x, 345, 95, festival ? '#fb7185' : '#f59e0b', festival ? 0.2 : 0.17));
  glow(ctx, 18, 330, 70, '#fde68a', 0.16);
  glow(ctx, 582, 330, 70, '#fde68a', 0.16);

  const speckles = createRandom(777 + setIndex * 37 + (seed % 53));
  ctx.fillStyle = '#fde68a';
  for (let i = 0; i < 26; i += 1) {
    ctx.globalAlpha = 0.08 + speckles.next() * 0.12;
    ctx.beginPath();
    ctx.ellipse(speckles.range(8, 592), speckles.range(310, 444), speckles.range(2, 5), 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWiresAndBunting(ctx, setIndex) {
  const set = SETS[setIndex];
  ctx.save();
  ctx.strokeStyle = 'rgba(254,243,199,0.28)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < set.lanternRows; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= 600; x += 20) {
      const y = lanternRowY(row, x) - 14;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Bunting flags strung above the stalls; Set 3 hangs a second festival row.
  const flagColours = ['#ff4d6d', '#ffd60a', '#38bdf8', '#30d158', '#bf5af2', '#ff9500'];
  const buntingRows = setIndex === 2 ? [122, 156] : [156];
  for (const baseY of buntingRows) {
    ctx.beginPath();
    for (let x = 0; x <= 600; x += 20) {
      const y = baseY + Math.sin((x / 600) * Math.PI) * 10;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < 24; i += 1) {
      const x = 14 + i * 25;
      const y = baseY + Math.sin((x / 600) * Math.PI) * 10;
      ctx.fillStyle = flagColours[i % flagColours.length];
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.lineTo(x, y + 13);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawLampPost(ctx, x) {
  ctx.save();
  glow(ctx, x, 168, 46, '#fde68a', 0.5);
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, 168);
  ctx.lineTo(x, 342);
  ctx.stroke();
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(x, 164, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.moveTo(x - 9, 158);
  ctx.lineTo(x + 9, 158);
  ctx.lineTo(x, 148);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStall(ctx, stall) {
  const x = stall.x;
  const half = stall.w / 2;
  ctx.save();
  // Back wall and counter.
  ctx.fillStyle = '#4a2436';
  ctx.fillRect(x - half + 6, 202, stall.w - 12, 86);
  ctx.fillStyle = '#6b3a22';
  ctx.fillRect(x - half, 286, stall.w, 40);
  ctx.fillStyle = '#7c4a2d';
  ctx.fillRect(x - half, 286, stall.w, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - half, 286 + i * 10);
    ctx.lineTo(x + half, 286 + i * 10);
    ctx.stroke();
  }
  // Posts.
  ctx.fillStyle = '#3f2a1e';
  ctx.fillRect(x - half + 2, 190, 6, 136);
  ctx.fillRect(x + half - 8, 190, 6, 136);
  // Striped awning with a scalloped hem.
  ctx.beginPath();
  ctx.moveTo(x - half - 6, 206);
  ctx.lineTo(x - half + 8, 176);
  ctx.lineTo(x + half - 8, 176);
  ctx.lineTo(x + half + 6, 206);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const stripeW = 16;
  for (let sx = x - half - 8, i = 0; sx < x + half + 8; sx += stripeW, i += 1) {
    ctx.fillStyle = i % 2 === 0 ? stall.awning : stall.awningAlt;
    ctx.fillRect(sx, 172, stripeW, 38);
  }
  ctx.restore();
  ctx.fillStyle = stall.awning;
  for (let sx = x - half; sx < x + half; sx += 16) {
    ctx.beginPath();
    ctx.arc(sx + 8, 206, 8, 0, Math.PI);
    ctx.fill();
  }
  // Sign board with the stall name — large enough to read at a glance.
  ctx.fillStyle = stall.signBg || '#14213d';
  roundedRect(ctx, x - 70, 206, 140, 36, 5);
  ctx.fill();
  ctx.strokeStyle = '#ffd60a';
  ctx.lineWidth = 2.4;
  roundedRect(ctx, x - 70, 206, 140, 36, 5);
  ctx.stroke();
  ctx.fillStyle = '#fff7cc';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stall.sign, x, 225);
  // String of small bulbs under the sign.
  for (let i = 0; i < 5; i += 1) {
    const bx = x - 40 + i * 20;
    glow(ctx, bx, 248, 10, '#fde68a', 0.5);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(bx, 248, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Food mounds on the counter; a null slot is a plate that vanished.
  stall.food.forEach((colour, i) => {
    if (!colour) return;
    const fx = x - 34 + i * 34;
    ctx.fillStyle = '#e7e5e4';
    ctx.beginPath();
    ctx.ellipse(fx, 284, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(fx, 279, 13, 7, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(fx - 4, 270);
    ctx.quadraticCurveTo(fx - 7, 264, fx - 4, 259);
    ctx.moveTo(fx + 4, 270);
    ctx.quadraticCurveTo(fx + 1, 264, fx + 4, 259);
    ctx.stroke();
  });
  ctx.restore();
}

function drawLantern(ctx, lantern) {
  ctx.save();
  // Lanterns stay a glowing backdrop; the stalls, cart and cats carry the
  // picture, so their halo is kept soft.
  glow(ctx, lantern.x, lantern.y, lantern.r * 2.2, lantern.color, 0.26);
  ctx.strokeStyle = 'rgba(254,243,199,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(lantern.x, lantern.y - lantern.r - 6);
  ctx.lineTo(lantern.x, lantern.y - lantern.r);
  ctx.stroke();
  ctx.fillStyle = lantern.color;
  ctx.beginPath();
  ctx.ellipse(lantern.x, lantern.y, lantern.r * 0.82, lantern.r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,53,15,0.45)';
  ctx.lineWidth = 1.2;
  [-0.45, 0, 0.45].forEach((f) => {
    ctx.beginPath();
    ctx.ellipse(lantern.x, lantern.y, Math.abs(f) * lantern.r + 1.5, lantern.r, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = '#92400e';
  ctx.fillRect(lantern.x - 4, lantern.y - lantern.r - 2, 8, 3);
  ctx.fillRect(lantern.x - 4, lantern.y + lantern.r - 1, 8, 3);
  ctx.strokeStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(lantern.x, lantern.y + lantern.r + 2);
  ctx.lineTo(lantern.x, lantern.y + lantern.r + 8);
  ctx.stroke();
  ctx.restore();
}

function drawCrate(ctx, crate) {
  ctx.save();
  ctx.fillStyle = crate.color;
  ctx.fillRect(crate.x - crate.w / 2, crate.y - crate.h, crate.w, crate.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(crate.x - crate.w / 2, crate.y - crate.h, crate.w, crate.h);
  ctx.beginPath();
  ctx.moveTo(crate.x - crate.w / 2, crate.y - crate.h / 2);
  ctx.lineTo(crate.x + crate.w / 2, crate.y - crate.h / 2);
  ctx.moveTo(crate.x - crate.w / 2, crate.y - crate.h);
  ctx.lineTo(crate.x + crate.w / 2, crate.y);
  ctx.moveTo(crate.x + crate.w / 2, crate.y - crate.h);
  ctx.lineTo(crate.x - crate.w / 2, crate.y);
  ctx.stroke();
  ctx.restore();
}

function drawStool(ctx, stool) {
  ctx.save();
  ctx.strokeStyle = stool.color;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(stool.x - 8, stool.y - 14);
  ctx.lineTo(stool.x - 10, stool.y);
  ctx.moveTo(stool.x + 8, stool.y - 14);
  ctx.lineTo(stool.x + 10, stool.y);
  ctx.stroke();
  ctx.fillStyle = stool.color;
  roundedRect(ctx, stool.x - 13, stool.y - 19, 26, 7, 3);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, plant) {
  const s = plant.size;
  ctx.save();
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(plant.x, plant.y - 12 * s);
    ctx.quadraticCurveTo(
      plant.x + i * 7 * s, plant.y - 30 * s,
      plant.x + i * 11 * s, plant.y - 42 * s,
    );
    ctx.stroke();
    ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#16a34a';
    ctx.beginPath();
    ctx.ellipse(plant.x + i * 11 * s, plant.y - 43 * s, 4 * s, 8 * s, i * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(plant.x - 10 * s, plant.y - 14 * s);
  ctx.lineTo(plant.x + 10 * s, plant.y - 14 * s);
  ctx.lineTo(plant.x + 7 * s, plant.y);
  ctx.lineTo(plant.x - 7 * s, plant.y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBalloons(ctx, bunch) {
  ctx.save();
  for (let i = 0; i < bunch.count; i += 1) {
    const [ox, oy] = BALLOON_OFFSETS[i];
    const bx = bunch.x + ox;
    const by = bunch.y + oy;
    ctx.strokeStyle = 'rgba(254,243,199,0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(bunch.x, bunch.y);
    ctx.quadraticCurveTo(bx, by + 22, bx, by + 13);
    ctx.stroke();
    ctx.fillStyle = bunch.colors[i % bunch.colors.length];
    ctx.beginPath();
    ctx.ellipse(bx, by, 17, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(bx - 5, by - 8, 4.2, 6.8, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBicycle(ctx, bike) {
  ctx.save();
  ctx.translate(bike.x, bike.y);
  ctx.scale(1.3, 1.3);
  ctx.translate(-bike.x, -bike.y);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.6;
  const rear = { x: bike.x - 20, y: bike.y - 13 };
  const front = { x: bike.x + 20, y: bike.y - 13 };
  [rear, front].forEach((wheel) => {
    ctx.beginPath();
    ctx.arc(wheel.x, wheel.y, 13, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(rear.x, rear.y);
  ctx.lineTo(bike.x - 4, bike.y - 30);
  ctx.lineTo(front.x, front.y);
  ctx.moveTo(bike.x - 4, bike.y - 30);
  ctx.lineTo(bike.x + 2, bike.y - 13);
  ctx.lineTo(rear.x, rear.y);
  ctx.moveTo(bike.x + 2, bike.y - 13);
  ctx.lineTo(front.x, front.y);
  ctx.stroke();
  ctx.strokeStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(bike.x - 9, bike.y - 33);
  ctx.lineTo(bike.x + 1, bike.y - 33);
  ctx.moveTo(front.x - 2, bike.y - 36);
  ctx.lineTo(front.x + 6, bike.y - 36);
  ctx.stroke();
  ctx.restore();
}

function drawPerson(ctx, person) {
  const s = person.scale;
  const x = person.x;
  const y = person.y;
  ctx.save();
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 15 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and shoes.
  ctx.strokeStyle = person.pants;
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y - 26 * s);
  ctx.lineTo(x - 6 * s, y - 2 * s);
  ctx.moveTo(x + 4 * s, y - 26 * s);
  ctx.lineTo(x + 7 * s, y - 2 * s);
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.ellipse(x - 7 * s, y - 1 * s, 5 * s, 2.4 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 8 * s, y - 1 * s, 5 * s, 2.4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Torso.
  ctx.fillStyle = person.shirt;
  roundedRect(ctx, x - 11 * s, y - 58 * s, 22 * s, 34 * s, 6 * s);
  ctx.fill();
  // Arms.
  ctx.strokeStyle = person.shirt;
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 10 * s, y - 52 * s);
  ctx.lineTo(x - 15 * s, y - 32 * s);
  ctx.moveTo(x + 10 * s, y - 52 * s);
  ctx.lineTo(x + 15 * s, y - 32 * s);
  ctx.stroke();
  ctx.fillStyle = person.skin;
  ctx.beginPath();
  ctx.arc(x - 15 * s, y - 31 * s, 3 * s, 0, Math.PI * 2);
  ctx.arc(x + 15 * s, y - 31 * s, 3 * s, 0, Math.PI * 2);
  ctx.fill();
  // Shopping bag.
  if (person.bag) {
    ctx.fillStyle = '#fef3c7';
    roundedRect(ctx, x + 13 * s, y - 30 * s, 12 * s, 15 * s, 2 * s);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.arc(x + 19 * s, y - 30 * s, 4 * s, Math.PI, 0);
    ctx.stroke();
  }
  // Head, hair or cap.
  ctx.fillStyle = person.skin;
  ctx.beginPath();
  ctx.arc(x, y - 68 * s, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();
  if (person.hat) {
    ctx.fillStyle = person.hatColor || '#dc2626';
    ctx.beginPath();
    ctx.arc(x, y - 70 * s, 10 * s, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 3 * s, y - 71 * s, 18 * s, 3.4 * s);
  } else {
    ctx.fillStyle = person.hair;
    ctx.beginPath();
    ctx.arc(x, y - 70 * s, 9.5 * s, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
  }
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(x - 3.4 * s, y - 67 * s, 1.1 * s, 0, Math.PI * 2);
  ctx.arc(x + 3.4 * s, y - 67 * s, 1.1 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCat(ctx, cat) {
  const x = cat.x;
  const y = cat.y;
  ctx.save();
  // Market cats are giant hero props: drawn well over life size so a cat
  // that moves or vanishes cannot be missed.
  ctx.translate(x, y);
  ctx.scale(1.6, 1.6);
  ctx.translate(-x, -y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 18, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail wrapped around the side.
  ctx.strokeStyle = cat.color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 4);
  ctx.quadraticCurveTo(x - 26, y - 2, x - 22, y - 14);
  ctx.stroke();
  ctx.strokeStyle = cat.dark;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 4);
  ctx.quadraticCurveTo(x - 26, y - 2, x - 22, y - 14);
  ctx.stroke();
  // Sitting body: haunches plus chest.
  ctx.fillStyle = cat.color;
  ctx.beginPath();
  ctx.ellipse(x, y - 11, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 2, y - 20, 10, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = cat.dark;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(x, y - 11, 16, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Front paws.
  ctx.strokeStyle = cat.dark;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 1, y - 12);
  ctx.lineTo(x + 1, y - 2);
  ctx.moveTo(x + 7, y - 12);
  ctx.lineTo(x + 7, y - 2);
  ctx.stroke();
  // Stripes on the back.
  ctx.strokeStyle = cat.dark;
  ctx.lineWidth = 1.6;
  [-6, 0].forEach((off) => {
    ctx.beginPath();
    ctx.arc(x - 4, y - 16 + off, 7, Math.PI * 1.15, Math.PI * 1.7);
    ctx.stroke();
  });
  // Head with triangle ears.
  ctx.fillStyle = cat.color;
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 38);
  ctx.lineTo(x - 9, y - 49);
  ctx.lineTo(x - 1, y - 42);
  ctx.closePath();
  ctx.moveTo(x + 11, y - 38);
  ctx.lineTo(x + 13, y - 49);
  ctx.lineTo(x + 5, y - 42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 2, y - 34, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = cat.dark;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(x + 2, y - 34, 10.5, 0, Math.PI * 2);
  ctx.stroke();
  // Eyes, nose and whiskers.
  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.ellipse(x - 2, y - 35, 1.6, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 6, y - 35, 1.6, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.moveTo(x + 1, y - 31);
  ctx.lineTo(x + 3.4, y - 31);
  ctx.lineTo(x + 2.2, y - 29.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = cat.dark;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 30);
  ctx.lineTo(x - 13, y - 31);
  ctx.moveTo(x - 6, y - 29);
  ctx.lineTo(x - 13, y - 27);
  ctx.moveTo(x + 10, y - 30);
  ctx.lineTo(x + 17, y - 31);
  ctx.moveTo(x + 10, y - 29);
  ctx.lineTo(x + 17, y - 27);
  ctx.stroke();
  ctx.restore();
}

// The bakso pushcart (gerobak bakso): a slanted tarp roof over a glass
// display case of meatballs and stacked bowls, a big steel broth pot with
// steam, condiment bottles, a BAKSO front panel, spoked cart wheels and a
// small vendor table — unmistakably an Indonesian street-food cart.
function drawCart(ctx, cart) {
  const x = cart.x;
  const groundY = cart.y;
  ctx.save();
  // The bakso cart is the scene's giant hero: half again its old size,
  // ringed with warm light so it reads in a single glance.
  glow(ctx, x, groundY - 95, 155, '#f59e0b', 0.22);
  ctx.translate(x, groundY);
  ctx.scale(1.5, 1.5);
  ctx.translate(-x, -groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 3, 62, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Support poles.
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(x - 46, groundY - 104, 4, 62);
  ctx.fillRect(x + 42, groundY - 108, 4, 66);

  // Slanted tarp roof in alternating stripes, tall enough to read over
  // the shoppers' heads.
  const roofTopY = groundY - 130;
  const roofBotY = groundY - 104;
  for (let i = 0; i < 6; i += 1) {
    const x0 = x - 56 + i * 18.7;
    ctx.fillStyle = i % 2 === 0 ? cart.tarp : cart.tarpAlt;
    ctx.beginPath();
    ctx.moveTo(x0, roofBotY + (i % 2) * 2);
    ctx.lineTo(x0 + 8, roofTopY + i * 1.2);
    ctx.lineTo(x0 + 26.7, roofTopY + (i + 1) * 1.2);
    ctx.lineTo(x0 + 18.7, roofBotY + ((i + 1) % 2) * 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(60,30,10,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - 56, roofBotY);
  ctx.lineTo(x - 48, roofTopY);
  ctx.lineTo(x + 56, roofTopY + 7);
  ctx.lineTo(x + 56, roofBotY + 2);
  ctx.stroke();

  // Big BAKSO sign board mounted on the roof's front face — large and
  // high-contrast, clear of the balloons and pot, so the cart is named
  // at a glance even small.
  ctx.fillStyle = '#14213d';
  roundedRect(ctx, x - 44, roofTopY + 2, 88, 22, 4);
  ctx.fill();
  ctx.strokeStyle = '#ffd60a';
  ctx.lineWidth = 2;
  roundedRect(ctx, x - 44, roofTopY + 2, 88, 22, 4);
  ctx.stroke();
  ctx.fillStyle = '#fff7cc';
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAKSO', x, roofTopY + 14);

  // Glass display case with meatballs and stacked bowls.
  ctx.fillStyle = 'rgba(186,230,253,0.32)';
  roundedRect(ctx, x - 48, groundY - 98, 42, 52, 3);
  ctx.fill();
  ctx.fillStyle = '#7c4a21';
  [[-38, -62], [-28, -62], [-18, -62], [-33, -71], [-23, -71]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(x + dx, groundY + dy, 4.8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#fef9c3';
  [-82, -89].forEach((dy) => {
    ctx.beginPath();
    ctx.ellipse(x - 18, groundY + dy, 8.5, 3.4, 0, 0, Math.PI);
    ctx.fill();
  });
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  roundedRect(ctx, x - 48, groundY - 98, 42, 52, 3);
  ctx.stroke();

  // Big steel broth pot with steam.
  const potX = x + 24;
  const potY = groundY - 92;
  const steel = ctx.createLinearGradient(potX - 20, 0, potX + 20, 0);
  steel.addColorStop(0, '#94a3b8');
  steel.addColorStop(0.45, '#e2e8f0');
  steel.addColorStop(1, '#64748b');
  ctx.fillStyle = steel;
  roundedRect(ctx, potX - 21, potY, 42, 34, 4);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(potX, potY + 1, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(potX, potY - 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(254,249,195,0.85)';
  ctx.lineWidth = 2;
  [-8, 2, 11].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(potX + dx, potY - 8);
    ctx.quadraticCurveTo(potX + dx - 3, potY - 14, potX + dx, potY - 20);
    ctx.stroke();
  });

  // Counter with condiment bottles and the BAKSO front panel.
  ctx.fillStyle = '#92400e';
  roundedRect(ctx, x - 50, groundY - 42, 100, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#b45309';
  roundedRect(ctx, x - 54, groundY - 46, 108, 7, 3);
  ctx.fill();
  ['#ff3b30', '#ffd60a', '#30d158'].forEach((colour, i) => {
    ctx.fillStyle = colour;
    roundedRect(ctx, x - 4 + i * 9, groundY - 56, 6, 11, 2);
    ctx.fill();
  });
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x - 50, groundY - 24, 100, 4);

  // Vendor table with a served bowl, beside the cart.
  ctx.fillStyle = '#7c4a21';
  ctx.fillRect(x + 58, groundY - 22, 30, 4);
  ctx.fillRect(x + 61, groundY - 18, 3, 18);
  ctx.fillRect(x + 82, groundY - 18, 3, 18);
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.ellipse(x + 73, groundY - 23, 7, 3, 0, 0, Math.PI);
  ctx.fill();

  // Push handle and spoked wheels.
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x + 50, groundY - 30);
  ctx.lineTo(x + 64, groundY - 38);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x - 30, groundY - 6, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 43, groundY - 6);
  ctx.lineTo(x - 17, groundY - 6);
  ctx.moveTo(x - 30, groundY - 19);
  ctx.lineTo(x - 30, groundY + 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 34, groundY - 3, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

const DRAWERS = {
  wheel: drawFerrisWheel,
  stall: drawStall,
  lantern: drawLantern,
  crate: drawCrate,
  stool: drawStool,
  plant: drawPlant,
  balloons: drawBalloons,
  bicycle: drawBicycle,
  cart: drawCart,
  person: drawPerson,
  cat: drawCat,
};

export function drawPanel(ctx, objects, level, meta) {
  const setIndex = meta ? meta.setIndex : 0;
  const seed = meta ? meta.seed : 0;
  ctx.clearRect(0, 0, 600, 450);
  drawSky(ctx, setIndex, seed);
  drawGround(ctx, setIndex, seed);
  drawWiresAndBunting(ctx, setIndex);
  drawLampPost(ctx, 16);
  drawLampPost(ctx, 584);

  for (const object of objects) {
    const drawer = DRAWERS[object.kind];
    if (drawer) drawer(ctx, object);
  }

  if (!level) return;

  // Hint searchlight: a pulsing dashed cyan ring with a soft glow around
  // one unfound difference — a different colour and rhythm from the solid
  // gold found markers, so the two can never be confused.
  if (level.hint && level.hintTimeLeft > 0) {
    const pulse = Math.sin((performance.now() / 1000) * 4.2);
    const radius = level.hintRadius + pulse * 4;
    ctx.save();
    glow(ctx, level.hint.x, level.hint.y, radius * 1.6, '#2dd4bf', 0.4 + pulse * 0.1);
    ctx.fillStyle = 'rgba(45,212,191,0.16)';
    ctx.beginPath();
    ctx.arc(level.hint.x, level.hint.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 4.4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(level.hint.x, level.hint.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(94,234,212,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(level.hint.x, level.hint.y, radius + 7 + pulse * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Found markers: a solid gold ring with a warm glow and a small check
  // badge, identical on both panels — slim enough to leave the character
  // or object inside it visible, still readable at thumbnail size.
  for (const diff of level.differences) {
    if (!diff.found) continue;
    const ringR = diff.r + 3;
    ctx.save();
    glow(ctx, diff.x, diff.y, ringR * 1.7, '#f59e0b', 0.32);
    ctx.strokeStyle = 'rgba(250,204,21,0.36)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, ringR - 3, 0, Math.PI * 2);
    ctx.stroke();
    // Check badge at the ring's upper right.
    const bx = diff.x + ringR * 0.72;
    const by = diff.y - ringR * 0.72;
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx - 3.8, by + 0.4);
    ctx.lineTo(bx - 1.1, by + 3.2);
    ctx.lineTo(bx + 4.3, by - 3.4);
    ctx.stroke();
    ctx.restore();
  }

  // Red crosses where a wrong click landed.
  for (const mark of level.wrongMarks) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, mark.t / 0.5);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(mark.x - 10, mark.y - 10);
    ctx.lineTo(mark.x + 10, mark.y + 10);
    ctx.moveTo(mark.x + 10, mark.y - 10);
    ctx.lineTo(mark.x - 10, mark.y + 10);
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(mark.x - 10, mark.y - 10);
    ctx.lineTo(mark.x + 10, mark.y + 10);
    ctx.moveTo(mark.x + 10, mark.y - 10);
    ctx.lineTo(mark.x - 10, mark.y + 10);
    ctx.stroke();
    ctx.restore();
  }
}
