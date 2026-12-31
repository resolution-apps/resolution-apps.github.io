// You. One man with a name and a face, the same one in the Armoury, on the menu, in the replays, in the tank hatch and under your own eyes when you look down.
import * as THREE from 'three';
import {Soldier,PAL,POSE} from './soldier.js';
import {gunMaterial} from './guns.js';
import {V3,clamp,damp,wrapPi} from './util.js';
export const HERO={name:'Kade Calder',line:'Sniper, runner, tank driver.'};
const FACE={faceId:'mC',skin:'#c08e72',hair:'hCrew',hairCol:'#2c1c12',beard:1.45,seed:2.31};
const BERET={c:['#5e0d1a','#5e0d1a','#5e0d1a','#5e0d1a'],gear:'#5e0d1a',hard:'#17120e'};
const FIELD={snow:{p:'snow',g:['#8c9196','#4f5257','#2a2c30'],b:'#2a241e'},desert:{p:'desert',g:['#8a7450','#5b4630','#322a1f'],b:'#5d4a35'},ranger:{p:'friendly',g:['#43432f','#34321f','#1c1c17'],b:'#33281d'}};
// his green uniform, in the colours of his 3D model (art/new/kade.glb, see ss/kit.js). In other outfits the model is coloured anew
const KADE={c:['#565c3e','#3a3a29','#7a7a54','#2a2c20'],gear:'#4b4a30',hard:'#22231f',skin:FACE.skin};
export const people=()=>Soldier.R?Promise.resolve():import('./ss/look.js').then(m=>m.R.ready().then(()=>{Soldier.R=m.R}));
// what he wears: the outfit from the Armoury, or clothes that fit the place
export function clothes(suit,place='ranger'){if(suit?.c)return{pal:{c:suit.c,gear:suit.g||suit.l,hard:suit.h||suit.r,skin:FACE.skin},glove:[suit.k,suit.l,suit.r],boot:suit.id==='champion'?suit.h:suit.r,warm:suit.id==='arctic',recolor:1,pat:suit.id==='black'?2:0,...(suit.scarf?{scarf:suit.scarf}:{})};const f=FIELD[place]||FIELD.ranger;return{pal:f.p==='friendly'?KADE:PAL[f.p],glove:f.g,boot:f.b,warm:f.p==='snow',recolor:f.p==='friendly'?0:1}}
export const place=G=>{const L=G.L;return L?.env?.snowy?'snow':(L?.uniform?.pal==='desert'||G.run?.pal==='desert'&&L.run)?'desert':'ranger'};
export function makeHero(suit,where,o={}){return new Soldier({you:1,body:'trooper',real:1,kit:'kade',...FACE,...clothes(suit,where),gear:'beret',gearPal:BERET,weapon:'none',scale:1,dirt:.07,...o})}
// the very gun you carry, camo and sight and all, as something he can hold
let met=null;const other=new Map();
export function copyGun(F){if(!met)met=gunMaterial({env:1.1,wear:.42});const a=F.met?.userData.u,b=met.userData.u;if(a&&b)for(const k of['uCam','uK1','uK2','uK3'])if(a[k]&&b[k])b[k].value=a[k].value?.clone?a[k].value.clone():a[k].value;
 const skip=new Set([F.hL?.g,F.hR?.g,F.old,F.wrapM,F.fla,F.rnd]),mt=m=>{if(m===F.met)return met;let q=other.get(m);if(!q)other.set(m,q=m.clone());return q};
 const go=(o,p)=>{for(const c of o.children){if(skip.has(c)||!c.visible||c.isSkinnedMesh||c.isLight||c.isSprite)continue;let n;if(c.isMesh){if(Array.isArray(c.material)||c.material.isShaderMaterial)continue;n=new THREE.Mesh(c.geometry,mt(c.material));n.castShadow=!c.material.transparent}else n=new THREE.Group();n.position.copy(c.position);n.quaternion.copy(c.quaternion);n.scale.copy(c.scale);p.add(n);go(c,n)}};
 const g=new THREE.Group();go(F.g,g);g.matrixAutoUpdate=false;g.fore=F.D?.vert?F.D.fore[2]+.045:F.D?.fore?F.D.fore[2]+.01:.335;g.vert=!!F.D?.vert;return g}
