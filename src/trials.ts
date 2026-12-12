import { type Spirit, type Charm } from './world.ts';

export interface Sluice {
  kind: 'river';
  dials: number[];
  moves: number;
}
export interface Loom {
  kind: 'glade';
  path: number[];
  knots: number[];
}
export interface Pipes {
  kind: 'peak';
  verses: number[][];
  verse: number;
  played: number;
}
export type Trial = Sluice | Loom | Pipes;
export type Move = 'turn' | 'undo' | 'verse' | 'again' | 'blocked' | 'knot' | 'early' | 'solved';

export function puzzle(id: Spirit, charm: Charm | null): Trial {
  const alternate = charm === 'hare';
  if (id === 'river') return { kind: id, dials: alternate ? [3, 3, 2] : [1, 1, 2], moves: 0 };
  if (id === 'glade') return { kind: id, path: [0], knots: alternate ? [8, 5, 14, 3] : [2, 5, 11, 12] };
  return {
    kind: id,
    verse: 0,
    played: 0,
    verses: alternate
      ? [
          [1, 3, 2],
          [1, 2, 0, 1],
          [3, 2, 1, 0, 1],
        ]
      : [
          [0, 2, 1],
          [0, 2, 3, 1],
          [2, 0, 1, 3, 2],
        ],
  };
}

// A quarter turn advances one gate and winds its neighbour back by the same amount.
// The sum modulo four is invariant. The two starting positions are reachable from zero.
export function rotate(dials: number[], i: number) {
  return dials.map((v, j) => (v + (j === i ? 1 : j === (i + 1) % 3 ? 3 : 0)) % 4);
}
export function solution(dials: number[]) {
  const queue = [{ state: dials, turns: [] as number[] }];
  const seen = new Set([dials.join('')]);
  for (const { state, turns } of queue) {
    if (state.every((v) => !v)) return turns;
    for (let i = 0; i < 3; i++) {
      const next = rotate(state, i);
      if (seen.has(next.join(''))) continue;
      seen.add(next.join(''));
      queue.push({ state: next, turns: [...turns, i] });
    }
  }
  return [];
}

export function adjacent(a: number, b: number) {
  return (
    b >= 0 &&
    b < 16 &&
    Math.abs((a % 4) - (b % 4)) + Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) === 1
  );
}
function weaveCheck(loom: Loom, i: number): Move {
  const { path, knots } = loom;
  if (path.length > 1 && path.at(-2) === i) return 'undo';
  if (!adjacent(path.at(-1)!, i) || path.includes(i)) return 'blocked';
  if (knots.includes(i) && knots.find((k) => !path.includes(k)) !== i) return 'knot';
  if (i === knots.at(-1) && path.length !== 15) return 'early';
  return path.length === 15 ? 'solved' : 'turn';
}
// Search only the unfinished part of the player's weave. A dead end suggests undo.
function firstStep(loom: Loom): number | undefined {
  const last = loom.path.at(-1)!;
  for (const next of [last + 1, last + 4, last - 1, last - 4]) {
    const ok = weaveCheck(loom, next);
    if (ok === 'solved') return next;
    if (ok !== 'turn') continue;
    if (firstStep({ ...loom, path: [...loom.path, next] }) !== undefined) return next;
  }
}
export function hint(trial: Trial) {
  if (trial.kind === 'river') return solution(trial.dials)[0];
  if (trial.kind === 'peak') return trial.verses[trial.verse]?.[trial.played];
  return firstStep(trial) ?? trial.path.at(-2);
}
export function turn(trial: Trial, i: number): Move {
  if (!Number.isInteger(i) || i < 0) return 'blocked';
  if (trial.kind === 'river') {
    if (i >= 3) return 'blocked';
    trial.dials = rotate(trial.dials, i);
    trial.moves++;
    return trial.dials.every((v) => v === 0) ? 'solved' : 'turn';
  }
  if (trial.kind === 'glade') {
    const move = weaveCheck(trial, i);
    if (move === 'undo') trial.path.pop();
    if (move === 'turn' || move === 'solved') trial.path.push(i);
    return move;
  }
  const verse = trial.verses[trial.verse];
  if (!verse || i > 3) return 'blocked';
  if (i !== verse[trial.played]) {
    trial.played = 0;
    return 'again';
  }
  trial.played++;
  if (trial.played < verse.length) return 'turn';
  trial.played = 0;
  trial.verse++;
  return trial.verse === trial.verses.length ? 'solved' : 'verse';
}
