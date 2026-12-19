import { type Journey, type Place, places, route, way, open, objective } from './world.ts';
import { type Say, locations, voiceTask } from './words.ts';
import { icon, type Icon } from './icons.ts';

const points: Record<Place, [number, number, Icon]> = {
  home: [27, 46, 'home'],
  river: [15, 15, 'river'],
  wood: [60, 42, 'wood'],
  glade: [82, 76, 'flower'],
  peak: [80, 15, 'mountain'],
  bell: [36, 75, 'bell'],
};
const hills = [
  [146, 25],
  [160, 32],
  [172, 15],
  [256, 117],
  [235, 124],
  [263, 130],
  [34, 71],
  [21, 83],
  [13, 63],
];
const pines = [
  [88, 25],
  [99, 32],
  [104, 17],
  [113, 32],
  [130, 53],
  [144, 81],
  [125, 95],
  [138, 97],
  [192, 57],
  [206, 54],
  [222, 64],
  [246, 82],
  [254, 86],
  [267, 77],
  [257, 70],
  [52, 119],
  [35, 143],
  [62, 131],
  [18, 120],
  [67, 146],
  [74, 127],
  [144, 145],
  [236, 155],
];

// A path in the drawing corresponds to exactly one physical pair of exits.
// Available routes are always derived from the journey, including shortcuts.
const roads: [Place, Place, string][] = [
  ['river', 'home', 'M45 24Q7 46 81 74'],
  ['home', 'wood', 'M81 74Q112 20 180 67'],
  ['home', 'bell', 'M81 74Q104 96 108 120'],
  ['wood', 'peak', 'M180 67Q217 55 240 24'],
  ['wood', 'glade', 'M180 67Q187 111 246 122'],
  ['river', 'peak', 'M45 24Q145 37 240 24'],
  ['bell', 'glade', 'M108 120C164 108 190 156 246 122'],
];
function mapPaper(s: Journey) {
  const brown = '#804023';
  const lines = roads.map(([a, b, d]) => {
    const active = open(s, way(a, b)!);
    return `<path d="${d}" fill="none" stroke="#ffe0a6" stroke-width="3.5" opacity=".58"/>
      <path d="${d}" class="road" data-from="${a}" data-to="${b}" data-open="${active}" fill="none" stroke-linecap="round"/>`;
  });
  return `<svg class="map-paper" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#98613c" opacity=".23">
      <path d="M-20 13L16 39L22 45L5 118L-19 122M-4 143Q42 105 85 146L101 177M74-17Q55 43 108 54T163 12L222-5M245-21L281 81M332 55Q257 83 288 160M132 177Q183 120 253 166"/>
      <path d="M-20 5L28 36L31 52L11 126M-9 135Q52 96 92 141L111 172M86-16Q70 36 109 44T161 4L190-6M230-22L275 83M316 46Q241 72 286 173M126 174Q179 104 258 158"/>
    </g>
    <path d="M24-8C13 31 71 8 52 41Q45 57 70 66T92 98Q83 131 166 157L177 167" fill="none" stroke="#567e78" stroke-width="5.6" opacity=".72"/>
    <path d="M21-8C10 31 68 8 49 41Q42 57 67 66T89 98Q80 131 163 157" fill="none" stroke="#edce8f" stroke-width="1.5"/>
    <g fill="#385a50" opacity=".68">${pines.map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0-9L-4-3H-2L-5 1H-3L-7 6H-1V9H1V6H7L3 1H5L2-3H4Z"/>`).join('')}</g>
    <g fill="#a16b41" opacity=".57">${hills.map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-17 8L0-10L17 8L1 3L-4 7L-10 6Z"/><path fill="#f3d9a1" d="M-7 0L0-8L7 0L1-2L-1 0L-3-3Z"/></g>`).join('')}</g>
    <g fill="#834427" opacity=".82">
      <path d="M37 87L53 72L69 87H64V98H43V87Z M109 54L120 42L131 54H129V63H112V54Z"/>
      <path fill="#f3d9a1" d="M47 88H51V93H47Z M56 88H60V93H56Z M115 55H119V59H115Z M122 55H126V59H122Z"/>
    </g>
    ${lines.join('')}
    <g stroke="#854029" stroke-width="1" fill="none" opacity=".8">
      <path d="M2 14V2H17M283 2H298V14M2 146V158H17 M283 158H298V146"/>
      <path d="M7 2L2 7L7 12L12 7Z M293 2L298 7L293 12L288 7Z M7 158L2 153L7 148L12 153Z M293 158L298 153L293 148L288 153Z"/>
    </g>
    <g transform="translate(282 19)" stroke="${brown}" opacity=".71">
      <circle r="11" fill="none"/><path fill="${brown}" d="M-2-2L0-14L2-2L10 0L2 2L0 14L-2 2L-10 0Z"/>
    </g></svg>`;
}

export function mapView(s: Journey, t: Say, destination?: Place) {
  const names = locations(t);
  const target = destination ?? objective(s).at;
  return `<div class="paper">${mapPaper(s)}${places
    .map((k) => {
      const [x, y, glyph] = points[k];
      const current = s.place === k,
        visited = s.visited.includes(k);
      const status = current
        ? t('Tu stojíš', 'You are here')
        : visited
          ? t('Presunúť sa', 'Travel')
          : t('Ukázať smer', 'Show the way');
      return `<button data-action="map-go" data-place="${k}" title="${status}" aria-label="${status} · ${names[k]}"
      class="map-place ${current ? 'current' : visited ? 'seen' : ''}" style="left:${x}%;top:${y}%">
      <span>${icon(glyph)}${s.memories.includes(k) ? '<i class="map-memory">' + icon('memory') + '</i>' : ''}</span><b>${names[k]}</b></button>`;
    })
    .join('')}</div>
  <div class="map-key">
    <span><i class="here"></i>${t('Tu stojíš', 'You are here')}</span>
    <span><i class="there"></i>${t('Rýchly presun', 'Fast travel')}</span>
    <span><i></i>${t('Ukázať smer', 'Show the way')}</span>
  </div>
  <div class="itinerary">
    <select id="where" aria-label="${t('Náhľad cesty', 'Preview route')}">
      ${places.map((k) => `<option value="${k}" ${target === k ? 'selected' : ''}>${names[k]}</option>`).join('')}
    </select>
    <div><p id="crossing" aria-live="polite"></p><p id="destination"></p></div>
    <button id="take-path" data-action="map-go" data-place="${target}"></button>
  </div>`;
}

function purpose(s: Journey, t: Say, k: Place) {
  if (!s.charm)
    return t('Najprv oslov starú mamu pri drevenici.', 'Talk to Grandmother by the cottage first.');
  if (k === 'home') return t('Žofa čaká pri drevenici.', 'Žofa is waiting by the cottage.');
  if (k === 'wood')
    return s.blessed
      ? t('Jeleň ti daroval dych lesa.', 'The stag gave you the breath of the forest.')
      : t('Pri javore nájdeš bieleho jeleňa.', 'Look for the white stag by the maple.');
  if (k === 'bell')
    return t('Pod zvonom si prečítaj odkaz.', 'Read the inscription beneath the bell.');
  return voiceTask(t, s, k);
}

export function previewRoute(root: HTMLElement, s: Journey, t: Say, place?: Place) {
  const select = root.querySelector<HTMLSelectElement>('#where');
  if (!select) return;
  if (place) select.value = place;
  const to = select.value as Place;
  if (!places.includes(to)) return;
  const trail = [s.place, ...route(s, to)];
  for (const node of root.querySelectorAll<SVGPathElement>('.road')) {
    const { from, to } = node.dataset;
    const picked = trail.some(
      (v, i) =>
        i > 0 && ((trail[i - 1] === from && v === to) || (trail[i - 1] === to && v === from))
    );
    node.classList.toggle('picked', picked);
  }
  for (const node of root.querySelectorAll<HTMLElement>('.map-place')) {
    node.classList.toggle('pointed', node.dataset.place === to);
  }
  const go = root.querySelector<HTMLButtonElement>('#take-path')!;
  const here = to === s.place,
    fast = s.visited.includes(to);
  go.dataset.place = to;
  go.disabled = !s.charm && !here;
  go.textContent = here
    ? t('Späť', 'Back')
    : fast
      ? t('Presun', 'Travel')
      : t('Ukázať smer', 'Show the way');
  const label = locations(t);
  root.querySelector('#crossing')!.textContent = trail.map((x) => label[x]).join(' → ');
  root.querySelector('#destination')!.textContent = purpose(s, t, to);
}
