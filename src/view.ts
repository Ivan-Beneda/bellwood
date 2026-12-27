import { Paint, type Roll, plate, grain, seed, pick } from './paint.ts';
import { type Journey, type Place, width, ground, paths, seeds, visible, clamp } from './world.ts';
import { type Vista, paintSky, paintMiddle, middleWidth, skyWidth, suns, fir } from './sky.ts';
import { forestLine, pathFloor, nearPlants, frontWidth, boulder, oak, frond } from './grove.ts';
import { buildings, objects, tower, cottage, lantern, bell } from './houses.ts';
import { actor, heroine, moth } from './players.ts';
import { livedIn, memoryThread, tiedRibbon } from './living.ts';
import { reunion } from './reunion.ts';

interface Layer {
  source: HTMLCanvasElement;
  w: number;
  speed: number;
}
export interface Frame {
  t: number;
  stride: number;
  move: number;
  pulse: number;
  pulseX: number;
  target: number | null;
  still: boolean;
  talking?: string;
  hover?: number;
  stitched?: boolean;
  seeking?: boolean;
}
const height = 720;
const landscape = (id: Place, zoom: number) => {
  const layouts: Layer[] = [];
  function layer(w: number, speed: number, fn: (p: Paint) => void) {
    layouts.push({ source: plate(w, height, zoom, fn), w, speed });
  }
  layer(skyWidth, 0.13, (p) => paintSky(p, id));
  layer(middleWidth, 0.48, (p) => paintMiddle(p, id));
  layer(width, 1, (p) => {
    const r = seed(seeds[id] * 3);
    forestLine(p, r, id);
    buildings(p, r, id);
    pathFloor(p, r, id);
  });
  layer(frontWidth, 1.18, (p) => nearPlants(p, id));
  return layouts;
};

function coverEdge(p: Paint, r: Roll, w: number, hero: number) {
  const edge = hero - 179;
  p.poly('#0a2029', [
    edge - 28,
    615,
    edge - 51,
    569,
    edge + 4,
    550,
    edge + 159,
    543,
    w,
    525,
    w,
    745,
    edge - 48,
    745,
  ]);
  p.poly('#434438', [
    edge - 48,
    564,
    edge + 1,
    542,
    edge + 201,
    542,
    edge + 272,
    507,
    w,
    499,
    w,
    576,
    edge + 125,
    575,
  ]);
  p.poly('#966339', [
    edge - 48,
    564,
    edge + 1,
    542,
    edge + 173,
    544,
    edge + 34,
    556,
    edge - 27,
    569,
  ]);
  p.poly('#1e3533', [
    edge - 44,
    575,
    edge + 76,
    563,
    edge + 117,
    622,
    edge + 34,
    719,
    edge + 58,
    662,
    edge + 12,
    614,
  ]);
  p.line('#f9ad55', 2, edge - 63, 570, edge - 6, 544, hero - 46, 546);
  for (let i = 0; i < 32; i++) {
    const x = r(edge, hero + 584);
    const y = r(596, 684);
    boulder(p, r, x, y, r(0.45, 1.36), 'home');
    if (i % 2) frond(p, x, y + 12, r(31, 83), r(-1.6, 0.41), '#09212a', '#23443e');
  }
  for (let i = 0; i < 12; i++) {
    const x = hero + r(44, 380);
    frond(p, x, 552, r(43, 114), r(-0.6, 0.85), '#173236', '#47613c');
  }
}

export function coverPlate(p: Paint, id: Vista, w: number, hero: number) {
  const r = seed(12025);
  const narrow = w < 780;
  const sunX = narrow ? hero - 85 : hero - 157;
  p.at(sunX - suns[id][0], narrow ? 56 : 0);
  paintSky(p, id);
  p.up();
  p.at((narrow ? hero - 100 : hero - 315) - 1140, 0);
  paintMiddle(p, id);
  p.up();
  p.at(0, 0);
  for (let x = 0; x < w + 22; x += r(6, 19)) {
    const h = Math.abs(x - (hero - 264)) * 0.42;
    fir(
      p,
      r,
      x,
      r(626, 690),
      r(58, 142) + h,
      pick(r, ['#1a3641', '#163239', '#243438']),
      '#8e653b'
    );
  }
  p.up();
  if (!narrow) {
    const tx = hero - 424;
    tower(p, r, tx, 562, 0.56);
    cottage(p, r, tx - 93, 569, 0.47, -1);
  }
  oak(p, r, 'home', hero + Math.max(164, w * 0.23), 552, 1.19, -1);
  if (!narrow) oak(p, r, 'home', 27, 587, 1.45, 1);
  coverEdge(p, r, w, hero);
  p.block(p.wash(525, 715, '#0d222a00', '#0a1e26'), 0, 525, w, 195);
  if (!narrow) {
    p.block(
      p.grad(0, 0, w * 0.66, 0, '#081e26ea', '#0b252bee', '#0e252ac4', '#0a222800'),
      0,
      0,
      w * 0.66,
      720
    );
  } else {
    p.block(p.wash(0, 325, '#0b2230f9', '#0d2933cc', '#0c232a00'), 0, 0, w, 325);
    p.block(p.wash(458, 681, '#0b223000', '#091f27f4'), 0, 458, w, 262);
  }
  for (let i = 0; i < 12; i++) {
    const x = r(w * 0.68, w * 1.03);
    frond(p, x, 698, r(97, 179), r(-1.1, 0.2), '#0c2429', '#1e403a');
  }
}

