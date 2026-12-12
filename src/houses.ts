import { type Paint, type Roll, pick, trim, daisy, seed, tau } from './paint.ts';
import { frond, boulder } from './grove.ts';
import { ground, paths, type Journey, type Place, type Spirit } from './world.ts';

const ink = '#182834',
  dark = '#251f2b',
  bark = '#663b31',
  pale = '#fdd192';
const brass = '#e49442',
  cream = '#fff4bd';
export function lantern(p: Paint, x: number, y: number, s: number, t: number) {
  p.at(x, y, s, s, 0.046 * Math.sin(t * 1.72 + x));
  p.line(ink, 2, 0, -13, 0, 3);
  p.glow(0, 10, 57, '#ffb126', 0.32 + 0.045 * Math.cos(t * 4.4));
  p.shape(p.wash(0, 22, '#ffbd3e', '#ffffbc', '#ff8634'), 'M-9 0H9L7 22H-7Z', dark, 2);
  p.shape(dark, 'M-13 1L0-10L13 1ZM-10 21L-9 24L0 28L9 24L10 21Z');
  p.line(bark, 1.3, -4, 1, -2, 20);
  p.line(bark, 1.3, 4, 1, 2, 20);
  p.oval(cream, 0, 10, 2.1, 6.4);
  p.glow(0, 12, 23, '#ffd64e', 0.31);
  p.up();
}

function post(p: Paint, r: Roll, x: number, y: number, h: number, w: number) {
  p.at(x, y, w / 24, 1);
  p.poly(ink, [-14, 0, -13, -h, 11, -h, 14, 0]);
  p.poly(bark, [-10, -2, -10, -h, 4, -h, 6, -2]);
  p.poly('#9c5334', [-11, -2, -12, -h, -9, -h, -6, -2]);
  for (let i = 0; i < Math.floor(h / 8); i++) {
    const xx = r(-10, 6),
      yy = r(-h + 5, -20);
    p.line(pick(r, [ink, '#a46039', '#452a31']), r(0.7, 1.5), xx, yy, xx + r(-2, 2), yy + r(8, 20));
  }
  for (const yy of [-h + 10, -h + 23, -21]) {
    p.block(dark, -15, yy - 3, 30, 7);
    p.block('#ac6840', -14, yy - 3, 22, 1.4);
    p.oval(brass, -4, yy, 1.3);
  }
  p.up();
}

function rosette(p: Paint, x: number, y: number, size: number, light: string) {
  p.at(x, y, size);
  p.ring(light, 1.6, 0, 0, 19);
  for (let i = 0; i < 8; i++) {
    p.g.rotate(tau / 8);
    p.shape(light, 'M0-3L-4-10L0-17L4-10Z');
  }
  p.oval(light, 0, 0, 2.5);
  p.up();
}

function windowBox(p: Paint, x: number, y: number, s: number, night = false) {
  p.at(x, y, s);
  p.block(ink, -31, -32, 62, 69);
  for (const side of [-1, 1]) {
    p.at(side * 30, 0, side, 1);
    p.shape('#225561', 'M0-27L21-33V30L0 32Z', ink, 2.6);
    p.line('#458071', 2.2, 5, -23, 16, -24, 16, 24, 5, 24, 5, -22);
    p.shape(pale, 'M10 17Q-5-3 10-17Q25-3 10 17');
    p.shape('#26615a', 'M11-10L14-3L11 7L8-3Z');
    p.up();
  }
  p.block(p.wash(-30, 36, night ? '#983632' : '#f6752e', '#fff4a8', '#ffac43'), -22, -24, 44, 53);
  p.line(bark, 4.5, 0, -27, 0, 33);
  p.line(bark, 4.5, -25, -4, 25, -4);
  p.line('#9d5834', 5, -29, -29, 26, -29);
  p.line('#b16936', 5, -33, 34, 32, 34);
  p.glow(0, 0, 95, '#ff9b2e', night ? 0.28 : 0.41);
  p.up();
}

function chimney(p: Paint, r: Roll, x: number, y: number) {
  p.at(x, y);
  p.block('#8c5444', -15, 0, 28, 93);
  p.block('#56383a', 5, 0, 11, 91);
  for (let i = 0; i < 6; i++) {
    p.line('#342932', 1.8, -14, i * 13 + 2, 15, i * 13 + 2);
    const u = r(-12, 10);
    p.line('#342932', 1.5, u, i * 13 + 2, u, i * 13 + 14);
  }
  p.block('#c28257', -20, -4, 39, 9);
  p.block(dark, -20, 4, 40, 4);
  p.up();
}

