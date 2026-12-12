import {
  type Journey,
  type Actor,
  type Spirit,
  type Ending,
  type Spot,
  type Tone,
  actors,
  count,
  endings,
  include,
  spirits,
  finales,
} from './world.ts';
import {
  type Say,
  names,
  notes,
  trials,
  skills,
  sites,
  results,
  vow,
  keepsakes,
  endingTitles,
  recollections,
  locations,
  skillPlaces,
} from './words.ts';

export interface Choice {
  label: string;
  next: () => Line | undefined;
  locked?: boolean;
  accent?: boolean;
}
export interface Line {
  speaker: Actor | 'voice';
  title: string;
  body: string;
  choices: Choice[];
}

const reply = (label: string, next: Choice['next'] = () => undefined): Choice => ({ label, next });
function speak(t: Say, speaker: Actor, body: string, choices?: Choice[]): Line {
  return {
    speaker,
    title: names(t)[speaker],
    body,
    choices: choices || [reply(t('Dovidenia', 'Goodbye'))],
  };
}
function read(t: Say, title: string, body: string, choices?: Choice[]): Line {
  return { speaker: 'voice', title, body, choices: choices || [reply(t('Ďalej', 'Continue'))] };
}

function zofa(s: Journey, t: Say): Line {
  const say = (text: string, choices?: Choice[]) => speak(t, 'zofa', text, choices);
  const once = () =>
    say(
      t(
        'Každú jeseň, keď prvý raz mrzne, na jednu noc zvon stíchne. Voda, priadza a vietor si vezmú svoje hlasy späť. Lenže včera som ho rozozvučala.',
        'Every autumn, at the first frost, we leave the bell silent for one night. Water, thread and wind take back their voices. Last night I rang it.'
      ),
      [reply(t('Kvôli mame?', 'Because of Mother?'), why)]
    );
  const why = () =>
    say(
      t(
        'Zavolali ju k pôrodu na druhú stranu hole. Keď padla hmla, chcela som jej ukázať cestu domov. Zvon len vzdychol. Odvtedy sa slnko nepohlo.',
        'She went to deliver a baby beyond the fell. Mist came down and I wanted to guide her home. The bell gave one sigh. The sun hasn’t moved since.'
      ),
      [reply(t('Ako to napravíme?', 'How can we put it right?'), guide)]
    );
  const guide = () =>
    say(
      t(
        'Vypýtaj si všetky tri hlasy nanovo. Šimon býva pri mlyne naľavo. Napravo za Javorinou nájdeš vílu Ružu a baču Jura. Potom choď do zvonice.',
        'Ask for all three voices again. Šimon lives at the mill to the left. Beyond Maplewood to the right, look for Ruža and Juro. Then climb to the belfry.'
      ),
      [
        s.charm
          ? reply(t('Idem.', 'I’m on my way.'))
          : reply(t('Čo si vezmem na cestu?', 'What should I take with me?'), choose),
      ]
    );
  const charm = (kind: 'copper' | 'hare') => {
    s.charm = kind;
    include(s.met, 'zofa');
    return say(
      t(
        'A tu máš môj zvonček. Keď ním zazvoníš, začuješ ozveny po mame. Na každom mieste po nej zostala jedna. Nočný motýľ ti posvieti.',
        'Take my handbell, too. Ring it to hear the echoes Mother left behind. There’s one in each place. A little moth will light your way.'
      ),
      [reply(t('Nájdem ju, starká.', 'I’ll find her, Gran.'))]
    );
  };
  const choose = () =>
    say(
      t(
        'Podaj mi ruku. Pripnem ti jeden odznak. Meď sama odhalí mamine ozveny, zajac ti požičia rýchle nohy.',
        'Give me your hand. I’ll pin on one charm. Copper reveals your mother’s echoes for you. The hare lends you its quick feet.'
      ),
      [
        reply(t('Medený lístok · uvidím ozveny', 'Copper leaf · reveal echoes'), () => charm('copper')),
        reply(t('Strieborný zajac · pobežím rýchlejšie', 'Silver hare · move faster'), () =>
          charm('hare')
        ),
      ]
    );
  if (s.charm) {
    return say(
      count(s) === 3
        ? t(
            'Počuješ, ako si tie hlasy nôtia? Zvon je na kopci naľavo. Tentoraz rozhodneš ty, Mila.',
            'Can you hear those voices humming together? The bell is uphill to the left. This time the choice is yours, Mila.'
          )
        : t(
            'Nechala som pre ňu svietiť lampáš. Ešte vždy je polienko v peci také dlhé, ako keď si odišla.',
            'I’ve left a lamp burning for her. The log in my stove is still as long as when you left.'
          ),
      [
        reply(t('Kde hľadať hlasy?', 'Where do I find the voices?'), guide),
        reply(t('Povedz mi o tej noci.', 'Tell me about that night.'), once),
        reply(t('Vrátim sa.', 'I’ll be back.')),
      ]
    );
  }
  return say(
    t(
      'Mila, zlatko, počuješ tie hodiny v kuchyni? Už deviaty raz bijú tú istú minútu. A tvoja mama je stále na holi.',
      'Mila, love, do you hear the kitchen clock? It’s struck the same minute nine times. Your mother is still out on the fell.'
    ),
    [
      reply(t('Prečo je zvonica ticho?', 'Why is the belfry silent?'), once),
      reply(t('Kde je mama?', 'Where is Mother?'), why),
    ]
  );
}

