// Hand-cut scenery for Twelve Windows. A painted backcloth, silhouettes, the
// moving procession and the proscenium are separate planes. No bitmap assets.
import { Paint, type Roll, seed, pick, plate, grain, trim, tau } from './paint.ts';
import { type Actor } from './world.ts';
import { heroine, actor } from './players.ts';
import {
  islands,
  actOf,
  type Play,
  type Step,
  type Needle,
  other,
  breakReason,
  total,
  finished,
} from './procession.ts';

type Point = { x: number; y: number };
export type Course = Record<string, Point>;
type Size = { w: number; h: number };
export const players: Actor[] = ['simon', 'ruza', 'juro'];
export function layout(w: number, h: number, i: number): Course {
  const pos: Course = {};
  const r = seed((i + 1) * 1278319);
  const x = Math.min(w * (w < 520 ? 0.191 : 0.186), h * 0.49);
  const y = Math.min(h * 0.288, w * 0.355);
  for (const [j, key] of Array.from(islands).entries()) {
    const row = Math.floor(j / 5);
    pos[key] = {
      x: w / 2 + x * ((j % 5) - 2 + r(-0.037, 0.037) + (row === 1 ? 0.035 : -0.01)),
      y: h * 0.544 + y * (row - 1 + (i === 0 ? 0.39 : 0) + r(-0.08, 0.08)),
    };
  }
  return pos;
}

const ink = '#201d38',
  pearl = '#fff9dc',
  cream = '#ffce80',
  brass = '#d06c2f',
  wine = '#9f3431';
const palettes = [
  ['#15294b', '#416f98', '#f7a777', '#ffdd8d', '#476689', '#182f51', '#26506c'],
  ['#27214d', '#6f568c', '#ed898e', '#fdd59a', '#63466e', '#2a2248', '#492c5a'],
  ['#163e4d', '#44877c', '#fcae72', '#ffe7a4', '#445e75', '#113442', '#15525b'],
];

function snowFir(p: Paint, x: number, y: number, k: number, c: string, snow: string, r: Roll) {
  p.at(x, y, k);
  p.shape(c, 'M-2 0L-1-96 2 0Z');
  for (let n = 0; n < 6; n++) {
    const width = n * 2.7 + r(4, 6);
    const top = -102 + n * 12;
    const low = top + 22 + r(0, 8);
    const tip = r(-2, 2);
    p.poly(c, [
      tip,
      top,
      -width,
      low,
      -width * 0.4,
      low - 4,
      -width * 0.6,
      low + 4,
      0,
      low,
      width * 0.65,
      low + 4,
      width * 0.55,
      low - 2,
      width,
      low,
    ]);
    p.poly(snow, [
      tip,
      top,
      -width,
      low,
      -width * 0.5,
      low - 8,
      -width * 0.64,
      low - 3,
      -2,
      low - 13,
      1,
      low - 14,
      width * 0.5,
      low - 8,
    ]);
  }
  p.up();
}

