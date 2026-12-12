import { type Paint, daisy, trim, tau } from './paint.ts';
import { bell, lantern, fujara } from './houses.ts';
import { type Actor } from './world.ts';

const outline = '#271f30',
  umber = '#58313a',
  flesh = '#ffbf8b',
  shade = '#c56b54';
const scarlet = '#e5442d',
  maroon = '#902437',
  gold = '#ffbf53';
const milk = '#fff2ca',
  linen = '#eece9c',
  spruce = '#14595c';

function eyes(p: Paint, t: number, face: 'mila' | 'simon' | 'ruza' | 'juro' | 'zofa') {
  const close = Math.sin(t * 2 + face.length) > 0.989;
  const color = face === 'simon' ? '#ffd864' : face === 'ruza' ? '#198681' : '#432435';
  const narrow = face === 'ruza' || face === 'zofa';
  for (const [x, s] of [
    [-5, 1],
    [13, 0.75],
  ]) {
    p.at(x, 0, s, 1);
    p.shape(outline, 'M-8 -7Q-5-13 5-9L5-7Q-1-10-8-7');
    if (!close) {
      p.shape('#fff5d5', 'M-6 0Q-1-7 5-2Q6 4-2 4Q-4 4-6 0');
      p.oval(color, 1, 0.1, narrow ? 3.2 : 3.5, narrow ? 3.1 : 4.65);
      p.oval(outline, 1.6, -0.25, 1.9, 3.55);
      p.oval(milk, 2.4, -1.7, 1.2);
      p.shape(outline, 'M-8-4L-4-3Q2-8 6-1Q1-4-5 0Z');
    } else p.stroke(outline, 1.6, 'M-5-2Q0 3 5-1');
    p.up();
  }
}

function youngFace(p: Paint, t: number, talk: boolean) {
  p.shape(flesh, 'M-22-9Q-19-25 2-23Q20-24 19-4L19 6Q18 14 8 19Q-1 23-14 14Q-23 11-22-9', outline, 1.3);
  p.shape('#e68a5f', 'M-18-8L-11 3L-10 10Q-4 17 7 19Q-8 23-18 9Z');
  p.oval(flesh, -17, 6, 6.8, 6.3);
  p.stroke(shade, 1.6, 'M-20 6Q-17 1-15 7L-18 9');
  p.oval('#e97458ad', -8, 6, 6.4, 3);
  p.oval('#ee795f', 17, 5, 2.5, 2.2);
  eyes(p, t, 'mila');
  for (const [x, y] of [
    [-10, 5],
    [-7, 6],
    [-4, 5],
  ])
    p.oval('#a7433d', x, y, 0.6);
  p.shape('#ca7055', 'M9 0L13 5L8 6L10 4Z');
  if (talk) p.oval('#9c3940', 7, 11, 3.1, 1.4 + Math.cos(t * 14) * 0.9);
  else p.stroke('#95393b', 1.45, 'M3 11Q7 14 11 10');
  p.oval(gold, -16, 13, 2.1);
  p.star(milk, -16, 17, 3.2);
}

function wreath(p: Paint, t: number, pale: boolean) {
  p.at(0, 0, 1, 1, Math.sin(t * 1.1) * 0.025);
  p.shape(
    '#29634e',
    'M-20-10Q-31-16-30-28L-22-22L-23-35Q-18-34-15-29L-11-40L-5-29L1-39L8-32L16-36L14-24L26-30L22-16L13-15Q0-25-20-10'
  );
  p.stroke('#8eb44d', 1.3, 'M-20-15L-28-25M-12-24L-11-35M5-26L2-35M14-22L22-27');
  for (let i = 0; i < 6; i++) {
    const x = -24 + 8.5 * i,
      y = -24 + Math.abs(x - 2) * 0.34;
    daisy(
      p,
      x,
      y,
      i === 1 || i === 4 ? 0.71 : 0.46,
      i % 2 ? (pale ? '#ef7ca7' : scarlet) : milk,
      i % 2 ? gold : '#ed8b2f',
      i % 2 ? 8 : 6,
      i * 0.3
    );
  }
  p.up();
}

