import { type Paint, daisy, trim, tau } from './paint.ts';
import { type Journey, ground, paths } from './world.ts';

const tan = '#fff1bc',
  ink = '#1a2831',
  gold = '#ffc65f';
function trout(p: Paint, x: number, y: number, t: number, dir: number) {
  const phase = (t % 4.5) / 1.47;
  if (phase <= 1) {
    const a = phase * Math.PI;
    const px = x + dir * phase * 83,
      py = y - 41 * Math.sin(a);
    p.at(px, py, dir * 0.68, 0.68, (phase - 0.5) * 2.3 * dir);
    p.shape('#368089', 'M-22-9L-8-4Q8-13 22-1Q10 10-7 4L-24 8L-19 0Z', ink, 1.3);
    p.shape('#ffe7a4', 'M-10 0Q5 6 22-1Q8 10-9 4Z');
    p.shape('#f3743b', 'M-11-3L-17-12L0-8L7-12L5-6ZM-8 2L4 2L-3 10Z');
    p.oval(tan, 15, -2, 2);
    p.up();
    p.ring('#c6fff7ac', 1.5, x, y, 8 + phase * 21, 2.1);
  } else if (phase < 1.6) {
    const v = (phase - 1) / 0.6;
    p.at(x + dir * 83, y).fade(1 - v);
    p.ring('#d6fff5', 2, 0, 0, 9 + v * 45, 2 + v * 4);
    for (let i = 0; i < 5; i++)
      p.oval('#d6fff2', (i - 2) * v * 18, -Math.sin(v * Math.PI) * (8 + i * 3), 1.7);
    p.up();
  }
}

function flour(p: Paint, x: number, y: number, s: number) {
  p.at(x, y, s);
  p.shape('#ba7953', 'M-27 0Q-43-25-10-63L-19-78L0-73L16-77L10-62Q42-13 25 0Z', ink, 2.4);
  p.shape('#f2c385', 'M-26-4Q-35-28-10-58Q19-62 16-9Q-6-3-26-4');
  p.stroke(
    '#895139',
    3,
    'M-13-61L11-63M-12-58L13-60M-6-11L-3-46M-3-42L-12-49M-3-35L6-43M-4-31L-13-38M-4-25L6-34'
  );
  p.up();
}

function fleece(p: Paint, x: number, y: number, s: number, t: number, doze: boolean) {
  const breath = 1.6 * Math.cos(t * 2.35);
  p.at(x, y, s, Math.abs(s));
  p.oval('#18304050', 0, -2, 44, 6);
  if (!doze) {
    p.shape('#472f33', 'M-28-28H-11L-14-2H-25ZM13-23H26L25-2H17Z');
    p.line(ink, 4, -24, -2, -16, -2);
    p.line(ink, 4, 19, -2, 26, -2);
  }
  p.at(0, (doze ? -21 : -36) + breath);
  p.oval('#dab788', 1, 3, 38, 19);
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * tau;
    p.oval(i < 7 ? '#d3bf9e' : '#f3ddbb', Math.cos(a) * 30, Math.sin(a) * 13, 12);
  }
  p.oval('#fff4d2', -2, -4, 36, 17);
  for (let n = 0; n < 6; n++) {
    p.at(-21 + n * 7, -8 + Math.sin(n * 2) * 4, 0.65);
    p.stroke('#e1c592', 1.9, 'M1 4Q-5 5-6-1Q-5-7 2-6Q6-4 4 0Q2 3 0 0');
    p.up();
  }
  p.at(31, doze ? 5 : -5, 1, 1, doze ? 0.44 : 0.1 + Math.sin(t * 1.41) * 0.12);
  p.shape('#59373a', 'M-13-9Q0-17 11-9L20-10L10-2Q19 16 6 23Q-6 28-14 3Q-27 6-29-8Z', ink, 1.7);
  for (let i = 0; i < 4; i++) p.oval('#fff1cd', -13 + i * 7, -10 + Math.cos(i) * 2, 6.6);
  if (doze || Math.cos(t * 2.23) > 0.985) p.stroke(tan, 1.4, 'M-5 3Q-1 6 2 3');
  else {
    p.oval(tan, 0, 3, 3.8);
    p.oval(ink, 1, 3, 2.6);
  }
  p.oval('#ca7955', 10, 16, 6.7, 3.2);
  p.up();
  p.up();
  p.up();
}

function garland(p: Paint, t: number) {
  const rope: number[] = [];
  for (let i = 0; i <= 58; i++) {
    const x = 873 + i * 20,
      y = 145 + 104 * Math.sin((Math.PI * i) / 58);
    rope.push(x, y);
    if (i % 3 !== 1) continue;
    const shade = ['#963745', '#177571', '#e99755', '#354862'][i % 4];
    p.at(x, y, 1, 1, 0.045 + 0.13 * Math.cos(i + t * 2));
    p.shape(shade, 'M-18 0H18V58L0 44L-18 58Z', ink, 1.1);
    p.line(tan, 1.5, -15, 4, 15, 4);
    daisy(p, 0, 25, 0.89, tan, gold, 6);
    trim(p, -16, 41, 32, 8, tan);
    p.up();
  }
  p.line('#c79360', 1.8, ...rope);
}
function ribbon(p: Paint, x: number, y: number, n: number, t: number) {
  const coords: number[] = [];
  for (let i = 0; i < 12; i++) coords.push(x + i * 5, y + 7 * Math.cos(i * 0.5 + n + t * 2.85));
  p.line(n % 2 ? '#f5b0ab' : '#f97f6c', 4, ...coords);
  p.line('#ffdb9c', 0.85, ...coords);
}

