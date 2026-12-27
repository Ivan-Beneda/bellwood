import { type Journey, spirits } from './world.ts';
import { type Say } from './words.ts';
import type { Branch } from './procession.ts';

// A second tale. One illustration opens after every four walks.
// A keeper who met Mila in the valley remembers her actual promise.
export const winterTitle = (t: Say) => t('Dvanásť okien', 'Twelve Windows');

export function heading(t: Say, act: number) {
  return [
    t('Pod ľadom', 'Beneath the ice'),
    t('Sukňa pre zimu', 'A skirt for winter'),
    t('Vtáky na snehu', 'Snowbirds'),
  ][act];
}
export const venues = (t: Say) => [
  t('Svetlá na brode', 'Lights at the ford'),
  t('Prvá trhlina', 'The first crack'),
  t('Prázdne siete', 'The empty nets'),
  t('Vŕbový ostrov', 'Willow island'),
  t('Vrece múky', 'A sack of flour'),
  t('Dva zvony', 'Twin bells'),
  t('Tieň za krosnami', 'The shadow at the loom'),
  t('Svetlo v člnečku', 'The weaver’s shuttle'),
  t('Páperie', 'Thistledown'),
  t('Svadobný lem', 'The wedding hem'),
  t('Poludňajší tieň', 'The noon shadow'),
  t('Cudzí kožuch', 'A borrowed sheepskin'),
  t('Vyhasnutá vatra', 'The cold hearth'),
  t('Jahňa so škvrnou', 'The speckled lamb'),
  t('Dve stopy', 'Two sets of tracks'),
];
export function premise(t: Say) {
  return t(
    'Na Štedrý večer zhaslo v doline dvanásť okien. „Na čo sú nám zápalky?“ čuduje sa Mila. „Stačí si nabrať za hrsť hviezd.“',
    'On Christmas Eve twelve windows in the valley went dark. “What do we need matches for?” says Mila. “A pocketful of stars will do.”'
  );
}
export function vignette(t: Say, i: number) {
  return [
    t(
      'Prvé okno. Na skle sa roztopí krúžok námrazy. Chlapec za ním otvorí ústa. „Aj nášmu dedovi, prosím.“',
      'The first window. A circle clears in the frost. A little boy opens his mouth. “Do Grandad’s too, please.”'
    ),
    t(
      'Svetlo rozbehá na stene tiene lopatiek. Ich tieň sa krúti, hoci mlynské koleso zamrzlo.',
      'Shadows turn on the wall as the light catches the paddles of the frozen mill wheel.'
    ),
    t(
      'Za tretím oknom sedí Šimon. Štopká dieru v sieti a cez koleno mu visia dve mokré ponožky.',
      'Behind the third window Šimon is mending a net. Two wet socks hang over his knee.'
    ),
    t(
      'Zrazu je vidno, prečo dedo každý večer rozsype chlieb na ľad. Pod nohami mu čaká húf drobných úst.',
      'Now you see why Grandad sprinkles crumbs on the ice each night. A multitude of little mouths wait beneath his boots.'
    ),
    t(
      'Dedo sa vynorí z prachu biely ako snehuliak. V rukách má dosku plnú medovníkov. Na každý vyryl jednu šupinku.',
      'Grandad rises from a cloud of flour, white as a snowman. A tray of little gingerbread fish rests in his hands.'
    ),
    t(
      'Ten druhý zvon je vlastne obrátená šálka. Za umytým sklom vidieť Ružu, ako si na nej zohrieva ruky.',
      'The second bell is an upturned teacup. Through the bright pane you see Ruža warming her hands on it.'
    ),
    t(
      'Na stene sa mihne tieň tanečnice. Kúsok priadze sa zachytil o krídlo nočného motýľa.',
      'A dancer flits across the wall. A moth has caught a length of yarn on its wing.'
    ),
    t(
      'Hviezda sa medzi niťami tak rozžiari, až si musíš zacloniť oči. Ruža ju rýchlo prikryje dlaňou.',
      'The star flashes between the threads. You shield your eyes. Ruža quickly covers it with her hand.'
    ),
    t(
      'Mená vytušíš, až keď závetrie zastaví páperie na obloku. Prvé z nich si mala vyšité na perinke.',
      'You can almost read the names as the seeds come to rest against the glass. The first is stitched into your own baby blanket.'
    ),
    t(
      'Nevestina vlečka má lem zo zlatých nití. Dve z nich neposlušne kľučkujú pomedzi ostatné.',
      'Gold thread runs along the bride’s train. Two stray ends zigzag through the tidy stitches.'
    ),
    t(
      'Pod rímsou sa rozčviriká kŕdeľ vrabcov. Zrátaj ich, ak sa ti to podarí. Jeden je z cesta.',
      'Sparrows chatter under the eaves. Count them if you can. One is made of pastry.'
    ),
    t(
      'V obloku stojí dievča v priveľkom kožuchu. Z rukáva vykukne psí ňufák. Druhý rukáv je podozrivo ťažký.',
      'A girl in a giant sheepskin appears in the window. A puppy’s nose pokes out of one sleeve. The other sleeve looks suspiciously heavy.'
    ),
    t(
      'Juro už chystá práchno. Pritisne ho na sklo. Iskričky sa prebijú cezeň ako zrnká cez sito.',
      'Juro has the tinder ready. He presses it to the pane. Sparks slip through like grain through a sieve.'
    ),
    t(
      'Škvrna na čele jahňaťa je v skutočnosti vrabec. Odlieta. Jahňa nezobudí ani zvuk nového zvonca.',
      'The spot on the lamb’s forehead turns out to be a sparrow. It flies off. Even the new bell cannot wake the lamb.'
    ),
    t(
      '„Mila!“ Volajú ťa dve dievčatá naraz. Jedna sa pošmykne, druhá ju zachytí. V ruke im ostane kúsok hviezdy.',
      '“Mila!” Two girls call at once. One slips. The other catches her sister, leaving a little starlight in their hands.'
    ),
  ][i];
}
export function ask(t: Say, s: Journey, act: number) {
  const voice = s.tones[spirits[act]];
  const words = [
    [
      t(
        '„Pri vŕbe zimujú rybky. V mlyne ešte nik nemiesi. Komu donesieme svetlo?“',
        '“The fish are wintering by the willow. The miller hasn’t started her dough. Who needs the light?”'
      ),
      t(
        '„Podľa tvojho sľubu ostala voda v ramene. Rybky majú domov. Mlynárke sa minula múka.“',
        '“You kept the backwater full as promised. The minnows have a home. The miller’s out of flour.”'
      ),
      t(
        '„Koleso pred mrazom mlelo podľa dohody. Drobné rybky ešte hľadajú hlbočinu.“',
        '“The wheel ran until the frost, just as we agreed. The minnows are still searching for deep water.”'
      ),
    ],
    [
      t(
        '„Mená dvoch sestričiek sa mi pletú do nití. Mám ich vyšiť alebo pošepkať vrabcom?“',
        '“Two little sisters’ names are tangled in my yarn. Should I stitch them in or tell the sparrows?”'
      ),
      t(
        '„Sľúbila si mi voľné krosná. Už som si odvykla tkať do sukne mená.“',
        '“You promised me a free loom. I’m out of practice weaving names into skirts.”'
      ),
      t(
        '„Na naše plátno s menami sa zmestia ešte dve. Ku ktorému domu patria?“',
        '“Two more names will fit on the cloth you asked me to weave. Which house is theirs?”'
      ),
    ],
    [
      t(
        '„Pri salaši drieme jahňa. V sedle sa dve dievčatá zastavili pozerať na hviezdy. Kde sa zíde lampa?“',
        '“A lamb sleeps by the fold. Two girls have stopped to stargaze in the pass. Where should our lamp shine?”'
      ),
      t(
        '„Pískal som tíško, ako sme sa dohodli. Nemôžem teraz zobudiť celé stádo.“',
        '“I played softly like we agreed. I can’t wake the whole flock now.”'
      ),
      t(
        '„Tvoj hlas sa niesol cez hrebeň. Pocestných už vidím. Jahňa zasa nespí.“',
        '“Your voice travelled across the ridge. I can see the travellers now. The lamb is wide awake again.”'
      ),
    ],
  ];
  return words[act][voice ? (voice === 'soft' ? 1 : 2) : 0];
}
export function picks(t: Say, act: number) {
  return [
    [t('Pod vŕbu', 'Under the willow'), t('Do mlyna', 'Into the mill')],
    [
      t('Pošli ich po vetre', 'Send them on the wind'),
      t('Vyši ich na lem', 'Stitch them into the hem'),
    ],
    [t('Posvieť k salašu', 'Light the sheepfold'), t('Posvieť do sedla', 'Light the pass')],
  ][act];
}
export function finaleTitle(t: Say, i: number) {
  return [
    t('Rybka v hniezde', 'A fish in the nest'),
    t('Dve rieky', 'Two rivers'),
    t('Zlatá šupina', 'A golden scale'),
    t('Sukňa pre sestry', 'A skirt for sisters'),
    t('Kôrka na cestu', 'A crust for the road'),
    t('Vrabčí sprievod', 'A procession of sparrows'),
    t('Nový vzor', 'A new pattern'),
    t('Koláč plný hviezd', 'A pie full of stars'),
  ][i];
}
export function lastLine(t: Say, i: number) {
  return [
    t(
      'Nad salašom sa zjaví vrabec. Do hniezda si priniesol slovo „rybka“. Jahňa pod ním sa ho učí vysloviť.',
      'A sparrow lands on the sheepfold. It brought the word “minnow” home to its nest. The lamb rehearses it under its breath.'
    ),
    t(
      'Sestry si na brehu pošepnú mená. Voda ich odnesie až k vŕbe, každé po inej strane ostrova.',
      'The sisters whisper their names to the river. Each takes a different way round the island to the willow.'
    ),
    t(
      'Na leme pribudne zlatá šupinka. „Ešte dve a bude z teba kapor,“ vraví Juro jahňaťu. To sa urazene odvráti.',
      'A gold scale glints on the hem. “Two more and you’ll be a carp,” Juro tells the lamb. It turns away in a huff.'
    ),
    t(
      'Pod vŕbou sestry odmerajú novú sukňu. Keď sa obe zmestia do pása, začnú na ľade tancovať.',
      'The sisters try on the new skirt beneath the willow. Both fit inside its waistband. They dance on the ice.'
    ),
    t(
      'Juro nechá na okenici kôrku. Do rána z nej vrabce vyďobú dve mená a jedno srdiečko.',
      'Juro leaves a crust on the sill. By morning the sparrows have pecked two names and a heart into it.'
    ),
    t(
      'Sestry vysypú z vreciek omrvinky. Do mlyna ich odprevadí toľko vrabcov, že na streche už nevidno sneh.',
      'The sisters empty their pockets of crumbs. So many sparrows escort them to the mill that the snow on its roof disappears.'
    ),
    t(
      'Mlynárka si požičia od Ruže vzor. Ráno má každý bochník po okraji pár jahniatok z bielej múky.',
      'The miller borrows Ruža’s pattern. By morning every loaf wears a pair of white flour lambs around its edge.'
    ),
    t(
      'Sestry položia na stôl koláč a prestieranie s vlastnými menami. Krájaj opatrne, Mila. Ešte svieti.',
      'The sisters lay out a pie on a cloth bearing their names. Cut carefully, Mila. It still glows.'
    ),
  ][i];
}
export function choiceLine(t: Say, picksMade: (Branch | null)[]) {
  return picksMade.map((pick, i) => picks(t, i)[pick === 'a' ? 0 : 1]).join(' · ');
}
