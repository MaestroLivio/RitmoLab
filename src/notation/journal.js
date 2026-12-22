import { games } from './catalog.js';
import { REPERTOIRE } from '../data/repertoire.js';

function parse(raw){
  const data=JSON.parse(raw);
  if(data?.version!==1||!Array.isArray(data.entries)||data.entries.length>150||
    !data.entries.every(e=>games.some(g=>g.id===e?.game)&&Object.hasOwn(REPERTOIRE,e.id)&&
      Number.isInteger(e.first)&&e.first>0&&Number.isFinite(e.bpm)&&Number.isFinite(e.at)&&
      typeof e.help==='boolean'&&typeof e.mode==='string'&&typeof e.value==='string'))throw Error('Diario non valido');
  return data.entries;
}

export function journal(key){
  try{return parse(localStorage.getItem(key));}catch{return [];}
}

export function writeJournal(store,key,entries){
  const next=JSON.stringify({version:1,entries});
  parse(next);
  const old=store.getItem(key);
  if(old===next)return;
  if(old!==null){
    let valid=true;
    try{parse(old);}catch{valid=false;}
    if(valid){
      store.setItem(key+'.backup',old);
      if(store.getItem(key+'.backup')!==old)throw Error('Copia non verificata');
    }
  }
  store.setItem(key,next);
  if(store.getItem(key)!==next){
    if(old===null)store.removeItem(key);else store.setItem(key,old);
    throw Error('Scrittura non verificata');
  }
}
