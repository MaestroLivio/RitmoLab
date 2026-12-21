import React from 'react';
import {pilots} from './pilots';
import {PilotBackdrop} from './PilotArt';

const series=n=>Array.from({length:n},(_,i)=>i);
const ink='#27244b',cream='#fff4cd',gold='#ffbd45',coral='#f36a58',mint='#55dbbb',blue='#6294eb';
const star='M0-41L12-14L42-12L20 9L25 39L0 24L-25 39L-20 9L-42-12L-12-14Z';

function Drum({color=coral}){
  return <g>
    <path d="M-39-12L-29 31Q0 45 29 31L39-12Z" fill={color}/>
    <path d="M-32 2L-15 28L0 6L15 28L32 2" fill="none" stroke={cream}/>
    <ellipse cy="-11" rx="39" ry="14" fill={cream}/>
    <path d="M-35-43L-7-13M35-43L10-13" strokeWidth="7"/>
  </g>;
}
function Crab(){
  return <g fill={coral}>
    <path d="M-19 8L-35 22M19 8L35 22M-12 16L-20 31M12 16L20 31M-23 4L-38-9M23 4L38-9"/>
    {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
      <path d="M34-3Q21-14 32-27L37-17L47-23Q54-6 34-3Z"/>
      <circle cx="11" cy="-14" r="10" fill="white"/><circle cx="11" cy="-14" r="2" fill={ink}/>
    </g>)}
    <ellipse cy="6" rx="26" ry="16"/>
    <path d="M-7 6Q0 14 7 6" fill="none"/>
  </g>;
}
function Keys(){
  return <g>
    <rect x="-45" y="-25" width="90" height="58" rx="6" fill="white"/>
    {[-27,-9,9,27].map(x=><path key={x} d={`M${x}-25v58m-4-58h8V5h-8Z`} fill={ink} strokeWidth="2"/>)}
  </g>;
}
function Note(){
  return <g fill={gold}><ellipse cx="-8" cy="21" rx="18" ry="12" transform="rotate(-16)"/>
    <path d="M6 17V-40Q36-31 31-7L13-17V17Z"/></g>;
}
function Lantern({lit=true}){
  return <g>
    <path d="M-14-26Q0-60 14-26M0 26V43" fill="none"/>
    <rect x="-24" y="-28" width="48" height="56" rx="19" fill={lit?gold:'#d5caed'}/>
    <path d="M-17-26H17M-17 26H17M-23 0H23" fill="none"/>
    <ellipse rx="9" ry="21" fill={lit?cream:'#fff'} stroke="none"/>
  </g>;
}
function Shell(){
  return <g fill={gold}>
    <path d="M-13 30L-42-7Q-45-21-30-22Q-27-38-13-31Q0-48 13-31Q27-38 30-22Q45-21 42-7L13 30Z"/>
    <path d="M-30-19L-9 24M-13-28L-4 23M13-28L4 23M30-19L9 24" fill="none" stroke="#984036" strokeWidth="3"/>
    <circle cy="25" r="12" fill="white"/>
  </g>;
}
function Emblem({id}){
  switch(id){
    case 'hunt':return <Shell/>;
    case 'high':return <><path d="M-46 9L-5-7L25-39L17-9L46-18L22 11L-13 28L-11 13Z" fill={gold}/><path d="M-37 34L38-35M15-34H38V-12" fill="none"/></>;
    case 'echo':return <>{[-1,0,1].map(i=><path key={i} transform={`translate(${28*i} ${Math.abs(i)*-10})`} d="M-13-24L0-39L13-24V4L0 33L-13 4Z" fill={i?mint:gold}/>)}</>;
    case 'detect':return <><rect x="-42" y="-19" width="66" height="49" rx="9" fill="#c78247"/><path d="M-22-19V-30H1V-19M-42 2H22" fill="none"/><circle cx="13" cy="-9" r="23" fill="#b9f1fb"/><path d="M29 9L45 36" strokeWidth="10"/><g transform="translate(12 -9) scale(.43)"><Note/></g></>;
    case 'bridge':return <><path d="M-40 36V-35M40 36V-35M-40-26Q0 16 40-26M-36 17H36" fill="none" strokeWidth="6"/>{[-2,-1,0,1,2].map(i=><rect key={i} x={i*15-7} y={i?10:-7} width="14" height="20" rx="3" fill={i?'#dd954e':gold}/>)}</>;
    case 'twins':return <>{[-1,1].map(i=><g key={i} transform={`translate(${i*23} ${i*13}) scale(.57)`}><Crab/></g>)}</>;
    case 'fly':return <><ellipse rx="29" ry="42" strokeWidth="10" fill="none" stroke={gold}/><path d="M-9-3Q-48-36-46-5Q-46 18-9 20M9-3Q48-36 46-5Q46 18 9 20" fill="white"/><circle r="14" fill={mint}/></>;
    case 'sing':return <><path d={star} fill={gold}/><path d="M-20 45L4 6L17 16L-16 48Z" fill={blue}/><circle cx="12" cy="5" r="15" fill="white"/><path d="M4-4L21 12" fill="none"/></>;
    case 'answer':return <Lantern/>;
    case 'lift':return <><rect x="-29" y="-30" width="58" height="69" rx="4" fill={mint}/><path d="M-29-12H29M0-12V38M-10-37L0-46L10-37M-8 9V17M8 9V17" fill="none"/></>;
    case 'slide':return <><path d="M-44 24Q-20-64 4-6T43-26M-44 35Q-20-53 4 5T43-15" fill="none"/><rect x="-33" y="-33" width="37" height="20" rx="5" fill={coral}/><circle cx="-24" cy="-12" r="5" fill={cream}/><circle cx="-8" cy="-12" r="5" fill={cream}/></>;
    case 'choir':return <>{[-1,1,0].map(i=><g key={i} transform={`translate(${i*27} ${i?-12:8})`}><path d="M-20 27Q0-15 20 27Z" fill={i?blue:coral}/><circle cy="-7" r="17" fill={cream}/><ellipse rx="4" ry="5" fill={ink}/></g>)}</>;
    case 'drum':return <Drum/>;
    case 'jump':return <><rect x="-45" y="15" width="39" height="20" rx="8" fill="#d08a43"/><rect x="7" y="15" width="39" height="20" rx="8" fill="#d08a43"/><path d="M-27 4Q0-66 28-2L12-7M28-2L35-19" fill="none" strokeWidth="6"/></>;
    case 'body':return <><circle cy="-29" r="13" fill={gold}/><path d="M-10-14H10L17 12H-17Z" fill={coral}/><path d="M-11-8L-32 2L-39-20M11-8L32 2L39-20M-9 14L-20 39M9 14L20 39" strokeWidth="8" fill="none"/></>;
    case 'crazy':return <>{[0,1,2,3].map(i=><g key={i} transform={`translate(${i*22-33} ${i*4-6})`}><rect x="-10" y="-31" width="20" height="62" rx="6" fill={[coral,gold,mint,blue][i]}/><circle cy="-17" r="2"/></g>)}</>;
    case 'train':return <><path d="M-39 24V-29H-6V-6H15V-22H29V-6L42 2V24Z" fill={coral}/><rect x="-31" y="-21" width="16" height="17" fill={cream}/>{[-23,20].map(x=><circle key={x} cx={x} cy="26" r="12" fill={gold}/>)}</>;
    case 'duel':return <>{[-1,1].map(i=><g key={i} transform={`translate(${i*24} ${i*12}) scale(.6)`}><Drum color={i<0?blue:coral}/></g>)}</>;
    case 'drop':return <><path d="M0-44C-9-30-34-4-23 10Q0 33 23 10C34-4 9-30 0-44Z" fill="#66dff4"/><path d="M-14-1Q-14 7-6 9" stroke="white"/><path d="M-38 25H38M-26 37H26"/></>;
    case 'staff':return <>{series(5).map(i=><path key={i} d={`M-44 ${i*12-24}H44`} strokeWidth="2"/>)}<Note/></>;
    case 'post':return <><rect x="-41" y="-25" width="82" height="56" rx="5" fill={cream}/><path d="M-39-23L0 8L39-23" fill={gold}/><circle cy="8" r="9" fill={coral}/></>;
    case 'rock':return <><path d="M-42-8L-15-39L22-34L42-5L31 31L-8 42L-35 28Z" fill="#8f78ca"/><circle cx="-22" cy="-10" r="8" fill="#615194"/><g transform="translate(5 4) scale(.7)"><Note/></g></>;
    case 'build':return <>{[-1,0,1].map(i=><rect key={i} x={i*31-15} y={i*-13-15} width="30" height="30" rx="5" fill={[coral,gold,mint][i+1]}/>)}</>;
    case 'run':return <Keys/>;
    case 'conduct':return <><path d="M-35 30L33-39" strokeWidth="9"/><path d="M-21 17Q-1 48 20 22L5 9L-11 2Z" fill={gold}/><path d="M-32-26L-8-12M-12-40L-5-23" stroke={coral}/></>;
    case 'band':return <><path d="M9-7L35-41L44-32L16 0Q35 13 10 21Q-13 55-35 30Q-51 8-20 0Q-16-19 9-7Z" fill={coral}/><circle cx="-9" cy="10" r="10" fill={cream}/><path d="M-25 17L-15 28"/></>;
    case 'quest':return <><path d="M-38 38V-14Q0-66 38-14V38Z" fill={gold}/><path d="M-23 38V-7Q0-38 23-7V38Z" fill="#564696"/><path d="M-11 8H12L4 0M12 8L4 16" fill="none" stroke="white"/></>;
    case 'compose':return <><path d="M-36-35H24V39H-36Z" fill={cream}/><g transform="translate(-10 2) scale(.63)"><Note/></g><path d="M3 32L9 9L36-28L47-18L21 19Z" fill={gold}/></>;
    case 'master':return <><path d="M-33 20L-45-24L-15-5L0-36L15-5L45-24L33 20Z" fill={gold}/><rect x="-34" y="19" width="68" height="14" rx="5" fill={coral}/><circle r="7" fill={mint}/></>;
    case 'final':return <><path d="M-13 31H13M0 27V10M-22-20H-39Q-39 4-16 4M22-20H39Q39 4 16 4" fill="none" strokeWidth="7"/><path d="M-26-31H26Q25 13 0 15Q-25 13-26-31Z" fill={gold}/><path transform="translate(0 -10) scale(.33)" d={star} fill="white"/></>;
  }
}

