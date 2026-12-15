// Difference injection: clones the left object list into the right panel and
// changes exactly seven things — a swap of two shoppers counts as two. The
// changes tell little market stories and get subtler per set: a sign is
// repainted (ES TEH becomes ES JERUK), a cat moves house, a yellow lantern
// turns red, the bicycle vanishes, a plate of food disappears, a shopper's
// cap comes off. Every difference records the object it touched plus a click
// centre and radius, so the game can ring it on both panels and the tests
// can prove the panels are identical outside these seven spots.

import { BALLOON_OFFSETS, lanternRowY, personCentre } from './scene.js';

export const DIFF_COUNT = 7;

const STRONG_CONTRAST = {
  '#ff3b30': '#00c2a8',
  '#00c2a8': '#ff9500',
  '#ff9500': '#bf5af2',
  '#ff2e93': '#30d158',
  '#0a84ff': '#ff9500',
  '#30d158': '#ff2e93',
};

const SUBTLE_CONTRAST = {
  '#ff3b30': '#ff9500',
  '#00c2a8': '#30d158',
  '#ff9500': '#ffd60a',
  '#ff2e93': '#bf5af2',
  '#0a84ff': '#64d2ff',
  '#30d158': '#a6e22e',
};

const SHIRT_CONTRAST = {
  '#22c55e': '#ec4899',
  '#3b82f6': '#f97316',
  '#f97316': '#3b82f6',
  '#ec4899': '#22c55e',
  '#a855f7': '#facc15',
  '#14b8a6': '#ef4444',
  '#facc15': '#a855f7',
  '#ef4444': '#14b8a6',
  '#f8fafc': '#f97316',
  '#38bdf8': '#f97316',
  '#84cc16': '#ec4899',
};

// Every sign a stall could carry; a repainted sign always picks a name no
// other stall in the picture is using.
const ALL_SIGNS = [
  'SATE', 'BAKSO', 'ES TEH', 'MIE GORENG', 'JAGUNG',
  'ROTI BAKAR', 'KOPI', 'SOTO', 'NASI UDUK', 'CILOK',
  'ES JERUK', 'MIE AYAM', 'SATE AYAM', 'ES KOPI',
];

const YELLOW_LANTERNS = ['#ffb020', '#ffe066', '#ffd60a'];

// A repainted sign also gets a new board colour, so the change reads even
// when the lettering is too small to make out.
const SIGN_BOARD_COLOURS = ['#7f1d1d', '#14532d', '#713f12', '#581c87'];

