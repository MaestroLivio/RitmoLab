// Original accompaniments. A four-bar phrase ends early for the singer's breath.
const chords={
  C:[36,43,48,52,55], A:[33,43,48,52,57], F:[29,45,48,52,55],
  E:[40,43,48,52,55], D:[38,45,48,52,55], G:[31,43,48,52,55],
};
const plans=[
  ['fly-1',72,'CEFACAFGFEGC','soul'],
  ['fly-2',76,'AFECDAFGFAGC','soul'],
  ['fly-3',76,'CEFADEFGAFGC','soul'],
  ['sing-1',72,'CAFGFEGCDAFC','pop'],
  ['sing-2',76,'FECGCAFEADGC','pop'],
  ['sing-3',76,'CAFGEAFGDEGC','pop'],
  ['m3',80,'CEFC','pop'],['m4',80,'AFGC','soul'],
  ['m5',80,'CFGC','blues'],['m6',80,'CAFC','blues'],['m7',80,'DFGC','pop'],
];
let offset=0;
const tracks={0:[],1:[],4:[],5:[],6:[],7:[]},cues=[];
for(const [id,bpm,form,style] of plans){
  const scale=76/bpm,soul=style==='soul',blues=style==='blues';
  cues.push([id,bpm,offset,form,style]);
  [...form].forEach((symbol,i)=>{
    const [root,...keys]=chords[symbol],last=i===form.length-1,closing=i%4===3;
    const end=closing&&form.length===12?(id.endsWith('3')?2.8:1.62):last?3.62:3.98;
    function note(track,t,len,pitch,velocity){
      if(t>=end)return;
      tracks[track].push({pitch,velocity,start_time:offset+(i*4+t)*scale,duration:Math.min(len,end-t)*scale,mute:false});
    }
    const rich=i>=4&&i<8||id==='m7';
    const off=blues&&id!=='m6'?2/3:.5;
    note(1,0,closing?end-.08:soul?1.36:.9,root,79);
    if(!closing){
      note(1,1+off,.28,root+7,60);
      note(1,soul?2.25:2,.68,root+(blues&&symbol!=='A'?9:12),73);
      if(rich||blues)note(1,3+off,.22,root,61);
    }
    keys.forEach((p,k)=>{
      note(4,.011*k,closing?end-.09:soul?1.7:1.32,p,67-k*3);
      if(!closing)note(4,(soul?2.5:2)+.009*k,soul ? .9 : .54,p,58-k*2);
    });
    if(!closing){
      for(const t of soul?[.75,1.5,3.25]:[off,1+off,2+off,3+off])
        note(5,t,blues ? .27 : .16,keys[t<2?1:3],t<2?62:54);
      if(rich||i%4===2)note(i%2?7:6,2.75,.95,keys[3],i%2?42:60);
    }
    for(let b=0;b<4;b++){
      if(b%2)note(0,b,.1,soul||blues?37:38,soul?49:61);
      if(b===0||!soul&&b===2)note(0,b,.12,36,soul?61:71);
      if(!closing){
        note(0,b+off,.1,42,37+b);
        if(rich)note(0,b,.09,42,43);
      }
    }
  });
  offset+=4*Math.ceil((form.length*4*scale+3)/4);
}
for(const notes of Object.values(tracks))notes.sort((a,b)=>a.start_time-b.start_time);
console.log(JSON.stringify({tracks,cues,length:offset}));
