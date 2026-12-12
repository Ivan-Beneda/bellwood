import { icon, type Icon, divider } from './icons.ts';
import { type Say, trials } from './words.ts';
import { type Trial, type Sluice, type Loom, type Pipes, type Move, hint } from './trials.ts';
import { type Spirit } from './world.ts';

export interface PuzzleView {
  trial: Trial;
  result?: Move;
  showHint: boolean;
  showScore: boolean;
  playing: boolean;
}
function instructions(t: Say, id: Spirit) {
  switch (id) {
    case 'river':
      return t(
        'Otoč kvapky hrotom nahor. Každé koleso otočí susedné napravo opačným smerom. Tretie pohne prvým.',
        'Point all three drops up. Each wheel turns its right neighbour the other way. The third moves the first.'
      );
    case 'glade':
      return t(
        'Prejdi každé očko raz. Spoj kvety od 1 po 4. Postupuj do strán, hore alebo dole. Skonči na štvrtom kvete.',
        'Use every loop once. Join flowers 1 to 4. Move left, right, up or down. Finish on flower 4.'
      );
    case 'peak':
      return t(
        'Zopakuj melódiu píšťal. Sleduj znaky alebo si zobraz celú melódiu. Na poradí záleží, na rýchlosti nie.',
        'Repeat the tune. Watch the symbols light up or reveal the whole score. Take as long as you like.'
      );
  }
}
function status(t: Say, p: PuzzleView) {
  const { trial: k, result } = p;
  if (result === 'again')
    return t('Skús tento verš ešte raz od začiatku.', 'Try this verse again from its first note.');
  if (result === 'blocked')
    return t('Vyber voľné očko vedľa konca nite.', 'Choose an empty loop next to the thread’s end.');
  if (result === 'knot') return t('Kvety spájaj podľa čísel.', 'Join the flowers in number order.');
  if (result === 'early')
    return t('Posledný kvet si nechaj na záver.', 'Save the last flower for the end.');
  if (p.showHint && k.kind === 'glade' && k.path.at(-2) === hint(k))
    return t('Tu sa cesta končí. Vráť sa o krok.', 'A dead end. Go back one step.');
  if (k.kind === 'river')
    return t('Otvorené', 'Open') + ' · ' + k.dials.filter((n) => n === 0).length + '/3';
  if (k.kind === 'glade') return t('Očká', 'Loops') + ' · ' + k.path.length + '/16';
  if (p.playing) return t('Sleduj píšťaly…', 'Watch the pipes…');
  return (
    t('Verš', 'Verse') +
    ' ' +
    (k.verse + 1) +
    '/3 · ' +
    t('Tóny', 'Notes') +
    ' ' +
    k.played +
    '/' +
    k.verses[k.verse].length
  );
}

function gates(t: Say, k: Sluice, marked?: number) {
  const direction = [t('hore', 'up'), t('vpravo', 'right'), t('dole', 'down'), t('vľavo', 'left')];
  return `<div class="dials">${k.dials
    .map(
      (
        n,
        i
      ) => `<button data-action="turn" data-turn="${i}" class="dial ${n === 0 ? 'matched' : ''} ${marked === i ? 'hinted' : ''}"
    aria-label="${t('Koleso', 'Wheel')} ${i + 1} ${direction[n]}">
    <i><span style="transform:rotate(${n * 90}deg)">${icon('river')}</span></i>
    <b><kbd>${i + 1}</kbd> ${direction[n]}</b>
  </button>`
    )
    .join('')}</div>`;
}
function loom(t: Say, k: Loom, marked?: number) {
  const path = k.path
    .map((i) => [(i % 4) * 25 + 12.5, Math.floor(i / 4) * 25 + 12.5].join(','))
    .join(' ');
  return `<div class="loom">
    <svg viewBox="0 0 100 100" aria-hidden="true"><polyline points="${path}" fill="none" stroke="#fd8e61" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    ${Array.from({ length: 16 }, (_, i) => {
      const flower = k.knots.indexOf(i) + 1,
        used = k.path.includes(i),
        last = k.path.at(-1) === i;
      const desc = flower ? t('Kvet', 'Flower') + ' ' + flower : t('Očko', 'Loop') + ' ' + (i + 1);
      return `<button data-action="turn" data-turn="${i}" class="eye ${used ? 'used' : ''} ${last ? 'last' : ''} ${flower ? 'knot' : ''} ${marked === i ? 'hinted' : ''}"
        aria-label="${desc}${used ? t(' · spojené', ' · joined') : ''}"><i>${flower ? icon('flower') + '<b>' + flower + '</b>' : last ? icon('star') : ''}</i></button>`;
    }).join('')}
  </div>`;
}
export const symbols: Icon[] = ['moon', 'mountain', 'leaf', 'sun'];
function pipes(t: Say, k: Pipes, marked: number | undefined, open: boolean) {
  const labels = [t('Mesiac', 'Moon'), t('Hora', 'Peak'), t('List', 'Leaf'), t('Slnko', 'Sun')];
  return `<div class="verse">${k.verses[k.verse]
    .map(
      (n, j) => `
    <i class="${j < k.played ? 'played' : ''}" role="img" data-step="${j}" aria-label="${open || j < k.played ? labels[n] : t('Tón', 'Note') + ' ' + (j + 1)}">
      ${open || j < k.played ? icon(symbols[n]) : '<b>·</b>'}
    </i>`
    )
    .join('')}</div>
    <div class="pipes">${symbols
      .map(
        (
          g,
          i
        ) => `<button data-action="turn" data-turn="${i}" aria-label="${i + 1} ${labels[i]}" class="pipe ${marked === i ? 'hinted' : ''}">
      <i>${icon(g)}</i><kbd>${i + 1}</kbd> <span>${labels[i]}</span>
    </button>`
      )
      .join('')}</div>`;
}
export function trialPanel(t: Say, p: PuzzleView) {
  const k = p.trial;
  const marked = p.showHint ? hint(k) : undefined;
  const button = (act: string, glyph: Icon, name: string) =>
    `<button data-action="${act}" id="${act}" class="link">${icon(glyph)}${name}</button>`;
  return `<div class="veil"><section class="sheet ornate challenge challenge-${k.kind}" role="dialog" aria-modal="true" aria-labelledby="heading">
    <button id="close" class="tool" data-action="close" aria-label="${t('Zavrieť', 'Close')}">${icon('close')}</button>
    <h2 id="heading">${trials(t)[k.kind]}</h2>${divider}
    <p class="rules">${instructions(t, k.kind)}</p>
    ${k.kind === 'river' ? gates(t, k, marked) : k.kind === 'glade' ? loom(t, k, marked) : pipes(t, k, marked, p.showScore)}
    <p class="result" role="status">${status(t, p)}</p>
    <div class="aux">
      ${k.kind === 'glade' ? button('undo', 'back', t('Späť', 'Undo')) : ''}
      ${
        k.kind === 'peak'
          ? button('repeat', 'volume', t('Zopakovať', 'Replay')) +
            button(
              'score',
              'book',
              p.showScore ? t('Skryť tóny', 'Hide score') : t('Zobraziť tóny', 'Show score')
            )
          : button('reset', 'reset', t('Odznova', 'Reset'))
      }
      ${button('hint', 'hint', t('Rada', 'Hint'))}
    </div>
  </section></div>`;
}
