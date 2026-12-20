// Testo della risposta. "_" prolunga la vocale, "/" divide una nota lunga
// in attacchi sulla stessa altezza. Le altre parti conservano il loro giro.
const reply = {
  rain: `Rain rain go to Spain Nev- er show your face a- gain
    Nev- er show your face a- gain Rain rain go to Spain _ _`,
  hot: `If/you have/no daugh-/ters Give/them to/your sons
    One a pen- ny two a pen- ny Hot cross buns`,
  fra: `Fra Mar- ti- no cam- pa- na- ro Sve- glia- ti _ sve- glia- ti _
    Suo- _ na _ le _ cam- _ pa- _ ne _ Din din don din din don`,
  row: `Row row row your boat Gent- ly down the stream
    If _ you _ see _ a _ croc- o- dile _ Don’t for- get to scream`,
  cai: `Cai cai ba- lão Cai cai ba- lão A- qui na mi- nha mão
    Não vou lá não vou lá não vou lá Te- nho me- do de a- pa-/nhar`,
  bahia: `Na Ba- hi- a tem tem tem tem/Vou/man-/dar
    bus- car ô bai-/a- na Má- qui- na/de cos-/tu-
    ra E fer- ro de/en-/go-/mar`,
  hei: `Ka whā _ Hei ta- ma tū ta- ma Ka ri- ma Hei ta- ma tū ta- ma
    Ka o- no Hei ta- ma tū ta- ma Hei ta- ma tū ta- ma Hei ta- ma tū ta- ma`,
  wish: `Good ti- dings _ we _ bring _ to you _ and _ your kin _
    We wish you a mer- ry Christ- mas and a hap- py New Year`,
  wishThird: `${'Now bring us some fig- gy pud- ding '.repeat(3)}And _ bring it out here!`,
  wishFourth: `${'We won’t go un- til we get some '.repeat(3)}So _ bring some out here!`,
};

function peixeReply(notes) {
  // Le due frasi iniziali si ripetono; le vocali sulle code restano distese.
  const opening = 'Os pas- to- res des- ta al- dei- a Já me fa- zem zom- ba- ri- a _';
  const tail = notes.filter(n => !n.isRest);
  return `${opening} ${opening} _ _ _
    Por me ve- rem as- _ sim _ _ _ cho- _ ran- _ do _ _ _
    ${tail.slice(tail.findIndex(n => n.lyric === 'Sem')).map(n => n.lyric).join(' ')}`;
}

export function secondVerse(id, notes) {
  if (id === 'epo') return notes.map(n => ({ ...n, lyric: n.lyric === 'tu-' ? 'pa-' : n.lyric }));
  const syllables = (id === 'peixe' ? peixeReply(notes) : reply[id]).trim().split(/\s+/);
  if (notes.filter(n => !n.isRest).length !== syllables.length) throw new Error(`${id}: testo e melodia non allineati`);
  let index = 0;
  const result = notes.flatMap(note => {
    if (note.isRest) return [note];
    const text = syllables[index++].split('/');
    const duration = note.duration / text.length;
    if (!Number.isInteger(duration) || duration < 1) throw new Error(`${id}: durata non valida per ${text}`);
    return text.map((lyric, i) => ({
      ...note, id: `${note.id}-${i}`, lyric, duration, step: note.step + i * duration,
    }));
  });
  return result;
}