export function cottage(p: Paint, r: Roll, x: number, y: number, size: number, sign = 1, snow = false) {
  p.at(x, y, sign * size, size);
  p.shape(dark, 'M-169 4V-162L-45-348L58-168L84-158V6Z');
  p.shape('#322532', 'M75 5V-155L246-159V-2Z');
  for (let i = 0; i < 20; i++) {
    const yy = -3 - i * 16;
    const w = i < 10 ? 128 : 128 - (i - 10) * 10.78;
    p.block(
      p.wash(yy, yy - 16, ink, pick(r, ['#63413c', '#56343a', '#673937'])),
      -44 - w,
      yy - 14,
      w * 2,
      13.6
    );
    if (i < 10) {
      p.block('#443039', 87, yy - 13, 157, 12.3);
      p.oval('#865139', -174, yy - 7, 8, 7);
      p.oval('#9c5d3b', 86, yy - 7, 8, 7);
    }
    for (let j = 0; j < 4; j++) {
      const px = r(-w + 11, w - 11) - 44;
      p.line('#96543873', 0.9, px, yy - r(1, 8), px + r(5, 22), yy - r(3, 8));
    }
  }
  p.shape(ink, 'M-207-149L-49-383L127-367L289-143L79-137L-47-321L-156-142Z');
  chimney(p, r, 93, -370);
  p.shape('#354054', 'M-46-377L124-373L290-153L102-158Z');
  for (let j = 0; j < 13; j++) {
    const y0 = -376 + 17 * j;
    const a = -47 + 11.7 * j,
      b = 125 + 12.6 * j;
    for (let xx = a; xx < b - 2; xx += 19) {
      p.poly(pick(r, ['#293847', '#263348', '#343946', '#2b3c4a']), [
        xx,
        y0,
        xx + 18,
        y0,
        xx + 31,
        y0 + 16,
        xx + r(14, 22),
        y0 + 17,
        xx + 11,
        y0 + 16,
      ]);
      if (r() < 0.6) p.line('#674442', 1.3, xx + 9, y0 + 14, xx + 29, y0 + 14);
    }
  }
  p.shape('#784235', 'M-209-143L-47-385L120-139L91-143L-48-346L-179-143Z');
  p.stroke('#d58139', 4, 'M-207 -144L-47-385L117-142H287M-51-386L128-378L291-152');
  p.stroke(pale, 3, 'M-179-153L-48-348L87-151M-62-389L-47-369L-32-390');
  p.oval(pale, -47, -386, 6);
  p.shape('#a05d3a', 'M-24-389L-32-408L-46-403L-59-412L-71-386L-50-399Z');
  p.block(ink, -179, -174, 275, 14);
  trim(p, -168, -167, 248, 17, pale);
  p.block('#8c4730', -184, -182, 280, 8);
  p.line('#e29955', 2.7, -185, -181, 96, -181);
  p.line('#d69147', 2.4, -182, -159, 91, -159);
  p.line(brass, 2, -141, -196, 51, -196);
  trim(p, -117, -202, 148, 13, '#ecb477');
  for (const side of [-1, 1]) {
    p.at(-46, -244, side, 1);
    p.stroke(
      pale,
      2.7,
      'M29 5L39-9L45-7L48-1L44 5L39 0M51 18L63 9L63 25L75 20M38 31L22 23L44 11L48 25'
    );
    p.star('#f5b667', 29, -22, 6);
    p.up();
  }
  rosette(p, -46, -240, 1.43, pale);
  rosette(p, -46, -298, 0.55, pale);
  p.shape(ink, 'M-84 3V-99Q-53-137-15-102V4Z');
  p.shape('#824431', 'M-77-1V-95Q-52-126-23-98V0Z');
  for (let xx = -74; xx < -20; xx += 10) p.line('#4a3031', 1.7, xx, -97, xx, 0);
  p.line('#d98943', 2.5, -76, -5, -77, -95, -63, -106);
  p.block(dark, -76, -85, 53, 7);
  p.block(dark, -76, -25, 53, 7);
  p.oval(brass, -33, -51, 3.8);
  rosette(p, -50, -67, 0.62, pale);
  windowBox(p, -133, -92, 0.72);
  windowBox(p, 30, -92, 0.78);
  windowBox(p, 166, -92, 0.86, true);
  for (let j = 0; j < 2; j++) {
    const xx = j ? 36 : -134;
    p.line('#e1ad76', 1.4, xx - 25, -42, xx + 26, -42);
    trim(p, xx - 24, -32, 51, 14, pale);
  }
  p.shape(ink, 'M-98-5H-11L6 2H-110Z');
  p.shape('#8d5342', 'M-97-15H-10L-6-6H-100Z');
  if (snow)
    p.shape(
      '#e6e3d3',
      'M-216-150L-55-390L126-389L299-149L278-160L238-177L194-161L178-184L144-181L98-171L-44-367L-173-193Z'
    );
  p.up();
}

