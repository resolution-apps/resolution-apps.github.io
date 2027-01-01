// Endless for two. Player 1's computer runs the waves and all enemies. Player 2's computer shows them where they are,
// and tells player 1 what player 2 hits, throws and lays. Everybody looks after their own health, guns and upgrades.
// duo.js holds the connection and the friend's body; the functions in Coop below are part of the same object.
import {V3,clamp,lerp,damp,wrapPi} from './util.js';
import {ENDLESS,Endless} from './endless.js';
import {Trooper} from './run/trooper.js';
import {AG} from './run/autoguns.js';
import {SHOT,shotOf} from './run/run.js';
import {Drone,shieldHit,dropShield} from './foes.js';
import {POSE} from './soldier.js';
import {DEATHS} from './anim.js';
const $=i=>document.getElementById(i),_a=V3(),_b=V3(),_c=V3(),E0=ENDLESS.run,R=Math.random;
export const NAME=['Kade','Mara'];
const I=(v,k=100)=>Math.round((v||0)*k),PN=Object.keys(POSE).sort(),PI_=Object.fromEntries(PN.map((n,i)=>[n,i])),fin=(a,n)=>a.slice(n).every(Number.isFinite);
const DOORS=[[0,-86],[-44,-36],[44,-36],[0,12]];
export const COOP={...E0,id:'end_duo',im:'end_run',co:1,name:'Endless for two',task:'Wave after wave, together',brief:'You and a friend hold Outpost Nine. They come from every side and there are more of them than for one player. If one of you goes down, the other can help. If you are both down, it is over.',tip:'Red on the small map is an enemy, blue is a friend. Stand next to a friend who is down and hold E to help them up.'};
// ---- the waves ----
export class Duet extends Endless{
 constructor(G){super(G);this.got=0;this.D=G.duo;G.run.tm=3}
 get host(){return this.D.n!==2}
 // half as many again, from wave 6 nearly twice as many, and more of them shoot at the same time
 tune(){super.tune();const D=this.G.run.D;if(this.host&&this.D.here)D.tok=Math.ceil(D.tok*1.6)}
 plan(){if(!this.host)return[];const q=super.plan();if(this.D.here){const n=Math.round(q.filter(e=>e[0]==='guard').length*lerp(.5,.9,clamp((this.n-2)/4)));for(let i=0;i<n;i++)q.splice(1+R()*q.length|0,0,['guard'])}return q}
 max(){return this.D.here?Math.min(20,super.max()*1.5):super.max()}
 all(){const D=this.D,G=this.G,L=[];if(!G.pl.down)L.push(G.pl.p);if(D.here&&!D.pal.down)L.push(D.pal.p);return L.length?L:[G.pl.p]}
 friend(who){if(!this.host){this.D.out(['p']);return}const D=this.D;if(who===2)D.swap(()=>super.friend());else super.friend();const a=this.G.actors[this.G.actors.length-1];if(a?.T.civil)a.own=who||1}
 left(){return this.G.hostiles().length}
 label(){const D=this.D,f=D.pn;return!this.n?D.here?'Get ready':'Waiting for your friend':this.ph==='pick'&&this.got&&D.here?`Wave ${this.n} done, waiting for ${f}`:super.label()}
 update(dt){if(!this.host){this.far(dt);return}const D=this.D;if(this.G.over)return;
  if(!this.n&&this.ph==='wait'&&!D.here){this.t=6;return}
  if(this.ph==='pick'){this.t-=dt;if(!this.got&&this.t<=0)this.take(0);if(this.got&&(!D.here||D.got2===this.n||this.t<-2)){this.ph='wait';this.t=6}return}
  super.update(dt)}
 done(){this.got=0;this.D.up(1);super.done()}
 // everybody picks one of their own. The next wave waits for both
 take(i){if(this.got||!this.of?.[i])return;const t=this.t,wait=!this.host||this.D.here&&this.D.got2!==this.n;super.take(i);this.got=1;if(!this.host)this.D.put({t:'k',n:this.n});if(wait){this.ph='pick';this.t=t;this.G.after(.45,()=>{if(this.got)$('offer').hidden=true})}}
 key(c){return this.got?false:super.key(c)}
 kill(){const D=this.G.mod,p=this.G.pl;this.kills++;if(D.leech&&(this.D.who||1)===this.D.n&&p.hp>0&&!p.down)p.hp=Math.min(100,p.hp+D.leech)}
 // on player 2's computer: follow what player 1 says
 far(dt){const w=this.D.wv;if(this.G.over||!w)return;const[n,ph,t,left]=w;this.t-=dt;
  if(ph===2&&(this.n!==n||this.ph!=='wave')){if(this.ph==='pick'&&!this.got)this.take(0);this.n=n-1;this.next();$('offer').hidden=true}
  else if(ph===1&&this.sn!==n){this.sn=this.n=n;this.done()}
  else if(ph===0&&this.ph==='pick'){if(!this.got)this.take(0);this.ph='wait';this.t=t}
  if(this.ph==='pick'&&!this.got&&this.t<=0)this.take(0);this.q=Array(ph===2?left:0);if(this.ph==='wave')this.tidy(dt)}
 save(){const S=this.G.save,id=this.G.L.id,w=this.waves(),b=(S.best=S.best||{})[id]||{w:0,k:0};this.old??=b.w;S.best[id]={w:Math.max(b.w,w),k:Math.max(b.k,this.kills)};this.G.keep()}
}
// ---- an enemy on player 2's computer: a body that follows player 1's enemy. Hits are only reported ----
class Far extends Trooper{
 constructor(G,o,hp){super(G,o);this.far=1;this.state='combat';this.hp=this.hp0=hp}
 update(dt){if(this.dead){super.update(dt);return}const D=this.G.duo,A=D.wa?.r.get(this.id),B=D.wb?.r.get(this.id)||A,r=A||B;this.t+=dt;if(r){const q=A||B,u=D.wu,m=i=>q[i]+(B[i]-q[i])*u,jump=Math.hypot(B[1]-q[1],B[3]-q[3])>350,k=jump?1:u,f=r[12];
   this.p.set(jump?B[1]/100:m(1)/100,lerp(q[2],B[2],Math.min(1,k))/100,jump?B[3]/100:m(3)/100);this.ry=q[4]/100+wrapPi((B[4]-q[4])/100)*Math.min(1,k);this.vel.set(r[14]/100,0,r[15]/100);this.hp=r[13];this.speed=r[6]/100;
   this.crawl=!!(f&2);this.limp=!!(f&4);this.rl=f&32?1:0;if(f&64)this.open=Math.max(this.open||0,.1);this.aiming=!!(f&128);if(this.shd&&!(f&8))dropShield(this,null,0);if(f&16&&this.shm?.gl.visible)this.shm.gl.visible=false;this.o_={pose:PN[r[5]]||'stand',sp:r[6]/100,aimP:r[7]/100,look:r[8]/100,lean:r[9]/100,st:r[10]/100,rate:r[11]/10,back:!!(f&1),still:!!(f&256)}}
  const o=this.o_||{pose:'stand',sp:0,rate:7};if(this.type==='medic')this.s.want=o.pose==='heal'?['relax','relax']:null;
  this.s.animate(dt,{pose:o.pose,speed:o.sp,aimP:o.aimP,look:o.look,lean:o.lean,st:o.st,back:o.back,rate:o.rate,crawl:o.pose==='crawl',limp:this.limp,still:o.still,root:this.root(),ground:o.pose==='crawl'?null:this.groundF()});this.sync()}
 rel(p){return p?[I(p.x-this.p.x),I(p.y-this.p.y),I(p.z-this.p.z)]:[0,120,0]}
 // you see the wound at once; whether it was enough comes back from player 1
 hit(part,b,pt){if(this.dead||this.T.civil)return null;const G=this.G,d=_c.copy(b.v).normalize();G.duo.out(['h',this.id,part,I(b.dmg),I(d.x,1e3),I(d.y,1e3),I(d.z,1e3),...this.rel(pt)]);if(G.set.blood)this.s.wound(pt,d.clone(),b.dmg/100);if(!this.boss){const c=Math.cos(this.ry),q=Math.sin(this.ry),x=pt.x-this.p.x,z=pt.z-this.p.z;this.s.react(part,d.x*c-d.z*q,d.x*q+d.z*c,x*c-z*q,.95);this.s.ouch(part)}return'wound'}
 plate(b,h){this.shK=Math.min(1,(this.shK||0)+b.dmg/70);this.G.duo.out(['s',this.id,I(b.dmg),h.win?1:0,...this.rel(h.p)])}
 // a knife, or the butt of your gun
 die(v,pt,o={}){if(this.dead)return;this.req=this.G.time;this.G.duo.out(['d',this.id,['head','torso','arm','leg'].includes(o.part)?o.part:'torso',I(v.x),I(v.y),I(v.z),...this.rel(pt)])}
 bash(n,d){this.G.duo.out(['m',this.id,I(n),I(d.x),I(d.z)])}
 fall(v,pt,vm,o){this.vel.copy(vm);if(this.shm){this.shd=0}Trooper.prototype.die.call(this,v,pt,o)}
 blast_(){return true}alert(){}shock(){}hear(){}wonder(){}nerve_(){}jolt(){}join(){}
}
class FarDrone extends Drone{
 constructor(G,id,r){super(G,r[1]/100,r[2]/100,r[3]/100);this.id=id;this.far=1;this.q=r}
 update(dt){this.t+=dt;if(this.dead)return this.fall(dt);const D=this.G.duo,A=D.wa?.d.get(this.id),B=D.wb?.d.get(this.id)||A,r=A||B;if(!r){this.gone();return false}const q=A||B,u=D.wu,x=this.p.x,z=this.p.z;this.p.set(lerp(q[1],B[1],u)/100,lerp(q[2],B[2],u)/100,lerp(q[3],B[3],u)/100);if(dt>0){this.v.x=damp(this.v.x,(this.p.x-x)/dt,8,dt);this.v.z=damp(this.v.z,(this.p.z-z)/dt,8,dt)}
  this.ry=q[4]/100+wrapPi((B[4]-q[4])/100)*Math.min(1,u);this.ph=r[5]?1:0;this.at=r[5]/100;const g=this.g,c=Math.cos(this.ry),s=Math.sin(this.ry);if(this.at>0&&(this.bp=(this.bp||0)-dt)<=0){this.bp=lerp(.28,.09,clamp(this.at/1.4));this.G.au.play('dial',{v:.5*clamp(12/(this.p.distanceTo(this.G.pl.p)+3)),r:1.9,pan:this.G.pan(this.p)})}
  g.position.copy(this.p);g.rotation.set(clamp((this.v.x*s+this.v.z*c)*.05,-.5,.5)+Math.sin(this.t*7)*.012,this.ry,clamp(-(this.v.x*c-this.v.z*s)*.05,-.5,.5),'YXZ');for(const e of g.pr)e.rotation.y=this.t*61;g.li.visible=this.ph?this.t%.16<.08:this.t%1<.5;g.bo.visible=!!r[6];return true}
 hit(d,pt){if(this.dead)return;this.G.duo.out(['x',this.id,I(d)]);this.G.fx.puff(pt,[0,.4,0],'metal',.5)}
}
export const Coop={
 // ---- a new game ----
 fresh(){this.drop();this.first=0;this.here=0;this.rdy=0;this.evs=[];this.ou=[];this.W=[];this.wa=this.wb=null;this.wu=0;this.evq=[];this.ids=new Map();this.dr=new Map();this.wv=null;this.got2=0;this.who=0;this.pal={p:V3(),vx:0,vz:0,vy:0,speed:0,st:0,eh:1.62,yaw:0,pitch:0,hp:100,air:0,slide:0,down:0};this.lk2=V3();this.lkT2=-99;this.hi=null;this.mn={};this.mk=R()*1e6|0;this.nk=R()*1e6|0;this.dk=0;this.df=null;this.ask=0},
 ev(e){if(this.here&&this.n===1)this.evs.push(e)},
 out(e){if(this.here)this.ou.push(e)},
 // both sides: something that the other one has to know
 tell(e){if(!this.here)return;(this.n===1?this.evs:this.ou).push(e)},
 as(w,f){const o=this.who;this.who=w;try{return f()}finally{this.who=o}},
 // ---- player 1: every enemy fights the player who is the better target ----
 swap(f){const G=this.G,Q=G.run,p=G.pl,lk=Q.lk,t=Q.lkT;G.me=p;G.pl=this.pal;Q.lk=this.lk2;Q.lkT=this.lkT2;try{return f()}finally{this.lkT2=Q.lkT;Q.lk=lk;Q.lkT=t;G.pl=p;G.me=null}},
 turn(a,dt){const G=this.G,P=this.pal,A=G.pl;if(this.n!==1||!this.here||a.dead||a.gone){a.update(dt);return}let f;if(a.T.civil)f=a.own===2;else{if((a.tgT=(a.tgT||0)-dt)<=0){a.tgT=.5+R()*.4;const was=a.tg||0;a.tg=this.best(a);if(was&&a.tg!==was){a.foc*=.5;a.los=false}}f=a.tg===2;if(A.down)f=true;if(P.down)f=false}if(f)this.swap(()=>a.update(dt));else a.update(dt)},
 best(a){const G=this.G,w=G.world,e=_a.set(a.p.x,a.p.y+1.5,a.p.z),s=(p,k)=>a.p.distanceTo(p.p)+(w.clear2(e,_b.set(p.p.x,p.p.y+p.eh,p.p.z))?0:14)-(a.tg===k?7:0);return s(this.pal,2)<s(G.pl,1)?2:1},
 // the player who matters to this drone or enemy
 near(p){const G=this.G,A=G.pl,P=this.pal;return!this.here||P.down?A:A.down?P:p.distanceTo(P.p)<p.distanceTo(A.p)?P:A},
 turnD(d,dt){if(this.n!==1||!this.here||d.dead)return d.update(dt);if((d.tgT=(d.tgT||0)-dt)<=0||(d.tg===2?this.pal:this.G.pl).down){d.tgT=3;d.tg=this.near(d.p)===this.pal?2:1}return d.tg===2?this.swap(()=>d.update(dt)):d.update(dt)},
 // what an enemy's body does is passed on
 adopt(a){const s=a.s,id=a.id,W=(n,f)=>{const g=s[n];s[n]=(...x)=>{const r=g.apply(s,x);if(this.here)f(r,...x);return r}},rel=p=>p?[I(p.x-a.p.x),I(p.y-a.p.y),I(p.z-a.p.z)]:0;a.net=s;
  W('play',(r,n,p)=>r&&this.ev(['p',id,n,p||'stand']));W('move',(r,n)=>this.ev(['m',id,n]));W('arm',(r,k)=>this.ev(['a',id,k]));W('dropGun',(r,v)=>this.ev(['g',id,I(v.x),I(v.y),I(v.z)]));
  W('react',(r,part,x,z,side,k)=>{if(this.who!==2&&!s.dead)this.ev(['r',id,part,I(x),I(z),I(side),I(k??1)])});W('ouch',(r,part)=>{if(this.who!==2)this.ev(['o',id,part])});
  W('wound',(r,pt,d,k)=>{if(this.who!==2)this.ev(['w',id,...rel(pt),I(d.x),I(d.y),I(d.z),I(k)])});
  W('die',(r,v,hit,sup,vm,o={})=>this.ev(['x',id,this.who||1,[I(v.x),I(v.y),I(v.z)],rel(hit),vm?[I(vm.x),I(vm.z)]:[0,0],o.part||0,(o.big?1:0)|(o.blast?2:0),o.push?[I(o.push.x),I(o.push.y),I(o.push.z)]:0,s.dn||0,s.dm?1:0]))},
 // one message, 30 times a second: who came, what happened, where everybody is
 world(){const G=this.G,E=G.end,born=[],rows=[],dr=[];
  for(const a of G.actors){if(a.gone)continue;if(a.net!==a.s)this.adopt(a);if(a.dead)continue;if(a.ep!==this.ep||a.eps!==a.s){a.ep=this.ep;a.eps=a.s;const q=a.so;born.push(['s',a.id,a.type,{fem:!!q.fem,body:q.body,pal:q.pal,gear:q.gear,pack:q.pack,weapon:q.weapon,seed:q.seed,civ:q.civ,scale:a.o.scale},Math.round(a.hp0),I(a.p.x),I(a.p.z),I(a.ry),a.s.weapon])}
   const o=a.s.io||{pose:'stand'},f=(o.back?1:0)|(a.crawl?2:0)|(a.limp?4:0)|(a.shd?8:0)|(a.shd&&a.shw<=0?16:0)|(a.rl>0?32:0)|(a.open>0?64:0)|(a.aiming?128:0)|(o.still?256:0);rows.push([a.id,I(a.p.x),I(a.p.y),I(a.p.z),I(wrapPi(a.ry)),PI_[o.pose||'stand']??0,I(o.speed),I(o.aimP),I(o.look),I(o.lean),I(o.st),I(o.rate||7,10),f,Math.max(1,Math.round(a.hp)),I(a.vel.x),I(a.vel.z)])}
  for(const d of G.drones||[]){d.id=d.id||++this.dk;if(d.dead){if(!d.sd){d.sd=1;this.ev(['z',d.id,d.by||1,I(d.v.x),I(d.v.y),I(d.v.z)])}continue}dr.push([d.id,I(d.p.x),I(d.p.y),I(d.p.z),I(wrapPi(d.ry)),d.ph?Math.max(1,I(d.at)):0,d.n>0&&d.cd<3.2?1:0])}
  const e=[...born,...this.evs];this.evs=[];const ts=Math.round(performance.now()*10)/10,wv=[E.n,{wait:0,pick:1,wave:2}[E.ph],Math.round(E.t*10)/10,E.q.length];
  // long lists go in pieces, the meeting room takes no big messages
  while(e.length>20)this.put({t:'e',s:ts,e:e.splice(0,20)});this.put({t:'w',s:ts,e,r:rows,d:dr,v:wv})},
 // after a break player 1 tells everything again: first take away what stands here
 clean(m){const G=this.G,A=G.actors;for(const[id,a]of this.ids)if(!a.dead){a.dispose();const i=A.indexOf(a);if(i>=0)A.splice(i,1);this.ids.delete(id)}for(const d of this.dr.values())if(!d.dead){d.g.removeFromParent();const i=(G.drones||[]).indexOf(d);if(i>=0)G.drones.splice(i,1)}this.dr.clear();this.W=[];this.evq=[];this.wa=this.wb=null;const L=new Set((m.l||[]).map(e=>e[1]));for(const id in this.mn){const q=this.mn[id];if(q.on&&!L.has(id)){q.on=0;q.m.visible=false}}},
 hello(){const G=this.G,w=G.world,g=L=>L.map((q,i)=>q.gone?i:-1).filter(i=>i>=0);this.put({t:'y',df:G.set.diff,b:g(w.breaks||[]),g:g(w.wins||[]),i:G.run.items.map((q,i)=>q.type==='boom'&&q.done?i:-1).filter(i=>i>=0),l:Object.entries(this.mn).filter(([,m])=>m.on).map(([id,m])=>['l',id,I(m.x),I(m.y),I(m.z)])})},
 // ---- messages between the two games. Anything odd is left out ----
 gotCo(m){const G=this.G;try{if(m.t==='r'){this.rdy=1;this.here=0}
   else if(m.t==='y'){this.clean(m);this.here=1;this.df=m.df;this.hey=m}
   else if((m.t==='w'||m.t==='e')&&this.n===2&&Number.isFinite(m.s)){for(const e of m.e||[])this.evq.push([m.s,e]);if(m.t==='w'){this.W.push({t:m.s,r:new Map(m.r.filter(q=>q.length===16&&q.every(Number.isFinite)).map(q=>[q[0],q])),d:new Map(m.d.filter(q=>q.every(Number.isFinite)).map(q=>[q[0],q])),v:m.v?.every(Number.isFinite)?m.v:null});if(this.W.length>90)this.W.shift();}}
   else if(m.t==='h'&&this.n===1&&Array.isArray(m.h)){if(this.here&&!G.over)for(const e of m.h)this.fromPal(e)}
   else if(m.t==='k')this.got2=m.n;else if(m.t==='u'){if(G.pl.down){this.up();G.note(`${this.pn} helped you up`,1)}}
   else if(m.t==='o'&&!G.over&&G.state!=='end'){G.fail(String(m.w).slice(0,80))}
   else if(m.t==='again'){if(this.on)G.start('duo')}}catch(e){console.warn('two players',m.t,e)}},
 // what player 2 did, done here with player 2's name on it
 fromPal(e){const G=this.G,Q=G.run,k=e[0];if(/^[nblkci]$/.test(k)){this.both(e);return}if(k==='p'){G.end.friend(2);return}
  if(k==='x'){const d=G.drones?.find(d=>d.id===e[1]);if(d&&!d.dead&&fin(e,2)){d.by=2;if(d.hit(clamp(e[2]/100,0,600),d.p.clone(),{v:V3(d.p.x-this.pal.p.x,d.p.y-this.pal.p.y,d.p.z-this.pal.p.z)}))d.by=2;else d.by=1}return}
  const a=G.actors.find(a=>a.id===e[1]);if(!a||a.dead||a.gone||a.T.civil)return;const at=i=>V3(a.p.x+e[i]/100,a.p.y+e[i+1]/100,a.p.z+e[i+2]/100);
  this.as(2,()=>this.swap(()=>{
   if(k==='h'&&fin(e,3)){const v=V3(e[4],e[5],e[6]).normalize(),pt=at(7),n=clamp(e[3]/100,0,900);if(!/^(head|torso|arm|leg)$/.test(e[2]))return;a.hit(e[2],{v:v.clone().multiplyScalar(600),dmg:n,pl:1,run:1,o:this.pal.p.clone()},pt);G.fx.puff(pt,[-v.x,.2,-v.z],'fabric',.3);if(G.set.blood)G.gore(pt,v.multiplyScalar(500),n/100,e[2]);a.sup=1}
   else if(k==='s'&&a.shd&&fin(e,2)){const p=at(4),n=[Math.sin(a.ry),0,Math.cos(a.ry)];G.fx.puff(p,n,e[3]?'glass':'metal',.7);shieldHit(a,{v:V3(-n[0],0,-n[2]),dmg:clamp(e[2]/100,0,900),pl:0},{p,n,win:!!e[3]})}
   else if(k==='d'&&fin(e,3)){a.hp=0;a.die(V3(e[3]/100,e[4]/100,e[5]/100),at(6),{part:e[2]})}
   else if(k==='m'&&fin(e,2)){a.hp-=e[2]/100;if(a.shd)a.open=1.4;const d=V3(e[3],0,e[4]).normalize();if(a.hp<=0){a.hp=0;a.die(d.multiplyScalar(.55),a.p.clone().setY(a.p.y+1.5),{part:'head'})}else{a.jolt?.(d,1.2);a.alert?.()}}}));G.checkEnd()},
 // grenades, blasts, mines, things that break, barrels and loads: the same for both
 both(e){const G=this.G,Q=G.run,w=G.world,k=e[0];
  if(k==='n'&&fin(e,2)){const n={p:V3(e[3]/100,e[4]/100,e[5]/100),v:V3(e[6]/100,e[7]/100,e[8]/100),t:e[9]/100,kind:shotOf(e[10]),m:Q.mesh(shotOf(e[10])),w:V3(9,3,5),far:e[1],id:e[1]};if(e[2])n.me=2;if(n.kind){n.k=.5;Q.trail(n)}n.m.position.copy(n.p);Q.nades.push(n)}
  else if(k==='b'&&fin(e,2)){const i=Q.nades.findIndex(n=>n.far===e[1]),n=Q.nades[i];const K=shotOf(e[6]);if(i>=0){n.m.removeFromParent();if(n.sm){n.sm.off=true;const E=G.fx.emit,j=E.indexOf(n.sm);if(j>=0)E.splice(j,1)}Q.nades.splice(i,1)}const p=V3(e[3]/100,e[4]/100,e[5]/100);this.as(e[2]?3-this.n:0,()=>Q.bang(p,K?{g:AG.gl6.k,r:AG.rl7.k}[K]:.72,e[2]?2:undefined,K))}
  else if(k==='l'&&fin(e,2)){if(!this.mn[e[1]]?.on)Q.lay(e[2]/100,e[3]/100,e[4]/100,1,e[1])}
  else if(k==='k'){const q=(e[1]?w.wins:w.breaks)?.[e[2]];if(q&&!q.gone){this.mute=1;try{if(e[1])G.wreck.shatter(q,null);else if(q.kind==='glass')G.wreck.shatter(q,null);else G.wreck.burst(q,q.p,null,0)}finally{this.mute=0}}}
  else if(k==='c'){this.mute=1;try{G.loads[e[1]]?.cut()}finally{this.mute=0}}
  else if(k==='i'){const it=Q.items[e[1]];if(it?.type!=='boom'||it.done)return;if(this.n===1)this.as(2,()=>it.hit(clamp(+e[2]||0,0,900)));else if(e[2]===-1)it.light();else{it.done=1;it.go()}}},
 // ---- player 2: what player 1's world tells ----
 apply(e){const G=this.G,k=e[0];if(/^[nblkci]$/.test(k)){this.both(e);return}
  if(k==='s'){const old=this.ids.get(e[1]);if(old){old.dispose();const i=G.actors.indexOf(old);if(i>=0)G.actors.splice(i,1)}const o=e[3],a=new Far(G,{...o,scale:o.scale||undefined,nid:e[1],type:e[2],x:e[5]/100,z:e[6]/100,ry:e[7]/100},e[4]);if(e[8]!==a.s.weapon&&e[8]&&e[8]!=='none'){a.s.gun?.removeFromParent();a.s.arm(e[8])}G.actors.push(a);this.ids.set(e[1],a);return}
  if(k==='q'){G.drop2(V3(e[1]/100,e[2]/100,e[3]/100),V3(e[4]/100,e[5]/100,e[6]/100),e[7]/100);return}
  if(k==='z'){const d=this.dr.get(e[1]);if(!d||d.dead)return;d.dead=1;d.v.set(e[3]/100,e[4]/100,e[5]/100);d.sp=(R()<.5?-1:1)*(6+R()*5);G.fx.smoke(d.sm={x:d.p.x,y:d.p.y,z:d.p.z,s:.35,a:.6,c:[.08,.08,.08]});if(e[2]===2){G.hitTick(true);G.note('Drone down',1);G.au.kill(false,1,.8)}return}
  if(k==='j'){const m=this.mn[e[1]];if(m?.on){m.on=0;m.m.visible=false}if(G.run.mines_&&m)G.run.mines_=G.run.mines_.filter(q=>q[0]!==m.x);this.as(e[2],()=>G.run.bang(V3(e[3]/100,e[4]/100,e[5]/100),1,e[2]===2?1:2));return}
  const a=this.ids.get(e[1]);if(!a)return;const s=a.s,at=(q)=>V3(a.p.x+q[0]/100,a.p.y+q[1]/100,a.p.z+q[2]/100);
  if(k==='y'){G.shout(a,e[2],9,1);return}if(a.dead)return;
  if(k==='f')this.shotAt(a,e);
  else if(k==='t'){const m=s.muzzle(V3()),q=V3(e[2]/100,e[3]/100,e[4]/100);s.recoil=1;G.fx.flash(m,q.clone().sub(m).normalize(),.8,false);G.fx.tracer(m,q,[2.4,2,1.1]);G.enemyShotSound(m,false)}
  else if(k==='p')s.play(e[2],e[3]);else if(k==='m')s.move(e[2]);else if(k==='a')s.arm(e[2]);else if(k==='g')s.dropGun(V3(e[2]/100,e[3]/100,e[4]/100),(x,z,y)=>G.world.support(x,z,y));
  else if(k==='r')s.react(e[2],e[3]/100,e[4]/100,e[5]/100,e[6]/100);else if(k==='o')s.ouch(e[2]);
  else if(k==='w'){const pt=at([e[2],e[3],e[4]]),d=V3(e[5]/100,e[6]/100,e[7]/100);if(G.set.blood){s.wound(pt,d,e[8]/100);G.gore(pt,d.clone().multiplyScalar(500),e[8]/100,'torso')}}
  else if(k==='x'){const[,,by,v,hit,vm,part,f,push,clip,mir]=e,pt=hit?at(hit):null,C=clip&&DEATHS[clip];this.as(by,()=>a.fall(V3(v[0]/100,v[1]/100,v[2]/100),pt,V3(vm[0]/100,0,vm[1]/100),{part:part||undefined,big:!!(f&1),blast:f&2?1:0,push:push?V3(push[0]/100,push[1]/100,push[2]/100):null,...(C&&!(f&2)?{clip:C,mirror:!!mir}:{})}));
   if(by===2){const hd=part==='head',rg=a.p.distanceTo(G.pl.p);if(a.req&&G.time-a.req<2)return;G.stat.kills++;if(hd)G.stat.head++;G.stat.long=Math.max(G.stat.long,f&2?0:rg);const n=G.streak=G.time-(G.killT??-99)<6?(G.streak||1)+1:1;G.killT=G.time;G.hitTick(true,hd);G.au.kill(hd,n,1);G.note(n>3?`${n} in a row`:n>2?'Triple kill':n>1?'Double kill':f&2?(G.run.lastB||'Grenade')+' kill':hd?'Headshot':'Kill',1)}}},
 // an enemy shoots. A shot at you is aimed at where you are on your own screen, as far off as it was on player 1's
 shotE(a,m,dir,b,kind){if(!this.here||this.n!==1)return;const G=this.G,two=G.pl===this.pal;let d=dir;if(two){const e=G.eye(_b);e.y-=G.pl.eh*.24;e.sub(m).normalize();d=_c.copy(dir).sub(e)}this.ev(['f',a.id,two?2:1,I(d.x,1e4),I(d.y,1e4),I(d.z,1e4),I(b.v.length(),1),I(b.dmg),b.tr?1:0,kind])},
 shotAt(a,e){const G=this.G,Q=G.run,m=a.s.muzzle(V3()),c=a.s.joint('chest',V3());if(!G.world.clear2(c,m))m.lerpVectors(c,m,.2);const d=V3(e[3]/1e4,e[4]/1e4,e[5]/1e4);if(e[2]===2){const q=G.eye(V3());q.y-=G.pl.eh*.24;d.add(q.sub(m).normalize())}d.normalize();const big=e[9]==='mg';a.s.recoil=big?.55:.85;G.bullets.push({p:m.clone(),v:d.clone().multiplyScalar(e[6]),t:0,bc:.17,dmg:clamp(e[7]/100,0,200),en:a,o:m.clone(),tr:!!e[8]});Q.flashAt(m,_b.copy(d),a.boss?1.3:1);G.au.foe(e[9],m.distanceTo(G.pl.p),G.pan(m))},
 // ---- things you throw, lay or break ----
 nade(n){if(!this.here||n.far||n.id)return;n.id=`${this.n}n${++this.nk}`;this.tell(['n',n.id,n.me?1:0,I(n.p.x),I(n.p.y),I(n.p.z),I(n.v.x),I(n.v.y),I(n.v.z),I(n.t),SHOT[n.kind]?.code||0])},
 blew(n){if(this.here&&n.id&&!n.far)this.tell(['b',n.id,n.me?1:0,I(n.p.x),I(n.p.y),I(n.p.z),SHOT[n.kind]?.code||0])},
 mine(x,y,z,m,id){const own=!id;id=id||`${this.n}m${++this.mk}`;const e=this.mn[id]={x,y,z,m,on:1,by:+id[0]};if(own)this.tell(['l',id,I(x),I(y),I(z)]);return{e,id}},
 broke(q,win){if(!this.here||this.mute)return;const i=(win?this.G.world.wins:this.G.world.breaks).indexOf(q);if(i>=0)this.tell(['k',win?1:0,i])},
 // ---- going down and getting up ----
 fell(){const G=this.G,p=G.pl;if(!this.co||!this.on||!this.here||G.over)return false;if(p.down)return true;p.down=1;this.dT=0;p.hp=1;p.bleed=p.arm=p.leg=p.mend=0;p.sprint=p.slide=0;p.st=1;G.bT=0;G.run.trig=false;G.setScope(false);G.rifle.unGest?.();G.rifle.rl=-1;G.rifle.ro?.fill(0);G.boltBusy=false;G.run.swap=0;G.run.next=null;G.run.thr=0;G.run.td=null;G.rifle.lower=1;G.au.dying();G.hT=0;return true},
 up(all){const G=this.G,p=G.pl;if(!p.down)return;p.down=0;p.hp=all?60:45;p.st=0;p.safe=G.time+2;G.rifle.lower=0;G.au.raise();G.hT=0;G.note('Back on your feet',1);if(/^You are down/.test($('say').textContent))G.sayT=.01},
 lying(dt){const G=this.G,p=G.pl,Q=G.run;p.vx=p.vz=0;p.speed=0;p.eh=damp(p.eh,.42,6,dt);p.hp=1;p.px=p.p.x;p.pz=p.p.z;const gy=G.world.support(p.p.x,p.p.z,p.p.y);p.p.y=damp(p.p.y,gy,12,dt);p.air=0;p.vy=0;Q.trig=false;Q.near=null;Q.useT=0;G.rifle.lower=1;if((this.dT=(this.dT||0)-dt)<=0){this.dT=3;G.say(`You are down. ${this.pn} can help you up.`,3.4)}
  Q.grenades(dt);Q.events(dt);Q.playTick(dt);for(let i=Q.things.length-1;i>=0;i--)if(Q.things[i](dt)===false)Q.things.splice(i,1);if(Q.flT>0){Q.flT-=dt;if(Q.flT<=0)Q.fl.intensity=0}},
 lose(w){const G=this.G;if(G.over)return;this.put({t:'o',w});G.fail(w)},
 // ---- each frame, after the friend has been placed ----
 coTick(dt,t){const G=this.G,p=G.pl;if(G.over)return;
  if(this.n===1){if(this.rdy&&this.buf.length&&this.m?.x!==undefined&&!this.here){this.here=1;this.ep=(this.ep||0)+1;this.evs=[];this.hello();G.note(`${this.pn} is here`,1);this.hud()}
   if(this.here){const P=this.pal,m=this.m;P.p.set(m.x,m.y,m.z);P.vx=m.vx;P.vz=m.vz;P.speed=m.sp;P.st=m.st;P.eh=m.eh;P.yaw=m.yaw;P.pitch=m.pt;P.air=m.air;P.hp=m.hp;P.down=m.down;if(p.down&&P.down)this.lose('You were both down.')}}
  else{if(this.hey&&this.here){const h=this.hey;this.hey=null;for(const i of h.b||[])this.both(['k',0,i]);for(const i of h.g||[])this.both(['k',1,i]);for(const i of h.i||[]){const it=G.run.items[i];if(it&&!it.done){it.done=1;it.hide()}}for(const e of h.l||[])this.both(e);G.note(`${this.pn} is here`,1);this.hud()}
   const W=this.W;while(W.length>2&&W[1].t<=t)W.shift();const a=this.wa=W[0]||null,b=this.wb=W[1]||a,L=a?b.t-a.t:0;this.wu=L>0?clamp((t-a.t)/L,0,L<400?1.5:1):0;
   // your own kills show at once, the rest at the moment it is seen
   const Q=this.evq;let i=0;while(i<Q.length){const[s,e]=Q[i];if(s<=t){Q.splice(i,1);try{this.apply(e)}catch(x){console.warn('two players',e[0],x)}}else break}
   if(a?.v&&a.t<=t)this.wv=a.v;
   if(b)for(const[id,r]of b.d)if(!this.dr.has(id)){const d=new FarDrone(G,id,r);this.dr.set(id,d);G.said_('drone')}
   if(this.m)this.pal.down=this.m.down;}
  // help: stand next to them and hold E
  if(this.here){if(!this.hi)this.hi=G.run.item({type:'use',up:1,again:1,time:2.4,off:1,x:0,y:0,z:0,label:`Help ${this.pn} up`,fn:()=>{this.put({t:'u'});G.note(`${this.pn} is up`,1)}});const h=this.hi,m=this.m;h.x=m.x;h.y=m.y+.6;h.z=m.z;h.off=!m.down||p.down}},
 sendCo(){if(!this.here||this.ws?.bufferedAmount>30000)return;if(this.n===1)this.world();else if(this.ou.length){while(this.ou.length)this.put({t:'h',h:this.ou.splice(0,20)})}},
 // the friend is gone: the one who runs the enemies can go on alone
 alone(){const G=this.G;if(!this.co||G.over||!/^(play|pause)$/.test(G.state)){this.here=0;return}this.here=0;this.rdy=0;if(this.hi)this.hi.off=1;if(this.n===2)G.fail(`${this.pn} has left the game.`);else if(G.pl.down)G.fail(`${this.pn} left while you were down.`)}
};
