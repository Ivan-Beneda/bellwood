import './style.css';
import './ribbon.css';
import './winter.css';
import './leaves.css';
import { Winter } from './winter.ts';
import { previewRoute } from './cartography.ts';
import { Ribbon, allEchoes, motif, stitchBoard } from './ribbon.ts';
import { paintSamples, saveRibbon } from './fabric.ts';
import { View, type Frame } from './view.ts';
import { icon } from './icons.ts';
import { Paint, resetGrain } from './paint.ts';
import { portrait } from './players.ts';
import { Sound } from './sound.ts';
import { Session } from './session.ts';
import {
  actors,
  width,
  reach,
  fresh,
  clamp,
  paths,
  visible,
  nearest,
  travel,
  open,
  spot,
  include,
  objective,
  type Spot,
  type Place,
  type Spirit,
} from './world.ts';
import { type Lang, say, locations, trials, label, names } from './words.ts';
import { encounter, type Line } from './story.ts';
import {
  type Sheet,
  type Tab,
  type Goal,
  titleScreen,
  playScreen,
  speaker,
  sheet,
  endingScreen,
} from './panels.ts';
import { type PuzzleView, trialPanel } from './challenges.ts';
import { puzzle, turn } from './trials.ts';
import { downloadCard } from './postcard.ts';

type Page = 'title' | 'play' | 'talk' | 'trial' | 'end';
type Destination = { at: Place; kind?: Spot['kind'] };

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const app = get('app'),
  ui = get('ui'),
  canvas = get<HTMLCanvasElement>('world');
const embedded = window.parent !== window;
document.documentElement.classList.toggle('embedded', embedded);
const session = new Session();
const options = session.options;
const audio = new Sound(options);
const view = new View(canvas);
let lang: Lang = new URLSearchParams(location.search).get('lang') === 'sk' ? 'sk' : 'en';
let t = say(lang);
let state = session.journey || fresh();
const winter = new Winter(ui, session, audio, state, announce, render);
let page: Page = 'title';
let panorama = false;
let looking = false;
let line: Line | undefined;
let exchange: { before: typeof state; mark: Spot; replies: number[] } | undefined;
let reward: Spirit | undefined;
let challenge: PuzzleView | undefined;
let destination: Destination | undefined;
let tab: Tab = 'voices';
let band = session.ribbon;
let melody = 0;
let phrase = 0;
function stopSong() {
  clearTimeout(melody);
  melody = 0;
  phrase = 0;
  ui.querySelectorAll('.singing').forEach((el) => el.classList.remove('singing'));
  const btn = ui.querySelector('[data-action=tune]');
  if (btn) btn.innerHTML = icon('play') + t('Zahrať', 'Play');
}
function sing() {
  if (sheets.at(-1) !== 'ribbon' || document.hidden) {
    stopSong();
    return;
  }
  if (phrase >= 6) {
    stopSong();
    return;
  }
  const index = phrase++;
  const patch = band.tiles[index];
  ui.querySelectorAll('[data-piece]').forEach((el, n) =>
    el.classList.toggle('singing', n === index)
  );
  const btn = ui.querySelector('[data-action=tune]')!;
  btn.innerHTML = icon('pauseSolid') + t('Zastaviť', 'Stop');
  motif[patch].forEach((n, j) => audio.ring(n, j * 0.22, j === 0 ? 0.37 : 0.25));
  melody = window.setTimeout(sing, 780);
}
function showBand() {
  stopSong();
  const panel = ui.querySelector<HTMLElement>('.ribbon-body');
  if (!panel) return;
  panel.outerHTML = stitchBoard(t, band);
  paintSamples(ui);
}
function piece(index: number) {
  if (sheets.at(-1) !== 'ribbon' || !allEchoes(state) || !band.tiles[index]) return;
  if (band.done) {
    stopSong();
    motif[band.tiles[index]].forEach((n, j) => audio.ring(n, 0.19 * j, 0.32));
    return;
  }
  band.choose(index);
  session.stitch(band);
  showBand();
  if (focusMode)
    ui.querySelector<HTMLElement>('[data-piece="' + index + '"]')?.focus({ preventScroll: true });
  if (band.done) sing();
  else audio.ring(motif[band.tiles[index]][0], 0, 0.31);
}
const sheets: Sheet[] = [];
const controls = new Set<string>();
const taps = new Map<number, number>();
const frame: Frame = { t: 0, stride: 0, move: 0, pulse: 0, pulseX: 0, target: null, still: false };
let mileage = 0,
  motionTime = 0,
  previousStep = 0;
let approach: Spot | undefined;
let quest: Goal;
let activeSpot: Spot | undefined;
let pins: HTMLButtonElement[] = [];
let lastCam = NaN,
  lastX = NaN;
