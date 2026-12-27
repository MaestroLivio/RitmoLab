// Original concert-pitch MIDI for the six Live tracks. One silent bar between exports.
import {cues} from '../src/gym/soundtrack.js';
const harmony={
  C:[36,55,60,64,67],F:[29,57,60,64,65],G:[31,55,59,62,65],
  A:[33,55,60,64,69],D:[38,53,60,64,69],E:[40,55,59,62,67],
  B:[35,55,59,62,67],S:[31,55,60,62,67],H:[33,55,57,61,64],
  c:[36,52,58,62,67],f:[29,53,57,60,63],g:[31,53,57,59,62],
  J:[36,52,59,62,67],T:[36,55,60,64,69],R:[38,50,57,62,69],
};
const progressions={
  Pop:['CFGC','ABFC','FSGC','CEFT','AFGC'],
  Funk:['cfcT','cfGc','cDgc','fcgT'],
  'R&B':['FEDA','ADgJ','JEFJ','DAgJ'],
  Jazz:['DgJT','EHDT','JDgT','FDgJ'],
  Blues:['cfgc','fcgc','cfcc','gfcc'],
  Rock:['RFGR','AGFA','CFGC','FGRR'],
  Rap:['AAEA','AFEA','DAEA','AEDA'],
};
const motifs=[[1,3,2,1],[3,1,2,0],[2,1,0,2],[0,2,1,3],[2,3,1,0],[1,0,3,2]];
const tracks={0:[],1:[],4:[],5:[],6:[],7:[]},markers=[];
let pos=0;
const variants={};
for(const [id,style,bars] of cues){
  const v=variants[style]??0;
  variants[style]=v+1;
  const pop=style==='Pop',funk=style==='Funk',rock=style==='Rock',rap=style==='Rap';
  const jazz=style==='Jazz',blues=style==='Blues',soul=style==='R&B';
  const list=progressions[style],shift=[0,2,-2,3,-1,5,0,-3,2,0,3,5][v%12];
  const changes=Array.from({length:bars},(_,i)=>list[(v+Math.floor(i/4))%list.length][i%4]);
  if(bars===1)changes[0]='T';
  if(bars===2)changes.splice(0,2,'g','T');
  if(bars>4)changes.splice(-2,2,'G','T');
  markers.push({id,style,pos,bars,changes:changes.join(''),shift});
  for(let b=0;b<bars;b++){
    const [root,...keys]=harmony[changes[b]];
    const final=b===bars-1, full=b>=bars/2||bars<3;
    const off=jazz||blues?2/3:.5;
    const note=(track,t,d,p,v)=>{
      if(t>=4||final&&t>=2.5)return;
      tracks[track].push({pitch:p+(track?shift:0),start_time:pos+b*4+t,
        duration:Math.min(d,(final?3.5:4)-t),velocity:v,mute:false});
    };
    const chord=(t,d,vel)=>keys.forEach((p,k)=>note(4,t,d,p,vel-2*k));
    const bass=(t,d,p=root,vel=82)=>note(1,t,d,p,vel);
    const hit=(t,p,vel)=>note(0,t,.11,p,vel);
    if(final){
      chord(0,2.4,74);bass(0,1.94);hit(0,36,82);hit(0,42,51);
      if(bars>1){bass(2,.63,root+12,69);hit(2,37,62);}
    }else{
      chord(jazz?off:0,funk||rap ? .35 : soul?1.67:1.28,rock?57:69);
      if(!rap||b%2===0)chord(funk?1.75:jazz?2+off:2,funk ? .2 : .81,62);
      if(soul||funk)chord(3.5,.32,58);
      bass(0,rock ? .5 : jazz||blues ? .84 : funk ? .39 : 1.32);
      if(jazz||blues){
        bass(1,.86,blues?root+7:keys[0]-12,74);
        bass(2,.83,root+(blues?9:7),78);
        bass(3,.83,harmony[changes[b+1]][0]-1,70);
      }else if(rock){
        for(let i=1;i<8;i++)bass(i/2,.38,i===6?root+7:root,i%2?62:84);
      }else{
        bass(1.5,.33,root+7,68);bass(rap?2.75:2,funk ? .32 : 1,root+12,76);
        if(!rap)bass(3.25,.51,root,70);
      }
      if(!jazz)hit(0,36,soul?62:82);
      if(funk||rock||rap)hit(rap?2.75:2,36,74);
      for(let t=0;t<4;t++){
        hit(t,jazz?51:42,t%2?44:54);
        if(full||funk||blues||t%2)hit(t+off,jazz?51:42,36);
        if(t%2)hit(t,jazz||soul?37:38,jazz?39:rock?91:71);
      }
      if(funk||rap)hit(1.75,42,33);
      if(rock||funk){
        for(const t of rock?[0,.5,1.5,2,3,3.5]:[.5,1.25,2.5,3.25])
          for(const pitch of rock?[root+12,root+19,root+24]:keys.slice(1))
            note(5,t,rock ? .36 : .13,pitch,rock?83:69);
      }else if(!rap||b%2===0){
        for(const t of [off,2+off])note(5,t,.27,keys[t<1?1:2]+12,blues?79:59);
      }
    }
    // Call and answer: the lead migrates from FM8 to the flugelhorn.
    const horn=(b+v)%2===1||final;
    const line=motifs[(v+Math.floor(b/2))%motifs.length];
    const times=final?[0,off,1]:rap?[0,1.75]:funk?[.75,1,2.5,3]:soul?[0,1.5,2.75]:[0,off,1+off,3];
    times.forEach((t,i)=>{
      const p=keys[final&&i===2?1:line[i]];
      note(horn?6:7,t,final&&i===2?1.45:Math.min(.72,(times[i+1]??4)-t-.04),p+(horn?0:12),
        (horn?78:60)+(i===0?6:-i*2));
    });
    if(full&&!final&&pop)note(horn?7:6,2.5,.31,keys[3]+(horn?12:0),54);
  }
  pos+=4*(bars+1);
}
for(const notes of Object.values(tracks)){
  notes.sort((a,b)=>a.start_time-b.start_time);
  if(notes.some(n=>!Number.isFinite(n.pitch)||n.duration<=0))throw Error('Invalid score');
  if(new Set(notes.map(n=>`${n.pitch}:${n.start_time}`)).size!==notes.length)throw Error('Unison');
}
console.log(JSON.stringify({tracks,markers,length:pos}));
