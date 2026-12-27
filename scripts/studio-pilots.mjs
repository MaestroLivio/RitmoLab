// The parent Live Set runs at 76. Scale MIDI positions, never the recorded audio.
const tracks={0:[],1:[],4:[],5:[],6:[],7:[]};
const cues=[
  ['do-mi',80,0,['C','Am','F','C']],
  ['battito',75,20,['C','F/C','F/C','G/C']],
  ['bordone',85,44,['C','Am','F','C']],
  ['duetto',85,64,['C','Am','F','C']],
  ['tamburo',76,84,['Am','F','C','G','Am','F','Dm','G','F','C','G','C']],
];
const chords={C:[36,43,52,55],Am:[33,40,48,55],F:[29,41,48,52],G:[31,41,47,50],Dm:[38,45,53,60]};
for(const [id,bpm,offset,bars] of cues){
  const scale=76/bpm;
  const drum=id==='tamburo',clap=id==='battito',pedal=id==='bordone',duo=id==='duetto';
  const rests=drum?[10,26,38]:[];
  function add(track,t,d,pitch,velocity){
    if(rests.some(r=>t>=r&&t<r+1))return;
    const end=Math.min(t+d,rests.find(r=>r>t)??Infinity,4*bars.length-.28);
    if(end>t)tracks[track].push({pitch,velocity,start_time:offset+t*scale,duration:(end-t)*scale,mute:false});
  }
  bars.forEach((bar,i)=>{
    const t=i*4,last=i===bars.length-1;
    const names=bar.split('/');
    names.forEach((name,j)=>{
      const [root,...voicing]=chords[name],at=t+j*2,len=4/names.length;
      if(!duo)add(1,at,drum?1.32:len-.48,pedal?root+12:root,drum?88:69);
      if(drum||(!last&&!clap&&!pedal&&!duo))add(1,at+2.5,.65,root+7,61);
      for(const [k,p] of voicing.entries()){
        if(duo&&p%12===0)continue;
        add(4,at+.018*k,drum?1.25:len-.31,p+(duo?12:0),63-k*4);
      }
      if(clap)add(5,at+1,.48,voicing[2]+12,58);
    });
    const [root,,third,top]=chords[names[0]];
    if(!clap&&!last){
      add(5,t+(pedal?1.5:.75),.36,top+(duo?12:0),54);
      if(!duo||third%12!==0)add(5,t+2.5,.28,third+(duo?12:0),50);
    }
    if(duo||pedal)add(7,t+1.5,1.14,top+(duo?12:0),42);
    if(drum){
      for(let j=0;j<4;j++){
        if(j%2)add(0,t+j,.14,38,72);
        add(0,t+j+.5,.12,42,45+j*2);
      }
      if(i%2===0){
        add(6,t+.5,.88,top+12,68);
        add(6,t+1.5,.4,third+12,63);
      }else if(!last){
        add(7,t,.64,root+36,54);
        add(7,t+1,.85,top+12,49);
      }
    }
  });
}
for(const notes of Object.values(tracks))notes.sort((a,b)=>a.start_time-b.start_time);
console.log(JSON.stringify({tracks,cues,length:136}));