function braid(p: Paint, t: number, run: number, cover: boolean) {
  const a = 0.12 * Math.sin(t * 2.9) + run * 0.8 + (cover ? 0.38 : 0);
  p.at(-18, 10, 1, 1, a);
  p.shape('#392333', 'M-8-5Q3-11 4 3L0 34L-6 49L-12 15Z');
  for (let i = 0; i < 5; i++) {
    p.at(-4 + Math.sin(t + i * 0.5) * 1.25, 5 + i * 8, 0.98 - i * 0.09);
    p.oval('#773839', -3, 1, 5, 9, -0.6);
    p.oval('#462634', 3, 2, 5, 9, 0.66);
    p.line('#ae4e39', 1.4, -5, -4, -1, 1);
    p.up();
  }
  p.at(-5, 47, 1, 1, Math.sin(t * 2.9) * 0.26);
  p.shape('#492530', 'M-3-3L4-3Q10 10 5 19Q-5 12-3-3Z');
  p.shape(scarlet, 'M0 0L-10-3L-13 6L-1 3L7 9L11-1ZM-2 0L-12 21L-7 17L-4 22L2 2Z');
  p.oval(gold, 0, 1, 2.7);
  p.up();
  p.up();
}

function boot(p: Paint, x: number, y: number, a: number, light: boolean) {
  p.at(x, y, 1, 1, a);
  p.shape(light ? '#853c2d' : '#4d2630', 'M-9-3L7-2L6 21L10 36Q21 39 15 45H-8L-6 32L-9 5Z', outline, 2);
  p.shape(light ? '#cd5530' : '#8b352b', 'M-4 8L4 6L3 25L8 36L2 35L-2 25Z');
  p.line(gold, 2, -7, 11, 6, 9);
  p.line('#eb8241', 1.5, -4, 36, 2, 33);
  p.line(outline, 3, -8, 44, 16, 44);
  p.up();
}

