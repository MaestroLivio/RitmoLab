import React from 'react';
import { StaffGlyph } from '../components/StaffGlyph';
import { noteColor } from '../engine/NoteColors';
import { settingsManager } from '../engine/SettingsManager';
import { degree, label, nameOf, shapes, worlds, clamp, voiceHeight, vocalY, pitchLabel } from './music';
import { position, turnAt } from './performance';
import { notation, Score } from './Score';
import { Baton, Crystals, Envelope, Log } from './PilotArt';
import { SuspendedBridge } from './SuspendedBridge';
import { GameBackdrop, MusicalMark, TurnLight, AnswerMark } from './GameArt';
import { nextSection } from './festival';
import { durationLabel, hiddenTarget, entrance, pilots, sections } from './pilots';

const list=n=>Array.from({length:n},(_,i)=>i);
const offset=m=>((degree(m)%7)+7)%7;
export const symbol=m=>typeof m==='number'?shapes[offset(m)]:nameOf(m);
export const ink=m=>typeof m==='number'?noteColor(label(m).replace(/[♯♭²₋]/g,''),settingsManager.get('noteColors')):'#17518c';
export function Friend({world=5,bounce=0,happy=false,singing=false,costume={},pose}) {
  const fur=['#27b795','#fdfbff','#b46239','#7960b3','#ffbd39','#40c9da'][world];
  return <svg viewBox="0 0 120 120" aria-hidden="true" className="gym-friend">
    <ellipse cx="60" cy="109" rx="39" ry="6" fill="#17254d" opacity=".17"/>
    <g transform={`translate(0 ${-bounce*6}) rotate(${happy?7:-3} 60 60)`} stroke="#25224a" strokeWidth="3" strokeLinejoin="round">
      {world===4&&list(10).map(i=><circle key={i} cx="60" cy="24" r="20" transform={`rotate(${i*36} 60 59)`} fill="#e26a28"/>)}
      {world===2&&[22,98].map(x=><circle key={x} cx={x} cy="57" r="18" fill="#f3a570"/>)}
      {world===3&&<path d="M22 52L16 11 51 27H72L105 11 98 57" fill={fur}/>}
      {world===1&&<path d="M24 49Q8 21 41 23Q60 -13 80 22Q111 19 99 53" fill="white"/>}
      {(world===5||world===0)&&<path d="M44 32Q18 -2 57 16Q85 -10 74 31" fill="#ff6385"/>}
      <path d="M18 64C13 13 104 3 102 63Q103 104 61 104Q18 104 18 64Z" fill={fur}/>
      <path d="M27 67Q24 31 60 46Q98 31 94 68Q93 95 60 97Q27 94 27 67" stroke="none" fill="#fff5d8"/>
      {[43,77].map(x=><g key={x}>
        {happy?<path d={`M${x-7} 62q7 -13 14 0`} fill="none" strokeLinecap="round" strokeWidth="5"/>:
          <><ellipse cx={x} cy="59" rx="6" ry="9" fill="#25224a"/><circle cx={x+2} cy="56" r="3" stroke="none" fill="white"/></>}
        <ellipse cx={x<60?35:85} cy="73" rx="7" ry="4" fill="#ff9399" stroke="none"/>
      </g>)}
      <path d={world===0||world===3?'M50 72Q60 64 71 72L59 86Z':singing?'M51 77Q60 63 69 77Q60 97 51 77Z':'M48 75Q60 91 72 75Q60 79 48 75Z'} fill="#ff8760"/>
      <path d={pose==='listen'?'M28 88Q1 90 9 54Q19 37 25 54L21 68L32 78ZM95 86Q121 87 110 92Q103 101 90 94':
        pose==='play'?'M23 86Q-4 87 10 92Q16 101 29 94M89 83L108 65L104 59L117 61L116 76L111 72L97 95Z':
        `M23 86Q-4 ${happy?30:87} 10 92Q16 101 29 94M95 86Q121 ${happy?30:87} 110 92Q103 101 90 94`} fill={fur}/>
      {pose==='listen'&&<path d="M9 29Q-2 38 6 46M18 32Q11 38 15 43" strokeLinecap="round" fill="none"/>}
      {world===5&&<><path d="M17 65C-2 0 121 -5 102 65" fill="none" strokeWidth="5"/>
        <path d="M11 53v18h12V53ZM97 53v18h12V53Z" fill="#ffb629" strokeWidth="5"/></>}
      {costume.badge&&<circle cx="60" cy="101" r="8" fill="#ffcc25"/>}
      {costume.hat&&<path d="M23 33H97L79 25V5H42V25Z" fill="#413676"/>}
      {costume.glasses&&<path d="M24 49H96L91 66Q74 76 64 59H56Q46 76 29 66Z" fill="#312e65" fillOpacity=".72"/>}
    </g>
  </svg>;
}

