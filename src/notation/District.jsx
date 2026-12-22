import React from 'react';

// Original silhouettes for the ten places, on the same horizon.
export default function District({world:i,color}){
  const gold='#ffcf70',cream='#fff0c7',sky='#b7e5ef';
  return <svg viewBox="0 0 220 124" aria-hidden="true">
    <rect width="220" height="124" rx="14" fill={sky}/>
    <circle cx="181" cy="27" r="17" fill="#ffed96"/>
    <path d="M0 85Q50 32 125 82T220 61V124H0" fill="#7bc9a8"/>
    <path d="M0 106Q68 76 129 97T220 86V124H0" fill="#54a98d"/>
    <ellipse cx="110" cy="106" rx="88" ry="9" fill="#226c62" opacity=".45"/>
    <g stroke="#29234c" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" fill={cream}>
      {[
        <g><path d="M32 102V61h156v41Z"/><path fill={color} d="M21 62l28-28h124l26 28Z"/>
          <circle cx="110" cy="58" r="42" fill={gold}/><circle cx="110" cy="58" r="35"/>
          <path d="M110 32v26l19 11M44 102V79h17v23m98 0V79h17v23" fill="none"/></g>,
        <g><path fill={color} d="M145 83l6-65h21l7 65Z"/><path d="M27 104V57l44-27v27l44-27v27l30-13 48 20v40Z"/>
          {[56,110,164].map((x,j)=><g key={x}><circle cx={x} cy="80" r="19" fill={gold}/><path d={`M${x} 80l${j*7-7} -13`} /></g>)}</g>,
        <g>{[46,108,170].map((x,j)=><g key={x}><path d={`M${x} 104V50`} strokeWidth="7"/>
          <circle cx={x} cy={j===1?41:58} r={j===1?36:28} fill={j===1?gold:'#a1d36d'}/></g>)}
          <path d="M65 107V88h90v19M55 89h110" fill={color}/></g>,
        <g><path d="M15 108h190M149 63V30h24v33"/><path fill={color} d="M18 49h58v42H18ZM87 18h51v41h47l16 35H87Z"/>
          <path d="M98 29h27v21H98ZM28 59h38v20H28Z"/>
          {[42,111,170].map(x=><circle key={x} cx={x} cy="94" r="13" fill={gold}/>)}</g>,
        <g><path d="M32 105V46h35v18h26V26h34v38h26V46h35v59Z"/>
          {[50,110,170].map((x,j)=><path key={x} transform={`translate(${x} ${j===1?26:46})`} fill={color} d="M-25 0L0 -25L25 0Z"/>)}
          <path fill={gold} d="M91 105V91a19 19 0 0 1 38 0v14Z"/></g>,
        <g><path d="M0 110Q60 90 110 110T220 110" stroke={sky} strokeWidth="15"/>
          <path d="M12 102Q110 -47 208 102h-35Q110 4 47 102Z" fill={gold}/>
          {[50,110,170].map((x,j)=><path key={x} transform={`translate(${x} ${j===1?22:47})`} fill={color} d="M3 0v-19h12v6H6v15a7 5 0 1 1-3-2Z"/>)}</g>,
        <g><path d="M34 104V45h152v59Z"/><path fill={color} d="M22 46L110 7l88 39Z"/>
          {[49,78,107,136,165].map((x,j)=><rect key={x} x={x} y="54" height="48" width="15" rx="3" fill={j%2?gold:color}/>)}</g>,
        <g><path fill={color} d="M24 104V21Q110 0 196 21v83Z"/>
          <path d="M40 104Q82 68 70 30q40 27 80 0-12 38 30 74Z"/>
          <path fill={gold} d="M16 104h188v8H16Z"/><circle cx="110" cy="71" r="16" fill={gold}/></g>,
        <g><path d="M30 30Q73 16 110 39q37-23 80-9v72q-43-14-80 8-37-22-80-8ZM110 40v69"/>
          {[51,60,69,78,87].map(y=><path key={y} d={`M44 ${y}h50m32 0h48`} strokeWidth="1.5"/>)}
          <path fill={gold} d="M98 86l6-21 62-55 13 14-63 56Z"/></g>,
        <g><path fill={color} d="M15 104Q110 -78 205 104Z"/><path d="M42 104Q110 -30 178 104Z"/>
          {[72,110,148].map((x,j)=><g key={x} transform={`translate(${x} ${j===1?64:82})`}><circle r="10" fill={gold}/><path d="M-13 20Q0 3 13 20Z"/></g>)}</g>,
      ][i]}
    </g>
  </svg>;
}