function cottage(p: Paint, x: number, y: number, k: number, on: boolean, steeple = false) {
  p.at(x, y, k);
  p.oval('#1925418f', 3, 2, 46, 8);
  p.shape(ink, 'M-34 0L-34-36 -9-69 36-34V-3Z');
  p.shape('#673a43', 'M-32-3V-32L-9-59 13-34V-2Z');
  p.shape('#512c41', 'M12-1V-36H35V-5Z');
  for (let a = 1; a < 6; a++) p.line('#2a1c30', 1.1, -33, -a * 5, 12, -a * 5, 35, -a * 5 - 3);
  p.shape('#aa393b', 'M21-52V-66H29V-44Z');
  p.shape(ink, 'M-42-31L-11-72 19-69 43-34 16-30-10-60-33-30Z');
  p.shape('#81404a', 'M-13-68L17-68 39-35 15-32Z');
  for (let n = 0; n < 5; n++)
    p.line('#572a3c', 1.8, -7 + 4 * n, -61 + 6 * n, 20 + 4 * n, -63 + 6 * n);
  p.shape('#a7bbd9', 'M-43-32L-13-73 19-72 43-37 12-34-11-62-29-39-33-40Z');
  p.shape('#fbf5d9', 'M-44-31L-13-75 21-74 41-41 35-45 30-42 14-50 13-43-10-66-34-39Z');
  p.line(cream, 1.4, -37, -30, -10, -65, 15, -32);
  p.line(cream, 1, -29, -31, 10, -31);
  trim(p, -29, -34, 38, 5, cream);
  p.block(ink, -20, -25, 19, 25);
  p.block('#714045', -18, -23, 14, 22);
  for (const a of [-15, -10, -5]) p.line(ink, 0.8, a, -22, a, -1);
  p.oval(cream, -7, -13, 1);
  const win = (xx: number, yy: number, s: number) => {
    p.at(xx, yy, s);
    p.block(on ? brass : '#c5a786', -7, -9, 14, 18);
    p.block(on ? cream : ink, -5, -7, 10, 14);
    if (on) {
      p.glow(0, 0, 30, '#ffb644', 0.45);
      p.block(pearl, -4, -5, 8, 9);
    }
    p.line(on ? wine : '#837290', 1.6, -6, -2, 6, -2);
    p.line(on ? wine : '#837290', 1.6, 0, -8, 0, 8);
    p.block(pearl, -9, 8, 18, 2);
    p.up();
  };
  win(-10, -47, 0.83);
  win(24, -20, 1);
  if (steeple) {
    p.at(0, -70);
    p.shape(ink, 'M-11 0V-30H11V0Z');
    p.shape('#8b4850', 'M-15-30Q-3-34 0-68Q4-33 16-30Z');
    p.line(pearl, 3, -15, -30, -5, -39, 0, -67);
    p.oval(cream, 0, -67, 3);
    win(0, -16, 1.1);
    p.up();
  }
  p.up();
}

// An irregular shared ridge line keeps the illustrated snow and rock joined.
// Each mountain has its own shoulders, creases, drift and long shadow.
function mountains(p: Paint, w: number, h: number, i: number, r: Roll, mid: string, deep: string) {
  const step = Math.min(w * 0.14, h * 0.36);
  for (let row = 0; row < 3; row++) {
    const c = [mid, deep, '#212942'][row];
    const y = h * (0.378 + row * 0.085);
    const roof: number[] = [];
    const slope = actOf(i) === 1 ? 0.58 : actOf(i) === 2 ? 1.12 : 0.9;
    for (let x = -step; x < w + step;) {
      const high = r(0.072, 0.234) * slope;
      const span = r(0.68, 1.66) * step;
      const peaks = Math.floor(r(5, 14));
      for (let j = 0; j < peaks; j++) {
        const f = j / peaks;
        const peak = 1 - Math.abs(0.54 - f) * 1.6;
        roof.push(x + f * span, y - h * (high * peak + r(-0.025, 0.025)));
      }
      x += span;
    }
    const base = roof.concat([w + step, y + h * 0.16, -step, y + h * 0.16]);
    p.poly(c, base);
    p.at();
    p.cut(base);
    for (let n = 0; n < roof.length - 2; n += 2) {
      const x = roof[n],
        x2 = roof[n + 2],
        z = roof[n + 1],
        z2 = roof[n + 3];
      const dark = z < z2;
      const foot = x + r(-0.24, 0.39) * step;
      p.poly(dark ? '#211d447a' : '#ffe6c42a', [x, z, x2, z2, foot + step * 0.31, y, foot, y]);
      const snow = Math.max(0, (y - z) * r(0.22, 0.62));
      const length = Math.max(0, (y - z2) * r(0.15, 0.43));
      p.poly(
        dark ? ['#c4c6de', '#8daac4', '#5b7f9b'][row] : ['#fff2d6', '#dee0df', '#b1bccb'][row],
        [
          x,
          z,
          x2,
          z2,
          x2 + step * 0.04,
          z2 + length,
          x * 0.28 + x2 * 0.72,
          z * 0.3 + z2 * 0.7 + snow * 0.33,
          x * 0.6 + x2 * 0.4,
          z * 0.7 + z2 * 0.3 + snow * 0.86,
          x,
          z + snow * 0.28,
        ]
      );
      for (let j = 0; j < 4; j++) {
        const xx = r(x, x2);
        const yy = z + ((z2 - z) * (xx - x)) / (x2 - x) + snow * 0.68;
        p.line(
          dark ? '#d8dcf73f' : '#fcf3dc44',
          r(0.3, 1.54),
          xx,
          yy,
          xx + r(-5, 9),
          yy + r(1, 10)
        );
      }
    }
    p.up();
    p.block(
      p.wash(y - h * 0.08, y + h * 0.1, '#e3cad000', '#c5c6e246'),
      0,
      y - h * 0.08,
      w,
      h * 0.18
    );
  }
}

