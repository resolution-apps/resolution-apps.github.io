// Endless: wave after wave in each of the three modes. Between waves you pick one of three upgrades. The best result is kept.
import {V3,clamp,lerp,TAU} from './util.js';
import {LEVELS,env} from './levels.js';
import {RUNS} from './run/missions.js';
import {TANKLEVELS} from './tank/levels.js';
import {AG} from './run/autoguns.js';
import {LAND,outpost} from './outpost.js';
const $=i=>document.getElementById(i),R=Math.random,pick=a=>a[R()*a.length|0],by=(L,id)=>L.find(l=>l.id===id);
const quiet=(S,ks,f)=>{const o={};for(const k of ks){o[k]=S[k];S[k]=()=>null}f();Object.assign(S,o)};
const goal=[{t:'Stay alive as long as you can',type:'endless',k:'endless'}];
const S0=by(RUNS,'fa_siege'),G0=by(LEVELS,'longfield'),T0=by(TANKLEVELS,'tk_line');
export const ENDLESS={
 run:{...S0,id:'end_run',src:undefined,endless:1,name:'Endless',place:'Outpost Nine',task:'Wave after wave',light:'Sunset',night:0,vis:1,brief:'They come from every side and they do not stop. Each wave is a little harder than the last. After every wave you pick an upgrade. How far can you get?',tip:'Red on the small map is an enemy, blue is a friend. Move from cover to cover, and keep your head down: a hit in the head takes three times as much health.',env:env.dusk({az:150,el:9,cov:.4}),guns:['kr5','as12'],ammo:1.4,nades:4,waves:[],talk:[],goals:goal,...LAND,build:outpost},
 gun:{...G0,id:'end_gun',src:undefined,endless:1,name:'Endless',place:'Hill 88',light:'Clear morning',brief:'They are coming across the field and they do not stop. Each wave is a little harder than the last. After every wave you pick an upgrade. Nobody may reach the wall.',tip:'Shoot whoever is closest first. A shield stops your bullets, so aim for the legs under it.',env:env.morning?env.morning({fog:.0006}):G0.env,wind:{speed:2.6,dir:-80,gust:.35},gun:{...G0.gun,mag:10,res:50},goals:goal,build(k,S,Q,w){quiet(S,['wave'],()=>G0.build(k,S,Q,w))}},
 tank:{...T0,id:'end_tank',src:undefined,endless:1,name:'Endless',place:'The frozen plain',task:'Wave after wave',light:'Winter dusk',brief:'One tank against all of theirs. They come down three roads and they do not stop. Each wave is a little harder than the last. After every wave you pick an upgrade.',tip:'Keep moving between the farmhouses and hit them from the side. Crates fall between the waves.',talk:[],goals:goal,build(k,S,Q,w){const W=S.war;quiet(W,['base','friend','foe'],()=>T0.build(k,S,Q,w));W.tick=null;W.bases=[];W.wv=-1}}};
