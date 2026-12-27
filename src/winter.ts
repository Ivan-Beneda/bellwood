import { Paint, resetGrain } from './paint.ts';
import { type Journey, type Place } from './world.ts';
import { names, type Say } from './words.ts';
import { type Sound } from './sound.ts';
import { type Session } from './session.ts';
import { icon, type Icon, divider } from './icons.ts';
import {
  type Direction,
  type Theatre,
  type Step,
  type Needle,
  plays,
  islands,
  chapters,
  cut,
  pages,
  total,
  finished,
  follow,
  other,
  crossing,
  clue,
  solve,
  connection,
  breakReason,
  direction,
  litCount,
  along,
  pageOf,
  actOf,
  nextPage,
  routeOf,
  finale,
} from './procession.ts';
import {
  winterTitle,
  heading,
  venues,
  premise,
  vignette,
  ask,
  picks,
  choiceLine,
  finaleTitle,
  lastLine,
} from './twelve.ts';
import {
  layout,
  type Course,
  painting,
  players,
  tableau,
  snowfall,
  performancePlate,
} from './tunnel.ts';

type Screen = 'curtain' | 'index' | 'boards' | 'fork' | 'final' | 'pause' | 'help';
type Plate = {
  canvas: HTMLCanvasElement;
  rear: HTMLCanvasElement;
  near: HTMLCanvasElement;
  pins: Course;
  w: number;
  h: number;
};
const district: Place[] = ['river', 'glade', 'peak'];
const arrows: Record<string, Direction> = {
  a: 'left',
  d: 'right',
  w: 'up',
  s: 'down',
  arrowleft: 'left',
  arrowright: 'right',
  arrowup: 'up',
  arrowdown: 'down',
};

function tagged(id: string, name: string, glyph: Icon, extra = '', action = '') {
  return `<button type="button" class="w-${id} ${extra}" data-action="w-${id}" ${action}>${icon(glyph)}<span>${name}</span></button>`;
}
const glyphOnly = (id: string, label: string, glyph: Icon) =>
  `<button type="button" class="canopy" aria-label="${label}" title="${label}" data-action="${id}">${icon(glyph)}</button>`;
const brass = (label: string, symbol: Icon) =>
  `<span class="w-label">${icon(symbol)} ${label}</span>`;
function directions(t: Say): Record<Direction, string> {
  return {
    left: t('Vľavo', 'Left'),
    right: t('Vpravo', 'Right'),
    up: t('Hore', 'Up'),
    down: t('Dole', 'Down'),
  };
}
function material(t: Say, link: Needle) {
  return {
    path: t('lávka', 'footbridge'),
    ice: t('tenký ľad', 'thin ice'),
    sun: t('slnečná stuha', 'sun ribbon'),
    moon: t('mesačná stuha', 'moon ribbon'),
  }[link.kind];
}
function status(t: Say, s: Step) {
  return s.moon ? t('Mesiac', 'Moon') : t('Slnko', 'Sun');
}
function rule(t: Say, i: number) {
  if (i === 0)
    return t(
      'Pozbieraj hviezdy a vojdi do domu. Ťukni na susedný ostrov alebo použi šípky.',
      'Collect the stars and enter the house. Tap a neighbouring island or use the arrow keys.'
    );
  if (i === 1)
    return t(
      'Ľad po prvom prechode praskne. Vráť sa cez lávku alebo zvoľ Späť.',
      'Thin blue ice breaks after one crossing. Return by footbridge or choose Undo.'
    );
  if (i === 5)
    return t(
      'Pri každom vstupe do zvonice sa vymenia slnko a mesiac. Prejdeš len po stuhách s rozsvieteným znakom.',
      'Entering a belfry switches sun and moon. You can cross only ribbons with the lit emblem.'
    );
  if (i === 10)
    return t(
      'Zvonica prebudí stuhy, no popraskaný ľad neopraví.',
      'A bell wakes the ribbons, but it can’t mend broken ice.'
    );
  return t(
    'Posvieť do ďalšieho okna. Pozbieraj všetky hviezdy pred cestou k domu.',
    'Light the next window. Collect every star before you walk to the house.'
  );
}