function weather(p: Paint, id: Vista, w: number, cam: number, t: number, still: boolean) {
  const r = seed(9162);
  const wet = id === 'river';
  const leaves = id === 'wood' || id === 'home' || id === 'cover' || id === 'morning';
  const snow = id === 'peak';
  const night = id === 'glade';
  if (!still) {
    const n = Math.round(w / (wet ? 5 : leaves ? 31 : 12));
    for (let i = 0; i < n; i++) {
      const rate = r(0.44, 1.35);
      const ox = r(0, 2500);
      const y = ((r(0, 810) + t * rate * (wet ? 838 : 56)) % 810) - 60;
      const x =
        ((ox + 90000 - cam * r(0.3, 1.05) - (wet ? y * 0.28 : t * 37 * rate)) % (w + 180)) - 80;
      if (wet) p.line('#c9fffd6b', 0.58 * rate, x, y, x - 5 * rate, y + 19 * rate);
      else if (snow) p.oval('#faf2ddcb', x + Math.sin(y * 0.028) * 15, y, rate * 1.91);
      else if (leaves && i % 5 === 1)
        p.oval(
          '#ed9035bc',
          x + Math.cos(y * 0.02) * 21,
          y,
          4.7 * rate,
          2.1 * rate,
          Math.sin(t * 2.7 + i) * 1.5
        );
    }
  }
  for (let i = 0; i < Math.round(w / (night ? 16 : 34)); i++) {
    const f = r(0.4, 1.43);
    const a = i + t * f;
    const x = ((r(0, 2400) + 8500 - cam * f) % (w + 131)) - 50 + 16 * Math.cos(a);
    const y = r(night ? 208 : 270, 646) + Math.sin(a * 0.84) * 24;
    const radius = r(0.57, 2.06) * (0.8 + 0.16 * Math.cos(a * 2.4));
    p.oval(night || wet ? '#c1ffe2' : '#ffe59b', x, y, radius);
    if (i % 3 === 0) p.glow(x, y, radius * 6, night ? '#55fecd' : '#ffba3a', 0.42);
  }
  if (wet) {
    for (let i = 0; i < 49; i++) {
      const x = ((r(0, 2076) + t * 32 + 12000 - cam * 0.65) % (w + 78)) - 48;
      const y = r(447, 514) + Math.sin(i + t * 2) * 2;
      p.line('#c8fff999', r(0.3, 1.2), x, y, x + r(8, 41), y);
    }
  }
  if (id !== 'wood' && !night && !wet) {
    const x0 = ((w * 1.58 + 100 + cam * 0.07 - t * 27) % (w + 363)) - 132;
    for (let j = 0; j < 7; j++) {
      const u = x0 + Math.abs(j - 2) * 29;
      const v = 152 + (j - 2) * 14 + Math.sin(j * 0.5 + t * 0.91) * 4;
      const d = 4 * Math.sin(j + 5.1 * t);
      p.poly('#263544d0', [
        u - 9,
        v + d,
        u - 3,
        v - 1,
        u,
        v,
        u + 4,
        v - 3,
        u + 10,
        v + d - 2,
        u + 3,
        v,
        u,
        v + 3,
      ]);
    }
  }
}

function fire(p: Paint, x: number, y: number, t: number) {
  for (let i = 0; i < 6; i++) {
    const d = (t * 0.26 + i * 0.17) % 1;
    p.at(x + d * d * 62, y - d * 112).fade(0.19 * (1 - d));
    p.oval('#fff4d8', 0, 0, 9 + d * 21, 11 + d * 13, 0.35);
    p.up();
  }
}

function shadow(p: Paint, x: number, y: number, s: number) {
  p.oval('#12152353', x, y + 1, s * 45, 6 * s);
  p.oval('#1116228e', x, y, s * 25, 4 * s);
}

