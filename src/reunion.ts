import { type Paint, trim, daisy } from './paint.ts';
import { type Ending, clamp } from './world.ts';
import { actor, heroine, moth } from './players.ts';
import { bell, lantern } from './houses.ts';

const ink = '#241f32',
  red = '#d5342d',
  copper = '#e88a42',
  teal = '#176068',
  mint = '#5fba96',
  gold = '#ffc15d',
  cream = '#ffefc2';
function basket(p: Paint, t: number, ribbon: boolean) {
  p.at(0, 0, 1, 1, 0.034 * Math.cos(t * 2.7));
  p.stroke('#784138', 5, 'M-23 23Q0-17 22 23');
  p.stroke('#eda957', 2, 'M-23 24Q-2-14 22 21');
  p.shape('#ae5a36', 'M-30 20L29 20L23 47Q0 56-23 49Z', ink, 2.1);
  p.shape(copper, 'M-25 23L-6 22L4 49L-19 47Z');
  for (let i = 0; i < 5; i++) {
    p.line('#613139', 1.2, -28 + i, 24 + i * 5, -1, 25 + i * 5, 25 - i, 24 + i * 5);
    p.line('#e49b46', 1.3, -20 + 9 * i, 23, -15 + 8 * i, 47);
  }
  p.oval('#4a2630', 0, 20, 30, 4);
  p.shape(cream, 'M-23 19Q-20 11-2 17L11 14L21 23L7 35L-11 20Z');
  p.line(red, 1.3, -7, 19, 7, 30, 17, 23);
  if (ribbon) {
    p.at(20, 19, 1, 1, 0.11 * Math.sin(t * 2.8));
    p.shape(red, 'M0 0L-10-10L-15 3L-2 3L12 12L15-1ZM0 0L-8 26L2 17L11 35L12 22L2 1Z', ink, 1);
    p.oval(gold, 0, 1, 3);
    p.up();
  }
  p.up();
}

function mother(p: Paint, x: number, y: number, t: number, scale: number, ribbon: boolean) {
  p.at(x, y, scale);
  p.oval('#0a15234e', 0, 0, 47, 5);
  p.shape('#743a2a', 'M-25-23L-6-21L-9-3L-27-1L-34-4L-24-11ZM7-23L22-21L25-10L36-4L32-1H9Z', ink, 2);
  p.at(0, Math.sin(t * 2.28));
  p.shape('#1f384b', 'M-17-111L18-110L27-72L44-15Q0-3-45-15L-32-53Z', ink, 2.5);
  p.shape('#235c68', 'M-18-88L-33-21L-20-19L-5-69L-12-17L4-13L-1-63L13-16L31-20L15-81Z');
  p.stroke(cream, 3, 'M-40-21Q0-10 41-21');
  p.shape('#fcddaa', 'M-11-89H19L30-29L9-22L-21-26Z', ink, 1.5);
  p.shape('#da995e', 'M-12-88L-17-30H-10L3-86Z');
  trim(p, -13, -33, 39, 9, '#b43632');
  p.stroke(teal, 1.8, 'M5-39L7-63M5-47L-5-58M6-51L17-60');
  daisy(p, 7, -66, 0.64, red, gold);
  p.shape(teal, 'M-28-119Q-3-142 24-117L16-84L-15-87Z', ink, 2.3);
  p.shape(mint, 'M-20-116L1-109L14-118L11-93L0-100L-15-94Z');
  p.line('#952334', 7, -19, -89, 20, -90);
  p.line(gold, 2, -17, -89, 15, -89);
  p.shape(cream, 'M14-118Q30-121 33-98L34-75H19L16-93Z', ink, 1.6);
  p.shape('#dc905e', 'M18-79H33L38-54L32-48L22-59Z', ink, 1.3);
  p.at(-1, -143, 1, 1, 0.068 + 0.035 * Math.cos(t * 1.54));
  p.shape('#392433', 'M-23 9Q-36-17-13-30Q26-38 24-3L18 21L-3 32L-23 57L-32 40L-30 14Z', ink, 1.7);
  p.shape('#f8b17f', 'M-15-2Q-13-24 13-21Q22-19 20 1L24 5L18 8Q18 23 3 23L-15 9Z', ink, 1.5);
  p.shape('#df7955', 'M-10-8L-11 3L-7 11L5 20L-6 16L-17 7Z');
  p.oval('#e07a60', -7, 7, 6, 3);
  p.stroke('#542131', 2, 'M-11-5Q-6-11 2-6M11-7L17-8');
  p.shape(ink, 'M-11-1Q-5-5 2-2Q0 4-6 3L-11-4ZM13-1Q16-5 19-2Q18 4 14 2Z');
  p.oval(cream, -3.3, -1, 1.02);
  p.oval(cream, 17, -1, 1);
  p.shape('#c46a52', 'M10-2L14 6L8 7L11 5Z');
  p.stroke('#a43234', 1.6, 'M2 12Q7 17 13 12');
  p.oval('#eb976c', -17, 5, 5, 6);
  p.oval(gold, -17, 13, 2.6);
  p.star(cream, -17, 18, 4);
  p.shape('#723838', 'M-21-17Q-2-38 16-21L22-8L13-14L2-17L7-13L-10-12L-17 0Z');
  p.shape('#215164', 'M-30 9Q-38-22-17-34L-5-41Q21-33 24-15Q-7-25-19-9L-17 9L-25 27Z', ink, 2);
  p.stroke(mint, 3, 'M-28 4Q-28-32 14-24');
  p.stroke(gold, 2, 'M-27 13Q-18 25-32 42M-25-8Q-15-28 17-20');
  daisy(p, -21, -14, 0.72, cream, copper, 7);
  p.up();
  p.shape('#3e8979', 'M-25-127L-10-117L1-111L16-122L24-114L8-98L-7-105L-27-108Z', ink, 1.6);
  p.stroke(gold, 2, 'M-22-119L5-105L19-115');
  p.shape(cream, 'M-19-116Q-39-114-34-92L-22-74L-5-85Q-7-114-19-116Z', ink, 1.7);
  p.shape('#d9a574', 'M-31-100L-24-84L-14-87L-20-81L-27-79Z');
  p.line(red, 3, -23, -79, -8, -87);
  p.shape('#feb688', 'M-21-78L-8-83L13-73L16-68L8-64L-12-68Z', ink, 1.3);
  p.at(12, -70);
  basket(p, t, ribbon);
  p.up();
  p.oval('#ffc58a', 11, -67, 6, 5);
  p.up();
  p.up();
}

