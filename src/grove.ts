import { type Ink, type Paint, type Roll, pick, seed, tau, daisy } from './paint.ts';
import { type Place, seeds, width, ground } from './world.ts';
import { fir } from './sky.ts';

type Soil = {
  trunk: string[];
  leaves: string[];
  moss: string[];
  stone: string[];
  bloom: string[];
};
const common: Soil = {
  trunk: ['#142c31', '#24403d', '#445447', '#956a43'],
  leaves: ['#152e32', '#25443c', '#54633f', '#b48a3d', '#e3b04d'],
  moss: ['#0c252c', '#153836', '#2d5141', '#717239', '#c19c44'],
  stone: ['#182d31', '#404139', '#805839', '#b47d48', '#edb568'],
  bloom: ['#f45838', '#ffb444', '#ffe8ac'],
};
const soils: Record<Place, Soil> = {
  home: common,
  river: {
    trunk: ['#132337', '#24374b', '#316065', '#79a18a'],
    leaves: ['#17253a', '#1d4350', '#295953', '#558565', '#a8bd79'],
    moss: ['#0e2032', '#163745', '#23514e', '#48806b', '#98b673'],
    stone: ['#132537', '#243e44', '#386263', '#729789', '#c8caa1'],
    bloom: ['#ffa48f', '#fff0d3', '#5adac8'],
  },
  wood: {
    trunk: ['#212933', '#383238', '#593736', '#a85736'],
    leaves: ['#392732', '#693237', '#ab4034', '#d66934', '#ffad45'],
    moss: ['#14242a', '#283335', '#464439', '#977034', '#eba23a'],
    stone: ['#252830', '#593433', '#9c4a31', '#c87038', '#f4ab54'],
    bloom: ['#ff5949', '#ffb13c', '#fff4bd'],
  },
  glade: {
    trunk: ['#1a2437', '#253549', '#28525c', '#69897c'],
    leaves: ['#1b243e', '#193947', '#2d5a5d', '#488779', '#94c697'],
    moss: ['#101f32', '#173344', '#225253', '#40877a', '#9eb38d'],
    stone: ['#1a2340', '#383657', '#644b68', '#977193', '#dca4a7'],
    bloom: ['#54fdcb', '#ef92b5', '#ffdfb6'],
  },
  peak: {
    trunk: ['#112134', '#1c3648', '#376372', '#84b2ba'],
    leaves: ['#142536', '#193d4a', '#2a5761', '#7ba6a5', '#d4ddc9'],
    moss: ['#102235', '#233d51', '#467080', '#95b3b0', '#feecd4'],
    stone: ['#122437', '#30495c', '#527486', '#9bb8bf', '#ffedcf'],
    bloom: ['#e76044', '#fff8d2', '#b0ddcd'],
  },
  bell: {
    ...common,
    trunk: ['#1e2131', '#343041', '#544048', '#a15a4a'],
    moss: ['#131f2d', '#24303b', '#414043', '#835048', '#d4754a'],
    stone: ['#1b2331', '#403039', '#835045', '#b76a48', '#eb8854'],
  },
};

export function blade(p: Paint, x: number, y: number, len: number, w: number, angle: number, c: Ink) {
  const u = Math.sin(angle),
    v = -Math.cos(angle);
  const a = x + u * len,
    b = y + v * len,
    mx = x + u * len * 0.46,
    my = y + v * len * 0.46;
  p.poly(c, [x, y, mx - v * w * 0.6, my + u * w * 0.8, a, b, mx + v * w, my - u * w]);
}

function tuft(p: Paint, r: Roll, x: number, y: number, h: number, c: string[], lo: number, hi: number) {
  for (let i = 0; i < 9; i++) {
    blade(
      p,
      x + r(-2, 2),
      y,
      h * r(0.32, 1.08),
      h * r(0.04, 0.14),
      r(-1.28, 1.4),
      c[Math.floor(r(lo, hi + 0.999))]
    );
  }
}

export function frond(
  p: Paint,
  x: number,
  y: number,
  length: number,
  angle: number,
  c: string,
  c2: string
) {
  p.at(x, y, length / 100, length / 100, angle);
  const pos = (t: number) => [t * t * 49, -t * 112 + t * t * 32];
  const stem: number[] = [];
  for (let i = 0; i <= 11; i++) {
    const t = i / 11;
    const [u, v] = pos(t);
    const size = 25 * Math.sin(t * 2.9) + 6;
    stem.push(u, v);
    if (i > 0) {
      blade(p, u, v, size, size * 0.23, t * 0.82 - 1.09, c);
      blade(p, u, v, size * 0.82, size * 0.25, t * 0.85 + 1.15, c2);
    }
  }
  p.line(c2, 2.1, ...stem);
  p.up();
}