export function GameIcon({id}){
  return <svg viewBox="-54 -54 108 108" aria-hidden="true" fill="none" stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <Emblem id={id}/>
  </svg>;
}

export function MusicalMark({event:e,width}){
  const hit=!!e.result?.grade;
  switch(e.kind){
    case 'detect':return <g stroke={ink} strokeWidth="4">
      <path d="M-19-24V-40H19V-24" fill="none"/>
      <rect x="-47" y="-29" width="94" height="59" rx="8" fill={hit?mint:gold}/>
    </g>;
    case 'drop':return <path d="M0-51Q-56 4-24 26Q0 42 24 26Q56 4 0-51Z" fill={hit?mint:'#82ddff'} stroke={ink} strokeWidth="3"/>;
    case 'train':return <g stroke={ink} strokeWidth="5" fill={gold}>
      <path d="M-171 18H171"/>{[-115,115].map(x=><circle key={x} cx={x} cy="30" r="13"/>)}
    </g>;
    case 'build':case 'bridge':return <rect x="-33" y="-30" rx="6" width="66" height="60" fill={hit?mint:gold} stroke={ink} strokeWidth="4" strokeDasharray={hit?undefined:'8 3'}/>;
    case 'sing':return <path d={star} fill={gold} stroke={ink} strokeWidth="3"/>;
    case 'slide':return <path transform={`translate(${width*.55} 0)`} d={e.to>e.target?'M-10-12L0-22L10-12':e.to<e.target?'M-10 12L0 22L10 12':'M-10-16H10'} fill="none" stroke={ink} strokeWidth="4"/>;
    case 'crazy':return <rect x="-31" y="-29" width="62" height="58" rx="8" stroke={ink} strokeWidth="3" fill={e.keys.indexOf(e.target)%2?blue:gold}/>;
    default:return null;
  }
}

