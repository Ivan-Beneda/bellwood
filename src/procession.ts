// The folk theatre uses a five by three arrangement of paper islands. Names are
// also useful as stable, language independent marks in a local progress record.
//
//       A  B  C  D  E
//       F  G  H  I  J
//       K  L  M  N  O
//
// A thread is ordinary, ~ is thin ice, + needs the sun, - needs the moon.
// Entering a bell island swaps the lit emblem. Ice breaks *after* crossing it.
export const islands = 'ABCDEFGHIJKLMNO';
export const stride = 5;
export const chapters = 3;
export const pages = chapters * 4;
export const cut = 128;
export type Material = 'path' | 'ice' | 'sun' | 'moon';
export type Direction = 'left' | 'right' | 'up' | 'down';
export type Branch = 'a' | 'b';
export type Needle = {
  from: string;
  to: string;
  kind: Material;
  crack: number;
};
export interface Play {
  start: string;
  door: string;
  lights: string;
  bells: string;
  pins: string[];
  links: Needle[];
  night: boolean;
}
export interface Step {
  at: string;
  lit: number;
  broken: number;
  moon: boolean;
}
export interface Page {
  draft: string;
  best: string;
}
export interface Theatre {
  focus: number;
  pages: Page[];
  choices: (Branch | null)[];
  shows: number;
}
function set(
  start: string,
  door: string,
  lights: string,
  bells: string,
  threads: string,
  night = false
): Play {
  let mask = 1;
  const pins = new Set<string>();
  const links = threads.split(' ').map((line): Needle => {
    const from = line[0],
      to = line.at(-1)!;
    pins.add(from);
    pins.add(to);
    const kind =
      line[1] === '~' ? 'ice' : line[1] === '+' ? 'sun' : line[1] === '-' ? 'moon' : 'path';
    const crack = kind === 'ice' ? mask : 0;
    if (crack) mask *= 2;
    return { from, to, kind, crack };
  });
  return { start, door, lights, bells, links, pins: Array.from(pins).sort(), night };
}

export const plays = [
  // Water. First learn to pick up a spark, then to make a one-way crossing.
  set('F', 'J', 'BI', '', 'FG GB BC CH HI IJ GH'),
  set('K', 'E', 'FLD', '', 'KF FG GB BC C~H HI ID DE GL LM M~H'),
  set('A', 'O', 'KCN', '', 'AB BC A~F FG FK KL L~G G~H CH HI I~N NO HM MN'),
  set('K', 'J', 'ABMH', '', 'K~F FG FA AB BG B~C CD D~I IJ GH H~I HM ML L~K'),
  set('E', 'A', 'OGMK', '', 'E~J J~O ON NM M~L LK KF FG GL G~H HI IJ H~C CB BA BG'),
  // Thread. A bell swaps which ribbons can be crossed. The other ones stay in view.
  set('K', 'J', 'BDI', 'GM', 'KF FG GB BC C-D DI I+J IN NM'),
  set('E', 'K', 'OINA', 'DH', 'ED DC C-B BA AF FG FK GL LM MN NI EJ JO ON J-I IH HC HG G~B', true),
  set('A', 'M', 'ENFB', 'CI', 'AB BC CD D-E EJ JI IN N+M ML LK KF FG G+H HI H-C GL G~B'),
  set('J', 'K', 'EAMF', 'BH', 'JE ED DC CB BA AF F-K FG G+B GL L~M MN N-I IJ HI H~G HC'),
  set('K', 'E', 'FCOM', 'IG', 'KF FA AB BC C-H HG GL L~K LM M~N N+I IH I+D DE EJ J+O ON G~B', true),
  // Wind. Broken ice stays broken even when a bell changes the light.
  set('M', 'C', 'AEOK', 'GLJ', 'ML L~K KF FA AB BG G~F GH H+C HI I~J J-E ED D+C D-I IN N~O OJ H~M'),
  set(
    'D',
    'F',
    'EOAK',
    'JLB',
    'DE EJ J-O O~N NI ID IH HC C~B BA AF K+F KL LG G~H HM M-L G+B',
    true
  ),
  set(
    'B',
    'J',
    'EANMK',
    'CGL',
    'BA A~F FG G+H HI I~D DC C-B D-E EJ I-J IN N~M ML L-K KF LG H-C H~M'
  ),
  set(
    'F',
    'D',
    'AMOKB',
    'HNG',
    'FA A-B BG G~F F~K K-L L+G L~M M+H HC C~B C+D I-D IH IN NO O~J J~I MN',
    true
  ),
  set(
    'O',
    'K',
    'AFECM',
    'BIN',
    'O~N N~M M-L LK L~G GF F+A AB B-C CD D~E EJ J~I I+N IH H~M G+H G~B I+D'
  ),
];

export const first = (board: Play): Step => ({
  at: board.start,
  lit: 0,
  broken: 0,
  moon: board.night,
});
export const total = (board: Play) => (1 << board.lights.length) - 1;
export const finished = (board: Play, step: Step) =>
  step.at === board.door && step.lit === total(board);
