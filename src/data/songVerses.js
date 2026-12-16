// Strofe dei canti dei Brani completi e della Performance.
// La prima strofa è quella della partitura; le altre si cantano sulla stessa melodia.
// Ogni voce dichiara la fonte: tradizionale oppure variazione didattica.
export const SONG_VERSES = {
  rain: {
    verses: [
      'Rain, rain, go away,\nCome again another day,\nLittle Johnny wants to play,\nRain, rain, go away.',
      'Rain, rain, go to Spain,\nNever show your face again.',
    ],
    verseSources: ['Filastrocca tradizionale inglese', 'Variante tradizionale britannica'],
    verseNote: 'La prima strofa è quella della partitura. La seconda è una variante tradizionale diffusa nel Regno Unito: cambia il testo, la melodia resta uguale.',
  },
  hot: {
    verses: [
      'Hot cross buns,\nHot cross buns,\nOne a penny, two a penny,\nHot cross buns.',
      'If you have no daughters,\nGive them to your sons.\nOne a penny, two a penny,\nHot cross buns!',
    ],
    verseSources: ['Filastrocca tradizionale (Mother Goose)', 'Continuazione tradizionale (Mother Goose)'],
    verseNote: 'La seconda strofa è la continuazione tradizionale della filastrocca. Ha più sillabe della prima: si canta con calma, allargando le note lunghe.',
  },
  fra: {
    verses: [
      'Fra Martino, Fra Martino,\nCampanaro, campanaro,\nDormi tu, dormi tu,\nDin don dan, din don dan.',
      'Fra Martino campanaro,\nSvegliati, svegliati!\nSuona le campane,\nDin din don, din din don.',
    ],
    verseSources: ['Testo italiano adattato alla partitura', 'Variazione didattica sul testo tradizionale'],
    verseNote: 'La prima strofa segue il testo della partitura. La seconda è una variazione didattica, non un testo tradizionale: usa le parole italiane «suona le campane» e «din din don». La melodia resta uguale.',
  },
  row: {
    verses: [
      'Row, row, row your boat,\nGently down the stream.\nMerrily, merrily, merrily, merrily,\nLife is but a dream.',
      'Row, row, row your boat,\nGently down the stream.\nIf you see a crocodile,\nDon’t forget to scream!',
    ],
    verseSources: ['Canzone tradizionale anglofona', 'Strofa tradizionale aggiunta'],
    verseNote: 'La seconda strofa è una delle strofe tradizionali che si aggiungono al canone. Il testo è quello diffuso in Inghilterra e negli Stati Uniti; la melodia è la stessa.',
  },
  cai: {
    verses: [
      'Cai, cai, balão,\nCai, cai, balão,\nAqui na minha mão.\nNão cai, não, não cai, não, não cai, não,\nCai na rua do sabão.',
      'Cai, cai, balão,\nCai, cai, balão,\nAqui na minha mão.\nNão vou lá, não vou lá, não vou lá,\nTenho medo de apanhar!',
    ],
    verseSources: ['Cantiga tradicional brasileira', 'Seconda parte tradizionale'],
    verseNote: 'La seconda strofa è la seconda parte tradizionale della cantiga, diffusa nelle raccolte di folclore brasiliano. La melodia resta uguale.',
  },
  bahia: {
    verses: [
      'Na Bahia tem, tem, tem, tem,\nNa Bahia tem, ô baiana,\nCoco de vintém.',
      'Na Bahia tem, tem, tem, tem,\nVou mandar buscar, ô baiana,\nMáquina de costura\nE ferro de engomar.',
    ],
    verseSources: ['Cantiga tradicional brasileira', 'Seconda parte tradicional'],
    verseNote: 'La seconda strofa viene dalla raccolta «Cantigas de Roda» del Ministero dell’Istruzione brasiliano (MEC). La tradizione registra «ô maninha»; nella partitura si canta «ô baiana», come nella prima strofa. La melodia resta uguale.',
  },
  epo: {
    verses: [
      'Epo i tai tai e,\nO epo i tai tai e,\nEpo i tai tai,\nEpo i tuki tuki,\nEpo i tuki tuki e.',
      'Epo i tai tai e,\nO epo i tai tai e,\nEpo i tai tai,\nEpo i paki paki,\nEpo i paki paki e.',
    ],
    verseSources: ['Canto tradizionale māori (versione per bambini)', 'Variazione didattica non tradizionale'],
    verseNote: 'La seconda strofa è una variazione didattica creata per la lezione: cambia «tuki tuki» in «paki paki» (battere le mani). Non è un testo tradizionale. La melodia resta uguale.',
  },
  hei: {
    verses: [
      'Ka tahi, hei tama tū tama,\nKa rua, hei tama tū tama,\nKa toru, hei tama tū tama,\nHei tama tū tama, hei tama tū tama.',
      'Ka whā, hei tama tū tama,\nKa rima, hei tama tū tama,\nKa ono, hei tama tū tama,\nHei tama tū tama, hei tama tū tama.',
    ],
    verseSources: ['Gioco cantato tradizionale māori', 'Variazione didattica non tradizionale'],
    verseNote: 'Il testo tradizionale del gioco conta fino a tre. La seconda strofa è una variazione didattica: continua la conta con ka whā (quattro), ka rima (cinque) e ka ono (sei). La melodia resta uguale.',
  },
  peixe: {
    verses: [
      'Como pode o peixe vivo,\nViver fora da água fria?\nComo pode o peixe vivo,\nViver fora da água fria?\nComo poderei viver,\nComo poderei viver,\nSem a tua, sem a tua,\nSem a tua companhia?',
      'Os pastores desta aldeia\nJá me fazem zombaria,\nPor me verem assim chorando\nSem a tua, sem a tua,\nSem a tua companhia.',
    ],
    verseSources: ['Cantiga tradicional brasileira', 'Seconda parte tradizionale'],
    verseNote: 'La seconda strofa è la continuazione tradizionale della cantiga: parla dei pastori e del canto. La melodia resta uguale.',
  },
  wish: {
    verses: [
      'We wish you a merry Christmas,\nWe wish you a merry Christmas,\nWe wish you a merry Christmas\nAnd a happy New Year!',
      'Good tidings we bring to you and your kin;\nWe wish you a merry Christmas\nAnd a happy New Year!',
      'Now bring us some figgy pudding,\nNow bring us some figgy pudding,\nNow bring us some figgy pudding\nAnd bring it out here!',
      'We won’t go until we get some,\nWe won’t go until we get some,\nWe won’t go until we get some,\nSo bring some out here!',
    ],
    verseNote: 'Le quattro strofe sono quelle tradizionali del canto natalizio inglese; la partitura usa la prima strofa.',
  },
  jingle: {
    labels: ['Prima strofa', 'Ritornello'],
    verses: [
      'Dashing through the snow\nIn a one-horse open sleigh,\nO’er the fields we go,\nLaughing all the way.\nBells on bobtails ring,\nMaking spirits bright,\nWhat fun it is to ride and sing\nA sleighing song tonight! Oh!',
      'Jingle bells, jingle bells, jingle all the way!\nOh, what fun it is to ride in a one-horse open sleigh, hey!\nJingle bells, jingle bells, jingle all the way!\nOh, what fun it is to ride in a one-horse open sleigh.',
    ],
    verseSources: ['James Lord Pierpont, 1857', 'James Lord Pierpont, 1857'],
    verseNote: 'Strofa e ritornello con voce e corpo, poi la stessa strofa con voce e Orff. Lo xilofono suona il ritornello con il corpo. Nel finale entrano tutti, compresa la seconda voce.',
  },
};
