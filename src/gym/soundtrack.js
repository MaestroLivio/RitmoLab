// Studio cues are independent of the exercise's melody, meter and assessment.
export const gameStyles={
  hunt:'Pop',high:'R&B',echo:'Funk',detect:'Jazz',bridge:'Blues',twins:'Pop',
  fly:'R&B',sing:'Pop',answer:'Blues',lift:'R&B',slide:'Blues',choir:'R&B',
  drum:'Rock',jump:'Pop',body:'Funk',crazy:'Rock',train:'Rap',duel:'Rap',
  drop:'Pop',staff:'Jazz',post:'Pop',rock:'Rock',build:'Blues',run:'Funk',
  conduct:'Jazz',band:'Funk',quest:'Pop',compose:'Rap',master:'Funk',final:'Pop',
};
export const worldStyles=['Pop','R&B','Funk','Jazz','Rock'];
export const lessonStyles={
  Pop:'1-7 8 9-15 37 39 41 43-45',
  Funk:'16 21-23 33-35',
  Rap:'17-20 24 36 38 40 46-48',
  Rock:'25-32',
  Blues:'42',
};
const melodic={
  Blues:'1 5-6 13-14 24 37',
  Pop:'2-4 7-8 16-22 39',
  'R&B':'9-12 15 25-27 32-36',
  Jazz:'23 28-31 38 40',
};
export function lessonStyle(id){
  const n=Number(id.slice(1));
  return Object.entries(id.startsWith('R')?lessonStyles:melodic).find(([,ranges])=>
    ranges.split(' ').some(range=>{
      const [a,b=a]=range.split('-').map(Number);
      return n>=a&&n<=b;
    }))?.[0];
}
export const lessonCue=style=>'studio-'+(style==='R&B'?'rnb':style.toLowerCase());
export const cues=[
  ['piazza','Pop',8],
  ...worldStyles.map((style,i)=>['mondo-'+i,style,i===4?12:8]),
  ...Object.entries(gameStyles).map(([id,style])=>[id,style,id==='final'?12:4]),
  ...[...new Set(Object.values(gameStyles))].map(style=>[lessonCue(style),style,4]),
  ['saluto','Jazz',1],['festa','Funk',2],
];
