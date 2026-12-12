import {
  type Actor,
  type Place,
  type Spirit,
  type Journey,
  type Ending,
  type Spot,
  type Tone,
  actors,
} from './world.ts';

export type Lang = 'sk' | 'en';
export type Say = (sk: string, en: string) => string;
export const say =
  (lang: Lang): Say =>
  (sk, en) =>
    lang === 'sk' ? sk : en;
export function locations(t: Say): Record<Place, string> {
  return {
    home: t('Tichý Brod', 'Stillford'),
    river: t('Mlynská hať', 'Mill Weir'),
    wood: t('Javorina', 'Maplewood'),
    glade: t('Lúka víl', 'Fairy Meadow'),
    peak: t('Vetrná hoľa', 'Windfell'),
    bell: t('Zvonica', 'Belfry'),
  };
}
export function names(t: Say): Record<Actor, string> {
  return {
    mila: 'Mila',
    zofa: t('Stará mama Žofa', 'Grandmother Žofa'),
    simon: t('Vodník Šimon', 'Šimon the water sprite'),
    ruza: t('Víla Ruža', 'Ruža the fairy'),
    juro: t('Bača Juro', 'Juro the shepherd'),
    stag: t('Biely jeleň', 'The white stag'),
  };
}
export function familiar(t: Say): Record<Actor, string> {
  return {
    mila: 'Mila',
    zofa: 'Žofa',
    simon: 'Šimon',
    ruza: 'Ruža',
    juro: 'Juro',
    stag: t('Biely jeleň', 'White stag'),
  };
}
export function sounds(t: Say): Record<Spirit, string> {
  return { river: t('Voda', 'Water'), glade: t('Priadza', 'Thread'), peak: t('Vietor', 'Wind') };
}
export function trials(t: Say): Record<Spirit, string> {
  return {
    river: t('Tri stavidlá', 'Three floodgates'),
    glade: t('Ružine krosná', 'Ruža’s loom'),
    peak: t('Píšťaly na holi', 'Pipes of the fell'),
  };
}
export function notes(t: Say): Record<Spirit, string> {
  return {
    river: t('Hlas vody', 'Voice of water'),
    glade: t('Hlas priadze', 'Voice of thread'),
    peak: t('Hlas vetra', 'Voice of wind'),
  };
}
export function skills(t: Say): Record<Spirit, string> {
  return {
    river: t('Privolať rosu', 'Call the dew'),
    glade: t('Zošiť trhlinu', 'Bind a tear'),
    peak: t('Zdvihnúť vietor', 'Raise the wind'),
  };
}
export function sites(t: Say): Record<Spirit, string> {
  return {
    river: t('Suchá papraď', 'Dry fern'),
    glade: t('Roztrhaná zástava', 'Torn banner'),
    peak: t('Tiché zvončeky', 'Silent chimes'),
  };
}
export const skillPlaces: Record<Spirit, Place> = { river: 'wood', glade: 'home', peak: 'river' };
export function results(t: Say): Record<Spirit, string> {
  return {
    river: t('Kvet paprade', 'Fern blossom'),
    glade: t('Zošitá zástava', 'Mended banner'),
    peak: t('Spievajúce zvončeky', 'Singing chimes'),
  };
}
export function keepsakes(t: Say): Record<Place, string> {
  return {
    home: t('Medová kôrka', 'Honey crust'),
    river: t('Modrý hrnček', 'Blue mug'),
    wood: t('Stopa v lístí', 'A print in the leaves'),
    glade: t('Červená niť', 'A red thread'),
    peak: t('Odtlačok dlane', 'A handprint'),
    bell: t('Skrytý nápis', 'A hidden inscription'),
  };
}
export function endingTitles(t: Say): Record<Ending, string> {
  return {
    tower: t('Prvý mráz', 'First frost'),
    quiet: t('Tiché ráno', 'A quiet morning'),
    round: t('Kruh hlasov', 'A round of voices'),
    road: t('Zvon na cestách', 'The wandering bell'),
  };
}
export function vow(t: Say, id: Spirit, tone: Tone) {
  const versions: Record<Spirit, Record<Tone, string>> = {
    river: {
      soft: t('Nechať vodu v ramene rieky', 'Keep water in the backwater'),
      clear: t('Napájať mlyn', 'Feed the mill'),
    },
    glade: {
      soft: t('Vypustiť mená do vetra', 'Let the names drift free'),
      clear: t('Votkať mená do plátna', 'Weave the names into cloth'),
    },
    peak: {
      soft: t('Zvolávať stádo potichu', 'Call the flock softly'),
      clear: t('Ozvať sa až za hrebeňom', 'Call across the ridge'),
    },
  };
  return versions[id][tone];
}
export function label(t: Say, s: Journey, spot: Spot, short = false): string {
  switch (spot.kind) {
    case 'way':
      return locations(t)[spot.to];
    case 'actor':
      return short ? familiar(t)[spot.who] : names(t)[spot.who];
    case 'memory':
      return t('Ozvena', 'Echo');
    case 'trial':
      return trials(t)[spot.spirit];
    case 'gift':
      return (s.gifts.includes(spot.spirit) ? results(t) : sites(t))[spot.spirit];
    case 'bell':
      return t('Veľký zvon', 'Great bell');
    case 'plaque':
      return t('Kamenná doska', 'Stone tablet');
  }
}
export function voiceTask(t: Say, s: Journey, id: Spirit) {
  if (!s.met.includes(actors[id]))
    return [
      t('Nájdi vodníka pri mlyne.', 'Find the water sprite by the mill.'),
      t('Nájdi vílu pri krosnách.', 'Find the fairy by the loom.'),
      t('Nájdi baču na holi.', 'Find the shepherd on the fell.'),
    ][id === 'river' ? 0 : id === 'glade' ? 1 : 2];
  if (!s.solved.includes(id)) return trials(t)[id];
  const tone = s.tones[id];
  if (tone) return vow(t, id, tone);
  return t('Vráť sa po hlas.', 'Return for the voice.') + ' · ' + familiar(t)[actors[id]];
}
export function localTask(t: Say, m: Spot) {
  switch (m.kind) {
    case 'actor': {
      if (m.who === 'zofa') return t('Oslov starú mamu', 'Talk to Grandmother');
      if (m.who === 'stag') return t('Oslov bieleho jeleňa', 'Speak with the stag');
      if (m.who === 'simon') return t('Oslov vodníka', 'Talk to the water sprite');
      if (m.who === 'juro') return t('Oslov baču', 'Talk to the shepherd');
      return t('Oslov vílu', 'Talk to the fairy');
    }
    case 'trial':
      return m.spirit === 'river'
        ? t('Otvor stavidlá', 'Open the floodgates')
        : m.spirit === 'glade'
          ? t('Utkaj vzor', 'Weave the pattern')
          : t('Zahraj na píšťalách', 'Play the pipes');
    case 'bell':
      return t('Vypočuj si zvon', 'Listen to the bell');
    case 'memory':
      return t('Zachyť ozvenu', 'Gather the echo');
    case 'gift':
      return skills(t)[m.spirit];
    case 'plaque':
      return t('Prečítaj si nápis', 'Read the inscription');
    case 'way':
      return locations(t)[m.to];
  }
}