function guide(t: Say) {
  const tips: [Icon, string][] = [
    [
      'star',
      t(
        'Pohybuj sa ťuknutím na vedľajší ostrov, šípkami alebo klávesmi WASD. Hviezdy pozbieraj v ľubovoľnom poradí a vojdi do domu.',
        'Move to a neighbouring island by tapping or with the arrow keys or WASD. Pick up all the stars in any order, then enter the house.'
      ),
    ],
    [
      'river',
      t(
        'Drevená lávka vydrží vždy. Modrý ľad po jednom prechode praskne. Krížik označuje prerušený chodník.',
        'Wooden bridges always hold. Blue ice breaks after a single crossing. A cross marks the gap.'
      ),
    ],
    [
      'bell',
      t(
        'Odkedy sa objavia zvonice, záleží aj na dennom svetle. Pri každom vstupe do zvonice sa vystrieda slnko s mesiacom.',
        'Once you meet a belfry, daylight matters. Each time you step into one it switches between sun and moon.'
      ),
    ],
    [
      'sun',
      t(
        'Po zlatej stuhe prejdeš za slnka. Strieborná sa objaví za mesiaca. Prečiarknutá značka ukazuje, čo chýba.',
        'Cross golden ribbons under the sun and silver ribbons under the moon. A crossed-out emblem shows what you need.'
      ),
    ],
    [
      'back',
      t(
        'Backspace vráti jeden krok. R vráti celú scénu. H napovie najkratšiu cestu z miesta, kde stojíš. Esc pozastaví hru alebo zavrie stranu.',
        'Backspace undoes one move. R restarts the scene. H hints at the shortest way from here. Esc pauses or closes a page.'
      ),
    ],
    [
      'windows',
      t(
        'Na konci každého dejstva zvolíš cestu. V knihe môžeš skúsiť aj druhú. Každý dom má vlastný uložený postup.',
        'Choose a route at the end of each act. Try the other one from the book. Each house keeps its own progress.'
      ),
    ],
  ];
  return `<ol class="w-rules">${tips.map(([ic, label]) => `<li>${icon(ic)}<span>${label}</span></li>`).join('')}</ol>`;
}

export class Winter {
  active = false;
  scene: Screen = 'curtain';
  private back: Screen = 'curtain';
  private prior: Screen = 'curtain';
  private session: Session;
  private audio: Sound;
  private ui: HTMLElement;
  private exit: () => void;
  private notify: (label: string) => void;
  private lang: Say = (a) => a;
  private journey: Journey;
  private book: Theatre;
  private fork = 0;
  private msg = '';
  private hint = '';
  private last = '';
  private start = 0;
  // Three reusable surfaces for the entire production. One set of paper
  // scenes is enough, even when switching rapidly between book pages.
  private canvas = document.createElement('canvas');
  private front = document.createElement('canvas');
  private rear = document.createElement('canvas');
  private plate?: Plate;
  private lens?: {
    rear: HTMLCanvasElement;
    near: HTMLCanvasElement;
    w: number;
    h: number;
    i: number;
    ratio: number;
  };
  private step: Step;
  private pars = plays.map((b) => solve(b)!.length);

