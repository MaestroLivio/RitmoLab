import React,{useEffect,useRef,useState} from 'react';
import {audioEngine as audio} from '../engine/AudioEngine';
import {gameStyles,lessonStyle,lessonCue,worldStyles} from './soundtrack';

// Only one excerpt may be active, even while the next file is decoding.
export default function StudioListen({game,world,level,result,options={},busy=false}){
  const [status,setStatus]=useState('');
  const active=useRef(null);
  const lesson=game?.lesson;
  const style=lesson?lessonStyle(lesson.id):game?gameStyles[game.id]:worldStyles[world];
  const id=lesson?lessonCue(style):game?.id??(world==null?'piazza':`mondo-${world}`);
  const muted=busy||options.quiet||options.mode==='Solo visuale';
  const volume=options.studioVolume??.75;
  function stop(){
    const token=active.current;
    active.current=null;
    token?.source?.stop();
    setStatus('');
  }
  useEffect(()=>{
    // Stop before any other musical control starts, including microphone setup.
    const interrupt=e=>{if(active.current&&!active.current.button.contains(e.target))stop();};
    window.addEventListener('blur',stop);
    document.addEventListener('click',interrupt,true);
    return ()=>{
      window.removeEventListener('blur',stop);
      document.removeEventListener('click',interrupt,true);
      stop();
    };
  },[id,level,result,muted,volume]);
  if(muted)return null;
  async function listen(button,key){
    const same=active.current?.key===key;
    stop();
    if(same)return;
    audio.stopPlayback();
    const token={button,key,run:audio.run};
    active.current=token;
    setStatus(key);
    try{
      audio.init();
      await audio.ctx.resume();
      const response=await fetch(`${import.meta.env.BASE_URL}samples/studio/${key}.mp3`);
      if(!response.ok)throw Error();
      const buffer=await audio.ctx.decodeAudioData(await response.arrayBuffer());
      if(token!==active.current)return;
      if(token.run!==audio.run||document.hidden)return stop();
      const source=audio.ctx.createBufferSource(),gain=audio.ctx.createGain();
      token.source=source;
      source.buffer=buffer;
      gain.gain.value=.32*volume**2;
      source.connect(gain).connect(audio.master);
      audio.voices.add(source);
      source.onended=()=>{
        source.disconnect();gain.disconnect();audio.voices.delete(source);
        if(active.current===token){active.current=null;setStatus('');}
      };
      source.start();
    }catch{
      if(active.current===token){stop();setStatus('error');}
    }
  }
  const control=(key,label)=><button type="button" className="studio-listen" disabled={!volume}
    aria-pressed={status===key} onClick={e=>listen(e.currentTarget,key)}>
    {status===key?'■ Ferma':'♫ Ascolta'} {label}
  </button>;
  if(result)return <div className="gym-tools">
    {control((result.passed??(result.stars>0))?'festa':'saluto','il finale')}
    {control(id,lesson?`lo studio ${style}`:`il tema ${style}`)}
    {status==='error'&&<small role="alert">Musica non disponibile</small>}
  </div>;
  return <>
    {control(id,lesson?`lo studio ${style}`:game?`il tema ${style}`:world==null?'la Piazza':world===4?'il concerto':'il mondo')}
    {status==='error'&&<small role="alert">Musica non disponibile</small>}
  </>;
}
