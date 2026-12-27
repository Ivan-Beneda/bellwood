import { type Journey, type Place, places } from './world.ts';
import { type Say, keepsakes, locations } from './words.ts';
import { icon, type Icon } from './icons.ts';

// A gift for the basket mentioned in the meadow memory. It deliberately
// leaves the main progress object, ending eligibility and save format alone.
const threads: Icon[] = ['sun', 'leaf', 'river', 'moon', 'flower', 'mountain', 'star'];
export function signs(t: Say) {
  return [
    t('slnko', 'sun'),
    t('list', 'leaf'),
    t('kvapka', 'drop'),
    t('mesiac', 'moon'),
    t('kvet', 'flower'),
    t('hora', 'mountain'),
    t('hviezda', 'star'),
  ];
}
export const motif: Record<Place, number[]> = {
  home: [0, 3, 7],
  river: [5, 7, 9],
  wood: [7, 3, 5],
  glade: [10, 9, 7],
  peak: [12, 10, 7],
  bell: [5, 2, 0],
};
export const title = (t: Say) => t('Stuha na košík', 'The basket ribbon');
export function allEchoes(s: Journey) {
  return places.every((k) => s.memories.includes(k));
}

export class Ribbon {
  tiles: Place[] = ['glade', 'wood', 'home', 'bell', 'river', 'peak'];
  selected: number | null = null;
  past: [number, number][] = [];
  assist = false;

  get done() {
    return this.tiles.every((k, n) => k === places[n]);
  }
  get joins() {
    return this.tiles.filter(
      (k, i) => i > 0 && places.indexOf(this.tiles[i - 1]) + 1 === places.indexOf(k)
    ).length;
  }
  suggestion() {
    const a = this.tiles.findIndex((k, i) => places[i] !== k);
    return a < 0 ? [] : [a, this.tiles.indexOf(places[a])];
  }
  choose(n: number) {
    if (!Number.isInteger(n) || n < 0 || n >= places.length || this.done) return;
    const a = this.selected;
    if (a === null) {
      this.selected = n;
      return;
    }
    this.selected = null;
    this.assist = false;
    if (a === n) return;
    this.past.push([a, n]);
    [this.tiles[a], this.tiles[n]] = [this.tiles[n], this.tiles[a]];
  }
  undo() {
    this.selected = null;
    this.assist = false;
    const pair = this.past.pop();
    if (!pair) return;
    const [a, b] = pair;
    [this.tiles[a], this.tiles[b]] = [this.tiles[b], this.tiles[a]];
  }
}

// Keep only the permutation. Requiring all six memories means a new journey
// cannot inherit an old ribbon even if one of two storage writes fails.
export function unroll(raw: string | null, journey: Journey | null) {
  const b = new Ribbon();
  if (!raw || raw.length > 120 || !journey || !allEchoes(journey)) return b;
  try {
    const tiles = JSON.parse(raw);
    if (
      Array.isArray(tiles) &&
      tiles.length === places.length &&
      places.every((k) => tiles.includes(k))
    )
      b.tiles = tiles;
  } catch {
    // A damaged ribbon must never replace a good journey.
  }
  return b;
}
export function previewBand(t: Say, s: Journey, done = false) {
  const full = allEchoes(s);
  const next =
    places.find((k) => !s.memories.includes(k) && k === s.place) ??
    places.find((k) => s.visited.includes(k) && !s.memories.includes(k)) ??
    places.find((k) => !s.memories.includes(k));
  return `<section class="band-intro">
    <div class="sample-row" aria-hidden="true">${places.map((k) => (s.memories.includes(k) ? `<canvas width="170" height="170" data-cloth="${k}"></canvas>` : `<i>${icon(k)}</i>`)).join('')}</div>
    <div class="band-preface">
    <div><h3>${title(t)} · ${s.memories.length}/6</h3>
      <p>${done ? t('Stuha visí nad dverami chalupy.', 'Your ribbon hangs above the cottage door.') : full ? t('Všetky kúsky sú tu. Zlož z nich stuhu pre mamu.', 'The pieces are here. Sew a ribbon for Mother.') : t('Každá ozvena ti pridá jeden kúsok výšivky.', 'Each echo adds a patch of embroidery.')}</p>
    </div>
    ${
      full
        ? `<button data-action="ribbon">${icon('glade')}${done ? t('Pozrieť', 'View') : t('Zošiť', 'Stitch')}</button>`
        : next && s.charm
          ? `<button data-action="find-echo" data-place="${next}">${icon('bell')}${locations(t)[next]}</button>`
          : ''
    }
    </div>
  </section>`;
}