function guardian(s: Journey, t: Say, id: Spirit): Line {
  const who = actors[id];
  const say = (text: string, choices?: Choice[]) => speak(t, who, text, choices);
  const intro: Record<Spirit, string> = {
    river: t(
      'Keby si vedela, koľko roboty dá vodníkovi postrážiť tri kvapky vody. Jedna chce do mlyna, druhá k rybám a tretia sa mi schovala do klobúka.',
      'You wouldn’t believe the trouble I have minding three drops of water. One wants the mill, one wants the fish and one’s hiding in my hat.'
    ),
    glade: t(
      'Čo si želáš, dievčina? Stuhu pre milého, plátno na perinu? Dnes viem utkať iba hmlu. Počúvaj, ako mi v krosnách niekto šepká.',
      'What will it be, child? A ribbon for your sweetheart, a quilt for your bed? Today I can only weave mist. Listen to the whispers in my loom.'
    ),
    peak: t(
      'Počul som za hrebeňom plač. Zavolám do doliny a z druhej strany sa vždy ozvem len ja. Aj ovce si už zo mňa robia žarty.',
      'I heard crying over the ridge. I call out, but the only voice I hear back is mine. Even the sheep are having a laugh at me.'
    ),
  };
  const tale: Record<Spirit, string> = {
    river: t(
      'Ľudia mi celé roky nosili hrnčeky. Vraj si do nich odkladám duše. Hľa, v tomto mám lekvár. A v tom modrom mi tvoja mama nosievala čaj.',
      'People bring me mugs. They say I keep souls in them. See? Plum jam. Your mother used to bring me tea in that blue one.'
    ),
    glade: t(
      'Keď niekomu chýba blízky človek, zaviaže na lúke stužku. Z každej utkám kúsok rána. Teraz mám toľko mien, že sa mi zamotali do vlasov.',
      'When people miss someone, they tie a ribbon in this meadow. I weave a little morning out of each one. Now there are so many names they tangle in my hair.'
    ),
    peak: t(
      'Kedysi otec trúbil smerom k salašu a strýko mu z druhej strany odpovedal. Nepotrebovali ani slovo. Podľa tónu už vedeli, kde je stádo.',
      'My father would play towards the fold and his brother would answer across the pass. They never needed words. One note told them where the flock was.'
    ),
  };
  const task: Record<Spirit, string> = {
    river: t(
      'Vľavo pri kolese sa zasekli tri stavidlá. Natoč všetky kvapky hrotom nahor. Len pozor, susedné koleso sa krúti naopak. Potom sa vráť po hlas vody.',
      'Three gates jammed by the wheel to my left. Turn each drop so the tip points up. Mind the next wheel, it turns backwards. Come back for the voice of water.'
    ),
    glade: t(
      'Skús krosná po mojej pravici. Zaveď niť do každého očka práve raz. Kvety spoj podľa čísel. Keď vzor dokončíš, vypýtaj si odo mňa hlas priadze.',
      'Try the loom on my right. Take the thread through every loop once. Join the flowers in number order. Come back for the voice of thread when the pattern is done.'
    ),
    peak: t(
      'Vpravo visia štyri píšťaly. Zopakuj po vetre tri krátke melódie. Keď sa hmla pohne, príď ku mne. Vtedy ti už budem vedieť požičať jeho hlas.',
      'Four pipes hang to the right. Play back three short tunes the wind gives you. When the mist stirs, come back to me. Then I can lend you its voice.'
    ),
  };
  const promise: Record<Spirit, string> = {
    river: t(
      'Voda už beží. Pri prvom svitaní však máme dosť iba pre jedného. Nalejeme ju do starého ramena k plôdiku alebo pod koleso, nech je múka?',
      'The water’s flowing! At first light there’s only enough for one place. Send it down the side channel for the young fish or under the wheel for flour?'
    ),
    glade: t(
      'Vidíš? Každá stužka je meno. Ráno môžem rozviazať uzly a mená poletia za svojimi ľuďmi. Alebo ich nechám tu, aby si ich mohol každý prečítať.',
      'See? Every ribbon holds a name. At dawn I can untie the knots and set the names free to find their owners. Or keep them here for everyone to read.'
    ),
    peak: t(
      'Vietor sa prebral. Za hrebeňom môžu byť pocestní, no hneď pod bralom spia jahňatá. Prenesieme hlas až na druhú stranu? Či zvolám iba svoje ovce?',
      'The wind is awake. There may be travellers across the ridge, but lambs are sleeping right below the crag. Shall I call across the pass or gather just my flock?'
    ),
  };
  function answer(tone: Tone) {
    s.tones[id] = tone;
    const blessing: Record<Spirit, string> = {
      river: t(
        'Chyť tú poslednú kvapku z klobúka. Keď nájdeš v Javorine suchú papraď, zobuď ju rosou.',
        'Catch that last drop from my hat. Wake the dry fern in Maplewood with dew.'
      ),
      glade: t(
        'Odstrihnem ti kúsok večnej nite. Zošije aj starú zástavu v Tichom Brode. Upletieš z nej aj chodník z lúky rovno do zvonice.',
        'Take a length of endless thread. It can mend Stillford’s banner and weave a path from the meadow straight to the belfry.'
      ),
      peak: t(
        'Tento závan je tvoj. Rozhojdaj ním zvončeky pri mlyne. Ak sa postavíš na samý pravý okraj hole, znesie ťa až k hati.',
        'This gust is yours. Stir the chimes by the mill with it. From the far right of the fell, it will carry you straight to the weir.'
      ),
    };
    return say(blessing[id], [reply(t('Prijímam', 'Accept') + ' · ' + notes(t)[id])]);
  }
  function accept() {
    include(s.met, who);
    return say(task[id], [reply(t('Skúsim to.', 'I’ll try.'))]);
  }
  const tone = s.tones[id];
  if (tone) {
    return say(aftermath(s, t, id), [
      reply(t('Čo dokážem s týmto hlasom?', 'How do I use this voice?'), () =>
        say(skills(t)[id] + ' · ' + sites(t)[id] + ' · ' + locations(t)[skillPlaces[id]])
      ),
      reply(t('Ďakujem.', 'Thank you.')),
    ]);
  }
  if (s.solved.includes(id)) {
    return say(promise[id], [
      reply(vow(t, id, 'soft'), () => answer('soft')),
      reply(vow(t, id, 'clear'), () => answer('clear')),
    ]);
  }
  const ask = reply(t('Ako získam tvoj hlas?', 'How do I earn your voice?'), accept);
  const choices = [
    ask,
    reply(t('Rozpovedz mi o tom viac.', 'Tell me more.'), () => say(tale[id], [ask])),
  ];
  if (s.memories.includes(id)) {
    const clue: Record<Spirit, string> = {
      river: t(
        'Tak si zachytila jej ozvenu? Lenka chodí cez les, keď sa sedlo zasype snehom. Skús sa popýtať bieleho jeleňa.',
        'So you caught her echo? Lenka goes through the wood when snow seals the pass. Try asking the white stag.'
      ),
      glade: t(
        'Mamu poznám podľa chôdze. Keď sa vráti, naučím vás obe vzor, ktorý sa tká zo šiestich ozvien. Také plátno sa zmestí aj pod malý zvonček.',
        'I know your mother by her step. When she returns, I’ll teach you both a pattern woven from six echoes. That cloth fits beneath the smallest bell.'
      ),
      peak: t(
        'Dve dcérky, vravíš? Tak preto dvakrát ten plač! Lenka zostala v kolibe pri ich mame. Cestou k nej zaniesiem mlieko.',
        'Twin girls, you say? That explains the second cry! Lenka stayed with their mother in the hut. I’ll take some milk up to them.'
      ),
    };
    choices.push(
      reply(t('Začula som mamin hlas.', 'I heard Mother’s voice.'), () => say(clue[id], [ask]))
    );
  }
  return say(s.met.includes(who) ? task[id] : intro[id], choices);
}