export function give(s,g){s.gun?.removeFromParent();s.gun=g;s.weapon=g?'hero':'none';s.fore=g?g.fore:0;if(g)s.group.add(g);return s}
// how he stands and moves. m: where he is and what he is doing (x y z yaw pt eh st sl sp vx vz air ride aim)
export function drive(s,m,dt,x=m.x,z=m.z){const hang=/^(Jump|Zip)$/.test(m.ride||''),ry=m.yaw+Math.PI,ride=!!m.ride,lie=m.st===2,low=!hang&&!lie&&(m.st===1||m.sl||ride&&m.eh<1.35),run=m.sp>5.4&&!m.air&&!ride;
 const pose=hang?'startle':lie?'prone':run?'stand':low?'crouchAim':m.aim===0?'ready':'aim',c=Math.cos(m.yaw),q=Math.sin(m.yaw),f=-(m.vx*q+m.vz*c),r=m.vx*c-m.vz*q,sp=ride||lie?0:Math.min(m.sp,7);let back=false,st=sp>.4?Math.atan2(-r,f):0;if(Math.abs(st)>1.75){back=true;st=wrapPi(st-Math.PI)}if(pose==='stand')st=0;
 const eye=m.y+m.eh,y=ride?eye-(low?1.14:1.62):m.y,g=s.group;g.position.set(x,y,z);g.rotation.set(0,ry,0);g.updateMatrixWorld(true);s.animate(dt,{pose,speed:sp,aimP:pose==='stand'?0:clamp(-m.pt,-.75,.75)*(lie?.5:1),rate:11,st,back,root:{x,z,ry},still:ride||lie});g.updateMatrixWorld(true);return pose}