export function tower(p: Paint, r: Roll, x: number, y: number, size: number) {
  p.at(x, y, size);
  p.shape(ink, 'M-75 0L-54-211H51L72 0Z');
  for (let i = 0; i < 17; i++) {
    const w = 70 - i * 0.92;
    p.block(pick(r, ['#603532', '#533338', '#553238']), -w, -13 * i - 9, w * 2, 10.5);
    p.block('#382b36', 24, -13 * i - 9, w - 24, 10.5);
  }
  p.shape('#d16c37', 'M-71 0L-57-204H-49L-65 0Z');
  p.shape(ink, 'M-54-203L-44-338H42L55-205L24-214V-298H-24V-205Z');
  p.shape('#523637', 'M-39-217V-307H-27V-217ZM33-217V-307H26V-217Z');
  for (const [px, py] of [
    [-71, -226],
    [-88, -301],
  ]) {
    p.poly(ink, [px, py + 10, px + 33, py - 26, -px - 33, py - 26, -px, py + 10]);
    p.line('#c07334', 4, px, py + 9, -px, py + 9);
    trim(p, px + 12, py + 2, -px * 2 - 24, 11, pale);
  }
  p.shape(
    '#303044',
    'M-81-295L-43-352L-27-415L-31-435Q-4-442 0-516Q4-442 31-435L27-415L43-352L81-295Z'
  );
  p.shape(ink, 'M-12-297L0-491L22-400L40-346L81-296Z');
  p.shape('#525063', 'M-75-304L-36-365L-24-418L-7-466L-13-392L-32-314Z');
  p.stroke('#fcb655', 3, 'M-80-297L-43-353L-30-415L-31-433L-12-456M-32-423H27');
  p.line(brass, 2.4, 0, -462, 0, -534);
  p.star(pale, 0, -522, 11);
  p.oval(brass, 0, -492, 6);
  p.shape('#6c493b', 'M-10-474L-26-497L-63-489L-38-485L-7-459Z');
  p.block('#a35733', -24, -180, 48, 36);
  p.block(dark, -16, -175, 32, 30);
  p.block('#ffac46', -9, -171, 18, 22);
  p.line(bark, 3, 0, -173, 0, -143);
  p.glow(0, -153, 63, '#ff9b2e', 0.44);
  p.shape(dark, 'M-38 0V-87Q-2-137 37-87L41 2Z');
  p.stroke('#b96842', 5, 'M-37 0V-88Q0-137 37-87V0');
  p.line('#edb06b', 2, -65, -118, 64, -118);
  trim(p, -46, -129, 95, 16, pale);
  bell(p, 0, -295, 0.24, 0);
  p.up();
}

