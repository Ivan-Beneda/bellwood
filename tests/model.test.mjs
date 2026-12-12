import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fresh,
  places,
  paths,
  spirits,
  endings,
  travel,
  open,
  route,
  nearest,
  spot,
  way,
  objective,
  ground,
  width,
  reach,
  restore,
  include,
  visible,
} from '../src/world.ts';
import { say } from '../src/words.ts';
import { puzzle, hint, turn, rotate, adjacent, solution } from '../src/trials.ts';
import { encounter, epilogue } from '../src/story.ts';

const sk = say('sk'),
  en = say('en');
const roundTrip = (s) => assert.deepEqual(restore(JSON.stringify(s)), s);

function take(line, i = 0) {
  assert.ok(line && line.title && line.body);
  assert.ok(line.choices.length && line.choices.length <= 4);
  const c = line.choices[i];
  assert.ok(c && c.label && !c.locked);
  return c.next();
}
function begin(t, hare, long = false) {
  const s = fresh();
  let line = encounter(s, t, spot('home', 'actor'));
  if (long) line = take(line, 0);
  line = take(line, long ? 0 : 1);
  line = take(line);
  line = take(line);
  line = take(line, Number(hare));
  assert.equal(s.charm, hare ? 'hare' : 'copper');
  assert.equal(take(line), undefined);
  roundTrip(s);
  return s;
}
function walk(s, place) {
  for (const node of route(s, place)) {
    assert.ok(travel(s, node));
    assert.ok(s.x > 0 && s.x < width);
  }
  assert.equal(s.place, place);
}
function solve(k) {
  const limit = k.kind === 'river' ? 9 : k.kind === 'glade' ? 15 : 12;
  for (let i = 0; i < limit; i++) {
    const next = hint(k);
    assert.ok(Number.isInteger(next));
    const result = turn(k, next);
    if (result === 'solved') return;
    assert.ok(['turn', 'verse'].includes(result));
  }
  assert.fail('Unsolved ' + k.kind);
}

test('All doors have unique two-way partners and disjoint interaction radii', () => {
  const s = fresh();
  assert.equal(travel(s, 'river'), false);
  assert.equal(travel(s, 'glade', true), false);
  assert.deepEqual(route(s, 'wood'), []);
  assert.equal(objective(s).spot.who, 'zofa');
  s.charm = 'hare';
  for (const a of places) {
    assert.ok(route(s, a).length || a === 'home');
    const marks = paths[a];
    assert.equal(marks.filter((m) => m.kind === 'memory').length, 1);
    for (const [i, m] of marks.entries()) {
      if (i) assert.ok(m.x - marks[i - 1].x > reach * 2);
      assert.ok(m.x > 0 && m.x < width);
      assert.ok(ground(a, m.x) >= 548 && ground(a, m.x) <= 589);
      if (m.kind !== 'way') continue;
      const back = way(m.to, a);
      assert.ok(back);
      assert.equal(back.requires, m.requires);
      assert.equal(open(s, m), !m.requires);
    }
  }
  walk(s, 'river');
  assert.ok(!travel(s, 'peak'));
  s.tones.peak = 'soft';
  assert.deepEqual(route(s, 'peak'), ['peak']);
  assert.ok(travel(s, 'peak'));
  assert.ok(travel(s, 'home', true));
});
test('Only revealed, uncollected echoes take an interaction slot', () => {
  const s = begin(sk, true);
  const memory = spot('home', 'memory');
  s.x = memory.x;
  assert.ok(!nearest(s));
  include(s.known, 'home');
  assert.equal(nearest(s), memory);
  encounter(s, sk, memory);
  assert.deepEqual(s.memories, ['home']);
  assert.ok(!visible(s, memory));
  assert.ok(!nearest(s));
  s.charm = 'copper';
  walk(s, 'wood');
  assert.ok(visible(s, spot('wood', 'memory')));
  roundTrip(s);
});
test('The sluice solver reaches zero from every state whose sum is a multiple of four', () => {
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++) {
      const start = [a, b, (8 - a - b) % 4];
      const moves = solution(start);
      assert.deepEqual(moves.reduce(rotate, start), [0, 0, 0]);
      for (let i = 0; i < 3; i++) assert.equal(rotate(start, i).reduce((a, b) => a + b) % 4, 0);
    }
  for (const charm of ['hare', 'copper']) {
    const trial = puzzle('river', charm);
    assert.ok(solution(trial.dials).length >= 3);
    assert.equal(turn(trial, 3), 'blocked');
    solve(trial);
  }
});
test('The loom enforces adjacent, ordered, single-use stitches and can suggest a backtrack', () => {
  assert.equal(adjacent(3, 4), false);
  assert.equal(adjacent(1, 5), true);
  const k = puzzle('glade', 'copper');
  assert.equal(turn(k, 3), 'blocked');
  assert.equal(turn(k, 4), 'turn');
  assert.equal(turn(k, 5), 'knot');
  assert.equal(hint(k), 0);
  assert.equal(turn(k, 0), 'undo');
  assert.deepEqual(k.path, [0]);
  for (const charm of ['hare', 'copper']) {
    const trial = puzzle('glade', charm);
    solve(trial);
    assert.equal(new Set(trial.path).size, 16);
    assert.deepEqual(
      trial.path.filter((i) => trial.knots.includes(i)),
      trial.knots
    );
    assert.equal(trial.path.at(-1), trial.knots.at(-1));
  }
});
test('Incorrect pipe notes restart only the current verse', () => {
  const k = puzzle('peak', 'hare');
  for (const note of k.verses[0]) turn(k, note);
  assert.equal(k.verse, 1);
  turn(k, hint(k));
  assert.equal(k.played, 1);
  assert.equal(turn(k, (hint(k) + 1) % 4), 'again');
  assert.equal(k.played, 0);
  assert.equal(k.verse, 1);
  solve(k);
  assert.equal(k.verse, 3);
});
test('A damaged save is ignored before it can affect the map or inject labels', () => {
  const s = begin(en, false);
  for (const v of [null, '', '{}', 'wrong', '0'.repeat(5001)]) assert.equal(restore(v), null);
  for (const patch of [
    { place: '<script>' },
    { x: -1 },
    { x: null },
    { x: width + 4 },
    { known: ['bell'] },
    { gallery: ['quiet', 'quiet'] },
    { memories: ['home', 'home'] },
    { solved: ['peak'] },
    { tones: { river: 'soft' } },
    { tones: { fake: 'clear' } },
    { gifts: ['peak'] },
    { blessed: true },
    { closing: 'road' },
    { charm: 'bad' },
    { visited: null },
  ])
    assert.equal(restore(JSON.stringify({ ...s, ...patch })), null);
  assert.deepEqual(restore(JSON.stringify({ ...s, junk: 'ignore' })), s);
});

