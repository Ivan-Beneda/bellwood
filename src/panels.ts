import {
  type Journey,
  type Place,
  type Spot,
  actors,
  count,
  finales,
  places,
  spirits,
  paths,
  visible,
  ground,
  open,
} from './world.ts';
import {
  type Say,
  type Lang,
  locations,
  notes,
  results,
  skillPlaces,
  skills,
  sites,
  localTask,
  voiceTask,
  label,
  keepsakes,
  recollections,
  endingTitles,
  trials,
} from './words.ts';
import { icon, type Icon, crest, divider } from './icons.ts';
import { type Line, aftermath, epilogue } from './story.ts';
import { actorHeight } from './players.ts';
import { type Mix } from './sound.ts';
import { type Ribbon, previewBand, title as ribbonTitle, stitchBoard } from './ribbon.ts';
import { mapView } from './cartography.ts';
import { winterTitle } from './twelve.ts';
import { fillet, bookmark, yoke, castBell, instrument } from './woodcuts.ts';

export interface Settings extends Mix {
  simple: boolean;
  large: boolean;
  motion: boolean;
  guide: boolean;
}
export type Sheet = 'pause' | 'settings' | 'help' | 'again' | 'map' | 'journal' | 'ribbon';
export const tabs = ['voices', 'gifts', 'echoes', 'endings'] as const;
export type Tab = (typeof tabs)[number];
export type Goal = { at: Place; spot: Spot };

