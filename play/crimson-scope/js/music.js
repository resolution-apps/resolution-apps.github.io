// The music follows what happens. Each mode has a quiet track and a fight track of the same length, written to run together, so one can turn into the other at any moment.
import {clamp} from './util.js';
const LEN={run_fight:60.952381,run_calm:60.952381,gun_fight:57.6,gun_calm:57.6,tank_fight:52.363628,tank_calm:52.363628,boss:55.652154,menu:48.0,win:6.428571,lose:10.0};
export class Music{
 constructor(G){this.G=G;this.raw={};this.buf={};this.set='';this.pl=[];this.h=0;this.fg=0;this.cg=1;this.vol=G.set.music??.7;setInterval(()=>this.tick(),120)}
 get c(){return this.G.au.c}
 bus(){if(this.out||!this.c)return this.out;const c=this.c;this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=18000;this.lp.Q.value=.3;this.duck=c.createGain();this.out=c.createGain();this.out.gain.value=0;this.lp.connect(this.duck);this.duck.connect(this.out);this.out.connect(this.G.au.g);this.setVol(this.vol);return this.out}
 setVol(v){this.vol=v;if(this.out)this.out.gain.setTargetAtTime(Math.pow(v,1.6)*.62,this.c.currentTime,.05)}
 // get a track ready. Tracks of the last mode are let go
 load(k){if(this.buf[k]||this.raw[k])return;this.raw[k]=1;fetch(`music/${k}.mp3`).then(r=>r.ok?r.arrayBuffer():0).then(b=>b&&this.c?.decodeAudioData(b,a=>{this.buf[k]=a},()=>{})).catch(()=>{}).then(()=>setTimeout(()=>{if(!this.buf[k])delete this.raw[k]},9000))}
 // start a group of tracks that run together. L: [[track, first loudness], ...]
 play(id,L,fade=1.2){if(this.set===id)return;const c=this.c,t=c.currentTime;for(const p of this.pl){p.g.gain.cancelScheduledValues(t);p.g.gain.setTargetAtTime(0,t,fade/3);p.end=t+fade*2.2;(this.old=this.old||[]).push(p)}this.set=id;this.pl=L.map(([k,v,once])=>{const g=c.createGain();g.gain.value=0;g.connect(this.lp);return{k,g,v,once,next:0,src:[]}});const keep=new Set(L.map(q=>q[0]));for(const k in this.buf)if(!keep.has(k)&&!['menu','win','lose'].includes(k)){delete this.buf[k];delete this.raw[k]}for(const[k]of L)this.load(k)}
 gain(p,v,tc){if(Math.abs((p.gv??-1)-v)<.004)return;p.gv=v;p.g.gain.setTargetAtTime(v,this.c.currentTime,tc)}
 // how hot is it right now, 0 or 1, and is a boss about
 heat(){const G=this.G,L=G.L,p=G.pl,t=G.time;if(!L||!p)return[0,0];const shot=Math.max(G.shotT??-99,G.au.shotAt>0?t-(G.au.t-G.au.shotAt):-99);if(L.tk){const W=G.run.tk;if(!W?.me)return[0,0];if(W.sneak&&!W.sneak.hot)return[0,0];let n=0,b=0;for(const u of W.units){if(u.team!==1||u.dead||u.gone||!u.mind?.on)continue;const d=Math.hypot(u.x-W.me.x,u.z-W.me.z);if(u.boss){b=1;n=1}else if(d<95&&!u.s.soft)n=1}return[n||t-shot<4&&!W.sneak||L.hotM?1:0,b]}
  if(L.run){let n=0;for(const a of G.actors)if(!a.dead&&!a.gone&&!a.T.civil&&!a.T.friend&&a.state==='combat'&&a.p.distanceTo(p.p)<75){n=1;break}return[n||t-shot<5&&!L.quiet||G.run.ride?.hot?1:0,0]}
  if(L.fin)return[1,1];return[G.alarm&&!L.tutorial&&(G.fix>.3||t-shot<16||t-(G.alarmT??-99)<14)?1:0,0]}
 tick(){const G=this.G,c=this.c;if(!c||c.state!=='running'||!this.bus())return;const t=c.currentTime,s=G.state,dt=.12;if(document.hidden){if(!this.hid){this.hid=1;this.duck.gain.setTargetAtTime(0,t,.2)}return}this.hid=0;
  if(this.vol<=.001){if(this.set){for(const p of this.pl)for(const q of p.src)try{q.stop()}catch(e){}this.pl=[];this.set=''}return}
  let dk=1,lp=18000;const M=G.L?.tk?'tank':G.L?.run?'run':'gun';
  if(s==='menu'||s==='load')this.play('menu',[['menu',.80]],1.6);
  else if(s==='brief'){this.play(M,[[M+'_calm',.85],[M+'_fight',0]],1.4);this.h=0;dk=.8}
  else if(s==='end'){const w=G.over?.win?'win':'lose';if(this.res!==G.over){this.res=G.over;this.set='';this.play('res',[[w,1,1]],.5);this.rt=t}else if(this.set==='res'&&t-this.rt>(w==='win'?8.5:10)){this.play('menu',[['menu',.55]],2)}}
  else if(s==='scene'){if(this.set!=='boss')this.play(M,[[M+'_calm',.85],[M+'_fight',0]],1.6);const[a,f]=this.pl;if(f){a.v=.85;f.v=0}dk=.5}
  else if(s==='play'||s==='pause'||s==='reel'){const over=G.over,[n,b]=s==='play'&&!over?this.heat():[0,0];
   if(over&&s==='play'){dk=over.t>1.2?.0:.55;if(over.win&&s==='play')dk=over.t>2.4?.25:.8}
   if(b){this.play('boss',[['boss',.95]],1.5);this.bt=t}else if(this.set==='boss'&&s==='play'&&t-(this.bt||0)<6);else{if(s!=='reel'||this.set!=='boss')this.play(M,[[M+'_calm',.85],[M+'_fight',0]],1.6);
    if(n){this.h=Math.min(1,this.h+dt*3);this.hot=t}else if(t-(this.hot??-99)>7)this.h=Math.max(0,this.h-dt*.4);const x=s==='reel'?1:this.h;const[a,f]=this.pl;if(f&&f.v!==undefined){const q=x*Math.PI/2;a.v=Math.cos(q)*.85;f.v=Math.sin(q)*.92}}
   if(s==='pause'){dk=.4;lp=700}else if(G.kc){dk=.45;lp=1400}else if(s==='play'){if(G.sayT>0)dk*=.62;if(G.scoped)dk*=.72;if(G.au.hold)lp=600}else if(s==='reel')dk=.85}
  this.duck.gain.setTargetAtTime(dk,t,dk<.5?.25:.4);this.lp.frequency.setTargetAtTime(lp,t,.25);
  // keep every loop going. The next round starts exactly one length later and the echo of the last one rings out under it
  for(const p of this.pl){const B=this.buf[p.k];this.gain(p,p.v,p.v>(p.gv||0)?.35:.9);if(!B||p.done)continue;if(!p.next){if(this.pl.some(q=>!this.buf[q.k]))continue;const T=t+.08;for(const q of this.pl)q.next=T}if(t>p.next-.6){const q=c.createBufferSource();q.buffer=B;q.connect(p.g);q.start(Math.max(t,p.next));q.onended=()=>{q.disconnect();p.src=p.src.filter(x=>x!==q)};p.src.push(q);p.next+=LEN[p.k]||B.duration;if(p.once)p.done=1}}
  if(this.old)this.old=this.old.filter(p=>{if(t<p.end)return true;for(const q of p.src)try{q.stop()}catch(e){}p.g.disconnect();return false})}
}
