import { restore, type Journey } from './world.ts';
import { type Settings } from './panels.ts';

const progressKey = 'bellwood.v1.journey';
const optionsKey = 'bellwood.v1.options';

export class Session {
  local = true;
  journey: Journey | null = null;
  options: Settings;
  constructor() {
    this.options = {
      muted: false,
      music: true,
      volume: 65,
      guide: true,
      motion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
    try {
      this.journey = restore(localStorage.getItem(progressKey));
      const data = JSON.parse(localStorage.getItem(optionsKey) || 'null');
      if (data && typeof data === 'object') {
        for (const k of ['muted', 'music', 'motion', 'guide'] as const) {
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
  private store(key: string, value: Journey | Settings) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      this.local = false;
    }
  }
}
