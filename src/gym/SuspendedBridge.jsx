import React from 'react';
import {bridgeState} from './adventure';

const stages={
  'R&B':['#594477','#b97598','#ffcfbc','keys'],
  Rap:['#80cad3','#497784','#dcff69','rim'],
  Rock:['#ef8460','#8c4754','#ffdc56','pluck'],
  Blues:['#789fc9','#526887','#ffbd75','horn'],
  Jazz:['#303365','#525794','#ffe797','bass'],
};

const Village=React.memo(function Village({style}){
  const funk=style==='Funk',pop=style==='Pop';
  const [sky,hills]=stages[style]??[];
  return <g>
    <path d="M0 0H720V300H0Z" fill={sky??(funk?'#ffd180':pop?'#aabcf5':'#abe6df')}/>
    <circle cx="525" cy="74" r="52" fill={funk?'#ff8146':'#fff5bb'}/>
    <path d="M0 126Q140 -26 275 91T541 87Q622 11 720 60V300H0Z" fill={hills??(funk?'#c16b57':pop?'#8f88d6':'#68bba1')}/>
    <path d="M0 94L208 59L357 84L409 76L620 97L720 53V300H0Z" fill={funk?'#705079':pop?'#4864aa':'#378778'}/>
    <path d="M300 75L414 76Q406 186 462 256H247Q299 183 300 75" fill="#84dfef"/>
    <path d="M308 77Q297 203 275 242M389 79Q390 162 421 237M329 84V131M350 199V244" fill="none" stroke="#dcffff" strokeWidth="9" strokeLinecap="round"/>
    <path d="M0 223Q130 204 279 230T720 216V300H0Z" fill={funk?'#336768':pop?'#435397':'#16768a'}/>
    {[0,1,2,3,4,5].map(i=><path key={i} d="M0 0q16 12 32 0t32 0" transform={`translate(${i*127} ${263+12*(i%2)})`} stroke="#a9ebed" strokeWidth="4" fill="none"/>)}
    {[0,1,2].map(i=><g key={i} transform={`translate(${510+i*77} ${89-i*14})`} stroke="#513746" strokeWidth="3" strokeLinejoin="round">
      <path d="M-19 0H19V36H-19Z" fill="#ffcf83"/>
      <path d="M-30 4L0 -29L30 4Z" fill="#dc6944"/>
      <path d="M-7 36V21a7 7 0 0 1 14 0V36" fill="#794536"/>
    </g>)}
    {Array.from({length:15},(_,i)=><g key={i} transform={`translate(${i*52} 0)`}>
      <path d={`M0 0q-10 18 2 ${30+i%4*10}`} stroke="#275f48" strokeWidth="4" fill="none"/>
      <ellipse rx="47" ry={18+i%3*8} fill={i%2?'#165d51':'#278055'}/>
      <path d="M0 0Q-39 4 -39 31Q-8 30 0 0" fill="#61a442"/>
    </g>)}
    <path d="M0 206Q360 247 720 206M0 215Q360 256 720 215" stroke="#573f42" strokeWidth="6" fill="none"/>
    <path d="M0 206Q360 247 720 206" stroke="#fcc982" strokeWidth="3" fill="none"/>
  </g>;
});

