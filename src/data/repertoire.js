const pitches = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO_HIGH'];
const midi = [60, 62, 64, 65, 67, 69, 71, 72];
export const harmony = { C: [60, 64, 67], F: [60, 65, 69], G7: [62, 65, 67, 71], G: [62, 67, 71], Dm: [62, 65, 69], Am:[60,64,69] };

// Keep a common harmony across adjacent pulses whenever the sounding parts allow it.
export function studyChords(notes, pulse, length) {
  const changes = [];
  for (let step=0; step<length; step+=pulse) {
    const sounding=notes.filter(n=>!n.isRest && n.pitch && n.step<step+pulse && n.step+n.duration>step);
    const score=midi=>sounding.reduce((sum,n)=>{
      const overlap=Math.min(step+pulse,n.step+n.duration)-Math.max(step,n.step);
      return sum+(midi.some(m=>m%12===n.midi%12)?overlap*(n.companion?.5:1):0);
    },0);
    const previous=changes.at(-1)?.symbol;
    const symbol=['C','F','G','Am','Dm','G7'].reduce((best,key)=>
      score(harmony[key])>score(harmony[best])?key:best,previous||'C');
    if(symbol!==previous)changes.push({step,symbol,midi:harmony[symbol]});
  }
  return changes;
}

// Degree (0 = rest), sixteenths, syllable, optional reference pitch.
// A suffix on the degree adds an accidental: 7b = Si bemolle, 4# = Fa diesis.
// | marks a bar, / a new karaoke line, ~ continues the previous note.
function song(title, origin, [video, videoGuide], timeSignature, score, chordChanges) {
  let step = 0;
  const notes = [];
  const phraseStarts = [0];
  for (const token of score.trim().split(/\s+/)) {
    if (token === '|') continue;
    if (token === '/') {
      phraseStarts.push(step);
      continue;
    }
    const [degreeToken, length, lyric, referencePitch] = token.split(':');
    const duration = Number(length);
    const accidental = degreeToken.endsWith('b') ? -1 : degreeToken.endsWith('#') ? 1 : 0;
    const degree = Number(degreeToken.replace(/[b#]$/, ''));
    const pitch = pitches[degree - 1];
    if (lyric === '~') notes.at(-1).duration += duration;
    else notes.push({
      id: `melody-${notes.length}`, step, duration, pitch, rowId: pitch || 'SI',
      midi: pitch ? midi[degree - 1] + accidental : undefined,
      accidental, isRest: !pitch, lyric, referencePitch,
      velocity: step % 4 === 0 ? 82 : 73,
    });
    step += duration;
  }
  const dynamics = [{ step: 0, mark: 'mf', label: 'Mezzoforte', velocity: 77 }];
  if (phraseStarts.length >= 3) {
    dynamics.push(
      { step: phraseStarts[1], mark: 'p', label: 'Piano', velocity: 55 },
      { step: phraseStarts.at(-1), mark: 'mf', label: 'Mezzoforte', velocity: 77 },
    );
  }
  return {
    title, origin, timeSignature, notes, phraseStarts, dynamics, totalSteps: step, key: 'C',
    youtubeUrl: `https://www.youtube.com/watch?v=${video}`,
    videoGuide,
    chords: chordChanges.map(([step, symbol]) => ({ step, symbol, midi: harmony[symbol] })),
  };
}

export const REPERTOIRE = {
  twinkle: song('Twinkle, Twinkle, Little Star', 'Melodia francese · Testo inglese', ['yCjJyiqpAuU', 'Segui le frasi in inglese · Super Simple Songs'], '4/4', `
    1:4:Twin- 1:4:kle 5:4:twin- 5:4:kle | 6:4:lit- 6:4:tle 5:8:star |
    / 4:4:How 4:4:I 3:4:won- 3:4:der | 2:4:what 2:4:you 1:8:are |
    / 5:4:Up 5:4:a- 4:4:bove 4:4:the | 3:4:world 3:4:so 2:8:high |
    / 5:4:Like 5:4:a 4:4:dia- 4:4:mond | 3:4:in 3:4:the 2:8:sky |
    / 1:4:Twin- 1:4:kle 5:4:twin- 5:4:kle | 6:4:lit- 6:4:tle 5:8:star |
    / 4:4:How 4:4:I 3:4:won- 3:4:der | 2:4:what 2:4:you 1:8:are
  `, [[0, 'C'], [16, 'F'], [24, 'C'], [32, 'F'], [40, 'C'], [48, 'G7'], [56, 'C'],
    [72, 'F'], [80, 'C'], [88, 'G7'], [96, 'C'], [104, 'F'], [112, 'C'], [120, 'G7'],
    [128, 'C'], [144, 'F'], [152, 'C'], [160, 'F'], [168, 'C'], [176, 'G7'], [184, 'C']]),
  rain: song('Rain, Rain, Go Away', 'Filastrocca inglese · Melodia tradizionale', ['O1cLd7EGAR0', 'Canta e imita i gesti · GiebelMusic'], '4/4', `
    5:4:Rain 3:4:rain 5:2:go 5:2:a- 3:4:way |
    / 5:2:Come 5:2:a- 3:2:gain 6:2:a- 5:2:no- 5:2:ther 3:4:day |
    / 4:2:Lit- 4:2:tle 2:2:John- 2:2:ny 4:2:wants 4:2:to 2:4:play |
    / 5:2:Rain 4:2:rain 3:2:go 2:2:a- 3:2:way 1:2:_ 1:4:_
  `, [[0, 'C'], [32, 'G7'], [48, 'C']]),
  hot: song('Hot Cross Buns', 'Filastrocca inglese · Variante a tre note', ['re3gXNTtwig', 'Ascolta la frase discendente · Super Simple Songs'], '4/4', `
    3:4:Hot 2:4:cross 1:8:buns | 3:4:Hot 2:4:cross 1:8:buns |
    / 1:2:One 1:2:a 1:2:pen- 1:2:ny 2:2:two 2:2:a 2:2:pen- 2:2:ny |
    / 3:4:Hot 2:4:cross 1:8:buns
  `, [[0, 'C'], [4, 'G7'], [8, 'C'], [20, 'G7'], [24, 'C'], [40, 'G7'], [48, 'C'], [52, 'G7'], [56, 'C']]),
  fra: song('Fra Martino', 'Canone francese · Testo italiano', ['qdo8KpJyHSg', 'Canta il testo italiano · CoccoleSonore'], '4/4', `
    1:4:Fra 2:4:Mar- 3:4:ti- 1:4:no | 1:4:Fra 2:4:Mar- 3:4:ti- 1:4:no |
    / 3:4:Cam- 4:4:pa- 5:4:na- 5:4:ro | 3:4:Cam- 4:4:pa- 5:4:na- 5:4:ro |
    / 5:2:Dor- 6:2:_ 5:2:mi 4:2:_ 3:4:tu 1:4:_ |
    5:2:Dor- 6:2:_ 5:2:mi 4:2:_ 3:4:tu 1:4:_ |
    / 1:4:Din 5:4:don:G3 1:8:dan | 1:4:Din 5:4:don:G3 1:8:dan
  `, [[0, 'C']]),
  row: song('Row, Row, Row Your Boat', 'Canone anglofono · 6/8', ['2d_GLxa4_bg', 'Ascolta le entrate del canone · Andrew Helbig'], '6/8', `
    1:6:Row 1:6:row | 1:4:row 2:2:your 3:6:boat |
    / 3:4:Gent- 2:2:ly 3:4:down 4:2:the | 5:12:stream |
    / 8:2:Mer- 8:2:ri- 8:2:ly 5:2:mer- 5:2:ri- 5:2:ly |
    3:2:mer- 3:2:ri- 3:2:ly 1:2:mer- 1:2:ri- 1:2:ly |
    / 5:4:Life 4:2:is 3:4:but 2:2:a | 1:12:dream
  `, [[0, 'C'], [48, 'C'], [72, 'G7'], [78, 'C'], [82, 'G7'], [84, 'C']]),
  cai: song('Cai, cai, balão', 'Canto brasiliano · Portoghese', ['dt-pWoAeIb4', 'Ascolta il testo portoghese · Cantigas de Roda'], '2/4', `
    0:6 5:2:Cai | 5:3:cai 4:1:ba- 3:2:lão 5:2:Cai |
    5:3:cai 4:1:ba- 3:2:lão / 5:2:A- | 6:2:qui 5:2:na 4:2:mi- 3:2:nha |
    2:4:mão 0:2 / 2:1:Não 3:1:cai | 4:2:não 2:1:não 3:1:cai 4:2:não 2:1:não 3:1:cai |
    4:4:não / 5:2:Cai 6:2:na | 5:2:ru- 4:2:a 3:2:do 2:2:sa- | 1:4:bão 0:4
  `, [[0, 'C'], [24, 'F'], [28, 'G7'], [60, 'C'], [62, 'G7'], [64, 'C']]),
  bahia: song('Na Bahia tem', 'Canto brasiliano · Portoghese', ['KsE8odQS_w4', 'Ascolta le ripetizioni del testo · Vera Moraes'], '2/4', `
    1:2:Na 1:2:Ba- 3:2:hi- 3:2:a | 5:8:tem |
    4:4:tem 3:4:tem | 2:8:tem |
    / 6:2:Na 6:2:Ba- 7:2:hi- 6:2:a | 5:1:tem 5:2:ô 3:1:bai- 1:2:a- 1:2:na |
    3:2:co- 3:2:co 2:2:de 2:2:vin- | 1:8:tém
  `, [[0, 'C'], [16, 'F'], [20, 'C'], [24, 'G7'], [32, 'F'], [40, 'C'], [52, 'G7'], [56, 'C']]),
  epo: song('Epo i tai tai e', 'Canto māori · Riduzione didattica', ['pFKRwWsfjno', 'Prova la body percussion · Visual Musical Minds'], '4/4', `
    1:2:E- 1:4:po 1:2:i 1:4:tai 2:4:tai | 3:12:e / 2:4:O |
    1:2:e- 1:4:po 2:2:i 1:4:tai 1:4:tai:A3 | 1:16:e:G3 |
    / 1:2:E- 1:4:po 1:2:i 1:4:tai 2:4:tai |
    3:2:e- 3:4:po 2:2:i 3:2:tu- 2:2:ki 1:2:tu- 3:2:ki |
    / 2:2:E- 2:4:po 1:2:i 2:2:tu- 1:2:ki 1:2:tu-:B3 2:2:ki | 1:16:e
  `, [[0, 'C'], [12, 'G'], [16, 'C'], [28, 'G'], [32, 'F'], [48, 'C'], [76, 'G'], [80, 'C'], [96, 'Dm'], [104, 'G7'], [112, 'C']]),
  hei: song('Hei tama tū tama', 'Gioco cantato māori · Riduzione didattica', ['JUffkW0w__g', 'Osserva il gioco e i gesti · Rotorua Reorua'], '4/4', `
    0:4 3:4:Ka 2:4:ta- 3:4:hi | 1:4:Hei 1:3:ta- 1:1:ma 1:4:tū 1:2:ta- 1:2:ma |
    1:4:~ / 3:4:Ka 2:4:ru- 3:4:a | 1:4:Hei 1:3:ta- 1:1:ma 1:4:tū 1:2:ta- 1:2:ma |
    1:4:~ / 3:4:Ka 2:4:to- 3:4:ru | 1:4:Hei 1:3:ta- 1:1:ma 1:4:tū 1:2:ta- 1:2:ma |
    / 1:4:Hei:B3 1:3:ta-:B3 1:1:ma:B3 1:4:tū:B3 1:3:ta-:B3 1:1:ma:B3 |
    1:4:Hei 1:3:ta- 1:1:ma 1:4:tū 1:2:ta- 1:2:ma | 1:4:~
  `, [[0, 'C']]),
  wish: song('We Wish You a Merry Christmas', 'Canto natalizio inglese · Traditional', ['hNkvV4PR-q0', 'Canta gli auguri con le azioni · Super Simple Songs'], '3/4', `
    0:4 0:4 1:4:We |
    4:4:wish 4:2:you 5:2:a 4:2:mer- 3:2:ry |
    2:4:Christ- 2:4:mas |
    / 2:4:We |
    5:4:wish 5:2:you 6:2:a 5:2:mer- 4:2:ry |
    3:4:Christ- 1:4:mas |
    / 1:4:We |
    6:4:wish 6:2:you 7b:2:a 6:2:mer- 5:2:ry |
    4:4:Christ- 2:4:mas |
    / 1:2:and 1:2:a |
    2:4:hap- 5:4:py 3:4:New |
    4:8:Year! 0:4
  `, [[0, 'C'], [12, 'F'], [24, 'Dm'], [36, 'G7'], [48, 'C'], [60, 'F'], [72, 'Dm'], [80, 'F'], [84, 'G'], [92, 'C'], [96, 'F']]),
  peixe: song('Peixe Vivo', 'Cantiga popolare brasiliana · Portoghese', ['a6rT0x4ZSj4', 'Segui il ritorno della melodia · Palavra Cantada'], '2/4', `
    0:4 3:2:Co- 5:2:mo | 5:2:po- 4:2:de 4:2:o 6:2:pei- | 6:2:xe 5:2:vi- 3:2:vo 5:2:vi- |
    5:2:ver 4:2:fo- 2:2:ra 4:2:da | 4:2:á- 3:2:gua 3:2:fri- 5:2:a |
    / 5:2:Co- 4:2:mo 4:2:po- 6:2:de | 6:2:o 5:2:pei- 3:2:xe 5:2:vi- |
    5:2:vo 4:2:vi- 2:2:ver 3:2:fo- | 1:4:ra 0:2 1:1:da 1:1:á- |
    6:3:gua 7:1:fri- 8:3:a 7:1:_ | 6:2:_ 5:2:_ 0:2 / 1:1:Co- 1:1:mo |
    6:3:po- 7:1:de- 8:3:rei 7:1:_ | 6:2:vi- 5:2:ver 3:2:_ 5:2:_ |
    / 5:2:Co- 4:2:mo 4:2:po- 6:2:de- | 6:2:rei 5:2:vi- 3:2:ver 5:2:_ |
    / 5:2:Sem 4:2:a 2:2:tu- 4:2:a | 4:2:sem 3:2:a 3:2:tu- 5:2:a |
    5:2:sem 4:2:a 4:2:tu- 6:2:a | 6:2:com- 5:2:pa- 3:2:nhi- 5:2:a |
    5:2:_ 4:2:_ 2:2:_ 3:2:_ | 1:4:_ 0:2 / 1:1:Sem 1:1:a |
    6:3:tu- 7:1:a 8:3:_ 7:1:_ | 6:2:_ 5:2:_ 0:2 1:1:sem 1:1:a |
    6:3:tu- 7:1:a 8:3:_ 7:1:_ | 6:2:sem 5:2:a 3:2:tu- 5:2:a |
    5:2:com- 4:2:pa- 4:2:nhi- 6:2:a | / 6:2:_ 5:2:_ 3:2:_ 5:2:_ |
    5:2:_ 4:2:_ 2:2:_ 4:2:_ | 4:2:_ 3:2:_ 3:2:_ 5:2:_ |
    5:2:_ 4:2:_ 4:2:_ 6:2:_ | 6:2:_ 5:2:_ 3:2:_ 5:2:_ |
    5:2:_ 4:2:_ 2:2:_ 3:2:_ | 1:8:_
  `, [[0, 'C'], [8, 'F'], [16, 'C'], [24, 'G7'], [32, 'F'], [36, 'C'], [40, 'F'],
    [48, 'C'], [56, 'G7'], [64, 'C'], [72, 'F'], [82, 'C'], [88, 'F'], [98, 'C'],
    [104, 'F'], [112, 'C'], [120, 'G7'], [128, 'F'], [132, 'C'], [136, 'F'], [144, 'C'],
    [152, 'G7'], [160, 'C'], [168, 'F'], [178, 'C'], [184, 'F'], [194, 'C'], [200, 'F'],
    [208, 'C'], [216, 'G7'], [224, 'F'], [228, 'C'], [232, 'F'], [240, 'C'], [248, 'G7'], [256, 'C']]),
  jingle: song('Jingle Bells', 'Canto natalizio statunitense · James Lord Pierpont, 1857 · Sol3–La4', ['eQ34DSTjsLQ', 'Canta il coro con le campanelle · Super Simple Songs'], '4/4', `
    5:4:Dash-:G3 3:4:ing 2:4:through 1:4:the | 5:12:snow:G3
    / 5:2:In:G3 5:2:a:G3 | 5:4:one:G3 3:4:horse 2:4:o- 1:4:pen | 6:16:sleigh,:A3
    / 6:4:O’er:A3 4:4:the 3:4:fields 2:4:we | 7:16:go,:B3
    / 5:4:Laugh- 5:4:ing 4:4:all 2:4:the | 3:16:way.
    / 5:4:Bells:G3 3:4:on 2:4:bob- 1:4:tails | 5:16:ring,:G3
    / 5:4:Mak-:G3 3:4:ing 2:4:spir- 1:4:its | 6:12:bright,:A3
    / 6:4:What:A3 | 6:4:fun:A3 4:4:it 3:4:is 2:4:to | 5:4:ride 5:4:and 5:4:sing
    / 5:4:A | 6:4:sleigh- 5:4:ing 4:4:song 2:4:to- | 1:12:night! 5:4:Oh!
    / 3:4:Jin- 3:4:gle 3:8:bells |
    3:4:jin- 3:4:gle 3:8:bells |
    3:4:jin- 5:4:gle 1:6:all 2:2:the |
    3:16:way!
    / 4:4:Oh, 4:4:what 4:4:fun 4:4:it |
    4:2:is 3:2:to 3:4:ride 3:4:in 3:4:a |
    3:4:one 2:4:horse 2:4:o- 3:4:pen |
    2:8:sleigh, 5:8:hey! |
    / 3:4:Jin- 3:4:gle 3:8:bells |
    3:4:jin- 3:4:gle 3:8:bells |
    3:4:jin- 5:4:gle 1:6:all 2:2:the |
    3:16:way!
    / 4:4:Oh, 4:4:what 4:4:fun 4:4:it |
    4:2:is 3:2:to 3:4:ride 3:4:in 3:4:a |
    5:4:one 5:4:horse 4:4:o- 2:4:pen |
    1:16:sleigh.
  `, [[0, 'C'], [48, 'F'], [76, 'G7'], [112, 'C'], [176, 'F'], [204, 'G7'], [240, 'C'],
    [256, 'C'], [320, 'F'], [336, 'C'], [356, 'G7'], [384, 'C'],
    [448, 'F'], [464, 'C'], [480, 'G7'], [496, 'C']]),
};
