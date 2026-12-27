import {brazil,latinIds} from '../src/gym/latin.js';
import {courses,lessonExercise,lessonGame} from '../src/gym/lessons.js';

// Original rhythmic arrangements. Teaching melodies stay in the application.
const tracks={0:[],1:[],4:[],5:[],6:[],7:[]},cues=[];
const harmony={
  C:[36,43,52,55,57],A:[33,43,48,52,55],F:[29,45,48,52,55],
  D:[38,45,48,52,55],E:[40,43,48,52,55],G:[31,43,48,52,55],
  G7:[31,41,47,50,55],V:[31,43,47,50,55],IV:[29,41,45,48,53],I:[36,43,48,52,55],
};
let offset=0;
function write(style,name,bpm,beats,bars,lesson){
  const scale=76/bpm,end=bars*beats,stops=[];
  const id=`${style}-${name}`,vocal=bars===12;
  const bossa=style==='bossa',samba=style==='samba',son=style==='son',cha=style==='cha';
  const form=['CEFADEFGAFGC','FACGCEAFDEGC','CAGFEDAGFEGC','DEGCFAECAFEC'][latinIds.indexOf(style)];
  if(vocal)for(const t of [16,32,48])stops.push([t-(name===3?1.17:2.34),t]);
  if(lesson){
    const x=lessonExercise(lessonGame(lesson));
    if(x.bpm!==bpm||x.beats!==beats||x.end!==end)throw Error(id);
    for(const e of x.events)if(e.rest)stops.push([e.at,e.at+e.duration]);
  }
  const changes=lesson?.chords.map(c=>[c.step/4,({C:'I',G:'V',F:'IV'})[c.symbol]??c.symbol])??
    Array.from({length:bars},(_,i)=>[i*4,form[i+(bars===4?8:0)]]);
  cues.push({id,bpm,offset,end,beats,stops,changes});
  function note(track,t,d,pitch,velocity){
    if(t>=end||stops.some(([a,b])=>t>=a&&t<b))return;
    const stop=stops.find(([a])=>a>t)?.[0]??end;
    const cut=track?changes.find(([at])=>at>t)?.[0]??end:end;
    const duration=Math.min(d,stop-t-.025,cut-t-.018,end-t-.12);
    if(duration>.025)tracks[track].push({pitch,velocity,start_time:offset+t*scale,duration:duration*scale,mute:false});
  }
  // Two-bar son clave, anticipated tumbao, and a separate cha-cha bell.
  for(let t=0;t<end;t+=4){
    const bar=t/4,even=bar%2===0;
    const hit=(at,p,v)=>note(0,t+at,.09,p,v);
    const chord=at=>harmony[changes.filter(([start])=>start<=t+at).at(-1)[1]];
    const bass=(at,d,interval,v)=>note(1,t+at,d,chord(at)[0]+interval,v);
    const stab=(at,d,vel,track=5)=>chord(at).slice(-3).forEach((p,k)=>note(track,t+at,d,p,vel-3*k));
    if(bossa||samba){
      for(const j of [0,2]){
        bass(j,bossa?1.25:.6,0,bossa?80:63);
        bass(j+(bossa?1.5:1),bossa ? .39 : .82,7,bossa?64:85);
        hit(j,36,bossa?55:48);hit(j+1,samba?45:37,samba?71:46);
        if(samba)hit(j+1.75,42,42);
      }
      for(const at of bossa?(even?[0,1.5,2.5]:[.5,1.5,3]):[.25,.75,1.5,2.25,2.75,3.5])
        stab(at,bossa ? .37 : .14,bossa?63:55);
      for(const at of [0,.5,1,1.5,2,2.5,3,3.5])hit(at,42,at%1?43:32);
      if(samba)for(const at of even?[.5,1.75,3]:[.75,2,3.25])hit(at,37,48);
    }else{
      if(son)for(const at of even?[0,1.5,3]:[1,2])hit(at,37,72);
      if(cha)for(const at of [0,1,2,3,3.5])hit(at,51,at>=3?61:46);
      for(const at of [.5,1.5,2.5,3.5])hit(at,42,37);
      for(const at of [1,3,3.5])hit(at,at===1?45:47,at===3?68:49);
      if(!t||cha)bass(0,.84,0,74);
      bass(1.5,.9,7,70);bass(3,cha ? .38 : .93,0,82);
      if(cha)bass(3.5,.34,7,61);
      for(const at of son?[.5,1.5,2,3.5]:[.5,2,3,3.5])stab(at,.21,61,4);
    }
    if(!lesson||lesson.section==='melody'){
      const pad=bossa||samba?4:5;
      stab(0,1.32,54,pad);
      if(t+2<end)stab(2.5,.55,50,pad);
    }
    if(vocal&&bar>=4&&bar<8){
      const part=even?6:7;
      note(part,t+.75,.55,chord(.75)[2],even?56:42);
      note(part,t+1.5,.46,chord(1.5)[1],even?51:40);
    }
  }
  offset+=4*Math.ceil((end*scale+3)/4);
}
for(const style of latinIds){
  for(let n=1;n<=3;n++)write(style,n,n===1?72:76,4,12);
  write(style,'triade',80,4,4);
}
for(const [id,[bpm,beats,bars,style]] of Object.entries(brazil))
  write(style,id.toLowerCase(),bpm,beats,bars,courses.flatMap(c=>c.levels).find(l=>l.id===id));
for(const notes of Object.values(tracks)){
  notes.sort((a,b)=>a.start_time-b.start_time);
  const until=new Map();
  for(const n of notes){
    if(!Number.isFinite(n.pitch)||until.get(n.pitch)>n.start_time+.0001)throw Error(JSON.stringify(n));
    until.set(n.pitch,n.start_time+n.duration);
  }
}
console.log(JSON.stringify({tracks,cues,length:offset}));
