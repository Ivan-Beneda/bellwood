import { type Place, seeds } from './world.ts';
import { type Paint, type Roll, type Ink, pick, seed, tau } from './paint.ts';

export type Vista = Place | 'cover' | 'morning';
export const skyWidth = 2500;
export const middleWidth = 2500;
export const suns: Record<Vista, [number, number, number]> = {
  cover: [1350, 221, 100],
  home: [1160, 187, 67],
  river: [1320, 205, 55],
  wood: [1225, 151, 70],
  glade: [1280, 157, 61],
  peak: [1330, 219, 81],
  bell: [1090, 204, 76],
  morning: [1250, 176, 88],
};
type Color = {
  sky: string[];
  star: string;
  cloud: string;
  sun: string;
  ray: string;
  stone: string[];
  snow: string;
  frost: string;
  forest: string[];
  mist: string;
};
const cover: Color = {
  sky: ['#12384c', '#487383', '#d09069', '#ffbc68', '#ffdf95'],
  star: '#fff2b7',
  cloud: '#ffcb8f',
  sun: '#fff7ca',
  ray: '#ffb646',
  stone: ['#7d6a71', '#5c566b', '#c78367'],
  snow: '#ffc17d',
  frost: '#c87f64',
  forest: ['#595365', '#344451', '#223b43', '#14343b'],
  mist: '#f0a265',
};
const colors: Record<Vista, Color> = {
  cover,
  home: {
    ...cover,
    sky: ['#173d51', '#507d87', '#d69470', '#ffc174', '#ffdf96'],
    stone: ['#745c69', '#525566', '#be7c5e'],
  },
  river: {
    sky: ['#192d4a', '#415579', '#7592a2', '#91b5bb', '#c3c4ae'],
    star: '#eafefe',
    cloud: '#c6d6d3',
    sun: '#f4f2dc',
    ray: '#c7e4ea',
    stone: ['#657c90', '#435a79', '#8ba5b4'],
    snow: '#c6cfd1',
    frost: '#98a7bc',
    forest: ['#586685', '#375476', '#284761', '#163349'],
    mist: '#92ced4',
  },
  wood: {
    sky: ['#742e37', '#c45839', '#eb823e', '#f8aa49', '#ffdf8a'],
    star: '#fff8c5',
    cloud: '#ffbf81',
    sun: '#ffed9f',
    ray: '#ffa638',
    stone: ['#a65d42', '#8c4c42', '#e68e4d'],
    snow: '#ffbd6d',
    frost: '#d27647',
    forest: ['#984a3d', '#693e3e', '#413538', '#253239'],
    mist: '#f59c4f',
  },
  glade: {
    sky: ['#171c40', '#343363', '#66518a', '#9c719c', '#ffc2b3'],
    star: '#fffadc',
    cloud: '#ffbfde',
    sun: '#fffbdd',
    ray: '#ffd7ab',
    stone: ['#64527e', '#473d6b', '#a881ab'],
    snow: '#f5b5c3',
    frost: '#ad82b1',
    forest: ['#4e4169', '#37355f', '#293453', '#163341'],
    mist: '#cd99ba',
  },
  peak: {
    sky: ['#132f52', '#2c718a', '#6fa6b1', '#cae0c8', '#ffdea7'],
    star: '#fffbe4',
    cloud: '#ffdcc8',
    sun: '#fff3bb',
    ray: '#ffe0a6',
    stone: ['#4d7193', '#355477', '#84a1b7'],
    snow: '#fee8c9',
    frost: '#abc9d1',
    forest: ['#537999', '#415e7e', '#2c4965', '#193548'],
    mist: '#dce4da',
  },
  bell: {
    sky: ['#221e3c', '#5b314f', '#a84958', '#e67356', '#f9b368'],
    star: '#ffebbe',
    cloud: '#ffd592',
    sun: '#ffe8af',
    ray: '#ff9241',
    stone: ['#8c4e60', '#603b55', '#cb7161'],
    snow: '#ffab7b',
    frost: '#c86c64',
    forest: ['#76425b', '#51344c', '#332e42', '#202939'],
    mist: '#ef8465',
  },
  morning: {
    ...cover,
    sky: ['#265c74', '#73a6b0', '#f2be96', '#ffdc9e', '#fff2bc'],
    stone: ['#818693', '#59728a', '#d6a083'],
    snow: '#ffe6ad',
    frost: '#daa498',
  },
};