const orders = [
  ['river', 'glade', 'peak'],
  ['river', 'peak', 'glade'],
  ['glade', 'river', 'peak'],
  ['glade', 'peak', 'river'],
  ['peak', 'river', 'glade'],
  ['peak', 'glade', 'river'],
];
test('All orders, charms, promise combinations, gifts and hidden endings work in both languages', () => {
  for (const t of [en, sk])
    for (const order of orders)
      for (const hare of [false, true])
        for (let vows = 0; vows < 8; vows++) {
          const s = begin(t, hare, !!(vows & 1));
          for (const id of order) {
            walk(s, id);
            const npc = spot(id, 'actor');
            const door = spot(id, 'trial');
            assert.deepEqual(endings(s), []);
            assert.equal(objective(s).spot, npc);
            assert.equal(take(encounter(s, t, door)), undefined);
            let line = encounter(s, t, npc);
            if (vows % 2) line = take(line, 1);
            assert.equal(take(take(line)), undefined);
            assert.equal(objective(s).spot, door);
            solve(puzzle(id, s.charm));
            include(s.solved, id);
            assert.equal(objective(s).spot, npc);
            const tone = (vows >> spirits.indexOf(id)) & 1;
            assert.equal(take(take(encounter(s, t, npc), tone)), undefined);
            assert.equal(s.tones[id], tone ? 'clear' : 'soft');
            roundTrip(s);
          }
          assert.deepEqual(endings(s), ['tower', 'quiet']);
          const bell = spot('bell', 'bell');
          walk(s, 'bell');
          const offered = encounter(s, t, bell);
          assert.ok(offered.choices[2].locked && offered.choices[3].locked);
          for (const place of places) {
            walk(s, place);
            include(s.known, place);
            assert.equal(take(encounter(s, t, spot(place, 'memory'))), undefined);
            if (['home', 'wood', 'river'].includes(place)) {
              const gift = spot(place, 'gift');
              assert.equal(take(take(encounter(s, t, gift))), undefined);
              assert.ok(s.gifts.includes(gift.spirit));
            }
            roundTrip(s);
          }
          assert.deepEqual(endings(s), ['tower', 'quiet', 'road']);
          walk(s, 'wood');
          assert.equal(take(take(encounter(s, t, spot('wood', 'actor')))), undefined);
          assert.ok(s.blessed);
          walk(s, 'bell');
          assert.deepEqual(endings(s), ['tower', 'quiet', 'round', 'road']);
          for (let i = 0; i < 4; i++) {
            const offer = encounter(s, t, bell);
            const confirm = take(offer, i);
            assert.equal(take(confirm), undefined);
            assert.equal(s.closing, endings(s)[i]);
            assert.ok(epilogue(t, s.closing).length > 85);
            roundTrip(s);
            s.closing = null;
          }
          assert.equal(fresh(s.gallery).gallery.length, 4);
        }
});
