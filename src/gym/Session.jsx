import React, { useEffect, useRef, useState } from 'react';
import { audioEngine as audio } from '../engine/AudioEngine';
import { midiManager } from '../engine/MidiManager';
import { soundForMidiNote } from '../engine/PercussionMidi';
import { pitchDetector } from '../engine/PitchDetector';
import { award, Clock, inTargetOctave, judge, nearest, pitchOf, report, responseWindows, schedule, smoothVoice, sound, voiceResult } from './performance';
import { clamp, games, nameOf } from './music';
import { Scene, ink, MiniNote, symbol } from './Scene';
import TempoControl from '../components/TempoControl';

const isWaiting=o=>['Passo dopo passo','Zen'].includes(o.mode)||o.single;
const next=r=>r.notes.find(e=>!e.result&&!e.skip)??r.notes.at(-1);
function resetTransport(r,x,o,beat) {
  const first=beat-x.beats;
  r.clock=new Clock(r.bpm,audio.ctx.currentTime+.1,first);
  r.resume=beat;
  r.tick=first;
  r.cue=x.cues.filter(c=>c.at<beat-(beat===0?1:0)).length;
  r.guide=x.events.filter(e=>e.at<beat).length;
  r.waitAt=isWaiting(o)&&!o.demo&&!o.orchestra&&!next(r).result?next(r).at:Infinity;
  r.wait=false;
  r.paused=false;
  r.display=first;
  r.trail=[];
  r.pitch=null;
  r.sungPitch=null;
  r.guidance=null;
  r.hold=null;
}
function waitNext(r,x,o){
  if(!r.wait)return;
  const e=next(r);
  r.waitAt=e.result?Infinity:e.at;
  r.clock=new Clock(r.bpm,audio.ctx.currentTime,r.display);
  r.wait=false;
}
const ready=(r,x)=>r.display<r.resume?`Conta · ${Math.min(x.beats,Math.ceil(r.resume-r.display))}`:
  next(r).at-r.display>=x.beats-.05?'Ascolta…':r.flash&&r.display-r.flashAt<1?r.flash:
    next(r).vocal?r.guidance||'Canta o suona':nameOfAction(next(r));
function nameOfAction(e){
  if(e.family)return 'Quale famiglia?';
  if(e.transpose)return 'Un grado sopra ↑';
  if(e.kind==='duel'&&e.free)return 'Inventa una risposta';
  return ({high:'Sale o scende?',hunt:'Trova la nota',detect:'Chi suona?',twins:'Confronta',compose:'Scegli un suono',train:'Completa',jump:'Salta!'})[e.kind]||'A tempo!';
}