function dome(p: Paint, x: number, y: number, k: number, tint: string) {
  p.at(x, y, k);
  p.oval('#0c1a316e', 3, 4, 50, 8);
  p.shape('#42243b', 'M-30 0V-46H30V0Z', ink, 2);
  p.shape(tint, 'M-27 0V-43H3V0Z');
  p.shape('#97433d', 'M-37-41Q-53-66-22-81Q-5-91 0-114Q1-88 22-81Q50-66 37-41Z', ink, 2);
  p.shape('#ffe4ce', 'M-38-47Q-53-66-22-81Q-5-91 0-114Q7-94 24-80Q-15-87-26-59L-38-48Z');
  p.line(cream, 3, -40, -42, 40, -42);
  p.line(cream, 2, 0, -103, 0, -127);
  p.star(pearl, 0, -123, 12);
  for (let j = -1; j < 2; j++) {
    const z = 15 * j;
    p.block('#ea8641', z - 5, -31, 10, 19);
    p.block(cream, z - 4, -28, 8, 14);
    p.line(ink, 1, z, -32, z, -12);
    p.line(ink, 1, z - 6, -23, z + 6, -23);
    p.glow(z, -23, 18, '#ffb839', 0.74);
  }
  trim(p, -31, -7, 61, 9, '#ffdb98');
  p.up();
}

function hamlet(p: Paint, w: number, h: number, i: number, s: number, r: Roll) {
  const scene = actOf(i);
  const height = h * 0.529;
  p.poly('#23314b', [
    0,
    height - 17 * s,
    w * 0.26,
    height - 12 * s,
    w * 0.53,
    height - 37 * s,
    w * 0.8,
    height - 12 * s,
    w,
    height - 25 * s,
    w,
    height + 8 * s,
    0,
    height + 7 * s,
  ]);
  p.poly('#96afc5', [
    0,
    height - 12 * s,
    w * 0.26,
    height - 7 * s,
    w * 0.54,
    height - 30 * s,
    w * 0.83,
    height - 2 * s,
    w,
    height - 13 * s,
    w,
    height + 1 * s,
    0,
    height,
  ]);
  p.line(
    '#dce5e1',
    2 * s,
    0,
    height,
    w * 0.25,
    height - 9 * s,
    w * 0.52,
    height - 3 * s,
    w * 0.77,
    height,
    w,
    height - 5 * s
  );
  const left = [0.18, 0.25, 0.71, 0.18, 0.7][i % 5];
  for (let j = 0; j < 15; j++) {
    const x = r(0.015, 0.988) * w,
      y = height - r(1, 15) * s;
    cottage(p, x, y, r(0.19, 0.42) * s, j % 4 !== 2, j === 3);
    if (j % 4 !== 2) {
      for (let m = 0; m < 8; m++)
        p.oval('#ffc27355', x + r(-6, 7) * s, height + (6 + m * 4) * s, r(1, 8) * s, 0.89 * s);
    }
  }
  const x = w * left;
  p.at(x, height, s);
  if (scene === 0) {
    cottage(p, -2, -3, 1.11, true);
    p.oval('#141e2e', 41, -20, 26);
    p.ring('#c57745', 4, 41, -20, 23);
    p.ring('#f1d2b5', 1.8, 41, -20, 26);
    p.at(41, -20);
    for (let j = 0; j < 12; j++) {
      p.g.rotate(tau / 12);
      p.line('#bc8257', 1.8, 0, 0, 0, -21);
      p.block('#c47648', -4, -26, 8, 3);
    }
    p.oval(wine, 0, 0, 5);
    p.oval(cream, 0, 0, 2);
    p.up();
  } else if (scene === 1) {
    dome(p, 0, -6, 1.03, '#923c4d');
    dome(p, -44, -1, 0.59, '#5c3150');
    dome(p, 39, -4, 0.71, '#773d52');
  } else {
    cottage(p, 0, -7, 0.88, true, true);
    cottage(p, 35, -4, 0.75, false);
    p.line('#f8dfba', 1.3, -53, 8, 55, 7);
    for (let j = -4; j <= 4; j++) p.line('#523348', 3, j * 12, -6, j * 12 + 1, 8);
  }
  p.up();
  for (let j = 0; j < 24; j++)
    p.oval('#ffca7655', x + r(-24, 17) * s, height + r(6, 84) * s, r(3, 26) * s, r(0.5, 1.8) * s);
}