function stag(s: Journey, t: Say): Line {
  const say = (text: string, choices?: Choice[]) => speak(t, 'stag', text, choices);
  if (s.blessed)
    return say(
      t(
        'Teraz sa aj posledný strom v doline dočká svojho taktu. Pri veľkom zvone môžeš vybrať Kruh hlasov.',
        'Now even the last tree in the valley will have its turn. Choose A round of voices at the great bell.'
      )
    );
  const meeting = !s.met.includes('stag');
  include(s.met, 'stag');
  if (s.gifts.length === 3) {
    return say(
      t(
        'Vidím kvet, počujem zvončeky, cítim niť. Tri dary si poslala ďalej. Pridám ti štvrtý. Chceš, aby pri svitaní spieval celý les?',
        'I see a blossom, hear the chimes, feel the thread. You passed on three gifts. Here is a fourth. Shall the whole forest sing at sunrise?'
      ),
      [
        reply(t('Áno, pridaj svoj hlas.', 'Yes, join your voice to mine.'), () => {
          s.blessed = true;
          return say(
            t(
              'Opri si čelo o moje parohy. To, čo počuješ, je dych doliny. V zvonici teraz môžeš zvoliť Kruh hlasov.',
              'Rest your brow against my antlers. That is the valley breathing. In the belfry you can now choose A round of voices.'
            )
          );
        }),
        reply(t('Ešte počkám.', 'I’ll wait a while.')),
      ]
    );
  }
  const missing = spirits.filter((id) => !s.gifts.includes(id));
  const places = missing.map((id) => sites(t)[id] + ' · ' + locations(t)[skillPlaces[id]]).join('\n');
  const help = reply(t('Komu mám pomôcť?', 'Who needs my help?'), () =>
    say(
      t(
        'Použi dary troch hlasov na týchto miestach a vráť sa ku mne.',
        'Use the gifts of the three voices here and come back to me.'
      ) +
        '\n' +
        places
    )
  );
  return say(
    meeting
      ? t(
          'Malá zvonárka. Tvoja mama mi obviazala nohu, keď som sa prepadol cez ľad. Odvtedy jej značím chodník v hmle. Aj odo mňa si môžeš vypýtať hlas.',
          'Little bell keeper. Your mother bound my leg when I fell through the ice. I’ve marked her path in the mist ever since. You can ask for my voice, too.'
        )
      : t(
          'Nech každý dar poslúži ešte niekomu. Potom ti k trom hlasom pridám dych lesa.',
          'Let every gift serve someone else. Then I’ll add the breath of the forest to your voices.'
        ),
    [
      help,
      reply(t('Vidíš mamu?', 'Can you see Mother?'), () =>
        say(
          t(
            'Dve malé kolísky stoja vedľa seba. Tvoja mama sedí medzi nimi. Moje stopy ju vyvedú z hory, len čo znova začne svitať.',
            'Two little cradles stand side by side. Your mother sits between them. My tracks will lead her out of the mountains once dawn begins again.'
          ),
          [help]
        )
      ),
    ]
  );
}