function ridge(r: Roll, x: number, y: number, u: number, v: number, rough: number): number[] {
  if (Math.abs(u - x) + Math.abs(v - y) < 14 || rough < 1) return [x, y];
  const t = r(0.38, 0.62);
  const midX = x + (u - x) * t,
    midY = y + (v - y) * t + r(-rough, rough);
  return [...ridge(r, x, y, midX, midY, rough * 0.58), ...ridge(r, midX, midY, u, v, rough * 0.58)];
}

function mountain(
  p: Paint,
  c: Color,
  r: Roll,
  x: number,
  y: number,
  half: number,
  h: number,
  snowy: boolean,
  sign: number
) {
  p.at(x, y, sign, 1);
  const l = ridge(r, -half, h, 0, 0, 19);
  const b = ridge(r, 0, 0, half * 0.92, h, 18);
  const outer = [...l, ...b, half * 0.92, h, half * 0.92, h + 340, -half, h + 340];
  const face = ridge(r, 0, 0, half * r(-0.34, 0.05), h * 1.12, 12);
  p.poly(p.wash(0, h, c.stone[0], c.stone[2]), outer);
  p.at();
  p.cut(outer);
  p.poly(c.stone[1], [-half, h * 1.25, -half, -50, 0, -50, ...face, 0, h * 1.7]);
  const ice = (coords: number[], lit: boolean) => {
    const cap: number[] = [];
    for (let i = 0; i < coords.length; i += 2) {
      const px = coords[i],
        py = coords[i + 1];
      if (py > (snowy ? 0.72 : 0.34) * h) continue;
      const d = Math.max(0, 1 - py / ((snowy ? 0.84 : 0.4) * h));
      const len = h * d * r(0.09, snowy ? 0.95 : 0.49);
      const x2 = px + (lit ? 0.54 : -0.91) * len + r(-4, 4);
      cap.push(px, py - 2, x2, py + len, px + (lit ? 1 : -2), py);
      p.poly(lit ? c.snow : c.frost, [px - 3, py - 6, px + 6, py - 1, x2, py + len, px - 1, py + 4]);
    }
    if (cap.length > 4) p.poly(lit ? c.snow : c.frost, cap);
  };
  ice(l, false);
  ice(b, true);
  for (let i = 0; i < 75; i++) {
    const px = r(-half * 0.59, half * 0.56),
      py = r(12, h);
    const dir = px < -2 ? -1 : 0.6;
    const d = r(5, 58);
    p.poly(pick(r, ['#2513311a', '#fff6db22', '#ffbd850e']), [
      px,
      py,
      px + d * dir,
      py + d,
      px + r(-3, 6),
      py + 9,
    ]);
  }
  p.up();
  p.up();
}

// Each tier is a torn silhouette, with sparse broken boughs near the crown.
export function fir(
  p: Paint,
  r: Roll,
  x: number,
  y: number,
  h: number,
  c: Ink,
  light?: Ink,
  snow?: Ink
) {
  const w = h * r(0.1, 0.2);
  const lean = r(-0.035, 0.035);
  p.at(x, y, 1, 1, lean);
  p.poly(c, [-w * 0.06, 0, -0.55, -h, w * 0.075, 0]);
  const n = Math.round(r(7, 12));
  for (const sign of [-1, 1]) {
    const coords = [0, -h];
    const frost: number[][] = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n;
      const a = w * (0.12 + t * 0.88) * r(0.75, 1.18) * sign;
      const b = -h + h * (0.63 + r(-0.01, 0.08)) * t;
      const span = h / n;
      coords.push(
        a * 0.42,
        b - span * 0.42,
        a * 0.77,
        b - span * 0.21,
        a * 0.63,
        b - span * 0.18,
        a,
        b,
        a * 0.73,
        b - span * 0.015,
        a * 0.82,
        b + span * r(0.01, 0.13),
        a * 0.43,
        b - span * 0.035
      );
      if (snow || light)
        frost.push([
          a * 0.25,
          b - span * 0.58,
          a * 0.45,
          b - span * 0.43,
          a * 0.83,
          b - span * 0.16,
          a * 0.66,
          b - span * 0.18,
          a,
          b,
          a * 0.32,
          b - span * 0.33,
        ]);
    }
    coords.push(0, -h * 0.19);
    p.poly(c, coords);
    for (const sliver of frost) {
      if (snow && r() < 0.67) p.poly(snow, sliver);
      else if (sign === 1 && light) p.poly(light, sliver);
    }
    if (h > 100) {
      for (let i = 0; i < 6; i++) {
        const yy = -h * r(0.05, 0.26),
          len = sign * w * r(0.05, 0.64);
        p.poly(c, [0, yy, len * 0.84, yy - 5, len, yy - 8, len * 0.84, yy - 4, 0, yy + 3]);
      }
    }
  }
  p.up();
}