export function AnswerMark({reveal}){
  return <g transform="translate(360 54)" stroke={ink} strokeWidth="3" strokeLinejoin="round">
    <rect x="-205" y="-35" width="410" height="70" rx="24" fill={cream}/>
    <g transform="translate(-159 0) scale(.67)">
      {reveal.kind==='high'?<text y="23" fontSize="68" fill={ink} stroke="none">{reveal.symbol}</text>:
        reveal.kind==='hunt'&&!reveal.correct?<circle r="34" fill="#b9f1fb"/>:<Emblem id={reveal.kind}/>}
    </g>
    <text x="24" y="7" stroke="none" fill={ink} fontSize="20">{reveal.correct?'✓ ':''}{reveal.text}</text>
  </g>;
}

export function TurnLight({listen}){
  return <g transform="translate(360 44)" stroke={ink} strokeWidth="4" strokeLinecap="round">
    <rect x="-110" y="-32" width="220" height="64" rx="32" fill={cream}/>
    <g transform={`translate(${listen?-73:73} 0) scale(.66)`}><Lantern/></g>
    <text x={listen?20:-20} y="8" fill={ink} stroke="none" fontSize="22">{listen?'Luna canta':'Tocca a te'}</text>
  </g>;
}

function Island({id}){
  const deep=id==='hunt';
  return <>
    <rect width="720" height="300" fill={deep?'#58c8de':id==='detect'?'#ffcd95':'#99e3ee'}/>
    <circle cx="563" cy="74" r="44" fill="#fff3ac"/>
    <path d="M0 177Q108 63 254 163T494 138T720 152V300H0Z" fill="#58b9a2"/>
    <path d="M0 198Q116 168 270 201T543 190T720 210V300H0Z" fill="#248bb2"/>
    <path d="M0 257Q125 222 280 269T558 256T720 258V300H0Z" fill={deep?'#16677a':'#ffe3a2'}/>
    {deep&&series(15).map(i=><circle key={i} cx={i*53} cy={23+i*83%245} r={5+i%4*4} stroke="white" fill="#fff" fillOpacity=".15" strokeWidth="2"/>)}
    {id==='high'&&[0,1,2].map(i=><path key={i} transform={`translate(${i*246} ${i%2*104+42})`} d="M0 0H174Q216 0 196-24Q178-41 160-19M30 14H135Q163 14 154 30" stroke="white" strokeWidth="6" strokeLinecap="round" fill="none"/>)}
    {id==='detect'&&<g fill="#a14a36" stroke="#423457" strokeWidth="4">
      <path d="M588 201L604 44H641L659 201Z" fill={cream}/><path d="M603 69H643V110H598ZM594 145H651L654 174H591Z"/>
      <path d="M583 45L623 10L663 45Z"/><rect x="610" y="49" width="27" height="21" fill={gold}/>
      <path d="M0 236H720V300H0Z" fill="#bf8150"/>{series(11).map(i=><path key={i} d={`M${i*72} 236L${i*85-65} 300`}/>)}
    </g>}
    {id==='bridge'&&<g stroke="#59403f" strokeWidth="6" fill="none">
      <path d="M29 284V48M690 284V48M29 62Q356 294 690 62"/>
      {series(11).map(i=><path key={i} d={`M${62+i*60} ${83+95*Math.sin(Math.PI*(i+.5)/11)}V240`}/>)}
    </g>}
    {id==='twins'&&[-1,1].map(i=><g key={i} transform={`translate(${360+i*244} 228) scale(1.6)`} stroke={ink} strokeWidth="3"><Crab/></g>)}
  </>;
}

