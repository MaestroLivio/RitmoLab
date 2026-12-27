import {personal,readPersonal} from '../engine/Profile.js';

const key='ritmolab.padFeedback.1';
export const preferences=()=>({
  visual:'Potenziata', vibration:false, press:true, correct:false, error:false, prize:true,
  ...readPersonal(key),
});
export function saveFeedback(options){
  localStorage.setItem(personal(key),JSON.stringify(options));
}
export const canVibrate=()=>typeof globalThis.navigator?.vibrate==='function';
export function vibrate(pattern){
  try{return canVibrate()&&navigator.vibrate(pattern);}
  catch{return false;}
}
export function createFeedback(options,emit=vibrate){
  let last=-Infinity;
  return (event,now=performance.now())=>{
    if(!options.vibration)return;
    if(event==='stop'){
      if(last!==-Infinity)emit(0);
      last=-Infinity;
      return;
    }
    if(!options[event]||now-last<85)return;
    last=now;
    emit({press:14,correct:22,error:32,prize:[22,50,22]}[event]);
  };
}