function dew(p: Paint, x: number, y: number, t: number, red: boolean) {
  for (let i = 0; i < 13; i++) {
    const a = i * 1.34 + t * 0.6,
      f = (i * 0.39 + t * 0.19) % 1;
    const u = x + Math.sin(a) * 59,
      v = y - f * 162;
    const col = red ? '#ffcd85' : '#8ff5d0';
    p.glow(u, v, 14, col, 0.26);
    p.star(col, u, v, 3.55 * Math.sin(f * Math.PI));
  }
}

// The consequences of each promise remain visible on subsequent visits.
export function livedIn(p: Paint, s: Journey, t: number) {
  const y = (x: number) => ground(s.place, x);
  if (s.place === 'river') {
    if (s.tones.river === 'soft') {
      trout(p, 1350, 479, t, 1);
      trout(p, 1855, 468, t + 2.6, -1);
      trout(p, 1761, 502, t + 3.3, 1);
    }
    if (s.tones.river === 'clear') {
      flour(p, 1198, y(1198) - 39, 0.97);
      flour(p, 1241, y(1241) - 23, 0.81);
      for (let i = 0; i < 22; i++) {
        const a = t + i * 1.623;
        p.oval('#fff8d8a8', 1200 + 33 * Math.cos(a * 0.5), 421 + 38 * Math.sin(a), 1.36);
      }
    }
  }
  if (s.place === 'glade') {
    if (s.tones.glade === 'clear') garland(p, t);
    if (s.tones.glade === 'soft') {
      for (let n = 0; n < 14; n++)
        ribbon(
          p,
          535 + ((n * 147 + t * 33) % 1700),
          188 + 75 * Math.sin(n * 3.47 + t * 0.34),
          n,
          t
        );
    }
  }
  if (s.place === 'peak') {
    const doze = s.tones.peak === 'soft';
    fleece(p, 1048, y(1048) - 32, -0.86, t, doze);
    // Negative scale mirrors only the direction, in the local transform below.
    p.at(2046, y(2046) - 32, -1, 1);
    fleece(p, 0, 0, 0.7, t + 0.9, doze);
    p.up();
    if (s.tones.peak === 'clear') {
      for (let i = 0; i < 6; i++) {
        const x = 1102 + i * 43,
          y = 336 + 18 * Math.sin(i * 0.62 + t * 0.18);
        p.glow(x, y, 27, '#fdb053', 0.76);
        p.oval(tan, x, y, 2.2);
      }
    }
  }
  for (const m of paths[s.place]) {
    if (m.kind !== 'gift' || !s.gifts.includes(m.spirit)) continue;
    dew(p, m.x, y(m.x) - 24, t, m.spirit !== 'river');
  }
  if (s.place === 'wood' && s.blessed) {
    p.glow(1100, 318, 165, '#ffb74c', 0.26);
    dew(p, 1100, 396, t, true);
  }
}

// A little red thread leaves Mila's handbell and points toward the active
// memory. It stops before the marker so it never covers the interaction label.
export function memoryThread(p: Paint, x: number, y: number, target: number, t: number) {
  const facing = target < x ? -1 : 1;
  const length = Math.min(Math.abs(target - x) - 44, 238);
  if (length < 40) return;
  p.at(x, y, facing, 1);
  const trail: number[] = [];
  for (let i = 0; i <= 36; i++) {
    const u = i / 36,
      xx = u * length;
    const yy = -78 - 40 * Math.sin(Math.PI * u) + u * 14 * Math.sin(t * 2.7 - u * 9);
    trail.push(xx, yy);
    if (i % 4 === 0 && i > 8) p.star('#ffd993', xx, yy, 2.4 + 1.6 * Math.cos(4 * t - i));
  }
  p.line('#ad3434bf', 4, ...trail);
  p.line('#ffd897ae', 1.25, ...trail);
  const a = trail.at(-1)!;
  p.glow(length, a, 31, '#ffb34e', 0.43);
  p.star('#ffefac', length, a, 7);
  for (const sign of [-1, 1]) {
    p.at(length + 2, a, 1, sign);
    p.shape('#fff6bf', 'M-1 0Q15 1 11-11Q4-11-1 0Z', '#f0b06c', 1);
    p.up();
  }
  p.up();
}

// When the optional sampler is complete, the ribbon hangs above the door
// until Mila's mother returns with the basket.
export function tiedRibbon(p: Paint, t: number) {
  p.at(1714, ground('home', 1770) - 160);
  p.glow(0, 0, 66, '#ffb551', 0.11);
  for (const side of [-1, 1]) {
    p.at(0, 0, side, 1);
    const points: number[] = [];
    for (let i = 0; i < 17; i++) {
      const u = i / 16;
      const x = u * (45 + 6 * Math.cos(t * 2.4 + u * 5 + side)),
        y = u * 56 + u * 5 * Math.sin(2 * t + u * 8);
      points.push(x, y);
    }
    p.line('#462638', 14, ...points);
    p.line(side === 1 ? '#bd2930' : '#d13b2e', 11, ...points);
    for (let i = 5; i < 17; i += 3) {
      const x = points[i * 2],
        y = points[i * 2 + 1];
      p.line('#ffe192', 1.8, x - 2.8, y, x + 2.8, y);
      p.line('#ffe192', 1.8, x, y - 2.8, x, y + 2.8);
    }
    p.shape('#ce3935', 'M0 0Q30-25 34-10L29 7Q23 19 0 0Z', '#4a2731', 2);
    p.shape('#922336', 'M5 0Q26-7 28 3Q27 12 5 0Z');
    p.stroke('#ffc26c', 2, 'M2-1Q24-19 31-11');
    p.up();
  }
  daisy(p, 0, 0, 1.08, '#ffce87', '#b63d36', 8);
  p.up();
}