function bloom(p: Paint, r: Roll, x: number, y: number, size: number, c: string, stem: string) {
  p.at(x, y, size, size, r(-0.61, 0.53));
  p.stroke(stem, 1.75, 'M0 0 Q7 -14 0 -35');
  p.shape(stem, 'M3 -12Q6 -27 17 -25Q16 -18 3 -12M3-6Q-10-12-9-24Q-2-22 3-6');
  if (r() < 0.61) {
    p.shape(c, 'M0-29Q-9-35-7-43L-3-39L0-46L3-39L7-43Q8-35 0-29');
    p.oval('#ffdc78', 0, -34, 1.8);
  } else daisy(p, 0, -34, 0.66, c, '#ffc450', 6, r());
  p.up();
}

function tuftCloud(p: Paint, r: Roll, x: number, y: number, radius: number, c: string, light?: string) {
  const n = Math.round(r(13, 25));
  const coords: number[] = [];
  const lean = r(-0.27, 0.26);
  p.at(x, y, 1, r(0.42, 0.79), lean);
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n;
    const l = radius * r(0.65, 1.16);
    coords.push(Math.cos(a) * l, Math.sin(a) * l);
    const u = a + tau / (n * 3);
    coords.push(Math.cos(u) * l * 0.82, Math.sin(u) * l * 0.78);
  }
  p.poly(c, coords);
  for (let i = 0; i < n; i++) {
    const px = coords[i * 4],
      py = coords[i * 4 + 1];
    blade(p, px, py, r(5, 26), r(2, 7), r(-2, 2), light && i % 4 === 0 ? light : c);
  }
  p.up();
}

// A hand cut trunk with alternating ribbons of dark wood, rim light and roots.
export function oak(
  p: Paint,
  r: Roll,
  place: Place,
  x: number,
  y: number,
  scale: number,
  sign: number,
  dark = false
) {
  const soil = soils[place];
  const t = soil.trunk,
    l = soil.leaves;
  p.at(x, y, scale * sign, scale);
  if (dark) p.fade(0.91);
  for (let i = 0; i < 55; i++) {
    const a = r(-240, 330),
      b = r(-680, -443);
    tuftCloud(p, r, a, b + Math.abs(a) * 0.23, r(55, 140), l[Math.floor(r(0, 3.98))], l[4]);
  }
  p.shape(
    t[1],
    'M-143 0L-69-30L-52-74L-65-139L-39-232L-48-324L-125-409L-177-419L-249-462L-173-433L-136-429L-179-505L-149-490L-91-421L-50-408L-78-524L-42-463L-33-541L-17-606L-3-462L14-425L83-490L148-606L127-496L216-539L123-467L49-375L26-309L38-247L21-155L41-48L86-22L171 4L65 3L8-7L-17 10Z'
  );
  p.shape(
    t[0],
    'M-139 0L-71-32L-55-72L-64-139L-39-234L-48-326L-130-416L-169-430L-119-420L-43-361L-31-332L-7-387L-21-323L-14-299L-28-261L-28-227L-12-209L-30-137L-11-177L-12-129L-31-81L-5-23L67 4Z'
  );
  p.shape(
    t[2],
    'M129 0L37-36L20-61L16-126L7-155L31-245L18-290L20-346L39-371L64-407L47-367L26-309L38-247L21-155L41-48L86-22Z'
  );
  p.shape(
    t[1],
    'M-6-314L23-384L71-433L165-463L209-458L258-491L313-566L301-534L378-585L325-527L298-512L270-467L207-431L174-436L81-390L42-352Z'
  );
  p.shape(t[2], 'M41-349L83-405L152-438L207-446L261-477L301-534L283-475L210-431L174-436L79-388Z');
  p.shape(
    t[3],
    'M52-365L85-404L151-432L92-400ZM166-439L209-434L272-477L211-438ZM33-248L17-179L23-241L12-304ZM26-84L14-136L37-58L70-31L39-42Z'
  );
  p.stroke(
    t[2],
    3,
    'M-41 -63Q-54 -116 -21 -176M-47 -96L-52-137L-30-231M7-386L-7-335L0-263L-14-196M4 -32L-9-73L4-124'
  );
  p.stroke(t[0], 4, 'M-66 -3Q9-52 -3-103M-12 -6L-25-38L-33-107M-24-375L-44-451M45-382L93-425L158-451');
  for (let i = 0; i < 66; i++) {
    const px = r(-30, 20),
      py = r(-348, -29);
    p.poly(pick(r, [t[0], t[2], t[3]]), [px, py, px + r(1, 3), py + 7, px + r(-4, 4), py + r(10, 27)]);
  }
  for (const [u, v, h] of [
    [65, -412, 26],
    [127, -448, 22],
    [227, -452, 14],
    [-101, -421, 27],
    [-41, -49, 46],
    [9, -19, 37],
  ]) {
    tuftCloud(p, r, u, v, h + 13, l[1], l[3]);
    tuftCloud(p, r, u + 8, v - 10, h, l[2], l[4]);
  }
  for (let i = 0; i < 6; i++) {
    const px = r(63, 266),
      py = -385 - (px - 64) * 0.39;
    const len = r(42, 181);
    const vine: number[] = [];
    for (let j = 0; j < len; j += 12) {
      const vx = px + Math.sin(j / 29 + i) * 5;
      vine.push(vx, py + j);
      blade(p, vx, py + j, r(9, 21), r(3, 6), j % 24 ? 2.4 : -2.35, pick(r, [l[1], l[2], l[3]]));
    }
    p.line(l[0], 1.6, ...vine);
  }
  for (let i = 0; i < 23; i++) {
    const px = r(-266, 286);
    const py = r(-583, -477) + Math.abs(px) * 0.18;
    tuftCloud(p, r, px, py, r(46, 102), l[Math.floor(r(0, 3.97))], l[4]);
  }
  if (dark) {
    p.shape('#0b2228a0', 'M-68 0L-39-183L-47-390L-1-279L18-139L6-23Z');
  }
  p.up();
}