function Valley({id}){
  return <>
    <rect width="720" height="300" fill={id==='sing'?'#514788':id==='answer'?'#9e7bce':'#c3b4fe'}/>
    {series(24).map(i=><path key={i} d={star} transform={`translate(${i*97%720} ${16+i*37%150}) scale(${.09+i%3*.065})`} fill="#fff5aa"/>)}
    <path d="M0 197L120 70L216 198L390 54L566 179L658 68L720 143V300H0Z" fill="#8777c7"/>
    <path d="M0 264Q81 173 174 254T390 235Q540 183 720 253V300H0Z" fill="#5a559e"/>
    {id==='sing'&&<path d="M0 35L97 53L194 90L291 127L388 14L485 51L582 88L679 125" fill="none" stroke="#fff5ac" strokeWidth="2" strokeDasharray="5 6"/>}
    {id==='answer'&&<g stroke={ink} strokeWidth="4"><path d="M0 0Q360 106 720 0" fill="none"/>{series(7).map(i=><g key={i} transform={`translate(${60+i*100} ${38+40*Math.sin(i*Math.PI/6)}) scale(.7)`}><Lantern/></g>)}</g>}
    {id==='lift'&&series(8).map(i=><g key={i} transform={`translate(${i*100} ${46+i%3*34})`}>
      <rect width="80" height="280" rx="15" fill="#715395"/>
      {series(4).map(j=><rect key={j} x="14" y={18+j*56} width="52" height="38" rx="6" fill={j%2?'#f4c783':'#cbbeff'}/>)}
    </g>)}
    {id==='slide'&&<g fill="none" stroke="#674268">
      {series(13).map(i=><path key={i} d={`M${i*60} 300V${145-91*Math.cos(i*Math.PI/4)}`} strokeWidth="5"/>)}
      {[0,14].map(i=><path key={i} transform={`translate(0 ${i})`} d="M0 54C110 54 130 236 240 236S370 54 480 54S610 236 720 236" strokeWidth="7"/>)}
    </g>}
    {id==='choir'&&series(7).map(i=><path key={i} transform={`translate(${i*111} 0)`} d="M0 233V106Q0 42 46 21Q92 42 92 106V233Z" fill={[gold,'#dc9aca',mint][i%3]} stroke="#5d4474" strokeWidth="7"/>)}
    {id!=='lift'&&series(9).map(i=><ellipse key={i} cx={i*95} cy={298-i%3*12} rx="73" ry="43" fill="#fff6ec"/>)}
  </>;
}

