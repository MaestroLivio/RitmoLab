const programmes={
  quest:['drum','high','staff','fly'],
  master:['body','detect','echo','crazy'],
  final:['band','drum','hunt','sing'],
};

export const parts={
  drum:'Tamburo',high:'Alto o basso',staff:'Lettura',fly:'Voce',
  body:'Gesti',detect:'Strumenti',echo:'Eco',crazy:'Percussioni',
  band:'Band',hunt:'Bolle',sing:'Canto',
};

export function programme(id,options={}){
  const order=programmes[id];
  if(!order||options.orchestra)return null;
  if(id==='quest'&&options.voiceFirst)return ['drum','high','fly','staff'];
  const custom=options.concertOrder;
  if(id==='final'&&Array.isArray(custom)&&custom.length===order.length&&order.every(k=>custom.includes(k)))
    return [...custom];
  return [...order];
}

export function bandRole(bar,mode){
  if(mode==='alternate')return Math.floor(bar/2)%2?'bass':'solo';
  return mode==='bass'?'bass':'solo';
}

export function nextSection(x,beat){
  if(!x.programme||x.rehearsing||beat<0)return null;
  const index=Math.floor(beat/(2*x.beats))+1;
  const boundary=index*2*x.beats;
  if(boundary>=x.end||boundary-beat>(x.game.id==='master'?x.beats:1))return null;
  return x.programme[index%x.programme.length];
}

export function festivalCue(x,beat){
  if(beat<0||x.rehearsing||!x.programme&&!x.roles)return '';
  if(x.game.id==='final'&&beat>=x.end)return 'Tutti insieme · stop!';
  if(beat>=x.end)return '';
  if(x.game.id==='band'&&x.roles){
    const bar=Math.floor(beat/x.beats);
    const current=x.roles[bar];
    const change=(bar+1)*x.beats-beat<=1&&x.roles[bar+1]&&x.roles[bar+1]!==current;
    return (change?'Tra poco: ':'Suona: ')+((change?x.roles[bar+1]:current)==='bass'?'basso':'solista');
  }
  if(!x.programme)return '';
  const section=Math.floor(beat/(2*x.beats));
  const order=x.programme;
  const current=parts[order[section%order.length]];
  const next=nextSection(x,beat);
  if(next)return `${current} → ${parts[next]}`;
  if(x.game.id==='final'&&x.end-beat<=1)return `${current} → stop`;
  return `${section%order.length+1} · ${current}`;
}