export function boulder(p: Paint, r: Roll, x: number, y: number, scale: number, place: Place) {
  const a = soils[place].stone;
  p.at(x, y, scale, scale, r(-0.24, 0.24));
  p.shape(a[1], 'M-64 4L-47-33L-10-48L25-44L55-25L62 3Z');
  p.shape(a[0], 'M-61 3L-41-33L-29-21L-9-31L8-5L56-12L63 3Z');
  p.shape(a[2], 'M-48-32L-7-51L24-46L49-28L16-23L-6-29L-28-22Z');
  p.shape(a[3], 'M-48-32L-7-51L24-46L-9-44L-33-30Z');
  p.shape(a[4], 'M-14-50L-3-52L17-47L1-48L-6-43Z');
  p.line(a[3], 1.6, -22, -29, -6, -37, 17, -32, 7, -31);
  if (place === 'peak')
    p.shape('#e2e5d7', 'M-53-24Q-47-49-20-50Q22-58 52-28L27-31L14-26L-8-30L-25-27L-30-17L-36-28Z');
  p.up();
}

export function forestLine(p: Paint, r: Roll, id: Place) {
  const soil = soils[id];
  const big: Record<Place, number[]> = {
    home: [0, 170, 563, 2330, 2680, 2790],
    river: [15, 375, 2250, 2590, 2740],
    wood: [0, 396, 805, 1363, 1844, 2256, 2488, 2788],
    glade: [20, 373, 869, 2060, 2450, 2750],
    peak: [0, 298, 425, 1790, 2345, 2710],
    bell: [18, 445, 2176, 2540, 2745],
  };
  for (const x of big[id]) {
    const tall = id === 'wood' || id === 'glade';
    for (let i = 0; i < 7; i++) {
      const xx = x + r(-170, 170);
      fir(
        p,
        r,
        xx,
        ground(id, xx) - 29,
        r(125, tall ? 440 : 338),
        soil.trunk[1],
        soil.trunk[2],
        id === 'peak' ? '#9eb9c4' : ''
      );
    }
  }
  if (id !== 'river') {
    for (let i = 0; i < 92; i++) {
      const x = r(0, width);
      const y = ground(id, x);
      tuftCloud(p, r, x, y - r(30, 65), r(37, 111), pick(r, soil.leaves.slice(0, 3)), soil.leaves[3]);
    }
  }
  for (const x of big[id]) {
    const y = ground(id, x) - 26;
    if (id === 'peak') {
      fir(p, r, x, y, r(315, 522), soil.trunk[0], soil.leaves[2], '#ccd8ce');
    } else if (id !== 'river' || x !== 375) {
      oak(p, r, id, x, y, r(0.94, 1.44), x < width / 2 ? 1 : -1);
    }
    for (let i = 0; i < 8; i++) {
      const xx = x + r(-180, 180);
      boulder(p, r, xx, ground(id, xx) - 29, r(0.3, 1.35), id);
    }
  }
}

