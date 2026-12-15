// Difference injection for Night Market Hunt.
//
// The right panel starts as an exact copy of the left. Exactly seven
// differences are injected, each a small story a player can point at: a
// stall sign repainted, a cat gone, a balloon missing from its bunch, two
// shoppers swapping places. Every difference records where it is and how
// big its click target is, so hit-testing and the logic tests share one
// source of truth.

export const DIFF_COUNT = 7;

const RECOLORS = {
  '#ef4444': '#3b82f6', '#f59e0b': '#ec4899', '#10b981': '#f59e0b', '#3b82f6': '#ef4444',
  '#ec4899': '#10b981', '#8b5cf6': '#f97316', '#14b8a6': '#ef4444', '#f97316': '#3b82f6',
  '#facc15': '#38bdf8', '#38bdf8': '#facc15', '#fb7185': '#4ade80', '#4ade80': '#fb7185',
  '#c084fc': '#fb923c', '#f8fafc': '#facc15', '#fb923c': '#c084fc', '#2dd4bf': '#fb7185',
  '#fbbf24': '#f87171', '#f87171': '#fbbf24', '#fde68a': '#fdba74', '#fdba74': '#fde68a',
  '#fca5a5': '#fbbf24', '#dc2626': '#2563eb', '#2563eb': '#059669', '#059669': '#d97706',
  '#d97706': '#dc2626', '#b45309': '#a16207', '#92400e': '#b45309', '#a16207': '#92400e',
  '#e5e7eb': '#9ca3af',
};

const HIT_RADII = {
  stall: 52, lantern: 22, flag: 20, crate: 30, stool: 24, balloon: 22,
  person: 30, cat: 26, bicycle: 36, plant: 26, wheel: 60,
};

function clone(objects) {
  return objects.map((item) => ({ ...item }));
}

/**
 * Inject exactly DIFF_COUNT differences into a copy of `leftObjects`.
 * `subtle` (0-2) shrinks moves and recolour contrast on later sets.
 * Returns { rightObjects, differences } where each difference is
 * { id, type, objectId, x, y, radius, found } in scene coordinates.
 */
export function injectDifferences(leftObjects, random, subtle = 0) {
  const rightObjects = clone(leftObjects);
  const byId = new Map(rightObjects.map((item) => [item.id, item]));
  const differences = [];
  const used = new Set();

  const eligible = (kinds) => rightObjects.filter((item) => kinds.includes(item.kind) && !used.has(item.id));
  const take = (kinds) => {
    const pool = eligible(kinds);
    if (pool.length === 0) return null;
    const item = random.pick(pool);
    used.add(item.id);
    return item;
  };
  const record = (type, item, x = item.x, y = item.y) => {
    differences.push({
      id: `diff-${differences.length + 1}`,
      type,
      objectId: item.id,
      x,
      y,
      radius: HIT_RADII[item.kind] || 28,
      found: false,
    });
  };

  // 1. Something vanishes: a cat, a stool, a crate or a plant.
  const vanished = take(['cat', 'stool', 'crate', 'plant']);
  if (vanished) {
    rightObjects.splice(rightObjects.indexOf(vanished), 1);
    record('remove', vanished);
  }

  // 2. Something appears: an extra lantern joins a row.
  const lanternRow = rightObjects.filter((item) => item.kind === 'lantern' && item.group === 'lantern-row-0');
  if (lanternRow.length > 1) {
    const anchor = lanternRow[Math.floor(lanternRow.length / 2)];
    const added = { ...anchor, id: 'lantern-added', x: anchor.x + 26, color: '#f87171' };
    rightObjects.push(added);
    used.add(added.id);
    record('add', added);
  }

  // 3. A stall awning is repainted.
  const stall = take(['stall']);
  if (stall) {
    stall.color = RECOLORS[stall.color] || '#ef4444';
    record('recolor', stall, stall.x, stall.y - 34);
  }

  // 4. A shopper changes shirt.
  const person = take(['person']);
  if (person) {
    person.color = RECOLORS[person.color] || '#facc15';
    record('recolor', person, person.x, person.y - 12);
  }

  // 5. A balloon leaves its bunch (the count changes).
  const balloon = take(['balloon']);
  if (balloon) {
    rightObjects.splice(rightObjects.indexOf(balloon), 1);
    record('count', balloon);
  }

  // 6. Two shoppers swap places.
  const people = eligible(['person']);
  if (people.length >= 2) {
    const [a, b] = random.shuffle(people).slice(0, 2);
    used.add(a.id);
    used.add(b.id);
    [a.x, b.x] = [b.x, a.x];
    [a.y, b.y] = [b.y, a.y];
    record('swap', a, a.x, a.y - 12);
    if (differences.length < DIFF_COUNT) record('swap', b, b.x, b.y - 12);
  }

  // 7. Something shifts or grows: a crate slides, a lantern swells.
  while (differences.length < DIFF_COUNT) {
    const mover = take(['crate', 'lantern', 'stool', 'flag', 'bicycle', 'cat']);
    if (!mover) break;
    if (random.next() < 0.5) {
      const shift = (subtle >= 2 ? 16 : 26) * (random.next() < 0.5 ? -1 : 1);
      mover.x += shift;
      record('move', mover);
    } else {
      mover.scale *= subtle >= 2 ? 1.35 : 1.55;
      record('resize', mover);
    }
  }

  // Top up with extra recolours if a sparse scene ran short.
  while (differences.length < DIFF_COUNT) {
    const extra = take(['lantern', 'flag', 'balloon', 'person', 'stool']);
    if (!extra) break;
    extra.color = RECOLORS[extra.color] || '#ef4444';
    record('recolor', extra);
  }

  return { rightObjects, differences: differences.slice(0, DIFF_COUNT) };
}