function cloneObjects(objects) {
  return JSON.parse(JSON.stringify(objects));
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function injectDifferences(leftObjects, random, subtle) {
  const rightObjects = cloneObjects(leftObjects);
  const byId = new Map(rightObjects.map((o) => [o.id, o]));
  const differences = [];
  const usedIds = new Set();
  const centres = [];

  // The set is readable from the scene itself: shopper count rises per set.
  const peopleCount = leftObjects.filter((o) => o.kind === 'person').length;
  const setIndex = peopleCount <= 5 ? 0 : peopleCount <= 8 ? 1 : 2;

  function canPlace(x, y, minDistance) {
    // Keep every difference well away from the sky point used as a known
    // empty click, and spaced out so click rings never fight each other.
    if (distance(x, y, 300, 14) < 62) return false;
    return centres.every((c) => distance(x, y, c.x, c.y) >= minDistance);
  }

  function addDifference(diff, minDistance = 64) {
    if (usedIds.has(diff.objectId)) return false;
    if (!canPlace(diff.x, diff.y, minDistance)) return false;
    differences.push(diff);
    usedIds.add(diff.objectId);
    centres.push({ x: diff.x, y: diff.y });
    return true;
  }

  const ofKind = (kind) => random.shuffle(leftObjects.filter((o) => o.kind === kind));

  function removeFromRight(id) {
    const index = rightObjects.findIndex((o) => o.id === id);
    if (index >= 0) rightObjects.splice(index, 1);
    byId.delete(id);
  }

  // --- Storytelling difference attempts; each returns true when placed. ---

  function trySwap() {
    const people = ofKind('person');
    // Keep the swap clear of the bicycle in sets 2-3 so the bicycle can
    // vanish as its own difference, and prefer shoppers whose found rings
    // will sit fully inside the picture instead of clipping its edge.
    const bikeCentre = { x: 546, y: 336 };
    const clearOfBike = (c) => setIndex === 0 || distance(c.x, c.y, bikeCentre.x, bikeCentre.y) >= 74;
    // Keep the swap clear of the bakso cart's tarp roof so it can be
    // repainted as its own difference in sets 1-2.
    const cartCentre = { x: 300, y: 251 };
    const clearOfCart = (c) => distance(c.x, c.y, cartCentre.x, cartCentre.y) >= 74;
    const ringFits = (c) => c.x >= 58 && c.x <= 542;
    let chosen = null;
    let fallback = null;
    for (let i = 0; i < people.length && !chosen; i += 1) {
      for (let j = i + 1; j < people.length && !chosen; j += 1) {
        const a = people[i];
        const b = people[j];
        if (Math.abs(a.x - b.x) < 150) continue;
        const centreA = personCentre(a);
        const centreB = personCentre(b);
        if (!canPlace(centreA.x, centreA.y, 64) || !canPlace(centreB.x, centreB.y, 64)) continue;
        if (!fallback) fallback = [a, b, centreA, centreB];
        if (clearOfBike(centreA) && clearOfBike(centreB) && clearOfCart(centreA) && clearOfCart(centreB)) {
          if (!fallback || !clearOfBike(fallback[2]) || !clearOfBike(fallback[3])
            || !clearOfCart(fallback[2]) || !clearOfCart(fallback[3])) {
            fallback = [a, b, centreA, centreB];
          }
          if (ringFits(centreA) && ringFits(centreB)) chosen = [a, b, centreA, centreB];
        }
      }
    }
    const pick = chosen || fallback;
    if (!pick) return false;
    const [a, b, centreA, centreB] = pick;
    const rightA = byId.get(a.id);
    const rightB = byId.get(b.id);
    const ax = rightA.x; const ay = rightA.y; const as = rightA.scale;
    rightA.x = rightB.x; rightA.y = rightB.y; rightA.scale = rightB.scale;
    rightB.x = ax; rightB.y = ay; rightB.scale = as;
    addDifference({ objectId: a.id, type: 'swap', x: centreA.x, y: centreA.y, r: 30 });
    addDifference({ objectId: b.id, type: 'swap', x: centreB.x, y: centreB.y, r: 30 });
    return true;
  }

  function trySignChange() {
    const usedSigns = new Set(leftObjects.filter((o) => o.kind === 'stall').map((o) => o.sign));
    const spareSigns = ALL_SIGNS.filter((s) => !usedSigns.has(s));
    for (const stall of ofKind('stall')) {
      if (addDifference({ objectId: stall.id, type: 'sign', x: stall.x, y: stall.y - 31, r: 40 })) {
        const target = byId.get(stall.id);
        target.sign = random.pick(spareSigns);
        target.signBg = random.pick(SIGN_BOARD_COLOURS.filter((c) => c !== stall.signBg));
        return true;
      }
    }
    return false;
  }

  function tryRemoveCat() {
    for (const cat of ofKind('cat')) {
      if (addDifference({ objectId: cat.id, type: 'remove', x: cat.x, y: cat.y - 16, r: 28 })) {
        removeFromRight(cat.id);
        return true;
      }
    }
    return false;
  }

  function tryCatMove() {
    for (const cat of ofKind('cat')) {
      const shift = subtle ? 44 : 64;
      const direction = cat.x < 300 ? 1 : -1;
      const midX = cat.x + (direction * shift) / 2;
      if (addDifference({ objectId: cat.id, type: 'move', x: midX, y: cat.y - 16, r: subtle ? 30 : 34 })) {
        byId.get(cat.id).x = cat.x + direction * shift;
        return true;
      }
    }
    return false;
  }

  function tryBicycleRemove() {
    if (setIndex === 0) return false;
    const bike = leftObjects.find((o) => o.kind === 'bicycle');
    if (!bike) return false;
    if (addDifference({ objectId: bike.id, type: 'remove', x: bike.x, y: bike.y - 20, r: 34 })) {
      removeFromRight(bike.id);
      return true;
    }
    return false;
  }

  function tryLanternRecolor() {
    const yellows = random.shuffle(
      leftObjects.filter((o) => o.kind === 'lantern' && YELLOW_LANTERNS.includes(o.color)),
    );
    for (const lantern of yellows) {
      if (addDifference({ objectId: lantern.id, type: 'recolor', x: lantern.x, y: lantern.y, r: 26 })) {
        byId.get(lantern.id).color = subtle ? '#ff6b35' : '#ff2d2d';
        return true;
      }
    }
    return false;
  }

  function tryFoodRemove() {
    // Two of the three plates vanish — unmistakable even in a thumbnail.
    for (const stall of ofKind('stall')) {
      if (addDifference({ objectId: stall.id, type: 'remove', x: stall.x, y: stall.y + 23, r: 34 })) {
        const target = byId.get(stall.id);
        target.food[1] = null;
        target.food[2] = null;
        return true;
      }
    }
    return false;
  }

  function tryHatToggle() {
    for (const person of ofKind('person')) {
      if (usedIds.has(person.id)) continue;
      const headX = person.x;
      const headY = person.y - 68 * person.scale;
      if (addDifference({ objectId: person.id, type: 'hat', x: headX, y: headY, r: 24 })) {
        const target = byId.get(person.id);
        target.hat = !person.hat;
        // A cap that appears is bright yellow; one that vanishes shows hair.
        if (target.hat) target.hatColor = '#ffd60a';
        return true;
      }
    }
    return false;
  }

  function tryCartRecolor() {
    // The bakso cart's tarp roof gets repainted — a hero-object change.
    const cart = ofKind('cart')[0];
    if (!cart) return false;
    if (addDifference({ objectId: cart.id, type: 'recolor', x: cart.x, y: cart.y - 117, r: 38 })) {
      byId.get(cart.id).tarp = subtle ? '#ff9500' : '#ff3b30';
      return true;
    }
    return false;
  }

  function tryAddLantern() {
    const extraXs = random.shuffle([70, 128, 186, 244, 302, 360, 418, 476, 534]);
    for (const x of extraXs) {
      const row = random.int(0, 1);
      const y = Math.round(lanternRowY(row, x));
      if (addDifference({ objectId: 'lantern-extra', type: 'add', x, y, r: 26 })) {
        rightObjects.push({
          id: 'lantern-extra', kind: 'lantern', x, y, r: 14, color: '#ff2e93', row,
        });
        return true;
      }
    }
    return false;
  }

  function tryAwningRecolor() {
    for (const stall of ofKind('stall')) {
      if (addDifference({ objectId: stall.id, type: 'recolor', x: stall.x, y: stall.y - 62, r: 38 })) {
        const table = subtle ? SUBTLE_CONTRAST : STRONG_CONTRAST;
        byId.get(stall.id).awning = table[stall.awning] || '#facc15';
        return true;
      }
    }
    return false;
  }

  function tryBalloonCount() {
    for (const bunch of ofKind('balloons')) {
      const removed = BALLOON_OFFSETS[bunch.count - 1];
      const cx = bunch.x + removed[0];
      const cy = bunch.y + removed[1];
      if (addDifference({ objectId: bunch.id, type: 'count', x: cx, y: cy, r: 30 })) {
        byId.get(bunch.id).count = bunch.count - 1;
        return true;
      }
    }
    return false;
  }

  function tryCrateMove() {
    for (const crate of ofKind('crate')) {
      if (usedIds.has(crate.id)) continue;
      const shift = subtle ? 20 : 36;
      const direction = crate.x < 300 ? 1 : -1;
      const midX = crate.x + (direction * shift) / 2;
      if (addDifference({ objectId: crate.id, type: 'move', x: midX, y: crate.y - 13, r: 34 })) {
        byId.get(crate.id).x = crate.x + direction * shift;
        return true;
      }
    }
    return false;
  }

  function tryShirtRecolor() {
    for (const person of ofKind('person')) {
      if (usedIds.has(person.id)) continue;
      const centre = personCentre(person);
      if (addDifference({ objectId: person.id, type: 'recolor', x: centre.x, y: centre.y, r: 30 })) {
        byId.get(person.id).shirt = SHIRT_CONTRAST[person.shirt] || '#facc15';
        return true;
      }
    }
    return false;
  }

  function tryLanternResize() {
    for (const lantern of ofKind('lantern')) {
      if (addDifference({ objectId: lantern.id, type: 'resize', x: lantern.x, y: lantern.y, r: 30 })) {
        byId.get(lantern.id).r = Math.round(lantern.r * (subtle ? 1.5 : 1.95));
        return true;
      }
    }
    return false;
  }

  function tryRemoveSmall() {
    for (const item of [...ofKind('stool'), ...ofKind('plant'), ...ofKind('cat')]) {
      if (usedIds.has(item.id)) continue;
      const centre = item.kind === 'cat'
        ? { x: item.x, y: item.y - 16 }
        : { x: item.x, y: item.y - 12 };
      if (addDifference({ objectId: item.id, type: 'remove', x: centre.x, y: centre.y, r: 28 })) {
        removeFromRight(item.id);
        return true;
      }
    }
    return false;
  }

  // Per-set story composition: the swap always counts as two, then five
  // set-flavoured changes, bold in Set 1 and subtler by Set 3.
  trySwap();
  const compositions = [
    [trySignChange, tryRemoveCat, tryCartRecolor, tryAwningRecolor, tryBalloonCount],
    [tryBicycleRemove, tryLanternRecolor, tryFoodRemove, tryCatMove, tryCartRecolor],
    [trySignChange, tryBicycleRemove, tryHatToggle, tryLanternRecolor, tryCatMove],
  ];
  for (const attempt of compositions[setIndex]) {
    if (differences.length >= DIFF_COUNT) break;
    attempt();
  }

  // Fill any gaps from the wider pool, still story-first.
  const fillers = [
    trySignChange, tryFoodRemove, tryHatToggle, tryCatMove, tryLanternRecolor,
    tryBicycleRemove, tryCartRecolor, tryAwningRecolor, tryBalloonCount, tryCrateMove,
    tryShirtRecolor, tryLanternResize, tryAddLantern, tryRemoveSmall,
  ];
  for (const attempt of fillers) {
    if (differences.length >= DIFF_COUNT) break;
    attempt();
  }

  // Safety net: relax spacing until exactly seven differences exist.
  let minDistance = 52;
  while (differences.length < DIFF_COUNT && minDistance >= 30) {
    for (const lantern of ofKind('lantern')) {
      if (differences.length >= DIFF_COUNT) break;
      if (addDifference(
        { objectId: lantern.id, type: 'resize', x: lantern.x, y: lantern.y, r: 28 },
        minDistance,
      )) {
        byId.get(lantern.id).r = Math.round(lantern.r * 1.9);
      }
    }
    for (const person of ofKind('person')) {
      if (differences.length >= DIFF_COUNT) break;
      const centre = personCentre(person);
      if (addDifference(
        { objectId: person.id, type: 'recolor', x: centre.x, y: centre.y, r: 28 },
        minDistance,
      )) {
        byId.get(person.id).shirt = SHIRT_CONTRAST[person.shirt] || '#facc15';
      }
    }
    minDistance -= 8;
  }

  return { rightObjects, differences };
}
