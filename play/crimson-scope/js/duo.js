// Two players: the connection, the page, and the friend you see walk and shoot. Player 1 is Kade, player 2 is Mara.
// What they do together, the waves and the enemies, is in coop.js. Two kinds of meeting rooms pass the messages on:
// - at home: the game server itself (tools/duo.mjs), for one computer or one house
// - on randesolution.com: rooms.randesolution.com, for friends anywhere. The same service as "Play with a friend" in Clock of Chaos.
// Without either of them the button stays hidden.
import {V3,clamp,lerp,damp,wrapPi} from './util.js';
import {Soldier} from './soldier.js';
import {Rifle} from './rifle.js';
import {AG} from './run/autoguns.js';
import {makeHero,copyGun,give,drive,place} from './hero.js';
import {makeVesper,takeOff} from './vesper.js';
import {Coop,NAME} from './coop.js';
const $=i=>document.getElementById(i),_a=V3(),_b=V3(),_c=V3(),IDLE=/^(end|brief|load)$/,LIVE=/^(play|pause)$/;
// change VER when the messages change: two different versions cannot play together. The online rooms take 9000 letters a message, and at most 120 a second
const VER=4,MAX=8800,AWAY=10000,tab={get:k=>{try{return sessionStorage.getItem('duo-'+k)||''}catch(e){return''}},set:(k,v)=>{try{v?sessionStorage.setItem('duo-'+k,v):sessionStorage.removeItem('duo-'+k)}catch(e){}}};
const nick=s=>(typeof s==='string'?s:'').replace(/[^\p{L}\p{M}\p{N} _.'-]/gu,'').trim().slice(0,16);
export class Duo{
 constructor(G){this.G=G;this.on=0;this.co=0;this.fr=0;this.buf=[];this.box=[];this.len=0;this.net='';this.key='';this.nm='';this.fresh();setInterval(()=>{this.watch();if(this.ws&&!LIVE.test(G.state)){this.send(1);if(this.on)this.hud()}},400)}
 // what to call the friend: the nickname from the rankings, or the name of who they play
 get pn(){return this.nm||NAME[2-this.n]||''}
 // a window in the background gets no pictures from the browser, but the friend still needs this game to go on
 beat(){if(this.wk||window.__noloop)return;try{this.wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));this.wk.onmessage=()=>{const G=this.G,t=performance.now(),dt=Math.min(.05,(t-(this.bt||t))/1000);this.bt=t;if(!this.on||!this.fr||!LIVE.test(G.state)||t-(G.raf||0)<250)return;G.render=()=>{};try{G.frame(dt)}finally{delete G.render}}}catch(e){}}
 // ---- the page ----
 async look(){const q=new URLSearchParams(location.search),h=location.hostname,test=/^(localhost|127\.0\.0\.1)$/.test(h)&&+q.get('rooms');
  if(/(^|\.)randesolution\.com$/.test(h))this.net='https://rooms.randesolution.com';else if(test)this.net='http://127.0.0.1:'+test;
  else try{const r=await fetch('/duo'),j=r.ok&&await r.json();if(j?.duo!==1)return;this.home=j.home||[]}catch(e){return}
  $('hDuo').hidden=false;if(!this.net)return;await 0;$('duL').parentElement.style.display='none';$('duC').inputMode='text';$('duC').autocapitalize='characters';
  const c=/^[A-HJ-NP-Z2-9]{4}$/i.exec(q.get('join')||'')?.[0];if(!c)return;q.delete('join');try{history.replaceState(null,'',location.pathname+(q.size?'?'+q:''))}catch(e){}this.page('Your friend is waiting. Press Join.');$('duC').value=c.toUpperCase()}
 page(m=''){$('duM').textContent=m;$('duA').textContent=this.net?'Your friend can be anywhere. You both need a computer with a mouse and keyboard.':this.home?.length?`On the other computer, open ${this.home[0]} in Chrome or Edge. Then press Two players and type the code.`:'Now only this computer can play: open the game in a second window. For a second computer at home, start play-together.bat.';this.G.pic2('img/end_run.jpg');{const b=this.G.save.best?.end_duo?.w;$('duW').textContent=b?`Your best together: ${b} wave${b===1?'':'s'}.`:''}this.G.show('duo');$('duC').value=''}
 ui(){$('hDuo').onclick=()=>{this.G.au.ui();this.page()};$('duB').onclick=()=>{this.leave();this.G.home()};$('duN').onclick=()=>this.join(null);$('brL').onclick=()=>this.copy();
  $('duF').onsubmit=e=>{e.preventDefault();const c=$('duC').value.toUpperCase().replace(/\s/g,'');if(!(this.net?/^[A-HJ-NP-Z2-9]{4}$/:/^\d{4}$/).test(c)){$('duM').textContent=this.net?'The code has 4 letters or numbers.':'The code has 4 numbers.';return}this.join(c)};this.look()}
 async copy(){const u=`${location.origin}${location.pathname}?join=${this.code}`;try{await navigator.clipboard.writeText(u);$('brL').textContent='Link copied. Send it to your friend'}catch(e){$('brL').textContent=u}}
 // ---- the connection ----
 async join(code){this.leave();$('duM').textContent='One moment.';const no=this.no={};
  if(this.net){this.key='';if(code){this.code=code;this.key=tab.get(code)}else try{const r=await fetch(this.net+'/new',{method:'POST',signal:AbortSignal.timeout(9000)}),j=await r.json();if(this.no!==no)return;if(!r.ok)throw 0;this.code=j.code;this.key=j.key}catch(e){if(this.no===no)$('duM').textContent='I cannot reach the meeting room. Try again in a moment.';return}
   this.tries=0;this.link();return}
  const ws=this.ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/duo?${code?'room='+code:'make=1&lag='+(+$('duL').value||0)}`);
  ws.onmessage=e=>{if(this.ws!==ws)return;let m;try{m=JSON.parse(e.data)}catch(x){return}Array.isArray(m)?this.all(m):this.got(m)};
  ws.onclose=()=>{if(this.ws===ws)this.end(this.why||'I cannot reach the game server.')}}
 // the online room. It speaks to us with a ! in front. A short break is no problem: the key gives us our own seat back
 link(){const ws=this.ws=new WebSocket(`${this.net.replace(/^http/,'ws')}/room/${this.code}${this.key?'?k='+this.key:''}`);
  ws.onmessage=e=>{if(this.ws!==ws||typeof e.data!=='string')return;let m;try{m=JSON.parse(e.data[0]==='!'?e.data.slice(1):e.data)}catch(x){return}
   if(e.data[0]!=='!'){if(Array.isArray(m))this.all(m);else this.bad='This code is for another game.';return}
   if(m.key){this.key=m.key;this.tries=0;tab.set(this.code,m.key);if(!this.on)this.got({t:'hi',n:m.seat+1,code:this.code,lag:0});if(m.peer)this.got({t:'in'})}
   if(m.in)this.got({t:'in'});if(m.out&&this.fr)this.gone=this.gone||performance.now();if(m.gone)this.got({t:'out'})};
  ws.onclose=e=>{if(this.ws!==ws)return;this.ws=null;this.box=[];this.len=0;const c=e.code,k=this.key;
   if(c===4003&&k&&!this.on){tab.set(this.code,'');this.key='';this.link();return}
   if(c>=4001&&c<=4004||(this.tries=(this.tries||0)+1)>(this.on?8:3)){tab.set(this.code,'');this.end(c===4003?'This game already has two players.':c===4001?'This game was opened in another window.':c===4004?'There is no game with this code.':'I cannot reach the meeting room. Try again in a moment.');return}
   if(this.fr)this.gone=this.gone||performance.now();const no=this.no;setTimeout(()=>{if(this.no===no&&!this.ws)this.link()},Math.min(2500,350*this.tries))}}
 end(why){this.ws=null;this.why='';this.gone=0;this.drop();this.fr=0;if(!this.on){$('duM').textContent=why;return}this.lost=1;this.alone();this.hud()}
 // a friend whose connection broke has ten seconds to come back. And: this game cannot be played with this friend
 watch(){if(this.gone&&performance.now()-this.gone>AWAY){this.gone=0;this.got({t:'out'})}if(this.bad&&this.G.state!=='load'){const b=this.bad;this.bad='';this.leave();this.G.home();this.page(b)}}
 leave(){const w=this.ws;if(w&&this.net&&w.readyState===1)try{w.send('!leave')}catch(e){}if(this.net&&this.code)tab.set(this.code,'');this.ws=null;this.no=null;this.code=this.key=this.nm=this.bad=this.why='';this.gone=0;this.box=[];this.len=0;this.on=this.co=this.fr=this.lost=this.n=0;this.fresh();this.wk?.terminate();this.wk=null;try{this.net&&w?setTimeout(()=>w.close(),300):w?.close()}catch(e){}$('duH').hidden=$('duT').hidden=$('brL').hidden=true}
 // ---- messages ----
 // they wait for each other and leave together, 30 times a second
 put(o){const w=this.ws;if(w?.readyState!==1)return;const t=o.t;if(w.bufferedAmount>30000&&/^[sgpqf]$/.test(t))return;const s=JSON.stringify(o);if(s.length>MAX){console.warn('two players: message too long',t,s.length);return}if(this.len+s.length>MAX)this.flush();this.box.push(s);this.len+=s.length+1;if(/^[pq]$/.test(t)||!LIVE.test(this.G.state))this.flush()}
 flush(){const w=this.ws;if(this.box.length&&w?.readyState===1)w.send('['+this.box.join(',')+']');this.box=[];this.len=0}
 all(L){for(const m of L)if(m&&typeof m==='object'&&typeof m.t==='string'&&!/^(hi|in|out|no)$/.test(m.t))this.got(m)}
 got(m){const G=this.G,now=performance.now();if(m.t==='no'){this.why=m.w==='code'?'There is no game with this code.':m.w==='two'?'This game already has two players.':'Too many games are open. Try again later.'}
  else if(m.t==='hi'){this.on=this.co=1;this.n=m.n;this.code=m.code;this.xl=m.lag;this.lost=0;G.mode='run';this.beat();G.start('duo')}
  else if(m.t==='in'){this.fr=1;this.gone=0;this.buf=[];this.off=undefined;this.jit=0;this.rtt=0;this.rq=[];let me='';try{me=nick(JSON.parse(localStorage.getItem('rank-me'))?.name)}catch(e){}this.put({t:'v',v:VER,name:me});this.hud();if(this.first&&this.n===2)this.put({t:'r'})}
  else if(m.t==='v'){if(m.v!==VER){this.bad='You two have different versions of the game. Load the page again on both computers.';return}this.nm=nick(m.name);if(this.hi)this.hi.label=`Help ${this.pn} up`;this.hud()}
  else if(m.t==='out'){const n=this.pn;this.fr=0;this.drop();this.alone();this.nm='';this.hud();if(this.on&&G.state==='play'&&!G.over)G.note(n+' has left')}
  else if(m.t==='p')this.put({t:'q',c:m.c});else if(m.t==='q'){// the best of the last few: a busy moment on one side is not the network
   const Q=this.rq=this.rq||[];Q.push(now-m.c);if(Q.length>5)Q.shift();this.rtt=Math.min(...Q)}
  else if(m.t==='s'&&Array.isArray(m.s)&&m.s.length===17&&m.s.every(Number.isFinite)){// clocks differ: the fastest message so far shows how much
   const o=now-m.s[0];if(this.off===undefined||o<this.off)this.off=o;else this.off+=Math.min(.05,(o-this.off)*.002);this.jit=Math.max((this.jit||0)*.985,o-this.off);const B=this.buf;if(B.length&&m.s[0]<=B[B.length-1][0])return;B.push(m.s);if(B.length>60)B.shift();this.cnt=(this.cnt||0)+1}
  else if(m.t==='g'&&AG[m.k])this.gk=m.k;
  else if(m.t==='f'&&Array.isArray(m.d)&&m.d.length===6&&m.d.every(Number.isFinite)){(this.sh=this.sh||[]).push({at:m.c,d:m.d,k:m.k});if(this.sh.length>40)this.sh.shift()}
  else this.gotCo(m)}
 // my place and health, 30 times a second. While I pause I stand still
 send(idle){const G=this.G,p=G.pl;if(!p||!this.fr||G.L!==undefined&&G.li!=='duo')return;const r=(v,k=1000)=>Math.round((v||0)*k)/k;this.put({t:'s',s:[r(performance.now(),10),r(p.p.x),r(p.p.y),r(p.p.z),r(p.yaw),r(p.pitch),r(p.eh),p.st|0,p.slide>0?1:0,idle?0:r(p.speed,100),idle?0:r(p.vx,100),idle?0:r(p.vz,100),p.air?1:0,r(G.adsT,100),idle?1:0,r(clamp(p.hp,0,100),1),p.down?1:0]})}
 shot(k,e,f){if(this.fr)this.put({t:'f',c:performance.now(),k,d:[e.x,e.y,e.z,f.x,f.y,f.z].map(v=>Math.round(v*1e4)/1e4)})}
 // ---- the friend in my world ----
 drop(){const s=this.s;this.s=null;this.D=null;this.sh=[];this.m={};if(s){s.gun?.removeFromParent();s.gun=null;s.dispose()}$('duT').hidden=true}
 make(gun){const G=this.G;if(!Soldier.R)return;const s=this.s=this.n===1?makeVesper({weapon:'none'}):makeHero(null,place(G));if(this.n===1)takeOff(s);s.setLOD(0);s.group.traverse(o=>{o.frustumCulled=false});G.world.scene.add(s.group);this.m={};this.stp=0;if(gun)this.hold(this.gk=gun);return s}
 hold(k){const s=this.s;this.D=k;this.rf=this.rf||new Rifle(null);this.rf.build(k,'ranger',!!AG[k].can);give(s,copyGun(this.rf));s.gun.traverse(o=>{o.frustumCulled=false})}
 tick(dt){const G=this.G,now=performance.now();this.watch();if(!this.on)return;if(!this.first){this.first=1;if(this.n===2){const p=G.pl;p.p.x+=1.8;p.p.y=G.world.support(p.p.x,p.p.z,p.p.y+.5);}}
  // player 2 is ready: player 1 may start and tells what is there
  if(this.n===2&&!this.ask&&/^(play|pause)$/.test(G.state)&&this.fr){this.ask=1;this.put({t:'r'})}
  if((this.sT=(this.sT||0)-dt)<=0){this.sT=Math.max(this.sT+1/30,0);if(LIVE.test(G.state)){this.send(G.state==='pause'?1:0);this.sendCo()}this.flush()}
  if((this.pT=(this.pT||0)-dt)<=0){this.pT=1;this.put({t:'p',c:now});this.put({t:'g',k:G.run.wp[G.run.wi].k});this.hz=this.cnt||0;this.cnt=0}
  if((this.hT=(this.hT||0)-dt)<=0){this.hT=.2;this.hud()}
  if(!this.fr||!this.buf.length){if(this.s)this.s.group.visible=false;return}if(!this.s)this.make();if(!this.s)return;const s=this.s,B=this.buf;s.group.visible=true;
  // show the friend a moment late, so that there is always a next place to walk to
  this.late=damp(this.late||90,clamp(50+(this.jit||0)*1.3,70,260),1.2,dt);const t=now-this.off-this.late;while(B.length>2&&B[1][0]<=t)B.shift();const a=B[0],b=B[1]||a,L=b[0]-a[0],u=L>0?clamp((t-a[0])/L,0,L<400?1.6:1):0,m=this.m,q=i=>a[i]+(b[i]-a[i])*u,jump=Math.hypot(b[1]-a[1],b[3]-a[3])>6,v=jump?1:clamp(u);
  m.x=jump?b[1]:q(1);m.y=lerp(a[2],b[2],v);m.z=jump?b[3]:q(3);m.yaw=a[4]+wrapPi(b[4]-a[4])*v;m.pt=lerp(a[5],b[5],v);m.eh=lerp(a[6],b[6],v);m.st=b[7];m.sl=b[8];m.sp=damp(m.sp||0,b[9],14,dt);m.vx=damp(m.vx||0,b[10],14,dt);m.vz=damp(m.vz||0,b[11],14,dt);m.air=b[12];m.aim=1;m.hp=b[15];m.down=b[16];
  if(this.gk&&this.gk!==this.D)this.hold(this.gk);
  s.fp=0;if(m.down){const g=s.group,ry=m.yaw+Math.PI;g.position.set(m.x,m.y,m.z);g.rotation.set(0,ry,0);g.updateMatrixWorld(true);s.animate(dt,{pose:'fallen',speed:0,rate:7,root:{x:m.x,z:m.z,ry}});g.updateMatrixWorld(true)}else drive(s,m,dt);const h=s.joint('head',_a),d=h.distanceTo(G.cam.position);
  if(!m.air&&m.sp>1&&(this.stp+=m.sp*dt)>(m.sp>5.4?1.85:1.45)){this.stp=0;G.au.play('step',{o:G.au.surf,v:.8*clamp(4/(d+2)),pan:G.pan(h),sp:.07})}
  while(this.sh.length&&this.sh[0].at<=t)this.fire(this.sh.shift());this.coTick(dt,t);
  const e=$('duT'),w=_b.copy(h);w.y+=.42;w.project(G.cam);let vis=w.z<1&&Math.abs(w.x)<1&&Math.abs(w.y)<1&&G.state==='play'&&!G.over;
  // a friend who is down is always shown, also at the edge of the screen
  if(m.down&&G.state==='play'&&!G.over){const bh=w.z>1;if(bh){w.x*=-1;w.y*=-1}const k=Math.max(Math.abs(w.x)/.86,Math.abs(w.y)/(w.y<0?.5:.8));if(k>1||bh){w.x/=k||1;w.y/=k||1}vis=true}e.hidden=!vis;e.classList.toggle('dn',!!m.down);if(vis){e.style.transform=`translate(${(w.x*.5+.5)*innerWidth}px,${(-w.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`;const x=this.pn+(m.down?' is down':b[14]?', paused':'')+(d>15||m.down&&d>3?`, ${Math.round(d)} m`:'');if(x!==this.tx)e.textContent=this.tx=x}}
 fire(f){const G=this.G,s=this.s,A=AG[f.k];if(!A)return;const o=_a.set(f.d[0],f.d[1],f.d[2]),dir=_b.set(f.d[3],f.d[4],f.d[5]).normalize(),mz=s.muzzle(V3()),d=mz.distanceTo(G.pl.p),pn=G.pan(mz);s.recoil=1;G.fx.flash(mz,dir,.8,false);G.au.far(Math.max(d,3),pn,A.can?.25:.8);
  if(A.proj){G.au.play('shotA',{o:A.snd,v:clamp(14/(d+8),.05,.8),pan:pn,rev:.3});return}
  for(let i=0;i<Math.min(A.pel||1,4);i++){const v=dir.clone();if(i){const g=.03;v.x+=(Math.random()-.5)*g;v.y+=(Math.random()-.5)*g;v.z+=(Math.random()-.5)*g;v.normalize()}const to=o.clone().addScaledVector(v,220),h=G.world.cast(o,to,{}),p=h?h.p.clone():to;G.fx.tracer(mz,p,[2.4,2,1.1]);if(h){const mt=h.mat||'dirt';G.fx.puff(p,h.n,mt,.9);if(/^(concrete|wood|metal|rock|asphalt)$/.test(mt)&&!h.col?.moving&&!h.col?.off)G.fx.decal('hole',p,h.n,mt==='concrete'?.11:.06);if(!i)G.au.impact(mt,p.distanceTo(G.pl.p),G.pan(p),false)}}}
 // the box at the top: the code while you wait, then how your friend is doing
 hud(){const e=$('duH'),n=this.pn,m=this.m||{};e.hidden=!this.on;$('brL').hidden=!(this.net&&this.n===1&&!this.fr&&!this.lost&&this.ws);const h=this.lost?['Connection lost','']:!this.fr?[`Code ${this.code}`,'Waiting for your friend']:this.gone?[n,'connection lost, waiting']:!this.here?[n,'is getting ready']:[n,IDLE.test(this.G.state)?'':m.down?'is down':this.rtt>150?`slow connection, ${Math.round(this.rtt)} ms`:''];$('duHb').textContent=h[0];$('duHs').textContent=h[1];$('duHs').hidden=!h[1];const f=this.fr&&this.here&&!this.gone&&!m.down&&!IDLE.test(this.G.state);$('duHf').hidden=!f;if(f){$('duHf').firstElementChild.style.transform=`scaleX(${clamp((m.hp??100)/100)})`;$('duHf').classList.toggle('low',(m.hp??100)<35)}}
}
for(const k of Object.getOwnPropertyNames(Coop))Duo.prototype[k]=Coop[k];