function iceBlossom(p: Paint, x: number, y: number, k: number, tilt: number) {
  p.at(x, y, k, k, tilt);
  for (let i = 0; i < 6; i++) {
    p.g.rotate(tau / 6);
    p.line('#ffefc281', 0.86, 0, 0, 0, 17);
    p.line('#ffe5a0cd', 1.4, -5, 13, 0, 9, 5, 13);
    p.oval(cream, 0, 17, 1.2);
  }
  p.up();
}

function skyline(p: Paint, size: Size, i: number) {
  const { w, h } = size,
    a = actOf(i),
    r = seed(524031 + i * 19481);
  const [sky, nimbus, edge, gold, cold, night, water] = palettes[a];
  const s = Math.min(w / 1040, h / 510);
  p.block(p.wash(0, h * 0.48, sky, nimbus, edge, gold), 0, 0, w, h);
  const sun = [0.68, 0.37, 0.75, 0.32, 0.6][i % 5] * w;
  const m = Math.min(w * 0.104, h * 0.128);
  p.glow(sun, h * 0.212, 4 * m, gold, 0.57);
  p.oval('#fff4c9', sun, h * 0.212, m);
  for (let n = 0; n < 3; n++)
    p.ring('#fffde88c', n === 0 ? 1.3 : 0.6, sun, h * 0.212, m * (1.07 + n * 0.157));
  for (let n = 0; n < 75; n++) {
    const angle = (n * tau) / 75,
      warm = n % 5 === 0;
    const ra = m * (warm ? 1.53 : 1.26),
      rb = m * (warm ? 1.395 : 1.19);
    p.line(
      '#fff0bcaa',
      warm ? 1.25 : 0.7,
      sun + ra * Math.cos(angle),
      h * 0.212 + ra * Math.sin(angle),
      sun + rb * Math.cos(angle),
      h * 0.212 + rb * Math.sin(angle)
    );
  }
  for (let j = 0; j < w / 6; j++) {
    const x = r(0, w),
      y = r(0, h * 0.25);
    if (j % 9 === 0) p.star(pearl, x, y, r(2, 5) * s);
    else p.oval('#fffadaaf', x, y, r(0.3, 1.4) * s);
  }
  if (a === 1) {
    for (let n = 0; n < 4; n++) {
      p.at(0, n * 14 * s).fade(0.12);
      p.shape(
        '#98edec',
        'M0 0 L' +
          w +
          ' 0 V' +
          h * 0.06 +
          ' Q' +
          w * 0.69 +
          ' ' +
          h * 0.21 +
          ' ' +
          w * 0.4 +
          ' ' +
          h * 0.02 +
          ' T0 ' +
          h * 0.12 +
          ' Z'
      );
      p.up();
    }
  }
  for (let j = 0; j < 20; j++) {
    p.at(r(-0.1 * w, w), r(0.09 * h, 0.3 * h), r(0.6, 1.5) * s).fade(0.35);
    p.shape(pick(r, [edge, pearl, '#f1bdac']), 'M-80 1L0-3 13-6 28-4 56-3 86 0Z');
    p.up();
  }
  mountains(p, w, h, i, r, cold, water);
  p.block(p.wash(h * 0.42, h, water, night, ink), 0, h * 0.49, w, h * 0.51);
  for (let j = 0; j < 130; j++) {
    const xx = r(0, w);
    const yy = h * (0.478 + 0.075 * Math.sin((xx * 5) / w + j * 0.018));
    snowFir(p, xx, yy, s * r(0.31, 1.2), night, '#96afd967', r);
  }
  hamlet(p, w, h, i, s, r);
  for (let j = 0; j < 190; j++) {
    const y = r(0.55 * h, h),
      x = j % 3 === 0 ? sun + r(-70, 70) * s : r(0, w);
    p.oval(j % 3 === 0 ? '#ffc58142' : '#a2cde531', x, y, r(1, 38) * s, r(0.5, 2) * s);
  }
  p.block(p.wash(0, h, '#101d354e', '#1019311f', '#1a17363d'), 0, 0, w, h);
  // A cut-paper valley rim, with a mill, a spindle forest or a mountain fold.
  for (const dir of [1, -1]) {
    p.at(dir === 1 ? 0 : w, 0, dir, 1);
    for (let j = 0; j < 20; j++) {
      const xx = r(-0.03, 0.22) * w,
        yy = h * (0.77 + 0.09 * Math.sin((xx / w) * 13));
      snowFir(p, xx, yy, s * r(0.35, 2.4), night, '#b3c2d1', r);
    }
    p.at(0, h * 0.8, w, h * 0.23);
    p.poly(
      night,
      [
        0, -0.52, 0.11, -0.29, 0.17, -0.18, 0.21, -0.19, 0.28, 0.03, 0.35, 0.08, 0.54, 0.53, 0.66,
        0.47, 0.86, 0.54, 1, 0.34, 1, 1, 0, 1,
      ]
    );
    p.poly(
      '#b6cadd',
      [
        0, -0.53, 0.1, -0.38, 0.13, -0.31, 0.2, -0.26, 0.27, -0.06, 0.29, -0.06, 0.35, 0.06, 0.37,
        0.04, 0.55, 0.51, 0.47, 0.44, 0.44, 0.44, 0.41, 0.26, 0.33, 0.15, 0.25, -0.03, 0.19, -0.045,
        0.07, -0.24, 0, -0.25,
      ]
    );
    p.up();
    if (w > 480)
      cottage(p, w * 0.041, h * 0.706, s * (dir === 1 ? 0.93 : 0.69), true, a === 2 && dir === -1);
    p.up();
  }
  grain(p, w, h, 1.1);
}