function greatBell(s: Journey, t: Say): Line {
  const title = t('Veľký zvon', 'Great bell');
  if (count(s) < 3) {
    const missing = spirits.filter((id) => !s.tones[id]);
    return read(
      t,
      title,
      t(
        'Na bronze sa zalesknú prázdne miesta. Chýbajú ešte tieto hlasy.',
        'Empty marks shine in the bronze. These voices are still missing.'
      ) +
        '\n' +
        missing.map((id) => notes(t)[id] + ' · ' + locations(t)[id]).join('\n')
    );
  }
  const action: Record<Ending, string> = {
    tower: t('Obnoviť starý sľub', 'Renew the old promise'),
    quiet: t('Vrátiť všetky tri hlasy', 'Give all three voices back'),
    round: t('Pozvať do spevu celú dolinu', 'Invite the valley to sing'),
    road: t('Vziať zvonec na cesty', 'Carry a bell on the road'),
  };
  const consequence: Record<Ending, string> = {
    tower: t(
      'Veľký zvon bude zasa viesť ľudí cez hmlu. Pri prvom mraze ho musíš umlčať, aj keby si sama čakala na niekoho blízkeho.',
      'The great bell will guide people through mist again. At the first frost you must silence it, even if you are waiting for someone dear.'
    ),
    quiet: t(
      'Voda, priadza a vietor budú navždy slobodné. Zvon zmĺkne. Odteraz budú musieť dedinčania vychádzať po pocestných sami.',
      'Water, thread and wind will be free for good. The bell will fall silent. From now on, the villagers must go out and meet travellers themselves.'
    ),
    round: t(
      'Jeleň ponúka lesu prvý takt. Každé ráno sa o pieseň podelí niekto iný. Žofa odovzdá kľúč od veže celej dedine.',
      'The stag offers the first beat to the woods. A different neighbour will lead each morning. Žofa will hand the tower key to the whole village.'
    ),
    road: t(
      'Šesť maminých ozvien sa zmestí do malého zvončeka. Môžeš s ním chodiť po jej boku. Kto prevezme vežu, si vyberie dedina.',
      'The six echoes fit inside your little bell. You can carry them beside your mother. The village will choose who looks after the tower.'
    ),
  };
  const choices: Choice[] = finales.map((id) => {
    if (!endings(s).includes(id)) {
      return {
        ...reply(
          id === 'round'
            ? t('Požiadaj o hlas bieleho jeleňa', 'Ask the white stag for his voice')
            : t('Nájdi všetky ozveny', 'Find every echo') + ' · ' + s.memories.length + '/6'
        ),
        locked: true,
      };
    }
    return reply(action[id], () =>
      read(t, endingTitles(t)[id], consequence[id], [
        {
          ...reply(t('Takto nech svitne.', 'Let the morning come.'), () => {
            s.closing = id;
            include(s.gallery, id);
            return undefined;
          }),
          accent: true,
        },
        reply(t('Zvoliť inak', 'Choose again'), () => greatBell(s, t)),
      ])
    );
  });
  return read(
    t,
    title,
    t(
      'Bronz je na dotyk teplý. Kto bude odteraz zvolávať ráno?',
      'The bronze is warm to the touch. Who will call the morning from now on?'
    ),
    choices
  );
}

