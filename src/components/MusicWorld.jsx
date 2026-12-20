import { Friend, Landscape } from '../gym/Scene';
import { worlds } from '../gym/music';

export default function MusicWorld({world=0, stars=0, singing=false, panorama=false}) {
  return <span aria-hidden="true" className={`music-world${panorama?' panorama':''}`}
    style={{'--sky':worlds[world][3], '--ink':worlds[world][2]}}>
    {panorama&&<Landscape world={world} lights={stars} still/>}
    <Friend world={world} happy={stars>0} singing={singing} costume={{badge:stars>0}}/>
  </span>;
}
