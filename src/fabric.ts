import { type Journey, type Place, places } from './world.ts';
import { type Say, keepsakes } from './words.ts';
import { title } from './ribbon.ts';

// Original 15 by 15 stitch charts. A cell contains two raised threads.
// The same chart is used in the journal and the downloadable embroidery.
const charts: Record<Place, string[]> = {
  home: [
    '.......Y.......',
    '......YRY......',
    '.......Y.......',
    '...L...Y...L...',
    '..LCL.....LCL..',
    '...L.YYYYY.L...',
    '....YYCYCYY....',
    '...YYCYYYRYY...',
    '...YYYYYYYYY...',
    '..YRYRYRYRYRY..',
    '..YYYYYYYYYYY..',
    '..YRYRYRYRYRY..',
    '..YYYRRRRRYYY..',
    '...YYYYYYYYY...',
    '..CC.YYYYY.CC..',
  ],
  river: [
    '....C.C.C......',
    '...C.C.C.......',
    '....C.C.C......',
    '...............',
    '.CCCCCCCCCC....',
    '.CBBBBBBBBC.CC.',
    '.CBBBCBBBBC..C.',
    '.CBBCBCBBBC..C.',
    '.CBCYCYCBBC..C.',
    '.CBBCBCBBBC.CC.',
    '.CBBBCBBBBC....',
    '..CBBBBBBC.....',
    '...CCCCCC......',
    '...............',
    '.CCYCCCCCYCCC..',
  ],
  wood: [
    '.......Y.......',
    '...L..Y.Y..L...',
    '..LYL..Y..LYL..',
    '.LLL.......LLL.',
    '......C.C......',
    '.....CC.CC.....',
    '....CYC.CYC....',
    '....CYC.CYC....',
    '....CCC.CCC....',
    '.....C...C.....',
    '..L.........L..',
    '..LL..Y.Y..LL..',
    '...LLL...LLL...',
    '......LYL......',
    '.......Y.......',
  ],
  glade: [
    '..Y.........Y..',
    '.YCY.......YCY.',
    '..Y.........Y..',
    '.CCCC.....CCCC.',
    '.CRRRC...CRRRC.',
    '.CRYRRC.CRRYYC.',
    '.CRRRRCYCRRRRC.',
    '..CCRRYCYRRCC..',
    '....CCCYCCC....',
    '.....RY.YR.....',
    '....RRY.YRR....',
    '...RRY...YRR...',
    '..RRRY...YRRR..',
    '..RY.Y...Y.YR..',
    '.Y....Y.Y....Y.',
  ],
  peak: [
    '.......C.......',
    '.....C.C.C.....',
    '.....C.C.C.....',
    '...C.C.C.C.....',
    '...C.C.C.C.....',
    '...C.C.C.C...C.',
    '...CCCCCCC..CC.',
    '.C.CCCYCCC.CC..',
    '.CCCCYRYCCCC...',
    '..CCYRRRYCCC...',
    '...CCYRYCCC....',
    '....CCYCCC.....',
    '.....CCCCC.....',
    '....YYYYYYY....',
    '.....YRYRY.....',
  ],
  bell: [
    '.......Y.......',
    '......YCY......',
    '.......Y.......',
    '.....YYYYY.....',
    '....YCCCCCY....',
    '...YYCCYCYYY...',
    '...YCYYYCCCY...',
    '...YCCRYCCCY...',
    '...YCYYYCCCY...',
    '...YCCCYYYYY...',
    '..YRYRYRYRYRY..',
    '..YYYYYYYYYYY..',
    '.CCCCCCCCCCCCC.',
    '......YYY......',
    '.......Y.......',
  ],
};
const shades: Record<string, string> = {
  C: '#fff1cd',
  Y: '#ffbc4c',
  R: '#ff6856',
  B: '#64cceb',
  L: '#85e0b0',
};
type Brush = CanvasRenderingContext2D;
function yarn(g: Brush, x: number, y: number, d: number, ink: string) {
  const half = d * 0.35;
  g.lineCap = 'round';
  g.lineWidth = d * 0.27;
  for (const sign of [-1, 1]) {
    for (const light of [false, true]) {
      const dy = light ? 0 : d * 0.1;
      g.strokeStyle = light ? ink : '#310f20ae';
      g.beginPath();
      g.moveTo(x - half, y + half * sign + dy);
      g.lineTo(x + half, y - half * sign + dy);
      g.stroke();
    }
  }
}