export const litCount = (step: Step) => step.lit.toString(2).split('1').length - 1;
export function direction(from: string, to: string): Direction {
  const d = islands.indexOf(to) - islands.indexOf(from);
  return d === 1 ? 'right' : d === -1 ? 'left' : d > 0 ? 'down' : 'up';
}
export function other(n: Needle, from: string) {
  return n.from === from ? n.to : n.to === from ? n.from : '';
}
export function connection(board: Play, step: Step, next: string) {
  return board.links.find((n) => other(n, step.at) === next);
}
export function breakReason(board: Play, step: Step, n: Needle) {
  if (n.crack & step.broken) return 'ice';
  if (n.kind === 'moon' && !step.moon) return 'moon';
  if (n.kind === 'sun' && step.moon) return 'sun';
  if (other(n, step.at) === board.door && step.lit !== total(board)) return 'door';
}
export function crossing(board: Play, step: Step, to: string): Step | null {
  if (!to || finished(board, step)) return null;
  const n = connection(board, step, to);
  if (!n || breakReason(board, step, n)) return null;
  const bit = board.lights.indexOf(to);
  return {
    at: to,
    lit: bit < 0 ? step.lit : step.lit | (1 << bit),
    broken: step.broken | n.crack,
    moon: board.bells.includes(to) ? !step.moon : step.moon,
  };
}
// Restoring a saved path replays every crossing. A stored result is never trusted.
export function follow(board: Play, path: string): Step | null {
  if (typeof path !== 'string' || path.length > cut) return null;
  let state = first(board);
  for (const pin of path) {
    const next = crossing(board, state, pin);
    if (!next) return null;
    state = next;
  }
  return state;
}
export function atCode(step: Step) {
  return ((step.broken * 32 + step.lit) * 2 + Number(step.moon)) * 16 + islands.indexOf(step.at);
}
export function solve(board: Play, from = first(board)): string | null {
  const seen = new Set([atCode(from)]);
  const q = [{ step: from, tail: '' }];
  for (const { step, tail } of q) {
    if (finished(board, step)) return tail;
    for (const edge of board.links) {
      const pin = other(edge, step.at);
      if (!pin) continue;
      const next = crossing(board, step, pin);
      if (next && !seen.has(atCode(next))) {
        seen.add(atCode(next));
        q.push({ step: next, tail: tail + pin });
      }
    }
  }
  return null;
}
export function clue(board: Play, draft: string) {
  for (let k = draft.length; k >= 0; k--) {
    const step = follow(board, draft.slice(0, k));
    if (!step) continue;
    const tail = solve(board, step);
    if (tail !== null && k + tail.length <= cut) {
      return { back: draft.length - k, to: tail[0] || '', left: tail.length };
    }
  }
  throw Error('A printed scene has no exit.');
}

export const actOf = (i: number) => Math.floor(i / 5);
export const pageOf = (i: number) => actOf(i) * 4 + Math.min(i % 5, 3);
export const routeOf = (i: number) => (i % 5 === 3 ? 'a' : 'b');
export function along(t: Theatre, page: number) {
  const act = Math.floor(page / 4);
  const local = page % 4;
  if (local < 3) return act * 5 + local;
  const branch = t.choices[act];
  return !branch ? -1 : act * 5 + (branch === 'a' ? 3 : 4);
}
export function played(t: Theatre, page: number) {
  const i = along(t, page);
  return i === -1 ? false : !!t.pages[i].best;
}
export function nextPage(t: Theatre) {
  for (let page = 0; page < pages; page++) if (!played(t, page)) return page;
  return pages;
}
export function openTheatre(): Theatre {
  return {
    focus: 0,
    pages: plays.map(() => ({ best: '', draft: '' })),
    choices: [null, null, null],
    shows: 0,
  };
}
export function finale(t: Theatre) {
  if (nextPage(t) < pages) return -1;
  return t.choices.reduce<number>((v, c) => 2 * v + Number(c === 'b'), 0);
}
export function restoreTheatre(raw: string | null): Theatre {
  const t = openTheatre();
  if (!raw || raw.length > 9600) return t;
  try {
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved?.pages) || saved.pages.length !== plays.length) return t;
    for (let i = 0; i < plays.length; i++) {
      const board = plays[i],
        rec = saved.pages[i];
      if (!rec) continue;
      const a = follow(board, rec.draft),
        b = follow(board, rec.best);
      if (a) t.pages[i].draft = rec.draft;
      if (b && finished(board, b)) t.pages[i].best = rec.best;
    }
    for (let a = 0; a < chapters; a++) {
      const v = saved.choices?.[a];
      if ((v === 'a' || v === 'b') && t.pages[a * 5 + 2].best) t.choices[a] = v;
    }
    const focus = saved.focus;
    if (
      Number.isInteger(focus) &&
      plays[focus] &&
      pageOf(focus) <= nextPage(t) &&
      along(t, pageOf(focus)) === focus
    )
      t.focus = focus;
    if (Number.isInteger(saved.shows) && saved.shows >= 0 && saved.shows <= 255)
      t.shows = saved.shows;
    return t;
  } catch {
    return openTheatre();
  }
}