export function bell(p: Paint, x: number, y: number, size: number, phase: number) {
  p.at(x, y, size, size, phase);
  p.line(dark, 16, 0, 37, 0, 244);
  p.ring('#a0592d', 13, 0, 27, 18);
  p.ring('#e39d47', 3, -3, 24, 18);
  p.oval(bark, 0, 239, 24, 27);
  p.oval('#de9133', -5, 245, 18, 20);
  p.oval('#ffd177', -10, 250, 6, 6);
  p.oval('#42252b', 0, 225, 129, 20);
  const gold = p.grad(
    -119,
    0,
    122,
    0,
    '#e4933a',
    '#ffe08a',
    '#c0662c',
    '#7e3526',
    '#612834',
    '#ad5d31'
  );
  p.shape(
    gold,
    'M-132 226L-129 205Q-93 184-87 124Q-83 42-28 37L-21 25H21L28 37Q83 42 87 124Q93 184 129 205L132 226Q2 240-132 226Z',
    '#532b2b',
    4
  );
  p.stroke(
    '#ffcc6a',
    4,
    'M-129 220Q0 234 126 222M-114 201Q-6 215 118 201M-82 109Q3 100 82 109M-78 90Q5 81 78 90M-61 61Q7 56 60 61'
  );
  p.stroke('#67292a', 4, 'M-124 205Q-13 218 124 205M-95 173Q-6 186 94 173M-85 112Q7 104 83 112');
  trim(p, -73, 97, 145, 17, '#863126');
  p.shape(
    '#ffb438',
    'M-88 175L-82 140L-76 147L-78 156L-72 153L-67 130L-61 157L-33 163L-69 161ZM74 162L64 148L48 158L38 157L49 151L59 130L62 142L69 137Z'
  );
  rosette(p, 0, 143, 1.53, '#ffbe5e');
  p.stroke('#682325', 2.5, 'M-39 155L-54 141L-39 125M39 155L54 141L39 125');
  p.shape('#fff4bd8c', 'M-88 180L-77 122Q-73 47-31 45Q-64 70-61 130L-73 181Z');
  p.line('#ffd67b', 9, -28, 43, 27, 43);
  p.line('#632934', 3, -29, 50, 24, 50);
  p.up();
}

function frame(p: Paint, r: Roll, x: number, y: number) {
  p.at(x, y);
  for (const side of [-1, 1]) {
    p.at(0, 0, side, 1);
    p.shape(ink, 'M190-272L192-354L18-490L-5-462Z');
    p.line('#9e5139', 7, 70, -419, 195, -301);
    post(p, r, 202, 0, 480, 58);
    p.shape('#3e2e37', 'M154 4L169-71H231L257 8Z');
    p.stroke(
      pale,
      3,
      'M194-176L213-147L194-127L183-151L198-167L202-150L197-144M195-187L186-193L193-201L201-193Z'
    );
    rosette(p, 195, -239, 0.74, pale);
    p.up();
  }
  p.shape(ink, 'M-281-451L-181-525L-26-550L-14-599H17L26-552L179-519L283-451Z');
  p.shape('#764439', 'M-257-453L-172-520L-21-545L0-571L29-539L167-520L260-453Z');
  p.stroke('#ee9d4f', 5, 'M-280-452L-173-530L-21-559L0-615L21-559L177-528L281-452');
  p.block(ink, -268, -470, 536, 42);
  p.block(bark, -259, -464, 518, 33);
  trim(p, -252, -446, 502, 26, pale);
  p.line('#b2623b', 3, -266, -428, 264, -428);
  rosette(p, 0, -507, 1.55, pale);
  for (const u of [-246, 247]) lantern(p, u, -414, 1.4, 0);
  p.up();
}

function fence(p: Paint, r: Roll, x: number, y: number, n: number) {
  p.at(x, y);
  for (let i = 0; i < n; i++) {
    p.at(i * 43, 0, 1, 1, r(-0.06, 0.08));
    post(p, r, 0, 0, r(62, 86), 16);
    p.up();
  }
  for (const yy of [-52, -23]) {
    p.line(ink, 12, -11, yy + 1, n * 43 - 32, yy);
    p.line(bark, 7, -11, yy - 2, n * 43 - 32, yy);
    p.line('#d07c42', 1.8, -11, yy - 6, n * 43 - 32, yy - 3);
  }
  p.up();
}

