// Difference injection: clones the left object list into the right panel and
// changes exactly seven things — a swap of two shoppers counts as two. Every
// difference records the object it touched plus a click centre and radius, so
// the game can ring it on both panels and the tests can prove the panels are
// identical outside these seven spots.

import { BALLOON_OFFSETS, lanternRowY, personCentre } from './scene.js';

export const DIFF_COUNT = 7;

const STRONG_CONTRAST = {
  '#ef4444': '#14b8a6',
  '#14b8a6': '#f97316',
  '#f59e0b': '#8b5cf6',
  '#ec4899': '#22c55e',
  '#3b82f6': '#f97316',
  '#22c55e': '#ec4899',
};

const SUBTLE_CONTRAST = {
  '#ef4444': '#f97316',
  '#14b8a6': '#22c55e',
  '#f59e0b': '#facc15',
  '#ec4899': '#a855f7',
  '#3b82f6': '#38bdf8',
  '#22c55e': '#84cc16',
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

  // 1) Two shoppers swap places — that is two differences.
  const people = ofKind('person');
  let swapped = false;
  for (let i = 0; i < people.length && !swapped; i += 1) {
    for (let j = i + 1; j < people.length && !swapped; j += 1) {
      const a = people[i];
      const b = people[j];
      if (Math.abs(a.x - b.x) < 150) continue;
      const centreA = personCentre(a);
      const centreB = personCentre(b);
      if (!canPlace(centreA.x, centreA.y, 64) || !canPlace(centreB.x, centreB.y, 64)) continue;
      const rightA = byId.get(a.id);
      const rightB = byId.get(b.id);
      const ax = rightA.x; const ay = rightA.y; const as = rightA.scale;
      rightA.x = rightB.x; rightA.y = rightB.y; rightA.scale = rightB.scale;
      rightB.x = ax; rightB.y = ay; rightB.scale = as;
      addDifference({ objectId: a.id, type: 'swap', x: centreA.x, y: centreA.y, r: 30 });
      addDifference({ objectId: b.id, type: 'swap', x: centreB.x, y: centreB.y, r: 30 });
      swapped = true;
    }
  }

  // 2) Something vanishes: a cat if possible, else a stool, crate or plant.
  const removable = [...ofKind('cat'), ...ofKind('stool'), ...ofKind('crate'), ...ofKind('plant')];
  for (const item of removable) {
    const centre = item.kind === 'cat'
      ? { x: item.x, y: item.y - 16 }
      : { x: item.x, y: item.y - 12 };
    if (addDifference({ objectId: item.id, type: 'remove', x: centre.x, y: centre.y, r: 28 })) {
      const index = rightObjects.findIndex((o) => o.id === item.id);
      rightObjects.splice(index, 1);
      byId.delete(item.id);
      break;
    }
  }

  // 3) An extra lantern appears on one of the wires.
  const extraXs = random.shuffle([70, 128, 186, 244, 302, 360, 418, 476, 534]);
  for (const x of extraXs) {
    const row = random.int(0, 1);
    const y = Math.round(lanternRowY(row, x));
    if (addDifference({ objectId: 'lantern-extra', type: 'add', x, y, r: 26 })) {
      rightObjects.push({
        id: 'lantern-extra', kind: 'lantern', x, y, r: 12, color: '#fb7185', row,
      });
      break;
    }
  }

  // 4) A stall awning changes colour.
  for (const stall of ofKind('stall')) {
    if (addDifference({ objectId: stall.id, type: 'recolor', x: stall.x, y: stall.y - 62, r: 38 })) {
      const table = subtle ? SUBTLE_CONTRAST : STRONG_CONTRAST;
      byId.get(stall.id).awning = table[stall.awning] || '#facc15';
      break;
    }
  }

  // 5) A balloon leaves its bunch.
  for (const bunch of ofKind('balloons')) {
    const removed = BALLOON_OFFSETS[bunch.count - 1];
    const cx = bunch.x + removed[0];
    const cy = bunch.y + removed[1];
    if (addDifference({ objectId: bunch.id, type: 'count', x: cx, y: cy, r: 30 })) {
      byId.get(bunch.id).count = bunch.count - 1;
      break;
    }
  }

  // 6) A crate slides sideways.
  for (const crate of ofKind('crate')) {
    if (usedIds.has(crate.id)) continue;
    const shift = subtle ? 20 : 36;
    const direction = crate.x < 300 ? 1 : -1;
    const midX = crate.x + (direction * shift) / 2;
    if (addDifference({ objectId: crate.id, type: 'move', x: midX, y: crate.y - 13, r: 34 })) {
      byId.get(crate.id).x = crate.x + direction * shift;
      break;
    }
  }

  // 7) One more, picked from shirt recolour, lantern swell, or a removal.
  const seventhAttempts = random.shuffle(['shirt', 'lantern', 'remove']);
  for (const attempt of seventhAttempts) {
    if (differences.length >= DIFF_COUNT) break;
    if (attempt === 'shirt') {
      for (const person of ofKind('person')) {
        if (usedIds.has(person.id)) continue;
        const centre = personCentre(person);
        if (addDifference({ objectId: person.id, type: 'recolor', x: centre.x, y: centre.y, r: 30 })) {
          byId.get(person.id).shirt = SHIRT_CONTRAST[person.shirt] || '#facc15';
          break;
        }
      }
    } else if (attempt === 'lantern') {
      for (const lantern of ofKind('lantern')) {
        if (addDifference({ objectId: lantern.id, type: 'resize', x: lantern.x, y: lantern.y, r: 30 })) {
          byId.get(lantern.id).r = Math.round(lantern.r * (subtle ? 1.5 : 1.95));
          break;
        }
      }
    } else {
      for (const item of [...ofKind('stool'), ...ofKind('plant'), ...ofKind('cat')]) {
        if (usedIds.has(item.id)) continue;
        const centre = item.kind === 'cat'
          ? { x: item.x, y: item.y - 16 }
          : { x: item.x, y: item.y - 12 };
        if (addDifference({ objectId: item.id, type: 'remove', x: centre.x, y: centre.y, r: 28 })) {
          const index = rightObjects.findIndex((o) => o.id === item.id);
          rightObjects.splice(index, 1);
          byId.delete(item.id);
          break;
        }
      }
    }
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