export function pathFloor(p: Paint, r: Roll, id: Place) {
  const soil = soils[id],
    m = soil.moss,
    a = soil.stone;
  const turf: number[] = [],
    foot: number[] = [];
  for (let x = -25; x < width + 60; x += 9) {
    const y = ground(id, x);
    const delta = r(-6, 6);
    turf.push(x, y - 38 + delta);
    foot.push(x, y + 18 + delta);
  }
  const end = [width + 64, 720, -42, 720];
  p.poly(p.wash(528, 640, m[2], m[1], m[0]), [...turf, ...end]);
  for (let i = 0; i < 300; i++) {
    const x = r(0, width);
    tuft(p, r, x, ground(id, x) - r(33, 41), r(10, 53), m, 1, 4);
  }
  for (let i = 0; i < 118; i++) {
    const x = r(0, width);
    bloom(p, r, x, ground(id, x) - r(28, 38), r(0.33, 1.12), pick(r, soil.bloom), m[2]);
  }
  for (let i = 0; i < 31; i++) {
    const x = r(0, width);
    frond(p, x, ground(id, x) - 32, r(31, 83), r(-1.2, 0.7), m[2], m[3]);
  }
  const path = turf.map((v, i) => (i % 2 ? v + 15 : v));
  p.poly(p.wash(534, 636, a[2], a[1], a[0]), [...path, ...end]);
  for (let j = 0; j < 3; j++) {
    for (let x = -30; x < width + 70;) {
      const w = r(26, 102),
        h = r(10, 20);
      const y = ground(id, x) - 21 + 15 * j + r(-3, 4);
      p.poly(pick(r, j > 1 ? [a[1], a[2]] : [a[2], a[3], a[3]]), [
        x,
        y + 4,
        x + 12,
        y,
        x + w * 0.87,
        y + 1,
        x + w,
        y + h * 0.68,
        x + 0.68 * w,
        y + h,
        x + 7,
        y + h - 2,
      ]);
      p.line(a[j < 2 ? 4 : 3], r(0.4, 1.8), x + 6, y + 3, x + 14, y + 1, x + r(0.54, 0.91) * w, y + 2);
      x += w - r(-3, 7);
    }
  }
  if (id === 'peak') {
    p.poly('#dbe3da', [...path, ...end]);
    for (let i = 0; i < 140; i++) {
      const x = r(0, width);
      p.oval(
        pick(r, ['#a6c0c1', '#d6d6c6', '#edf4e0']),
        x,
        ground(id, x) + r(-17, 16),
        r(2, 30),
        r(0.6, 3)
      );
    }
  }
  for (let i = 0; i < 730; i++) {
    const x = r(-20, width);
    const y = ground(id, x) + r(-24, 17);
    p.oval(pick(r, [a[4], a[1], a[3]]), x, y, r(0.5, 4.7), r(0.4, 1.8), r(-0.69, 0.67));
  }
  p.poly(p.wash(579, 660, m[1], m[0]), [...foot, ...end]);
  for (let i = 0; i < 494; i++) {
    const x = r(0, width);
    const y = ground(id, x) + r(16, 54);
    tuft(p, r, x, y, r(6, 22), m, 0, 3);
  }
  for (let i = 0; i < 85; i++) {
    const x = r(0, width);
    const y = ground(id, x);
    if (i % 2) boulder(p, r, x, y + 57, r(0.23, 0.71), id);
    else frond(p, x, y + 56, r(24, 56), r(-1.3, 0.77), m[0], m[2]);
  }
}

export const frontWidth = 3400;
export function nearPlants(p: Paint, id: Place) {
  const r = seed(seeds[id] * 9);
  const soil = soils[id],
    m = soil.moss,
    l = soil.leaves;
  const deep = id === 'glade' ? '#0d192b' : '#091f25';
  const base: number[] = [];
  for (let x = -15; x < frontWidth + 75; x += 21) {
    const y = 658 + 24 * Math.sin(x / 110) + r(-8, 8);
    base.push(x, y);
  }
  p.poly(deep, [...base, frontWidth + 76, 720, -35, 720]);
  for (let i = 0; i < 157; i++) {
    const x = r(0, frontWidth);
    const y = 676 + 21 * Math.sin(x / 110) + r(-10, 22);
    tuftCloud(p, r, x, y, r(38, 93), deep, m[1]);
    tuft(p, r, x, y, r(35, 97), m, 0, 2);
    if (i % 4 === 1) {
      for (let j = 0; j < 4; j++)
        bloom(p, r, x + r(-32, 32), y, r(0.83, 1.58), pick(r, soil.bloom), m[2]);
    }
    if (i % 2) {
      frond(p, x, y + 22, r(46, 115), r(-1.41, 0.63), m[0], m[2]);
    }
  }
  for (const x of [180, 790, 1580, 2180, 2760, 3250]) {
    const s = r(0.78, 1.17);
    p.at(x, -24, s * (x % 4 === 0 ? 1 : -1), s);
    p.shape(deep, 'M-281-25H164L96 23L32 32L-13 57L-107 86L-195 78L-153 66L-71 48L-13 17Z');
    for (let i = 0; i < 24; i++) {
      const xx = r(-195, 153);
      const yy = r(-34, 4) - xx * 0.28;
      tuftCloud(p, r, xx, yy, r(27, 65), pick(r, [deep, m[0], m[1]]), l[2]);
    }
    p.up();
  }
  p.block(p.wash(629, 725, deep + '00', deep + 'e2'), 0, 629, frontWidth, 91);
}
