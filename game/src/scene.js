// Scene generation for Night Market Hunt: builds the left picture as a list
// of plain objects (stalls, lanterns, shoppers, cats, crates...) in 600x450
// scene coordinates. The right picture is derived from this list, so the two
// panels are identical except for the injected differences.

export const SETS = [
  { name: 'Food Row', time: 120, people: 5, lanternRows: 2, wheel: false, subtle: false },
  { name: 'Ferris Lane', time: 100, people: 8, lanternRows: 3, wheel: true, subtle: false },
  { name: 'Lantern Street', time: 85, people: 11, lanternRows: 4, wheel: true, subtle: true },
];

const SIGN_NAMES = [
  'SATE', 'BAKSO', 'ES TEH', 'MIE GORENG', 'JAGUNG',
  'ROTI BAKAR', 'KOPI', 'SOTO', 'NASI UDUK', 'CILOK',
];

// [awning colour, stripe colour] — deliberately saturated so the stalls
// punch through at thumbnail size.
const AWNING_PALETTES = [
  ['#ff3b30', '#fff3c4'],
  ['#00c2a8', '#e0fff8'],
  ['#ff9500', '#fff3e0'],
  ['#ff2e93', '#ffe0f0'],
  ['#0a84ff', '#e0f0ff'],
  ['#30d158', '#e2ffe8'],
];

const FOOD_COLOURS = ['#ff7a1a', '#ffd60a', '#7ee82e', '#ff453a', '#bf5af2', '#ffe066'];
const LANTERN_COLOURS = ['#ffb020', '#ff4d6d', '#ffe066', '#ff8fa3', '#ffd60a', '#ff6b6b'];
const SHIRT_COLOURS = [
  '#22c55e', '#3b82f6', '#f97316', '#ec4899', '#a855f7',
  '#14b8a6', '#facc15', '#ef4444', '#f8fafc', '#38bdf8', '#84cc16',
];
const SKIN_TONES = ['#f2c79b', '#e0ac7e', '#c98a5e', '#a96b42'];
const HAIR_COLOURS = ['#1f2937', '#111827', '#3b2314', '#000000'];
const PANTS_COLOURS = ['#334155', '#1e3a5f', '#4a2c2a', '#14532d', '#3b0764'];
const CRATE_COLOURS = ['#b45309', '#92400e', '#a16207', '#7c4a21'];
const STOOL_COLOURS = ['#14b8a6', '#ef4444', '#f59e0b', '#3b82f6', '#ec4899'];

// Balloon positions relative to the bunch hand point, shared with the
// difference injector and the renderer so a removed balloon lines up.
export const BALLOON_OFFSETS = [
  [-17, -40], [1, -50], [18, -39], [-8, -27],
];

export function lanternRowY(row, x) {
  return 58 + row * 38 + Math.sin((x / 600) * Math.PI) * 10;
}

export function personCentre(person) {
  return { x: person.x, y: person.y - 34 * person.scale };
}