// ---- upgrades. n: how often you can take it, f: what it does (G, how many you have now) ----
const M=(k,v)=>G=>{G.mod[k]=(G.mod[k]||1)*v};
const UP={
 run:[
  {k:'skin',t:'Thick vest',d:'You lose 15% less health when you are hit',n:4,f:M('take',.85)},
  {k:'hands',t:'Fast hands',d:'You reload 25% faster',n:3,f:M('reload',.75)},
  {k:'dmg',t:'Hot rounds',d:'Your bullets do 20% more damage',n:5,f:M('dmg',1.2)},
  {k:'run',t:'Light boots',d:'You move 10% faster',n:3,f:M('move',1.1)},
  {k:'calm',t:'Steady grip',d:'Your gun kicks 25% less',n:3,f:M('kick',.75)},
  {k:'nade',t:'Grenade belt',d:'3 grenades now and 2 more after each wave',n:3,f:G=>{G.run.nade=Math.min(9,G.run.nade+3);G.mod.nades=(G.mod.nades||0)+2}},
  {k:'arm',t:'Body armour',d:'Full armour now and after each wave',n:1,f:G=>{G.mod.armor=1;G.pl.armor=100}},
  {k:'leech',t:'Second wind',d:'Every kill gives you 5 health',n:3,f:G=>{G.mod.leech=(G.mod.leech||0)+5}},
  {k:'gun',t:'New gun',d:'',n:5,f:(G,q)=>{G.run.grab(q.gun,{res:Math.round(AG[q.gun].res*1.2),force:1})},pre:(G,q)=>{const h=new Set(G.run.wp.map(w=>w.k)),l=['sk7','hr8','lm6','px4','mk9','gx7','pg8','br3','mr4','rv6',...(G.end.n>=4?['gl6','rl7']:[])].filter(k=>!h.has(k)&&AG[k]);if(!l.length)return false;q.gun=pick(l);q.t=AG[q.gun].name;q.d='Swaps the gun in your hands for this one'}},
  {k:'pal',t:'Backup',d:'A soldier joins you and fights beside you',n:3,f:(G,q,E)=>E.friend()},
  {k:'heal',t:'Doctor\'s bag',d:'Full health and 5 bandages now, and you heal 40% faster',n:2,f:G=>{G.pl.hp=100;G.pl.bag=5;G.pl.bleed=G.pl.arm=G.pl.leg=0;G.mod.heal=(G.mod.heal||1)*1.4}}],
 gun:[
  {k:'dmg',t:'Heavy bullets',d:'More damage, and they go through shields',n:1,f:G=>{G.mod.dmg=1.5;G.mod.pk=1.5}},
  {k:'bolt',t:'Smooth bolt',d:'Your next bullet is ready 25% faster',n:3,f:M('bolt',.75)},
  {k:'hands',t:'Fast hands',d:'You reload 25% faster',n:3,f:M('reload',.75)},
  {k:'sway',t:'Calm breath',d:'Your scope moves 30% less',n:3,f:M('sway',.7)},
  {k:'skin',t:'Thick vest',d:'You lose 20% less health when you are hit',n:4,f:M('take',.8)},
  {k:'ammo',t:'Ammo boxes',d:'25 bullets now and 10 more after each wave',n:3,f:G=>{G.pl.res+=25;G.mod.ammo=(G.mod.ammo||0)+10}},
  {k:'mine',t:'Mines at the wall',d:'The first 3 who get too close in each wave step on one',n:2,f:G=>{G.mod.mines=(G.mod.mines||0)+3}},
  {k:'slow',t:'Barbed wire',d:'They cross the field 15% slower',n:3,f:M('foe',.85)},
  {k:'heal',t:'Doctor\'s bag',d:'Full health and 5 bandages now',n:4,f:G=>{G.pl.hp=100;G.pl.bag=5;G.pl.bleed=G.pl.arm=G.pl.leg=0}},
  {k:'leech',t:'Second wind',d:'Every kill gives you 8 health',n:2,f:G=>{G.mod.leech=(G.mod.leech||0)+8}}],
 tank:[
  {k:'hp',t:'Thicker armour',d:'20% more armour, and it is repaired now',n:4,f:G=>{const m=G.run.tk.me;m.hp0*=1.2;m.hp=m.hp0}},
  {k:'rl',t:'Fast loader',d:'You reload 20% faster',n:4,f:G=>{G.run.tk.me.s.rl*=.8}},
  {k:'dmg',t:'Bigger shells',d:'Your gun does 20% more damage',n:5,f:G=>{G.run.tk.me.s.dmg*=1.2}},
  {k:'go',t:'Tuned engine',d:'You drive 12% faster and turn quicker',n:3,f:G=>{const s=G.run.tk.me.s;s.sp*=1.12;s.acc*=1.15;s.turn*=1.08}},
  {k:'tur',t:'Quick turret',d:'Your turret turns 30% faster',n:2,f:G=>{G.run.tk.me.s.tur*=1.3}},
  {k:'boom',t:'Wide blast',d:'Your shells explode 25% wider',n:3,f:G=>{G.run.tk.me.s.spl*=1.25}},
  {k:'air',t:'Air support',d:'2 air strikes and 2 missiles',n:4,f:G=>{const k=G.run.tk.kit;k.strike+=2;k.missile+=2}},
  {k:'fix',t:'Spare parts',d:'2 repairs and 2 smoke screens',n:4,f:G=>{const k=G.run.tk.kit;k.fix+=2;k.smoke+=2}},
  {k:'pal',t:'Second tank',d:'A friend drives in and fights beside you',n:2,f:(G,q,E)=>{const W=G.run.tk,m=W.me,n=E.have.pal||1;const u=W.friend('badger',m.x+(n%2?-9:9),Math.min(m.z+14,60),{name:n%2?'Moss':'Rook',num:n%2?'31':'12',ry:Math.PI});u.mind.on=1;u.place?.(0,1)}},
  {k:'skin',t:'Sloped plates',d:'Hits hurt you 15% less',n:3,f:M('take',.85)}]};