export function heroine(p: Paint, t: number, stride = 0, speed = 0, pose = 0, cover = false) {
  const move = Math.sin(stride) * speed;
  const lift = Math.abs(Math.cos(stride)) * speed;
  const bob = Math.sin(t * 2.65) * 1.18 - lift * 3.1;
  p.at(0, 0);
  boot(p, -8, -46 - Math.max(0, Math.cos(stride)) * speed * 7, move * 0.62, false);
  boot(p, 7, -46 - Math.max(0, -Math.cos(stride)) * speed * 7, -move * 0.61, true);
  p.at(0, bob, 1, 1, 0.05 * speed);
  // Two independently moving ends of the woven shoulder wrap.
  p.at(
    -14,
    -101,
    1 + speed * 0.35 + (cover ? 0.52 : 0),
    1,
    0.25 * speed + Math.sin(t * 2.35) * 0.084 + (cover ? 0.19 : 0)
  );
  p.shape(maroon, 'M4 0Q-24 3-39 24T-75 38L-68 46L-79 51Q-52 57-31 31T0 19Z', outline, 1.2);
  p.shape(scarlet, 'M1 2Q-22 8-38 27T-75 38Q-55 54-32 31T0 15Z');
  p.at(-2, 4, 1, 1, 0.16 * Math.cos(t * 2.11));
  p.shape(maroon, 'M7 6Q-19 10-42 44Q-47 60-61 58L-52 64L-54 70Q-24 64-14 30L3 25Z');
  p.stroke('#f68939', 2, 'M2 14Q-20 20-31 46L-41 56');
  p.up();
  p.up();
  if (!cover) {
    p.at(13, -91, 1, 1, 0.11 - move * 0.68 + pose * 0.75);
    p.shape(linen, 'M-6 0Q7-10 12 3L16 22L7 26Q-1 15-6 0Z', outline, 1.8);
    p.shape(shade, 'M7 22L15 19L24 36Q26 46 16 43L12 36Z', outline, 1.5);
    p.up();
  }
  p.shape('#233446', 'M-12-75L16-74Q19-55 36-32Q17-17-20-24L-40-30Q-17-48-12-75Z', outline, 2.6);
  p.shape(
    spruce,
    'M-12-75Q-11-49-33-31L-17-29L-10-41L-12-28L-3-27L0-56L8-26L16-27L8-62L23-30L32-32L14-74Z'
  );
  p.stroke('#5ebfa1', 2.2, 'M-34-33Q-5-18 32-32');
  p.stroke(linen, 3.3, 'M-32-37Q-4-23 30-36');
  p.shape(milk, 'M-8-74H13L24-37Q4-32-9-36L-16-39Z', umber, 1.1);
  p.shape('#deb681', 'M-9-73L-1-72L-8-41L2-39L-11-38L-15-40Z');
  p.stroke(scarlet, 1.6, 'M-10-42L19-42M4-44V-58M4-50L11-56M4-47L-2-52');
  daisy(p, 4, -58, 0.48, '#d73331', gold, 6);
  p.shape(maroon, 'M-19-98Q-1-106 18-98L15-71Q-3-66-16-71Z', outline, 1.3);
  p.shape('#fc5734', 'M-12-95L3-78L15-96L13-73L-10-75Z');
  p.shape(milk, 'M-7-100H14L3-84Z');
  p.stroke(gold, 1.5, 'M-9-94L3-81L14-92M3-81V-73');
  p.block(umber, -16, -74, 33, 5);
  p.oval(gold, 4, -71, 3.7);
  p.oval('#276056', 4, -71, 2.2);
  // Apron pocket and leather satchel.
  p.at(-16, -67, 1, 1, move * 0.1);
  p.shape('#a84629', 'M-10-3L8-7L11 7Q5 16-8 14Z', outline, 1.5);
  p.shape('#de8032', 'M-10-4L9-6L9 1L0 6L-10 3Z', umber, 1.2);
  p.oval(gold, 0, 4, 1.9);
  p.up();
  p.at(0, -119, 1, 1, Math.sin(t * 1.9) * 0.036 + (cover ? -0.05 : 0));
  p.shape('#472332', 'M-16 13Q-31 10-28-9Q-26-26-11-28Q30-34 19 9L13 16Z', outline, 2);
  youngFace(p, t, false);
  p.shape(
    '#693139',
    'M-19 4Q-30-8-17-23L2-27Q23-28 22-4Q16-5 13-16Q13-6 6-8L1-17Q-1-7-10-5L-14-1Q-9 8-17 12Z',
    outline,
    1
  );
  p.shape('#9d4432', 'M-20-4Q-17-18-7-20Q-11-16-10-12L0-21L-5-12L-11-8L-11-12Z');
  p.line('#e47d37', 1.2, -17, -9, -11, -16);
  braid(p, t, speed, cover);
  wreath(p, t, false);
  p.up();
  p.shape(scarlet, 'M-20-102Q-2-95 13-103L18-96L9-91Q-6-88-22-98Z', maroon, 1.6);
  p.stroke('#ff9c40', 1.8, 'M-15-98Q0-92 14-99');
  p.at(-14, -94, 1, 1, move * 0.57);
  p.shape(milk, 'M-8 1Q-2-7 6 1Q14 11 5 23L-6 25Q-16 17-8 1', outline, 1.5);
  p.shape(linen, 'M-10 7Q-9 21 3 20L-5 23Q-12 18-10 7Z');
  p.stroke('#b84232', 2, 'M-7 12L4 10M-5 16L7 14');
  p.at(0, 22, 1, 1, -0.38 + pose * 0.91 + (cover ? 1.16 : 0));
  p.shape(flesh, 'M-6-2L5-2L9 19Q10 28 1 27L-3 21Z', outline, 1.45);
  p.shape(scarlet, 'M-7-1L6-2L6 5L-6 6Z');
  p.oval(flesh, 3, 22, 6, 6.5);
  p.up();
  p.up();
  const arm = -0.38 + pose * 0.91 + (cover ? 1.16 : 0);
  const a = move * 0.57;
  const lx = -14 - 22 * Math.sin(a) - 22 * Math.sin(a + arm) + 3;
  const ly = -94 + 22 * Math.cos(a) + 22 * Math.cos(a + arm);
  if (!cover) {
    // The small hand bell is suspended rather than rigidly attached to the wrist.
    bell(p, lx, ly + 3, 0.094, -move * 0.38 + Math.sin(t * 2.2) * 0.09);
    p.glow(lx, ly + 20, 26, '#ffb127', 0.49);
  }
  p.up();
  if (cover) {
    p.at(13, -88, 1, 1, 0.09);
    p.shape(milk, 'M-5-5Q8-13 15 3L22 7L17 19Q-1 22-5-5Z', outline, 1.8);
    p.shape(flesh, 'M17 7L38-4Q48-9 49 1L41 6L18 17Z', outline, 1.4);
    p.line(scarlet, 4, 19, 6, 23, 16);
    p.oval(flesh, 44, 1, 6, 5.6);
    p.up();
    lantern(p, 56, -66, 1.43, t);
  }
  p.up();
}

