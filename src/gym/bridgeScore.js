// Concert pitch (C4 = 60). Each voicing is written from the bottom up.
// The bass has its own line, including inversions and pedal points.
export const chords={
  Cadd9:[36,55,60,62,64], 'G/B':[35,55,59,62,67], Am7:[33,55,60,64,69],
  Fmaj7:[29,57,60,64,65], 'C/E':[40,55,60,64,67], Dm7:[38,57,60,62,65],
  Gsus4:[31,55,60,62,67], G7:[31,55,59,62,65], C6:[36,55,60,64,69],
  C9:[36,52,58,62,67], 'F/C':[36,53,57,60,65], F9:[29,51,57,60,67],
  'C9/E':[40,55,58,62,64], Eb9:[39,55,58,61,65], D9:[38,54,57,60,64],
  G9:[31,53,57,59,62], C13:[36,52,58,62,69],
  Dm9:[38,53,60,64,69], Em7:[40,55,59,62,67], Am9:[33,55,59,60,64],
  Cmaj9:[36,52,59,62,67], A7:[33,55,57,61,64], E7:[40,56,59,62,64],
  C7:[36,52,58,60,67], F7:[29,53,57,60,63], 'Am/G':[31,52,57,60,64],
  D5:[38,50,57,62,69], A5:[33,45,52,57,64], C5:[36,48,55,60,67],
  G5:[31,43,50,55,62], F5:[29,41,48,53,60],
};
export const bridgeChanges={
  Pop:['Cadd9','G/B','Am7','Fmaj7','C/E','Dm7','Gsus4','G7','Fmaj7','G/B','Am7','Cadd9'],
  Funk:['C9','F/C','C9','C13','F9','F9','C9/E','C9','Eb9','D9','G9','C6'],
  'R&B':['Fmaj7','Em7','Dm9','G9','Cmaj9','E7','Am9','Am/G','Fmaj7','Em7','Dm9','Cmaj9'],
  Rap:['Am9','Am9','Am/G','Fmaj7','Am9','Am9','Am/G','Em7','Fmaj7','Dm9','E7','Am9'],
  Rock:['D5','C5','G5','D5','F5','G5','A5','A5','D5','F5','G5','D5'],
  Blues:['C7','F7','C7','C7','F7','F7','C7','C7','G7','F7','C7','C9'],
  Jazz:['Dm9','G9','Cmaj9','A7','Dm7','G7','Em7','A7','Dm9','G9','Cmaj9','C6'],
};