function Grove({id}){
  return <>
    <rect width="720" height="300" fill={id==='duel'?'#f8bc85':'#b0e8ac'}/>
    <circle cx="356" cy="127" r="102" fill="#ffedac"/>
    <path d="M0 189Q132 38 286 184T720 106V300H0Z" fill="#53ac79"/>
    <path d="M0 213Q133 164 358 221T720 164V300H0Z" fill="#257c61"/>
    {id==='drum'&&[120,145,170,195].map(r=><circle key={r} cx="360" cy="148" r={r} fill="none" stroke={cream} strokeWidth="6"/>)}
    {id==='body'&&series(8).map(i=><path key={i} transform={`translate(${i*96} 0)`} d="M0-10Q-32 45 3 98Q19 89 0 69Q16 68 23 43Q-3 43 0 63Q-20 38 0-10" fill="#157856"/>)}
    {id==='crazy'&&series(13).map(i=><rect key={i} x={i*57-5} y={-20-i%4*19} width="46" height="109" rx="17" fill={[gold,coral,'#7195da',mint][i%4]} stroke="#634151" strokeWidth="4"/>)}
    {id==='train'&&<g stroke="#494055" strokeWidth="5"><path d="M0 151H720V300H0Z" fill="#d99368"/>
      {series(6).map(i=><path key={i} transform={`translate(${i*120} 0)`} d="M12 301V224A48 48 0 0 1 108 224V301" fill="#2b756b"/>)}</g>}
    {id==='duel'&&[82,638].map((x,i)=><g key={x} transform={`translate(${x} 187)`} stroke="#54374f" strokeWidth="5">
      <path d="M-56 52V-40H56V52Z" fill={cream}/><path d="M-75-36L0-113L75-36Z" fill={i?coral:blue}/><path d="M-17 52V6A17 17 0 0 1 17 6V52" fill="#54374f"/>
    </g>)}
  </>;
}