function grandmother(p: Paint, t: number, talk: boolean) {
  p.at(0, Math.sin(t * 2.1) * 0.69);
  p.shape(outline, 'M-23-21H21L28-5L29 0H-31L-29-8L-23-10Z');
  p.shape('#26334a', 'M-19-91Q0-101 18-91L30-22L35-7Q1-3-34-7L-31-48Z', outline, 2);
  p.shape('#505979', 'M-18-67L-23-11L-8-13L-5-44L2-13L13-12L12-50L20-10L29-11L20-65Z');
  trim(p, -29, -14, 57, 9, linen);
  p.shape('#be4134', 'M-8-61L16-62L21-21Q0-15-17-22Z', outline, 1.5);
  p.stroke(gold, 2, 'M-12-25Q-1-21 17-24M3-28V-48M3-30L-6-36M3-32L11-40');
  daisy(p, 3, -47, 0.54, milk, gold, 7);
  p.at(0, -105, 1, 1, Math.cos(t * 1.36) * 0.055);
  p.shape('#335062', 'M-24 21Q-38-27-5-33Q21-33 23-8L29 22L-12 34Z', outline, 2);
  p.shape('#e8956e', 'M-16-5Q-16-22 5-19Q19-16 18-1L24 5L18 8Q18 19 7 20Q-7 21-15 7Z', umber, 1.3);
  p.oval('#d16456', -9, 6, 6, 3);
  p.shape('#d4c8ae', 'M-19 5Q-29-13-9-22Q17-25 20-8Q12-8 5-16L-1-9L-4-14Q-9-2-19 5');
  eyes(p, t, 'zofa');
  for (const x of [-4, 14]) p.ring(gold, 1.3, x, 2, 7);
  p.line(gold, 1.2, 3, 2, 7, 2);
  p.stroke('#8c3b39', 1.4, talk ? 'M1 11Q7 18 12 11Z' : 'M1 12Q8 15 12 11');
  p.stroke('#8f5247', 0.96, 'M-9 8L-6 10M-10 10L-7 12M-11-5L-14-7M-10-3L-13-3');
  p.shape(milk, 'M-23 20Q-33-21-5-34Q14-37 23-14Q-1-39-15-10L-14 6L-1 23Z');
  p.stroke('#ed8441', 2, 'M-20 2Q-20-24 3-28');
  daisy(p, -21, -8, 0.57, scarlet, gold);
  p.up();
  p.shape('#19666b', 'M-6-83L17-94L31-68L22-47L9-64L-16-68L-32-52L-36-80L-23-94Z', outline, 2);
  p.stroke(gold, 2, 'M-29-77L-5-68L21-81M-25-83L-5-74L15-85');
  p.oval(brassStone, -2, -79, 4);
  p.shape(milk, 'M-26-70Q-8-66-6-56L1-51L-12-40Q-35-44-31-63Z', outline, 1.8);
  p.shape(milk, 'M28-70L37-59L25-44L18-54L20-63Z', outline, 1.5);
  p.shape('#e8956e', 'M-9-51L10-47L14-55Q28-58 26-46L15-40L-10-41Z', umber, 1.4);
  p.at(23, -49, 1, 1, 0.07 * Math.cos(t * 2));
  bell(p, 0, 0, 0.104, 0);
  p.up();
  p.up();
}
const brassStone = '#f9a040';