// Keep the opening rehearsal and cropped loops faithful to the full score.
export function scoreBridge(x,style,comparison='band'){
  const notes=[],funk=style==='Funk';
  const rests=x.events.filter(e=>e.rest);
  const changes=bridgeChanges[style];
  for(let bar=0;bar<x.end;bar+=4){
    const b=bar/4%12, chord=changes[b];
    const [low,...keys]=chords[chord];
    const shift=x.root-60;
    const add=(part,t,len,midi,velocity)=>{
      const at=bar+t;
      if(at>=x.end)return;
      const restIndex=rests.findIndex(e=>at>=e.at&&at<e.at+e.duration);
      if(restIndex>=0&&(part!=='hat'||restIndex%2===0||at!==rests[restIndex].at))return;
      const next=rests.find(e=>e.at>at);
      const duration=Math.min(len,(next?.at??x.end)-at,bar+4-at,x.end-at);
      const pitch=['hat','rim','tom'].includes(part)?midi:midi+shift;
      notes.push({part,at,duration,pitch,velocity,chord});
    };
    const stack=(part,t,len,voices,v)=>voices.forEach((p,i)=>add(part,t,len,p,v-i*3));
    if(comparison==='bass'){
      // Only articulation changes for the ear-training pair.
      for(const t of [0,2,3])add('bass',t,funk ? .29 : t===0 ? 1.86 : .86,t===2?43:36,82);
      continue;
    }
    if(comparison==='harmony'){
      add('bass',0,1.8,low,76);
      for(const t of [0,2,3])stack('keys',t,t===0?1.8:.78,keys,68);
      continue;
    }
    const last=bar+4>=x.end;
    const answer=(t,len,degree,v)=>add('fm',t,len,keys[degree]+12,v);
    const bass=(t,len,p=low,v=88)=>add('bass',t,len,p,v);
    const guitar=(t,len,v)=>stack('pluck',t,len,keys.slice(1).map(n=>n+12),v);
    const horns=(t,len,v)=>stack('horn',t,len,
      [keys[1],keys[3]===keys[0]+12?keys[2]:keys[3],keys[0]+12],v);
    const fill=b===3||b===7;
    const next=chords[changes[(b+1)%12]][0];
    const kit=(t,p,v)=>add(p===38||p===37?'rim':p===45||p===47?'tom':'hat',t,.11,p,v);
    if(style==='R&B'){
      bass(0,1.42);bass(1.75,.9,low+7,68);bass(3,.64,low+12,74);
      if(!last&&b%2)bass(3.75,.2,next-1,58);
      stack('keys',0,1.42,keys,67);
      stack('keys',1.5,.42,keys.slice(1),54);
      stack('keys',2.75,1.15,keys,62);
      if(b%2){answer(.75,.4,2,52);answer(1.25,.62,3,56);}
      else guitar(1.5,.3,54);
      if(b>=8)horns(3,.72,55);
      for(const t of [0,.5,1,1.75,2,2.5,3,3.5])kit(t,42,t%1?33:51);
      kit(1,37,74);kit(3,37,80);
    }else if(style==='Rap'){
      bass(0,b===7 ? .65 : 1.35,low,96);
      if(b!==7){
        bass(1.5,.37,low,71);bass(2.75,1.09,b%2?low+12:low,88);
        for(const t of [0,.5,1,1.5,2,2.5,3,3.5])kit(t,42,t%1?37:61);
        if(fill||b===10)for(const t of [3.25,3.75])kit(t,42,46);
        kit(1,38,86);kit(3,38,95);
      }
      stack('keys',0,.58,keys,69);
      if(b%2===0){stack('keys',1.75,.22,keys,54);guitar(3,.18,60);}
      if(b%4===0||last){answer(.5,.2,3,64);answer(.75,.47,1,57);}
      if(b>=8&&b!==10)horns(1.5,.26,62);
    }else if(style==='Rock'){
      for(let i=0;i<8;i++){
        const t=i/2;
        if(last&&t>0||fill&&t>=3)break;
        const v=i%2?64:92;
        bass(t,last?3.7:.43,low,v);
        if(b>=4||i%2===0||i===3)stack('pluck',t,last?3.6:.39,keys.slice(0,3),v+6);
        kit(t,i===0&&b%4===0?49:42,v-8);
        if(i===2||i===6)kit(t,38,106);
      }
      if(fill){kit(3,38,92);kit(3.5,47,85);kit(3.75,45,94);}
      if(b>=4)stack('keys',0,1.9,keys.slice(1),56);
      if(b===5||b===9)horns(1,.7,61);
      if(b%4===2){answer(1,.46,2,58);answer(1.5,.4,3,67);answer(3,.7,2,62);}
    }else if(style==='Blues'||style==='Jazz'){
      const jazz=style==='Jazz';
      const line=jazz?[low,keys[0]-12,low+7,next+(low>next?1:-1)]:[low,low+7,low+9,low+7];
      for(let t=0;t<4;t++){
        if(last&&t>0)break;
        bass(t,last?3.8:.87,line[t],t%2?72:85);
        kit(t,jazz&&!rests.some(e=>e.at===bar+t)?51:42,t%2?65:55);
        if(t%2||!jazz)kit(t+2/3,jazz?51:42,39);
        if(t%2)kit(t,jazz?37:38,jazz?46:79);
        if(!jazz)stack('pluck',t,last?3:.48,[low+12,low+19+(t%2?2:0)],82);
      }
      for(const t of last?[0]:jazz?(b%2?[0,1+2/3,3]:[2/3,2,3+2/3]):[1,3])
        stack('keys',t,last?3:.31,keys,66);
      if(last){horns(0,2.9,71);answer(0,1.4,1,52);}
      else if(b%2===0){
        const lead=jazz?[keys[2],keys[3],keys[1]]:[low+27,low+28,low+31];
        lead.forEach((p,i)=>add('horn',[0,2/3,1][i],[.59,.28,.84][i],p,71+i*4));
      }else{
        if(jazz)guitar(1,.26,55);
        answer(2+2/3,.27,2,55);answer(3,.68,1,62);
      }
    }else if(funk){
      bass(0,.41,low,101);
      if(b%2===0)bass(.75,.16,low+12,66);
      bass(1.5,.31,keys[0]-12,79);
      if(b!==1)bass(2.25,.21,low+12,83);
      bass(3,last ? .91 : .32,low,93);
      if(!last&&b%2===0)bass(3.75,.17,chords[changes[b+1]][0]-1,65);
      stack('keys',0,.32,keys,72);
      if(b%2)stack('keys',1.75,.16,keys.slice(1),56);
      if(!last)stack('keys',3.5,.19,keys,62);
      guitar(.5,.12,86);
      if(b>0)guitar(1.25,.1,64);
      guitar(2.5,.16,84);
      if(b%2&&!last)guitar(3.25,.1,62);
      if([2,3,6,7,10].includes(b))horns(3,.34,81);
      if(b===4||b===8||b===9)horns(.75,.43,77);
      if([1,5,7,9].includes(b)){
        answer(.75,.18,2,55);answer(1,.31,1,65);
      }
      if(last){horns(3,.73,89);stack('keys',3,.88,keys,82);}
    }else{
      bass(0,1.84,low,88);
      bass(2,.8,keys[0]-12,74);
      bass(3,last ? .93 : .72,low,82);
      if([3,5,7].includes(b))bass(3.75,.2,chords[changes[b+1]][0]-1,56);
      stack('keys',0,1.91,keys,72);
      stack('keys',2,1.72,keys,66);
      if(rests.some(e=>e.at===bar+2))stack('keys',3,.78,keys,62);
      if(b>0&&!last){
        add('pluck',.5,.38,keys[1]+12,61);
        add('pluck',1.5,.4,keys[2]+12,56);
        add('pluck',2.5,.4,keys[3]+12,72);
        add('pluck',3.5,.35,keys[2]+12,58);
      }
      if([1,3,5,7,9].includes(b)){
        answer(1,.46,1,52);answer(1.5,.43,2,56);answer(3,.8,3,61);
      }
      if(b>=8){horns(0,1.56,58);if(last)horns(3,.8,66);}
      if(last)answer(3,.85,1,62);
    }
    if(!funk&&style!=='Pop')continue;
    for(let i=0;i<8;i++){
      if(last&&i===7)break;
      add('hat',i/2,.095,i===7&&b%4===3?46:42,(i%2?42:62)+(i%4===0?6:0));
      if(funk&&[1,5].includes(i))add('hat',i/2+.25,.065,42,30);
    }
    for(const t of [1,3])add('rim',t,.16,b<4&&!funk?37:38,t===1?73:84);
    if(funk&&!last)add('rim',2.75,.09,38,33);
    if([3,7].includes(b)){
      add('tom',3.5,.18,47,63);
      add('tom',3.75,.19,45,79);
    }
  }
  return notes.sort((a,b)=>a.at-b.at);
}