function stopName(t: Say, p: Place, idx: number) {
  const n = places.indexOf(p);
  return `${idx + 1} · ${keepsakes(t)[p]} · ${signs(t)[n]} → ${signs(t)[n + 1]}`;
}

export function stitchBoard(t: Say, r: Ribbon) {
  const suggestion = r.assist ? r.suggestion() : [];
  const tip = r.done
    ? t(
        'Mila zavesila stuhu nad dvere. „Kým sa mama vráti s košíkom, nech ju vidí už z kopca.“',
        'Mila tied the ribbon over the door. “Mama will see it from the hill when she brings her basket home.”'
      )
    : suggestion.length
      ? t('Vymeň kúsky', 'Swap pieces') +
        ' ' +
        (suggestion[0] + 1) +
        t(' a ', ' and ') +
        (suggestion[1] + 1) +
        '.'
      : r.selected !== null
        ? keepsakes(t)[r.tiles[r.selected]] +
          ' · ' +
          t('Vyber druhý kúsok.', 'Pick the second patch.')
        : t(
            'Vyber dva kúsky a vymeň ich. Rovnaké značky patria k sebe. Začni slnkom, skonči hviezdou.',
            'Choose two patches to swap. Match the symbols along the edges, from sun to star.'
          );
  const btn = (key: string, name: string, glyph: Icon, block = false) =>
    `<button data-action="${key}" ${block ? 'disabled' : ''}>${icon(glyph)}${name}</button>`;
  return `<section class="ribbon-body" data-complete="${r.done}">
    <div class="legend-line">
       ${icon('sun')}<span>${t('Spojené švy', 'Joined seams')} · ${r.joins}/5</span>${icon('star')}
    </div>
    <div class="patches">
    ${r.tiles
      .map((p, i) => {
        const n = places.indexOf(p),
          before = i ? places.indexOf(r.tiles[i - 1]) === n - 1 : n === 0;
        const after = i < 5 ? places.indexOf(r.tiles[i + 1]) === n + 1 : n === 5;
        const title = stopName(t, p, i);
        return `<button data-action="piece" data-piece="${i}" aria-label="${title}" aria-keyshortcuts="${i + 1}" aria-pressed="${i === r.selected}" class="patch ${suggestion.includes(i) ? 'proposed' : ''}" title="${title}">
        <em>${i + 1}</em>
        <canvas aria-hidden="true" width="204" height="204" data-cloth="${p}"></canvas>
        <span class="ends"><i class="${before ? 'joined' : ''}">${icon(threads[n])}</i><span>↣</span><i class="${after ? 'joined' : ''}">${icon(threads[n + 1])}</i></span>
      </button>`;
      })
      .join('')}
    </div>
    <p id="ribbon-tip" role="status">${tip}</p>
    <div class="stitch-actions">
    ${btn('tune', t('Zahrať', 'Play'), 'play')}
    ${
      !r.done
        ? btn('stitch-undo', t('Späť', 'Undo'), 'back', !r.past.length && r.selected === null) +
          btn('stitch-hint', t('Rada', 'Hint'), 'hint')
        : btn('stitch-save', t('Uložiť PNG', 'Save PNG'), 'download')
    }
    </div>
  </section>`;
}