function BandArt({run,style,still}){
  const pulse=part=>{
    if(still||run.wait||run.display<run.resume||run.paused)return 0;
    const note=run.band.find(n=>n.part===part&&n.at<=run.display&&run.display<n.at+n.duration);
    return note?1-(run.display-note.at)/note.duration:0;
  };
  if(stages[style]){
    const [sky,,accent,part]=stages[style],energy=pulse(part);
    return <g transform="translate(72 78)" stroke="#242349" strokeWidth="3" strokeLinejoin="round" fill={accent}>
      <circle r="39" fill={sky}/>
      <circle r={31+energy*5} fill="none" stroke={accent}/>
      {style==='R&B'&&<g>
        <path d="M-42-17H42V16H-42Z"/>
        <path d="M-37-4H37V12H-37Z" fill="#fff"/>
        {[-28,-18,2,12,22].map(x=><rect key={x} x={x} y="-5" width="4" height="9" fill="#242349"/>)}
        <path d="M-34-11H-9" strokeWidth={2+energy*3}/>
      </g>}
      {style==='Rap'&&<g>
        <rect x="-32" y="-28" width="64" height="56" rx="6" fill="#242349"/>
        {Array.from({length:12},(_,i)=><rect key={i} x={-28+i%4*14} y={-21+15*Math.floor(i/4)}
          width="13" height="13" rx="3" fill={i%3===0?accent:'#faf4d8'}/>)}
      </g>}
      {style==='Rock'&&<g transform="rotate(-35)">
        <path d="M-7-17L8-10L22-18L15 0L22 18L6 10L-7 17Q-44 24-44 0T-7-17Z"/>
        <path d="M-20-4H38V-8H54V7H38V4H-20Z" fill="#fff4e5"/>
        <path d="M-24-9V9M-14-8V8"/>
      </g>}
      {style==='Blues'&&<g transform="rotate(-12)">
        <path d="M-43-13H43V15H-43Z" fill="#fff4de"/>
        <path d="M-36-17H36L43-2H-43Z"/>
        {Array.from({length:10},(_,i)=><path key={i} d={`M${-36+i*8} 3v7`} strokeWidth="5"/>)}
      </g>}
      {style==='Jazz'&&<g transform="rotate(18)">
        <path d="M0-19C-28-19-9-3-19 6Q-34 34 0 34Q34 34 19 6C9-3 28-19 0-19Z"/>
        <path d="M-4-42H4V12H-4Z" fill="#45334c"/>
        <path d="M-10 15H10M0 34V42"/>
      </g>}
    </g>;
  }
  if(style==='Pop'){
    const glow=pulse('keys'),bell=pulse('fm');
    return <g>
      <g transform="translate(71 83)" stroke="#242349" strokeWidth="3" strokeLinejoin="round">
        <path d="M-31 34L31 2M31 34L-31 2" strokeWidth="5"/>
        <rect x="-47" y="-25" width="94" height="34" rx="6" fill="#eb6380"/>
        <rect x="-40" y="-12" width="80" height="16" fill="#fff9df"/>
        {[0,1,2,3,4,5,6].map(i=><path key={i} d={`M${-30+i*10} -12v16`} strokeWidth="1.5"/>)}
        {[0,1,3,4,5].map(i=><rect key={i} x={-33+i*10} y="-12" width="6" height="9" stroke="none" fill="#242349"/>)}
        <path d="M-37 -19H-9" stroke="#ffe794" strokeWidth={2+glow*4}/>
        {[0,1,2].map(i=><circle key={i} cx={14+i*10} cy="-19" r="2.7" fill="#92f8fc" strokeWidth="1"/>)}
      </g>
      {[133,383,452].map((x,i)=><path key={x} transform={`translate(${x} ${44+i*9}) scale(${.6+bell*.68})`}
        d="M0-15L4-4L13 0L4 4L0 15L-4 4L-13 0L-4-4Z" fill="white" opacity={.5+bell*.5}/>)}
      {[510,587,664].map((x,i)=><g key={x} transform={`translate(${x} ${89-i*14})`}>
        <path d={`M-12 5 L${-28-glow*28} -95 H${28+glow*28} L12 5Z`} fill={i===1?'#82ceff':'#ffb9ac'} opacity={.24+.32*glow}/>
        <rect x="-15" y="7" width="30" height="9" rx="3" fill={i===1?'#304795':'#b0395e'}/>
        <path d="M-11 11h22" stroke="#fff9cd" strokeWidth={2+3*glow}/>
      </g>)}
    </g>;
  }
  const bass=pulse('bass'),pluck=pulse('pluck'),horn=pulse('horn');
  return <g stroke="#402443" strokeWidth="2">
    <g transform={`translate(72 81) rotate(${-12-horn*6})`} strokeWidth="3" strokeLinejoin="round">
      <circle r="37" fill="#913663"/>
      <circle r="29" fill="none" stroke="#f9a861"/>
      <path d="M-40-7H24L43-21V16L24 3H-40Z" fill="#ffc542"/>
      <path d="M-23 3V9Q-23 18-14 18H9Q18 18 18 9V3" fill="none" stroke="#ffc542" strokeWidth="6"/>
      {[-13,-3,7].map(x=><path key={x} d={`M${x} -15V9m-4-24h8`} stroke="#fff1ab" strokeWidth="4"/>)}
      <path d="M51-9L67-16M51 0H71M51 8L67 14" stroke="#fff8b6" opacity={horn} strokeWidth="5"/>
    </g>
    {Array.from({length:9},(_,i)=><g key={i} transform={`translate(${32+82*i} 12)`}>
      <path d="M0 0Q-5 32 -33 36Q-33 9 0 0Z" fill="#f3b432" transform={`rotate(${-12*bass})`}/>
      <path d="M0 0Q5 32 33 36Q33 9 0 0Z" fill="#b3dd66" transform={`rotate(${12*pluck})`}/>
      <circle r="7" fill="#963767"/>
    </g>)}
  </g>;
}

