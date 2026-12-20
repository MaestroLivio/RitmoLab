import React from 'react';
import { StaffGlyph } from '../components/StaffGlyph';
import { splitNotation, groupBeams } from '../engine/Notation';
import { degree, label } from './music';

const written=m=>label(m).includes('♯')?1:label(m).includes('♭')?-1:null;
export function notation(exercise,bass){
  const {events,meter,beats}=exercise;
  const unit=meter==='6/8'?6:4;
  const writtenNotes=[];
  const prior=new Map();
  for(const [index,e] of events.entries()){
    const m=typeof e.target==='number'?e.target:71;
    const d=degree(m)+(bass?12:0);
    const triplet=unit===4&&Math.abs(e.duration-1/3)<.001;
    const step=Math.round(e.at*unit);
    const duration=triplet?2:Math.round(e.duration*unit);
    const id=`${Math.floor(e.at/beats)}-${d}`;
    const alt=written(m);
    const accidental=prior.has(id)&&prior.get(id)===alt?null:alt??(prior.get(id)!=null?0:null);
    if(!e.rest)prior.set(id,alt);
    const fragments=triplet?[{step,duration}]:splitNotation({step,duration,isRest:e.rest},unit*beats);
    for(const f of fragments){
      writtenNotes.push({...f,index,track:0,isRest:e.rest,triplet,d,accidental:f.tiedFrom?null:accidental,
        at:triplet?e.at:f.step/unit,y:213-12*d});
    }
  }
  const beams=groupBeams(writtenNotes.filter(n=>!n.triplet),meter);
  return {writtenNotes,beams,unit};
}

export function Score({score,exercise:x,beat,scale,stage,ink}){
  const here=t=>140+(t-beat)*scale;
  const {writtenNotes,beams,unit}=score;
  const visible=n=>here(n.at)>95&&here(n.at)<755;
  return <g>
    {writtenNotes.map((n,i)=>{
      if(!visible(n))return null;
      const e=x.events[n.index];
      const px=here(n.at), y=n.isRest?141:n.y;
      const lines=[];
      if(!n.isRest){
        for(let d=0;d>=n.d;d-=2)lines.push(213-d*12);
        for(let d=12;d<=n.d;d+=2)lines.push(213-d*12);
      }
      const group=beams.find(g=>g.includes(n));
      const high=group?group.reduce((sum,v)=>sum+v.d,0)/group.length>=6:n.d>=6;
      const width=n.duration*scale/unit;
      return <g key={i}>
        {lines.map(ly=><path key={ly} d={`M${px-24} ${ly}h48`} stroke="#182341" strokeWidth="2"/>)}
        <StaffGlyph x={px} y={y} scale={2.2} duration={n.duration} stemUp={!high} color="#1a2143"
          rest={n.isRest} accidental={n.accidental} beamed={!!group}
          headColor={e.result?.grade?'#047455':stage<7?ink(e.target):undefined}/>
        {n.tiedTo&&<path d={`M${px+8} ${y+16}q${width/2-8} 22 ${width-16} 0`} stroke="#182341" strokeWidth="2.5" fill="none"/>}
        {stage===5&&!n.isRest&&<text x={px} y={y+(high?-27:39)} fontSize="22">{name(e.target)}</text>}
        {n.triplet&&Math.abs(n.at-Math.round(n.at))<.001&&<text x={px+scale/3} y="67" fontSize="19">3</text>}
        {stage===8&&e.accent&&!n.isRest&&<text x={px} y={high?y-24:y+35} fontSize="26">&gt;</text>}
        {stage===8&&n.at%x.beats===0&&<text x={px} y="270" fontStyle="italic" fontSize="23">{Math.floor(n.at/x.beats)%4===3?'f':'mp'}</text>}
      </g>;
    })}
    {beams.map((g,i)=>{
      if(!g.some(visible))return null;
      const sign=g.reduce((s,n)=>s+n.d,0)/g.length>=6?1:-1;
      const beamY=sign===1?Math.max(...g.map(n=>n.y))+62:Math.min(...g.map(n=>n.y))-62;
      const pos=n=>here(n.at)-sign*13.2;
      return <g key={i} stroke="#1a2143">
        <path d={`M${pos(g[0])} ${beamY}H${pos(g.at(-1))}`} strokeWidth="8"/>
        {g.map((n,j)=><g key={j}>
          <path d={`M${pos(n)} ${n.y}V${beamY}`} strokeWidth="3"/>
          {n.duration===1&&<path d={`M${pos(n)} ${beamY-sign*13}h${g[j+1]?.duration===1?pos(g[j+1])-pos(n):j?-14:14}`} strokeWidth="7"/>}
        </g>)}
      </g>;
    })}
  </g>;
}
const name=m=>typeof m==='number'?label(m):'';