  constructor(
    ui: HTMLElement,
    session: Session,
    audio: Sound,
    s: Journey,
    notify: (s: string) => void,
    exit: () => void
  ) {
    this.ui = ui;
    this.canvas.id = 'winter';
    this.canvas.setAttribute('aria-hidden', 'true');
    for (const c of [this.canvas, this.front, this.rear]) {
      c.addEventListener('contextrestored', () => {
        if (!this.active) return;
        resetGrain();
        this.lens = undefined;
        this.resize();
      });
    }
    this.session = session;
    this.audio = audio;
    this.journey = s;
    this.notify = notify;
    this.exit = exit;
    this.book = session.theatre;
    this.step = follow(this.board, this.leaf.draft)!;
  }
  get place() {
    return district[actOf(this.book.focus)];
  }
  get held() {
    return this.scene === 'pause' || this.scene === 'help';
  }
  private get i() {
    return this.book.focus;
  }
  private get board() {
    return plays[this.i];
  }
  private get leaf() {
    return this.book.pages[this.i];
  }
  private get done() {
    return finished(this.board, this.step);
  }
  private save() {
    const available = this.session.local;
    this.session.saveTheatre();
    if (available && !this.session.local)
      this.notify(this.lang('Postup ostane v tejto karte.', 'Progress will last for this tab.'));
  }
  open(t: Say, s: Journey) {
    this.active = true;
    this.lang = t;
    this.journey = s;
    this.step = follow(this.board, this.leaf.draft)!;
    this.hint = '';
    this.msg = '';
    this.last = this.step.at;
    this.start = 0;
    this.scene =
      nextPage(this.book) === pages
        ? 'index'
        : this.i === 0 && !this.leaf.draft && !this.leaf.best
          ? 'curtain'
          : 'boards';
    this.audio.paper();
  }
  private close() {
    this.active = false;
    this.plate = undefined;
    this.lens = undefined;
    for (const c of [this.canvas, this.rear, this.front]) c.width = 0;
    this.audio.sleep(false);
    this.save();
    this.exit();
  }
  hold() {
    if (!this.active || this.held) return;
    this.back = this.scene;
    this.audio.sleep(true);
    this.go('pause', false);
  }
  private resume() {
    if (this.scene === 'help') {
      if (this.prior !== 'pause') this.audio.sleep(false);
      this.go(this.prior);
      return;
    }
    this.audio.sleep(false);
    this.go(this.back);
  }
  private go(screen: Screen, sound = true) {
    this.scene = screen;
    if (sound) this.audio.paper();
    this.render(this.lang, true);
  }
  private choices(i: number) {
    this.fork = i;
    this.go('fork');
  }
  private choose(i: number) {
    if (!plays[i] || pageOf(i) > nextPage(this.book)) return;
    if (i % 5 > 2) this.book.choices[actOf(i)] = routeOf(i);
    this.book.focus = i;
    this.step = follow(this.board, this.leaf.draft)!;
    this.hint = '';
    this.msg = '';
    this.last = this.step.at;
    this.start = 0;
    this.save();
    this.go('boards');
  }
  private next() {
    if (!this.done) return;
    const i = this.i;
    if (i % 5 === 2) this.choices(actOf(i));
    else if (pageOf(i) === pages - 1) this.ending();
    else this.choose(along(this.book, pageOf(i) + 1));
  }
  private ending() {
    const n = finale(this.book);
    if (n === -1) return;
    this.book.shows |= 1 << n;
    this.save();
    this.audio.success();
    this.go('final');
  }
  private mark(name: string) {
    const t = this.lang,
      b = this.board,
      s = this.step;
    if (name === b.door)
      return s.lit === total(b)
        ? t('otvorený dom', 'open house')
        : t('zamknutý dom', 'locked house');
    if (b.bells.includes(name)) return t('zvonica', 'belfry');
    const q = b.lights.indexOf(name);
    if (q >= 0 && !(s.lit & (1 << q))) return t('hviezda', 'star');
    return t('ostrov', 'island');
  }
  private block(reason: ReturnType<typeof breakReason>) {
    const t = this.lang;
    return {
      ice: t(
        'Ľad sa prelomil. Skús inú cestu alebo vráť krok.',
        'The ice is broken. Try a different route or undo a step.'
      ),
      sun: t('Potrebuješ slnko. Zájdi k zvonici.', 'You need sunlight. Walk to a belfry.'),
      moon: t('Potrebuješ mesiac. Zájdi k zvonici.', 'You need moonlight. Walk to a belfry.'),
      door: t('Vezmi najprv všetky hviezdy.', 'Collect all the stars first.'),
      none: t('Tadiaľto cesta nevedie. Hľadaj lávku.', 'No path that way. Look for a bridge.'),
    }[reason ?? 'none'];
  }
  private inform(msg: string, negative = false) {
    this.msg = msg;
    this.notify(msg);
    if (negative) this.audio.wrong();
    this.controls();
    this.paint(performance.now());
  }
  private move(to: string) {
    if (this.done) return;
    const b = this.board,
      old = this.step,
      leaf = this.leaf,
      t = this.lang;
    const n = connection(b, old, to);
    const step = crossing(b, old, to);
    this.hint = '';
    if (!n || !step) {
      this.inform(this.block(n ? breakReason(b, old, n) : undefined), true);
      return;
    }
    if (leaf.draft.length >= cut) {
      this.inform(
        t(
          'Tento list je plný. Vráť krok alebo začni scénu znova.',
          'This page is full. Undo a move or restart the scene.'
        ),
        true
      );
      return;
    }
    this.step = step;
    this.last = old.at;
    this.start = this.session.options.motion ? 0 : performance.now();
    leaf.draft += to;
    const won = this.done;
    if (won && (!leaf.best || leaf.draft.length < leaf.best.length)) leaf.best = leaf.draft;
    this.save();
    this.audio.step(this.place);
    const marks: string[] = [];
    if (n.kind === 'ice') {
      this.audio.paper(true);
      marks.push(t('Ľad praskol.', 'The ice cracked.'));
    }
    if (old.lit !== step.lit) {
      this.audio.ring(12, 0, 0.51);
      marks.push(t('Hviezda vo vrecku.', 'A star in your pocket.'));
      if (step.lit === total(b)) marks.push(t('Vojdi do domu.', 'Walk to the house.'));
    }
    if (old.moon !== step.moon) {
      this.audio.ring(-5, 0, 0.82);
      marks.push(status(t, step) + t(' otvára cestu.', ' ribbons are open.'));
    }
    if (won) this.audio.success();
    if (!won && b.links.every((edge) => !crossing(b, step, other(edge, step.at)))) {
      marks.push(t('Slepá ulička. Vráť posledný krok.', 'A dead end. Undo the last step.'));
    }
    this.msg = marks.join(' ');
    this.controls();
    this.paint(performance.now());
    if (won)
      this.ui
        .querySelector<HTMLButtonElement>('[data-action=w-next]')
        ?.focus({ preventScroll: true });
    else this.ui.querySelector<HTMLElement>('.w-scene')?.focus({ preventScroll: true });
    this.notify(won ? vignette(t, this.i) : this.readout() + ' ' + this.msg);
  }
  private readout() {
    const t = this.lang;
    return (
      t('Hviezdy ', 'Stars ') +
      litCount(this.step) +
      ' / ' +
      this.board.lights.length +
      (this.board.bells ? ' · ' + status(t, this.step) : '') +
      ' · ' +
      t('Kroky ', 'Moves ') +
      this.leaf.draft.length
    );
  }
  private retract(all: boolean) {
    const leaf = this.leaf;
    if (!leaf.draft) return;
    this.last = this.step.at;
    leaf.draft = all ? '' : leaf.draft.slice(0, -1);
    this.step = follow(this.board, leaf.draft)!;
    if (all) this.last = this.step.at;
    this.start = this.session.options.motion || all ? 0 : performance.now();
    this.save();
    this.hint = '';
    this.audio.paper();
    this.inform(
      this.lang(
        all ? 'Začínaš odznova.' : 'Krok späť.',
        all ? 'Scene restarted.' : 'One step back.'
      ) +
        ' ' +
        this.readout()
    );
  }
  private showHint() {
    if (this.done) return;
    const t = this.lang,
      tips = clue(this.board, this.leaf.draft);
    this.hint = tips.back ? '' : tips.to;
    this.audio.tap();
    this.inform(
      tips.back
        ? t('Vráť sa o tento počet krokov', 'Undo this many moves') + ' · ' + tips.back
        : directions(t)[direction(this.step.at, tips.to)] +
            ' · ' +
            this.mark(tips.to) +
            ' · ' +
            t('Zostáva krokov ', 'Moves left ') +
            tips.left
    );
  }

