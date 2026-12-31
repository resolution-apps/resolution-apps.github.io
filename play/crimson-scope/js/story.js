// The story, "The Red Scarf": eight chapters, each one a mission. A short scene plays before and after it, filmed in the level itself.
import * as THREE from 'three';
import {V3,clamp,smooth} from './util.js';
import {makeVesper,vesHide,giveWatch} from './vesper.js';
import {makeHero,copyGun,give,place} from './hero.js';
import {WORDS,PRE,POST,END,ROOFS} from './scenes.js';
import {BRIDGE} from './bridge.js';
import {cullProps} from './scan.js';
import {faces,line} from './faces.js';
// id: the mission, m: its mode, t: chapter title, s: one line for the story page
export const CH=[{id:'outpost',m:'gun',t:'Someone on the Hill',s:'An easy job. But you are not alone up there.'},{id:'duel',m:'gun',t:'The Mask',s:'They call her Vesper, and she is waiting for you.'},{id:'fa_alley',m:'run',t:'Red Light',s:'A red light on the roofs follows you down the street.'},{id:'tk_wreck',m:'tank',t:'A Voice on the Radio',s:'Someone knows your name.'},{id:'three',m:'gun',t:'Mara Voss',s:'Three rifles, one square, and an old name.'},{id:'fa_abbey',m:'run',t:'Prisoner Eleven',s:'What the General kept in the abbey.'},{id:'coldbore',m:'gun',t:'The General',s:'One bullet for Vane. Then you talk to her.'},{id:'st_end',m:'gun',t:'The Red Scarf',s:'Where the bridge fell, three years ago.'}];
// GPT's pictures: 1 to 8 for the chapters, home and free for the two endings
const ART=k=>`img/story/${k}.webp`,see=k=>{const i=new Image();i.src=ART(k);return i};
const $=i=>document.getElementById(i),UP=V3(0,1,0),_a=V3(),_b=V3(),_c=V3();
export class Story{
 constructor(G){this.G=G;this.on=0;this.fade=0;this.F=BRIDGE;this.force=0;this.seen=0;this.q=[];this.J=null}
 // ---- progress: n chapters done, end: what you chose
 get sv(){return this.G.save.story||(this.G.save.story={n:0})}
 get n(){return this.G.save.story?.n||0}
 // a mission begins to load: is it a chapter now? The scene before it plays once, not again after a retry
 prep(i){this.on=0;this.q.length=0;this.told=0;this.done_=0;if(typeof i==='string'&&i!=='st')return;const L=this.G.at(i),n=CH.findIndex(c=>c.id===L?.id&&c.m===this.G.mode)+1;if(!n||!(n===this.force||n===this.n+1))return;this.on=this.force=n;this.fetch();faces();this.im=see(n)}
 // the picture behind the mission text and the result page, while a chapter is played
 art(){return!this.on?null:ART(this.done_===8&&this.sv.end?this.sv.end:this.on)}
 leave(){this.stop();this.on=this.force=this.seen=0;this.q.length=0}
 won(){return this.on&&CH[this.on]?{name:`Chapter ${this.on+1}, ${CH[this.on].t}`}:null}
 go(n){const G=this.G,c=CH[n-1];if(!c||n>this.n+1)return;G.mode=c.m;this.seen=0;this.force=n;const i=c.id==='st_end'?'st':G.lists[c.m].findIndex(L=>L.id===c.id);G.sel=i==='st'?0:i;G.start(i)}
 // ---- the recorded lines
 fetch(){if(this.J||this.fj)return this.fj;return this.fj=Promise.all([fetch('radio/story.json').then(r=>r.json()),fetch('radio/story.mp3').then(r=>r.arrayBuffer())]).then(([J,B])=>{this.J=J;this.B=B;this.A={}}).catch(()=>{this.fj=null})}
 len(id){return this.J?.[id]?.[2]||.8+WORDS[id][1].split(' ').length*.3}
 ready(ids){const c=this.G.au.c;if(!c||!this.J)return;for(const id of ids){const j=this.J[id];if(j&&!this.A[id]){this.A[id]=1;c.decodeAudioData(this.B.slice(j[0],j[0]+j[1]),a=>{this.A[id]=a},()=>{this.A[id]=0})}}}
 speak(id){const G=this.G,c=G.au.c,a=this.A?.[id];if(!c||G.set.voice===0||G.set.voice===false)return;if(!a||a===1){if(this.J){this.ready([id]);const t=c.currentTime,k=this.tok;const w=()=>{const b=this.A[id];if(b&&b!==1&&this.tok===k&&c.currentTime-t<.5)this.speak(id);else if(b===1&&c.currentTime-t<.5)setTimeout(w,30)};setTimeout(w,30)}return}const s=c.createBufferSource(),g=c.createGain();s.buffer=a;g.gain.value=.66;s.connect(g);g.connect(G.au.ubus);s.start();this.src=s}
 hush(){this.tok=(this.tok||0)+1;try{this.src?.stop()}catch(e){}this.src=null}
 // ---- lines spoken over the radio while you play
 talk(id,d=0){if(this.on)this.q.push({id,at:this.G.time+d})}
 tick(dt){const G=this.G,R=G.run;if(!this.on)return;if(G.L.fin)BRIDGE.tick(G,this,dt);if(this.qt>0)this.qt-=dt;const q=this.q[0];if(!q||this.qt>0||q.at>G.time||G.over||G.L.run&&(R.rT>0))return;this.q.shift();const[who,s]=WORDS[q.id],n=this.len(q.id);this.ready([q.id]);this.speak(q.id);this.qt=n+.5;if(G.L.run)R.rT=n+.4;const e=$('say');line(e,who,s);e.classList.add('on');G.sayT=n+1.2}
 event(n,a){if(!this.on)return;if(this.G.L.fin)BRIDGE.event(this.G,this,n,a);else if(n==='laser'&&!this.told){this.told=1;this.G.say('A red light. She is on the roof. Get behind a wall.',3.4)}}
 // the level is built: put in what this chapter needs
 stage(G){const L=G.L;this.home=null;if(L.fin){BRIDGE.stage?.(G,this);return}if(!this.on)return;const r=ROOFS[L.id];if(r&&G.SP){r.build?.(G);const sp=r.at.map(([x,z,y])=>[x,z,y??G.world.support(x,z)]);const a=G.run.spawn('rival',sp[0][0],sp[0][1],{ves:1,y:sp[0][2],tag:'watch'});giveWatch(a,{spots:sp,first:r.first,max:r.max});this.roofs=sp}
  if(L.id==='tk_wreck'){this.ready(['d2','d3','d4','d5','d6']);let t=26;for(const id of['d2','d3','d4']){this.talk(id,t);t+=.1}this.talk('d5',68);this.talk('d6',69)}}
 clear(){this.stop();for(const f of[this.V,this.K])if(f&&!f.hat)f.s.dispose();this.V=this.K=null}
 // ---- scenes
 pre(){const G=this.G,n=this.on;if(!n||this.seen===n||!PRE[n-1])return false;this.seen=n;if(G.L.fin)BRIDGE.calm(G);G.au.scene(G.L,G.world);this.play(PRE[n-1],()=>{G.state='brief';G.begin()},0,{im:this.im,b:`Chapter ${n}`,t:CH[n-1].t,d:3.6});return true}
 post(){const G=this.G,n=this.on;if(!n||this.done_===n)return false;this.done_=n;if(G.L.fin)BRIDGE.calm(G,.12);const last=n===8,first=this.n<n;if(!last&&first){this.sv.n=n;G.keep()}
  this.fin=()=>{G.finish();if(last){$('enT').textContent='The story is complete';$('enW').textContent=first?'New in your Armoury: '+G.arm.story().join(', '):this.sv.end==='free'?'She is out there somewhere, watching the hills.':'She came home.'}};this.play(POST[n-1],this.fin);return true}
 // run a list of shots. make(T) gives them: T has the two people and the ways to place them
 // card: a full picture with a title that comes first
 play(make,then,keep,card){const G=this.G,w=G.world;this.hush();G.unlock();G.wake();G.au.slowmo(false);G.scoped=G.wantScope=false;G.shake=0;G.kc={reel:1,ph:1};G.bullets.length=0;G.state='scene';this.fade=1;this.then=then;$('ret').style.opacity=0;$('say').classList.remove('on');$('ask').hidden=true;$('snX').hidden=false;$('snT').className='';$('snC').className='';G.show('scene');if(G.you.s)G.you.s.group.visible=false;
  this.hid=this.hid||[];if(!keep)for(const a of G.actors)if(a.ves||a.wt)this.hid.push(a);for(const a of this.hid){a.s.group.visible=false;if(a.s.gun)a.s.gun.visible=false;if(a.gl)a.gl.visible=false;if(a.beam)a.beam.visible=false}
  if(!this.V){this.V=this.person(makeVesper());}if(!this.K&&!G.L.tk){this.K=this.person(give(makeHero(G.arm.pick('suit'),place(G)),G.rifle.none?null:copyGun(G.rifle)))}else if(G.L.tk&&!this.K&&G.you.hat){const s=G.you.hat.s;this.K={s,hat:G.you.hat,m:{}}}
  G.reel.ms=null;this.show(this.V,false);if(this.K&&!this.K.hat)this.show(this.K,false);const list=make(this).filter(Boolean);this.ready(list.flatMap(s=>s.v||[]));this.sc={list,i:-1,t:0,wait:this.J?0:2.5,card:card?.im?.naturalWidth?{...card,at:0}:null};if(this.fj&&!this.J)this.fj.then(()=>{if(this.sc)this.ready(list.flatMap(s=>s.v||[]))})}
 person(s){s.setLOD(0);s.group.traverse(o=>{o.frustumCulled=false});this.G.world.scene.add(s.group);return{s,m:{x:0,y:0,z:0,ry:0,pose:'stand'}}}
 show(f,on){f.s.group.visible=on;if(f.s.gun)f.s.gun.visible=on}
 // put someone somewhere. to: [x,z] to face
 put(f,o){if(!f||f.hat)return f;const w=this.G.world,m=f.m;Object.assign(m,{pose:'stand',aimP:0,look:0,lookP:0,speed:0},o);if(o.x!==undefined&&o.y===undefined)m.y=w.support(m.x,m.z,o.top);if(o.to)m.ry=Math.atan2(o.to[0]-m.x,o.to[1]-m.z);this.show(f,true);for(let i=0;i<22;i++)this.move(f,.06);return f}
 move(f,dt){if(f.hat){f.hat.update(dt,true);f.s.group.updateMatrixWorld(true);return}const m=f.m,s=f.s;if(!s.group.visible)return;if(m.speed){m.x+=Math.sin(m.ry)*m.speed*dt;m.z+=Math.cos(m.ry)*m.speed*dt;m.y=this.G.world.support(m.x,m.z,m.y+.5)}s.group.position.set(m.x,m.y,m.z);s.group.rotation.set(0,m.ry,0);s.group.updateMatrixWorld(true);s.animate(dt,{pose:m.pose,speed:m.speed,look:m.look,lookP:m.lookP,aimP:m.aimP,rate:5,root:{x:m.x,z:m.z,ry:m.ry},still:!m.speed});s.group.updateMatrixWorld(true)}
 head(f,o=V3()){f.s.joint('head',o);o.y+=.07;return o}
 // can we see the face of this person well enough to know who speaks?
 facing(f){if(!f.s.group.visible)return false;const c=this.G.cam,h=this.head(f),q=h.clone().project(c);return q.z<1&&Math.abs(q.x)<.92&&Math.abs(q.y)<.76&&h.distanceTo(c.position)*Math.tan(c.fov*Math.PI/360)<2.2&&this.G.world.clear2(c.position,h)}
 // which way someone faces, and their right-hand side
 dirs(f){let ry=f.m.ry;if(f.hat){f.s.group.getWorldDirection(_a);ry=Math.atan2(_a.x,_a.z)}return{f:V3(Math.sin(ry),0,Math.cos(ry)),r:V3(-Math.cos(ry),0,Math.sin(ry))}}
 at(f,[r,u,k]){const h=this.head(f),d=this.dirs(f);return h.addScaledVector(d.r,r).addScaledVector(d.f,k).setY(h.y+u)}
 // the first place that really sees them
 spot(s){const G=this.G,w=G.world,f=s.w,h=this.head(f),[r,u,k]=s.c;const T=[[r,u,k],[-r,u,k],[r,u+.35,k],[-r,u+.35,k],[r*.7,u+.1,k*.7],[-r*.7,u+.1,k*.7],[.75,.08,1.1],[-.75,.08,1.1],[1.1,.3,.4],[-1.1,.3,.4],[.5,.45,-1.2],[-.5,.45,-1.2],[.25,.15,.8]];
  for(let i=0;i<(s.fix?1:T.length);i++){const p=this.at(f,T[i]);p.y=Math.max(p.y,w.height(p.x,p.z)+.14);if(s.fix||w.clear2(p,h)&&G.reel.sees(p,h)>=2&&!w.colliders.some(c=>c.r<30&&Math.abs(p.x-c.x)<c.r+.2&&Math.abs(p.z-c.z)<c.r+.2&&w.inBox(c,p)))return[p,i%2&&i<6?-1:1]}return[this.at(f,[r,u+.2,k]),1]}
 cut(){const G=this.G,S=this.sc;S.i++;S.t=0;S.k=0;S.vt=.25;const s=S.s=S.list[S.i];if(!s)return false;s.do?.(this);const ids=s.v=[].concat(s.v||[]);let t=s.lead??.35;S.say=ids.map(id=>{const a=t,n=this.len(id);t+=n+.42;return{id,a,n}});S.d=Math.max(s.d||0,ids.length?t+.1:0);
  if(s.w){const[p,m]=this.spot(s);S.p=p;const d=this.dirs(s.w);S.mv=s.mv?V3().addScaledVector(d.r,s.mv[0]*m).addScaledVector(d.f,s.mv[2]).setY(s.mv[1]):null;const l=s.l||[0,0,0];S.q=s.to?s.to.clone():this.at(s.w,[l[0]*m,l[1],l[2]])}else{S.p=s.p.clone();S.q=s.to.clone();S.mv=s.mv?V3(...s.mv):null}
  $('scn').classList.toggle('gl',!!s.glass);if(s.title&&!S.shown)this.title(`Chapter ${this.on}`,CH[this.on-1].t);else $('snC').className='';$('snT').className='';if(s.ask){S.ask=1;$('ask').hidden=false;$('snX').hidden=true;$('ask').querySelector('button').focus()}return true}
 title(b_,t,d=3.6,cls='on'){const c=$('snC');c.innerHTML='';const b=document.createElement('b'),e=document.createElement('span');b.textContent=b_;e.textContent=t;c.append(b,e);c.style.animationDuration=d+'s';c.className=cls}
 frame(dt){const G=this.G,w=G.world,cam=G.cam,S=this.sc;if(!S)return;
  const C=S.card;if(C){if(!C.at){const e=$('snP').firstChild;e.style.backgroundImage=`url(${C.im.src})`;e.style.backgroundPosition=e.style.transformOrigin=C.top?'50% 0':'';$('snP').className='on';this.title(C.b,C.t,C.d,'on cd');S.shown=1}C.at+=dt;if(C.at<C.d)return;S.card=null;$('snC').className='';if(S.list.length)$('snP').className=''}
  if(S.i<0){if(S.wait>0&&!this.J){S.wait-=dt;return}if(!this.cut()){this.end();return}}
  S.t+=dt;let s=S.s;if(S.t>=S.d&&!S.ask){if(S.i+1>=S.list.length){if(!S.out)S.out=.0001}else{this.cut();s=S.s}}
  for(const l of S.say)if(!l.on&&S.t>=l.a){l.on=1;const[who,t]=WORDS[l.id];this.hush();this.speak(l.id);const f=who==='Kade'?this.K:who==='Wren'?null:this.V;if(f)f.s.talkT=l.n;const e=$('snT');line(e,who,t,!f||!this.facing(f));e.className='on';S.off=l.a+l.n+.38}
  if(S.ask)S.t=Math.min(S.t,S.d*.98);if(S.off&&S.t>S.off){$('snT').className='';S.off=0}
  s.run?.(this,dt,S.t,clamp(S.t/S.d));this.move(this.V,dt);if(this.K)this.move(this.K,dt);
  const k=clamp(S.t/S.d),e=k*k*(3-2*k)*.5+k*.5;cam.position.copy(S.p);if(S.mv)cam.position.addScaledVector(S.mv,e);const T=S.t+S.i*7,h=.004*(s.sh??1);cam.position.x+=Math.sin(T*.9)*h;cam.position.y+=Math.sin(T*1.23+1)*h;cam.position.z+=Math.cos(T*.77)*h;const q=_c.copy(S.q);if(s.fol){this.head(s.fol,q);if(s.l)q.y+=s.l[1]}if(s.glass){q.x+=Math.sin(T*.8)*.09;q.y+=Math.sin(T*1.1)*.06}cam.lookAt(q);
  cam.fov=s.fov2?s.fov+(s.fov2-s.fov)*e:s.fov||34;cam.near=.06;cam.updateProjectionMatrix();cam.updateMatrixWorld();G.camDirs();G.focus=(G.focus||V3()).copy(q);G.fDist=null;
  if(S.out){S.out+=dt;this.fade=clamp(S.out/.4);if(S.out>.5&&!S.ask){this.end();return}}else this.fade=S.i?Math.max(0,this.fade-dt*4):1-smooth(.1,.9,S.t);
  G.time+=dt*.3;w.update(dt*.7,cam,G.focus,true,G.post.h||700);G.fovK=Math.tan(26*Math.PI/180)/Math.tan(cam.fov*Math.PI/360);cullProps(w,cam.position,G.fovK);G.fx.update(dt,cam);G.wreck.update(dt*.5);const HH=G.post.h||700;for(const a of G.actors)if(!this.hid.includes(a))a.lod(1.8/(a.s.group.position.distanceTo(cam.position)*2*Math.tan(cam.fov*Math.PI/360))*HH);G.render(dt)}
 end(){const f=this.then;this.stop();f?.()}
 stop(){if(!this.sc)return;const G=this.G;this.hush();this.sc=null;this.then=null;G.kc=null;for(const x of this.props||[])x.removeFromParent();this.props=[];if(this.V)this.show(this.V,false);if(this.K&&!this.K.hat)this.show(this.K,false);for(const a of this.hid||[]){const on=!a.gone&&!(a.wt);a.s.group.visible=on;if(a.s.gun)a.s.gun.visible=on}this.hid=[];if(G.you.s)G.you.s.group.visible=true;G.cam.near=.25;$('scn').classList.remove('gl');$('snP').className='';$('snT').className='';$('snC').className='';this.fade=1}
 // something small that is only there for the scene
 prop(m){(this.props=this.props||[]).push(m);this.G.world.scene.add(m);return m}
 // Space, a click or the button: straight to the mission, or to the choice
 skip(){const S=this.sc;if(S?.card){if(S.card.at>.4)S.card.at=99;return}if(!S||S.ask||S.i<0||S.t<.15&&!S.i)return;if(S.out)return;this.hush();$('snT').className='';S.say=[];const n=S.list.length;if(S.list[n-1].ask){S.i=n-2;this.cut();this.fade=1;return}S.t=S.d;S.i=n-1;S.s=S.s;S.out=.12}
 // ---- the choice
 choose(i){const S=this.sc,G=this.G;if(!S?.ask||!END[i])return;G.au.ui();this.sv.n=8;const e=this.sv.end=i?'free':'home',im=see(e);G.keep();this.play(END[i],()=>this.play(()=>[],this.fin,1,{im,b:'The Red Scarf',t:i?'You let her go':'She came home',d:6,top:i}),1)}
 // ---- the menu
 bar(){const n=this.n,c=CH[n];$('hsN').textContent=n>=8?'Story complete. Play any chapter again.':n?`Chapter ${n+1}: ${c.t}`:'Someone is watching you. 8 chapters.';$('hsI').style.backgroundImage=`url(${ART(n>=8?this.sv.end||8:n+1)})`;$('hsD').innerHTML=CH.map((q,i)=>`<i class="${i<n?'y':''}"></i>`).join('')}
 page(){const G=this.G,n=this.n;$('stP').textContent=n>=8?(this.G.save.story.end==='free'?'You let her go. Somewhere, someone is watching the hills.':'You brought her home.'):n?'Finish a chapter to open the next one.':'Eight missions, one story. It begins with an easy job.';$('stL').innerHTML=CH.map((c,i)=>`<li><button data-n="${i+1}" class="${i===n?'nx':''}" ${i>n?'disabled':''}><span class="im" style="background-image:url(${ART(i+1)})"></span>${i<n?'<svg class="ok" role="img" aria-label="Done"><use href="#i-check"/></svg>':i>n?'<svg class="ok" style="background:none" role="img" aria-label="Locked"><use href="#i-lock"/></svg>':''}<span class="tx"><em>Chapter ${i+1}${i===n?', next':''}</em><b>${i>n?'Locked':c.t}</b>${i>n?'':`<span>${c.s}</span>`}</span></button></li>`).join('')+(n>=8?`<li><div class="fi"><span class="im" style="background-image:url(${ART(this.sv.end||'home')})"></span><span class="tx"><em>Your ending</em><b>${this.sv.end==='free'?'You let her go':'She came home'}</b></span></div></li>`:'');G.show('story');$('stL').querySelector('.nx')?.focus({preventScroll:true})}
}