export function button(action: string, text: string, art?: Icon, cls = 'plain') {
  return `<button data-action="${action}" id="${action}" class="${cls}">${art ? icon(art) : ''}<span>${text}</span></button>`;
}
function tool(action: string, text: string, art: Icon, shortcut?: string) {
  const hint = text + (shortcut ? ' · ' + shortcut : '');
  return `<button class="tool" data-action="${action}" id="${action}" aria-label="${hint}" title="${hint}">${icon(art)}</button>`;
}
function language(t: Say, lang: Lang) {
  const code = lang === 'sk' ? 'EN' : 'SK';
  return `<button data-action="language" id="language" aria-label="${code} · ${t('Prepnúť na angličtinu', 'Switch to Slovak')}">${code}</button>`;
}
function soundLabel(t: Say, mix: Mix) {
  return mix.muted ? t('Zapnúť zvuk', 'Enable sound') : t('Vypnúť zvuk', 'Mute sound');
}
export function titleScreen(
  t: Say,
  lang: Lang,
  settings: Settings,
  game: Journey | null,
  local: boolean
) {
  return `<section class="title-screen">
    <div class="top-tools">${language(t, lang)}${tool('sound', soundLabel(t, settings), settings.muted ? 'mute' : 'volume')}</div>
    <div class="title-copy">
      <div class="wordmark">${crest()}
        <h1>Bellwood</h1>
        <p><i></i>${t('Spievajúca hmla', 'The Singing Mist')}<i></i></p>
      </div>
      <div class="title-buttons">
        ${
          game
            ? button('resume', t('Pokračovať', 'Continue'), 'right', 'primary main-cta')
            : button('start', t('Začať príbeh', 'Begin story'), 'right', 'primary main-cta')
        }
        ${game ? `<small>${locations(t)[game.place]} &nbsp;·&nbsp; ${count(game)}/3 ${t('hlasov', 'voices')}</small>` : ''}
        ${button('windows', winterTitle(t), 'windows', 'winter-entry')}
        <div class="menu-links">
          ${game ? button('again', t('Nová hra', 'New game'), 'reset', 'link') : ''}
          ${button('help', t('Ako hrať', 'How to play'), 'help', 'link')}
          ${button('settings', t('Nastavenia', 'Settings'), 'settings', 'link')}
        </div>
      </div>
    </div>
    ${!local ? `<p class="notice">${t('Úložisko prehliadača nie je dostupné. Postup ostane len v tejto karte.', 'Browser storage is unavailable. Progress lasts for this tab only.')}</p>` : ''}
  </section>`;
}
function pinIcon(s: Journey, m: Spot): Icon {
  if (m.kind === 'way')
    return !open(s, m) && s.charm
      ? 'lock'
      : m.x < 300
        ? 'left'
        : m.x > 2500
          ? 'right'
          : m.to === 'bell'
            ? 'bell'
            : 'flower';
  if (m.kind === 'actor') return 'talk';
  if (m.kind === 'memory') return 'star';
  if (m.kind === 'gift')
    return s.gifts.includes(m.spirit) ? 'check' : s.tones[m.spirit] ? 'gift' : 'lock';
  if (m.kind === 'trial')
    return s.solved.includes(m.spirit)
      ? 'check'
      : s.met.includes(actors[m.spirit])
        ? m.spirit
        : 'lock';
  return m.kind === 'bell' ? 'bell' : 'book';
}
function pinHeight(m: Spot) {
  if (m.kind === 'actor') return actorHeight[m.who] + 47;
  if (m.kind === 'trial') return 317;
  if (m.kind === 'way') return 199;
  if (m.kind === 'memory') return 121;
  if (m.kind === 'gift') return m.spirit === 'river' ? 162 : 221;
  if (m.kind === 'bell') return 239;
  return 274;
}
export function pins(t: Say, s: Journey, goal: Goal) {
  return paths[s.place]
    .filter((m) => visible(s, m))
    .map((m) => {
      const lead = goal.spot === m;
      const desc = label(t, s, m, true);
      const y = ground(s.place, m.x) - pinHeight(m);
      return `<button class="pin ${lead ? 'lead' : ''}" data-action="mark" data-spot="${m.x}"
      aria-label="${label(t, s, m)}" style="top:${(100 * y) / 720}%">
      <i>${icon(pinIcon(s, m))}</i><span>${desc}</span>
    </button>`;
    })
    .join('');
}
export function objectiveText(t: Say, s: Journey, g: Goal) {
  const m = g.spot;
  return m.kind === 'way' && m.to !== g.at
    ? locations(t)[g.at] + ' · ' + t('cez', 'via') + ' ' + locations(t)[m.to]
    : m.kind === 'trial' && s.solved.includes(m.spirit)
      ? trials(t)[m.spirit]
      : localTask(t, m);
}
function tally(t: Say, s: Journey) {
  const desc = t('Hlasy zvona', 'Bell voices') + ' · ' + count(s) + '/3';
  const collected = spirits
    .filter((k) => !!s.tones[k])
    .map((k) => notes(t)[k])
    .join(', ');
  return `<button id="voices" data-action="voices" aria-label="${desc} ${collected}" title="${desc}">
    ${yoke()}
    ${spirits.map((v) => castBell(v, !!s.tones[v])).join('')}
  </button>`;
}
function toolcase(t: Say) {
  const n = {
    map: t('Mapa', 'Map') + ' · M',
    journal: t('Zápisník', 'Journal') + ' · J',
    pause: t('Prestávka', 'Pause') + ' · Esc',
  };
  return `<nav class="toolcase tools">${(['map', 'journal', 'pause'] as const)
    .map(
      (key) =>
        `<button type="button" class="cutout" data-action="${key}" id="${key}" aria-label="${n[key]}" title="${n[key]}">${instrument(key)}</button>`
    )
    .join('')}</nav>`;
}
export function playScreen(t: Say, s: Journey, g: Goal, settings: Settings) {
  const talk = t('Použiť', 'Interact'),
    listen = t('Zazvoniť', 'Ring');
  return `<section class="field" aria-label="${locations(t)[s.place]}">
    <header class="hud">
      ${tally(t, s)}
      <div class="tracking">
        <h1>${fillet()}<span>${locations(t)[s.place]}</span>${fillet()}</h1>
        ${settings.guide || !s.charm ? `<button id="seek" data-action="seek" aria-keyshortcuts="F" title="${t('K cieľu', 'Follow')} · F"><i id="direction">${icon('right')}</i>${objectiveText(t, s, g)}</button>` : ''}
      </div>
      ${toolcase(t)}
    </header>
    <div id="pins">${pins(t, s, g)}</div>
    <div class="field-controls">
      <div class="walk-group" aria-label="${t('Pohyb', 'Movement')}">
        <button data-dir="-1" aria-label="${t('Kráčať doľava', 'Walk left')}" class="walk">${icon('left')}</button>
        <button data-dir="1" aria-label="${t('Kráčať doprava', 'Walk right')}" class="walk">${icon('right')}</button>
        <span class="keyboard-hint">${t('Pohyb', 'Move')}</span>
        <span class="keyboard-hint run"><kbd>Shift</kbd>${t('Beh', 'Run')}</span>
      </div>
      <div class="ribbon-controls">
      <button data-action="act" id="act" class="act" aria-keyshortcuts="E" aria-label="E ${talk}"><kbd>E</kbd> ${icon('talk')}<span>${talk}</span></button>
      ${
        s.charm
          ? `<button data-action="listen" id="listen" class="listen" title="${listen} · Q" aria-keyshortcuts="Q" aria-label="Q ${listen} · ${s.memories.length}/6">
        <kbd>Q</kbd> ${icon('bell')}<span>${listen}</span><b class="echo-total" aria-hidden="true">${s.memories.length}/6</b></button>`
          : ''
      }
      </div>
    </div>
    <div id="toast" role="status" hidden></div>
  </section>`;
}
function speaker(t: Say, line: Line) {
  const title =
    line.speaker === 'voice'
      ? icon('star')
      : '<canvas id="portrait" width="320" height="320" aria-hidden="true"></canvas>';
  return `<section class="dialog-wrap" role="dialog" aria-modal="true" aria-labelledby="who" aria-describedby="words">
    <div class="speech ornate">
      ${tool('close', t('Zavrieť', 'Close'), 'close')}
      <div class="story-left">
        <div class="speaker ${line.speaker === 'voice' ? 'narrator' : ''}">${title}</div>
        <div class="speech-copy">
          <h2 id="who">${line.title}</h2>
          <p id="words">${line.body}</p>
        </div>
      </div>
      <div class="story-right">
        <div class="folio-mark">${fillet()}<em>${line.speaker === 'voice' ? t('Ďalší krok', 'Next step') : t('Mila', 'Mila')}</em>${fillet()}</div>
        <div class="replies">${line.choices
          .map(
            (
              item,
              i
            ) => `<button data-action="answer" data-answer="${i}" ${item.locked ? 'disabled' : ''} class="reply ${item.accent ? 'accent' : ''}">
          ${item.locked ? icon('lock') : `<kbd>${i + 1}</kbd>`} <span>${item.label}</span>${item.locked ? '' : icon('right')}
        </button>`
          )
          .join('')}</div>
      </div>
    </div>
  </section>`;
}
export { speaker };

