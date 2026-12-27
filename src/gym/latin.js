// Mix IDs are also the filenames in the offline cache.
export const latinStyles={
  bossa:'Bossa nova',samba:'Samba',son:'Son cubano',cha:'Cha-cha-cha',
};
export const latinPrompts={
  bossa:'Ascolta la chitarra: quali accordi arrivano tra due pulsazioni?',
  samba:'Segui il basso: senti come spinge sul secondo tempo?',
  son:'Segui i legnetti per due battute. Senti tre colpi e poi due?',
  cha:'Prova a dire «cha-cha-cha» sul quattro, sul levare e sull’uno.',
};
// ID, tempo, meter, bar count, styles. The first is the default.
export const brazil={
  R5:[83,4,4,'bossa'],R6:[85,4,4,'bossa'],R9:[80,4,4,'samba'],
  R11:[84,4,4,'bossa'],R12:[86,2,4,'samba'],R21:[90,4,4,'samba'],
  M19:[88,4,4,'bossa'],M20:[88,2,6,'bossa'],M21:[88,2,6,'samba'],M35:[86,4,4,'samba'],
};
export const latinIds=Object.keys(latinStyles);
export const triadIds=['M3','M4','M5','M6','M7'];
export const latinMixes=[
  ...latinIds.flatMap(style=>[1,2,3,'triade'].map(n=>`${style}-${n}`)),
  ...Object.entries(brazil).map(([id,[,,,style]])=>`${style}-${id.toLowerCase()}`),
];
