import React, { useEffect, useRef, useState } from 'react';
import { audioEngine as audio } from '../engine/AudioEngine';
import { midiManager } from '../engine/MidiManager';
import { soundForMidiNote } from '../engine/PercussionMidi';
import { pitchDetector } from '../engine/PitchDetector';
import { award, Clock, inTargetOctave, judge, judgeRelease, nearest, pitchOf, report, responseWindows, schedule, smoothVoice, sound, turnAt, voiceResult } from './performance';
import { clamp, games, nameOf } from './music';
import { notationStages } from './lessons';
import { breathAt, durationLabel, echoHidden, listeningPrompt, sections, staffPlace } from './pilots';
import { festivalCue } from './festival';
import { Scene, ink, MiniNote, symbol } from './Scene';
import TempoControl from '../components/TempoControl';
import { attackGroup, clue, comparisonOpen } from './rehearsal';
import { createFeedback,preferences } from './feedback';
import {adventure} from './adventure';
import {arrangeBridge,bridgeStyle,prepareBand} from './bridgeBand';
import {accompaniment,accompanimentStyle} from './accompaniment';
import {excerptVolume,loadStudio,playStudio,studioCompatible} from './bridgeStudio';
import {compatiblePilot,loadPilot} from './pilotStudio';

const isWaiting=o=>['Passo dopo passo','Zen'].includes(o.mode)||o.single;
const next=r=>r.notes.find(e=>!e.result&&!e.skip)??r.notes.at(-1);
function resetTransport(r,x,o,beat) {
  const first=beat-x.beats;
  r.clock=new Clock(r.bpm,audio.ctx.currentTime+.1,first);
  r.resume=beat;
  if(o.freeVoice)for(const e of r.notes)e.skip=e.at<beat;
  r.studio=!!r.masterMix&&r.bpm===(r.pilot?.bpm??76);
  if(r.studio){
    const volume=r.pilot?o.studioVolume??.75:o.bridgeVolume??1;
    playStudio(audio,r.masterMix,r.clock.at(beat),beat+(o.bridgeTrial?4:0),x.end-beat,
      o.bridgeTrial?excerptVolume(o.bridgeStyle,volume):volume,r.clock.period);
  }
  r.tick=first;
  if(r.band)r.bandIndex=r.band.filter(n=>n.at<beat).length;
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
  r.reveal=null;
  r.flash=null;
  r.flashAt=-Infinity;
}
function waitNext(r,x,o){
  if(!r.wait)return;
  const e=next(r);
  r.waitAt=e.result?Infinity:e.at;
  r.clock=new Clock(r.bpm,audio.ctx.currentTime,r.display);
  r.wait=false;
}
const ready=(r,x,automatic)=>r.display<r.resume?`Conta · ${Math.min(x.beats,Math.ceil(r.resume-r.display))}`:
  r.hold?(r.hold.toggle?'Premi di nuovo al bordo':r.display>=r.hold.event.at+r.hold.event.duration-.1?'Lascia!':'Tieni premuto…'):
  turnAt(x,r.display)==='listen'?'Ascolta il modello…':
  next(r).vocal&&breathAt(x.events,r.display)?'Respira · riposa la voce':
  x.events.some(e=>e.rest&&r.display>=e.at&&r.display<e.at+e.duration)?'Pausa · mani ferme':
  r.wait&&next(r).kind==='jump'&&!next(r).attempted?'Salta!':
  r.flash&&r.display-r.flashAt<1?r.flash:
    turnAt(x,r.display)==='end'?'Fine della frase':
    !automatic&&x.listenTurns?.length&&!next(r).result&&['echo','answer','bridge','build','duel'].includes(next(r).kind)?'Tocca a te · '+nameOfAction(next(r)):
    next(r).vocal?r.guidance||(r.mic?nameOfAction(next(r)):'Scegli il suono sui tasti'):
    listeningPrompt(next(r),r.display,x.beats)||nameOfAction(next(r));