function waterman(p: Paint, t: number, talk: boolean) {
  p.at(0, Math.cos(t * 2.23) * 1.35);
  p.shape(
    '#994431',
    'M-26-37H29L25-12L41-6L41-2Q17 2 6-4L7-18H-11L-8-4L-28 0L-40-1L-40-6L-29-11Z',
    outline,
    2
  );
  p.shape(
    '#175965',
    'M-46-17L-31-72Q-14-98 17-82Q31-73 39-21L22-29L10-22L0-38L-14-16L-22-23Z',
    outline,
    2.5
  );
  p.shape('#40957a', 'M-34-24L-23-65L-14-58L-4-51L-25-28ZM7-48L22-69L30-42L17-32Z');
  p.line(maroon, 6, -29, -40, 26, -42);
  p.line(scarlet, 2, -29, -43, 26, -45);
  p.oval(gold, 4, -41, 5);
  p.at(0, -96, 1, 1, 0.03 * Math.sin(t * 2.4));
  p.shape(
    '#103843',
    'M-39-4Q-34-29-6-28Q23-29 31-4L37 39L22 25L11 47L4 32L-22 48L-20 30L-42 40Z',
    outline,
    2
  );
  p.shape('#75be8b', 'M-29-11Q-19-27 4-20Q28-21 25-2L20 16L-17 21L-32 10Z', outline, 1.7);
  p.oval('#9ad693', -25, 5, 10, 9);
  p.at(0, -3, 1.12, 1);
  eyes(p, t, 'simon');
  p.up();
  p.shape('#469a73', 'M9-3Q30 2 18 8L4 7Z');
  p.oval('#f5b963', -17, 4, 4, 2.5);
  p.shape('#358779', 'M-31-8L-12-15L-14-7L-23 6L-16 28L-31 20L-28 34L-38 30Z');
  if (talk) p.oval(outline, 8, 17, 8, 5 + Math.sin(t * 11));
  p.shape(
    '#b9dea0',
    'M8 9Q-9 2-29 22L-17 21L-26 27Q-7 28 8 12Q17 25 31 16L23 14L37 12Q22 5 8 9Z',
    spruce,
    1.3
  );
  p.shape('#39745e', 'M-33-18L-29-65L17-70L25-20L51-15Q4 2-49-10L-54-16Z', outline, 2.3);
  p.shape('#235261', 'M-19-62L12-65L19-21L-8-16L-15-28Z');
  p.shape('#cb3932', 'M-32-31L24-37L27-22L-32-17Z');
  p.line(gold, 1.8, -31, -27, 22, -33);
  p.stroke('#79c784', 3, 'M-42-13L-10-11L44-17');
  p.stroke('#8bd680', 2, 'M-21-17Q-55-41-41-71');
  daisy(p, -25, -27, 0.87, '#ffce87', '#dd453c', 6);
  p.oval('#9e5634', -42, -63, 4, 12, 0.14);
  p.up();
  p.shape(spruce, 'M-31-76Q-52-54-30-40L-1-36L3-50L-21-54Z', outline, 2);
  p.oval('#94d692', 3, -45, 10, 7);
  p.shape('#e89242', 'M10-61H37L34-37H15Z', umber, 2);
  p.ring(brassStone, 3, 38, -52, 7, 9);
  p.oval(milk, 23, -60, 14, 4);
  p.oval('#77e0cf', 23, -60, 10, 2.2);
  p.star(milk, 22, -49, 5);
  p.up();
}