function patch(g: Brush, k: Place, x: number, y: number, d: number) {
  const cell = d / 17;
  g.fillStyle = '#182e36';
  g.fillRect(x, y, d, d);
  for (let n = 0; n < 34; n++) {
    g.fillStyle = n % 2 ? '#ffffff07' : '#060b1426';
    g.fillRect(x, y + (n * cell) / 2, d, cell * 0.24);
    g.fillRect(x + (n * cell) / 2, y, cell * 0.24, d);
  }
  for (const [j, row] of charts[k].entries())
    for (let i = 0; i < row.length; i++) {
      const ink = shades[row[i]];
      if (ink) yarn(g, x + (i + 1.5) * cell, y + (j + 1.5) * cell, cell, ink);
    }
}
export function paintSamples(root: HTMLElement) {
  for (const c of root.querySelectorAll<HTMLCanvasElement>('canvas[data-cloth]')) {
    const k = c.dataset.cloth as Place;
    if (places.includes(k)) patch(c.getContext('2d')!, k, 0, 0, c.width);
  }
}

function edging(g: Brush, y: number, leaf: string) {
  g.fillStyle = '#782839';
  g.fillRect(0, y - 36, 1920, 72);
  for (let i = 0; i < 192; i++) {
    const x = i * 10 + 5,
      d = Math.abs((i % 12) - 6);
    yarn(g, x, y + (d - 3) * 10, 10, '#ffe7bd');
    yarn(g, x, y + (3 - d) * 10, 10, '#ffe7bd');
    if ([0, 1, 5, 6].includes(d)) yarn(g, x, y, 10, [0, 6].includes(d) ? leaf : '#f2ad48');
    if (i % 2 === 0) for (const sy of [-1, 1]) yarn(g, x, y + sy * 42, 8, '#d58a48');
  }
}

export function printRibbon(s: Journey, t: Say) {
  const sheet = document.createElement('canvas');
  sheet.width = 1920;
  sheet.height = 720;
  const g = sheet.getContext('2d')!;
  g.fillStyle = '#102b32';
  g.fillRect(0, 0, 1920, 720);
  const gold = '#f5c070';
  const colors = s.tones.glade === 'clear' ? ['#ffbaa0', '#f59083'] : ['#80dcae', '#9ad9e3'];
  edging(g, 52, colors[0]);
  edging(g, 668, colors[1]);
  g.textAlign = 'center';
  g.fillStyle = gold;
  g.font = '700 36px "Alegreya Sans",sans-serif';
  g.fillText('B E L L W O O D', 960, 147);
  g.fillStyle = '#ffedcd';
  g.font = '700 69px Alegreya,Georgia,serif';
  g.fillText(title(t), 960, 222, 1400);
  g.fillStyle = '#b63231';
  g.fillRect(0, 252, 1920, 293);
  for (let i = 0; i < 192; i++) {
    for (const y of [259, 538]) yarn(g, i * 10 + 5, y, 9, '#ffb75a');
  }
  for (const [i, k] of places.entries()) {
    const x = 210 + 300 * i;
    patch(g, k, x - 127.5, 271, 255);
    g.fillStyle = '#fff0cc';
    g.font = '700 31px "Alegreya Sans",sans-serif';
    g.fillText(keepsakes(t)[k], x, 594, 270);
  }
  for (let j = 0; j <= 6; j++) {
    const x = 60 + j * 300;
    for (let i = -6; i <= 6; i++) {
      const gap = (6 - Math.abs(i)) * 1.94;
      for (const sign of [-1, 1]) {
        yarn(g, x + sign * gap, 398 + i * 10, 8, '#ffe8be');
        yarn(g, x, 398 + sign * 101 + i * 3.2, 6, gold);
      }
    }
    yarn(g, x, 398, 9, colors[j % 2]);
  }
  // Alternate warp and weft opacities give the paper-style print a cloth grain.
  for (let i = 0; i < 960; i++) {
    g.fillStyle = i % 2 ? '#ffcd9809' : '#160a1b10';
    g.fillRect(i * 2, 0, 1, 720);
    if (i < 360) g.fillRect(0, i * 2, 1920, 1);
  }
  return sheet;
}
export async function saveRibbon(s: Journey, t: Say) {
  await document.fonts.ready;
  const c = printRibbon(s, t);
  const blob = await new Promise<Blob | null>((resolve) => c.toBlob(resolve, 'image/png'));
  if (!blob) throw Error('PNG');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bellwood-' + t('stuha', 'ribbon') + '.png';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
