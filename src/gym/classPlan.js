import { games, generate, instruments } from './music.js';
import { courses, lessonExercise, lessonGame } from './lessons.js';
import { personal } from '../engine/Profile.js';
import { games as notationGames } from '../notation/catalog.js';

export const durations={
  5:[1,1,0,1,1,1],10:[1,2,1,3,2,1],15:[2,3,2,4,3,1],
  30:[3,5,5,8,6,3],45:[5,8,6,12,10,4],60:[6,10,8,16,14,6],
};
export const percussion=Object.keys(instruments).slice(13);
export const activities=[
  {id:'ensemble',name:'Orchestra · quattro gruppi',hint:'Entra al segnale e fermati con gli altri.'},
  {id:'invent',name:'Invenzione',hint:'Inventa una battuta. Il gruppo risponde cambiando un solo suono.'},
  {id:'reflect',name:'Chiusura',hint:'Ripeti la frase più difficile. Racconta cosa ti ha aiutato.'},
  ...games,...courses.flatMap(c=>c.levels.filter(l=>l.type==='tap').map(l=>({...lessonGame(l),id:l.id}))),
  ...notationGames.map(g=>({...g,notation:true})),
];
export const activity=id=>activities.find(g=>g.id===id);
export const planKey=personal('ritmolab.regia.v1');
export function template(minutes){
  const steps=['R1','echo','M1','ensemble','invent','reflect'].map((id,i)=>({
    id,minutes:durations[minutes][i],bpm:80,level:1,click:true,seed:127+i,
  })).filter(s=>s.minutes);
  return {version:1,steps,index:0,groups:['clap','claves','tambourine','triangle']};
}

const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function parsePlan(raw){
  const invalid=()=>{throw new Error('Scaletta non valida. Controlla attività, durata e gruppi.');};
  if(typeof raw!=='string'||raw.length>32000)invalid();
  let data;
  try{data=JSON.parse(raw);}catch{invalid();}
  if(data?.version!==1||!Array.isArray(data.steps)||!integer(data.steps.length,1,24)||
    !integer(data.index,0,data.steps.length-1)||!Array.isArray(data.groups)||data.groups.length!==4||
    new Set(data.groups).size!==4||!data.groups.every(id=>percussion.includes(id)))invalid();
  const steps=data.steps.map(s=>{
    if(!activity(s?.id)||!integer(s.minutes,1,60)||!integer(s.bpm,40,160)||
      !integer(s.level,1,20)||!integer(s.seed,1,999999)||typeof s.click!=='boolean')invalid();
    const {id,minutes,bpm,level,seed,click}=s;
    return {id,minutes,bpm,level,seed,click};
  });
  return {version:1,steps,index:data.index,groups:data.groups};
}

export function savePlan(storage,key,plan){
  const raw=JSON.stringify(parsePlan(JSON.stringify(plan)));
  const old=storage.getItem(key);
  if(raw===old)return;
  if(old!==null){
    // Keep the last working copy even if the primary value was damaged.
    let valid=true;
    try{parsePlan(old);}catch{valid=false;}
    if(valid){
      storage.setItem(key+'.backup',old);
      if(storage.getItem(key+'.backup')!==old)throw new Error('Copia non verificata');
    }
  }
  storage.setItem(key,raw);
  if(storage.getItem(key)!==raw){
    if(old===null)storage.removeItem(key);else storage.setItem(key,old);
    throw new Error('Scrittura non verificata');
  }
}

export function classRound(plan,prefs={}){
  const s=plan.steps[plan.index];
  if(['invent','reflect'].includes(s.id)||activity(s.id).notation)return null;
  const orchestra=s.id==='ensemble';
  const game=activity(orchestra?'conduct':s.id);
  const {still,plain,light,noParticles,contrast,upper,keys,keyboard,touch,midi}=prefs;
  const options={still,plain,light,noParticles,contrast,upper,keys,keyboard,touch,midi,
    mode:'Classe',big:true,hide:true,noCombo:true,groups:plan.groups,orchestra,
    click:s.click,bpm:s.bpm,window:0};
  const exercise=game.lesson?lessonExercise(lessonGame(game.lesson),options):generate(game,s.level,s.seed,options);
  return {exercise,options};
}
