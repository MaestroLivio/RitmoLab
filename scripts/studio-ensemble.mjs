// Additional players, aligned to the original Live masters at 76 BPM.
import {execFileSync} from 'node:child_process';
import {games,generate} from '../src/gym/music.js';
import {bridgeChanges,chords} from '../src/gym/bridgeScore.js';
const score=name=>JSON.parse(execFileSync(process.execPath,[`scripts/studio-${name}.mjs`],{maxBuffer:2e6}));
const tracks={0:[],1:[],4:[],5:[],6:[],7:[]},cues=[];
let length=0;
const tones={
  I:[48,52,55,60],IV:[53,57,60,65],V:[50,55,59,62],G7:[50,53,55,59],
  C:[48,52,55,62],A:[48,52,55,57],F:[48,52,57,60],E:[48,52,55,60],
  D:[48,52,55,57],G:[48,52,55,62],Am:[48,52,57,60],Dm:[50,53,57,60],
};
function play(file,master,start,bpm,end,style,changes,stops=[],seed=0){
  const scale=76/bpm,offset=length;
  cues.push({file,master,start,offset,bpm,end,stops,style});
  length+=4*Math.ceil((end*scale+4)/4);
  const latin=['son','cha','samba','bossa'].includes(style);
  const brass=['son','cha','Funk'].includes(style),soul=style==='R&B';
  const swing=['Jazz','Blues'].includes(style)&&file!=='piloti/m6';
  const quiet=['piloti/duetto','piloti/bordone','piloti/battito'].includes(file);
  const duo=file==='piloti/duetto';
  for(let t=0;t<end;t+=4){
    const b=t/4,phase=b%4,final=t+4>=end,section=Math.floor(b/4);
    const turn=(seed+b)%4,off=swing?2/3:.5;
    const part=(track,at,len,k,v,up=0)=>{
      const time=t+at;
      if(time>=end||stops.some(([a,z])=>time>=a&&time<z))return;
      const keys=changes.findLast(([a])=>a<=time)[1];
      const pitch=track?keys[k%keys.length]+up:k;
      if(duo&&track&&pitch%12===0)return;
      const cut=Math.min(end-.24,stops.find(([a])=>a>time)?.[0]??end,
        track?changes.find(([a])=>a>time)?.[0]??end:end);
      const duration=Math.min(len,cut-time-.05)*scale;
      if(duration>.04)tracks[track].push({pitch,velocity:v,start_time:offset+time*scale,duration,mute:false});
    };
    const hit=(at,p,v)=>part(0,at,.13,p,v);
    const pair=(tr,at,d,v)=>{part(tr,at,d,0,v);part(tr,at+.016,d,2,v-5)};
    if(quiet){
      if(!duo)part(1,.06,2.95,1,48);
      part(4,off,.68,2,59);
      part(4,2+off,.54,1,final?44:54);
      if(duo||phase===2)part(6,1.52,.46,3,46,12);
      continue;
    }
    if(latin){
      if(style==='bossa'||style==='samba'){
        const soft=style==='bossa';
        for(const a of soft?[.52,1.51,2.52,3.51]:[.26,.51,.76,1.51,1.76,2.26,2.51,2.76,3.51])
          hit(a,soft?87:86,a%1>.7?38:52);
        if(!soft){hit(1,92,76);hit(3,92,70);hit(3.75,88,49)}
        for(const [j,a] of (turn%2?[0,.76,1.51,2.52,3.26]:[0,.51,1.51,2.01,3.51]).entries())
          part(4,a,soft?.48:.23,[0,2,1,3,2][j],j===0?78:62);
        if(phase===1||section===1&&phase===2)pair(1,.12,2.74,58);
        if(phase===2||final)part(6,final?.51:2.51,.64,turn%2?1:2,54,12);
      }else{
        if(style==='son')for(const a of b%2?[1,2]:[0,1.5,3])hit(a,91,62);
        else for(const a of [0,1,2,3,3.5])hit(a,89,a>=3?61:45);
        for(const [a,p,v] of [[.51,88,44],[1,90,58],[2.52,88,48],[3,92,77],[3.5,85,58]])hit(a,p,v);
        if(turn===2){hit(1.75,83,60);hit(2,85,54)}
        for(const [j,a] of [0,.5,1.51,2.51,3.51].entries())part(4,a,.26,[2,1,3,1,2][j],63);
      }
    }else if(style==='Rock'||style==='Blues'){
      pair(5,phase%2?off:.03,phase===2?.69:1.75,74);
      if(!final){pair(5,2+off,.81,64);hit(1,80,54);hit(3,80,63)}
      if(swing&&phase===2)for(const [a,k] of [[1,2],[1+off,1],[2,0]])part(4,a,.39,k,75,12);
      if(style==='Rock'&&section===1)pair(1,.1,2.9,57);
    }else if(style==='Jazz'||style==='Rap'){
      const jazz=style==='Jazz';
      for(const [j,a] of (turn%2?[off,1+off,2.04]:[.03,1+off,2+off]).entries())
        part(6,a,j===2?.69:.29,(turn+3-j)%4,j===0?68:54,12);
      if(jazz&&phase%2)pair(4,.05,1.24,64);
      if(!jazz&&phase!==1)pair(1,.14,2.48,62);
      if(!final)hit(3+off,87,54);
    }else if(style==='Funk'){
      for(const a of [.26,1.51,2.76])pair(5,a,.14,71);
      hit(.76,88,53);hit(2.51,90,62);hit(3.76,85,48);
    }else{
      if(phase===0||section===1||final)pair(1,.08,final?1.31:2.87,soul?59:64);
      if(soul)pair(5,1.52,.86,60);
      else for(const [j,a] of [0,.51,1.52,2.02,2.53,3.52].entries())
        part(4,a,.41,[[0,2,1,3,2,1],[1,3,2,0,1,2]][turn%2][j],j%3?58:73);
      if(phase===1||phase===2){
        part(6,soul?.76:1.5,.51,turn%3,61,12);
        part(6,soul?1.52:2.01,.36,(turn+1)%3,51,12);
        if(!final)hit(3.52,soul?87:79,54);
      }
    }
    if(brass&&(phase===1||phase===2&&section===1||final)){
      const accent=style==='cha'?[0,1.5,2]:style==='son'?[.5,1.5,2.5]:[.75,1.5,2.75];
      for(const [j,a] of accent.entries()){
        if(final&&j>0)break;
        part(7,a,final?.76:j===2?.46:.2,turn%2?[2,1,0][j]:[0,1,2][j],j===0?72:62,12);
      }
    }
  }
}
for(const m of score('latin').cues)
  play('piloti/'+m.id,'Ritmi latini',336+m.offset,m.bpm,m.end,m.id.split('-')[0],
    m.changes.map(([a,c])=>[a,tones[c]]),m.stops,cues.length);