export function encounter(s: Journey, t: Say, m: Spot): Line {
  if (m.kind === 'actor') {
    if (m.who === 'zofa') return zofa(s, t);
    if (m.who === 'stag') return stag(s, t);
    return guardian(
      s,
      t,
      spirits.find((k) => actors[k] === m.who)!
    );
  }
  if (m.kind === 'memory') {
    include(s.memories, s.place);
    return read(t, keepsakes(t)[s.place], recollections(t)[s.place], [
      reply(t('Mamine ozveny', 'Mother’s echoes') + ' · ' + s.memories.length + '/6'),
    ]);
  }
  if (m.kind === 'bell') return greatBell(s, t);
  if (m.kind === 'plaque') {
    s.readPlaque = true;
    return read(
      t,
      t('Vytesané do kameňa', 'Carved in stone'),
      t(
        '„Voda nech nesie, priadza nech spojí, vietor nech vráti. Pri prvom mraze nech si každý vezme, čo mu patrí.“ Pod tým detskou rukou niekto dopísal jediné slovo. „Prosím.“',
        '“Let water carry, thread bind, wind bring back. At the first frost, let each reclaim their own.” A child’s hand has added a single word below. “Please.”'
      )
    );
  }
  if (m.kind === 'way') {
    return read(
      t,
      locations(t)[m.to],
      m.requires && s.charm
        ? t('Túto skratku otvorí', 'Open this shortcut with') + ' · ' + notes(t)[m.requires]
        : t(
            'Najprv oslov starú mamu pri rozsvietenej drevenici.',
            'Talk to Grandmother by the lit cottage first.'
          )
    );
  }
  const id = m.spirit;
  if (m.kind === 'trial') {
    if (s.solved.includes(id))
      return read(
        t,
        trials(t)[id],
        s.tones[id]
          ? aftermath(s, t, id)
          : t(
              'Hlas je pripravený. Vráť sa za jeho strážcom.',
              'The voice is ready. Return to its keeper.'
            ) +
              '\n' +
              names(t)[actors[id]]
      );
    return read(
      t,
      trials(t)[id],
      t('Najprv sa tu s niekým porozprávaj.', 'Speak to the keeper here first.') +
        '\n' +
        names(t)[actors[id]]
    );
  }
  const done: Record<Spirit, string> = {
    river: t(
      'Z paprade sa vykľul zlatý kvet. Kvapky rosy odchádzajú po žilkách až k najmenším semienkam v zemi.',
      'A gold flower opens in the fern. Dew follows its veins to the tiniest seeds in the soil.'
    ),
    glade: t(
      'Niť sa sama zavŕtala do plátna. Na zástave sa znovu objavil biely kvietok. Konečne ho vidieť aj z druhej strany brodu.',
      'The thread burrows into the cloth. A white flower reappears on the banner. You can see it from the far bank again.'
    ),
    peak: t(
      'Zvončeky sa rozhojdali. V okne mlyna sa pohla záclona a ktosi ti zamával rukou od múky.',
      'The chimes stir. A curtain flicks back at the mill and someone waves a floury hand.'
    ),
  };
  if (s.gifts.includes(id)) return read(t, results(t)[id], done[id]);
  if (!s.tones[id])
    return read(
      t,
      sites(t)[id],
      t('Tomuto miestu by pomohol jeden z troch hlasov.', 'A voice could help here.') +
        '\n' +
        notes(t)[id] +
        ' · ' +
        locations(t)[id]
    );
  return read(
    t,
    sites(t)[id],
    t('Tento dar môžeš poslať ďalej. Hlas ti zostane.', 'You can pass the gift on and keep the voice.'),
    [
      reply(skills(t)[id], () => {
        include(s.gifts, id);
        return read(
          t,
          results(t)[id],
          done[id] +
            '\n' +
            (s.gifts.length === 3
              ? t('Nájdi bieleho jeleňa v Javorine.', 'Find the white stag in Maplewood.')
              : t('Dary pre dolinu', 'Gifts to the valley') + ' · ' + s.gifts.length + '/3')
        );
      }),
      reply(t('Neskôr', 'Later')),
    ]
  );
}