function child(p: Paint, x: number, y: number, s: number, dir: number, t: number, light: boolean) {
  p.at(x, y, s * dir, s);
  p.oval('#0a142560', 0, 1, 49, 6);
  heroine(p, t, 0, 0, 0, light);
  p.up();
}

// Each ending has a separate cast, physical arrangement and colour treatment.
export function reunion(p: Paint, id: Ending, w: number, hero: number, t: number) {
  const scale = clamp(w / 365, 0.81, 1.52);
  const x = hero - clamp(w * 0.026, 4, 36);
  const spread = clamp(w * 0.18, 47, 98);
  const left = x - spread,
    right = x + spread;
  if (id === 'tower') {
    p.line(ink, 10, x, 0, x, 78);
    p.glow(x, 202, 199, '#ffb838', 0.36);
    bell(p, x, 46, 1.04, 0.138 * Math.sin(t * 1.89));
    actor(p, 'zofa', right, 551, t, -1, scale);
    child(p, left, 552, scale, 1, t, false);
    for (let i = 0; i < 4; i++) {
      const q = (i * 0.25 + t * 0.24) % 1;
      p.at(0, 0).fade(0.47 * (1 - q));
      p.ring(gold, 2, x, 312, 71 + q * 190, 24 + q * 67);
      p.up();
    }
  } else if (id === 'round') {
    actor(p, 'stag', right, 551, t, -1, scale * 0.88);
    child(p, left, 550, scale * 0.9, 1, t, false);
    for (let i = 0; i < 14; i++)
      moth(
        p,
        x + Math.cos(i + 0.24 * t) * (118 + i * 4),
        343 + Math.sin(i * 3 + 0.4 * t) * 126,
        t + i,
        0.33
      );
    for (let i = 0; i < 13; i++)
      daisy(
        p,
        x - 165 + i * 28,
        562 + 9 * Math.sin(i),
        0.84 + (i % 3) * 0.28,
        i % 2 ? red : cream,
        gold,
        6,
        t * 0.1
      );
  } else if (id === 'road') {
    mother(p, left, 552, t, scale * 1.08, true);
    child(p, right, 551, scale, -1, t, false);
    moth(p, x, 307 + Math.sin(t * 2) * 16, t, 1.17);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      p.star(cream, x - 31 + 69 * Math.cos(a + 0.35), 307 - 78 * Math.sin(a + 0.35), 4.8);
    }
  } else {
    p.block('#23335b5a', 0, 0, w, 720);
    for (let j = 0; j < 20; j++) {
      const d = (j + 0.06 * t) % 20;
      const u = left - 66 - d * 20,
        v = 411 + d * 8 + 32 * Math.sin(d * 0.44);
      p.glow(u, v, 19, '#ffb438', 0.63);
      p.oval('#fffaca', u, v, 2, 3);
    }
    child(p, right, 551, scale, -1, t, true);
    mother(p, left, 552, t, scale, false);
    lantern(p, x, 131, 1.28, t);
    p.line(ink, 3, x, 0, x, 115);
  }
}
