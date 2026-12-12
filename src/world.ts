// Coordinates are measured along each walking path, in units of a 720-high scene.
export const places = ['home', 'river', 'wood', 'glade', 'peak', 'bell'] as const;
export type Place = (typeof places)[number];
export const spirits = ['river', 'glade', 'peak'] as const;
export type Spirit = (typeof spirits)[number];
export const finales = ['tower', 'quiet', 'round', 'road'] as const;
export type Ending = (typeof finales)[number];
export type Charm = 'copper' | 'hare';
export type Tone = 'soft' | 'clear';
export type Actor = 'mila' | 'zofa' | 'simon' | 'ruza' | 'juro' | 'stag';
export const width = 2800;
export const reach = 128;
export const actors = { river: 'simon', glade: 'ruza', peak: 'juro' } as const;

export type Mark =
  | { kind: 'way'; to: Place; requires?: Spirit }
  | { kind: 'actor'; who: Actor }
  | { kind: 'trial'; spirit: Spirit }
  | { kind: 'gift'; spirit: Spirit }
  | { kind: 'memory' }
  | { kind: 'bell' }
  | { kind: 'plaque' };
export type Spot = Mark & { x: number };
export const paths: Record<Place, Spot[]> = {
  home: [
    { x: 165, kind: 'way', to: 'river' },
    { x: 540, kind: 'gift', spirit: 'glade' },
    { x: 920, kind: 'way', to: 'bell' },
    { x: 1550, kind: 'actor', who: 'zofa' },
    { x: 2110, kind: 'memory' },
    { x: 2635, kind: 'way', to: 'wood' },
  ],
  river: [
    { x: 165, kind: 'way', to: 'peak', requires: 'peak' },
    { x: 535, kind: 'gift', spirit: 'peak' },
    { x: 1040, kind: 'trial', spirit: 'river' },
    { x: 1580, kind: 'actor', who: 'simon' },
    { x: 2100, kind: 'memory' },
    { x: 2635, kind: 'way', to: 'home' },
  ],
  wood: [
    { x: 165, kind: 'way', to: 'home' },
    { x: 630, kind: 'memory' },
    { x: 1100, kind: 'actor', who: 'stag' },
    { x: 1580, kind: 'way', to: 'glade' },
    { x: 2050, kind: 'gift', spirit: 'river' },
    { x: 2635, kind: 'way', to: 'peak' },
  ],
  glade: [
    { x: 165, kind: 'way', to: 'wood' },
    { x: 720, kind: 'memory' },
    { x: 1230, kind: 'actor', who: 'ruza' },
    { x: 1770, kind: 'trial', spirit: 'glade' },
    { x: 2635, kind: 'way', to: 'bell', requires: 'glade' },
  ],
  peak: [
    { x: 165, kind: 'way', to: 'wood' },
    { x: 790, kind: 'actor', who: 'juro' },
    { x: 1390, kind: 'trial', spirit: 'peak' },
    { x: 2000, kind: 'memory' },
    { x: 2635, kind: 'way', to: 'river', requires: 'peak' },
  ],
  bell: [
    { x: 165, kind: 'way', to: 'home' },
    { x: 730, kind: 'memory' },
    { x: 1370, kind: 'bell' },
    { x: 2000, kind: 'plaque' },
    { x: 2635, kind: 'way', to: 'glade', requires: 'glade' },
  ],
};
export const seeds: Record<Place, number> = {
  home: 491,
  river: 89,
  wood: 151,
  glade: 94,
  peak: 381,
  bell: 204,
};
export function ground(place: Place, x: number) {
  if (place === 'bell') return 571;
  const phase = seeds[place];
  return 569 + 13 * Math.sin(x / 239 + phase) + 6 * Math.sin(x / 114 + phase * 0.6);
}
export function spot(place: Place, kind: Spot['kind']) {
  return paths[place].find((mark) => mark.kind === kind)!;
}
export function way(place: Place, to: Place) {
  return paths[place].find((mark) => mark.kind === 'way' && mark.to === to);
}
export function clamp(n: number, low: number, high: number) {
  return Math.max(low, Math.min(high, n));
}