export function aftermath(s: Journey, t: Say, id: Spirit) {
  const soft = s.tones[id] === 'soft';
  if (id === 'river')
    return soft
      ? t(
          'V plytčine sa už ligoce prvý kŕdeľ rybiek. Chlieb bude až na obed.',
          'Minnows glint in the shallows. Bread will have to wait until noon.'
        )
      : t(
          'Mlynár sype do vriec prvú múku. V riečnom ramene čakajú rybky na dážď.',
          'The miller bags the first flour. In the backwater, the minnows wait for rain.'
        );
  if (id === 'glade')
    return soft
      ? t(
          'Po lúke letia mená ako púpavové páperie. Krosná sú zase ľahké.',
          'Names drift across the meadow like dandelion down. The loom feels light again.'
        )
      : t(
          'V plátne sa dajú čítať mená celých rodín. Ruža už tká aj druhý pás.',
          'Whole families can read their names in the cloth. Ruža has started another length.'
        );
  return soft
    ? t(
        'Ovce sa zišli bez jediného zabečania. Za priesmykom ešte hľadajú chodník.',
        'The flock gathers without a bleat. Beyond the pass, travellers still search for a path.'
      )
    : t(
        'Pocestní našli salaš po hlase píšťaly. Jahňatá ich vítajú poriadnym krikom.',
        'The pipes guide travellers to the fold. A chorus of lambs gives them a loud welcome.'
      );
}