function spinner(p: Paint, t: number, talk: boolean) {
  p.at(0, -12 + Math.sin(t * 1.7) * 7);
  p.glow(0, -98, 142, '#75fadc', 0.24);
  for (const side of [-1, 1]) {
    p.at(0, -123, side, 1, 0.1 * Math.sin(t * 1.72 + side));
    p.shape(
      '#73d9c7a6',
      'M0-12Q39-28 33 11Q25 37 52 46Q75 59 59 80Q64 56 39 55Q17 47 16 33Q26 75 54 93L11 82L0 37Z'
    );
    p.stroke('#cbffe1', 1.6, 'M14-8Q36 9 23 25Q21 49 51 59');
    p.up();
  }
  p.shape('#826292', 'M-12-103L13-103Q11-62 44-23Q36-7 24-11L20 4L-9-4L-21 4L-50-14L-28-44Z');
  p.shape(
    p.wash(-98, -3, '#b3edcd', '#fffcd8', '#a1b7d3'),
    'M-11-103L11-103Q9-55 47-20L30-15L26-26L21-8L5-18L-4-9L-25-22L-36-8L-47-21Q-8-73-11-103Z'
  );
  p.shape('#a4cdd5', 'M-7-75Q-2-44-29-24L-15-31L-10-21L-5-38L-3-21L11-24L8-37L26-25Q9-48 5-75Z');
  for (let i = 0; i < 5; i++) p.star(milk, -24 + i * 12, -32 + Math.sin(i) * 6, 4.2);
  p.shape('#1f716e', 'M-17-107Q0-116 17-105L10-77L0-72L-13-78Z');
  p.stroke(gold, 2, 'M-12-81L1-76L11-81M-8-102L2-86L12-101');
  p.at(0, -128, 1, 1, 0.12 * Math.sin(t * 1.02));
  p.shape('#ffdfb6', 'M-18-11Q-16-20 6-19Q21-14 17 5L9 18L0 20L-17 11Z', spruce, 1.4);
  eyes(p, t, 'ruza');
  p.stroke('#cd6c6d', 1.3, talk ? 'M3 10Q8 17 11 10Z' : 'M3 11Q9 13 11 10');
  p.shape(
    '#c7f7da',
    'M-26 13Q-32-19-10-26Q21-32 22-10L19 6L12-13L5-7L5-13Q0-4-11-6L-14 9L-21 22L-17 6Z'
  );
  p.star(milk, -10, 11, 3.7);
  wreath(p, t, true);
  p.up();
  for (const sign of [-1, 1]) {
    p.at(14 * sign, -102, sign, 1, sign * 0.15 * Math.sin(t * 1.7 + sign));
    p.shape('#FFF1D8', 'M-5-1Q0-9 11 2L22 21L30 21L23 51L9 40L11 29Q-4 17-5-1Z');
    p.shape('#ffdab0', 'M24 24L39 8L41 1L48 7L44 14L27 32Z');
    trim(p, 10, 36, 13, 5, spruce);
    p.up();
  }
  p.stroke('#ffda6f', 1.6, 'M-54-91Q-4-13 55-88');
  daisy(p, 0, -53, 0.78, '#ef6690', gold, 6, t * 0.75);
  p.up();
}

function shepherd(p: Paint, t: number, talk: boolean) {
  p.at(0, Math.sin(t * 2.03) * 0.9);
  boot(p, -11, -46, 0.1, false);
  boot(p, 13, -46, -0.08, true);
  p.shape('#5b4450', 'M-22-62H23L26-25L7-21L1-42L-2-22L-25-23Z', outline, 2);
  p.shape('#b57950', 'M-31-95L-12-109H17L32-90L28-42L4-38L-21-42Z', outline, 2.3);
  p.shape(linen, 'M-6-103H12L10-46H-9Z');
  p.shape('#844338', 'M-24-89L-12-93L-16-44L-21-45Z');
  p.line(maroon, 10, -22, -55, 25, -57);
  trim(p, -16, -54, 34, 8, gold);
  p.at(0, -124, 1, 1, 0.054 * Math.cos(t * 1.42));
  p.shape(
    umber,
    'M-29-18Q-1-35 22-15L24 23L15 34L12 27L5 38L-8 28L-9 33L-27 19L-22 11L-33 7Z',
    outline,
    2.4
  );
  p.shape(flesh, 'M-18-13L17-17L21-4L19 9L13 14L-14 13L-20 1Z');
  p.oval('#d9725c', -9, 5, 6.3, 3.3);
  eyes(p, t, 'juro');
  p.shape('#e28759', 'M9-2L15 4L15 9L5 7Z');
  if (talk) p.oval(outline, 6, 17, 5, 3);
  p.shape('#9e4c30', 'M7 10L-13 9L-22 20L-8 19L7 13L21 18L25 14L15 11Z');
  p.shape('#1a3b42', 'M-22-18Q-21-51 8-50Q26-47 21-19L49-12Q0 0-45-14L-44-20Z', outline, 2);
  p.stroke(scarlet, 7, 'M-19-28Q-4-22 21-27');
  p.line(gold, 2, -17, -29, -6, -27, 17, -28);
  p.shape(milk, 'M-14-19Q-40-31-40-61L-31-56L-24-43L-23-50L-19-39Z');
  daisy(p, -15, -24, 0.66, scarlet, gold);
  p.up();
  for (let i = 0; i < 7; i++)
    p.oval(i % 2 ? milk : linen, -23 + i * 7.4, -97 + (3 - Math.abs(3 - i)) * 3.3, 7, 8);
  p.shape(linen, 'M-29-92Q-45-79-29-61L-4-63L-3-78L-19-81Z', umber, 1.8);
  p.shape(flesh, 'M-7-76L19-77L18-67L-6-64Z', umber, 1.4);
  p.shape(linen, 'M24-88L36-85L45-55L27-56Z', umber, 1.7);
  fujara(p, 43, -5, 107, -0.22, 0.55);
  p.oval(flesh, 31, -61, 9, 7);
  p.oval(flesh, 19, -72, 9, 6.5);
  p.up();
}