function journalBody(t: Say, s: Journey, tab: Tab, sewn: boolean) {
  const loc = locations(t);
  const target = (place: Place, kind: string, text: string, disabled = false) =>
    `<button class="journal-go" data-action="journal-go" data-place="${place}" data-kind="${kind}" ${disabled ? 'disabled' : ''}>
      <span>${text}</span>${icon(disabled ? 'check' : 'right')}</button>`;
  const paragraph = (name: string, text: string, glyph: Icon, done: boolean, next: string) =>
    `<li class="entry ${done ? 'done' : ''}"><i>${icon(glyph)}</i><div><h3>${name}</h3><p>${text}</p>${next}</div></li>`;
  const intro = (text: string) => `<p class="book-intro">${text}</p>`;
  if (tab === 'voices') {
    const lead = !s.charm
      ? t('Najprv nájdi Žofu pri drevenici.', 'Find Žofa by the cottage first.')
      : count(s) < 3
        ? t(
            'Vypýtaj si tri hlasy v ľubovoľnom poradí. Vyber cieľ a šípka ti ukáže cestu.',
            'Ask for the three voices in any order. Choose a destination to change the guide arrow.'
          )
        : t(
            'Všetky tri hlasy sú tvoje. V zvonici rozhodneš o ráne.',
            'You have all three voices. Decide the morning’s fate in the belfry.'
          );
    return (
      intro(lead) +
      `<ul class="entries">${spirits
        .map((k) => {
          const goal = s.met.includes(actors[k]) && !s.solved.includes(k) ? 'trial' : 'actor';
          return paragraph(
            notes(t)[k],
            voiceTask(t, s, k),
            k,
            !!s.tones[k],
            target(k, goal, loc[k], !!s.tones[k])
          );
        })
        .join('')}
    ${count(s) === 3 ? paragraph(loc.bell, t('Kto privolá svitanie?', 'Who will call the dawn?'), 'bell', false, target('bell', 'bell', t('K veľkému zvonu', 'To the great bell'))) : ''}
    </ul>`
    );
  }
  if (tab === 'gifts') {
    const badge =
      s.charm === 'copper'
        ? t('Medený lístok odhaľuje ozveny.', 'The copper leaf reveals echoes.')
        : s.charm === 'hare'
          ? t('Strieborný zajac zrýchľuje tvoj krok.', 'The silver hare quickens your step.')
          : '';
    const introText =
      badge +
      ' ' +
      t(
        'Každý hlas ťa naučí niečo nové. Pomôž trom miestam a oslov jeleňa.',
        'Each voice teaches you a skill. Help in three places, then speak to the stag.'
      );
    return (
      intro(introText) +
      `<ul class="entries">${spirits
        .map((k) => {
          const got = !!s.tones[k],
            done = s.gifts.includes(k);
          const text = done
            ? results(t)[k]
            : got
              ? sites(t)[k]
              : t('Potrebuješ', 'Requires') + ' · ' + notes(t)[k];
          return paragraph(
            skills(t)[k],
            text,
            got ? k : 'lock',
            done,
            target(
              got ? skillPlaces[k] : k,
              got ? 'gift' : 'actor',
              loc[got ? skillPlaces[k] : k],
              done
            )
          );
        })
        .join('')}
    ${paragraph(
      t('Biely jeleň', 'White stag'),
      s.blessed
        ? t('Dych lesa sa pridal k hlasom.', 'The forest joins your voices.')
        : t('Dary pre dolinu', 'Gifts to the valley') + ' · ' + s.gifts.length + '/3',
      'wood',
      s.blessed,
      target('wood', 'actor', loc.wood, s.blessed)
    )}</ul>`
    );
  }
  const collected = (
    title: string,
    story: string,
    glyph: Icon,
    done: boolean,
    detail: string
  ) => `<details class="keepsake">
    <summary>${icon(done ? glyph : 'lock')}${title}${icon('down')}</summary>
    <p>${done ? story : detail}</p></details>`;
  if (tab === 'echoes') {
    return (
      previewBand(t, s, sewn) +
      (s.memories.length === 6
        ? ''
        : intro(
            t(
              'Zazvoníš tlačidlom Q alebo zvončekom. Na každom mieste nájdeš jednu ozvenu.',
              'Press Q or the handbell to listen. Each place holds one echo.'
            )
          )) +
      places
        .map((k) => {
          const found = s.memories.includes(k);
          return collected(
            loc[k] + (found ? ' · ' + keepsakes(t)[k] : ''),
            recollections(t)[k],
            'memory',
            found,
            t(
              'Zazvoníš a uvidíš záblesk v tráve. Choď k nemu a zachyť ozvenu.',
              'Ring your handbell to find a glint in the grass. Approach it and gather the echo.'
            )
          );
        })
        .join('')
    );
  }
  const clues = [
    t('Vráť veľkému zvonu hlasy.', 'Restore the voices to the great bell.'),
    t('Nechaj ráno prísť v tichu.', 'Let morning come in silence.'),
    t('Splň želanie bieleho jeleňa.', 'Fulfil the white stag’s wish.'),
    t('Nájdi šesť maminých ozvien.', 'Find all six of Mother’s echoes.'),
  ];
  return (
    intro(
      t(
        'Odomknuté závery zostanú v zápisníku aj v novej hre.',
        'Endings stay in the journal when you start a new game.'
      ) +
        ' · ' +
        s.gallery.length +
        '/4'
    ) +
    finales
      .map((k, i) =>
        collected(endingTitles(t)[k], epilogue(t, k), 'star', s.gallery.includes(k), clues[i])
      )
      .join('')
  );
}
function journal(t: Say, s: Journey, tab: Tab, sewn: boolean) {
  const labels = [
    t('Hlasy', 'Voices'),
    t('Dary', 'Gifts'),
    t('Ozveny', 'Echoes'),
    t('Závery', 'Endings'),
  ];
  const order = ['bell', 'gift', 'memory', 'sun'] as const;
  const counts = [
    count(s) + '/3',
    s.gifts.length + '/3',
    s.memories.length + '/6',
    s.gallery.length + '/4',
  ];
  return `<div class="leaves">
    <nav class="tabs">${tabs.map((key, i) => `<button data-action="tab" data-tab="${key}" aria-pressed="${tab === key}">${icon(order[i])}<span>${labels[i]}</span><b>${counts[i]}</b></button>`).join('')}</nav>
    <div class="book-body">${journalBody(t, s, tab, sewn)}</div>
  </div>`;
}