let toastTimer = 0,
  playback = 0;
let pendingSave = false,
  forceFrame = true;
let focusMode = false;
let artTime = 0,
  lastFrame = performance.now(),
  lastPaint = 0;

function save() {
  if (page === 'title') return;
  const local = session.local;
  session.save(state);
  pendingSave = false;
  if (!session.local && local)
    notify(
      t(
        'Postup sa nepodarilo uložiť. Hra pokračuje v tejto karte.',
        'Could not save. Your journey continues in this tab.'
      )
    );
}
function announce(text: string) {
  get('announcer').textContent = text;
}
function notify(text: string) {
  const toast = get('toast');
  if (toast) {
    clearTimeout(toastTimer);
    toast.textContent = text;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3900);
  }
  announce(text);
}
function report() {
  if (embedded)
    window.parent.postMessage(
      {
        kind: 'lab-height',
        value: Math.ceil(app.getBoundingClientRect().height),
      },
      location.origin
    );
}
function isField() {
  return page === 'play' && !sheets.length;
}
function lookAtPath(value: boolean) {
  if (!isField()) return;
  stop();
  looking = value;
  const field = ui.querySelector<HTMLElement>('.field');
  if (field) field.hidden = looking;
  announce(
    looking
      ? t('Ťukni alebo stlač V a ovládanie sa vráti.', 'Tap or press V to restore the controls.')
      : t('Ovládanie obnovené.', 'Controls restored.')
  );
}
function guide(): Goal {
  if (destination?.at === state.place && destination.kind) {
    const target = paths[state.place].find((m) => m.kind === destination!.kind);
    if (target && visible(state, target)) return { at: state.place, spot: target };
  }
  return objective(state, destination?.at);
}
function isTitle() {
  return page === 'title';
}
function stop() {
  forceFrame = true;
  controls.clear();
  taps.clear();
  approach = undefined;
  frame.target = null;
  frame.move = 0;
  motionTime = 0;
  document.querySelectorAll('[data-dir]').forEach((el) => el.removeAttribute('data-held'));
  if (pendingSave) save();
}
function cancelPlayback() {
  playback++;
  if (challenge) challenge.playing = false;
}
function setLanguage(next: Lang) {
  lang = next;
  document.documentElement.lang = lang;
  t = say(lang);
  document.title = 'Bellwood · ' + t('Spievajúca hmla', 'The Singing Mist');
}
function dialogueCamera() {
  const panel = ui.querySelector<HTMLElement>('.speech');
  if (!panel) return;
  const top = panel.getBoundingClientRect().top - app.getBoundingClientRect().top;
  const lift = clamp(0.81 * app.clientHeight - top + 16, 0, app.clientHeight * 0.49);
  app.style.setProperty('--lift', -Math.round(lift) + 'px');
}
function modalFocus() {
  const node = ui.querySelector<HTMLElement>('[role=dialog],.epilogue');
  if (node) {
    node.tabIndex = -1;
    node.focus({ preventScroll: true });
  }
}
function render() {
  const previous = document.activeElement as HTMLElement | null;
  const key = focusMode ? previous?.dataset.action : undefined;
  looking = false;
  const top = sheets.at(-1);
  const scene = top || (winter.active ? 'windows' : page);
  app.dataset.entering = String(app.dataset.scene !== scene);
  app.dataset.scene = scene;
  app.dataset.place = state.place;
  app.dataset.motion = options.motion ? 'reduced' : 'full';
  app.dataset.type = options.large ? 'large' : 'regular';
  frame.still = options.motion;
  frame.hover = undefined;
  frame.stitched = band.done;
  frame.seeking = destination?.at === state.place && destination.kind === 'memory';
  frame.talking = page === 'talk' ? line?.speaker : undefined;
  forceFrame = true;
  quest = guide();
  if (top) {
    ui.innerHTML = sheet(
      t,
      lang,
      state,
      top,
      tab,
      options,
      session.local,
      band,
      destination?.at,
      page === 'play'
    );
    if (top === 'map') previewRoute(ui, state, t);
    if (top === 'journal' || top === 'ribbon') paintSamples(ui);
  } else if (winter.active) winter.render(t, true);
  else if (page === 'title')
    ui.innerHTML = titleScreen(t, lang, options, session.journey, session.local);
  else if (page === 'play')
    ui.innerHTML = playScreen(t, state, quest, destination ? { ...options, guide: true } : options);
  else if (page === 'talk' && line) {
    ui.innerHTML = speaker(t, line);
    if (line.speaker !== 'voice') {
      const ctx = get<HTMLCanvasElement>('portrait').getContext('2d')!;
      ctx.scale(2, 2);
      portrait(new Paint(ctx), line.speaker);
    }
  } else if (page === 'trial' && challenge) ui.innerHTML = trialPanel(t, challenge);
  else if (page === 'end')
    ui.innerHTML = endingScreen(
      t,
      state,
      panorama,
      app.clientHeight < 630 || (app.clientWidth < 450 && app.clientHeight < 700)
    );
  lastX = NaN;
  lastCam = NaN;
  activeSpot = undefined;
  pins = Array.from(ui.querySelectorAll<HTMLButtonElement>('.pin'));
  if (isField()) positionHUD();
  modalFocus();
  if (
    key &&
    ['sound', 'language', 'music', 'motion', 'guide', 'simple', 'large', 'tab'].includes(key)
  ) {
    const selector = key === 'tab' ? '[data-tab="' + tab + '"]' : '[data-action="' + key + '"]';
    ui.querySelector<HTMLElement>(selector)?.focus({ preventScroll: false });
  }
  dialogueCamera();
  if (focusMode && (page === 'talk' || page === 'trial') && !top) {
    ui.querySelector<HTMLElement>('.reply:not(:disabled),[data-turn]')?.focus({
      preventScroll: true,
    });
  }
}
function positionHUD() {
  if (!isField()) return;
  view.track(state.x);
  if (lastCam === view.cam && lastX === state.x) return;
  const screenW = app.clientWidth;
  for (const pin of pins) {
    const x = Number(pin.dataset.spot);
    const sx = view.localX(x);
    pin.hidden = sx < 13 || sx > screenW - 13;
    if (!pin.hidden) {
      pin.style.left = sx + 'px';
      pin.classList.toggle('near', Math.abs(x - state.x) <= reach);
      pin.classList.toggle('edgeL', sx < 86);
      pin.classList.toggle('edgeR', sx > screenW - 86);
    }
  }
  const m = nearest(state);
  if (Number.isNaN(lastX) || m !== activeSpot) {
    activeSpot = m;
    const act = get<HTMLButtonElement>('act');
    const text = m ? label(t, state, m, true) : t('K cieľu', 'Follow');
    act.classList.toggle('ready', !!m);
    act.innerHTML = '<kbd>E</kbd> ' + icon(m ? 'talk' : 'route') + '<span>' + text + '</span>';
    act.setAttribute('aria-label', 'E ' + text);
    if (m) announce(label(t, state, m));
  }
  const dir = get('direction');
  if (dir) dir.style.transform = quest.spot.x < state.x ? 'scaleX(-1)' : '';
  lastCam = view.cam;
  lastX = state.x;
}
function paint() {
  if (winter.active && !sheets.length) {
    winter.paint(performance.now());
    forceFrame = false;
    return;
  }
  const previous = view.tag;
  frame.t = options.motion ? 0.47 : artTime;
  if (page === 'title' || page === 'end') {
    view.showCover(page === 'end' ? state.closing : null, frame.t, options.motion);
  } else {
    view.draw(state, frame);
    if (isField()) positionHUD();
  }
  if (previous && previous !== view.tag && !options.motion && canvas.animate) {
    canvas.animate([{ opacity: 0.42 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  }
  forceFrame = false;
}
function resize() {
  view.resize(options.simple);
  if (isField() && state.place === 'home' && !state.charm && state.x === 1320 && view.w < 606) {
    state.x = spot('home', 'actor').x - clamp(Math.floor(view.w / 2) - 53, 95, 122);
  }
  if (winter.active && !sheets.length) winter.resize();
  dialogueCamera();
  lastCam = NaN;
  lastX = NaN;
  forceFrame = true;
  report();
}
function addSheet(name: Sheet) {
  if (sheets.includes(name)) return;
  stop();
  cancelPlayback();
  if (name === 'pause') {
    save();
    audio.sleep(true);
  }
  sheets.push(name);
  render();
}
function goBack() {
  if (sheets.length) {
    const old = sheets.pop();
    if (old === 'ribbon') stopSong();
    if (old === 'pause') audio.sleep(false);
    render();
    return;
  }
  if (page === 'talk' || page === 'trial') {
    cancelPlayback();
    page = 'play';
    line = undefined;
    challenge = undefined;
    save();
    render();
  } else if (page === 'play') addSheet('pause');
  else if (page === 'end') {
    if (panorama) {
      panorama = false;
      render();
    } else showTitle();
  }
}
function pause() {
  if (sheets.at(-1) === 'pause') goBack();
  else if (!sheets.length && (page === 'play' || page === 'talk' || page === 'trial'))
    addSheet('pause');
}
function lostFocus() {
  stopSong();
  stop();
  save();
  if (winter.active && !sheets.length) winter.hold();
  else if (!isTitle() && page !== 'end' && !sheets.length) addSheet('pause');
  audio.sleep(true);
}
function gainedFocus() {
  lastFrame = performance.now();
  if (!document.hidden && !sheets.includes('pause') && !(winter.active && winter.held))
    audio.sleep(false);
}
function showTitle() {
  stop();
  cancelPlayback();
  save();
  line = undefined;
  challenge = undefined;
  destination = undefined;
  sheets.length = 0;
  page = 'title';
  panorama = false;
  audio.sleep(false);
  render();
}
function start(newGame: boolean) {
  cancelPlayback();
  if (newGame) {
    band = new Ribbon();
    session.stitch(band);
  }
  state = newGame ? fresh(session.journey?.gallery) : session.journey || fresh();
  if (!state.charm && state.place === 'home' && state.x === 1320 && view.w < 606) {
    // Frame both figures and leave room for the first marker on tall phones.
    state.x = spot('home', 'actor').x - clamp(Math.floor(view.w / 2) - 53, 95, 122);
  }
  sheets.length = 0;
  line = undefined;
  challenge = undefined;
  destination = undefined;
  frame.pulse = 0;
  page = state.closing ? 'end' : 'play';
  audio.sleep(false);
  audio.ring(0, 0, 0.61);
  save();
  render();
  if (!state.charm)
    notify(
      matchMedia('(pointer: coarse)').matches
        ? t('Ťukni na značku nad Žofou.', 'Tap the marker above Žofa.')
        : t('Ťukni na značku nad Žofou alebo stlač E.', 'Tap the marker above Žofa or press E.')
    );
}
function enter(to: Place, fast = false) {
  stop();
  if (!travel(state, to, fast)) return;
  page = 'play';
  sheets.length = 0;
  if (destination?.at === to && !destination.kind) destination = undefined;
  frame.pulse = 0;
  audio.ring(-5, 0, 0.55);
  save();
  render();
  announce(locations(t)[to]);
  if (destination?.at === to && destination.kind === 'memory') listen();
}
function pin(to: Place, kind?: Spot['kind']) {
  sheets.length = 0;
  if (!state.charm) {
    destination = undefined;
    render();
    notify(t('Najprv oslov starú mamu.', 'Talk to Grandmother first.'));
    return;
  }
  destination = { at: to, kind };
  render();
  notify(t('Cieľ', 'Destination') + ' · ' + locations(t)[to]);
}
function listen() {
  if (!isField()) return;
  if (!state.charm) {
    notify(t('Zvonček ti dá stará mama.', 'Grandmother has the handbell.'));
    return;
  }
  stop();
  frame.pulse = 1;
  frame.pulseX = state.x;
  audio.ring(7, 0, 0.83);
  audio.ring(12, 0.27, 0.39);
  if (state.memories.includes(state.place)) {
    notify(t('Tu si už ozvenu našla.', 'You’ve found this echo.'));
    return;
  }
  include(state.known, state.place);
  destination = { at: state.place, kind: 'memory' };
  const x = spot(state.place, 'memory').x;
  save();
  render();
  notify(
    Math.abs(x - state.x) <= reach
      ? t('Ozvena je pri tebe.', 'The echo is beside you.')
      : x < state.x
        ? t('← Ozvena zľava', '← An echo to the left')
        : t('Ozvena sprava →', 'An echo to the right →')
  );
}
function beginTrial(id: Spirit) {
  page = 'trial';
  challenge = { trial: puzzle(id, state.charm), showScore: false, playing: false, showHint: false };
  render();
  if (id === 'peak') playVerse();
}
function interact(m: Spot) {
  if (!isField() || !visible(state, m) || Math.abs(m.x - state.x) > reach) return;
  stop();
  state.facing = m.x < state.x ? -1 : 1;
  if (destination?.at === state.place && (!destination.kind || destination.kind === m.kind))
    destination = undefined;
  if (m.kind === 'way' && open(state, m)) {
    enter(m.to);
    return;
  }
  if (
    m.kind === 'trial' &&
    state.met.includes(actors[m.spirit]) &&
    !state.solved.includes(m.spirit)
  ) {
    save();
    beginTrial(m.spirit);
    return;
  }
  if (m.kind === 'memory') audio.success();
  else if (m.kind === 'bell') audio.ring(-12);
  else audio.tap();
  page = 'talk';
  if (m.kind === 'actor' && Math.abs(state.x - m.x) < 95) {
    state.x = m.x - state.facing * (m.who === 'stag' ? 119 : 100);
  }
  exchange = { before: structuredClone(state), mark: m, replies: [] };
  reward = undefined;
  line = encounter(state, t, m);
  save();
  render();
}
function approachSpot(m: Spot) {
  stop();
  if (Math.abs(m.x - state.x) <= reach) {
    interact(m);
    return;
  }
  const gap = m.kind === 'actor' && m.who === 'stag' ? 119 : 101;
  frame.target = m.x + (state.x < m.x ? -gap : gap);
  approach = m;
}
function answer(index: number) {
  if (page !== 'talk' || !line) return;
  const choice = line.choices[index];
  if (!choice || choice.locked) return;
  const helped = state.gifts.length,
    charm = state.charm,
    voices = Object.keys(state.tones).length;
  exchange?.replies.push(index);
  line = choice.next();
  if (state.closing) {
    page = 'end';
    audio.finale(state, state.closing);
  } else {
    if (!line) page = 'play';
    if (
      helped !== state.gifts.length ||
      charm !== state.charm ||
      Object.keys(state.tones).length !== voices
    ) {
      audio.success();
      frame.pulse = 1;
      frame.pulseX = state.x;
    } else audio.tap();
  }
  save();
  render();
  if (!line && exchange?.mark.kind === 'memory') {
    notify(
      allEchoes(state)
        ? t(
            'Stuha na košík je pripravená v zápisníku. Otvor Ozveny.',
            'Open Echoes in the journal to stitch Mother’s ribbon.'
          )
        : t('Nový kúsok výšivky · zápisník → Ozveny', 'A new patch · Journal → Echoes')
    );
    return;
  }
  if (
    !line &&
    charm &&
    !state.closing &&
    state.met.length === 1 &&
    state.known.length === 0 &&
    state.visited.length === 1
  ) {
    notify(
      matchMedia('(pointer: coarse)').matches
        ? t('Ťukni na zvonček alebo na šípku pri úlohe.', 'Tap the handbell or the guide arrow.')
        : t(
            'Q zazvoní. Kláves F ťa dovedie k cieľu.',
            'Press Q to ring the bell or F to follow the guide.'
          )
    );
  }
}

function playVerse() {
  if (!challenge || challenge.trial.kind !== 'peak') return;
  const current = challenge;
  const k = challenge.trial;
  const token = ++playback;
  current.playing = true;
  current.showHint = false;
  current.result = undefined;
  k.played = 0;
  render();
  const verse = k.verses[k.verse];
  function step(j: number) {
    if (playback !== token || current !== challenge) return;
    if (j >= verse.length) {
      current.playing = false;
      render();
      return;
    }
    const key = ui.querySelector<HTMLElement>('[data-turn="' + verse[j] + '"]')!;
    const syllable = ui.querySelector<HTMLElement>('[data-step="' + j + '"]')!;
    key.classList.add('sounding');
    syllable.classList.add('sounding');
    audio.playPipe(verse[j]);
    window.setTimeout(() => {
      if (token !== playback) return;
      key.classList.remove('sounding');
      syllable.classList.remove('sounding');
      window.setTimeout(() => step(j + 1), 137);
    }, 507);
  }
  window.setTimeout(() => step(0), 382);
}
function trialReward(id: Spirit): Line {
  return {
    speaker: 'voice',
    title: trials(t)[id],
    body:
      t(
        'Podarilo sa! Vráť sa po hlas a rozhodni, ako zaznie.',
        'You did it! Return for the voice and choose how it will sound.'
      ) +
      '\n' +
      names(t)[actors[id]],
    choices: [{ label: t('Ďalej', 'Continue'), next: () => undefined }],
  };
}
// Rebuild localized replies by replaying the current conversation in memory.
// The checkpoint precedes every choice and its one-time effect.
function translateConversation() {
  if (page !== 'talk') return;
  if (reward) {
    line = trialReward(reward);
    return;
  }
  if (!exchange) return;
  state = structuredClone(exchange.before);
  line = encounter(state, t, exchange.mark);
  for (const i of exchange.replies) line = line?.choices[i].next();
  save();
}
function trialInput(index: number) {
  if (!challenge || page !== 'trial') return;
  cancelPlayback();
  const k = challenge.trial;
  const result = turn(k, index);
  challenge.showHint = false;
  challenge.result = result;
  if (k.kind === 'peak' && index >= 0 && index < 4) audio.playPipe(index);
  else if (result === 'turn' || result === 'undo') audio.ring(-5 + (index % 7), 0, 0.32);
  if (result === 'blocked' || result === 'knot' || result === 'early' || result === 'again')
    audio.wrong();
  if (result === 'solved') {
    include(state.solved, k.kind);
    challenge = undefined;
    page = 'talk';
    audio.success();
    destination = { at: state.place, kind: 'actor' };
    exchange = undefined;
    reward = k.kind;
    line = trialReward(k.kind);
    save();
    render();
  } else if (result === 'verse') playVerse();
  else {
    render();
    if (focusMode)
      ui.querySelector<HTMLElement>('[data-turn="' + index + '"]')?.focus({ preventScroll: true });
  }
}

function act(key: string, el?: HTMLElement) {
  if (key.startsWith('w-') && !sheets.length) {
    winter.action(key, el);
    return;
  }
  switch (key) {
    case 'windows':
      view.release();
      winter.open(t, state);
      render();
      return;
    case 'start':
      start(true);
      return;
    case 'resume':
      start(false);
      return;
    case 'title':
      showTitle();
      return;
    case 'back-to-bell':
      state.closing = null;
      page = 'play';
      save();
      render();
      return;
    case 'panorama':
      panorama = !panorama;
      render();
      return;
    case 'postcard':
      void downloadCard(state, t).catch(() => {
        const note = get('card-error');
        if (note)
          note.textContent = t(
            'Pohľadnicu sa nepodarilo vytvoriť.',
            'Could not create the postcard.'
          );
      });
      return;
    case 'return':
    case 'cancel':
    case 'close':
      goBack();
      return;
    case 'view-path':
      if (sheets.at(-1) === 'pause') goBack();
      lookAtPath(true);
      return;
    case 'pause':
      pause();
      return;
    case 'settings':
    case 'help':
    case 'map':
    case 'again':
      addSheet(key);
      return;
    case 'ribbon':
      if (allEchoes(state) && sheets.at(-1) === 'journal') addSheet('ribbon');
      return;
    case 'find-echo': {
      const k = el!.dataset.place as Place;
      if (!state.charm || state.memories.includes(k)) return;
      pin(k, 'memory');
      if (k === state.place) listen();
      else if (state.visited.includes(k)) enter(k, true);
      return;
    }
    case 'piece':
      piece(Number(el!.dataset.piece));
      return;
    case 'stitch-undo':
      band.undo();
      session.stitch(band);
      showBand();
      ui.querySelector<HTMLElement>(
        '[data-action=stitch-undo]:enabled,[data-action=stitch-hint]'
      )?.focus({ preventScroll: true });
      return;
    case 'stitch-hint':
      band.selected = null;
      band.assist = true;
      showBand();
      ui.querySelector<HTMLElement>('[data-action=stitch-hint]')?.focus({ preventScroll: true });
      return;
    case 'tune':
      if (melody) stopSong();
      else sing();
      return;
    case 'stitch-save':
      if (band.done && allEchoes(state))
        void saveRibbon(state, t).catch(() => {
          const tip = get('ribbon-tip');
          if (tip) tip.textContent = t('Stuhu sa nepodarilo uložiť.', 'Unable to save the ribbon.');
        });
      return;
    case 'voices':
    case 'journal':
      tab = 'voices';
      addSheet('journal');
      return;
    case 'tab':
      tab = el!.dataset.tab as Tab;
      render();
      return;
    case 'map-go': {
      const place = el!.dataset.place as Place;
      if (place === state.place) {
        destination = undefined;
        goBack();
      } else if (state.visited.includes(place)) enter(place, true);
      else pin(place);
      return;
    }
    case 'journal-go':
      pin(el!.dataset.place as Place, el!.dataset.kind as Spot['kind']);
      return;
    case 'language': {
      setLanguage(lang === 'sk' ? 'en' : 'sk');
      translateConversation();
      render();
      return;
    }
    case 'sound':
      options.muted = !options.muted;
      if (!options.muted && options.volume === 0) options.volume = 65;
      session.configure();
      audio.unlock();
      audio.adjust();
      audio.tap();
      render();
      return;
    case 'music':
    case 'motion':
    case 'guide':
    case 'simple':
    case 'large':
      options[key] = !options[key];
      if (key === 'simple') resize();
      session.configure();
      audio.adjust();
      render();
      return;
    case 'answer':
      answer(Number(el!.dataset.answer));
      return;
    case 'act':
      approachSpot(nearest(state) || quest.spot);
      return;
    case 'seek':
      approachSpot(quest.spot);
      return;
    case 'listen':
      listen();
      return;
    case 'mark': {
      const m = paths[state.place].find((m) => m.x === Number(el!.dataset.spot));
      if (m) approachSpot(m);
      return;
    }
    case 'turn':
      trialInput(Number(el!.dataset.turn));
      return;
    case 'undo':
      if (challenge?.trial.kind === 'glade' && challenge.trial.path.length > 1)
        trialInput(challenge.trial.path.at(-2)!);
      return;
    case 'repeat':
      playVerse();
      return;
    case 'score':
      if (challenge) {
        cancelPlayback();
        challenge.showScore = !challenge.showScore;
        render();
      }
      return;
    case 'hint':
      if (challenge) {
        cancelPlayback();
        challenge.result = undefined;
        challenge.showHint = true;
        render();
      }
      return;
    case 'reset':
      if (challenge) beginTrial(challenge.trial.kind);
      return;
  }
}
function userSound() {
  if (!document.hidden && !sheets.includes('pause') && !(winter.active && winter.held))
    audio.sleep(false);
  audio.unlock();
}
ui.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('button[data-action]');
  if (!button || button.disabled) return;
  userSound();
  act(button.dataset.action!, button);
});
ui.addEventListener('input', (e) => {
  const slider = e.target as HTMLInputElement;
  if (slider.id !== 'volume') return;
  options.volume = Number(slider.value);
  const out = slider.nextElementSibling;
  if (out) out.textContent = options.volume + '%';
  audio.adjust();
  session.configure();
});
ui.addEventListener('change', (e) => {
  if ((e.target as HTMLElement).id === 'where') previewRoute(ui, state, t);
});
function previewPin(e: Event) {
  const place = (e.target as HTMLElement).closest<HTMLElement>('.map-place')?.dataset.place as
    Place | undefined;
  if (place) previewRoute(ui, state, t, place);
}
ui.addEventListener('focusin', previewPin);
ui.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'mouse') previewPin(e);
  const pin = (e.target as Element).closest<HTMLElement>('[data-spot]');
  frame.hover = pin ? Number(pin.dataset.spot) : undefined;
  forceFrame = true;
});
ui.addEventListener('pointerout', () => {
  frame.hover = undefined;
  forceFrame = true;
});
ui.addEventListener('pointerdown', (e) => {
  focusMode = false;
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-dir]');
  if (!b || !isField() || e.button !== 0) return;
  userSound();
  e.preventDefault();
  b.setPointerCapture(e.pointerId);
  b.dataset.held = 'true';
  taps.set(e.pointerId, Number(b.dataset.dir));
  frame.target = null;
  approach = undefined;
});
function release(e: PointerEvent) {
  if (!taps.delete(e.pointerId)) return;
  for (const b of ui.querySelectorAll<HTMLElement>('[data-dir]')) {
    if (![...taps.values()].includes(Number(b.dataset.dir))) delete b.dataset.held;
  }
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
  ui.addEventListener(event, release);
canvas.addEventListener('pointerdown', (e) => {
  focusMode = false;
  if (!isField() || e.button !== 0) return;
  userSound();
  if (looking) {
    lookAtPath(false);
    return;
  }
  const x = view.worldX(e.clientX);
  const y = (e.clientY - canvas.getBoundingClientRect().top) / view.scale;
  const target = paths[state.place].find(
    (m) => Math.abs(x - m.x) < (m.kind === 'actor' ? 55 : 68) && visible(state, m)
  );
  if (target && y > 183 && y < 589) approachSpot(target);
  else {
    stop();
    frame.target = clamp(x, 53, width - 53);
  }
});

const movementKeys = ['arrowleft', 'arrowright', 'a', 'd', 'shift'];
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const key = e.key.toLowerCase();
  focusMode = true;
  if (key === 'tab') return;
  if (winter.active && !sheets.length) {
    userSound();
    winter.key(e, key);
    return;
  }
  if (isField() && (key === 'v' || looking)) {
    e.preventDefault();
    if (!e.repeat) lookAtPath(!looking);
    return;
  }
  if (key === 'escape' || key === 'p') {
    e.preventDefault();
    if (!e.repeat) key === 'escape' ? goBack() : pause();
    return;
  }
  const node = e.target as HTMLElement;
  if (node instanceof HTMLInputElement || node instanceof HTMLSelectElement) return;
  if (sheets.length) {
    const sheet = sheets.at(-1);
    if (sheet === 'ribbon' && !e.repeat) {
      userSound();
      if (/^[1-6]$/.test(key)) piece(Number(key) - 1);
      else if (!band.done && key === 'h') act('stitch-hint');
      else if (!band.done && key === 'backspace') {
        e.preventDefault();
        act('stitch-undo');
      }
    }
    if (!e.repeat && ((key === 'm' && sheet === 'map') || (key === 'j' && sheet === 'journal')))
      goBack();
    return;
  }
  if (isField() && movementKeys.includes(key)) {
    e.preventDefault();
    if (!e.repeat) {
      userSound();
      controls.add(key);
      if (key !== 'shift') {
        frame.target = null;
        approach = undefined;
      }
    }
    return;
  }
  if (e.repeat) {
    if (key === 'enter' || key === ' ') e.preventDefault();
    return;
  }
  if ((key === 'enter' || key === ' ') && node instanceof HTMLButtonElement) return;
  userSound();
  if (page === 'title' && key === 'enter') {
    e.preventDefault();
    start(!session.journey);
    return;
  }
  if (page === 'talk') {
    if (/^[1-4]$/.test(key)) answer(Number(key) - 1);
    else if (['e', 'enter', ' '].includes(key)) {
      e.preventDefault();
      (
        ui.querySelector<HTMLButtonElement>('.reply:focus') ||
        ui.querySelector<HTMLButtonElement>('.reply:not(:disabled)')
      )?.click();
    } else if (key === 'arrowup' || key === 'arrowdown') {
      e.preventDefault();
      const list = Array.from(ui.querySelectorAll<HTMLButtonElement>('.reply:not(:disabled)'));
      const i = list.indexOf(document.activeElement as HTMLButtonElement);
      list[(Math.max(0, i) + (key === 'arrowup' ? -1 : 1) + list.length) % list.length]?.focus({
        preventScroll: false,
      });
    }
    return;
  }
  if (page === 'trial' && challenge) {
    const k = challenge.trial;
    if (key === 'h') act('hint');
    if (k.kind !== 'glade' && /^[1-4]$/.test(key)) trialInput(Number(key) - 1);
    if (k.kind === 'glade') {
      const step: Record<string, number> = {
        arrowleft: -1,
        arrowright: 1,
        arrowup: -4,
        arrowdown: 4,
      };
      if (step[key]) {
        e.preventDefault();
        trialInput(k.path.at(-1)! + step[key]);
      }
      if (key === 'backspace') {
        e.preventDefault();
        act('undo');
      }
    }
    return;
  }
  if (!isField()) return;
  if (['e', 'enter', ' ', 'w', 'arrowup'].includes(key)) {
    e.preventDefault();
    act('act');
  }
  if (key === 'm') act('map');
  if (key === 'j') act('journal');
  if (key === 'q') listen();
  if (key === 'f') act('seek');
});
window.addEventListener('keyup', (e) => {
  controls.delete(e.key.toLowerCase());
});
window.addEventListener('blur', lostFocus);
window.addEventListener('focus', gainedFocus);
window.addEventListener('pagehide', lostFocus);
document.addEventListener('visibilitychange', () =>
  document.hidden ? lostFocus() : gainedFocus()
);
canvas.addEventListener('contextrestored', () => {
  resetGrain();
  view.release();
  resize();
});
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(app);
window.addEventListener('load', report);