export function generateScene(setIndex, random) {
  const set = SETS[setIndex];
  const objects = [];

  // The ferris wheel towers behind the stalls in sets 2-3; it is a scene
  // object so the hunt can repaint its whole light palette.
  if (set.wheel) {
    objects.push({ id: 'wheel', kind: 'wheel', x: 300, y: 150, palette: 'gold' });
  }

  // Four food stalls across the middle of the scene.
  const signs = random.shuffle(SIGN_NAMES);
  const palettes = random.shuffle(AWNING_PALETTES);
  const stallCentres = [80, 224, 368, 512];
  stallCentres.forEach((centreX, i) => {
    const palette = palettes[i % palettes.length];
    objects.push({
      id: `stall-${i}`,
      kind: 'stall',
      x: centreX,
      y: 255,
      w: 128,
      h: 150,
      awning: palette[0],
      awningAlt: palette[1],
      sign: signs[i],
      signBg: '#14213d',
      food: [random.pick(FOOD_COLOURS), random.pick(FOOD_COLOURS), random.pick(FOOD_COLOURS)],
    });
  });

  // Rows of glowing lanterns on sagging wires.
  for (let row = 0; row < set.lanternRows; row += 1) {
    const offset = row % 2 === 0 ? 0 : 28;
    let index = 0;
    for (let x = 38 + offset; x <= 566; x += 58) {
      objects.push({
        id: `lantern-${row}-${index}`,
        kind: 'lantern',
        x,
        y: Math.round(lanternRowY(row, x)),
        r: 11 + (index % 3),
        color: LANTERN_COLOURS[(index + row * 2) % LANTERN_COLOURS.length],
        row,
      });
      index += 1;
    }
  }

  // Crates stacked near the stalls.
  [36, 178, 332, 480].forEach((x, i) => {
    objects.push({
      id: `crate-${i}`,
      kind: 'crate',
      x: x + random.int(-5, 5),
      y: 404,
      w: 36,
      h: 27,
      color: CRATE_COLOURS[i % CRATE_COLOURS.length],
    });
  });

  // Small stools in front of the stalls.
  [96, 206, 300, 410, 522].forEach((x, i) => {
    objects.push({
      id: `stool-${i}`,
      kind: 'stool',
      x: x + random.int(-4, 4),
      y: 396,
      color: STOOL_COLOURS[(i + setIndex) % STOOL_COLOURS.length],
    });
  });

  // Potted plants between the stalls (the centre gap belongs to the cart).
  [20, 152, 440, 580].forEach((x, i) => {
    objects.push({
      id: `plant-${i}`,
      kind: 'plant',
      x,
      y: 338,
      size: 1 + (i % 2) * 0.15,
    });
  });

  // Two balloon bunches in the gaps between stalls, clear of the signs.
  objects.push({
    id: 'balloons-0', kind: 'balloons', x: 152, y: 288, count: 3,
    colors: ['#38bdf8', '#a855f7', '#fb7185', '#facc15'],
  });
  objects.push({
    id: 'balloons-1', kind: 'balloons', x: 440, y: 288, count: 3,
    colors: ['#facc15', '#38bdf8', '#a855f7', '#fb7185'],
  });

  // A bicycle parked by the right lamp post.
  objects.push({ id: 'bicycle', kind: 'bicycle', x: 546, y: 356 });

  // The bakso pushcart (gerobak bakso) stands centre stage in front of
  // the stalls — the market's hero prop, with a tarp roof the hunt can
  // repaint, a glass display case and a big steel broth pot.
  objects.push({
    id: 'cart', kind: 'cart', x: 300, y: 368, tarp: '#00c2a8', tarpAlt: '#e0fff8',
  });

  // Shoppers: one per slot so they never overlap each other badly.
  const shirts = random.shuffle(SHIRT_COLOURS);
  const slotWidth = 540 / set.people;
  const depthRows = [
    { y: 356, scale: 0.88 },
    { y: 380, scale: 1 },
    { y: 404, scale: 1.1 },
  ];
  for (let i = 0; i < set.people; i += 1) {
    const depth = depthRows[i % depthRows.length];
    objects.push({
      id: `person-${i}`,
      kind: 'person',
      x: Math.round(34 + slotWidth * i + random.range(4, Math.max(8, slotWidth - 14))),
      y: depth.y + random.int(-3, 3),
      scale: depth.scale,
      shirt: shirts[i % shirts.length],
      skin: random.pick(SKIN_TONES),
      hair: random.pick(HAIR_COLOURS),
      pants: random.pick(PANTS_COLOURS),
      hat: random.chance(0.45),
      hatColor: '#dc2626',
      bag: random.chance(0.4),
    });
  }

  // Two sitting cats watching the market.
  objects.push({
    id: 'cat-0', kind: 'cat',
    x: 126 + random.int(-8, 8), y: 424, color: '#f59e0b', dark: '#b45309',
  });
  objects.push({
    id: 'cat-1', kind: 'cat',
    x: 466 + random.int(-8, 8), y: 426, color: '#f8fafc', dark: '#94a3b8',
  });

  return objects;
}
