// Comparisons stay in this visit to the gym. Older profiles have no input or
// assistance context, so their aggregates cannot be used for this inference.
export function observe(previous,exercise,result,options,mic){
  const {game,seed,stage,bpm,meter}=exercise;
  const context=JSON.stringify([game.id,seed,stage,bpm,meter,options.mode,mic,
    [...result.aids].sort(),exercise.events.map(e=>[e.at,e.target,e.duration,e.kind,e.rest])]);
  const answers=exercise.events.filter(e=>!e.rest&&!e.skip&&e.result?.key!=null);
  const pair=answers.length>=4&&result.focus.length===2?result.focus:[];
  const repeated=pair.length===2&&context===previous?.context&&
    pair.every((n,i)=>n===previous.pair[i]);
  return {context,pair,repeated};
}

export function evidence(player){
  const skills=player.skills||{};
  const rows=[
    ['Ritmo','Precisione ritmica'],['Voce','Intonazione'],['Ascolto','Timbro','Altezze'],
    ['Memoria','Memoria'],['Lettura','Lettura'],['Coordinazione','Coordinazione'],
  ].map(([area,...keys])=>{
    const key=keys.find(k=>skills[k]?.length);
    return [area,key&&`${key} · ultima prova ${skills[key].at(-1)}%`];
  });
  const versions=player.versions?.length||(player.song?1:0);
  const groups=player.stats?.conduct?.last?.groups;
  return [...rows,['Invenzione',versions?`Creazioni in palestra: ${versions}`:null],
    ['Insieme',groups?.total?`Ingressi riconosciuti nel gioco: ${groups.right}/${groups.total}`:null]];
}
