import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Ribbon,
  unroll,
  allEchoes,
  stitchBoard,
  previewBand,
  signs,
  motif,
} from '../src/ribbon.ts';
import { places, fresh, route, way } from '../src/world.ts';
import { say } from '../src/words.ts';
import { mapView } from '../src/cartography.ts';

function* orders(a) {
  if (!a.length) yield [];
  else
    for (const [i, k] of a.entries())
      for (const rest of orders(a.filter((_, j) => i !== j))) yield [k, ...rest];
}

test('Every arrangement is solvable in at most five suggested swaps, with reversible history', () => {
  let total = 0;
  for (const a of orders(places)) {
    const r = new Ribbon();
    r.tiles = [...a];
    const initial = r.tiles.slice();
    assert.equal(r.joins === 5, r.done);
    while (!r.done) {
      const [x, y] = r.suggestion();
      assert.ok(x < y);
      const old = r.tiles.slice();
      r.choose(x);
      r.choose(y);
      const next = r.tiles.slice();
      r.undo();
      assert.deepEqual(r.tiles, old);
      r.choose(y);
      r.choose(x);
      assert.deepEqual(r.tiles, next);
      assert.ok(r.past.length <= 5);
    }
    assert.equal(r.joins, 5);
    assert.deepEqual(r.suggestion(), []);
    while (r.past.length) r.undo();
    assert.deepEqual(r.tiles, initial);
    total++;
  }
  assert.equal(total, 720);
});

test('All six unique memories enable the ribbon without writing into the journey', () => {
  const s = fresh();
  for (const lang of ['sk', 'en']) {
    const t = say(lang);
    s.memories = [];
    for (const place of places) {
      assert.ok(!allEchoes(s));
      assert.ok(!previewBand(t, s).includes('data-action="ribbon"'));
      s.memories.push(place);
      assert.equal(motif[place].length, 3);
    }
    const before = structuredClone(s);
    assert.equal(new Set(signs(t)).size, 7);
    assert.ok(allEchoes(s));
    assert.ok(previewBand(t, s).includes('data-action="ribbon"'));
    const r = new Ribbon();
    const beforeTiles = r.tiles.slice();
    for (const n of [null, NaN, '2', -1, 6, 0.5, 2, 2]) r.choose(n);
    assert.deepEqual(r.tiles, beforeTiles);
    assert.equal(r.selected, null);
    assert.doesNotMatch(stitchBoard(t, r), /stitch-save/);
    while (!r.done) for (const n of r.suggestion()) r.choose(n);
    assert.match(stitchBoard(t, r), /stitch-save/);
    assert.deepEqual(s, before);
  }
});

test('Every highlighted route follows the same doors as travel, including earned shortcuts', () => {
  const s = fresh();
  for (const charm of [null, 'copper']) {
    s.charm = charm;
    for (const peak of [false, true])
      for (const glade of [false, true]) {
        s.tones = { ...(peak ? { peak: 'soft' } : {}), ...(glade ? { glade: 'clear' } : {}) };
        const drawing = mapView(s, say('en'));
        const pairs = Array.from(
          drawing.matchAll(/data-from="(\w+)" data-to="(\w+)" data-open="(\w+)"/g)
        ).map((m) => m.slice(1));
        assert.equal(pairs.length, 7);
        for (const [from, to] of pairs) assert.ok(way(from, to) && way(to, from));
        for (const start of places)
          for (const finish of places) {
            s.place = start;
            const path = [start, ...route(s, finish)];
            if (charm) assert.equal(path.at(-1), finish);
            else assert.equal(path.length, 1);
            for (let i = 1; i < path.length; i++) {
              const a = path[i - 1],
                b = path[i];
              assert.ok(
                pairs.some(
                  ([x, y, on]) => on === 'true' && ((x === a && y === b) || (x === b && y === a))
                )
              );
            }
          }
      }
  }
});

test('The ribbon keeps a valid arrangement across visits without crossing into another journey', () => {
  const journey = fresh();
  journey.memories = [...places];
  const sewn = JSON.stringify(places);
  assert.equal(unroll(sewn, journey).done, true);
  const a = new Ribbon();
  a.choose(1);
  a.choose(3);
  assert.deepEqual(unroll(JSON.stringify(a.tiles), journey).tiles, a.tiles);
  for (const raw of [
    null,
    '',
    '{',
    JSON.stringify(['home', 'home', 'home', 'home', 'home', 'home']),
    'x'.repeat(500),
  ]) {
    assert.deepEqual(unroll(raw, journey).tiles, new Ribbon().tiles);
  }
  assert.equal(unroll(sewn, fresh()).done, false);
  assert.equal(unroll(sewn, null).done, false);
});