function frame(p: Paint, size: Size, i: number) {
  const { w, h } = size,
    s = Math.min(w / 1060, h / 500),
    r = seed(7211 + i);
  for (const dir of [1, -1]) {
    p.at(dir === 1 ? 0 : w, 0, dir, 1);
    for (let j = 0; j < 8; j++) {
      const x = r(-30, 60) * s;
      snowFir(p, x, h * r(0.62, 1.09), r(1.7, 4.7) * s, '#13182d', '#48697e', r);
    }
    for (let j = 0; j < 11; j++) {
      const x = j * 44 * s + r(0, 35) * s;
      p.at(x, h, s, s, r(-0.48, 0.21));
      for (let b = 0; b < 4; b++) {
        const height = r(10, 98);
        p.at(0, 0, 1, 1, r(-0.6, 0.68));
        p.line(ink, 2.8, 0, 0, 0, -height);
        for (let l = 0; l < height / 12; l++) {
          p.oval(pick(r, ['#294158', '#141e34', '#2e5460']), -8, -l * 10, 12, 4, 0.65);
          p.oval(pick(r, ['#294158', '#141e34', '#2e5460']), 8, -l * 10, 11, 3, -0.67);
        }
        if (b % 2 === 0)
          for (let u = 0; u < 4; u++) {
            const bx = r(-5, 5),
              by = -height + r(-7, 1);
            p.oval('#a3323b', bx, by, 4);
            p.oval('#f48046', bx - 1, by - 1, 2.8);
            p.oval(pearl, bx - 2, by - 2, 1.1);
          }
        p.up();
      }
      p.up();
    }
    // Pierced, painted wooden brackets.
    for (let n = 0; n < 3; n++) {
      const x = (90 + n * 103) * s,
        y = (n === 0 ? 69 : n === 1 ? 28 : 39) * s;
      p.line('#f6d69d8c', s, x, -2, x, y);
      iceBlossom(p, x, y, s * (n === 1 ? 0.71 : 1), n * 0.8);
    }
    p.at(0, 0, s);
    p.shape('#561e31', 'M0 0H212L124 18 98 12 91 30 55 44 31 70 17 130 0 196Z');
    p.shape(wine, 'M0 0H210L88 8 50 32 17 75 0 161Z');
    p.stroke(cream, 2, 'M7 139Q14 5 163 4M72 4Q13 16 6 79M9 10L47 10 18 22 9 44Z');
    p.shape(
      '#edc274',
      'M20 86Q61 102 51 59Q29 68 20 86 M39 49Q84 47 71 21Q56 24 39 49 M81 19Q118 37 121 8Z'
    );
    p.star(pearl, 51, 43, 9);
    p.up();
    p.up();
  }
  p.line('#e3ab61', 2, 1, 1, w - 1, 1, w - 1, h - 1, 1, h - 1, 1, 1);
  p.line('#411b31', 7, 0, h, w, h);
  p.line('#d59b5f', 1, 0, h - 4, w, h - 4);
  grain(p, w, h, 0.29);
}

