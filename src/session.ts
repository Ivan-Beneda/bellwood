import { restore, type Journey } from './world.ts';
import { type Settings } from './panels.ts';
import { Ribbon, unroll } from './ribbon.ts';
import { type Theatre, openTheatre, restoreTheatre } from './procession.ts';

const progressKey = 'bellwood.v1.journey';
const optionsKey = 'bellwood.v1.options';
const theatreKey = 'bellwood.v1.windows';
const ribbonKey = 'bellwood.v1.ribbon';

export class Session {
  local = true;
  journey: Journey | null = null;
  options: Settings;
  theatre = openTheatre();
  ribbon = new Ribbon();
  constructor() {
    this.options = {
      muted: false,
      music: true,
      volume: 65,
      guide: true,
      simple: false,
      large: false,
      motion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
    try {
      this.journey = restore(localStorage.getItem(progressKey));
      this.theatre = restoreTheatre(localStorage.getItem(theatreKey));
      this.ribbon = unroll(localStorage.getItem(ribbonKey), this.journey);
      const data = JSON.parse(localStorage.getItem(optionsKey) || 'null');
      if (data && typeof data === 'object') {
        for (const k of ['muted', 'music', 'motion', 'guide', 'simple', 'large'] as const) {
          if (typeof data[k] === 'boolean') this.options[k] = data[k];
        }
        if (Number.isInteger(data.volume) && data.volume >= 0 && data.volume <= 100)
          this.options.volume = data.volume;
      }
    } catch {
      this.local = false;
    }
  }
  save(s: Journey) {
    this.journey = s;
    this.store(progressKey, s);
  }
  configure() {
    this.store(optionsKey, this.options);
  }
  saveTheatre() {
    this.store(theatreKey, this.theatre);
  }
  stitch(ribbon: Ribbon) {
    this.ribbon = ribbon;
    this.store(ribbonKey, ribbon.tiles);
  }
  private store(key: string, value: Journey | Settings | Theatre | Ribbon['tiles']) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      this.local = false;
    }
  }
}