export function Landscape({world:w,beat=0,lights=0,still=false}) {
  const tint=worlds[w][2];
  const pulse=still?0:Math.cos(beat*Math.PI*2);
  const unlocked=[1,5,15,30,60,120,240,360].filter(n=>lights>=n).length;
  return <svg className="gym-land" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <circle cx="580" cy="68" r="53" fill="#fff2b1"/>
    {[0,1,2].map(i=><path key={i} transform={`translate(${i*308-(still?0:beat*3%308)} ${35+27*(i%2)})`}
      d="M0 22Q-2 1 17 7C26 -21 61 -12 66 8Q95 0 98 22Z" fill="white" opacity=".7"/>)}
    <path d="M0 195Q110 70 230 158T440 149T720 152V300H0" fill={tint} opacity=".28"/>
    <g transform={`translate(${still?0:-(beat*10%144)} 0)`}>
      {list(7).map(i=><g key={i} transform={`translate(${i*144} ${i%2*22})`} fill={tint}>
        {w===1?<><path d="M-120 244L23 51 158 244"/><path d="M-17 105L23 51 60 105 27 91 17 108 7 92" fill="white"/></>:
          w===3?<><rect y="90" width="116" height="180" rx="12"/>{list(16).map(j=><rect key={j} x={12+j%4*25} y={105+Math.floor(j/4)*24} width="14" height="16" rx="3" fill={j<lights+3+pulse?'#ffe981':'#749ce3'}/>)}</>:
          w===4?<><path d="M0 141L68 62 136 141V260H0Z" fill="#fff5cc"/><path d="M0 141L68 62 30 141V260H0ZM54 141L68 62 82 141V260H54ZM106 141L68 62 136 141V260H106Z" fill="#ed536b"/></>:
          <g transform={`rotate(${pulse*2} 50 231)`}><path d="M38 236Q60 160 27 105Q76 154 64 236" fill="#82534c"/>
            <path d="M30 116Q-8 119 -34 164Q-28 91 22 103Q-19 71 -47 88Q-3 40 33 90Q70 21 116 74Q68 64 47 103Q113 78 120 151Q70 107 30 116" fill={w===0?'#089573':'#15624b'}/></g>}
      </g>)}
    </g>
    <path d="M0 221Q130 197 245 228T480 221T720 222V300H0" fill={w===0?'#16bbda':tint}/>
    {list(unlocked).map(i=><g key={i} transform={`translate(${360+(i%2?-1:1)*Math.ceil(i/2)*83} ${213+(i%3)*8+pulse*4})`} stroke="#27234e" strokeWidth="3" strokeLinejoin="round">
      {w===0?<><path d="M-31 0H31L19 15H-16Z" fill="#ffb448"/><path d="M0 -51V0M-3 -47L-27 -6H-3Z" fill="#fff5c3"/>
        <path d="M5 -42L26 -7H5Z" fill="#ee6280"/></>:
       w===1?<><path d="M-8 -7Q-44 -39 -37 -5Q-28 11 -6 6M8 -7Q44 -39 37 -5Q28 11 6 6" fill="#fff6cd"/>
        <ellipse rx="11" ry="17" fill="#ffba38"/><path d="M-6 -4L0 3L6 -4" fill="none"/></>:
       w===2?<><circle cy="-23" r="20" fill="#8ad362"/><circle cx="-11" cy="-41" r="7" fill="white"/><circle cx="11" cy="-41" r="7" fill="white"/>
        <path d="M-10 -25Q0 -13 10 -25" fill="none"/><path d="M-21 -10H21L17 14H-17Z" fill="#ffb745"/>
        <ellipse cy="-10" rx="21" ry="6" fill="#ffedbd"/><path d={`M-27 ${-26+pulse*7}L-13 -10M27 ${-26-pulse*7}L13 -10`} strokeLinecap="round"/></>:
       w===3?<><path d="M0 16V-42" strokeWidth="5"/><path d="M-13 -49L0 -66 13 -49V-27H-13Z" fill="#ffe478"/></>:
       <><path d="M0 14Q16 -3 0 -21" fill="none"/><ellipse cy="-41" rx="17" ry="21" fill={['#ffd74d','#31d4c2','#f67ca7'][i%3]}/></>}
    </g>)}
    {list(Math.min(24,lights)).map(i=><text key={i} x={22+i*87%690} y={275-16*(i%3)+pulse*3} fontSize="27" fill="#ffeb83">★</text>)}
  </svg>;
}