function Town({id}){
  if(id==='rock')return <>
    <rect width="720" height="300" fill="#272253"/>
    {series(50).map(i=><circle key={i} cx={i*109%720} cy={i*67%300} r={1+i%3} fill="white"/>)}
    <g transform="translate(565 65) rotate(-21)"><circle r="51" fill="#d598c3"/><ellipse rx="88" ry="13" fill="none" stroke={gold} strokeWidth="9"/></g>
  </>;
  return <>
    <rect width="720" height="300" fill={id==='drop'?'#7cbce2':id==='run'?'#efb3a5':'#abd3fd'}/>
    {series(12).map(i=><g key={i} transform={`translate(${i*62} ${80+i*47%131})`}>
      <rect width="59" height="236" fill={['#536ba2','#688fce','#837cb6'][i%3]}/>
      {series(10).map(j=><rect key={j} x={9+j%2*25} y={10+Math.floor(j/2)*29} width="15" height="19" rx="2" fill={(i+j)%3?'#b9defa':'#ffe39a'}/>)}
    </g>)}
    {id==='drop'&&series(10).map(i=><ellipse key={i} cx={i*85} cy={i%3*13} rx="69" ry="36" fill="#edf6ff"/>)}
    {id==='staff'&&series(5).map(i=><path key={i} transform={`translate(0 ${i*11})`} d="M0 36Q135-7 355 32T720 28" stroke="#384890" strokeWidth="3" fill="none"/>)}
    {id==='build'&&<g stroke="#41335d" strokeWidth="7" fill="none"><path d="M78 260V27L334 52H12L78 27L155 52M296 52V92"/><rect x="278" y="92" width="36" height="36" fill={gold}/></g>}
    {['drop','run'].includes(id)&&series(4).map(i=><g key={i} transform={`translate(${90+i*180} 258) scale(2 1.5)`} stroke={ink} strokeWidth="2"><Keys/></g>)}
  </>;
}

function Festival({id}){
  return <>
    <rect width="720" height="300" fill={id==='quest'?'#f7b578':'#603260'}/>
    {id==='quest'?series(4).map(i=><g key={i} transform={`translate(${97+i*175} 162) scale(2.35)`} stroke={ink} strokeWidth="3"><Emblem id="quest"/></g>):
      series(6).map(i=><path key={i} transform={`translate(${i*130+35} 0)`} d="M-12 0H12L98 257H-98Z" fill={[gold,'#e794b4',blue][i%3]} opacity=".63"/>)}
    {id==='band'&&[50,670].map(x=><g key={x} transform={`translate(${x} 155)`} stroke="#292142" strokeWidth="6">
      <rect x="-44" y="-108" width="88" height="201" rx="12" fill="#463954"/>
      {[-50,35].map(y=><g key={y}><circle cy={y} r="34" fill="#b0a7d5"/><circle cy={y} r="16" fill="#564771"/></g>)}
    </g>)}
    {id==='compose'&&series(11).map(i=><g key={i} transform={`translate(${37+66*i} ${32+i*31%97}) rotate(${i%2?18:-20}) scale(.56)`} stroke={ink} strokeWidth="3"><Note/></g>)}
    {id==='master'&&series(14).map(i=><path key={i} transform={`translate(${52*i} 0)`} d="M0 0H51L24 44Z" fill={i%2?gold:coral}/>)}
    {id==='final'&&[0,1].map(i=><path key={i} transform={i?'translate(720 0) scale(-1 1)':undefined} d="M0 0H360Q263 70 132 55Q127 138 55 179L100 300H0Z" stroke="#ffbf59" strokeWidth="6" fill="#ac2750"/>)}
    <path d="M0 239Q360 222 720 239V300H0Z" fill="#db8863"/>
    {series(18).map(i=><circle key={i} cx={20+i*40} cy="280" r="10" fill={cream}/>)}
  </>;
}

const worlds=[Island,Valley,Grove,Town,Festival];
export const GameBackdrop=React.memo(function GameBackdrop({id,world}){
  if(pilots.includes(id))return <PilotBackdrop kind={id}/>;
  const Art=worlds[world];
  return <svg className="gym-land" data-game={id} viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <Art id={id}/>
  </svg>;
});