function move(dt: number) {
  const held = controls;
  let dir =
    Number(held.has('d') || held.has('arrowright')) -
    Number(held.has('a') || held.has('arrowleft'));
  for (const d of taps.values()) dir += d;
  const target = frame.target;
  if (target !== null) dir = Math.sign(target - state.x);
  if (dir === 0 && target === null) {
    frame.move = 0;
    motionTime = 0;
    if (pendingSave) {
      forceFrame = true;
      save();
    }
    return;
  }
  motionTime += dt;
  const run = held.has('shift') || (taps.size > 0 && motionTime > 0.46) || target !== null;
  const speed = (run ? 391 : 246) * (state.charm === 'hare' ? 1.31 : 1);
  const distance = target === null ? dt * speed : Math.min(dt * speed, Math.abs(target - state.x));
  const before = state.x;
  state.x = clamp(state.x + distance * Math.sign(dir), 53, width - 53);
  frame.move = Math.abs(state.x - before) > 0.001 ? (run ? 1 : 0.74) : 0;
  if (dir) state.facing = Math.sign(dir);
  mileage += Math.abs(state.x - before);
  frame.stride = mileage * 0.038;
  if (mileage - previousStep > 82) {
    previousStep = mileage;
    audio.step(state.place);
  }
  pendingSave = true;
  if (target !== null && Math.abs(state.x - target) < 0.01) {
    const m = approach;
    stop();
    if (m) interact(m);
  }
}
function tick(now: number) {
  const dt = clamp((now - lastFrame) / 1000, 0, 0.065);
  lastFrame = now;
  const paused = sheets.includes('pause') || document.hidden || (winter.active && winter.held);
  if (!paused) {
    artTime += dt;
    audio.tick(
      winter.active ? winter.place : page === 'title' || page === 'end' ? 'home' : state.place,
      page === 'trial' || sheets.at(-1) === 'ribbon'
    );
    if (isField()) {
      move(dt);
      if (frame.pulse > 0) {
        frame.pulse = Math.max(0, frame.pulse - dt * 0.72);
        forceFrame = true;
      }
    }
  }
  const active =
    isField() && (frame.move > 0 || frame.target !== null || frame.pulse > 0 || pendingSave);
  const animate = !options.motion && !paused && !sheets.length && page !== 'trial';
  if (
    forceFrame ||
    (active && !options.simple) ||
    ((active || animate) && now - lastPaint >= (options.simple ? 48 : 32))
  ) {
    paint();
    lastPaint = now;
  }
  requestAnimationFrame(tick);
}

setLanguage(lang);
resize();
render();
paint();
document.body.dataset.ready = 'true';
report();
requestAnimationFrame(tick);