export function recollections(t: Say): Record<Place, string> {
  return {
    home: t(
      'Chrumkavý chlieb, smiech. Mama mi balí na cestu medovú kôrku. „Prvý kúsok daj tomu, kto ťa prichýli. Posledný si nechaj na návrat.“',
      'A crunch of bread, a laugh. Mother wraps up a honey crust for me. “Give the first bite to whoever takes you in. Keep the last for the journey home.”'
    ),
    river: t(
      'Voda špliecha do hrnčeka. „Načo ti je, Lenka?“ pýta sa Šimon. „Keď sa dieťa narodí ďaleko od rieky, nech má aspoň dúšok z domu.“',
      'Water splashes into a mug. “What do you need that for, Lenka?” Šimon asks. “For babies born far from the river. They deserve a sip of home.”'
    ),
    wood: t(
      'Šuchot sukne v lístí. Mama sa zastaví pri jelenej stope. „Dnes pôjdem za tebou, kamarát. Cez sedlo je už priveľa snehu.“',
      'A skirt rustles in the leaves. Mother stops by a hoofprint. “I’ll follow you today, old friend. There’s too much snow in the pass.”'
    ),
    glade: t(
      '„Mila má už šikovnejšie prsty ako ja,“ hovorí mama víle. „Keď sa vrátim, poprosím ju o červenú stuhu na košík.“',
      '“Mila’s fingers are nimbler than mine now,” Mother tells the fairy. “When I get back, I’ll ask her for a red ribbon for my basket.”'
    ),
    peak: t(
      'Dlaň zotiera srieň z okna koliby. Vnútri sa rozplače dieťa. Mama si vydýchne a šepne čosi o dvoch zdravých dcérkach.',
      'A hand wipes frost from a shepherd’s window. A child cries inside. Mother breathes out, whispering something about two healthy daughters.'
    ),
    bell: t(
      'Spod okraja zvona sa ozve mamin hlas. „Môj otec vždy tvrdil, že najmenší zvonec zájde zo všetkých najďalej.“',
      'Mother’s voice slips out from under the bronze rim. “My father used to say that the smallest bell goes the farthest.”'
    ),
  };
}