for(const [id,bpm,pos,form,genre] of score('voices').cues){
  const stops=form.length===12?[16,32,48].map(a=>[a-(id.endsWith('3')?1.17:2.34),a]):[];
  play('piloti/'+id,'Voci Studio',336+pos,bpm,form.length*4,genre==='soul'?'R&B':genre==='pop'?'Pop':'Blues',
    [...form].map((c,i)=>[4*i,tones[c]]),stops,cues.length);
}
for(const [id,bpm,pos,bars] of score('pilots').cues)
  play('piloti/'+id,'Piloti Studio',336+pos,bpm,bars.length*4,id==='tamburo'?'Rock':'Pop',
    bars.flatMap((c,i)=>c.split('/').map((v,j)=>[4*i+2*j,tones[v==='G'?'V':v==='F'?'IV':v]])),
    id==='tamburo'?[10,26,38].map(a=>[a,a+1]):[]);
const worlds=score('worlds');
for(const {id,pos,bars,style} of worlds.markers){
  const changes=Array.from({length:bars},(_,i)=>[i*4,worlds.tracks[4]
    .filter(n=>n.start_time>=pos+i*4&&n.start_time<pos+i*4+4).slice(0,4).map(n=>n.pitch)]);
  play('studio/'+id,'Piazza e mondi 76',336+pos,76,bars*4,style,changes,[],cues.length);
}
const x=generate(games.find(g=>g.id==='jump'),3,1,{});
for(const [i,style] of Object.keys(bridgeChanges).entries()){
  const changes=bridgeChanges[style].map((c,b)=>[4*b,chords[c].slice(1)]);
  const stops=[[4,16],...x.events.filter(e=>e.rest&&e.at>=16).map(e=>[e.at,e.at+e.duration])];
  if(style==='Rap')stops.push([28,32]);
  play('ponte-'+style.toLowerCase().replace('&','n')+'-live','Sette stili 76',48*i,76,48,style,
    changes,stops.sort((a,b)=>a[0]-b[0]),i);
}
for(const [track,notes] of Object.entries(tracks)){
  const until=new Map();
  for(const n of notes.sort((a,b)=>a.start_time-b.start_time)){
    if(!Number.isInteger(n.pitch)||until.get(n.pitch)>n.start_time+.0001)
      throw Error(JSON.stringify([track,n,cues.findLast(c=>c.offset<=n.start_time).file]));
    until.set(n.pitch,n.start_time+n.duration);
  }
}
console.log(JSON.stringify({tracks,cues,length}));