const Backdrop=React.memo(Landscape);
const staffY=m=>213-degree(m)*12;
function Staff({meter,bass}) {
  return <g fill="#20315c">
    {list(5).map(i=><path key={i} d={`M0 ${93+24*i}h720`} stroke="#304367" strokeWidth="1.6"/>)}
    <text className="music-glyph" fontSize="92" x="8" y={bass?117:165}>{bass?'\uE062':'\uE050'}</text>
    <text x="80" y="130" fontSize="28">{meter[0]}</text><text x="80" y="172" fontSize="28">{meter[2]}</text>
  </g>;
}
export function MiniNote({m}){
  return <svg viewBox="0 0 84 90" width="60" height="66" aria-label="Posizione sul rigo">
    {list(5).map(i=><path key={i} d={`M0 ${25+i*10}h84`} stroke="currentColor"/>)}
    <StaffGlyph x={44} y={75-degree(m)*5} ledger={degree(m)<=0||degree(m)>=12} stemUp={degree(m)<6}
      accidental={accidental(m)} color="currentColor"/>
  </svg>;
}
function accidental(m){return label(m).includes('♯')?1:label(m).includes('♭')?-1:null;}
function Journey({r,kind,pulse,active,beat,height}){
  if(kind==='drum'||kind==='duel')return <g transform={`translate(52 232) scale(1 ${active?.85:1})`} stroke="#292452" strokeWidth="4">
    <path d="M-37 -22V23Q0 42 37 23V-22" fill="#ed745b"/>
    <path d="M-36 -20L-18 25 0 -13 18 25 36 -20" stroke="#ffe8a6" fill="none"/>
    <ellipse cy="-21" rx="37" ry="13" fill={active?'#ffe989':'#fff8e4'}/>
    <path d={`M-37 -64L-16 ${active?-19:-34}M37 -64L16 ${active?-19:-34}`} strokeLinecap="round" strokeWidth="7"/>
  </g>;
  if(kind==='post')return <g transform={`translate(50 ${244-pulse*4})`} stroke="#292452" strokeWidth="4">
    <path d="M-33 -34H33V9H-33Z" fill="#fff6da"/><path d="M-33 -34L0 -7 33 -34" fill="#ffbc5f"/>
  </g>;
  if(kind==='echo'||kind==='answer'||kind==='twins')return <g fill="none" stroke="#584898" strokeWidth="5" strokeLinecap="round">
    {[0,1,2].map(i=><path key={i} opacity={.45+pulse*.45} d={`M${55+i*15} ${224-i*9}q${14+i*12} ${15+9*i} 0 ${30+i*18}`}/>)}
  </g>;
  if(kind==='choir')return <g>{[0,1,2].map(i=><svg key={i} x={4+i*37} y={230-(i%2)*18-pulse*4} width="49" height="49">
    <Friend world={i} singing={pulse>.35} happy={active}/>
  </svg>)}</g>;
  if(kind==='bridge')return <g>
    <path d="M0 235Q360 290 720 235" fill="none" stroke="#286681" strokeWidth="8"/>
    {list(Math.min(16,r.cleared)).map(i=><rect key={i} x={i*45} y={220+32*Math.sin(i/16*Math.PI)} width="42" height="21" rx="4" fill="#e69f49" stroke="#662d18" strokeWidth="2"/>)}
  </g>;
  if(kind==='lift')return <g>
    <path d="M104 10V290M176 10V290" stroke="#413576" strokeWidth="5"/>
    {(!r.mic||r.pitch!=null)&&<rect x="106" y={height(r.pitch??r.history.at(-1)??60)-25} width="68" height="50" rx="8" fill="#7449a4" opacity=".62"/>}
  </g>;
  if(kind==='train')return <g stroke="#46346d" strokeWidth="5">
    <path d="M0 216H720M0 239H720" />
    {list(17).map(i=><path key={i} d={`M${i*48-beat*64%48} 216v23`}/>)}
    <path d="M24 205V131H79V159H123V205Z" fill="#d35347"/>
    {[48,100].map(cx=><circle key={cx} cx={cx} cy="205" r="13" fill="#ffe582"/>)}
  </g>;
  if(kind==='compose'||kind==='build')return <g>{r.history.map((m,i)=>
    <text key={i} x={95+72*i} y="286" fontSize="22" fill={ink(m)}>{nameOf(m)}</text>)}</g>;
  if(kind==='body')return <g transform={`translate(43 ${132-pulse*4})`} stroke="#40375c" strokeWidth="9" strokeLinecap="round" fill="none">
    <circle cy="-33" r="19" fill="#ffcd84"/>
    <path d="M0 -14V29L-18 68M0 29L18 68"/>
    <path d={r.history.at(-1)==='thighs'?'M-15 38L0 0 15 38':active?'M-5 -2L-30 14 0 0 30 14 5 -2':'M-29 -14L0 0 29 -14'}/>
  </g>;
  if(['final','conduct','band'].includes(kind))return <g>{list(Math.min(20,3+r.cleared)).map(i=>
    <g key={i} transform={`translate(${i*37+10} ${300-pulse*(i%3+1)*5})`}>
      <circle r="19" fill={['#794782','#34508d','#d55364'][i%3]}/>
      <path d="M-10 3L-20 -21M10 3L20 -21" stroke="#423156" strokeWidth="5" strokeLinecap="round"/>
    </g>)}</g>;
  return null;
}
export function Scene({exercise:x,run:r,options:o,current}) {
  const {game,events,anticipation,beats}=x;
  const {world:w}=game;
  const stage=r.stage||x.stage;
  const beat=r.display;
  const resting=['drum','jump'].includes(current.kind)&&events.some(e=>e.rest&&beat>=e.at&&beat<e.at+e.duration);
  const pulse=resting||o.still?0:1-(beat%1+1)%1;
  const staticBackground=o.still||o.light;
  const prepare=game.id==='master'&&nextSection(x,beat);
  const pose=prepare?'play':!o.demo&&x.listenTurns?.length&&beat>=r.resume?turnAt(x,beat):undefined;
  const engrave=stage>=5&&['staff','run','band','drum','jump'].includes(game.id)&&!o.orchestra;
  const score=React.useMemo(()=>notation(x,x.bass),[x]);
  const listening=current.vocal&&r.mic;
  const flow=o.orchestra?'fall':o.still||engrave||listening?'right':game.flow;
  const staff=stage>=4&&['right','side'].includes(flow)&&!['post','train'].includes(current.kind);
  const star=beat>=r.superAt&&beat<r.superAt+4*beats;
  const active=!resting&&beat-r.flashAt<.7&&r.combo>0;
  const hiding=o.mode==='Solo ascolto';
  const concealed=hiddenTarget(current,x.level,o);
  const illustrated=!o.simple&&!hiding&&!o.plain&&!o.contrast;
  const scenery=illustrated&&!game.lesson;
  const bridge=scenery&&game.id==='jump'&&x.level===3&&!o.orchestra&&!staff&&!engrave;
  const sceneId=o.orchestra?'conduct':game.id;
  const height=m=>current.vocal&&!staff?vocalY(m,o.center??64):clamp(staffY(m)-(x.bass?144:0),30,258);
  const sungY=m=>staff?clamp(213-voiceHeight(m)*12,12,288):height(m);
  const ay=typeof current.target==='number'?height(current.target):155;
  const avatarY=current.kind==='high'?155-(r.altitude||0)*50:concealed||current.free?155:current.kind==='jump'&&active?96:ay;
  return <div className={`gym-scene ${bridge?'gym-bridge':''} ${star?'gym-star':''}`} style={{background:bridge?undefined:o.plain?'#fff':o.sky?'linear-gradient(#ec8a93,#ffcf78)':worlds[w][3]}}>
    {!bridge&&(scenery?<GameBackdrop id={sceneId} world={w}/>:!o.plain&&<Backdrop world={w} beat={staticBackground?0:beat} lights={r.best} still={staticBackground}/>)}
    <svg viewBox="0 0 720 300" className="gym-track" aria-hidden="true" preserveAspectRatio={bridge?'none':'xMidYMid meet'}>
      <rect width="720" height="300" fill="white" opacity={staff||o.contrast?.91:scenery?.42:.58} rx="22"/>
      {bridge&&<SuspendedBridge exercise={x} run={r} safe={o.safe||o.demo} still={staticBackground}
        style={r.band&&!o.bridgeTrial&&o.bridgeVolume!==0?o.bridgeStyle:null}/>}
      {scenery&&current.kind==='echo'&&<Crystals exercise={x} beat={beat}/>}
      {scenery&&current.kind==='answer'&&!staff&&['listen','play'].includes(pose)&&<TurnLight listen={pose==='listen'}/>}
      {illustrated&&!pilots.includes(current.kind)&&!engrave&&current.kind!=='answer'&&<Journey r={r} kind={current.kind} pulse={o.still?0:pulse} active={active} beat={o.still?0:beat} height={sungY}/>}
      {staff?<Staff meter={x.meter} bass={x.bass}/>:stage===3&&<path d="M0 100H720M0 160H720M0 220H720" stroke="#6980ad"/>}
      {flow==='circle'?<><circle cx="360" cy="148" r="111" fill="none" stroke="#52688c" strokeWidth="4" strokeDasharray="4 9"/>
        <circle cx="360" cy="259" r={30+pulse*5} fill="none" stroke="#553498" strokeWidth="6"/></>:
        flow==='fall'||flow==='up'?<g>{current.keys.map((k,i)=>{
          const x=90+(i+.5)/current.keys.length*560;
          return <g key={k}><path d={`M${x} 12V280`} stroke="#384975" opacity=".23" strokeWidth="4"/>
            <text x={x} y={flow==='fall'?279:32} fontSize="18" stroke="white" strokeWidth="4" paintOrder="stroke">{current.kind==='conduct'?`${sections[i]} ${i+1}`:nameOf(k)}</text></g>;
        })}<path d={`M0 ${flow==='fall'?235:65}H720`} stroke="#573289" strokeWidth="6"/></g>:
        flow==='depth'?<path d="M340 45L85 240H635L380 45" stroke="#573289" strokeWidth="6" fill="#a2c2ec55"/>:
        <path d="M140 14V283" stroke="#7037a1" strokeWidth="6"/>}
      {!hiding&&current.kind==='conduct'&&flow==='fall'&&<Baton cue={entrance(events,beat)}/>}
      {!hiding&&engrave&&<Score score={score} exercise={x} beat={o.still?Math.floor(beat*2)/2:beat} scale={595/anticipation} stage={stage} ink={ink}/>}
      {!hiding&&events.map((e,i)=>{
        const left=e.at-beat;
        if(left>anticipation||left< -Math.max(.4,e.duration))return null;
        if(e.kind==='train'&&Math.floor(e.at/beats)!==Math.floor(Math.max(0,beat)/beats))return null;
        const m=typeof e.target==='number'?e.target:64;
        const mask=hiddenTarget(e,x.level,o);
        const lane=mask||e.free?.5:(e.keys.indexOf(e.target)+.5)/e.keys.length;
        const [px,y,size]=position(flow,o.still?Math.ceil(left*2)/2/anticipation:left/anticipation,lane,
          mask||e.free||stage===1&&!e.vocal||typeof e.target!=='number'?155:height(m));
        const color=e.result?.grade?'#03784e':stage>=7||mask||e.free?'#192548':ink(e.target);
        const width=595*e.duration/anticipation;
        const traditional=stage>=5&&!mask&&!e.free&&e.kind!=='post'&&typeof e.target==='number';
        const text=e.rest?'Ⅱ':mask?'?':e.free?'+':e.kind==='post'?label(m):e.kind==='conduct'?`${sections[e.keys.indexOf(e.target)]}${e.keys.indexOf(e.target)+1}`:stage<3?symbol(e.target):nameOf(e.target);
        if(scenery&&e.kind==='jump'&&!engrave)return <g className="bridge-log" key={i} transform={`translate(${px} 155)`}>
          {e.rest?<text y="12" fontSize="22" x={width/2}>Ⅱ</text>:<Log event={e} width={width} held={r.hold?.event===e} showLabel={px+width/2<685}/>}
          {bridge&&!e.rest&&!e.result&&!o.hide&&!o.demo&&width>32&&<path d="M0 -10L4 -3L11 0L4 3L0 10L-4 3L-11 0L-4 -3Z" transform="translate(0 31)" fill="#ffec52" stroke="#65350d" strokeWidth="2"/>}
        </g>;
        if(scenery&&e.kind==='post'&&!e.rest)return <g key={i} transform={`translate(${px} ${y})`}>
          <Envelope name={label(m)} delivered={!!e.result?.grade}/>
        </g>;
        const wagon=e.kind==='train';
        return <g key={i} transform={`translate(${wagon?295+(px-140)*.42:px} ${wagon?173:y}) scale(${size})`} opacity={o.orchestra&&r.enabled.size&&!r.enabled.has(e.target)?.2:e.result&&!e.vocal?.35:1}>
          {staff&&e.at%beats===0&&<path d={`M-30 ${93-y}v96`} stroke="#2f4365" strokeWidth="2"/>}
          {!engrave&&<>
          {scenery&&!e.rest&&!traditional&&<MusicalMark event={e} width={width}/>}
          {e.kind==='fly'&&<g><ellipse rx="33" ry="43" fill="none" stroke="#49346d" strokeWidth="9"/>
            <ellipse rx="33" ry="43" fill="none" stroke={e.result?.grade?'#62e5bc':'#ffce58'} strokeWidth="5"/></g>}
          {e.kind==='hunt'&&<g><circle r="40" fill="#abf4fa" fillOpacity=".75" stroke="#1b7185" strokeWidth="3"/>
            <path d="M-24 -25Q-15 -34 -3 -34" stroke="white" fill="none" strokeWidth="6" strokeLinecap="round"/></g>}
          {e.kind==='rock'&&<path d="M-42 -19L-12 -52 28 -43 50 0 28 46 -20 53 -51 17Z" fill="#765e94" stroke="#362f68" strokeWidth="5"/>}
          {!e.rest&&(e.vocal||e.kind==='jump'||e.kind==='bridge'||e.kind==='run')&&flow!=='up'&&
            <path d={`M0 ${e.vocal?sungY(m)-y:0}L${width} ${e.vocal?sungY(e.to??m)-y:0}`} stroke={color} opacity=".55" strokeWidth="21" strokeLinecap="round"/>}
          {e.kind==='train'?<g><rect x="-155" y="-25" width="310" height="50" rx="10" fill="white" stroke={color} strokeWidth="4"/>
            <rect x="-155" y="-25" width={310*(1-e.missing/beats)} height="50" fill="#65c7bb"/>
            {list(beats-1).map(j=><path key={j} d={`M${-155+(j+1)*310/beats} -25v50`} stroke="#30516c" strokeDasharray="4 4"/>)}
            <text y="8" fontSize="23" paintOrder="stroke" stroke="white" strokeWidth="5">{durationLabel(beats-e.missing)} + {e.result?.grade?durationLabel(e.missing):'?'} = {beats}</text></g>:
            traditional&&staff?<><StaffGlyph duration={Math.max(1,Math.round(e.duration*(x.meter==='6/8'?6:4)))} color="#202548" headColor={color}
              stemUp={degree(m)<6} scale={2.25} accidental={accidental(m)} ledger={degree(m)<=0||degree(m)>=12} rest={e.rest}/>
              {stage===5&&!e.rest&&<text y="43" fontSize="22">{label(m)}</text>}</>:
            traditional?<g transform="translate(-42 -45)"><rect width="84" height="90" rx="20" fill="#fff" stroke={color} strokeWidth="3"/><MiniNote m={m}/></g>:
            <><rect x={-Math.max(25,String(text).length*6.2)} y="-24" width={Math.max(50,String(text).length*12.4)} height="48" rx={e.kind==='rock'?10:23}
              stroke={color} fill={e.result?.grade?'#fff29a':'white'} strokeWidth="4"/>
              <text y="7" fontSize={String(text).length>3?17:23} fill={color}>{text}</text></>}
          {e.accent&&!e.vocal&&!e.hold&&e.kind!=='body'&&<text y={traditional?-44:-30} fontSize="20">›</text>}
          {e.hand&&<text x="34" y="-25" fontSize="18">{e.hand}</text>}
          {e.syllable&&!mask&&<text y={e.kind==='fly'?(y<75?66:-51):-33} fontSize="19"
            paintOrder="stroke" stroke="white" strokeWidth="4">{e.syllable}</text>}
          {e.hold&&<text y="-37" fontSize="19">Tieni</text>}
          {e.kind==='body'&&<path d={e.target==='clap'?'M-21 -69L0 -47 21 -69':e.target==='feet'?'M-22 -62V-37H-10M10 -49H22V-73':'M-20 -65V-45M20 -65V-45'} stroke="#392958" fill="none" strokeWidth="7" strokeLinecap="round"/>}
          </>}
        </g>;
      })}
      {listening&&r.pitch!=null&&<g>
        {r.trail.length>1&&<polyline points={r.trail.map(([t,m])=>`${140+(t-r.trail.at(-1)[0])*595/anticipation},${sungY(m)}`).join(' ')}
          fill="none" stroke="#bd1858" strokeWidth="6" strokeLinecap="round"/>}
        <circle cx="140" cy={sungY(r.pitch)} r="9" fill="#bd1858" stroke="white" strokeWidth="3"/>
        {!o.simple&&!staff&&<svg x="12" y={sungY(r.pitch)-36} width="72" height="72">
          <Friend world={o.friend?5:w} costume={o} happy={active||star} singing/>
        </svg>}
      </g>}
      {active&&!o.noParticles&&!o.still&&!concealed&&!current.free&&current.kind!=='jump'&&list(9).map(i=><text key={i} fontSize="24" fill={o.confetti?['#cb375c','#264fc3','#16854e'][i%3]:'#b55600'} transform={`translate(${flow==='circle'?360:140} ${ay}) rotate(${40*i}) translate(0 ${40+Math.max(0,beat-r.flashAt)*115})`}>{o.star?'✷':'★'}</text>)}
      {flow==='circle'&&<text x="360" y="155" fontSize="43">{Math.floor(Math.max(0,beat)%beats)+1}</text>}
      {illustrated&&r.reveal&&beat-r.reveal.at<.85&&<AnswerMark reveal={r.reveal}/>}
    </svg>
    {listening&&<span className="gym-pitch">{r.pitch==null?'Voce · in ascolto…':`Voce · ${pitchLabel(r.sungPitch)}`}</span>}
    {!listening&&!o.simple&&<div className="gym-avatar" style={{top:staff||current.kind==='body'?'85%':`${avatarY/3}%`,filter:r.combo>=3?'drop-shadow(0 0 8px gold)':undefined}}>
      <Friend world={o.friend?5:w} costume={o} pose={pose} bounce={o.still?0:pulse} happy={active||star} singing={pose!=='listen'&&(current.vocal||beat<0)}/>
    </div>}
    {star&&<b className="gym-special">SUPERSTAR</b>}
    {game.id==='final'&&x.programme&&!x.rehearsing&&beat>=x.end&&
      <div className="gym-overlay"><strong>■ Stop · mani chiuse</strong></div>}
  </div>;
}