export function epilogue(t: Say, id: Ending) {
  const stories: Record<Ending, string> = {
    tower: t(
      'Prvý úder sa rozletí ponad strechy. Pri treťom sa v hmle zjaví mama s prázdnym košíkom. O rok pri prvom mraze stojíte v otvorenej veži spolu. Mlčíte a pozeráte, ako sa nad lesom rodí deň.',
      'The first toll flies over the rooftops. At the third, Mother steps from the mist with an empty basket. At next year’s first frost you stand together in the open tower, watching in silence as the day breaks.'
    ),
    quiet: t(
      'V dedine prvý raz počuť, ako pri svitaní praská ľad. S lampášmi sa vyberiete po mamu. Nájdete ju na polceste a odvtedy už na tomto chodníku nik nechodí sám.',
      'For the first time, Stillford hears the ice cracking at dawn. You carry lanterns into the hills and meet Mother halfway home. From then on no one walks this path alone.'
    ),
    round: t(
      'Jeleň dupne, potok odpovie a napokon sa z Javoriny ozve mamin smiech. Odvtedy si dedina podáva rannú pieseň z ruky do ruky. Keď príde rad na Žofu, požiada ťa o druhý hlas.',
      'A hoof strikes the earth, the brook answers and Mother’s laughter rings out from Maplewood. Stillford passes the morning song from hand to hand. When it’s Žofa’s turn, she asks you to sing harmony.'
    ),
    road: t(
      'Malý zvonček ťa dovedie k mame. Na jar jej priviažeš na košík červenú stuhu a vyberiete sa spolu za hrebeň. V každej dedine zostane po vás nová uspávanka.',
      'Your little bell leads you to Mother. In spring you tie a red ribbon to her basket and cross the ridge together. Every village you visit gains a lullaby.'
    ),
  };
  return stories[id];
}