export default function Session({exercise:x,options:o,mic,onEnd,onExit}){
  const [r]=useState(()=>({
    notes:x.events.filter(e=>!e.rest),score:0,combo:0,best:0,energy:0,flashAt:-10,
    bpm:x.bpm,stage:x.stage,superAt:Infinity,display:-x.beats,loading:true,
    mic,trail:[],pitch:null,scan:0,team:[0,0],cleared:0,history:[],enabled:new Set(),
  }));
  const [,paint]=useState(0);
  const draw=()=>paint(i=>i+1);
  const root=useRef(null);
  const overlay=useRef(null);
  const current=next(r);
  const keys=current.keys;
  const mapping=o.keys||'asdfghjklqwerty';
  const automatic=o.demo||o.mode==='Classe'&&o.orchestra;
  useEffect(()=>{
    (r.paused?overlay:root).current?.focus({preventScroll:true});
  },[r.paused]);
  const pause=()=>{
    if(r.loading||r.paused||r.finished)return;
    r.paused=true;
    audio.releaseMidiKeys();
    audio.stopPlayback();
    draw();
  };
  const resume=async (repeat=false)=>{
    await audio.prepare();
    const bar=clamp(Math.floor(r.display/x.beats)*x.beats,0,x.end-x.beats);
    if(repeat){
      for(const e of r.notes)if(e.at>=bar){delete e.result;delete e.skip;delete e.samples;delete e.stations;}
      r.score=0;r.combo=0;r.best=0;r.energy=0;r.superAt=Infinity;r.cleared=0;r.history=[];r.team=[0,0];
      for(const e of r.notes)if(e.result){
        const result=e.result;delete e.result;award(r,e,result,x.beats);
        if(result.grade)r.cleared++;
        if(o.stations)e.stations?.forEach((value,i)=>{if(value.grade)r.team[i]++;});
        else if(result.grade)r.team[Math.floor(e.at/x.beats)%2]++;
      }
    }
    resetTransport(r,x,o,bar);
    draw();
  };
  function finish(e,result){
    if(e.result)return;
    award(r,e,result,x.beats);
    if(result.grade){
      r.cleared++;
      r.history.push(result.key??e.target);
      if(r.history.length>8)r.history.shift();
      if(!o.stations)r.team[Math.floor(e.at/x.beats)%2]++;
      if(e.kind==='high')r.altitude=e.keys.indexOf(e.target)-1;
      if(o.mode!=='Solo visuale'&&!o.quiet&&r.combo%5===0){
        const pitch=typeof e.target==='number'?e.target:x.root;
        sound(audio,pitch,audio.ctx.currentTime,.25,'glockenspiel',.21);
        if(r.combo%30===0)sound(audio,pitch+12,audio.ctx.currentTime+r.clock.period/2,.27,'glockenspiel',.18);
      }
    }
    waitNext(r,x,o);
  }
  function hit(key,source='touch',time,release=false,station=0){
    if(r.paused||r.loading||r.finished||automatic)return;
    const now=audio.audibleTime(time);
    const beat=r.wait?r.display:r.clock.beat(now,o[source]||0);
    if(release){
      if(r.hold&&r.hold.key===key){
        const {event,result}=r.hold;
        if(beat-event.at<event.duration*.66)Object.assign(result,{grade:0,correct:false,hint:'Tieni più a lungo'});
        finish(event,result);r.hold=null;
      }
      return;
    }
    const e=r.wait?next(r):nearest(r.notes,beat,r.clock.period,key);
    if(source==='mic'&&e)key=e.target;
    if(o.mode!=='Solo visuale'&&source!=='mic'&&!(source==='midi'&&typeof key==='number')){
      const tone=key==='Salta'?'kick':key===e?.target?e.midi??key:key;
      sound(audio,tone,audio.ctx.currentTime,Math.min(1.3,(e?.duration||.5)*r.clock.period),e?.sound||x.instrument,e?.accent?.62:.44);
    }
    if(isWaiting(o)&&!r.wait||beat<r.resume-.45||r.hold)return;
    const silence=x.events.find(n=>n.rest&&beat>=n.at&&beat<n.at+n.duration);
    if(silence&&(!e||Math.abs(beat-e.at)*r.clock.period*1000>x.windows[2])){
      silence.played=true;r.flash='Pausa · mani ferme';r.flashAt=beat;r.combo=0;draw();return;
    }
    if(!e||e.at<r.resume)return;
    const delta=(beat-e.at)*r.clock.period*1000;
    if(!r.wait&&Math.abs(delta)>e.gap*r.clock.period*500)return;
    const result=judge(e,key,delta,responseWindows(e,r.clock.period,x.windows),r.wait);
    if(o.stations){
      e.stations??=[];
      if(e.stations[station])return;
      e.stations[station]=result;
      if(result.grade)r.team[station]++;
      if(!e.stations[1-station]){r.flash='Anche tu!';r.flashAt=e.at;draw();return;}
      const other=e.stations[1-station];
      if(other.grade<result.grade)Object.assign(result,other);
      finish(e,result);draw();return;
    }
    if(r.wait&&e.attempted){
      result.correct=false;
      result.grade=result.grade?1:0;
    }
    if(!result.grade&&r.wait){e.attempted=true;r.flash=`Prova ${nameOf(e.target)}`;r.flashAt=e.at;draw();return;}
    if(e.hold&&!r.wait&&result.correct){r.hold={event:e,result,key};return;}
    if(e.kind==='train'&&result.correct&&o.mode!=='Solo visuale'){
      for(let j=0;j<e.beats-e.missing-.01;j++)sound(audio,'claves',audio.ctx.currentTime+j*.12);
      sound(audio,'triangle',audio.ctx.currentTime+(e.beats-e.missing)*.12);
    }
    finish(e,result);
    draw();
  }
  useEffect(()=>{
    let disposed=false,frame,last=0;
    const offset=o.visual||0;
    const loop=ms=>{
      if(disposed||r.finished)return;
      frame=requestAnimationFrame(loop);
      if(r.paused||r.loading)return;
      if(!r.wait)schedule(audio,x,r,o);
      const now=audio.audibleTime();
      const beat=r.clock.beat(now);
      if(r.loopBar!=null&&r.clock.beat(audio.ctx.currentTime+.12)>=r.loopBar+x.beats){
        const from=r.loopBar;
        const boundary=r.clock.at(from+x.beats);
        resetTransport(r,x,o,from);
        r.clock=new Clock(r.bpm,boundary,from);
        r.tick=from;
        r.display=r.clock.beat(now,offset);
        for(const e of r.notes)if(e.at>=from)delete e.skip;
        schedule(audio,x,r,o);
        return;
      }
      if(beat>=r.waitAt){r.wait=true;r.display=r.waitAt;}
      if(!r.wait)r.display=r.clock.beat(now,offset);
      r.scan=Math.floor(now/.9)%next(r).keys.length;
      if(!r.wait){
        if(r.hold&&beat>=r.hold.event.at+r.hold.event.duration*.8){
          finish(r.hold.event,r.hold.result);r.hold=null;
        }
        for(const e of r.notes){
          if(e.at>beat)break;
          if(e.result||e.skip||r.hold?.event===e)continue;
          if(automatic){e.skip=true;continue;}
          const singing=e.vocal&&r.mic;
          const late=Math.max(.42,(o.touch||0)/1000+.25,(o.keyboard||0)/1000+.25,(o.mic||0)/1000+.25,(o.midi||0)/1000+.25);
          if(beat<e.at+(singing?e.duration+(o.mic||0)/1000/r.clock.period:late/r.clock.period))continue;
          if(singing){
            finish(e,voiceResult(e.samples||[],x.cents));
          } else finish(e,{correct:false,grade:0,hint:'Riprova!'});
        }
        if(beat>=x.end+1.25){
          r.finished=true;
          onEnd({...report(r,x),team:r.team},{...x,bpm:r.bpm});
          return;
        }
      }
      if(ms-last>=(o.light?32:15)){draw();last=ms;}
    };
    const keyboard=(event)=>{
      if(event.key==='Tab'&&event.type==='keydown'){
        const area=r.paused?overlay.current:root.current;
        const items=area?.querySelectorAll('button:enabled,select:enabled');
        if(!items?.length)return;
        if(!area.contains(event.target)||event.target===area||
          event.target===(event.shiftKey?items[0]:items[items.length-1])){
          event.preventDefault();
          items[event.shiftKey?items.length-1:0].focus();
        }
        return;
      }
      if(event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.target?.tagName==='SELECT')return;
      if(event.key==='Escape'){pause();return;}
      if(event.key===' '&&event.target.tagName==='BUTTON'&&!o.single)return;
      const items=next(r).keys;
      const index=event.key===' '?(o.single?r.scan:0):mapping.indexOf(event.key.toLowerCase());
      if(items[index]==null||r.paused)return;
      event.preventDefault();
      hit(items[index],'keyboard',event.timeStamp,event.type==='keyup');
    };
    const percussionMic=x.micMode?x.micMode==='percussion':x.game.world===2;
    const midi=midiManager.onEvent(e=>{
      if(e.type==='off')audio.releaseMidiKey(e.key);
      const {keys}=next(r);
      const key=typeof keys[0]==='number'?e.midiNote:soundForMidiNote(e.midiNote);
      if(typeof key==='number'&&e.type==='on'&&!r.loading&&!r.paused&&!r.finished&&!automatic&&o.mode!=='Solo visuale')
        audio.playMidiKey(e);
      if(key!=null)hit(key,'midi',e.timestamp,e.type==='off');
    });
    const attacks=pitchDetector.subscribeHits(e=>{if(r.mic&&percussionMic)hit(null,'mic',e.at);});
    const listen=pitchDetector.subscribe(p=>{
      if(!r.mic||r.loading||r.paused||percussionMic)return;
      r.sungPitch=smoothVoice(r.sungPitch,pitchOf(p));
      const e=next(r);
      if(r.sungPitch==null||!e.vocal){
        r.pitch=null;
        r.trail.length=0;
        r.guidance='Canta o usa i tasti';
        return;
      }
      const beat=r.wait?r.display:r.clock.beat(audio.audibleTime(),o.mic||0);
      const progress=r.wait?1:(beat-e.at)/e.duration;
      const goal=e.target+((e.to??e.target)-e.target)*clamp(progress,0,1);
      r.pitch=inTargetOctave(r.sungPitch,goal);
      r.trail.push([beat,r.pitch]);if(r.trail.length>36)r.trail.shift();
      if(e.result||isWaiting(o)&&!r.wait)return;
      if(progress<.1||progress>1)return;
      r.guidance=Math.abs(r.pitch-goal)*100<=(x.cents||180)?'Mantieni':r.pitch>goal?'Scendi ↓':'Sali ↑';
      if(r.wait){
        if(r.guidance==='Mantieni')finish(e,{correct:true,grade:3,hint:'Bene!'});
      } else (e.samples??=[]).push({progress,goal,midi:r.sungPitch});
    });
    const hide=()=>{if(document.hidden)pause();};
    document.addEventListener('visibilitychange',hide);
    window.addEventListener('blur',pause);
    window.addEventListener('keydown',keyboard);
    window.addEventListener('keyup',keyboard);
    audio.prepare().then(()=>{
      if(disposed)return;
      resetTransport(r,x,o,0);
      r.loading=false;
      frame=requestAnimationFrame(loop);
    }).catch(()=>{if(!disposed){r.error=true;draw();}});
    return ()=>{
      disposed=true;cancelAnimationFrame(frame);audio.stopPlayback();audio.releaseMidiKeys();midi();listen();attacks();
      document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',pause);
      window.removeEventListener('keydown',keyboard);window.removeEventListener('keyup',keyboard);
    };
  },[]);
  const lim=o.mode==='Classe';
  const message=r.loading?'Preparo i suoni…':ready(r,x);
  const change=x.game.id!==current.kind?games.find(g=>g.id===current.kind)?.name:'';
  return <section ref={root} role="dialog" aria-modal="true" tabIndex={-1} className={`gym-play ${lim?'gym-lim':''}`} aria-label={x.game.name}>
    <header>
      <button onClick={onExit}>Esci</button>
      <strong>{change||x.game.name}</strong>
      {!o.hide&&o.mode!=='Zen'&&!automatic&&<b>★ {r.score} {!o.noCombo&&`×${r.combo}`}</b>}
      {!o.simple&&<select aria-label="Notazione" value={r.stage} onChange={e=>{r.stage=+e.target.value;draw();}}>
        {[1,2,3,4,5,6,7,8].map(i=><option key={i} value={i}>♪ {i}</option>)}
      </select>}
      <button onClick={pause}>Pausa</button>
    </header>
    {!o.hide&&!o.simple&&o.mode!=='Zen'&&<progress max={20} value={r.energy} aria-label="Energia musicale"/>}
    <Scene exercise={x} run={r} options={o} current={current}/>
    <div className="gym-call" role="status">{r.error?'Audio non disponibile. Riapri il gioco.':message}
      {o.demo&&r.display>=0&&` · ${nameOf(current.target)}`}
      {o.teams&&` · Squadra ${Math.floor(Math.max(0,r.display)/x.beats)%2+1}`}
      {r.wait&&o.mode!=='Solo visuale'&&<button onClick={()=>{
        const start=Math.floor(current.at/x.beats)*x.beats;
        const from=x.phrase&&current.kind==='echo'?0:['echo','answer','bridge','build','duel'].includes(current.kind)?start-x.beats:start;
        const phrase=x.cues.filter(c=>c.at>=from&&c.at<=current.at);
        if(!phrase.length)sound(audio,current.target,audio.ctx.currentTime,.5,current.sound);
        for(const c of phrase)
          sound(audio,c.key,audio.ctx.currentTime+(c.at-from)*r.clock.period,c.duration*r.clock.period,c.sound,c.volume);
      }}>Riascolta</button>}
    </div>
    <div className="gym-stations">
    {(o.stations?[0,1]:[0]).map(station=><div className="gym-pads" key={station}>
      {o.stations&&<b>{station+1} · ★ {r.team[station]}</b>}
      {keys.map((key,i)=><button key={key} style={{'--ink':ink(key)}} aria-label={o.orchestra?`Gruppo ${i+1} · ${nameOf(key)}`:nameOf(key)}
        aria-pressed={o.orchestra?r.enabled.has(key):undefined}
        className={o.single&&i===r.scan||o.orchestra&&r.enabled.has(key)||o.demo&&key===current.target?'chosen':''}
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);if(!automatic)hit(key,'touch',e.timeStamp,false,station);}}
        onPointerUp={e=>hit(key,'touch',e.timeStamp,true)}
        onClick={e=>{if(o.orchestra){
          if(r.enabled.has(key))r.enabled.delete(key);else r.enabled.add(key);
          draw();
        }else if(!e.detail)hit(key,'touch',e.timeStamp,false,station);}}>
        {o.orchestra&&`${['●','▲','■','◆'][i]} ${i+1} · `}
        {current.kind==='post'?<MiniNote m={key}/>:<>{typeof key==='number'&&r.stage<7?symbol(key)+' ':''}{nameOf(key)}</>}
        {!lim&&!o.simple&&<small>{mapping[i]?.toUpperCase()}</small>}
      </button>)}
    </div>)}
    </div>
    {lim&&<footer><button onClick={pause}>Stop</button>
      {o.orchestra?<button aria-pressed={r.loopBar!=null} onClick={()=>{
        r.loopBar=r.loopBar==null?clamp(Math.floor(r.display/x.beats)*x.beats,0,x.end-x.beats):null;
        draw();
      }}>{r.loopBar!=null?'Prosegui':'Ripeti battuta'}</button>:
        <button onClick={()=>{pause();resume(true);}}>Ripeti battuta</button>}
      <button onClick={()=>{pause();r.bpm=Math.max(40,r.bpm-5);resume(true);}}>−5 · {r.bpm}</button>
      {document.fullscreenEnabled&&<button onClick={()=>document.fullscreenElement?document.exitFullscreen():root.current.requestFullscreen()}>Schermo intero</button>}</footer>}
    {r.paused&&<div ref={overlay} role="dialog" tabIndex={-1} aria-label="Pausa" className="gym-overlay"><h2>Pausa</h2>
      <TempoControl tempo={r.bpm} baseBpm={x.bpm} min={40} max={160}
        onChange={value=>{r.bpm=value;draw();}}/>
      <button onClick={()=>resume()}>Riprendi con il conto</button>
      <button onClick={()=>resume(true)}>Ripeti battuta</button><button onClick={onExit}>Esci</button>
    </div>}
  </section>;
}
