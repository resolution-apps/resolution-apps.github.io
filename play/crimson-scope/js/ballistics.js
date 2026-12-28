// Real exterior ballistics: G7 drag curve, gravity, wind relative to the bullet, slight spin drift.
import {V3} from './util.js';
import {AG} from './run/autoguns.js';
// Cd of the G7 reference projectile by Mach number
const MACH=[0,.5,.7,.8,.85,.875,.9,.925,.95,.975,1,1.025,1.05,1.1,1.2,1.3,1.4,1.5,1.6,1.8,2,2.2,2.5,3,4],CD=[.1198,.1194,.1194,.1198,.1217,.1249,.1294,.1376,.1660,.2054,.3803,.4015,.4043,.4014,.3884,.3732,.3580,.3440,.3315,.3107,.2980,.2809,.2697,.2424,.1960];
export function cdG7(m){if(m>=4)return CD[24];let i=1;while(MACH[i]<m)i++;const t=(m-MACH[i-1])/(MACH[i]-MACH[i-1]);return CD[i-1]+(CD[i]-CD[i-1])*t}
export const GUNS={
 r308:{name:'M24-pattern .308',short:'.308 Win',v0:792,bc:.243,mag:5,dmg:100,recoil:1,bolt:1.25,mass:'175 gr'},
 r338:{name:'Long-action .338',short:'.338 LM',v0:838,bc:.322,mag:5,dmg:150,recoil:1.35,bolt:1.45,mass:'285 gr'},
 r50:{name:'Heavy .50',short:'.50 cal',v0:823,bc:.415,mag:5,dmg:300,recoil:1.9,bolt:1.8,mass:'750 gr'},
 swift:{name:'CB-6 Swift',short:'6.5 Swift',v0:905,bc:.318,mag:10,dmg:104,recoil:.74,bolt:1.02,mass:'140 gr',base:'r308'},
 ghost:{name:'CB-9 Ghost',short:'.338 Ghost',v0:770,bc:.37,mag:7,dmg:170,recoil:1.05,bolt:1.30,mass:'300 gr',base:'r338',sup:1},
 ...Object.fromEntries(Object.entries(AG).map(([k,g])=>[k,{...g,bolt:1,mass:g.cal}])),
 e762:{v0:790,bc:.22},e545:{v0:880,bc:.168}};
const rel=V3();
export const SOUND=c=>331.3+.606*c;
// advance one bullet; wind(x,z) returns m/s vector
export function step(b,h,wind,air){const w=wind(b.p.x,b.p.z);rel.copy(b.v).sub(w);const s=rel.length(),a=-air.rho*s*cdG7(s/air.a)*Math.PI/(8*b.bc*703.07);b.v.x+=rel.x*a*h;b.v.y+=(rel.y*a-9.80665)*h;b.v.z+=rel.z*a*h;if(b.spin){const l=Math.hypot(b.v.x,b.v.z)||1;const k=.028*h;b.v.x+=-b.v.z/l*k;b.v.z+=b.v.x/l*k}b.p.addScaledVector(b.v,h);b.t+=h}
export function airFor(e){const T=e.temp??15,alt=e.alt??200;return{rho:1.225*Math.exp(-alt/8500)*288.15/(273.15+T),a:SOUND(T)}}
const still=V3();
// flat-fire solution: drop & time of flight at a set of ranges, sight 5 cm over bore, zeroed at 100 m
export function table(gun,air,step_=25,max=1750){const b={p:V3(0,0,0),v:V3(0,0,-gun.v0),t:0,bc:gun.bc};const out=[];let n=0;const h=.001,z=()=>still;let py=0,pt=0,pz=0;while(-b.p.z<max+1&&b.t<5){py=b.p.y;pt=b.t;pz=-b.p.z;step(b,h,z,air);while(-b.p.z>=n*step_&&n*step_<=max){const d=n*step_,f=(d-pz)/(-b.p.z-pz);out.push({d,y:py+(b.p.y-py)*f,t:pt+(b.t-pt)*f,v:b.v.length()});n++}}
 const sh=.05,at=out.find(o=>o.d===100)||out[4];const ang=(sh-at.y)/100;return{ang,step:step_,rows:out.map(o=>({...o,mil:o.d?-(o.y+ang*o.d-sh)/o.d*1000:0,wind1:o.d?(o.t-o.d/gun.v0)/o.d*1000:0}))}} // wind1 = mil per 1 m/s of crosswind (lag rule)
export function look(tb,d){const i=Math.min(tb.rows.length-2,Math.max(0,d/tb.step|0)),a=tb.rows[i],b=tb.rows[i+1],f=Math.min(1,Math.max(0,(d-a.d)/tb.step)),m=k=>a[k]+(b[k]-a[k])*f;return{mil:m('mil'),t:m('t'),v:m('v'),wind1:m('wind1')}}
