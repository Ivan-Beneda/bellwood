import test from 'node:test';
import assert from 'node:assert/strict';
import {
  islands,
  cut,
  plays,
  first,
  follow,
  crossing,
  other,
  atCode,
  finished,
  clue,
  solve,
  direction,
  nextPage,
  restoreTheatre,
  openTheatre,
  finale,
  along,
} from '../src/procession.ts';
import { say } from '../src/words.ts';
import { venues, vignette, finaleTitle, lastLine, ask } from '../src/twelve.ts';
import { fresh } from '../src/world.ts';

// Independent distance oracle. Scan every reachable configuration using sets
// and edge labels. Enumerate shortest distances backwards from every lit house.
function audit(b) {
  function possibilities({ at, lit, spent, moon }) {
    if (at === b.door) return [];
    return b.links.flatMap(({ from, to, kind }, i) => {
      if (from !== at && to !== at) return [];
      const dest = from === at ? to : from;
      if (
        (kind === 'sun' && moon) ||
        (kind === 'moon' && !moon) ||
        (kind === 'ice' && spent.includes(i))
      )
        return [];
      if (dest === b.door && lit.length !== b.lights.length) return [];
      const lights = lit.slice(),
        ice = spent.slice();
      if (b.lights.includes(dest) && !lights.includes(dest)) lights.push(dest);
      if (kind === 'ice') ice.push(i);
      return [
        {
          at: dest,
          lit: lights.sort(),
          spent: ice.sort((a, b) => a - b),
          moon: b.bells.includes(dest) !== moon,
        },
      ];
    });
  }
  const key = (a) => JSON.stringify(a);
  const start = { at: b.start, lit: [], spent: [], moon: b.night };
  const reached = new Map([[key(start), { pos: start, path: '', parents: new Set() }]]);
  const frontier = [];
  let bad = 0;
  for (const entry of reached.values()) {
    const s = follow(b, entry.path),
      p = entry.pos;
    assert.equal(s.at, p.at);
    assert.equal(s.moon, p.moon);
    assert.equal(
      s.lit,
      p.lit.reduce((a, v) => a + 2 ** b.lights.indexOf(v), 0)
    );
    assert.equal(
      s.broken,
      p.spent.reduce((a, v) => a + b.links[v].crack, 0)
    );
    const valid = possibilities(p);
    for (const to of islands)
      assert.equal(
        !!crossing(b, s, to),
        valid.some((a) => a.at === to)
      );
    if (p.at === b.door) {
      entry.distance = 0;
      frontier.push(entry);
    }
    for (const n of valid) {
      if (!reached.has(key(n)))
        reached.set(key(n), { pos: n, path: entry.path + n.at, parents: new Set() });
      reached.get(key(n)).parents.add(entry);
    }
  }
  for (const here of frontier) {
    for (const prev of here.parents) {
      if (prev.distance !== undefined) continue;
      prev.distance = here.distance + 1;
      frontier.push(prev);
    }
  }
  const codes = new Set();
  for (const entry of reached.values()) {
    const s = follow(b, entry.path);
    codes.add(atCode(s));
    if (entry.distance === undefined) {
      bad++;
      if (bad <= 4) {
        const c = clue(b, entry.path);
        assert.ok(c.back >= 1);
        assert.ok(solve(b, follow(b, entry.path.slice(0, -c.back))));
      }
      continue;
    }
    const route = solve(b, s);
    assert.equal(route.length, entry.distance);
    assert.equal(finished(b, follow(b, entry.path + route)), true);
    if (route.length > 0) {
      const hint = clue(b, entry.path);
      assert.equal(hint.back, 0);
      assert.equal(hint.to, route[0]);
    }
  }
  assert.equal(codes.size, reached.size);
  return [reached.size, bad];
}