export function painting(
  w: number,
  h: number,
  i: number,
  ratio: number,
  near: boolean,
  paper: HTMLCanvasElement
) {
  return plate(w, h, ratio, (p) => (near ? frame : skyline)(p, { w, h }, i), paper);
}

function emblem(p: Paint, day: boolean, x: number, y: number, k: number, open: boolean) {
  p.at(x, y, k);
  p.oval(ink, 0, 0, 16);
  const c = day ? '#ffd978' : '#b0e8ff';
  p.ring(open ? pearl : c, 2.3, 0, 0, 15);
  if (day) {
    p.oval(c, 0, 0, 5.6);
    for (let j = 0; j < 8; j++) {
      p.g.rotate(tau / 8);
      p.line(c, 2, 0, -8, 0, -11);
    }
  } else p.shape(c, 'M7-8A11 11 0 1 0 8 7Q-8 7 0-8Q3-10 7-8Z');
  if (!open) {
    p.line(ink, 5, -11, 11, 11, -11);
    p.line('#f55b40', 3.3, -11, 11, 11, -11);
  }
  p.up();
}

function walk(p: Paint, edge: Needle, a: Point, b: Point, k: number, open: boolean, lit: boolean) {
  const { x, y } = a,
    dx = b.x - x,
    dy = b.y - y,
    d = Math.hypot(dx, dy) / k;
  const ice = edge.kind === 'ice',
    gate = edge.kind === 'moon' || edge.kind === 'sun';
  p.at(x, y, k, k, Math.atan2(dy, dx));
  const tail = Math.max(15, d / 2 - 9);
  const tint = ice ? '#78e6f4' : gate ? (edge.kind === 'moon' ? '#9ae8ff' : '#fed95a') : '#ffbb65';
  const rim = lit ? pearl : ice ? '#bce3f7' : gate ? tint : '#db9a69';
  if (!open && ice) {
    p.line('#48354e', 6, 0, 0, tail, 0);
    p.line('#48354e', 6, d - tail, 0, d, 0);
    for (const n of [1, -1]) {
      p.poly('#bff4ef', [d / 2 - 6 * n, -6, d / 2 + 2 * n, -1, d / 2 - 12 * n, 8]);
      p.line('#331c32', 5, d / 2 - 6, -6, d / 2 + 6, 6);
      p.line('#331c32', 5, d / 2 + 6, -6, d / 2 - 6, 6);
      p.line('#fc715e', 2.8, d / 2 - 6, -6, d / 2 + 6, 6);
      p.line('#fc715e', 2.8, d / 2 + 6, -6, d / 2 - 6, 6);
    }
  } else if (!open) {
    for (let u = 7; u < d - 4; u += 12) {
      p.line('#231933', 6, u, 0, u + 4, 0);
      p.line('#f9dca8', 2.4, u, 0, u + 4, 0);
    }
  } else {
    p.line('#181733a0', 21, 3, 5, d, 5);
    p.line('#192035', 18, 0, 0, d, 0);
    p.line(tint, 13, 0, 0, d, 0);
    p.line(ice ? '#68b6e3' : gate ? '#653c59' : '#955349', 10, 0, 1, d, 1);
    for (let j = 0; j < d - 4; j += 8) {
      if (ice)
        p.poly(j % 3 === 0 ? '#e1fffe' : '#b2ddec', [j - 1, -5, j + 7, -5, j + 1, 6, j - 4, 6]);
      else p.line(j % 3 === 0 ? '#cc8051' : '#dfa368', 5, j, -4, j + 1, 5);
    }
    if (ice) {
      p.line('#245783', 2, d / 2 + 3, -6, d / 2 - 3, 0, d / 2 + 2, 1, d / 2 - 1, 7);
      p.star(pearl, d / 2 - 8, -8, 5);
      p.star(pearl, d / 2 + 8, 6, 3);
    }
    p.line(rim, 2.15, 0, -6, d, -6);
    if (lit) p.line('#fff0bd9e', 2, 0, 0, d, 0);
  }
  p.up();
  if (gate)
    emblem(p, edge.kind === 'sun', (x + b.x) / 2, (y + b.y) / 2, Math.max(k * 0.9, 0.52), open);
}