function mill(p: Paint, r: Roll, x: number, y: number) {
  cottage(p, r, x - 73, y - 20, 1.22, -1);
  p.at(x, y);
  p.shape(ink, 'M-440-201L-46-125L-42-94L-437-149Z');
  p.line('#905042', 7, -436, -194, -43, -118);
  p.shape('#4e8d92', 'M-436-193L-46-118L-33-71L-50-53L-57-111L-436-187Z');
  p.line('#7bc4c1', 2, -428, -189, -48, -114, -41, -81);
  p.up();
}
export function wheel(p: Paint, x: number, y: number, t: number, active: boolean) {
  const edge = active ? '#7ddfbd' : '#b97043';
  p.at(x, y, 1, 1, t * (active ? 0.36 : 0.042));
  p.ring(ink, 21, 0, 0, 106);
  p.ring('#904438', 13, 0, 0, 108);
  p.ring(edge, 3, 0, 0, 111);
  for (let i = 0; i < 16; i++) {
    p.g.rotate(tau / 16);
    if (i % 2 === 0) {
      p.line(ink, 16, 0, 0, 0, -105);
      p.line('#8e4230', 9, -2, 0, -2, -99);
      p.line(edge, 1.6, -5, 0, -5, -98);
    }
    p.block(ink, -14, -129, 30, 15);
    p.block(bark, -12, -127, 26, 10);
    p.block(edge, -12, -128, 26, 2);
    p.oval(pale, 0, -109, 2.5);
  }
  p.oval(ink, 0, 0, 32);
  rosette(p, 0, 0, 1.39, edge);
  p.up();
}

function loom(p: Paint, r: Roll, x: number, y: number) {
  p.at(x, y);
  for (const u of [-92, 92]) {
    post(p, r, u, 0, 226, 25);
    lantern(p, u, -240, 1, 1);
  }
  for (const v of [-201, -33]) {
    p.line(ink, 21, -118, v, 118, v);
    p.line('#94523c', 11, -118, v - 2, 118, v - 2);
    p.line('#da9055', 2.3, -118, v - 7, 118, v - 7);
  }
  for (let i = 0; i < 23; i++) {
    const u = -70 + i * 6.28;
    p.line(i % 3 === 0 ? '#fea6af' : '#e5c4a8', 1.2, u, -192, u, -39);
  }
  p.block('#862748', -71, -142, 142, 101);
  p.block('#2d344e', -71, -123, 142, 56);
  trim(p, -70, -132, 140, 17, pale);
  trim(p, -70, -56, 140, 17, pale);
  for (const u of [-44, 0, 44]) rosette(p, u, -95, 1, '#ffa69a');
  p.up();
}

export function fujara(p: Paint, x: number, y: number, length: number, angle: number, w = 1) {
  p.at(x, y, w, 1, angle);
  p.block(ink, -12, -length, 24, length);
  p.block('#a85c32', -9, -length, 17, length);
  p.block('#ffc66b', -7, -length, 3, length);
  for (const v of [10, 23, length - 12, length - 32]) p.block(bark, -13, -v - 5, 26, 8);
  for (let i = 0; i < 3; i++) {
    p.oval(dark, 0, -52 - i * 11, 3.1);
    p.oval(pale, 0, -53 - i * 11, 1.1);
  }
  p.line('#a64427', 3.3, 2, -length + 28, 7, -length + 31, 8, -length + 48);
  p.up();
}
function pipes(p: Paint, r: Roll, x: number, y: number) {
  p.at(x, y);
  for (const side of [-1, 1]) {
    post(p, r, side * 126, 0, 253, 26);
    p.shape(
      side > 0 ? '#e15c34' : '#266779',
      side > 0
        ? 'M137-238L205-211L178-204L180-189L137-203Z'
        : 'M-136-232L-194-206L-164-201L-169-187L-132-201Z'
    );
  }
  p.line(ink, 22, -133, -219, 133, -219);
  p.line('#a2503a', 12, -133, -222, 133, -222);
  trim(p, -116, -221, 232, 13, pale);
  for (let i = 0; i < 4; i++) {
    const px = (i - 1.5) * 53;
    const h = 143 - i * 21;
    p.line(bark, 3, px, -216, px, -160);
    fujara(p, px, -182 + h, h, 0, 1.3);
    rosette(p, px, -157, 0.53, pale);
  }
  p.up();
}

function marker(p: Paint, r: Roll, x: number, y: number, direction: number) {
  p.at(x, y, direction, 1);
  post(p, r, 0, 0, 122, 17);
  p.shape(ink, 'M-49-106L33-113L64-96L33-78L-48-74Z');
  p.shape('#7d4635', 'M-45-103L31-109L57-96L30-82L-45-78Z');
  p.stroke(pale, 2.7, 'M8-94L35-96M27-101L35-96L27-89M-29-93L-19-100L-10-92L-19-85Z');
  p.line('#e79853', 2.3, -44, -103, 33, -109, 57, -96);
  p.up();
}