test('All printed bridges are unambiguous in space, and each map is solvable', () => {
  assert.equal(plays.length, 15);
  for (const b of plays) {
    assert.ok(b.lights.length <= 5);
    const marks = [...b.lights, ...b.bells, b.start, b.door];
    assert.equal(new Set(marks).size, marks.length);
    assert.ok(marks.every((x) => b.pins.includes(x)));
    for (const key of b.pins) {
      const exits = b.links.map((edge) => other(edge, key)).filter(Boolean);
      assert.ok(exits.length);
      assert.equal(new Set(exits.map((n) => direction(key, n))).size, exits.length);
      for (const to of exits) {
        const x = islands.indexOf(key),
          y = islands.indexOf(to);
        assert.ok(
          Math.abs(x - y) === 5 ||
            (Math.abs(x - y) === 1 && Math.floor(x / 5) === Math.floor(y / 5))
        );
      }
    }
    const path = solve(b);
    assert.ok(path.length > 0 && path.length < cut);
    assert.equal(finished(b, follow(b, path)), true);
    assert.equal(follow(b, path + path[0]), null);
    assert.equal(follow(b, 'D'.repeat(cut + 1)), null);
    assert.equal(follow(b, {}), null);
    assert.equal(follow(b, '?'), null);
    assert.deepEqual(follow(b, ''), first(b));
  }
});
test('Every reachable island agrees with an independent reverse-distance map', (ctx) => {
  let nodes = 0,
    stuck = 0;
  for (const b of plays) {
    const [n, bad] = audit(b);
    nodes += n;
    stuck += bad;
  }
  assert.ok(stuck > 0 && nodes > 5000);
  ctx.diagnostic(nodes + ' reachable states, ' + stuck + ' need undo');
});
test('Twelve windows open on each of eight routes, with separate records', () => {
  const t = openTheatre();
  const endings = new Set();
  for (let n = 0; n < 8; n++) {
    const run = openTheatre();
    for (let page = 0; page < 12; page++) {
      assert.equal(nextPage(run), page);
      assert.equal(finale(run), -1);
      const act = Math.floor(page / 4);
      if (page % 4 === 3) {
        assert.equal(along(run, page), -1);
        t.choices[act] = run.choices[act] = n & (4 >> act) ? 'b' : 'a';
      }
      const i = along(run, page);
      const path = solve(plays[i]);
      t.pages[i] = run.pages[i] = { draft: path, best: path };
      t.focus = run.focus = i;
      assert.deepEqual(restoreTheatre(JSON.stringify(run)), run);
    }
    assert.equal(finale(run), n);
    assert.equal(finale(t), n);
    t.shows |= 1 << n;
    endings.add(finale(t));
  }
  assert.equal(endings.size, 8);
  assert.equal(t.shows, 255);
  assert.deepEqual(restoreTheatre(JSON.stringify(t)), t);
});
test('A damaged page cannot invalidate the previous theatre or the other tale', () => {
  const t = openTheatre();
  const success = solve(plays[0]);
  t.pages[0] = { draft: success, best: success };
  t.pages[1] = { draft: 'FG', best: 'a made-up score' };
  t.pages[7] = { draft: ['C'], best: 123 };
  t.choices = ['a', null, 'A'];
  t.focus = 99;
  t.shows = -1;
  const r = restoreTheatre(JSON.stringify(t));
  assert.deepEqual(r.pages[0], t.pages[0]);
  assert.deepEqual(r.pages[1], { draft: 'FG', best: '' });
  assert.deepEqual(r.pages[7], { draft: '', best: '' });
  assert.equal(nextPage(r), 1);
  assert.equal(r.focus, 0);
  assert.equal(r.shows, 0);
  assert.deepEqual(r.choices, [null, null, null]);
  for (const raw of [null, '', '{', JSON.stringify(fresh()), 'x'.repeat(10000)])
    assert.deepEqual(restoreTheatre(raw), openTheatre());
});
test('Every audience sees the same choices and each keeper recognises both promises', () => {
  for (const lang of ['sk', 'en']) {
    const t = say(lang);
    assert.equal(new Set(venues(t)).size, 15);
    assert.equal(new Set(plays.map((_, i) => vignette(t, i))).size, 15);
    const n = Array.from({ length: 8 }, (_, i) => i);
    assert.equal(new Set(n.map((i) => lastLine(t, i))).size, 8);
    assert.equal(new Set(n.map((i) => finaleTitle(t, i))).size, 8);
    for (const [act, key] of ['river', 'glade', 'peak'].entries()) {
      const s = fresh();
      const scenes = ['soft', 'clear', undefined].map((v) => {
        s.tones[key] = v;
        return ask(t, s, act);
      });
      assert.equal(new Set(scenes).size, 3);
    }
  }
});