function island(p: Paint, x: number, y: number, k: number, ready: boolean, pick: boolean) {
  p.at(x, y, k);
  p.oval('#10132864', 0, 19, 41, 11);
  p.shape('#35314f', 'M-40 1Q-32 19-11 21L-5 25 8 20 14 23 32 13 40 1Z', ink, 2);
  p.shape(
    '#697aa1',
    'M-39-1L-14 3-10 20-14 16-17 18-21 7-35 11Z M6 6L34 4 25 14 22 9 17 17 12 12 10 18Z'
  );
  p.oval(ready ? '#ffcd68' : '#a4c4d2', 0, 0, 39.6, 12.2);
  p.oval(ready ? '#ffefb1' : '#eae5da', 0, -2.5, 35, 10.6);
  p.oval(ready ? '#92463b' : '#50688e', 0, -2.2, 28, 8.1);
  p.ring(ready ? '#fff5ce' : '#c3d8e6', 2, 0, -5, 24, 7);
  if (pick) {
    p.ring('#fffbc1', 3, 0, -3, 44, 16);
    p.glow(0, -10, 66, '#ffd56e', 0.27);
  }
  p.up();
}

function clapper(p: Paint, x: number, y: number, k: number, t: number) {
  p.at(x, y, k);
  p.line(ink, 6, -18, -3, -18, -49, 17, -49, 17, -3);
  p.line('#a96940', 3, -17, -3, -17, -49, 18, -49, 18, -3);
  p.shape(wine, 'M-28-44L0-71 28-44Z', ink, 2);
  p.line(pearl, 4, -28, -46, 0, -70, 28, -46);
  p.at(0, -49, 1, 1, Math.sin(t * 2.2) * 0.1);
  p.shape(brass, 'M-14 31Q-9 24-9 14C-8-4 8-4 9 14Q9 24 14 31Z', ink, 2);
  p.shape(cream, 'M-11 26Q-7 19-7 11Q-6 4 0 5L-2 23Z');
  p.line(pearl, 2, -11, 27, 11, 27);
  p.oval(cream, 0, 35, 4);
  p.up();
  p.up();
}

function spark(p: Paint, x: number, y: number, k: number, t: number) {
  p.at(x, y, k);
  p.glow(0, -23, 58, '#ff9b27', 0.91);
  p.at(0, -25 + Math.sin(2.9 * t) * 3, 1, 1, Math.sin(2 * t) * 0.09);
  p.shape(
    '#fb8934',
    'M0-30L7-8 20-15 13-3 29 1 11 8 18 20 5 13 0 29-8 10-19 18-13 6-29 1-10-6-18-18-6-12Z',
    '#372640',
    2.8
  );
  p.star('#ffdb57', 0, 0, 26);
  p.star('#fff9dd', 0, 0, 19);
  p.oval(pearl, 0, 0, 4);
  p.up();
  p.up();
}

export function snowfall(p: Paint, size: Size, i: number, t: number) {
  const { w, h } = size,
    r = seed(83052 + i * 742);
  for (let j = 0; j < Math.min(152, w * 0.18); j++) {
    const z = r(0.45, 1.8),
      y = (r(0, h) + t * (12 + z * 13)) % h;
    const x = r(-17, w) + 13 * Math.cos(t * 0.43 + y * 0.007) * z;
    p.oval(z > 1.3 ? '#ffcda7ad' : '#eaeff192', x, y, z);
  }
}