  action(key: string, el?: HTMLElement) {
    if (!this.active) return;
    const i = Number(el?.dataset.route);
    switch (key) {
      case 'w-exit':
        this.close();
        return;
      case 'w-contents':
        this.audio.sleep(false);
        this.go('index');
        return;
      case 'w-pause':
        this.hold();
        return;
      case 'w-resume':
        this.resume();
        return;
      case 'w-help':
        this.prior = this.scene;
        this.go('help');
        return;
      case 'w-door':
        this.choose(i);
        return;
      case 'w-fork':
        this.choices(i);
        return;
      case 'w-final':
        this.ending();
        return;
    }
    if (this.scene !== 'boards') return;
    switch (key) {
      case 'w-move':
        this.move(el?.dataset.isle || '');
        return;
      case 'w-back':
        this.retract(false);
        return;
      case 'w-reset':
        this.retract(true);
        return;
      case 'w-next':
        this.next();
        return;
      case 'w-hint':
        this.showHint();
        return;
    }
  }

  key(e: KeyboardEvent, key: string) {
    if (key === 'tab') return;
    const confirm = key === 'enter' || key === ' ';
    if (confirm && e.target instanceof HTMLButtonElement) {
      if (e.repeat) e.preventDefault();
      return;
    }
    if (!['escape', 'p', 'h', 'r', 'backspace', '?', 'm'].includes(key) && !confirm && !arrows[key])
      return;
    e.preventDefault();
    if (e.repeat) return;
    if (key === 'escape' || key === 'p') {
      if (this.held) this.resume();
      else if (this.scene === 'boards' || key === 'p') this.hold();
      else if (this.scene === 'fork' || this.scene === 'final') this.go('index');
      else this.close();
      return;
    }
    if (this.held) return;
    if (key === '?') {
      this.action('w-help');
      return;
    }
    if (key === 'm') {
      this.go('index');
      return;
    }
    if (this.scene === 'curtain' && confirm) {
      this.choose(0);
      return;
    }
    if (this.scene !== 'boards') return;
    if (confirm && this.done) this.next();
    if (key === 'backspace') this.retract(false);
    if (key === 'r') this.retract(true);
    if (key === 'h') this.showHint();
    if (arrows[key]) {
      const near = this.board.links
        .map((n) => other(n, this.step.at))
        .find((v) => v && direction(this.step.at, v) === arrows[key]);
      this.move(near || '');
    }
  }