function spiritLight(p: Paint, x: number, y: number, t: number) {
  p.at(x, y + Math.sin(t * 2) * 4);
  p.glow(0, 0, 82, '#64ffd9', 0.48);
  p.ring('#b2ffd8a6', 1, 0, 0, 25);
  p.shape('#baffdf', 'M0-19L4-6L15 0L4 6L0 19L-4 5L-16 0L-4-6Z');
  p.star('#fff9dc', 0, 0, 15);
  for (let i = 0; i < 5; i++)
    p.star('#fff0ad', 37 * Math.cos(t + i * 1.26), 27 * Math.sin(t + i * 1.26), 3);
  p.up();
}

export class View {
  canvas: HTMLCanvasElement;
  p: Paint;
  w = 1280;
  cam = 0;
  left = 0;
  scale = 1;
  tag: Vista | '' = '';
  ratio = 1;
  layers: Layer[] = [];
  coverX = 0;
  backdrop?: HTMLCanvasElement;
  paper?: { image: HTMLCanvasElement; strength: number };
  cacheX = NaN;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.p = new Paint(canvas.getContext('2d', { alpha: false })!);
  }
  resize(simple = false) {
    const c = this.canvas;
    const box = c.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return;
    const dpr = Math.min(
      simple ? 1 : 2,
      window.devicePixelRatio || 1,
      (simple ? 720 : 1240) / box.height,
      (simple ? 1280 : 2200) / box.width
    );
    const cw = Math.round(box.width * dpr),
      ch = Math.round(box.height * dpr);
    this.w = Math.min(2000, (cw * height) / ch);
    this.scale = box.height / height;
    this.left = (box.width - this.w * this.scale) / 2;
    if (c.width === cw && c.height === ch && this.tag) return;
    c.width = cw;
    c.height = ch;
    this.ratio = clamp(ch / height, 0.82, 1.2);
    this.p = new Paint(c.getContext('2d')!);
    this.p.block('#10262b', 0, 0, cw, ch);
    this.p.g.translate((cw - (this.w * ch) / height) * 0.5, 0);
    this.p.g.scale(ch / height, ch / height);
    this.paper = undefined;
    this.tag = '';
  }
  release() {
    // Dropping a JavaScript reference alone can leave large canvas backing
    // stores alive for several more scenes, especially on a rapid map tour.
    for (const layer of this.layers) layer.source.width = 0;
    if (this.backdrop) this.backdrop.width = 0;
    this.backdrop = undefined;
    this.layers = [];
    this.tag = '';
    this.cacheX = NaN;
  }
  load(id: Vista) {
    if (this.tag === id) return;
    this.release();
    this.tag = id;
    if (id === 'cover' || id === 'morning') {
      this.coverX = this.w * (this.w < 780 ? (id === 'morning' ? 0.51 : 0.66) : 0.762);
      this.backdrop = plate(this.w, height, this.ratio, (p) =>
        coverPlate(p, id, this.w, this.coverX)
      );
    } else {
      this.layers = landscape(id, this.ratio);
      this.backdrop = plate(this.w, height, this.canvas.height / height, () => {});
    }
  }
  // A full sheet of paper grain is expensive to filter on every software
  // frame. Keep one screen-sized print until the viewport or brightness changes.
  paperGrain(strength: number) {
    const g = this.p.g;
    if (this.paper?.strength !== strength) {
      const image = document.createElement('canvas');
      image.width = this.canvas.width;
      image.height = this.canvas.height;
      const context = image.getContext('2d', { willReadFrequently: true })!;
      context.setTransform(g.getTransform());
      grain(new Paint(context), this.w, height, strength);
      this.paper = { image, strength };
    }
    g.save();
    g.resetTransform();
    g.drawImage(this.paper.image, 0, 0);
    g.restore();
  }
  composite(p: Paint, source: HTMLCanvasElement, x = 0, w = source.width) {
    const g = p.g;
    const { width: cw, height: ch } = g.canvas;
    // Snap native-resolution layers to physical pixels to avoid filtering
    // millions of nearly aligned texels as the player walks.
    if (source.height === ch && Math.abs(w - cw) < 1.1) {
      g.save();
      g.resetTransform();
      g.drawImage(source, Math.round(x), 0, cw, ch, 0, 0, cw, ch);
      g.restore();
    } else g.drawImage(source, x, 0, w, source.height, 0, 0, this.w, height);
  }
  paintLayer(p: Paint, layer: Layer) {
    const sx = layer.w * 0.5 + (this.cam + this.w * 0.5 - width * 0.5) * layer.speed - this.w * 0.5;
    const source = layer.source;
    const ratio = source.width / layer.w;
    this.composite(p, source, sx * ratio, this.w * ratio);
  }
  showCover(ending: Journey['closing'], t: number, still: boolean) {
    const id = ending ? 'morning' : 'cover';
    this.load(id);
    const p = this.p;
    const w = this.w,
      x = this.coverX;
    this.composite(p, this.backdrop!);
    weather(p, id, w, 0, t, still);
    if (w >= 780) {
      fire(p, x - 557, 393, t);
      p.line('#11232a', 3, w - 116, 0, w - 116, 95);
      lantern(p, w - 116, 114, 1.46, t);
      p.line('#15272a', 2, w - 56, 0, w - 56, 154);
      bell(p, w - 56, 149, 0.235, Math.cos(t * 1.24) * 0.082);
    }
    if (ending) {
      reunion(p, ending, w, x, t);
      this.paperGrain(0.69);
      return;
    }
    const s = w < 780 ? 1.57 : 2.12;
    shadow(p, x, 553, s);
    p.at(x, 552, -s, s);
    heroine(p, t, 0, 0, 0, true);
    p.up();
    moth(p, x - 117 + Math.sin(t * 0.7) * 18, 308 + Math.cos(t * 1.11) * 17, t, 1.07);
    this.paperGrain(0.69);
  }
  track(x: number) {
    this.cam = clamp(x - this.w * 0.5, 0, width - this.w);
  }
  localX(x: number) {
    return this.left + (x - this.cam) * this.scale;
  }
  worldX(clientX: number) {
    return (clientX - this.canvas.getBoundingClientRect().left - this.left) / this.scale + this.cam;
  }
  draw(s: Journey, f: Frame) {
    const id = s.place;
    this.load(id);
    const listener = f.talking && paths[id].find((m) => m.kind === 'actor' && m.who === f.talking);
    this.track(listener ? (listener.x + s.x) * 0.5 : s.x);
    const p = this.p;
    const w = this.w,
      t = f.t;
    const cache = this.backdrop!;
    // Scrolling can composite directly. Only cache a still view for idle frames.
    if (f.move && this.cacheX !== this.cam) {
      for (let i = 0; i < 3; i++) this.paintLayer(p, this.layers[i]);
    } else {
      if (this.cacheX !== this.cam) {
        const b = new Paint(cache.getContext('2d', { willReadFrequently: true })!);
        for (let i = 0; i < 3; i++) this.paintLayer(b, this.layers[i]);
        this.cacheX = this.cam;
      }
      this.composite(p, cache);
    }
    p.at(-this.cam, 0);
    objects(p, s, t);
    livedIn(p, s, t);
    if (id === 'home' && f.stitched) tiedRibbon(p, t);
    if (id === 'home') fire(p, 1877, ground(id, 1770) - 470, t);
    if (id === 'peak') fire(p, 555, ground(id, 631) - 341, t);
    if (f.target !== null) {
      const ty = ground(id, f.target);
      p.ring('#fff0a5cf', 1.8, f.target, ty, 16 + Math.sin(t * 6) * 4, 4);
      p.star('#fff1aa', f.target, ty - 13, 6);
    }
    if (f.pulse > 0) {
      p.at(f.pulseX, ground(id, f.pulseX) - 70, 1, 0.65).fade(f.pulse * 0.71);
      p.ring('#fff3bc', 2.7, 0, 0, (1 - f.pulse) * 600 + 16);
      p.ring('#8bfccc', 1.7, 0, 0, (1 - f.pulse) * 533 + 11);
      p.glow(0, 0, 186, '#edc955', 0.32);
      p.up();
    }
    for (const mark of paths[id]) {
      const y = ground(id, mark.x);
      if (mark.kind === 'actor') {
        const facing = s.x < mark.x ? -1 : 1;
        shadow(p, mark.x, y - 3, mark.who === 'stag' ? 2.4 : 1.15);
        actor(p, mark.who, mark.x, y - 3, t, facing, 1.04, f.talking === mark.who);
      }
      if (mark.kind === 'memory') {
        if (visible(s, mark)) {
          if (f.seeking) memoryThread(p, s.x, ground(id, s.x), mark.x, t);
          spiritLight(p, mark.x, y - 54, t);
        } else if (!s.memories.includes(id)) {
          for (let i = 0; i < 4; i++)
            p.star('#fde28f', mark.x + Math.sin(i + t) * 16, y - 14 - i * 5, 2.8);
        }
      }
      if (mark.x === f.hover) p.glow(mark.x, y - 68, 113, '#ffb554', 0.19);
    }
    const y = ground(id, s.x);
    shadow(p, s.x, y, 1);
    p.at(s.x, y, s.facing, 1);
    heroine(p, t, f.stride, f.move, Math.sin(f.pulse * Math.PI));
    p.up();
    if (s.charm) {
      const sign = s.facing;
      moth(p, s.x - sign * (54 + 7 * Math.cos(t * 1.8)), y - 133 + 11 * Math.sin(t * 2), t, 0.7);
    }
    p.up();
    weather(p, id, w, this.cam, t, f.still);
    this.paintLayer(p, this.layers[3]);
    p.block(p.wash(0, 127, '#08182b66', '#08182b00'), 0, 0, w, 127);
    this.paperGrain(0.64);
  }
}
