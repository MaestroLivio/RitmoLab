import React,{useState} from 'react';
import {canVibrate,preferences,saveFeedback,vibrate} from '../gym/feedback';

export function usePadSettings(){
  const [options,set]=useState(preferences);
  React.useEffect(()=>{
    const refresh=()=>set(preferences());
    window.addEventListener('ritmolab-pad-settings',refresh);
    return ()=>window.removeEventListener('ritmolab-pad-settings',refresh);
  },[]);
  return options;
}

export default function PadSettings(){
  const o=usePadSettings();
  const [message,notify]=useState('');
  const update=(name,value)=>{
    const next={...o,[name]:value};
    if(name==='vibration'&&!value)vibrate(0);
    try{saveFeedback(next);window.dispatchEvent(new Event('ritmolab-pad-settings'));notify('');}
    catch{notify('Preferenza non salvata. Controlla lo spazio disponibile.');}
  };
  const check=(name,title)=><label><input type="checkbox" checked={o[name]}
    onChange={e=>update(name,e.target.checked)}/> {title}</label>;
  return <fieldset className="pad-settings">
    <legend>Risposta dei tasti · giochi e lezioni</legend>
    <label>Effetto visivo <select value={o.visual} onChange={e=>update('visual',e.target.value)}>
      {['Discreta','Normale','Potenziata'].map(v=><option key={v}>{v}</option>)}
    </select></label>
    {canVibrate()?<>
      {check('vibration','Vibrazione')}
      {o.vibration&&<>
        {check('press','Pressione')}{check('correct','Risposta corretta in Palestra')}
        {check('error','Errore in Palestra')}{check('prize','Premio in Palestra')}
        <button type="button" onClick={()=>notify(vibrate([20,60,20])?
          'Senti due impulsi? Se non li senti, usa il riscontro visivo.':'Vibrazione non disponibile qui.')}>Prova vibrazione</button>
        <small>La vibrazione si ferma con il microfono attivo e durante le dimostrazioni.</small>
      </>}
    </>:<span>Vibrazione non disponibile qui.</span>}
    <span role="status">{message}</span>
  </fieldset>;
}