function clouds(p: Paint, c: Color, r: Roll, y: number, amount: number) {
  for (let i = 0; i < amount; i++) {
    const x = r(0, skyWidth),
      l = r(45, 205);
    const h = r(3, 21);
    p.at(x, y + r(-114, 132), l / 160, h / 30).fade(r(0.08, 0.37));
    p.shape(
      c.cloud,
      'M-203 4Q-145 1-112-2L-96-1Q-80-9-67-9Q-53-22-29-16Q-15-33 5-28Q30-25 43-12Q77-10 87-4L113-5L168 0L45 2L8 9L-17 8L-26 5Z'
    );
    p.line(c.cloud, 2, -95, 9, -32, 8, -23, 12, 77, 12);
    p.up();
  }
}

export function paintSky(p: Paint, id: Vista) {
  const c = colors[id];
  const r = seed(id === 'cover' || id === 'morning' ? 1207 : seeds[id]);
  const [sunX, sunY, radius] = suns[id];
  p.block(p.wash(-12, 416, ...c.sky), 0, 0, skyWidth, 720);
  p.glow(sunX, sunY, 450, c.ray, 0.32);
  p.glow(sunX, sunY, 205, c.ray, 0.72);
  for (let i = 0; i < (id === 'glade' ? 540 : 180); i++) {
    const x = r(0, skyWidth),
      y = r(0, id === 'glade' ? 309 : 172);
    if (Math.hypot(x - sunX, y - sunY) < radius * 1.1) continue;
    p.at(x, y).fade(r(0.3, 0.81));
    if (i % 9 === 2) p.star(c.star, 0, 0, r(1.7, 5));
    else p.oval(c.star, 0, 0, r(0.32, 1.2));
    p.up();
  }
  if (id === 'glade') {
    p.at(sunX, sunY);
    p.shape(c.sun, 'M29-54 A61 61 0 1 0 55 27 A51 51 0 0 1 29-54');
    p.star('#fffad3', 25, -5, 10);
    p.star('#fffad3', 52, -45, 4);
    p.glow(0, 0, 85, c.sun, 0.22);
    p.up();
  } else {
    p.oval(p.wash(sunY - radius, sunY + radius, c.sun, '#fff0b0'), sunX, sunY, radius);
  }
  for (const rad of [radius + 12, radius + 16, radius * 1.65]) {
    p.ring('#fff5b653', 0.85, sunX, sunY, rad);
  }
  for (let i = 0; i < 48; i++) {
    const a = (i * tau) / 48;
    p.at(sunX, sunY, 1, 1, a);
    p.poly('#fff4be59', [-0.9, radius + 17, 0, radius + (i % 4 ? 25 : 41), 0.9, radius + 17]);
    p.up();
  }
  clouds(p, c, r, 163, id === 'river' ? 82 : 29);
  // A low saddle in the middle keeps the sun visible as the camera travels.
  for (let i = -150; i < skyWidth + 100; i += r(90, 163)) {
    const x = i + r(-46, 46);
    const d = Math.min(1, Math.abs(x - sunX) / 380);
    const y = r(298, 350) - d * r(68, id === 'peak' ? 237 : 131);
    mountain(p, c, r, x, y, r(125, 255), 480 - y, id === 'peak', x < sunX ? 1 : -1);
  }
  if (id === 'peak') {
    mountain(p, c, r, 930, 93, 387, 349, true, 1);
    mountain(p, c, r, 1650, 45, 487, 366, true, -1);
  }
  p.block(p.wash(219, 426, c.mist + '00', c.mist + 'c9'), 0, 219, skyWidth, 332);
  for (let t = 0; t < 2; t++) {
    const line: number[] = [];
    for (let x = -30; x <= skyWidth + 40; x += 8) {
      const y = 345 + 54 * t + Math.cos(x / 176 + 3 * t) * 36 + Math.sin(x / 73 + t) * 12 + r(-3, 3);
      line.push(x, y);
      const h = r(5, 12 + 18 * t);
      p.poly(c.forest[t], [x - 4, y + 11, x + 2, y - h, x + 7, y + 11]);
    }
    p.poly(p.wash(310 + t * 61, 442 + 49 * t, c.forest[t], c.mist), [
      ...line,
      skyWidth + 40,
      720,
      -50,
      720,
    ]);
  }
  clouds(p, c, r, 420, 22);
}