function settingsMenu(t: Say, lang: Lang, opts: Settings) {
  const option = (
    id: string,
    label: string,
    value: boolean,
    art: Icon
  ) => `<button data-action="${id}" id="${id}" class="row switch" aria-pressed="${value}">
    ${icon(art)}<span>${label}</span><b>${value ? t('Áno', 'On') : t('Nie', 'Off')}</b></button>`;
  return `<div class="options">
    ${option('sound', t('Zvuk', 'Sound'), !opts.muted, opts.muted ? 'mute' : 'volume')}
    <label class="row volume" for="volume"><span>${t('Hlasitosť', 'Volume')}</span>
      <input type="range" min="0" max="100" step="5" value="${opts.volume}" id="volume"><output for="volume">${opts.volume}%</output></label>
    ${option('music', t('Hudba a zvuky krajiny', 'Music and ambience'), opts.music, 'peak')}
    ${option('motion', t('Obmedziť animácie', 'Reduce motion'), opts.motion, 'leaf')}
    ${option('guide', t('Ukazovať smer k cieľu', 'Show guide arrow'), opts.guide, 'route')}
    ${option('simple', t('Úsporná grafika', 'Low-power graphics'), opts.simple, 'mountain')}
    ${option('large', t('Väčší text príbehu', 'Larger story text'), opts.large, 'book')}
    <div class="row">${icon('book')}<span>${t('Jazyk', 'Language')}</span>${language(t, lang)}</div>
  </div>`;
}

