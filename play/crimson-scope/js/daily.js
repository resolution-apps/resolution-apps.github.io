// The daily challenge: one mission a day, the same for everybody, with a twist. Up to three bonus stars.
import {LEVELS,env} from './levels.js';
import {RUNS} from './run/missions.js';
import {TANKLEVELS} from './tank/levels.js';
const pad=n=>String(n).padStart(2,'0');
export const today=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const num=k=>Math.round(Date.UTC(...k.split('-').map((v,i)=>i===1?v-1:+v))/864e5);
const no=s=>{const a=s.split(' ');return L=>!a.includes(L.id)},all=()=>true,day=L=>!L.night&&!L.dim&&!L.env.moon;
const night=L=>({...L,night:1,vis:(L.vis??1)*.7,light:'Night',env:{...env.night({snowy:L.env.snowy,snow:L.env.snow,rain:L.env.rain,wet:L.env.wet,fog:Math.max(.0011,(L.env.fog||0)*.7),temp:L.env.temp}),...(L.env.snowy?{gnd:'#4a5568',amb:1.5}:{})}});
// t: name, d: what it means, ok: missions it fits, f: what changes, mod: numbers the game reads while you play
const T={
 run:[
  {t:'Pistol only',d:'You get one small pistol and nothing else.',ok:all,f:L=>({...L,guns:['p9'],fixg:1,ammo:1.5,sup:L.sup?'p9':L.sup}),mod:{}},
  {t:'No aiming',d:'You cannot aim down your sight. Shoot from the hip and get close.',ok:all,f:L=>L,mod:{noads:1}},
  {t:'One magazine',d:'You start with one magazine. Take the rest from the fallen.',ok:all,f:L=>({...L,ammo:0}),mod:{}},
  {t:'Glass',d:'Everybody breaks easily. You take twice the damage, and so do they.',ok:all,f:L=>L,mod:{take:2,dmg:2}},
  {t:'Lights out',d:'Somebody moved the clock. It is the middle of the night.',ok:day,f:night,mod:{}},
  {t:'Drone day',d:'Small drones keep coming for you. Listen for them.',ok:no('fa_sink fa_metro fa_vault fa_consul fa_tower fa_temple fa_blackout'),f:L=>L,mod:{drones:24}},
  {t:'Wall of steel',d:'Every second soldier has a shield. Shoot the legs.',ok:no('fa_sink'),f:L=>({...L,nades:5}),mod:{shields:1}},
  {t:'Heads only',d:'Only headshots really hurt them.',ok:all,f:L=>({...L,ammo:1.4}),mod:{heads:1}},
  {t:'Double time',d:'You run 25% faster and so do they. Finish before the clock runs out.',ok:no('fa_bridge fa_siege fa_metro'),f:L=>({...L,limit:Math.round((L.par||240)*1.35)}),mod:{move:1.25,foe:1.25}},
  {t:'No bandages',d:'You do not heal by yourself. Look for med kits.',ok:all,f:L=>L,mod:{heal:0}}],
 gun:[
  {t:'Weak scope',d:'Your scope only makes things 5 times bigger.',ok:no('longshot highline coldbore'),f:L=>L,mod:{zoom:5}},
  {t:'Every bullet counts',d:'You get two bullets more than there are enemies.',ok:no('longfield frostline convoy lasttrain overwatch highline longshot'),f:L=>L,mod:{few:2}},
  {t:'Big wind',d:'The wind is more than twice as strong.',ok:no('blackrig sirocco longshot highline'),f:L=>({...L,wind:{...L.wind,speed:Math.min(13,L.wind.speed*2.2+1.5)}}),mod:{}},
  {t:'Heads only',d:'Only headshots really hurt them.',ok:no('longshot highline coldbore longfield frostline silence thunder ropebridge glasshouse'),f:L=>({...L,gun:{...L.gun,res:Math.round(L.gun.res*1.5)}}),mod:{heads:1}},
  {t:'Short of breath',d:'You cannot hold your breath to steady the scope.',ok:all,f:L=>L,mod:{nobreath:1}},
  {t:'Lights out',d:'Somebody moved the clock. It is the middle of the night.',ok:L=>day(L)&&!/duel|three|coldbore|longshot|highline/.test(L.id),f:night,mod:{}},
  {t:'Glass',d:'You take twice the damage. Do not let them find you.',ok:no('silence thunder ropebridge'),f:L=>L,mod:{take:2}},
  {t:'Drone day',d:'Small drones look for you. Shoot them out of the sky.',ok:no('silence thunder ropebridge glasshouse highline'),f:L=>L,mod:{drones:32}}],
 tank:[
  {t:'Light tank',d:'You drive the Lynx today: very fast, thin armour.',ok:all,f:L=>L,mod:{tank:'lynx'}},
  {t:'Heavy tank',d:'You drive the Bastion today: slow, and very hard to stop.',ok:no('tk_race'),f:L=>L,mod:{tank:'bastion'}},
  {t:'Fire only',d:'You only have fire shells. Let it burn.',ok:no('tk_race'),f:L=>L,mod:{shell:2}},
  {t:'No help',d:'No smoke, no air strikes, no missiles and no repairs.',ok:all,f:L=>({...L,kit:{smoke:0,strike:0,missile:0,fix:0}}),mod:{}},
  {t:'Glass',d:'Everything breaks easily. You take twice the damage, and so do they.',ok:all,f:L=>L,mod:{take:2,tdmg:2}},
  {t:'Drone day',d:'Small drones keep coming with bombs. Use the machine gun.',ok:all,f:L=>L,mod:{drones:26}},
  {t:'Lights out',d:'Somebody moved the clock. It is the middle of the night.',ok:day,f:night,mod:{}}]};
const SKIP={run:'fa_sled fa_tank fa_fuel fa_plane fa_cells fa_barn'.split(' '),gun:['range'],tank:['tk_gear']};
const LIST={run:RUNS,gun:LEVELS,tank:TANKLEVELS},C={};
export function daily(key=today()){if(C[key])return C[key];const n=num(key),m=['run','gun','tank'][((n%3)+3)%3],r=Math.floor(n/3),V=LIST[m].filter(L=>!SKIP[m].includes(L.id)),W=T[m],w=W[(r*3+1)%W.length],O=V.filter(w.ok),L=O[(r*7+3)%O.length];return C[key]={...w.f({...L}),src:L,daily:key,mode:m,twist:w,mod:w.mod,place:`Daily challenge, ${L.place}`,brief:`${w.t}. ${w.d}`}}
export const stars=S=>Object.values(S.day||{}).reduce((a,m)=>a+m.filter(Boolean).length,0);
// how many days in a row, today included if it is done
export function streak(S){const D=S.day||{},d=new Date();let n=0;if(!D[today(d)])d.setDate(d.getDate()-1);while(D[today(d)]){n++;d.setDate(d.getDate()-1)}return n}