export interface Journey {
  place: Place;
  x: number;
  facing: number;
  charm: Charm | null;
  visited: Place[];
  met: Actor[];
  solved: Spirit[];
  tones: Partial<Record<Spirit, Tone>>;
  gifts: Spirit[];
  memories: Place[];
  known: Place[];
  blessed: boolean;
  gallery: Ending[];
  closing: Ending | null;
  readPlaque: boolean;
}
export function fresh(gallery: Ending[] = []): Journey {
  return {
    place: 'home',
    x: 1320,
    facing: 1,
    charm: null,
    visited: ['home'],
    met: [],
    solved: [],
    tones: {},
    gifts: [],
    memories: [],
    known: [],
    blessed: false,
    gallery: [...gallery],
    closing: null,
    readPlaque: false,
  };
}
export function count(s: Journey) {
  return spirits.filter((id) => !!s.tones[id]).length;
}
export function endings(s: Journey) {
  if (count(s) < 3) return [];
  return finales.filter(
    (e) => (e !== 'round' || s.blessed) && (e !== 'road' || s.memories.length === places.length)
  );
}
export function include<T>(items: T[], value: T) {
  if (!items.includes(value)) items.push(value);
}
export function visible(s: Journey, mark: Spot) {
  return (
    mark.kind !== 'memory' ||
    (!s.memories.includes(s.place) && (s.known.includes(s.place) || s.charm === 'copper'))
  );
}
export function open(s: Journey, mark: Spot) {
  return mark.kind === 'way' && !!s.charm && (!mark.requires || !!s.tones[mark.requires]);
}
export function nearest(s: Journey): Spot | undefined {
  return paths[s.place].find((m) => visible(s, m) && Math.abs(m.x - s.x) <= reach);
}
export function travel(s: Journey, to: Place, byMap = false) {
  const door = way(s.place, to);
  if (byMap ? !s.visited.includes(to) : !door || !open(s, door)) return false;
  const entry = byMap ? null : way(to, s.place);
  const arrival = { home: 1320, river: 1385, wood: 897, glade: 1030, peak: 994, bell: 1150 };
  s.x = entry ? entry.x + (entry.x < width / 2 ? 185 : -185) : arrival[to];
  s.facing = s.x > width / 2 ? -1 : 1;
  s.place = to;
  include(s.visited, to);
  return true;
}
// Breadth-first hints follow the doors that this journey has actually opened.
export function route(s: Journey, to: Place) {
  if (to === s.place) return [];
  const queue: Place[][] = [[s.place]];
  const seen = new Set([s.place]);
  for (const path of queue) {
    for (const m of paths[path.at(-1)!]) {
      if (m.kind !== 'way' || !open(s, m) || seen.has(m.to)) continue;
      const next = [...path, m.to];
      if (m.to === to) return next.slice(1);
      seen.add(m.to);
      queue.push(next);
    }
  }
  return [];
}

export function objective(s: Journey, pin?: Place): { at: Place; spot: Spot } {
  const here = s.place;
  if (!s.charm) return { at: 'home', spot: spot('home', 'actor') };
  let at: Place = pin || here;
  if (!pin) {
    if (count(s) === 3) at = 'bell';
    else if (!spirits.some((k) => k === here && !s.tones[k])) {
      const possible = spirits.filter((k) => !s.tones[k]);
      at = possible.sort((a, b) => route(s, a).length - route(s, b).length)[0];
    }
  }
  if (at !== here) {
    const next = route(s, at)[0];
    const exit = way(here, next);
    if (exit) return { at, spot: exit };
  }
  if (here === 'bell') return { at, spot: spot(here, 'bell') };
  if (here === 'river' || here === 'peak' || here === 'glade') {
    if (s.met.includes(actors[here]) && !s.solved.includes(here)) {
      return { at, spot: spot(here, 'trial') };
    }
  }
  return { at, spot: spot(here, 'actor') };
}

// A damaged or incompatible browser save must not feed unchecked data to the UI.
export function restore(raw: string | null): Journey | null {
  if (!raw || raw.length > 5000) return null;
  try {
    const s = JSON.parse(raw);
    function valid(list: unknown, options: readonly string[]) {
      return (
        Array.isArray(list) &&
        list.length <= options.length &&
        new Set(list).size === list.length &&
        list.every((v) => options.includes(v))
      );
    }
    if (
      !s ||
      !places.includes(s.place) ||
      !Number.isFinite(s.x) ||
      s.x < 0 ||
      s.x > width ||
      ![-1, 1].includes(s.facing) ||
      ![null, 'hare', 'copper'].includes(s.charm) ||
      !valid(s.visited, places) ||
      !s.visited.includes('home') ||
      !s.visited.includes(s.place) ||
      !valid(s.met, ['zofa', 'stag', ...Object.values(actors)]) ||
      !valid(s.solved, spirits) ||
      !valid(s.gifts, spirits) ||
      !valid(s.memories, s.visited) ||
      !valid(s.known, s.visited) ||
      !valid(s.gallery, finales) ||
      typeof s.blessed !== 'boolean' ||
      typeof s.readPlaque !== 'boolean' ||
      (s.blessed && s.gifts.length !== 3) ||
      (!s.charm && s.visited.length !== 1) ||
      !s.tones ||
      typeof s.tones !== 'object' ||
      Array.isArray(s.tones) ||
      !valid(Object.keys(s.tones), s.solved) ||
      spirits.some(
        (k) =>
          (s.solved.includes(k) && !s.met.includes(actors[k])) ||
          (k in s.tones && !['soft', 'clear'].includes(s.tones[k])) ||
          (s.gifts.includes(k) && !s.tones[k])
      ) ||
      (s.closing !== null && (!endings(s).includes(s.closing) || !s.gallery.includes(s.closing)))
    ) {
      return null;
    }
    return Object.fromEntries(Object.keys(fresh()).map((k) => [k, s[k]])) as unknown as Journey;
  } catch {
    return null;
  }
}