export function SuspendedBridge({exercise,run,safe,still,style}){
  const {rest,lit,progress}=bridgeState(exercise.events,run.display,exercise.end);
  const disturbed=!safe&&rest?.played;
  const recovery=!safe&&run.flashAt>=0&&run.display-run.flashAt<.7&&!run.combo;
  return <g>
    <Village style={style}/>
    {style&&<BandArt run={run} style={style} still={still}/>}
    <rect y="124" width="720" height="82" fill="#fffbe7" opacity=".8"/>
    {Array.from({length:6},(_,i)=><g key={i} transform={`translate(${76+112*i} ${214+6*Math.min(i,5-i)})`}>
      <path d="M0 0v19" stroke="#633941" strokeWidth="4"/>
      <rect x="-9" y="13" width="18" height="23" rx="6" fill={i<lit?'#fff33d':'#684435'} stroke="#573f42" strokeWidth="3"/>
      {i<lit&&<path d="M-16 17l-7 -4m39 4 7 -4M0 41v6" stroke="#fff4a9" strokeWidth="4"/>}
    </g>)}
    {recovery&&<path d="M8 193Q76 266 155 193M21 203L124 214M40 217L148 200" stroke="#ffdc8f" strokeWidth="5" fill="none"/>}
    <g transform={`translate(${still?220:167+progress*483} 60)`}>
      <circle r="19" fill="#fff6a2" opacity=".65"/>
      <path d="M0 0Q-23 -22 -21 -7Q-18 2 0 0Q18 2 21 -7Q23 -22 0 0" fill="white" stroke="#363957" strokeWidth="2"/>
      <ellipse rx="7" ry="11" fill="#ffdb21" stroke="#363957" strokeWidth="3"/>
    </g>
    <g transform="translate(236 98)" fill="#b9e35f" stroke="#294834" strokeWidth="3" strokeLinecap="round">
      <path d="M0 6Q-64 3 -48 -18Q-34 -27 -36 -14Q-41 -9 -45 -14" fill="none" strokeWidth="6"/>
      <ellipse rx="28" ry="12"/><ellipse cx="22" cy="-6" rx="18" ry="15"/>
      <path d="M-14 3l-10 12h8M8 4l10 11h7" fill="none"/>
      {disturbed?<circle cx="27" cy="-10" r="5" fill="#fff"/>:<path d="M21 -10q5 6 10 0" fill="none"/>}
      {rest&&<text x="69" y="-2" fontSize="23" stroke="white" paintOrder="stroke" fill="#173348">{disturbed?'!':'Zzz'}</text>}
    </g>
  </g>;
}