// ---- under your own eyes: legs, boots and vest when you look down, and a whole shadow on the ground
const GH=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
const ghost=o=>o.traverse(q=>{if(q.isMesh&&!q.material.transparent)q.material=GH;else if(q.isMesh)q.visible=false});
export class You{
 constructor(G){this.G=G;this.s=null}
 drop(){if(this.s){this.s.dispose();this.s=null}if(this.hat){this.hat.drop();this.hat=null}}
 attach(){this.drop();const G=this.G;if(!Soldier.R)return;if(G.L.tk){const m=G.run.tk?.me?.m;if(m?.hatch){this.hat=new Hatch(m,G.arm.pick('suit'),place(G));this.calm=9;this.hp0=undefined}return}const s=this.s=makeHero(G.arm.pick('suit'),place(G),{fp:1});s.setLOD(0);for(const a of s.att)a.me.material=GH;s.mat.side=THREE.DoubleSide;s.mat.userData.cut.value=1.17;s.lods[1].visible=false;this.D=undefined;this.ox=this.oz=0;this.first=1;this.m={};G.world.scene.add(s.group)}
 // is it quiet enough to look out?
 turret(dt){const G=this.G,W=G.run.tk,m=W?.me;if(!m)return;if((this.qt=(this.qt||0)-dt)<=0){this.qt=.25;let foe=0;for(const u of W.units)if(u.team===1&&!u.dead&&!u.gone&&(u.mind?.on||u.mind?.rl!==undefined&&Math.hypot(u.x-m.x,u.z-m.z)<45)&&Math.hypot(u.x-m.x,u.z-m.z)<(W.sneak&&!W.sneak.hot?0:100)){foe=1;break}if(!foe&&!(W.sneak&&!W.sneak.hot))for(const a of G.actors)if(!a.dead&&!a.gone&&!a.T.friend&&!a.T.civil&&Math.hypot(a.p.x-m.x,a.p.z-m.z)<60){foe=1;break}this.foe=foe}
  const hit=this.hp0!==undefined&&m.hp<this.hp0-.01;this.hp0=m.hp;if(this.foe||hit||G.time-(G.shotT??-99)<.5&&G.time>.6)this.calm=0;else this.calm=(this.calm??9)+dt;this.hat.update(dt,this.calm>3.2&&!m.dead&&!G.over||!!G.over?.win)}
 update(dt){const s=this.s,G=this.G;if(this.hat)return this.turret(dt);if(!s)return;const p=G.pl,R=G.run,run=!!G.L.run,rd=run&&R.ride?R.ride.constructor.name:'';if(G.kc||G.self||G.state==='reel'||G.state==='scene'||/^(Tank|Craft)$/.test(rd)){s.group.visible=false;this.first=1;return}s.group.visible=true;
  const F=G.rifle,none=!!F.none||run&&R.bare;if(this.D!==(none?null:F.D)){this.D=none?null:F.D;let g=null;if(this.D){g=copyGun(F);ghost(g)}give(s,g)}
  const m=this.m;m.x=p.p.x;m.y=p.p.y;m.z=p.p.z;m.yaw=p.yaw;m.pt=p.pitch;m.eh=p.eh;m.st=p.st;m.sl=p.slide>0;m.sp=p.speed||0;m.air=p.air;m.ride=rd;m.aim=G.adsT>.2||run?1:0;if(run){m.vx=p.vx||0;m.vz=p.vz||0}else{const h=Math.max(dt,1e-3);m.vx=damp(m.vx||0,(m.x-(this.lx??m.x))/h,10,dt);m.vz=damp(m.vz||0,(m.z-(this.lz??m.z))/h,10,dt);this.lx=m.x;this.lz=m.z}
  // his head goes where your eyes are, a hand's width further back
  const ry=m.yaw+Math.PI,sn=Math.sin(ry),cs=Math.cos(ry),h=s.pos[4],bk=m.st===2?.10:-.10*clamp((-m.pt-.35)/.5)+.06,k=this.first?1:1-Math.exp(-9*dt);this.first=0;this.ox+=(h.x-this.ox)*k;this.oz+=(h.z+bk-this.oz)*k;drive(s,m,dt,m.x-(this.ox*cs+this.oz*sn),m.z-(-this.ox*sn+this.oz*cs));
  // on a sled, a boat or a truck only the shadow is his: except in the air, where your boots hang below you
  const see=(!rd||/^(Jump|Zip)$/.test(rd))&&!G.scoped;s.mat.colorWrite=s.mat.depthWrite=see}
}
// ---- in the tank: he stands in his hatch while it is quiet, and goes down and shuts the lid when the shooting starts
{const p=POSE.hatch=POSE.stand.slice();p[1]=.93;p[6]=.05;p[28]=p[32]=0;p[29]=.27;p[30]=-.36;p[31]=.13;p[33]=-.27;p[34]=-.36;p[35]=.13;const q=POSE.spot=p.slice();q[33]=-.24;q[34]=.20;q[35]=.40;q[6]=.10;q[7]=.12}
export class Hatch{
 constructor(m,suit,where='ranger'){this.h=m.hatch;this.s=makeHero(suit,where);this.s.setLOD(0);this.h.par.add(this.s.group);this.k=1;this.up=1;this.t=2;this.pose='hatch';this.lk=0;for(let i=0;i<20;i++)this.s.animate(.05,{pose:'hatch',still:true});this.put()}
 put(){const h=this.h,k=clamp((this.k-.18)/.82),e=k*k*(3-2*k);h.set(clamp(this.k/.30));this.s.group.position.set(h.x,h.y-.91-1.04*(1-e),h.z-.03);this.s.group.visible=this.k>.17}
 update(dt,want){this.up=want?1:0;const o=this.k;this.k=clamp(this.k+dt*(want?.95:-2.1));if(this.k!==o||!this.done){this.put();this.done=1}if(!this.s.group.visible)return;if((this.t-=dt)<0){this.t=1.6+Math.random()*2.6;this.lk=(Math.random()-.5)*2.0;this.pose=Math.random()<.22?'spot':'hatch';if(this.pose==='spot')this.lk*=.3}this.s.animate(dt,{pose:this.pose,rate:5,still:true,look:this.lk})}
 drop(){this.s.dispose()}
}