function plaque(p: Paint, x: number, y: number) {
  p.at(x, y);
  p.shape(ink, 'M-94 4L-83-112L-76-147L-35-182L-12-211L33-192L72-164L85-89L94 2Z');
  p.shape('#65414a', 'M-75 0V-119L-28-176L-12-201L23-185L64-144L66-10Z');
  p.stroke('#de8552', 3, 'M-62-24V-113L-11-182L49-126V-24ZM-49-73L31-72M-39-58L38-58M-31-43H26');
  rosette(p, -8, -115, 1.47, pale);
  p.up();
}

export function buildings(p: Paint, r: Roll, id: Place) {
  const y = (x: number) => ground(id, x) - 34;
  if (id === 'home') {
    fence(p, r, 80, y(80), 13);
    tower(p, r, 887, y(887), 0.9);
    cottage(p, r, 1770, y(1770), 1.16);
    fence(p, r, 2050, y(2050), 11);
  }
  if (id === 'river') {
    mill(p, r, 1040, y(1040));
    fence(p, r, 1860, y(1860), 14);
  }
  if (id === 'wood') {
    for (let i = 0; i < 7; i++) boulder(p, r, 994 + i * 44, y(995), r(0.63, 1.4), id);
  }
  if (id === 'glade') loom(p, r, 1770, y(1770));
  if (id === 'peak') {
    cottage(p, r, 631, y(631), 0.81, -1, true);
    pipes(p, r, 1390, y(1390));
    fence(p, r, 2048, y(2048), 9);
  }
  if (id === 'bell') {
    frame(p, r, 1370, y(1370));
    plaque(p, 2000, y(2000));
    fence(p, r, 223, y(223), 15);
    fence(p, r, 2117, y(2117), 10);
  }
  for (const mark of paths[id]) {
    if (mark.kind === 'way') marker(p, r, mark.x, y(mark.x) + 13, mark.x < 300 ? -1 : 1);
  }
}

export function skillSite(p: Paint, r: Roll, spirit: Spirit, done: boolean, t: number) {
  if (spirit === 'glade') {
    post(p, r, 0, 0, 172, 13);
    p.star(brass, 0, -171, 11);
    p.at(0, -149, 1, 1, 0.04 * Math.sin(t * 2));
    p.shape(
      '#a63235',
      done ? 'M7-5L83 10L63 37L76 54L8 39Z' : 'M7-5L60 5L36 18L53 24L21 23L33 35L8 39Z'
    );
    p.stroke(pale, 3, 'M14 4L29 9L18 17L29 23L16 29');
    if (done) rosette(p, 45, 20, 0.62, pale);
    p.up();
  } else if (spirit === 'river') {
    for (let i = 0; i < 8; i++) {
      frond(
        p,
        0,
        0,
        r(56, 102),
        r(-1.5, 0.9),
        done ? '#21966c' : '#804632',
        done ? '#87c666' : '#c0753a'
      );
    }
    if (done) {
      daisy(p, 0, -80, 1.7, '#ffd16a', '#db4a33');
      p.glow(0, -80, 44, '#ffd569', 0.37);
    }
  } else {
    post(p, r, 0, 0, 172, 11);
    p.line(ink, 7, -40, -148, 40, -148);
    for (const u of [-29, 0, 29]) {
      p.at(u, -147, 1, 1, done ? 0.29 * Math.sin(t * 1.75 + u) : 0);
      p.line(bark, 2, 0, 0, 0, 54);
      bell(p, 0, 39, 0.118, 0);
      p.up();
    }
  }
}

export function objects(p: Paint, s: Journey, t: number) {
  const id = s.place;
  for (const m of paths[id]) {
    const y = ground(id, m.x) - 14;
    if (m.kind === 'gift') {
      p.at(m.x, y);
      skillSite(p, seed(31), m.spirit, s.gifts.includes(m.spirit), t);
      p.up();
    }
    if (m.kind === 'way') {
      lantern(p, m.x, y - 148, 0.81, t);
    }
  }
  if (id === 'bell') bell(p, 1370, ground(id, 1370) - 461, 1.26, 0.017 * Math.cos(t));
  if (id === 'river') wheel(p, 1040, ground(id, 1040) - 137, t, s.solved.includes('river'));
  if (id === 'home') lantern(p, 1644, ground(id, 1644) - 196, 1.18, t);
}