  private body() {
    const t = this.lang,
      n = nextPage(this.book),
      i = this.i;
    const label = winterTitle(t);
    const begin = tagged(
      'door',
      t('Prvé okno', 'First window'),
      'right',
      'primary',
      'data-route="0"'
    );
    const contents = tagged('contents', t('Kniha okien', 'Book of windows'), 'book', 'plain');
    const exit = tagged('exit', t('Zavrieť divadlo', 'Close theatre'), 'close', 'plain');
    const settings = glyphOnly('settings', t('Nastavenia', 'Settings'), 'settings');
    const help = glyphOnly('w-help', t('Ako hrať', 'How to play'), 'help');
    const storage = !this.session.local
      ? `<p class="w-volatile">${t('Postup ostane v tejto karte.', 'Progress lasts for this tab.')}</p>`
      : '';
    const mute = glyphOnly(
      'sound',
      this.session.options.muted
        ? t('Zapnúť zvuk', 'Enable sound')
        : t('Vypnúť zvuk', 'Mute sound'),
      this.session.options.muted ? 'mute' : 'volume'
    );
    const proscenium =
      '<div class="w-scene" tabindex="-1"><canvas id="winter" aria-hidden="true"></canvas></div>';
    const art = (text: string) =>
      `<div class="w-playbill">${proscenium}<article class="w-paper">${text}${storage}</article></div>`;
    const headingTop = `<header class="w-top">${glyphOnly('w-exit', t('Zavrieť divadlo', 'Close theatre'), 'close')}<h2>${label}</h2><nav>${mute}${settings}</nav></header>`;
    if (this.scene === 'boards') {
      return `<header class="w-top">
        <nav>${glyphOnly('w-contents', t('Kniha okien', 'Book of windows'), 'book')}${help}</nav>
        <div class="w-song"><small>${pageOf(i) + 1} / ${pages} &nbsp;·&nbsp; ${heading(t, actOf(i))}</small><h2>${venues(t)[i]}</h2></div>
        <nav>${mute}${glyphOnly('w-pause', t('Prestávka', 'Pause'), 'pauseSolid')}</nav>
      </header>
      ${proscenium}
      <footer class="w-shelf"></footer>`;
    }
    if (this.scene === 'curtain') {
      return (
        headingTop +
        art(`<small>${t('Milino papierové divadlo', 'Mila’s paper theatre')}</small>
        <h3>${heading(t, 0)}</h3>${divider}
        <p>${premise(t)}</p><p class="w-help-copy">${rule(t, 0)}</p>
        <div class="w-actions">${begin}${tagged('help', t('Ako hrať', 'How to play'), 'help', 'plain')}</div>`)
      );
    }
    if (this.scene === 'fork') {
      const id = this.fork;
      return (
        headingTop +
        art(`<small>${heading(t, id)} · ${names(t)[players[id]]}</small>
        <h3>${t('Kam posvietiš?', 'Where will you shine?')}</h3>${divider}
        <p>${ask(t, this.journey, id)}</p>
        <div class="w-pick">${picks(t, id)
          .map((text, b) => {
            const k = id * 5 + 3 + b;
            return tagged(
              'door',
              text,
              this.book.pages[k].best ? 'check' : 'right',
              'plain',
              'data-route="' + k + '"'
            );
          })
          .join('')}</div>
        <div class="w-actions">${contents}</div>`)
      );
    }
    if (this.scene === 'final') {
      const id = finale(this.book);
      return (
        headingTop +
        art(`<small>${t('Všetkých dvanásť okien svieti', 'All twelve windows are lit')}</small>
        <h3>${finaleTitle(t, id)}</h3>${divider}
        <p>${lastLine(t, id)}</p>
        <p class="w-summary">${choiceLine(t, this.book.choices)}</p>
        <div class="w-actions">${contents}${exit}</div>`)
      );
    }
    const resume = tagged('resume', t('Pokračovať', 'Resume'), 'play', 'primary');
    if (this.scene === 'pause') {
      return `<div class="w-folio"><article class="w-paper"><small>${label}</small>
        <h2>${t('Prestávka', 'Intermission')}</h2>${divider}
        <div class="w-pick">${resume}${contents}${tagged('help', t('Ako hrať', 'How to play'), 'help', 'plain')}
        <button data-action="settings" class="plain">${icon('settings')}${t('Nastavenia', 'Settings')}</button>${exit}</div>${storage}
      </article></div>`;
    }
    if (this.scene === 'help') {
      return `<div class="w-folio"><article class="w-paper"><h2>${t('Ako hrať', 'How to play')}</h2>${guide(t)}
        <div class="w-actions">${resume}</div></article></div>`;
    }
    const line = (k: number) => {
      const picked = along(this.book, pageOf(k)) === k;
      const best = this.book.pages[k].best.length;
      const route = k % 5 >= 3;
      const disabled = pageOf(k) > n;
      const cross = route ? (k % 5 === 3 ? 'a' : 'b') : '';
      const remembered = best || this.book.pages[k].draft.length;
      const title = route && !picked ? t('Druhá cesta', 'Other route') : '';
      const text = best ? best + ' / ' + this.pars[k] : remembered ? t('Pokračuj', 'Continue') : '';
      return `<button type="button" class="w-leaf ${route ? 'branch' : ''} ${picked && route ? 'picked' : ''}" data-action="w-door"
        data-route="${k}" ${disabled ? 'disabled' : ''} title="${title}">
        <em>${pageOf(k) + 1}${cross}</em><span>${venues(t)[k]}</span>
        ${text ? `<small>${text}</small>` : ''}
        ${icon(disabled ? 'lock' : best === this.pars[k] ? 'star' : best ? 'check' : picked ? 'right' : 'leaf')}
      </button>`;
    };
    return (
      headingTop +
      `<div class="w-book"><article class="w-paper">
      <small>${t('Rozsvietené okná', 'Windows lit')} · ${n}/12</small>
      <h3>${t('Kniha okien', 'Book of windows')}</h3>
      <p class="w-key">${brass(t('Najlepšia trasa / minimum', 'Best route / minimum'), 'star')} ${brass(t('Ďalšia cesta', 'Alternate route'), 'leaf')}</p>
      <div class="w-columns">${Array.from(
        { length: chapters },
        (_, a) => `<section>
        <h4>${heading(t, a)}</h4>${Array.from({ length: 5 }, (_, k) => line(a * 5 + k)).join('')}
        ${a * 4 + 3 <= n ? tagged('fork', t('Vybrať cestu', 'Choose a route'), 'windows', 'plain', 'data-route="' + a + '"') : ''}
      </section>`
      ).join('')}</div>
      ${
        this.book.shows
          ? `<details><summary>${t('Posledné strany', 'Final pages')} · ${this.book.shows.toString(2).split('1').length - 1}/8</summary>
      <ol>${Array.from({ length: 8 }, (_, id) => (this.book.shows & (1 << id) ? `<li><strong>${finaleTitle(t, id)}</strong> · ${lastLine(t, id)}</li>` : '')).join('')}</ol></details>`
          : ''
      }
      <div class="w-actions">${n === pages ? tagged('final', t('Koniec príbehu', 'Story ending'), 'star', 'primary') : along(this.book, n) === -1 ? tagged('fork', t('Vybrať cestu', 'Choose a route'), 'right', 'primary', 'data-route="' + Math.floor(n / 4) + '"') : tagged('door', t('Pokračovať', 'Continue'), 'right', 'primary', 'data-route="' + along(this.book, n) + '"')}${exit}</div>
      ${storage}</article></div>`
    );
  }