function nameOfAction(e){
  if(e.family)return 'Quale famiglia?';
  if(e.transpose)return 'Un grado sopra ↑';
  if(e.kind==='duel'&&e.free)return 'Inventa una risposta';
  if(e.kind==='echo')return 'Ripeti la frase';
  if(e.kind==='answer')return 'Canta o suona';
  if(e.kind==='conduct')return 'Dai l’ingresso';
  if(e.kind==='post')return 'Trova la nota sul rigo';
  return ({high:'Sale, scende o resta uguale?',hunt:'Trova la nota',detect:'Chi suona?',twins:e.keys.length===2?'Uguali o diverse?':'Quale suono cambia?',
    bridge:'Completa il ponte',build:'Ricostruisci la frase',duel:'Rispondi sul tamburo',
    fly:'Canta nell’anello',sing:'Tieni la sillaba',lift:'Resta sulla nota',slide:e.to===e.target?'Tieni la nota':'Segui la curva',choir:'Mantieni la tua voce',
    drum:'Batti sul cerchio',body:'Imita il gesto',crazy:'Segui le corsie',drop:'Suona sulla linea',
    staff:'Leggi sul rigo',rock:'Leggi la nota',run:'Suona al traguardo',band:'Entra con la band',
    compose:'Scegli un suono',train:'Completa il vagone',jump:'Salta!'})[e.kind]||'A tempo!';
}