function helpMenu(t: Say) {
  const line = (art: Icon, keys: string, text: string) =>
    `<li>${icon(art)}<div><strong>${keys}</strong><p>${text}</p></div></li>`;
  return `<p class="book-intro">${t(
    'Hráš za Milu. Kým v doline nesvitne, mama nenájde cestu domov. Začni pri starej mame.',
    'You’re Mila. Until day breaks in the valley, Mother can’t find her way home. Start with Grandmother.'
  )}</p><ul class="help-list">
    ${line(
      'right',
      'A / D &nbsp; ← → &nbsp; Shift',
      t(
        'Kráčaj do strán. So Shiftom pobežíš. Na mobile podrž šípku. Môžeš aj ťuknúť na chodník.',
        'Walk left or right. Hold Shift to run. On touchscreens, hold an arrow. You can also tap the path.'
      )
    )}
    ${line(
      'talk',
      'E &nbsp; F &nbsp; 1–4',
      t(
        'Pri značke stlač E alebo na ňu ťukni. K cieľu ťa dovedie kláves F alebo šípka pri úlohe. Odpovedaj číslami alebo ťuknutím.',
        'Press E near a marker, or tap it. Press F or tap the guide arrow to walk to a goal. Choose a reply by number or tap.'
      )
    )}
    ${line(
      'bell',
      'Q',
      t(
        'Keď dostaneš zvonček, zazvoň ním na každom mieste. Ukáže ti maminu ozvenu.',
        'Once you get your handbell, ring it in each place to reveal Mother’s echo.'
      )
    )}
    ${line(
      'map',
      'M &nbsp; J',
      t(
        'Mapa slúži na rýchly presun. V zápisníku nájdeš úlohy, naučené zručnosti a spomienky.',
        'The map offers fast travel. The journal tracks quests, skills and memories.'
      )
    )}
    ${line(
      'pause',
      'Esc &nbsp; P &nbsp; V',
      t(
        'Zavri okno alebo pozastav hru. V na chodníku skryje alebo vráti ovládanie. Postup sa ukladá v prehliadači.',
        'Close a panel or pause. Press V on a path to hide or restore the controls. Progress saves in this browser.'
      )
    )}
  </ul>`;
}

