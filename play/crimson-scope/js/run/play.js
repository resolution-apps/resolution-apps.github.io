// Full Auto between the fights: men who do not know you are there, radio talk, things to find, quiet kills, doors and locks.
import {faces,line} from '../faces.js';
import * as THREE from 'three';
import {clamp,lerp,smooth,damp,wrapPi,V3,TAU,GB,M} from '../util.js';
import {DEATHS} from '../anim.js';
import {propMesh,BOX} from '../scan.js';
import {AG,autoGun} from './autoguns.js';
const $=i=>document.getElementById(i),_a=V3(),_b=V3(),_c=V3();
// the recorded line for a sentence
export const lineId=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)};
const FIND={armor:{label:'Put on body armour',n:'Body armour on',g:g=>{const c=[.17,.19,.11],d=[.10,.115,.065];g.box(.46,.09,.52,M(0,.055,0),c,{ch:.03});g.box(.40,.05,.30,M(0,.115,.08),d,{ch:.02});for(const s of[-1,1]){g.box(.10,.06,.26,M(s*.15,.06,-.36),c,{ch:.02});for(let i=0;i<3;i++)g.box(.115,.055,.15,M(-.14+i*.14,.155,.12),c.map(v=>v*(1.1+i*.05)),{ch:.012})}for(let i=0;i<3;i++)g.box(.40,.012,.018,M(0,.145,-.02-i*.045),[.06,.07,.04])}},med:{label:'Take the medical bag',n:'Healed, bandages refilled',g:g=>{const c=[.55,.05,.04],w=[1.1,1.1,1.05];g.box(.50,.27,.24,M(0,.145,0),c,{ch:.05});g.box(.51,.02,.25,M(0,.225,0),[.12,.02,.02]);g.box(.055,.15,.006,M(0,.13,.123),w);g.box(.15,.055,.007,M(0,.13,.123),w);g.box(.055,.006,.14,M(0,.283,0),w);g.box(.14,.007,.055,M(0,.283,0),w);for(const s of[-1,1])g.box(.03,.05,.03,M(s*.10,.295,0),[.05,.05,.05]);g.box(.22,.018,.03,M(0,.325,0),[.05,.05,.05])}},nade:{label:'Take the grenades',n:'+3 grenades',prop:'ammo',s:.62},ammo:{label:'Take the ammunition',n:'Ammo refilled',prop:'ammo',s:.8},intel:{label:'Read the orders',n:'Their positions are marked',prop:'radio',s:1}};
export const Play={
 // ---- radio ----
 // who speaks is written in front: "Rook: Hold on." With no name it is Wren, who runs the mission
 radio(t,d=0){if(!t)return;const m=/^(\w+): /.exec(t),who=m?m[1]:'Wren',s=m?t.slice(m[0].length):t;this.rq=this.rq||[];this.rq.push({who,s,id:lineId(t),at:this.G.time+d})},
 radioTick(dt){const G=this.G,Q=this.rq;if(this.rT>0)this.rT-=dt;if(!Q?.length||this.rT>0||Q[0].at>G.time||G.over)return;const q=Q.shift(),n=q.s.split(' ').length;const len=this.clip(q)||1.1+n*.30;this.rT=len+.35;const e=$('say');line(e,q.who,q.s);e.classList.add('on');G.sayT=len+1.1},
 // recorded lines, fetched when the mission loads
 fetchLines(){faces();const f=this.G.L.tk?'tank':'lines';if(this.lines&&this.lk===f)return;this.lk=f;const O=this.lines={};Promise.all([fetch(`radio/${f}.json`).then(r=>r.json()),fetch(`radio/${f}.mp3`).then(r=>r.arrayBuffer())]).then(([J,B])=>{for(const id in J){const[a,n]=J[id];O[id]={b:B.slice(a,a+n)}}}).catch(()=>{this.lines=null})},
 clip(q){const G=this.G,l=this.lines?.[q.id],c=G.au.c;if(!l||!c||G.set.voice===0||G.set.voice===false)return 0;const go=a=>{l.a=a;const s=c.createBufferSource();s.buffer=a;const g=c.createGain();g.gain.value=.62;s.connect(g);g.connect(G.au.ubus);s.start()};if(l.a){go(l.a);return l.a.duration}const b=l.b.slice(0);c.decodeAudioData(b,go,()=>{});return l.b.byteLength/4000},
 // ---- things to find ----
 finds(S,k,R){const T=this,G=this.G,w=G.world;
  // kind: armor, med, nade, ammo, intel, or a gun
  S.find=(kind,x,z,y=k.gy(x,z),o={})=>{const gun=AG[kind],F=FIND[kind],it=T.item({type:'use',find:kind,x,z,y:y+(o.h??.5),time:.45,label:gun?`Take the ${gun.name}`:F.label,...o});let m;
   if(gun){const D=autoGun(kind);m=new THREE.Group();for(const p of['body','mag','bolt']){const q=new THREE.Mesh(D[p],G.rifle.met||(G.rifle.met=undefined)||k.mat('steel'));q.castShadow=true;if(p==='mag'){}m.add(q)}const c=new THREE.Group();m.rotation.set(0,0,Math.PI/2);m.position.y=.045;c.add(m);m=c}
   else if(F.g){const g=new GB();F.g(g);m=new THREE.Mesh(g.build(),k.mat(F.m||'cloth'));m.castShadow=true}else m=propMesh(F.prop,{s:F.s});m.position.set(x,y+(o.up||0),z);m.rotation.y=o.ry??R()*6;w.scene.add(m);it.m=m;
   it.fn=()=>{m.visible=false;T.gain(kind)};return it};
  // scatter them through the free floor of a plan, near the walls, away from where you walk in
  S.stash=(P,...kinds)=>{const f=P.free.filter(([x,z])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>w.cast(_a.set(x,P.y+.6,z),_b.set(x+a*1.1,P.y+.6,z+b*1.1),{})?.col)&&!w.clash(x,z,.3)&&!T.items.some(i=>Math.hypot(i.x-x,i.z-z)<2.2));for(const n of kinds){if(!f.length)break;const[x,z]=f.splice((R()*f.length)|0,1)[0];S.find(n,x,z,P.y+.03)}};
  // a door that slides or swings away. o.w width, o.h height
  S.door=(x,z,ry,o={})=>{const W=o.w||1.5,H=o.h||2.2,y=o.y??k.gy(x,z),g=new GB(),c=o.col||[.30,.33,.34];if(o.bars){for(let i=0;i<=Math.round(W/.13);i++)g.cyl(.017,.017,H,7,M(-W/2+i*W/Math.round(W/.13),H/2,0),c);for(const q of[.05,H*.5,H-.05])g.box(W,.06,.05,M(0,q,0),c)}else{g.box(W,H,.07,M(0,H/2,0),c,{ch:.01});for(const q of[.35,H*.52,H-.3])g.box(W*.96,.05,.10,M(0,q,0),c.map(v=>v*.7))}g.box(.10,.14,.12,M(W*.38,1.05,0),[.5,.42,.1]);const m=new THREE.Mesh(g.build(),k.mat('paint'));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;w.scene.add(m);const col=w.addCollider({x,y:y+H/2,z,hx:W/2,hy:H/2,hz:.06,ry,mat:'metal',noStand:1,...(o.bars?{see:1}:{})});const d={m,col,x,z,open(){if(d.o)return;d.o=1;col.off=true;col.top=col.bot=-999;T.slides.push({m,t:0,x:Math.cos(ry)*W*.94,z:-Math.sin(ry)*W*.94,x0:x,z0:z});T.renav(x,z,W);G.au.play('metal',{v:.5,r:.8});G.au.play('fall',{o:'hard',v:.35,r:1.3,dl:.35})}};T.doors.push(d);return d};
  // a mine you set yourself. It goes off under the first of them
  S.mine=(x,z,y=k.gy(x,z))=>T.item({type:'use',tag:'mine',opt:1,x,z,y:y+.5,time:.8,label:'Set a mine',fn:()=>T.lay(x,y,z)});
  return S},
 gain(kind){const G=this.G,p=G.pl;if(AG[kind]){this.grab(kind);return}if(kind==='armor')p.armor=100;if(kind==='med'){p.hp=100;p.bleed=0;p.arm=p.leg=0;p.bag=5}if(kind==='nade')this.nade=Math.min(8,this.nade+3);if(kind==='ammo'){for(const q of this.wp)q.res=AG[q.k].res;p.res=this.wp[this.wi]?.res??0;this.dry=0}if(kind==='intel'){this.intel=1;for(const a of G.hostiles())a.mk=1}this.pop(FIND[kind].n);G.rifle.unGest();{const n={med:'med',armor:'armor',intel:'files'}[kind];n?G.rifle.gest(n):G.rifle.gest('pick',{item:kind==='nade'?'gren':'mag'})}G.au.bolt('pouch');G.after(.15,()=>G.au.bolt('grab'));this.hk=''},
 // a gun off a table, a rack or a dead man. With two already, the one in your hands stays behind
 grab(k,o={}){const G=this.G,p=G.pl,A=AG[k],n={k,sup:o.sup||A.can,mag:o.mag??A.mag,res:o.res??Math.round(A.res*.6)};const had=this.wp.findIndex(q=>q.k===k);if(!this.bare&&had>=0&&!o.force){if(had===this.wi)p.res=Math.min(A.res*1.3,p.res+A.mag*3);else this.wp[had].res=Math.min(A.res*1.3,this.wp[had].res+A.mag*3);this.pop(`+${A.mag*3} rounds`);G.au.bolt('pouch');return}
  if(this.bare){this.bare=0;this.wp=[n];this.wi=0;p.mag=n.mag;p.res=n.res}else if(this.wp.length<2){this.wp[this.wi].mag=p.mag;this.wp[this.wi].res=p.res;this.wp.push(n);this.wi=this.wp.length-1;p.mag=n.mag;p.res=n.res}else{this.wp[this.wi]=n;p.mag=n.mag;p.res=n.res}
  G.gun=A;G.boltBusy=false;this.swap=0;this.next=null;G.setScope(false);G.rifle.build(k,this.pal,n.sup);G.rifle.lower=0;G.rifle.none=false;G.rifle.gest('newgun');G.au.raise();this.cool=.3;this.dry=0;this.hk='';this.pop(A.name)},
 // ---- up close ----
 target(){const G=this.G,p=G.pl;let b=null,bd=2.15;for(const a of G.actors){if(a.dead||a.gone||a.out||a.T.civil||a.T.friend||a.veh)continue;const x=a.p.x-p.p.x,z=a.p.z-p.p.z,d=Math.hypot(x,z);if(d>bd||Math.abs(a.p.y-p.p.y)>1.1)continue;const f=(-Math.sin(p.yaw)*x-Math.cos(p.yaw)*z)/(d||1);if(f<.55)continue;bd=d;b=a}return b},
 silent(a){return a.state!=='combat'&&a.facing(this.G.pl.p.x,this.G.pl.p.z)<.35},
 melee(){const G=this.G,p=G.pl;if(G.over||this.ride?.lock||(this.mc||0)>G.time||this.swap>0||G.bT>0||this.td)return;this.mc=G.time+.75;this.trig=false;const a=this.target(),ok=a&&G.world.clear2(G.eye(_a),_b.copy(a.p).setY(a.p.y+1.2));G.setScope(false);
  if(ok&&this.silent(a)){this.takedown(a);return}
  G.rifle.gest(this.bare?'punch':'bash');this.lunge=.18;G.au.play('whoosh',{v:.5,bus:G.au.gbus});if(!ok)return;
  const d=V3(a.p.x-p.p.x,0,a.p.z-p.p.z).normalize(),pt=a.s.joint('head',V3())??a.p.clone().setY(a.p.y+1.5);G.after(.17,()=>{if(a.dead)return;G.rifle.knock(-.5,.3,-1.4,1.2);G.au.play('body',{v:.8});G.shake=Math.max(G.shake,.35);if(a.hp<62){a.hp=0;a.die(d.clone().multiplyScalar(.55),pt,{part:'head'});this.felled(a,'Knocked out')}else{if(a.shd)a.open=1.4;a.hp-=62;a.far?a.bash(62,d):a.jolt?.(d,1.2);a.s.ouch('head');a.alert?.();G.hitTick()}})},
 felled(a,t){const G=this.G;G.stat.kills++;G.hitTick(true);G.note(t,1);G.au.kill(false,1,.8);if(this.bare){const k=a.type==='mg'?'lm6':'vz9';G.after(.35,()=>this.grab(k,{res:AG[k].mag*3}))}G.checkEnd()},
 // he never hears it. Four ways, never the same one twice in a row
 takedown(a){const G=this.G,p=G.pl,L=this.bare?['chop','drag','hold']:['butt','chop','drag','hold','stab','stab'];let n=this.force_||L[Math.random()*L.length|0];if(n===this.lastT&&!this.force_)n=L[(L.indexOf(n)+1)%L.length];this.lastT=n;const W={butt:{h:.22,T:.55,d:.92,c:'buttF'},chop:{h:.27,T:.60,d:.86,c:'chopF'},stab:{h:.27,T:.62,d:.84,c:'yank'},drag:{h:.27,T:.92,d:.78,c:'yank'},hold:{h:1.02,T:1.55,d:.74,c:'lower',g:.24}}[n];
  G.rifle.unGest();G.rifle.gest(n);a.tk=1;a.s.act=null;a.hush=1;a.path=null;const b=Math.atan2(a.p.x-p.p.x,a.p.z-p.p.z);this.td={a,W,n,t:0,ry:b,x:a.p.x-Math.sin(b)*W.d,z:a.p.z-Math.cos(b)*W.d,ty:a.p.y+1.45};G.au.play('whoosh',{v:.35,bus:G.au.gbus,r:.8});p.vx=p.vz=0;this.mc=G.time+W.T+.1},
 tdTick(dt){const q=this.td,G=this.G,p=G.pl,W=q.W,a=q.a;q.t+=dt;const t=q.t;p.vx=p.vz=0;p.sprint=0;
  // you stay right behind him and your eyes stay on him
  if(t<W.T){const ox=p.p.x,oz=p.p.z,k=1-Math.exp(-14*dt);if(!a.dead||t<W.h+.3){p.p.x+=(q.x-p.p.x)*k;p.p.z+=(q.z-p.p.z)*k;G.world.pushOut(p.p,.30,p.p.y,p.p.y+1.6)}const y=Math.atan2(-(a.p.x-p.p.x),-(a.p.z-p.p.z)),d=Math.hypot(a.p.x-p.p.x,a.p.z-p.p.z),low=a.dead?smooth(W.h,W.h+.7,t)*(q.n==='hold'||q.n==='drag'?.62:.30):0;p.yaw+=wrapPi(y-p.yaw)*k;const pt=Math.atan2(q.ty-(p.p.y+p.eh),Math.max(.5,d))-low;p.pitch+=(pt-p.pitch)*(1-Math.exp(-9*dt));a.ry+=wrapPi(q.ry-a.ry)*(1-Math.exp(-12*dt))}
  if(W.g&&!q.g&&t>=W.g&&!a.dead){q.g=1;a.s.move('held');G.au.play('tug',{v:.6,bus:G.au.gbus});G.shake=Math.max(G.shake,.15)}
  if(!q.h&&t>=W.h){q.h=1;if(!a.dead){const dir=V3(Math.sin(q.ry),0,Math.cos(q.ry)),c=DEATHS[W.c];a.hp=0;a.tk=0;const pt=a.s.joint(q.n==='butt'?'head':'neck',V3())??a.p.clone().setY(a.p.y+1.5);a.die(dir.multiplyScalar(q.n==='butt'?.5:.12),pt,{part:'arm',clip:c,mirror:q.n==='chop',hat:false,k:1});if(q.n!=='hold'){G.au.play('body',{v:q.n==='drag'?.45:.8});G.rifle.knock(-.5,.3,-1.2,1.0);G.shake=Math.max(G.shake,.32)}this.felled(a,'Quiet takedown')}}
  if(t>=W.T||G.over){a.tk=0;this.td=null}},
 // ---- who has noticed something ----
 awareHud(dt){if((this.awT=(this.awT||0)-dt)>0)return;this.awT=.05;const G=this.G,e=$('aw'),p=G.pl,L=[];if(!G.over&&!this.ride?.blind)for(const a of G.actors){if(a.dead||a.gone||a.T.civil||a.T.friend||a.state==='combat')continue;if(a.sus>.06&&a.dist()<70)L.push(a)}L.sort((a,b)=>b.sus-a.sus);L.length=Math.min(L.length,4);while(e.children.length<4){const d=document.createElement('div');d.innerHTML='<i><u></u></i>';e.append(d)}for(let i=0;i<4;i++){const d=e.children[i],a=L[i];d.hidden=!a;if(!a)continue;const r=wrapPi(Math.atan2(a.p.x-p.p.x,-(a.p.z-p.p.z))+p.yaw);d.style.transform=`rotate(${r.toFixed(3)}rad)`;const s=clamp(a.sus);d.firstChild.firstChild.style.transform=`scaleY(${s.toFixed(2)})`;d.className=s>.75?'h':s>.45?'m':''}
  const calm=this.quiet(),st=$('alert'),n=G.hostiles().length;const dk=(G.dark||0)>.55;const t=!n||this.ride?.blind||this.L.loud?'':calm?dk?'Hidden in the dark':'Unseen':'';if(st.dataset.t!==t){st.dataset.t=t;st.className='';st.innerHTML=t?`<svg><use href="#i-hidden"/></svg><span>${t}</span>`:''}
  const ar=Math.ceil(p.armor||0);if(ar!==this.arK){this.arK=ar;$('arm').hidden=!ar;$('armN').textContent=ar}},
 // nobody is fighting
 quiet(){return!this.G.actors.some(a=>!a.dead&&!a.gone&&!a.out&&a.state==='combat'&&!a.T.civil&&!a.T.friend)},
 playTick(dt){this.radioTick(dt);if(this.tq?.length&&!this.ride?.lock&&!this.rq.length&&!(this.rT>0)&&!(this.G.sayT>0)&&(this.tqT-=dt)<=0){this.G.say(this.tq.shift(),5);this.tqT=5}this.lull=this.quiet()?(this.lull||0)+dt:0;for(let i=this.slides.length-1;i>=0;i--){const q=this.slides[i];q.t=Math.min(1,q.t+dt*1.5);const k=smooth(0,1,q.t);q.m.position.x=q.x0+q.x*k;q.m.position.z=q.z0+q.z*k;if(q.t>=1)this.slides.splice(i,1)}
  if(this.thr>0&&(this.thr-=dt)<=0)this.toss_();if(this.kv)this.knives(dt);if(this.lunge>0)this.lunge-=dt;if(this.td)this.tdTick(dt);
  const m=!this.ride?.lock&&!this.G.over&&!this.td?this.target():null,q=m&&this.silent(m);if(!!q!==!!this.tdn){this.tdn=!!q;$('tdP').hidden=!q}}
};