export default function Session({exercise:x,options:o,mic,onEnd,onExit}){
  const [r]=useState(()=>({
    band:bridgeStyle(x,o)?x.trialBand??arrangeBridge(x,o.bridgeStyle):accompaniment(x,o,mic),
    aids:new Set([isWaiting(o)&&'Attesa', (o.help||o.mode==='Facilitata')&&'Facilitazione',
      x.game.id==='echo'&&!echoHidden(x,o)&&'Note visibili',
      o.mode==='Solo ascolto'&&'Guida sonora',o.mode==='Solo visuale'&&'Guida visiva'].filter(Boolean)),
    notes:x.events.filter(e=>!e.rest),score:0,combo:0,best:0,energy:0,flashAt:-10,
    bpm:x.bpm,stage:x.stage,superAt:Infinity,display:-x.beats,loading:true,
    mic,trail:[],pitch:null,scan:0,team:[0,0],cleared:0,history:[],enabled:new Set(),presses:new Map(),
  }));
  const [,paint]=useState(0);
  const draw=()=>paint(i=>i+1);
  const root=useRef(null);
  const overlay=useRef(null);
  const current=next(r);
  const pair=React.useMemo(()=>attackGroup(x.events,current),[x,current]);
  const keys=current.keys;
  const mapping=o.keys||'asdfghjklqwerty';
  const automatic=o.demo||o.freeVoice||o.mode==='Classe'&&o.orchestra;
  const [feedback]=useState(preferences);
  const [buzz]=useState(()=>createFeedback({...feedback,vibration:feedback.vibration&&!mic&&!automatic&&!o.simple}));
  const visual=o.simple||o.still||o.contrast?'Discreta':feedback.visual;
  useEffect(()=>{
    (r.paused?overlay:root).current?.focus({preventScroll:true});
  },[r.paused]);
  const pause=()=>{
    if(r.loading||r.paused||r.finished)return;
    r.paused=true;
    r.presses.clear();
    buzz('stop');
    audio.releaseMidiKeys();
    audio.stopPlayback();
    draw();
  };
  const resume=async (repeat=false)=>{
    await audio.prepare();
    const bar=clamp(Math.floor(r.display/x.beats)*x.beats,0,Math.max(0,x.end-x.beats));
    if(repeat){
      r.aids.add('Ripetizione');
      for(const e of x.events)if(e.at>=bar){
        delete e.result;delete e.skip;delete e.samples;delete e.stations;delete e.played;delete e.attempted;delete e.interrupted;
      }
      r.score=0;r.combo=0;r.best=0;r.energy=0;r.superAt=Infinity;r.cleared=0;r.history=[];r.team=[0,0];
      for(const e of r.notes)if(e.result){
        const result=e.result;delete e.result;award(r,e,result,x.beats);
        if(result.grade)r.cleared++;
        if(e.stations)e.stations.forEach((value,i)=>{if(value.grade)r.team[i]++;});
        else if(result.grade)r.team[Math.floor(e.at/x.beats)%2]++;
      }
    }
    resetTransport(r,x,o,bar);
    draw();
  };
  function finish(e,result){
    if(e.result)return;
    if(['high','hunt','twins','detect'].includes(e.kind)&&result.key!=null){
      r.reveal={kind:e.kind,text:clue(e),symbol:e.target,at:e.at,correct:result.correct};
      if(e.kind==='high')r.altitude=e.keys.indexOf(e.target)-1;
    }
    award(r,e,result,x.beats);
    if(result.grade)buzz(r.combo%10===0&&feedback.prize?'prize':'correct');
    else if(result.key!=null)buzz('error');
    if(result.grade){
      r.cleared++;
      r.history.push(result.key??e.target);
      if(r.history.length>8)r.history.shift();
      if(!o.stations||r.turns)r.team[Math.floor(e.at/x.beats)%2]++;
      if(!r.band&&!r.studio&&!o.bridgeTrial&&o.mode!=='Solo visuale'&&!o.quiet&&r.combo%5===0&&!e.vocal&&x.game.world!==0&&!['echo','duel','high','hunt','detect','twins'].includes(e.kind)){
        const pitch=typeof e.target==='number'?e.target:x.root;
        sound(audio,pitch,audio.ctx.currentTime,.25,'glockenspiel',.21);
        if(r.combo%30===0)sound(audio,pitch+12,audio.ctx.currentTime+r.clock.period/2,.27,'glockenspiel',.18);
      }
    }
    waitNext(r,x,o);
  }
  function releaseHold(beat,timeout=false){
    const hold=r.hold;
    r.hold=null;
    finish(hold.event,judgeRelease(hold,beat,timeout));
    if(hold.toggle){
      const e=next(r);
      r.waitAt=e.result?Infinity:e.at;
    }
    r.flashAt=beat;
  }
  function hit(key,source='touch',time,release=false,station=0){
    if(r.paused||r.loading||r.finished||automatic)return;
    if(!release&&source!=='mic')r.presses.set(`${station}:${key}`,performance.now()+140);
    const now=audio.audibleTime(time);
    const beat=r.wait?r.display:r.clock.beat(now,o[source]||0);
    if(release){
      if(r.hold?.key===key&&r.hold.source===source&&!r.hold.toggle)releaseHold(beat);
      return;
    }
    if(source==='touch')buzz('press');
    if(r.hold?.toggle&&key===r.hold.key){releaseHold(beat);draw();return;}
    if(turnAt(x,beat)==='listen')return;
    if(r.hold&&beat>=r.hold.event.at+r.hold.event.duration-.25)releaseHold(beat,true);
    const e=r.wait?next(r):nearest(r.notes,beat,r.clock.period,key);
    if(!comparisonOpen(e??next(r),beat,x.beats))return;
    if(e?.kind==='crazy'&&e.target!==key&&attackGroup(x.events,e).some(n=>n.target===key&&n.result))return;
    if(source==='mic'&&e)key=e.target;
    if(o.mode!=='Solo visuale'&&source!=='mic'&&!(source==='midi'&&typeof key==='number')&&
      !['detect','twins','high','train'].includes(next(r).kind)){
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
    if(source==='mic'&&e.keys.length>1){
      result.pulseOnly=true;
      r.aids.add('Microfono · solo pulsazione, gesto non verificato');
    }
    if(!result.correct)result.hint=clue(e);
    if(o.stations&&!r.turns){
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
    if(!result.grade&&r.wait){r.aids.add('Suggerimento');e.attempted=true;r.flash=clue(e);r.flashAt=e.at;draw();return;}
    if(e.hold&&source!=='mic'&&result.correct&&(!r.wait||o.single)){
      r.hold={event:e,result,key,start:beat,source,toggle:!!o.single};
      if(r.wait){
        r.clock=new Clock(r.bpm,now,beat);
        r.wait=false;
        r.waitAt=Infinity;
      }
      return;
    }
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
        if(r.hold){
          const heldUntil=r.clock.beat(now,o[r.hold.source]||0);
          if(heldUntil>r.hold.event.at+r.hold.event.duration+.3)releaseHold(heldUntil,true);
        }
        for(const e of r.notes){
          if(e.at>beat)break;
          if(e.result||e.skip||r.hold?.event===e)continue;
          if(automatic){if(!o.freeVoice||beat>=e.at+e.duration)e.skip=true;continue;}
          const singing=e.vocal&&r.mic;
          const late=Math.max(.42,(o.touch||0)/1000+.25,(o.keyboard||0)/1000+.25,(o.mic||0)/1000+.25,(o.midi||0)/1000+.25);
          if(beat<e.at+(singing?e.duration+(o.mic||0)/1000/r.clock.period:late/r.clock.period))continue;
          if(singing){
            finish(e,voiceResult(e.samples||[],x.cents));
          } else finish(e,{correct:false,grade:0,hint:'Riprova!'});
        }
        if(beat>=x.end+1.25){
          r.finished=true;
          const outcome=report(r,x);
          if(o.mode==='Solo visuale'||o.help||o.mode==='Facilitata'){
            delete outcome.skills.Timbro;
            delete outcome.skills.Altezze;
            delete outcome.skills.Memoria;
          }
          onEnd({...outcome,team:r.team},{...x,bpm:r.bpm});
          return;
        }
      }
      if(ms-last>=(o.light?32:15)){draw();last=ms;}
    };
    const keyboard=(event)=>{
      if(event.key==='Tab'&&event.type==='keydown'){
        const area=r.paused?overlay.current:root.current;
        const items=area?.querySelectorAll('button:enabled,select:enabled,input:enabled');
        if(!items?.length)return;
        if(!area.contains(event.target)||event.target===area||
          event.target===(event.shiftKey?items[0]:items[items.length-1])){
          event.preventDefault();
          items[event.shiftKey?items.length-1:0].focus();
        }
        return;
      }
      if(!r.paused&&next(r).kind==='jump'&&event.target.closest?.('.gym-pads button')&&[' ','Enter'].includes(event.key)){
        event.preventDefault();
        if(!event.repeat)hit('Salta','keyboard',event.timeStamp,event.type==='keyup',Number(event.target.closest('.gym-pads').dataset.station));
        return;
      }
      if(event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.target?.tagName==='SELECT')return;
      if(event.key==='Escape'){pause();return;}
      if(event.key===' '&&event.target.tagName==='BUTTON'&&!o.single)return;
      const items=next(r).keys;
      const index=event.key===' '?(o.single?r.scan:0):mapping.indexOf(event.key.toLowerCase());
      if(items[index]==null||r.paused)return;
      event.preventDefault();
      hit(items[index],'keyboard',event.timeStamp,event.type==='keyup',event.shiftKey?1:0);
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
        if(e.samples?.length&&!e.result)e.interrupted=true;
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
      } else {
        (e.samples??=[]).push({progress,goal,midi:r.sungPitch,afterSilence:e.interrupted});
        e.interrupted=false;
      }
    });
    const hide=()=>{if(document.hidden)pause();};
    document.addEventListener('visibilitychange',hide);
    window.addEventListener('blur',pause);
    window.addEventListener('keydown',keyboard);
    window.addEventListener('keyup',keyboard);
    audio.prepare().then(async()=>{
      if(disposed)return;
      if(o.pilot){
        r.pilot=compatiblePilot(x,o,mic);
        if(r.pilot)r.masterMix=await loadPilot(audio.ctx,r.pilot,x.end).catch(()=>null);
        if(disposed)return;
      }else if(r.band){
        if(bridgeStyle(x,o)&&x.bpm===76&&studioCompatible(x,o)){
          r.masterMix=await loadStudio(audio.ctx,o.bridgeStyle).catch(()=>null);
          if(disposed)return;
        }
        if(!r.masterMix)prepareBand(audio.ctx,r.band);
      }
      resetTransport(r,x,o,0);
      r.loading=false;
      frame=requestAnimationFrame(loop);
    }).catch(()=>{if(!disposed){r.error=true;draw();}});
    return ()=>{
      buzz('stop');
      disposed=true;cancelAnimationFrame(frame);audio.stopPlayback();audio.releaseMidiKeys();midi();listen();attacks();
      document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',pause);
      window.removeEventListener('keydown',keyboard);window.removeEventListener('keyup',keyboard);
    };
  },[]);
  const lim=o.mode==='Classe';
  const double=o.mode!=='Solo ascolto'&&pair.length>1&&current.at-r.display<=1&&current.at>=r.display-.25&&r.display>=r.resume;
  const singing=o.freeVoice&&r.display>=r.resume&&r.display<x.end;
  const breathing=singing&&r.notes.some(e=>e.breath&&r.display>=e.at+e.duration&&r.display<e.at+e.duration+e.breath);
  const vocalRest=singing&&x.events.some(e=>e.rest&&r.display>=e.at&&r.display<e.at+e.duration);
  const message=r.loading?'Preparo i suoni…':vocalRest?'Pausa · aspetta per cantare':breathing?'Respira · riposa la voce':singing?
    `Canta · ${current.syllable||nameOf(current.target)}`:double&&!isWaiting(o)?
    `Insieme · ${pair.map(e=>nameOf(e.target)).join(' + ')}`:ready(r,x,automatic);
  const change=x.game.id!==current.kind?games.find(g=>g.id===current.kind)?.name:'';
  const cue=festivalCue(x,r.display);
  const route=!x.game.lesson&&!o.orchestra&&adventure(x.game.id,x.level);
  return <section ref={root} role="dialog" aria-modal="true" tabIndex={-1} className={`gym-play ${lim?'gym-lim':''}`} aria-label={x.game.name}>
    <header>
      <button onClick={onExit}>Esci</button>
      <strong aria-live="polite">{cue||change||route?.title||x.game.name}
        {o.pilot&&!r.loading&&<small> · {r.studio?'Base MP3':'Senza MP3'}{o.freeVoice?' · Canto libero':''}</small>}
        {r.band&&!r.loading&&!o.bridgeTrial&&!o.simple&&<small> · {bridgeStyle(x,o)||accompanimentStyle(x.game,x.level)} {r.studio?'Studio':'adattivo'}</small>}
      </strong>
      {!o.hide&&o.mode!=='Zen'&&!automatic&&<b>★ {r.score} {!o.noCombo&&`×${r.combo}`} {route&&<small title={route.token} aria-label={`${route.token}: ${r.cleared}`}>◆ {r.cleared}</small>}</b>}
      {!o.simple&&<select aria-label="Notazione" value={r.stage} onChange={e=>{r.stage=+e.target.value;draw();}}>
        {notationStages.map((name,i)=><option key={name} value={i+1}>{i+1} · {name}</option>)}
      </select>}
      <button onClick={pause}>Pausa</button>
    </header>
    {!o.hide&&!o.simple&&o.mode!=='Zen'&&<progress max={20} value={r.energy} aria-label="Energia musicale"/>}
    <Scene exercise={x} run={r} options={o} current={current}/>
    <div className="gym-call" role="status" data-waiting={r.wait&&!r.paused}>{r.error?'Audio non disponibile. Riapri il gioco.':message}
      {o.demo&&r.display>=0&&` · ${nameOf(current.target)}`}
      {(o.teams||r.turns)&&` · Squadra ${Math.floor(Math.max(0,r.display)/x.beats)%2+1}`}
      {r.wait&&o.mode!=='Solo visuale'&&<button onClick={()=>{
        r.aids.add('Riascolto');
        const start=Math.floor(current.at/x.beats)*x.beats;
        const from=x.phrase&&current.kind==='echo'?0:['echo','answer','bridge','build','duel'].includes(current.kind)?start-x.beats:start;
        const phrase=x.cues.filter(c=>c.at>=from&&c.at<=current.at);
        if(!phrase.length)sound(audio,current.target,audio.ctx.currentTime,.5,current.sound);
        for(const c of phrase)
          sound(audio,c.key,audio.ctx.currentTime+(c.at-from)*r.clock.period,c.duration*r.clock.period,c.sound,c.volume);
      }}>Riascolta</button>}
    </div>
    {o.freeVoice?<div className="gym-stations"><strong>Microfono spento · senza punteggio</strong></div>:<div className="gym-stations" data-feedback={visual}>
    {(o.stations&&!r.turns?[0,1]:[0]).map(station=><div className="gym-pads" key={station} data-station={station}>
      {o.stations&&!r.turns&&<b>Gruppo {station+1} · {current.stations?.[station]?'✓ Risposta ricevuta':'In attesa'}</b>}
      {keys.map((key,i)=><button key={key} style={{'--ink':ink(key)}} aria-label={current.kind==='conduct'?`Gruppo ${i+1} · ${nameOf(key)}`:current.kind==='post'?staffPlace(key):nameOf(key)}
        aria-pressed={o.orchestra?r.enabled.has(key):undefined}
        data-pulse={!r.paused&&r.presses.get(`${station}:${key}`)>performance.now()?'on':undefined}
        className={o.single&&i===r.scan||o.orchestra&&r.enabled.has(key)||o.demo&&key===current.target?'chosen':''}
        onPointerDown={e=>{
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.dataset.down='true';
          if(!automatic)hit(key,'touch',e.timeStamp,false,station);
        }}
        onLostPointerCapture={e=>delete e.currentTarget.dataset.down}
        onPointerUp={e=>hit(key,'touch',e.timeStamp,true)}
        onPointerCancel={e=>hit(key,'touch',e.timeStamp,true)}
        onClick={e=>{if(o.orchestra){
          if(r.enabled.has(key))r.enabled.delete(key);else r.enabled.add(key);
          draw();
        }else if(!e.detail)hit(key,'touch',e.timeStamp,false,station);}}>
        {double&&!isWaiting(o)&&o.mode!=='Solo ascolto'&&pair.some(e=>e.target===key)&&<b>↓ </b>}
        {current.kind==='conduct'&&<b>{sections[i]} {i+1}<br/></b>}
        {current.kind==='post'?<MiniNote m={key}/>:current.kind==='train'?durationLabel(key):<>{typeof key==='number'&&r.stage<7?symbol(key)+' ':''}{nameOf(key)}</>}
        {!lim&&!o.simple&&<small>{mapping[i]?.toUpperCase()}</small>}
        {r.hold?.key===key&&<i aria-hidden="true" className="pad-hold"
          style={{width:`${100*clamp((r.display-r.hold.event.at)/r.hold.event.duration,0,1)}%`}}/>}
      </button>)}
    </div>)}
    </div>}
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
      {o.stations&&<button onClick={()=>{r.turns=!r.turns;resume(true);}}>
        {r.turns?'Due postazioni':'Un puntatore · a turni'} · ripeti battuta
      </button>}
      <button onClick={()=>resume()}>Riprendi con il conto</button>
      <button onClick={()=>resume(true)}>Ripeti battuta</button><button onClick={onExit}>Esci</button>
    </div>}
  </section>;
}