export function sheet(
  t: Say,
  lang: Lang,
  s: Journey,
  name: Sheet,
  tab: Tab,
  opts: Settings,
  local: boolean,
  ribbon: Ribbon,
  destination?: Place,
  canView = false
) {
  const titles: Record<Sheet, string> = {
    pause: t('Prestávka', 'Paused'),
    again: t('Začať odznova?', 'Start over?'),
    map: t('Mapa doliny', 'Valley map'),
    ribbon: ribbonTitle(t),
    journal: t('Milin zápisník', 'Mila’s journal'),
    help: t('Ako hrať', 'How to play'),
    settings: t('Nastavenia', 'Settings'),
  };
  let body = '';
  if (name === 'map') body = mapView(s, t, destination);
  if (name === 'ribbon') body = stitchBoard(t, ribbon);
  if (name === 'journal') body = journal(t, s, tab, ribbon.done);
  if (name === 'help') body = helpMenu(t);
  if (name === 'settings') body = settingsMenu(t, lang, opts);
  if (name === 'pause')
    body = `<div class="pause-options">
    <small>${locations(t)[s.place]} · ${count(s)}/3 ${t('hlasov', 'voices')}</small>
    ${button('return', t('Pokračovať', 'Resume'), 'play', 'primary')}
    ${canView ? button('view-path', t('Skryť ovládanie do ťuknutia', 'Hide controls until tapped'), 'sun') : ''}
    ${button('help', titles.help, 'help')}
    ${button('settings', titles.settings, 'settings')}
    ${button('title', t('Hlavná ponuka', 'Title screen'), 'home')}
    <p>${local ? t('Postup sa ukladá automaticky.', 'Progress saves automatically.') : t('Postup zostane len v tejto karte.', 'Progress lasts for this tab only.')}</p></div>`;
  if (name === 'again')
    body = `<p class="book-intro">${t(
      'Nová hra nahradí uložený príbeh. Odomknuté závery ti zostanú.',
      'A new game replaces your current journey. Unlocked endings stay in your journal.'
    )}</p>
    <div class="confirm-actions">${button('cancel', t('Späť', 'Back'), 'back')}${button('start', t('Nová hra', 'New game'), 'reset', 'primary')}</div>`;
  return `<div class="veil"><section class="sheet ornate sheet-${name}" role="dialog" aria-modal="true" aria-labelledby="heading">
    ${bookmark()}${tool('close', t('Zavrieť', 'Close'), 'close')}
    <h2 id="heading">${titles[name]}</h2>${divider}
    ${body}</section></div>`;
}

export function endingScreen(t: Say, s: Journey, panorama: boolean, compact: boolean) {
  if (panorama)
    return `<section class="panorama">
    <h2>${endingTitles(t)[s.closing!]}</h2><nav>
      ${button('panorama', t('Späť', 'Back'), 'back', 'plain')}
      ${button('postcard', t('Uložiť pohľadnicu', 'Save postcard'), 'download', 'primary')}
    </nav>
    <p id="card-error" role="status"></p>
  </section>`;
  return `<section class="epilogue" aria-labelledby="heading"><article class="ornate">
    ${bookmark()}
    <small>${t('Svitanie', 'Daybreak')} · ${s.gallery.length}/4</small>
    <h2 id="heading">${endingTitles(t)[s.closing!]}</h2>${divider}
    <p>${epilogue(t, s.closing!)}</p>
    <details class="after-notes" ${compact ? '' : 'open'}>
      <summary>${t('V doline po svitaní', 'The valley after dawn')} ${icon('down')}</summary>
      <ul>${spirits.map((id) => `<li>${icon(id)}<span>${aftermath(s, t, id)}</span></li>`).join('')}</ul>
    </details>
    ${button('panorama', t('Pozrieť scénu', 'View scene'), 'sun', 'primary')}
    ${button('windows', winterTitle(t), 'windows', 'winter-entry')}
    <div class="after-links">
      ${button('back-to-bell', t('Späť k zvonu', 'Back to the bell'), 'back', 'link')}
      ${button('title', t('Hlavná ponuka', 'Title screen'), 'home', 'link')}
    </div>
  </article></section>`;
}