function steeple(p: Paint, c: Color, x: number, y: number, s: number) {
  p.at(x, y, s);
  const dark = c.forest[2];
  p.shape(
    dark,
    'M-18 2V-48H-24L-16-59L-13-78L-17-80L-10-93Q-13-99-9-106Q-1-115 0-151Q2-115 9-106Q13-99 10-93L18-80L13-78L16-59L24-49H18V3Z'
  );
  p.block(c.sun, -3, -72, 6, 11);
  p.oval(c.sun, 0, -123, 1.5);
  p.up();
}

function village(p: Paint, r: Roll, c: Color, cx: number, cy: number) {
  steeple(p, c, cx, cy + 5, 0.82);
  for (let i = 0; i < 37; i++) {
    const x = cx + r(-249, 249);
    const y = cy + r(-22, 38) + Math.abs(x - cx) * 0.078;
    const s = r(0.44, 1.15);
    p.at(x, y, s);
    p.shape(c.forest[2], 'M-21 7V-7H-25L-12-24H-4V-33H0V-24H8L24-7H18V6Z');
    p.shape(c.mist + '99', 'M-10-21L-19-7H-2L-7-8Z');
    for (let j = 0; j < 3; j++) if (r() < 0.72) p.block(c.sun, -13 + 8 * j, -5, 2.8, 4.2);
    p.up();
  }
}

export function paintMiddle(p: Paint, id: Vista) {
  const c = colors[id];
  const r = seed(id === 'cover' || id === 'morning' ? 5419 : seeds[id] * 7);
  const wooded = id === 'wood' || id === 'glade';
  if (!wooded && id !== 'peak') {
    village(p, r, c, id === 'home' ? 1091 : 1160, id === 'bell' ? 434 : 420);
    village(p, r, c, 1920, 405);
  }
  for (let t = 0; t < 2; t++) {
    const f = c.forest[2 + t];
    const points: number[] = [];
    for (let x = -60; x < middleWidth + 80; x += r(4, 18)) {
      const y =
        (id === 'river' ? 405 : 462) + t * 60 + Math.sin(x / 305 + t) * 27 + Math.sin(x / 81) * 9;
      points.push(x, y);
      let h = r(33, 112) + 22 * t;
      if (wooded) h *= r(1.3, 2.8);
      if (id === 'peak') h *= 0.71;
      if (id === 'cover' || id === 'home' || id === 'bell' || id === 'morning') {
        h *= 0.27 + Math.min(1, Math.abs(x - 1140) / 440);
      }
      fir(p, r, x, y + 10, h, f, undefined, id === 'peak' ? '#9eb6c5' : undefined);
    }
    p.poly(f, [...points, middleWidth + 84, 720, -60, 720]);
    const y0 = (id === 'river' ? 318 : 353) + t * 92;
    p.block(p.wash(y0, y0 + 176, c.mist + '00', c.mist + (t ? 'a8' : 'bd')), 0, y0, middleWidth, 420);
  }
  if (wooded) {
    for (let i = 0; i < 74; i++) {
      const x = r(0, middleWidth),
        w = r(2, 12);
      p.poly(c.forest[3] + (i % 2 ? '77' : '40'), [
        x - w,
        560,
        x + 13 - w * 0.4,
        272,
        x + r(-53, 42),
        0,
        x + 20,
        266,
        x + w,
        560,
      ]);
    }
  }
  if (id === 'river') {
    p.block(p.wash(435, 577, '#6199a0', '#387f82', '#235770'), 0, 436, middleWidth, 284);
    for (let i = 0; i < 1500; i++) {
      const x = r(-63, middleWidth + 12),
        y = 437 + r() ** 1.5 * 123;
      const s = Math.pow((y - 437) / 130, 0.55);
      p.poly(pick(r, ['#88e0d869', '#24486764', '#b3ffe346', '#62abb263']), [
        x - 11,
        y,
        x + r(4, 77),
        y - 1,
        x + r(2, 12),
        y + 1 + s * 2,
      ]);
    }
  }
  if (wooded) {
    const ray = p.grad(0, 58, 0, 542, c.sun + '32', c.sun + '00');
    for (let i = 0; i < 25; i++) {
      const x = r(0, middleWidth + 480);
      p.poly(ray, [x, 0, x + r(3, 47), 0, x - 268, 555, x - 384, 561]);
    }
  }
}