export function tableau(p: Paint, size: Size, i: number, t: number, ending = -1) {
  const { w, h } = size,
    k = Math.min(w / 645, h / 420);
  const a = actOf(i),
    y = h * 0.86;
  p.at(w / 2, y, k);
  p.oval('#282e4c', 0, 2, 340, 60);
  p.oval('#9cb7cb', 0, -2, 335, 48);
  p.oval('#e2e4d8', 0, -8, 333, 42);
  p.oval('#8994b4', -29, -5, 197, 17);
  cottage(p, -172, 0, 2.3, true, ending >= 0 && ending % 2 === 1);
  p.glow(80, -54, 126, '#ffac34', 0.67);
  p.at(-15, 0, 1.2);
  heroine(p, t, 0, 0, 0, true);
  p.up();
  const who =
    ending < 0
      ? players[a]
      : (['juro', 'ruza', 'simon', 'zofa', 'stag', 'zofa', 'ruza', 'simon'][ending] as Actor);
  actor(p, who, 160, 1, t, -1, who === 'stag' ? 0.88 : 1.38, true);
  for (let j = 0; j < (ending < 0 ? 3 : 12); j++) {
    const angle = (j / (ending < 0 ? 2 : 11)) * Math.PI;
    spark(p, Math.cos(angle) * 280, -96 - 199 * Math.sin(angle), 0.61, t + j);
  }
  p.up();
}

export function performancePlate(
  p: Paint,
  size: Size,
  board: Play,
  path: Course,
  current: Step,
  suggest: string,
  time: number,
  from: string,
  phase: number
) {
  const { w, h } = size;
  const k = Math.min(w / 770, h / 440, 1.47);
  for (const edge of board.links) {
    const open =
      !(edge.crack & current.broken) &&
      (edge.kind === 'moon' ? current.moon : edge.kind === 'sun' ? !current.moon : true);
    walk(p, edge, path[edge.from], path[edge.to], k, open, !!other(edge, current.at));
  }
  for (const name of board.pins) {
    const { x, y } = path[name];
    const linked = board.links.some(
      (e) => other(e, current.at) === name && !breakReason(board, current, e)
    );
    const q = board.lights.indexOf(name);
    island(p, x, y, k, linked, name === current.at || name === suggest);
    if (name === board.door) {
      const open = current.lit === total(board);
      cottage(p, x, y - 6 * k, k * 1.04, open);
      if (!open) {
        p.at(x, y - 22 * k, k);
        p.oval(ink, 0, 0, 15);
        p.stroke(pearl, 2.7, 'M-7 8V-2H7V8ZM-4-3V-7Q0-13 4-7V-3');
        p.up();
      } else p.glow(x, y - 30 * k, 58 * k, '#ffc450', 0.7);
    }
    if (board.bells.includes(name)) clapper(p, x, y - 4 * k, k, time);
    if (q !== -1) {
      if (!(current.lit & (1 << q))) spark(p, x, y - 7 * k, k, time + q * 1.7);
      else p.star(cream, x, y - 5 * k, 9 * k);
    }
    if (linked) {
      p.star(pearl, x, y + 18 * k, 8 * k);
      if (suggest === name) {
        p.at(x, y + 24 * k + Math.cos(time * 4) * 4, k);
        p.shape('#fff6a8', 'M0 0L16 16H7V33H-7V16H-16Z', ink, 2.5);
        p.up();
      }
    }
  }
  const start = path[from],
    end = path[current.at];
  const slide = phase * phase * (3 - 2 * phase);
  const x = start.x + (end.x - start.x) * slide;
  const y = start.y + (end.y - start.y) * slide - 8 * k * Math.sin(phase * Math.PI);
  const dir = end.x > w * 0.8 ? -1 : end.x < w * 0.2 ? 1 : start.x > end.x ? -1 : 1;
  p.oval('#30243f9c', x, y, 28 * k, 7 * k);
  p.glow(x + 26 * k * dir, y - 53 * k, 80 * k, '#ffb644', 0.55);
  const s = Math.min(k * 0.685, Math.max(k * 0.46, (y - 6) / 166));
  p.at(x, y, s * dir, s);
  heroine(p, time, phase * tau * 2, phase === 1 ? 0 : 1, 0, true);
  p.up();
  if (phase > 0.56 && phase < 1 && board.lights.includes(current.at)) {
    for (let j = 0; j < 8; j++) {
      const angle = (j / 8) * tau,
        reach = 90 * k * (phase - 0.56) * 2;
      p.star(
        pearl,
        x + Math.cos(angle) * reach,
        y - 16 * k + Math.sin(angle) * reach,
        7 * k * (1 - phase) * 2
      );
    }
  }
  if (finished(board, current)) {
    for (let j = 0; j < 8; j++) {
      const a = j * (tau / 8) + time * 0.32;
      p.star(pearl, x + Math.cos(a) * 60 * k, y - 50 * k + Math.sin(a) * 58 * k, (3 + (j % 3)) * k);
    }
  }
}
