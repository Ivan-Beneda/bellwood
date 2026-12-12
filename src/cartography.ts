import { type Journey, type Place, places } from './world.ts';
import { type Say, locations } from './words.ts';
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

function mapPaper(s: Journey) {
  const edge = '#a95735',
    brown = '#804023';
  const lines = [
    ['M45 24Q7 46 81 74', true],
    ['M81 74Q112 20 180 67', true],
    ['M81 74Q104 96 108 120', true],
    ['M180 67Q217 55 240 24', true],
    ['M180 67Q187 111 246 122', true],
    ['M45 24Q145 37 240 24', !!s.tones.peak],
    ['M108 120C164 108 190 156 246 122', !!s.tones.glade],
  ] as const;
  return `<svg class="map-paper" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#98613c" opacity=".23">
      <path d="M-20 13L16 39L22 45L5 118L-19 122M-4 143Q42 105 85 146L101 177M74-17Q55 43 108 54T163 12L222-5M245-21L281 81M332 55Q257 83 288 160M132 177Q183 120 253 166"/>
      <path d="M-20 5L28 36L31 52L11 126M-9 135Q52 96 92 141L111 172M86-16Q70 36 109 44T161 4L190-6M230-22L275 83M316 46Q241 72 286 173M126 174Q179 104 258 158"/>
    </g>
    <path d="M24-8C13 31 71 8 52 41Q45 57 70 66T92 98Q83 131 166 157L177 167" fill="none" stroke="#567e78" stroke-width="5.6" opacity=".72"/>
    <path d="M21-8C10 31 68 8 49 41Q42 57 67 66T89 98Q80 131 163 157" fill="none" stroke="#edce8f" stroke-width="1.5"/>
    <g fill="#385a50" opacity=".68">${pines.map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0-9L-4-3H-2L-5 1H-3L-7 6H-1V9H1V6H7L3 1H5L2-3H4Z"/>`).join('')}</g>
    <g fill="#a16b41" opacity=".57">${hills.map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-17 8L0-10L17 8L1 3L-4 7L-10 6Z"/><path fill="#f3d9a1" d="M-7 0L0-8L7 0L1-2L-1 0L-3-3Z"/></g>`).join('')}</g>
    ${lines.map(([d, active]) => `<path d="${d}" fill="none" stroke="${active ? edge : brown}" stroke-opacity="${active ? 1 : 0.5}" stroke-width="${active ? 1.9 : 1.5}" stroke-linecap="round" stroke-dasharray="${active ? '3 3' : '.35 4'}"/>`).join('')}
    <g transform="translate(282 19)" stroke="${brown}" opacity=".71">
      <circle r="11" fill="none"/><path fill="${brown}" d="M-2-2L0-14L2-2L10 0L2 2L0 14L-2 2L-10 0Z"/>
    </g></svg>`;
}

export function mapView(s: Journey, t: Say) {
  const names = locations(t);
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
      <span>${icon(glyph)}</span><b>${names[k]}</b></button>`;
    })
    .join('')}</div>
  <div class="map-key">
    <span><i class="here"></i>${t('Tu stojíš', 'You are here')}</span>
    <span><i class="there"></i>${t('Rýchly presun', 'Fast travel')}</span>
    <span><i></i>${t('Ukázať smer', 'Show the way')}</span>
  </div>
  <p class="map-info">${
    s.charm
      ? t(
          'Vyber miesto na mape. Na navštívené miesta sa môžeš hneď vrátiť.',
          'Choose a place on the map. You can return to places you’ve visited right away.'
        )
      : t(
          'Pred cestou sa pri drevenici porozprávaj so starou mamou.',
          'Speak with Grandmother by the cottage before you leave.'
        )
  }</p>`;
}