function antler(p: Paint, t: number, s: number) {
  p.at(0, 0, s, 1);
  p.shape(
    p.wash(-123, 0, '#fff6b8', '#f4bd6b', '#a55b39'),
    'M-5 5Q-8-13-37-22Q-77-32-89-74Q-77-63-70-53Q-66-62-78-84Q-59-72-60-43L-40-34Q-57-67-49-99Q-42-66-40-65Q-33-83-37-121Q-19-96-34-55L-23-34Q-23-55-13-62Q-18-35 7-6Z'
  );
  p.stroke('#ffebb1', 1.7, 'M0-7L-20-25L-41-30L-65-43M-27-30L-43-67');
  p.glow(-52, -75, 48, '#ffb745', 0.23);
  for (const [u, v] of [
    [-70, -50],
    [-41, -83],
    [-12, -53],
  ]) {
    p.star('#fff4bb', u, v, 3.8 + 1.6 * Math.cos(t * 1.91 + u));
  }
  p.at(-57, -37, 1, 1, 0.17 * Math.cos(t * 1.26 + s));
  p.line('#c07945', 1.4, 0, 0, 0, 36);
  p.star('#ffe9a4', 0, 36, 6);
  p.oval(milk, 0, 13, 1.5);
  p.up();
  p.up();
}

