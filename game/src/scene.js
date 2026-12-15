// Scene generation for Night Market Hunt: three night-market sets, each a
// list of drawable objects laid out from a seed.
//
// A scene is plain data — stalls, lanterns, shoppers, balloons, crates,
// flags, cats and a ferris wheel with positions, scales and colours — so
// the difference injector can copy the list and change exactly seven
// things, and the renderer can paint either panel from its list. The
// market gets denser and its differences subtler from set to set.

export const SCENE_W = 600;
export const SCENE_H = 450;

const STALL_SIGNS = ['SATE', 'BAKSO', 'ES TEH', 'MIE GORENG', 'JAGUNG', 'ROTI BAKAR', 'KOPI', 'SOTO', 'NASI UDUK', 'CILOK'];
const AWNING_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6', '#f97316'];
const SHIRT_COLORS = ['#facc15', '#38bdf8', '#fb7185', '#4ade80', '#c084fc', '#f8fafc', '#fb923c', '#2dd4bf'];
const BALLOON_COLORS = ['#ef4444', '#facc15', '#38bdf8', '#4ade80', '#ec4899', '#a78bfa'];
const LANTERN_COLORS = ['#fbbf24', '#f87171', '#fde68a', '#fdba74', '#fca5a5'];

export const SETS = [
  {
    id: 'food-row',
    name: 'Set 1 · Food Row',
    timeLimit: 120,
    blurb: 'Warm-up stalls and big, friendly differences.',
    people: 5,
    balloons: 1,
    lanternRows: 2,
    subtle: 0,
  },
  {
    id: 'ferris-lane',
    name: 'Set 2 · Ferris Lane',
    timeLimit: 100,
    blurb: 'The wheel turns, the crowd thickens, differences hide better.',
    people: 8,
    balloons: 2,
    lanternRows: 3,
    subtle: 1,
  },
  {
    id: 'lantern-street',
    name: 'Set 3 · Lantern Street',
    timeLimit: 85,
    blurb: 'A river of lanterns — and seven quiet lies.',
    people: 11,
    balloons: 3,
    lanternRows: 4,
    subtle: 2,
  },
];

let objectCounter = 0;
function object(kind, x, y, props = {}) {
  objectCounter += 1;
  return { id: `${kind}-${objectCounter}`, kind, x, y, scale: 1, color: '#ffffff', flip: false, ...props };
}

/** Lay out one set's objects from a seed. Returns a fresh array. */
export function generateScene(setIndex, random) {
  objectCounter = 0;
  const set = SETS[setIndex];
  const objects = [];

  // Food stalls along the back row.
  const stallXs = [70, 210, 350, 490];
  const signs = random.shuffle(STALL_SIGNS);
  stallXs.forEach((x, i) => {
    objects.push(object('stall', x + random.range(-8, 8), 205, {
      color: random.pick(AWNING_COLORS),
      sign: signs[i],
      scale: random.range(0.95, 1.08),
    }));
  });

  // Lantern strings across the sky.
  for (let row = 0; row < set.lanternRows; row += 1) {
    const y = 42 + row * 34;
    const count = 7 + row;
    for (let i = 0; i < count; i += 1) {
      const x = 30 + (i * (SCENE_W - 60)) / (count - 1) + random.range(-5, 5);
      objects.push(object('lantern', x, y + Math.sin((i / count) * Math.PI) * 10, {
        color: random.pick(LANTERN_COLORS),
        group: `lantern-row-${row}`,
        scale: random.range(0.85, 1.15),
      }));
    }
  }

  // Bunting flags between two poles.
  for (let i = 0; i < 9; i += 1) {
    objects.push(object('flag', 60 + i * 60, 130 + Math.sin((i / 8) * Math.PI) * 14, {
      color: random.pick(BALLOON_COLORS),
      group: 'bunting',
    }));
  }

  // Crates and stools in front of the stalls.
  for (let i = 0; i < 6; i += 1) {
    objects.push(object('crate', 50 + i * 95 + random.range(-14, 14), 300 + random.range(-6, 10), {
      color: random.pick(['#b45309', '#92400e', '#a16207']),
      scale: random.range(0.85, 1.15),
    }));
  }
  for (let i = 0; i < 5; i += 1) {
    objects.push(object('stool', 80 + i * 110 + random.range(-16, 16), 352 + random.range(-5, 8), {
      color: random.pick(['#dc2626', '#2563eb', '#059669', '#d97706']),
    }));
  }

  // Balloon bunches tied near the stalls.
  for (let bunch = 0; bunch < set.balloons; bunch += 1) {
    const baseX = 120 + bunch * 190 + random.range(-20, 20);
    const count = random.int(3, 4);
    for (let i = 0; i < count; i += 1) {
      objects.push(object('balloon', baseX + (i - count / 2) * 17, 232 - (i % 2) * 14, {
        color: random.pick(BALLOON_COLORS),
        group: `balloons-${bunch}`,
      }));
    }
  }

  // The crowd: shoppers with coloured shirts, some carrying bags or hats.
  for (let i = 0; i < set.people; i += 1) {
    objects.push(object('person', 40 + (i * (SCENE_W - 80)) / Math.max(1, set.people - 1) + random.range(-12, 12), 330 + random.range(-16, 26), {
      color: random.pick(SHIRT_COLORS),
      flip: random.next() < 0.5,
      scale: random.range(1.02, 1.24),
      bag: random.next() < 0.45,
      hat: random.next() < 0.35,
    }));
  }

  // Market cats, sitting where they please.
  objects.push(object('cat', random.range(90, 180), 392, { color: '#f59e0b', flip: random.next() < 0.5 }));
  objects.push(object('cat', random.range(400, 510), 398, { color: '#e5e7eb', flip: random.next() < 0.5 }));

  // A bicycle leaning by the last stall, and a potted plant or two.
  objects.push(object('bicycle', 545, 318, { color: '#38bdf8' }));
  objects.push(object('plant', 42, 300, { scale: random.range(0.9, 1.1) }));
  objects.push(object('plant', 558, 296, { scale: random.range(0.9, 1.1), flip: true }));

  // Ferris wheel silhouette anchors set 2 and 3.
  if (setIndex >= 1) {
    objects.push(object('wheel', 300, 128, { scale: 1 }));
  }

  return objects;
}