  private controls() {
    if (!this.active || this.scene !== 'boards' || !this.plate) return;
    const b = this.board,
      s = this.step,
      { pins } = this.plate,
      t = this.lang;
    const scene = this.ui.querySelector<HTMLElement>('.w-scene')!;
    const shelf = this.ui.querySelector<HTMLElement>('.w-shelf')!;
    const active = this.ui.contains(document.activeElement)
      ? (document.activeElement as HTMLElement)?.dataset.action
      : '';
    const oldFocus = active && ['w-back', 'w-hint', 'w-reset'].includes(active) ? active : '';
    scene.setAttribute('role', 'group');
    scene.setAttribute('aria-label', this.readout() + '. ' + rule(t, this.i));
    scene.querySelectorAll('.w-place').forEach((e) => e.remove());
    const names = directions(t);
    const io: string[] = [];
    for (const n of b.links) {
      const pin = other(n, s.at);
      if (!pin || this.done) continue;
      const dir = direction(s.at, pin);
      const button = document.createElement('button');
      const reason = breakReason(b, s, n);
      const label =
        names[dir] +
        ' · ' +
        this.mark(pin) +
        ' · ' +
        material(t, n) +
        (reason ? ' · ' + this.block(reason) : '');
      button.type = 'button';
      button.className =
        'w-place' + (reason ? ' blocked' : '') + (this.hint === pin ? ' suggested' : '');
      button.dataset.action = 'w-move';
      button.dataset.isle = pin;
      button.dataset.direction = dir;
      button.style.left = pins[pin].x + 'px';
      button.style.top = pins[pin].y + 'px';
      button.setAttribute('aria-label', label);
      button.title = label;
      io.push(label);
      scene.append(button);
    }
    const map = b.pins
      .map((k) => {
        const n = islands.indexOf(k);
        const targets = b.links
          .map((edge) => {
            const to = other(edge, k);
            return to
              ? directions(t)[direction(k, to)] +
                  ' ' +
                  to +
                  ' ' +
                  material(t, edge) +
                  (edge.crack & s.broken ? t(' zlomený', ' broken') : '')
              : '';
          })
          .filter(Boolean)
          .join(', ');
        return (
          k +
          ' (' +
          ((n % 5) + 1) +
          ', ' +
          (Math.floor(n / 5) + 1) +
          ') · ' +
          this.mark(k) +
          '. ' +
          targets
        );
      })
      .join('. ');
    scene.setAttribute(
      'aria-description',
      t('Stojíš na ', 'Standing on ') + s.at + '. ' + io.join('. ') + '. ' + map
    );
    const disabled = this.leaf.draft ? '' : 'disabled';
    const forward = tagged(
      'next',
      pageOf(this.i) === pages - 1 ? t('Záver', 'Ending') : t('Ďalej', 'Next'),
      'right',
      'primary'
    );
    const script = this.done ? vignette(t, this.i) : this.msg || rule(t, this.i);
    const route = this.leaf.draft.length;
    const stars = litCount(s) + ' / ' + b.lights.length;
    const card = this.done ? t('Okno svieti', 'Window lit') : stars;
    shelf.innerHTML = `<div class="w-count">
      ${brass(card, this.done ? 'windows' : 'star')}
      ${b.bells && !this.done ? brass(status(t, s), s.moon ? 'moon' : 'sun') : ''}
      ${brass(this.done ? route + ' / ' + this.pars[this.i] : t('Kroky ', 'Moves ') + route, 'route')}
    </div>
    <p class="w-script">${script}</p>
    <div class="w-commands">
      ${this.done ? forward : tagged('back', t('Späť', 'Undo'), 'back', '', disabled + ' title="Backspace"') + tagged('hint', t('Rada', 'Hint'), 'hint', '', 'title="H"')}
      ${tagged('reset', this.done ? t('Zopakovať', 'Replay') : t('Znova', 'Reset'), 'reset', '', disabled + ' title="R"')}
    </div>`;
    shelf.classList.toggle('w-lit', this.done);
    // The shelf wraps differently after a longer message, especially on 320px
    // screens. Lay out the cloth again before accepting the next touch.
    const cached = this.plate;
    if (cached.w !== cached.canvas.clientWidth || cached.h !== cached.canvas.clientHeight) {
      this.resize();
      return;
    }
    if (oldFocus) {
      const next = shelf.querySelector<HTMLButtonElement>('[data-action=' + oldFocus + ']:enabled');
      (next || scene).focus({ preventScroll: true });
    }
  }

