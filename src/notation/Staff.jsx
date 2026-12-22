import React from 'react';
import { StaffGlyph } from '../components/StaffGlyph';
import { getMeter } from '../engine/Transport';
import { pitches, pitch, figure } from './journey';

export const views=['Gesti','Blocchi','Figure','Ritmo','Bigramma','Trigramma','Note e nomi','Pentagramma'];
export default function Staff({x,view,step,focus=-1,mask=-1,kind,select}){
  const {barSteps}=getMeter(x.timeSignature);
  const lines=[0,0,0,1,2,3,5,5][view];
  const width=100+x.totalSteps*32;
  const pos=t=>88+t*32;
  const bass=kind==='bass';
  return <div className="nj-paper" tabIndex={0} role="region" aria-label="Spartito scorrevole">
    <svg viewBox={`0 0 ${width} 138`} style={{minWidth:width}} aria-hidden="true">
      {Array.from({length:lines},(_,i)=><path key={i} d={`M6 ${lines===1?70:90-i*10} H${width-5}`} stroke="#3b3657"/>)}
      {lines===5&&<text className="music-glyph" fontSize="40" x="9" y={bass?60:80}>{bass?'\uE062':'\uE050'}</text>}
      {x.timeSignature.split('/').map((n,i)=><text key={i} x="45" y={68+19*i} fontSize="21" fontWeight="bold">{n}</text>)}
      {Array.from({length:x.totalSteps/barSteps},(_,i)=><g key={i}>
        {kind!=='barline'&&<path d={`M${pos((i+1)*barSteps)-20} 50v40`} stroke="currentColor" strokeWidth="2"/>}
        {kind!=='barline'&&<text x={pos(i*barSteps)-8} y="17" fontSize="13">{kind==='repeat'?['𝄆 A 𝄇','B'][i]:x.first+i}</text>}
      </g>)}
      {x.notes.map((n,i)=>{
        const idx=pitches.indexOf(n.pitch)+(bass?5:0);
        const y=n.isRest||view<4?70:100-idx*5;
        const active=step>=n.step&&step<n.step+n.duration;
        const color=active?'#ad2e36':'#212344';
        const label=pitch(n);
        return <g key={i} transform={`translate(${pos(n.step)} 0)`} onClick={()=>select(i)} style={{cursor:'pointer'}}>
          <rect x="-15" y="21" width={n.duration*32-2} height="110" rx="8" fill={active?'#ffc42b':'transparent'} fillOpacity=".37"/>
          {focus===i&&<circle cy={i===mask?70:y} r="15" fill="none" stroke="#a63747" strokeWidth="2.5"/>}
          {mask===i?<text y="75" x="-7" fontSize="24">?</text>:view===0?
            <text y="79" x="-10" fontSize="23">{n.isRest?'○':'●'}</text>:view===1?
            <rect x="-12" y={n.isRest?95:92-idx*7} width={n.duration*32-6} height="14" rx="6" fill={n.isRest?'white':'#29767b'} stroke={color} strokeDasharray={n.isRest?'3 2':undefined}/>:
            <StaffGlyph y={y} duration={n.duration} rest={n.isRest} stemUp={y>70} accidental={view>=4&&n.accidental||null} ledger={view>=4&&idx===0} color={color}/>}
          {view===6&&i!==mask&&<text y="127" textAnchor="middle" fontSize="12">{label.replace(' alto','↑')}</text>}
        </g>;
      })}
      {kind==='tie'&&focus>=0&&<path d={`M${pos(x.notes[focus].step)} 109 q${16*x.notes[focus].duration} 17 ${32*x.notes[focus].duration} 0`} fill="none" stroke="currentColor" strokeWidth="2"/>}
    </svg>
    <div className="nj-keys">{x.notes.map((n,i)=><button key={i} onClick={()=>select(i)}
      aria-pressed={i===focus} aria-label={`Figura ${i+1}${i===mask?' coperta':`, ${view>=4?pitch(n):''} ${figure(n)}`}`}>{i+1}</button>)}</div>
  </div>;
}
