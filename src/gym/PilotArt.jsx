import React from 'react';
import { sections } from './pilots';

// Keep the centre clear for the moving score. Decorative layers have no clock.
export const PilotBackdrop=React.memo(function PilotBackdrop({kind}){
  return <svg className="gym-land" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {kind==='echo'&&<>
      <path fill="#156476" d="M0 0H720V300H0Z"/>
      <path fill="#70cfce" d="M0 230Q75 16 188 63T396 54Q590-15 720 210V300H0Z"/>
      <path fill="#d2f6e5" d="M60 252Q92 107 264 86T675 240V300H50Z"/>
      <path fill="#239398" d="M0 249Q210 230 398 257T720 241V300H0Z"/>
      {Array.from({length:14},(_,i)=><path key={i} transform={`translate(${i*56} 0)`} fill={i%2?'#164757':'#235774'} d={`M-36 0L0 ${22+i*23%61}L36 0Z`}/>)}
    </>}
    {kind==='fly'&&<>
      <circle cx="605" cy="61" r="44" fill="#fff3ab"/>
      <path d="M0 218L147 86L260 173L420 52L680 235L720 166V300H0Z" fill="#a897df"/>
      <path d="M335 117L420 52L510 116L443 97L414 119L390 92Z" fill="#fff"/>
      <path d="M0 262Q40 197 99 230Q153 167 237 253Q350 225 397 277Q421 224 532 244Q628 151 720 243V300H0Z" fill="#fff9ef"/>
    </>}
    {kind==='jump'&&<>
      <path d="M0 196Q70 -4 200 67T462 71T720 95V300H0Z" fill="#58ad7b"/>
      <path d="M0 166Q120 139 257 167T562 157T720 143V300H0Z" fill="#198b9c"/>
      <path d="M0 206Q100 182 218 212T458 206T720 210V300H0Z" fill="#125778"/>
      {[0,1,2,3,4,5].map(i=><path key={i} transform={`translate(${i*121} ${239+(i%2)*30})`} d="M0 0Q15 12 30 0Q45 12 60 0" fill="none" stroke="#abffff" strokeWidth="5" strokeLinecap="round"/>)}
      <path d="M0 0H720V69Q660 69 636 31Q580 81 526 20Q483 60 421 22Q331 78 294 17Q210 59 173 24Q128 80 74 40Q56 99 0 94Z" fill="#195a4a"/>
    </>}
    {kind==='post'&&Array.from({length:9},(_,i)=><g key={i} transform={`translate(${i*84} ${205-i*31%95})`} stroke="#304672" strokeWidth="3">
      <rect width="76" height="230" fill={i%2?'#ffdd9b':'#b0c5ee'}/>
      <path d="M-5 0L38 -39L81 0Z" fill={i%2?'#a44660':'#526696'}/>
      {[12,45].map(x=><path key={x} d={`M${x} 16h18v27h-18ZM${x} 61h18v27h-18Z`} fill="#fff5c8"/>)}
    </g>)}
    {kind==='conduct'&&<>
      <path fill="#33265d" d="M0 0H720V300H0Z"/>
      {[0,1,2,3].map(i=><path key={i} transform={`translate(${160+i*140} 0)`} fill="#ffdd96" opacity=".55" d="M-10 0H10L85 267H-85Z"/>)}
      <path fill="#ae3751" d="M0 0H720V300L674 170Q625 104 637 22Q520 102 360 25Q197 94 81 21Q93 111 42 160L0 300Z"/>
      <path fill="#e1a953" d="M0 267H720V300H0Z"/>
    </>}
  </svg>;
});

export function Crystals({exercise,beat}){
  const turn=exercise.listenTurns?.find(([start,end])=>beat>=start&&beat<end);
  if(!turn)return null;
  const sounds=exercise.cues.filter(c=>c.at>=turn[0]&&c.at<turn[1]);
  const gap=Math.min(92,510/Math.max(1,sounds.length));
  return <g transform={`translate(${385-(sounds.length-1)*gap/2} 8)`}>
    {sounds.map((c,i)=>{
      const lit=beat>=c.at&&beat<c.at+c.duration;
      return <g key={i} transform={`translate(${i*gap} 0) scale(${Math.min(1,gap/38)})`}>
        <path d="M-15 0H15L20 21L0 55L-20 21Z" stroke="#143f62" strokeWidth="3" fill={lit?'#ffcc42':beat>=c.at?'#63dfce':'#f6fcff'}/>
        <path d="M-15 0L0 55L-20 21Z" fill="#225775" opacity=".4"/>
        {lit&&<path d="M0 63V76M-12 57L-21 66M12 57L21 66" stroke="#59367e" strokeWidth="4"/>}
      </g>;
    })}
  </g>;
}

export function Log({event:e,width,held,showLabel=true}){
  const w=Math.max(9,width-5);
  return <g stroke="#523145" strokeWidth="3">
    <rect y="14" width={w} height="35" rx="9" fill={held?'#ffd054':'#ca7937'}/>
    <path d={`M6 22H${w-4}`} stroke="#ffe0a2" strokeLinecap="round"/>
    {Array.from({length:Math.ceil(e.duration)-1},(_,i)=><path key={i} d={`M${width*(i+1)/e.duration} 14v35`} strokeDasharray="4 3"/>)}
    {e.hold&&<path d={`M${w} 12V-27l-19 9 19 9`} fill="#fff9ed"/>}
    {showLabel&&w>52&&<text x={w/2} y="4" stroke="none" fontSize="18">{e.hold?'Tieni':'Salta'}</text>}
  </g>;
}

export function Envelope({name,delivered}){
  return <g>
    <rect x="-32" y="-22" width="64" height="44" rx="5" fill="#fff7d5" stroke="#382655" strokeWidth="3"/>
    <path d="M-31 -20L0 -3L31 -20" stroke="#b36129" strokeWidth="3" fill="none"/>
    <text y="15" fontSize="18">{delivered?'✓':name}</text>
  </g>;
}

export function Baton({cue}){
  if(!cue)return null;
  return <g stroke="#39244f" strokeWidth="4">
    {cue.lanes.map(i=><g key={i} transform={`translate(${160+i*140} 0)`}>
      <rect x="-68" y="158" width="40" height="66" rx="12" fill={cue.now?'#ffcc68':'white'}/>
      <text x="-48" y="184" fontSize="20" stroke="none">{sections[i]}</text>
      <text x="-48" y="214" fontSize="26" stroke="none">{cue.now?'↓':'↑'}</text>
      <path d={cue.now?'M-42 228L0 241L42 228':'M-42 241L0 228L42 241'} fill="none" strokeWidth="7" strokeLinecap="round"/>
    </g>)}
  </g>;
}