  render(t: Say, focus = false) {
    this.lang = t;
    this.ui.innerHTML = `<section class="w-root" data-stage="${this.scene}" data-window="${this.i}" aria-label="${winterTitle(t)}">${this.body()}</section>`;
    this.ui.querySelector('#winter')?.replaceWith(this.canvas);
    this.resize();
    if (focus) {
      const lead = this.ui.querySelector<HTMLElement>('.w-scene[role=group],.w-paper');
      if (lead) {
        lead.tabIndex = -1;
        lead.focus({ preventScroll: true });
      }
      this.notify(
        this.scene === 'boards'
          ? venues(t)[this.i] + '. ' + rule(t, this.i)
          : this.ui.querySelector('h3,h2')?.textContent || ''
      );
    }
  }
  resize() {
    const canvas = this.ui.querySelector<HTMLCanvasElement>('#winter');
    this.plate = undefined;
    if (!canvas) return;
    const i =
      this.scene === 'curtain'
        ? 0
        : this.scene === 'fork'
          ? this.fork * 5 + 3
          : this.scene === 'final'
            ? 14
            : this.i;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(
      devicePixelRatio || 1,
      this.session.options.simple ? 1 : 1.75,
      2400 / w,
      1500 / h
    );
    const pixelW = Math.round(w * ratio),
      pixelH = Math.round(h * ratio);
    if (canvas.width !== pixelW) canvas.width = pixelW;
    if (canvas.height !== pixelH) canvas.height = pixelH;
    const cache = this.lens;
    if (!cache || cache.w !== w || cache.h !== h || cache.i !== i || cache.ratio !== ratio) {
      this.lens = {
        w,
        h,
        i,
        ratio,
        rear: painting(w, h, i, ratio, false, this.rear),
        near: painting(w, h, i, ratio, true, this.front),
      };
    }
    this.plate = {
      canvas,
      rear: this.lens!.rear,
      near: this.lens!.near,
      w,
      h,
      pins: layout(w, h, i),
    };
    this.controls();
    this.paint(performance.now());
  }
  paint(now: number) {
    const data = this.plate;
    if (!data || !this.active) return;
    const { w, h, canvas, rear, near, pins } = data;
    const still = this.session.options.motion;
    const time = still ? 0.5 : now / 1000;
    const g = canvas.getContext('2d')!;
    g.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    const p = new Paint(g);
    const i = this.lens!.i;
    g.drawImage(rear, 0, 0, w, h);
    if (this.scene === 'boards') {
      g.drawImage(near, 0, 0, w, h);
      const phase = still || !this.start ? 1 : Math.min(1, Math.max(0, (now - this.start) / 360));
      performancePlate(
        p,
        data,
        this.board,
        pins,
        this.step,
        this.hint,
        time,
        this.last || this.step.at,
        phase
      );
    } else tableau(p, data, i, time, this.scene === 'final' ? finale(this.book) : -1);
    if (!this.session.options.simple) snowfall(p, data, i, time);
    if (this.scene !== 'boards') g.drawImage(near, 0, 0, w, h);
  }
}
