// The art is authored in stage units and drawn to a small set of reusable plates.
export type Ink = string | CanvasGradient | CanvasPattern;
export type XY = number[];
export type Roll = (a?: number, b?: number) => number;
export const tau = Math.PI * 2;
export function seed(initial: number): Roll {
  let n = initial | 0;
  return (a = 0, b = 1) => {
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    return a + ((b - a) * (n >>> 0)) / 4294967296;
  };
}
export function pick<T>(r: Roll, a: T[]) {
  return a[Math.floor(r() * a.length)];
}

const paths = new Map<string, Path2D>();
function path(d: string) {
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    if (paths.size < 1800) paths.set(d, p);
  }
  return p;
}
export class Paint {
  g: CanvasRenderingContext2D;
  constructor(g: CanvasRenderingContext2D) {
    this.g = g;
    g.lineJoin = 'round';
    g.lineCap = 'round';
  }
  at(x = 0, y = 0, sx = 1, sy = sx, rotation = 0) {
    const g = this.g;
    g.save();
    g.translate(x, y);
    if (rotation) g.rotate(rotation);
    if (sx !== 1 || sy !== 1) g.scale(sx, sy);
    return this;
  }
  up() {
    this.g.restore();
  }
  fade(n: number) {
    this.g.globalAlpha *= n;
    return this;
  }
  clip(d: string) {
    this.g.clip(path(d));
  }
  cut(coords: XY) {
    this.trace(coords);
    this.g.closePath();
    this.g.clip();
  }
  block(c: Ink, x: number, y: number, w: number, h: number) {
    this.g.fillStyle = c;
    this.g.fillRect(x, y, w, h);
  }
  grad(x: number, y: number, x2: number, y2: number, ...colors: string[]) {
    const l = this.g.createLinearGradient(x, y, x2, y2);
    colors.forEach((v, i) => l.addColorStop(i / (colors.length - 1), v));
    return l;
  }
  wash(y: number, y2: number, ...colors: string[]) {
    return this.grad(0, y, 0, y2, ...colors);
  }
  glow(x: number, y: number, r: number, color: string, a = 1) {
    const g = this.g;
    const prev = g.globalAlpha;
    g.globalAlpha *= a;
    const l = g.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, color);
    l.addColorStop(0.4, color + '88');
    l.addColorStop(1, color + '00');
    this.block(l, x - r, y - r, 2 * r, 2 * r);
    g.globalAlpha = prev;
  }
  oval(c: Ink, x: number, y: number, rx: number, ry = rx, rotation = 0) {
    const g = this.g;
    g.beginPath();
    g.ellipse(x, y, rx, ry, rotation, 0, tau);
    g.fillStyle = c;
    g.fill();
  }
  ring(c: Ink, w: number, x: number, y: number, r: number, ry = r) {
    const g = this.g;
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, 0, tau);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  trace(coords: XY) {
    const g = this.g;
    g.beginPath();
    g.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) g.lineTo(coords[i], coords[i + 1]);
  }
  poly(c: Ink, coords: XY, edge?: Ink, w = 1) {
    this.trace(coords);
    const g = this.g;
    g.closePath();
    g.fillStyle = c;
    g.fill();
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = w;
      g.stroke();
    }
  }
  line(c: Ink, w: number, ...coords: number[]) {
    this.trace(coords);
    const g = this.g;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  shape(c: Ink, d: string, edge?: Ink, w = 1) {
    this.g.fillStyle = c;
    const p = path(d);
    this.g.fill(p);
    if (edge) {
      this.g.strokeStyle = edge;
      this.g.lineWidth = w;
      this.g.stroke(p);
    }
  }
  stroke(c: Ink, w: number, d: string) {
    this.g.strokeStyle = c;
    this.g.lineWidth = w;
    this.g.stroke(path(d));
  }
  star(c: Ink, x: number, y: number, r: number) {
    this.poly(c, [
      x,
      y - r,
      x + r * 0.19,
      y - r * 0.22,
      x + r * 0.74,
      y,
      x + r * 0.19,
      y + r * 0.2,
      x,
      y + r,
      x - r * 0.19,
      y + r * 0.2,
      x - r * 0.74,
      y,
      x - r * 0.19,
      y - r * 0.22,
    ]);
  }
}
export function plate(
  w: number,
  h: number,
  ratio: number,
  fn: (p: Paint) => void,
  c = document.createElement('canvas')
) {
  c.width = Math.ceil(w * ratio);
  c.height = Math.ceil(h * ratio);
  // Scenery is redrawn only between rooms but read every frame. Keep the
  // large plates CPU-backed in Chromium and leave the visible canvas accelerated.
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.scale(c.width / w, c.height / h);
  fn(new Paint(g));
  return c;
}

// A transparent two-tone tile unifies the flat fills, like ink on rough paper.
let speckle: HTMLCanvasElement | undefined;
export function resetGrain() {
  speckle = undefined;
}
export function grain(p: Paint, w: number, h: number, strength = 1) {
  if (!speckle) {
    speckle = plate(223, 229, 1, (q) => {
      const r = seed(0xcbb);
      const img = q.g.createImageData(223, 229);
      const a = img.data;
      for (let i = 0; i < a.length; i += 4) {
        const light = r() > 0.52;
        a[i] = light ? 255 : 25;
        a[i + 1] = light ? 234 : 17;
        a[i + 2] = light ? 191 : 30;
        a[i + 3] = 2 + r() ** 2 * 25;
      }
      q.g.putImageData(img, 0, 0);
    });
  }
  p.at().fade(strength);
  p.block(p.g.createPattern(speckle, 'repeat')!, 0, 0, w, h);
  p.up();
}

export function daisy(
  p: Paint,
  x: number,
  y: number,
  s: number,
  color: Ink,
  core: Ink,
  petals = 8,
  turn = 0
) {
  p.at(x, y, s, s, turn);
  for (let i = 0; i < petals; i++) {
    p.g.rotate(tau / petals);
    p.shape(color, 'M0 0 Q-6 -5 -1 -12 L0 -10 L2 -12 Q5 -5 0 0');
  }
  p.oval(core, 0, 0, 3.2);
  p.up();
}

export function trim(p: Paint, x: number, y: number, w: number, unit: number, c: Ink) {
  const n = Math.round(w / unit);
  p.at(x, y, w / n, unit);
  for (let i = 0; i < n; i++) {
    p.poly(c, [i, 0, i + 0.5, -0.35, i + 0.39, 0, i + 0.5, 0.35]);
    p.poly(c, [i + 1, 0, i + 0.5, -0.35, i + 0.61, 0, i + 0.5, 0.35]);
  }
  p.up();
}