// what one bullet of a normal soldier takes from you on normal difficulty, wave by wave. The first three waves stay easy
const BITE=[[1,1.8],[3,2.5],[5,3.8],[8,6.8],[10,9.5],[15,12]],bite=n=>{for(let i=1;i<BITE.length;i++){const[a,x]=BITE[i-1],[b,y]=BITE[i];if(n<=b)return lerp(x,y,clamp((n-a)/(b-a)))}return 12*(1+Math.min(.6,(n-15)*.03))};
export class Endless{
 constructor(G){this.G=G;this.m=G.mode;this.n=0;this.q=[];this.t=this.m==='gun'?4:6;this.ph='wait';this.have={};this.kills=0;this.spT=0;this.a0=G.arm.opened();$('offer').hidden=true;$('offer').className=''}
 // how hard: 0 to 1 over the first fourteen waves, and a slow climb after that
 tune(){const G=this.G,n=this.n,e=clamp((n-1)/14),x=1+Math.max(0,n-15)*.05;if(this.m==='run'){G.run.curve(G.L,e);G.run.D.dmg*=x;G.run.D.gun=bite(n)/9*({easy:.7,real:1.5}[G.duo?.df||G.set.diff]||1);G.run.keep=1}else if(this.m==='tank'){const W=G.run.tk;W.tune(e*.9);W.D.dmg*=x*.85;W.D.hp*=x}else this.k=x*lerp(.7,1.15,e)}
 left(){const G=this.G;return this.m==='tank'?G.run.tk.units.filter(u=>u.team===1&&!u.dead&&u.tag==='wave').length:G.hostiles().length}
 label(){return this.n?this.ph==='wave'?`Wave ${this.n}, ${this.left()+this.q.length} left`:`Wave ${this.n} done`:'Get ready'}
 // ---- who comes ----
 plan(){const n=this.n,q=[],add=(t,c,o)=>{for(let i=0;i<c;i++)q.push([t,o])};
  if(this.m==='tank'){let b=2+n*1.15;const T=[['light',1,1],['medium',2,2],['rocket',3,3],['hunter',3,4],['heavy',4,5]].filter(t=>n>=t[2]);if(n%10===0){add('giant',1);b*=.4}else if(n%6===0){add('heli',1);b*=.5}while(b>0){const t=n<3?T[0]:pick(T);q.push([t[0]]);b-=t[1]}if(n>=5&&n%3===2)this.G.fly(n>=12?2:1,{hi:14,r:95,sp:7,k:.95,cd:8,hp:45})}
  else if(this.m==='gun'){const c=Math.min(20,2+n*1.05)|0;add('guard',c);if(n>=3)add('shield',Math.min(5,1+(n-3)/3|0));if(n>=4)add('medic',Math.min(3,1+(n-4)/5|0));if(n>=5&&n%2)add('sniper',Math.min(3,1+(n-5)/6|0));if(n>=6&&n%3===0)this.G.fly(n>=12?2:1,{r:170,hi:13,cd:8,sp:6})}
  else{const c=Math.min(22,3+n*1.25)|0;add('guard',c);if(n>=2)add('medic',Math.min(3,1+(n-2)/6|0));if(n>=3)add('shield',Math.min(5,1+(n-3)/3|0));if(n>=4)add('mg',Math.min(4,1+(n-4)/4|0));if(n%5===0)add('heavy',Math.min(3,n/5|0));if(n>=8&&n%2===0)this.G.fly(n>=14?2:1)}
  const h=q.filter(e=>/giant|heli/.test(e[0])),r=q.filter(e=>!h.includes(e));for(let i=r.length-1;i>0;i--){const j=R()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}
  // the first few of a wave are always plain ones
  r.sort((a,b)=>0);const g=r.findIndex(e=>/guard|light/.test(e[0]));if(g>0)[r[0],r[g]]=[r[g],r[0]];return[...h,...r]}
 // where the players are. With two there are two places
 all(){return[this.G.pl.p]}
 gap(x,z){return Math.min(...this.all().map(p=>Math.hypot(x-p.x,z-p.z)))}
 max(){return this.m==='tank'?Math.min(8,3+this.n*.4):this.m==='gun'?Math.min(14,5+this.n*.7):Math.min(13,5+this.n*.6)}
 one(t){const G=this.G,n=this.n;if(this.m==='tank'){const W=G.run.tk,s=t==='heli'?[R()*80-40,-170]:pick(n<2?[[-40,-186],[0,-190],[40,-186]]:[[-40,-186],[0,-190],[40,-186],[-100,-34],[101,-38],[-100,-48]]);const x=s[0]+R()*14-7,z=s[1]+R()*8-4;const near=W.units.some(u=>!u.dead&&!u.gone&&Math.hypot(u.x-x,u.z-z)<9);if(near)return false;const u=W.foe(t,x,z,{tag:'wave',mode:R()<.55||t==='giant'?'rush':'roam',ry:Math.atan2(W.me.x-x,W.me.z-z),hpK:t==='heli'?.5:t==='giant'?.45:1});u.mind.on=1;u.place?.(0,1);u.mind.wake?.();return true}
  if(this.m==='gun'){const x=R()*170-85,z=-345-R()*30;const a=t==='sniper'?this.SP.sniper(R()*110-55,-300-R()*40,{pose:'crouchAim',state:'combat',tag:undefined}):this.SP.foe(t,x,z,{state:'combat'});a.hp*=clamp(this.k,.8,1.6);G.fix=Math.max(G.fix,.5);G.alarm=true;return true}
  const T=G.run,D=[[0,-86],[-44,-36],[44,-36],[0,12]],c=n<2?1:n<3?2:4;let d=D[(this.sd=(this.sd||0)+1)%c];
  // never out of thin air in front of you
  if(this.gap(d[0],d[1])<16)d=D.slice().sort((a,b)=>this.gap(b[0],b[1])-this.gap(a[0],a[1]))[0];const s=(R()-.5)*14;const a=T.spawn(t,d[0]+(d[0]?0:s),d[1]+(d[0]?s:0),{role:t==='guard'||t==='mg'?pick(['push','mid','flank','push']):undefined,...(t==='heavy'?{scale:1.13,gear:'helmet',pack:1,hp:420+n*22}:{})});if(!a)return true;const k=T.cell(a.p.x,a.p.z,1);if(k>=0){const[x,z]=T.xz(k);a.p.set(x,T.ht[k],z)}a.enter();return true}
 // a friend for the fight on foot
 friend(){const G=this.G,T=G.run,p=G.pl.p,k=T.cell(p.x+Math.sin(G.pl.yaw)*2.4,p.z+Math.cos(G.pl.yaw)*2.4,1),[x,z]=k>=0?T.xz(k):[p.x,p.z+2];const a=T.spawn('hostage',x,z,{pal:'friendly',body:'trooper',gear:pick(['helmet','cap','beanie']),pose:'crouch',tag:'pal'});a.state='calm';a.join()}
 // ---- time ----
 update(dt){const G=this.G;if(G.over)return;this.t-=dt;if(this.m==='tank'){const W=G.run.tk;if(this.ph!=='wave'){W.clock=Math.max(.01,this.t);W.clockT=this.ph==='pick'?null:'Next wave in'}else W.clockT=null}
  if(this.ph==='wait'){if(this.t<=0)this.next();return}
  if(this.ph==='pick'){if(this.t<=0)this.take(0);return}
  if((this.spT-=dt)<=0&&this.q.length&&this.left()<this.max()){this.spT=this.m==='tank'?1.1:this.m==='gun'?.35:.55;if(this.one(this.q[0][0]))this.q.shift()}
  if(this.m==='gun'&&G.pl.mag+G.pl.res<=0&&(this.am=(this.am||0)+dt)>3){this.am=0;G.pl.res+=5;G.hT=0;G.note('5 spare bullets')}
  if(this.m==='gun'&&this.mn>0)for(const a of G.actors)if(!a.dead&&!a.T.civil&&a.p.z>G.L.assault.line-26&&this.mn>0){this.mn--;G.boom(a.p.x,a.p.y+.2,a.p.z,.55);if(!a.dead){a.hp=0;a.die(V3(0,2,-2),a.p.clone(),{blast:1});G.stat.kills++}}
  // they know that you are here somewhere
  if(this.m==='run'&&(this.kn=(this.kn||0)-dt)<=0){this.kn=5;G.run.seen(G.pl.p);if(G.duo.here)G.duo.swap(()=>G.run.seen(G.pl.p))}
  this.last(dt);
  if(!this.q.length&&!this.left()&&!(this.hold>0))this.done();this.tidy(dt)}
 // nobody has to search for the last one: they come to you, and the badly wounded do not last for ever
 last(dt){const G=this.G,n=this.left()+this.q.length;if(n!==this.ln){this.ln=n;this.lt=0;return}this.lt+=dt;if((this.lk=(this.lk||0)-dt)>0||this.lt<22||n>5)return;this.lk=4;if(this.m==='tank'){if(this.lt>50)for(const u of G.run.tk.units)if(u.team===1&&!u.dead&&u.mind)u.mind.mode='rush';return}
  for(const a of G.hostiles()){if(a.crawl&&this.lt>26&&!a.held){a.noRev=1;a.hp=0;a.die(V3(0,0,.3),null,{});continue}if(this.m==='gun'){if(a.type!=='sniper'){a.cv=null;a.at=false;a.cvT=0}continue}const p=G.duo.near(a.p).p;if(a.los&&a.p.distanceTo(p)<30)continue;const T=G.run;a.role='push';if(this.lt>70&&this.gap(a.p.x,a.p.z)>22){const q=[[0,-86],[-44,-36],[44,-36],[0,12]].filter(d=>!this.all().some(e=>G.world.clear2(V3(e.x,e.y+1.6,e.z),V3(d[0],G.world.height(...d)+1.4,d[1]))))[0],k=q?T.cell(q[0],q[1],1):-1;if(k>=0){const[x,z]=T.xz(k);a.p.set(x,T.ht[k],z);a.stun=0;a.pan=0}}T.busyN=0;const P=T.path(a.p,p);if(P){a.path=P;a.spot=null;a.th=5;a.lk.copy(p)}}}
 next(){const G=this.G;this.n++;this.ph='wave';this.tune();this.q=this.plan();this.spT=0;this.mn=G.mod.mines||0;G.note(`Wave ${this.n}`,1);if(this.m==='tank')G.run.tk.wv=this.n-1;else G.au.play('whoosh',{v:.4,r:.8});const s={1:'Here they come.',5:this.m==='run'?'Heavy coming in. Aim for the head.':'They are sending more now.',10:this.m==='tank'?'Something big is coming down the road.':'Ten waves. They are getting angry.',15:'Fifteen waves. Nobody has ever held this long.'}[this.n];if(s)this.say(s)}
 say(s){const G=this.G;if(G.L.run)G.run.radio(s);else G.say(s,3)}
 done(){const G=this.G,p=G.pl,D=G.mod;this.ph='pick';this.t=30;this.save();G.note(`Wave ${this.n} done`,1);if(this.m!=='tank'){p.hp=Math.min(100,p.hp+25)}if(D.armor)p.armor=100;if(this.m==='run'){G.run.nade=Math.min(9,G.run.nade+1+(D.nades||0));G.run.tm=Math.min(6,G.run.tm+1);G.run.kn=Math.max(G.run.kn,3);p.bag=Math.min(5,p.bag+1);G.run.hk=''}if(this.m==='gun'){p.res+=Math.round(12+this.n*2.2)+(D.ammo||0);p.bag=Math.min(5,p.bag+1);G.hT=0}
  if(this.m==='tank'){const W=G.run.tk,m=W.me,a=R()*TAU;W.pick(m.hp<m.hp0*.6||this.n%2?'fix':'ammo',clamp(m.x+Math.sin(a)*14,-90,90),clamp(m.z+Math.cos(a)*14,-150,50))}
  // three different ones that you can still take
  const L=UP[this.m].filter(u=>(this.have[u.k]||0)<u.n),o=[];while(o.length<3&&L.length){const u={...L.splice(R()*L.length|0,1)[0]};if(u.pre&&u.pre(G,u)===false)continue;o.push(u)}this.of=o;this.show()}
 show(){const e=$('offer');e.innerHTML='<h3>Pick an upgrade</h3><div></div>';const d=e.lastChild;this.of.forEach((u,i)=>{const b=document.createElement('section'),h=this.have[u.k]||0;b.innerHTML='<kbd></kbd><b></b><p></p>';b.children[0].textContent=i+1;b.children[1].textContent=u.t+(h&&u.k!=='gun'?` ${h+1}`:'');b.children[2].textContent=u.d;d.append(b)});e.hidden=false;void e.offsetWidth;e.className='on'}
 key(c){const i={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2}[c];if(this.ph!=='pick'||i===undefined||this.G.time-(this.dT||-9)<.3)return this.ph==='pick'&&i!==undefined;this.take(i);return true}
 take(i){const G=this.G,u=this.of[i];if(!u)return;this.have[u.k]=(this.have[u.k]||0)+1;u.f(G,u,this);G.au.play('grab',{v:.7});G.au.ui?.();G.hT=0;const e=$('offer');e.children[1]?.children[i]?.classList.add('y');e.className='off';G.after(.45,()=>{if(this.ph!=='pick')e.hidden=true});this.ph='wait';this.t=this.m==='tank'?7:6;this.dT=G.time;G.note(u.t,0)}
 kill(){const D=this.G.mod,p=this.G.pl;this.kills++;if(D.leech&&this.m!=='tank'&&p.hp>0)p.hp=Math.min(100,p.hp+D.leech)}
 // the fallen are cleared away once there are many of them, the oldest first and never close to you
 tidy(dt){if((this.tT=(this.tT||0)-dt)>0)return;this.tT=1;const G=this.G,p=G.pl.p;if(this.m==='tank'){const W=G.run.tk,D=W.units.filter(u=>u.dead&&u.team===1&&G.time-u.dt_>12);if(D.length>9){const u=D.find(u=>Math.hypot(u.x-p.x,u.z-p.z)>45);if(u){W.units.splice(W.units.indexOf(u),1);u.g.removeFromParent();for(const s of u.strips||[])s?.removeFromParent?.()}}return}
  const D=G.actors.filter(a=>a.dead&&G.time-a.dieT>9);if(D.length>16){const a=D.find(a=>a.bodyPos().distanceTo(p)>9&&!(a.med&&!a.med.dead&&a.med.pat===a));if(a){a.dispose();G.actors.splice(G.actors.indexOf(a),1)}}}
 // ---- what is kept ----
 waves(){return this.ph==='wave'?this.n-1:this.n}
 save(){const G=this.G,S=G.save,id=G.L.id,w=this.waves(),b=(S.best=S.best||{})[id]||{w:0,k:0};this.old??=b.w;const m=[w>=5,w>=10,w>=15],d=S.done[id]||{};if(m[0])S.done[id]={...d,m:m.map((v,i)=>v||!!d.m?.[i])};S.best[id]={w:Math.max(b.w,w),k:Math.max(b.k,this.kills)};G.keep()}
 end(){this.save();const w=this.waves(),o=this.old||0;return{w,k:this.kills,best:Math.max(o,w),nw:w>o}}
}
export const STARS=['Finish 5 waves','Finish 10 waves','Finish 15 waves'];