function stag(p: Paint, t: number) {
  p.at(0, 0);
  const breath = Math.sin(t * 1.75) * 2;
  for (const [x, y, w, angle] of [
    [-76, -90, 0.7, 0.14],
    [38, -109, 0.73, -0.03],
    [-66, -99, 1, -0.16],
    [55, -109, 1, 0.045],
  ]) {
    p.at(x, y, w, -y / 99, angle);
    p.shape(
      w < 1 ? '#467275' : '#9dc7b6',
      'M-21 0L15-4L4 44L0 91L8 98L-7 99L-12 49L-18 42L-10 37Z',
      spruce,
      1.3
    );
    p.shape(inkHoof, 'M-6 92H0L11 99H-8Z');
    p.line('#e8e4ba', 2, -7, 74, -6, 86);
    p.up();
  }
  p.at(0, breath);
  p.shape(
    '#afd4bd',
    'M-87-133Q-115-135-117-148L-114-128L-95-114Q-107-79-71-68L-41-105Q-9-71 30-75L57-89Q83-94 78-138L65-196L41-189Q25-140-8-143Q-67-152-87-133Z',
    spruce,
    2
  );
  p.shape('#5b9e91', 'M-98-112Q-76-142-41-124Q-16-110 9-120L40-145L26-94L1-91L-38-108L-67-91L-76-74Z');
  p.shape(milk, 'M-91-132Q-64-148-25-144Q0-140 14-150L38-180L22-143L-13-133Q-66-142-91-132');
  for (let i = 0; i < 12; i++)
    p.oval(milk, -72 + i * 7, -123 + Math.sin(i * 0.48) * 7 + (i % 2) * 8, 2.3, 3.5, 0.4);
  p.shape(
    '#d8ecbf',
    'M31-148L48-199L66-202L80-171L88-126L79-137L78-107L65-118L57-93L51-107L30-93L40-133L19-115Z'
  );
  p.stroke('#81ac9c', 2.2, 'M48-173L44-153L37-145M65-170L69-143L64-150L60-127L55-136L50-126');
  p.at(57, -201, 1, 1, Math.sin(t * 1.18) * 0.048);
  antler(p, t + 0.6, 0.82);
  antler(p, t, -0.85);
  p.shape('#82b6a3', 'M-6-12Q-29-36-50-29Q-38-5-11-3ZM8-7Q30-35 48-20Q38-5 11 0Z', spruce, 1.5);
  p.shape('#f1bf84', 'M-16-10L-40-23L-26-12ZM20-9L41-19L31-10Z');
  p.shape('#ccebc1', 'M-19-15L6-25L27-8L37 16L26 30L9 27L-5 19L-14 3Z', spruce, 1.8);
  p.shape('#65a799', 'M-16-13L4-18L0-3L11 13L3 17L-6 8Z');
  p.shape(inkHoof, 'M-6-3Q-2 4 6 3L2 8L-5 6ZM23-5L29-9L26 0Z');
  p.oval(milk, 0, 4, 1.2);
  p.shape('#366765', 'M25 14L39 13L34 23L25 22Z');
  p.stroke(spruce, 1.6, 'M20 24Q30 26 33 22');
  p.star(gold, 11, -7, 9);
  p.oval(milk, 11, -7, 2);
  p.up();
  p.stroke('#c7352b', 8, 'M33-169Q56-153 78-168');
  bell(p, 63, -161, 0.105, Math.sin(t * 1.38) * 0.06);
  p.up();
  p.up();
}
const inkHoof = '#12323c';

export function actor(
  p: Paint,
  who: Actor,
  x: number,
  y: number,
  t: number,
  sign: number,
  scale = 1,
  talk = false
) {
  p.at(x, y, sign * scale, scale);
  if (who === 'mila') heroine(p, t);
  if (who === 'zofa') grandmother(p, t, talk);
  if (who === 'simon') waterman(p, t, talk);
  if (who === 'ruza') spinner(p, t, talk);
  if (who === 'juro') shepherd(p, t, talk);
  if (who === 'stag') stag(p, t);
  p.up();
}
export const actorHeight: Record<Actor, number> = {
  mila: 158,
  zofa: 139,
  simon: 169,
  ruza: 179,
  juro: 185,
  stag: 314,
};
export function portrait(p: Paint, who: Actor) {
  const z = who === 'stag' ? 1.02 : 1.49;
  const head = { mila: 118, zofa: 106, simon: 99, ruza: 137, juro: 123, stag: 200 }[who];
  p.oval(p.wash(0, 150, '#347777', '#1b414c', '#172d37'), 80, 80, 78);
  p.at();
  p.g.beginPath();
  p.g.arc(80, 80, 76, 0, tau);
  p.g.clip();
  p.glow(55, 43, 82, '#e1ba5f', 0.57);
  for (let i = 0; i < 11; i++)
    p.star(milk, 80 + 64 * Math.cos(i * 0.58), 80 + 56 * Math.sin(i * 0.58), 3);
  actor(p, who, who === 'stag' ? 22 : 81, 70 + head * z, 0.32, 1, z, true);
  p.up();
  p.ring(gold, 2.7, 80, 80, 77);
  p.ring('#c9833a', 1, 80, 80, 79);
}

export function moth(p: Paint, x: number, y: number, t: number, s: number) {
  p.at(x, y, s);
  p.glow(0, 0, 45, '#ffd35b', 0.48);
  for (const side of [-1, 1]) {
    p.at(0, 0, side * (0.6 + 0.4 * Math.sin(t * 14)), 1);
    p.shape('#fffcd4', 'M0 0Q-9-24-13-12L-11-4L-4-1Q-18 6-6 10Z');
    p.shape('#ffc84c', 'M-4-5L-10-12L-8-6ZM-8 4L-5 7L-3 3Z');
    p.up();
  }
  p.oval(milk, 0, 0, 2, 5);
  p.up();
}
