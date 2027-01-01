// Plays the sounds built in synth.js and the shouted lines in voices.js: distance, direction, echo that fits the place, slow motion, hearing that dulls after a blast.
import {clamp,lerp} from './util.js';
import {make,SR} from './synth.js';
import {VOICES} from './voices.js';
const V={shot:3,shotA:4,shotS:3,far:3,lift:3,pull:3,push:3,close:3,step:5,body:4,skull:3,dirt:3,grass:3,sand:3,snow:3,wood:3,concrete:3,metal:3,plate:2,glass:2,water:2,helmet:2,fall:3,knees:2,gunfall:2,crack:3,whiz:2,ric:4,casing:3,magdrop:2,magin:2,magout:2,slap:2,tug:2,rounds:2,pouch:2,grab:2,spin:1,bird:12,dial:2,boom:2,thunder:2,voice:6,shatter:3,splinter:2,crumble:2,cannon:2,struck:3,trackoff:2,breech:2,caseout:2,ramshell:2,cook:1};
const GAP={body:.03,skull:.03,impact:.02,fall:.05,step:.1,ui:.04};
export class Audio2{
 constructor(ctx){this.vol=.8;this.on=false;this.data={};this.buf={};this.last={};this.turn={};this.n=0;this.loops={};this.ctx=ctx;this.surf='grass';this.gun='r308';this.shotAt=-99;this.want=[];if(!ctx)this.warm()}
 // ---- getting the sounds ready ----
 warm(){const q=[];const a=(n,o)=>{for(let v=0;v<(V[n]||1);v++)q.push([n,v,o])};
  for(const n of['ui','tap','go'])a(n);a('ui','over');for(const g of['r308','r338','r50'])a('shot',g);for(const g of['kr5','vz9','p9','sk7','hr8','lm6','as12','rv6','pg8','br3','mr4','gl6','rl7','rf','mg','sn'])a('shotA',g);for(const n of['shotS','lift','pull','push','close','dry','release','magout','magin','slap','tug','rounds','pouch','spin','grab','scopein','scopeout','raise','stance','dial','zoom','beep','far','body','helmet','heart','inhale','exhale','crack','whiz','ric','dirt','metal','concrete','wood','slowin','slowhit','slowout','flight','whoosh'])a(n);for(const s of['soft','hard'])for(const n of['magdrop','fall','knees','gunfall'])a(n,s);a('fall','snow');for(const g of['r308','r338','r50'])for(const s of['soft','hard'])a('casing',s+'.'+g);for(const b of['ok','no'])a('bell',b);for(const b of['body','head'])a('kill',b);a('hitm');a('skull');for(const s of['grass','snow','hard','sand','gravel'])a('step',s);for(const n of['grass','sand','snow','glass','water','plate','hurt','collapse','tinnitus','boom','radio','shatter','splinter','crumble','bandage','win','lose','thunder','bird','crow','owl'])a(n);
  for(const s of['wind','leaves','whistle','room','rain','water','cricket','train','rotor','motor','drone'])a('loop',s);for(const s of['diesel','tracks'])a('loop',s);for(const s of['l','m','h'])a('cannon',s);for(const n of['struck','trackoff','breech','caseout','ramshell','cook'])a(n);for(const s of['open','street','snow','desert','water'])a('space',s);
  const K=(n,v,o)=>n+'|'+(o||'')+'|'+v;let i=0;const slow=()=>{if(i>=q.length)return;const[n,v,o]=q[i++],k=K(n,v,o);if(!this.data[k])this.data[k]=make(n,v,o);setTimeout(slow,24)};
  try{const w=new Worker(new URL('./synthworker.js',import.meta.url),{type:'module'});let got=0;w.onmessage=e=>{got++;this.data[e.data[0]]=this.data[e.data[0]]||e.data[1];if(got===q.length)w.terminate()};w.onerror=e=>{e.preventDefault?.();w.terminate();if(!got)slow()};for(const[n,v,o]of q)w.postMessage([K(n,v,o),n,v,o])}catch(e){slow()}}
 // the shouted lines are recordings; unpack them once sound is allowed to start
 speech(){if(this.vo)return;this.vo={};for(const l in VOICES)VOICES[l].forEach((s,i)=>{const b=atob(s),u=new Uint8Array(b.length);for(let k=0;k<u.length;k++)u[k]=b.charCodeAt(k);this.c.decodeAudioData(u.buffer,a=>{this.vo[l+i]=a},()=>{})})}
 // the echo only works when its sound has the same rate as the sound card (many run at 48 kHz)
 fit(b){const c=this.c,r=c.sampleRate;if(b.sampleRate===r)return b;const k=b.sampleRate/r,n=Math.floor(b.length/k),o=c.createBuffer(b.numberOfChannels,n,r);for(let q=0;q<b.numberOfChannels;q++){const a=b.getChannelData(q),d=o.getChannelData(q);for(let i=0;i<n;i++){const x=i*k,j=x|0,f=x-j;d[i]=a[j]*(1-f)+(a[j+1]??0)*f}}return o}
 get(n,v,o){if(n==='voice')return this.vo?.[o+v]||null;const k=n+'|'+(o||'')+'|'+v;let b=this.buf[k];if(b)return b;const d=this.data[k]||(this.data[k]=make(n,v,o));b=this.c.createBuffer(d.length,d[0].length,SR);d.forEach((x,i)=>b.getChannelData(i).set(x));return this.buf[k]=b}
 start(){if(this.c){if(this.c.state==='suspended')this.c.resume?.();return}try{const C=window.AudioContext||window.webkitAudioContext;const c=this.c=this.ctx||new C({latencyHint:'interactive'});const G=(v,to)=>{const g=c.createGain();g.gain.value=v;if(to)g.connect(to);return g};
   this.g=G(this.vol*this.vol*1.5,c.destination);const lim=c.createDynamicsCompressor();lim.threshold.value=-5;lim.knee.value=5;lim.ratio.value=16;lim.attack.value=.001;lim.release.value=.12;lim.connect(this.g);const glue=c.createDynamicsCompressor();glue.threshold.value=-20;glue.knee.value=14;glue.ratio.value=2.6;glue.attack.value=.006;glue.release.value=.22;const trim=G(.62,lim);glue.connect(trim);this.out=glue;
   // the world can be muffled; your own hands and the interface stay clear
   this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=19000;this.lp.Q.value=.4;this.lp.connect(glue);this.wbus=G(1,this.lp);this.abus=G(1,this.lp);this.gbus=G(1,glue);this.ubus=G(.80,lim);this.sbus=G(.92,lim);this.rv=c.createConvolver();this.rv.normalize=true;this.rg=G(.78,this.lp);this.rv.connect(this.rg);this.rin=G(1,this.rv);this.on=true;this.speech();if(this.sceneL)this.scene(this.sceneL,this.sceneW)}catch(e){console.warn('sound',e);this.c=null}}
 setVol(v){this.vol=v;if(this.g)this.g.gain.setTargetAtTime(v*v*1.5,this.t,.02)}
 get t(){return this.c?this.c.currentTime:0}
 // one sound. v loudness, r pitch, sp pitch spread, pan, lp muffling, rev echo, dl delay, bus
 play(n,{v=1,o,r=1,sp=.03,pan=0,lp=0,rev=0,dl=0,bus,vary=.12,pick}={}){const c=this.c;if(!c||v<.004)return null;const t=this.t+dl,gk=GAP[n];if(gk){if(t-(this.last[n]??-9)<gk)return null;this.last[n]=t}if(this.n>46&&v<.25)return null;const m=V[n]||1;let i=Math.random()*m|0;if(m>1&&i===this.turn[n])i=(i+1)%m;if(pick!==undefined)i=pick%m;this.turn[n]=i;
  const bf=this.get(n,i,o);if(!bf)return null;const s=c.createBufferSource();s.buffer=bf;s.playbackRate.value=r*(1+(Math.random()*2-1)*sp);const g=c.createGain();g.gain.value=v*(1-Math.random()*vary);let k=s;if(lp&&lp<15000){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=.5;k.connect(f);k=f}k.connect(g);k=g;if(pan){const p=c.createStereoPanner();p.pan.value=clamp(pan,-1,1);k.connect(p);k=p}k.connect(bus||this.wbus);if(rev){const q=c.createGain();q.gain.value=rev;k.connect(q);q.connect(this.rin)}this.n++;s.onended=()=>{this.n--;s.disconnect();k.disconnect()};s.start(t);return s}
 ui_(n,o={}){return this.play(n,{bus:this.ubus,sp:0,vary:0,...o})}
 // ---- your rifle ----
 shot(g,sup,k=1){if(!this.c)return;if(typeof g!=='string')g=this.gun;const t=this.t;this.shotAt=t;if(sup){this.play('shotS',{v:.72*k,rev:.26,bus:this.sbus,sp:.02});return}const w={r308:.98,r338:1.06,r50:1.15}[g];this.play('shot',{o:g,v:w*k*.92,rev:.62,bus:this.sbus,sp:.015,vary:.04});
  const a=this.abus.gain;a.cancelScheduledValues(t);a.setTargetAtTime(.12,t,.015);a.setTargetAtTime(1,t+.30,.55)} // ears close for a moment, then the wind comes back
 // automatic weapons, yours and theirs
 auto(g,r=1){if(!this.c)return;this.shotAt=this.t;this.play('shotA',{o:g,v:{kr5:.74,vz9:.62,p9:.80,sk7:.82,hr8:.90,lm6:.76,as12:1.02,rv6:1.04,pg8:1.1,br3:.76,mr4:.98,gl6:.9,rl7:1.1}[g]||.8,r,rev:.24,bus:this.sbus,sp:.03,vary:.07});const a=this.abus.gain,t=this.t;a.cancelScheduledValues(t);a.setTargetAtTime(.25,t,.02);a.setTargetAtTime(1,t+.35,.5)}
 foe(g,d,pan){const v=clamp(24/(d+13),.10,.92)*(g==='sn'?1.2:1);this.play('shotA',{o:g,v,pan,lp:clamp(13000*Math.exp(-d/75),1100,14000),rev:clamp(.16+d/160,.16,.5),sp:.05})}
 bolt(s,v=1){const m={lift:.72,pull:.92,push:.86,close:1.12,dry:.6,release:.66,magout:.92,magin:1.22,slap:1.18,tug:.62,rounds:.52,pouch:.55,spin:.50,grab:.92,raise:.5};if(m[s]===undefined)return;this.play(s,{v:m[s]*v*.8,bus:this.gbus,rev:.035,sp:.02,vary:.08,pan:s==='pouch'?-.35:s==='grab'||s==='spin'?-.15:/lift|pull|push|close/.test(s)?.12:0})}
 hard(){return this.surf==='hard'||this.surf==='gravel'}
 casing(){this.play('casing',{o:(this.surf==='hard'?'hard.':'soft.')+this.gun,v:.50,pan:.45,dl:.40,rev:.03,bus:this.gbus,sp:.05})}
 magdrop(){this.play('magdrop',{o:this.hard()?'hard':'soft',v:.62,pan:-.2,dl:.34,rev:.04,bus:this.gbus})}
 scope(on){this.play(on?'scopein':'scopeout',{v:.42,bus:this.gbus})}
 stance(d){this.play('stance',{v:d?.6:.45,r:d?.95:1.1,bus:this.gbus})}
 raise(){this.play('raise',{v:.55,bus:this.gbus,dl:.1})}
 click(){this.play('dial',{v:.5,bus:this.gbus,sp:.04})}
 zoom(up){this.play('zoom',{v:.5,r:up?1.08:.94,bus:this.gbus})}
 beep(){this.ui_('beep',{v:.5})}
 // ---- shots and rounds from elsewhere ----
 far(d,pan,k=1){const v=clamp(120/d,.10,.95)*k;this.play('far',{v,pan,lp:clamp(9500*Math.exp(-d/240),420,9000),rev:clamp(.25+d/420,.3,.9),r:k>1?.90:1,sp:.05})}
 crack(v=.7,pan=0){this.play('crack',{v:v*.95,pan,rev:.10,sp:.08});if(v>.55)this.play('whiz',{v:v*.45,pan,dl:.02,sp:.1})}
 whiz(pan=0){this.play('whiz',{v:.5,pan})}
 ric(d,pan){this.play('ric',{v:clamp(75/(d+30),.10,.6),pan,rev:.3,lp:clamp(9000*Math.exp(-d/300),1500,9000),sp:.12})}
 // mine: your own round. You are listening for it, so it carries
 impact(m,d,pan,mine,part){let v=clamp(62/(d+12),.05,.95);if(mine)v=Math.max(v,m==='body'?.66:m==='plate'?.52:.24);const lp=clamp(12000*Math.exp(-d/(mine?420:260)),mine?1700:800,14000),n={asphalt:'concrete',rock:'concrete',gravel:'dirt',wire:'metal',steel:'metal',fabric:'body'}[m]||m;if(n==='body'){this.play(part==='head'?'skull':'body',{v:v*1.05,pan,lp,rev:v*.18});return}this.play(['dirt','grass','sand','snow','wood','concrete','metal','plate','glass','water'].includes(n)?n:'dirt',{v:v*(n==='plate'?.95:.8),pan,lp:n==='plate'?0:lp,rev:v*(n==='plate'?.45:.22),sp:.07})}
 // n: how many in quick succession; each one a touch brighter
 kill(head,n=1,k=1){this.ui_('kill',{o:head?'head':'body',v:(head?.80:.70)*k,r:1+.05*Math.min(4,n-1),dl:.02})}
 hitm(){this.ui_('hitm',{v:.6})}
 final(){this.play('slowhit',{v:.55,bus:this.ubus,vary:0})}
 // a body, his knees or his rifle meeting the ground
 fall(what,d,pan,mat,k=1){const hard=/concrete|asphalt|metal|rock|wood/.test(mat||''),near=d<30,v=clamp(26/(d+14),near?.3:.13,.95)*k,lp=clamp(9000*Math.exp(-d/200),1100,9000);this.play(what,{o:what==='fall'?(hard?'hard':mat==='snow'?'snow':'soft'):hard?'hard':'soft',v,pan,lp,rev:v*.15,sp:.07})}
 boom(d,pan){const v=clamp(170/(d+40),.18,1.15);this.play('boom',{v,pan:pan*.7,lp:clamp(12000*Math.exp(-d/260),500,12000),rev:.5});if(d<70)this.muffle(1.1)}
 thunder(v=1){this.play('thunder',{v:.95*v,sp:.12,rev:.3})}
 // someone calling out: which line, how far, whose voice
 voice(line,d,pan,who,k=1,fem=0){this.play('voice',{o:line,pick:who%3+(fem?3:0),v:clamp(10/(d+7),.03,.85)*k*(line==='pain'?.8:1),r:1+((who*7)%5-2)*.022,pan,lp:clamp(12000*Math.exp(-d/90),1300,11000),rev:clamp(.10+d/120,.1,.55),sp:.02,vary:.05})}
 bandage(){this.play('bandage',{v:.75,bus:this.gbus,vary:0})}
 // ---- you ----
 step(v=.12){const m={gravel:.8,snow:.95,hard:.75,sand:.8}[this.surf]||.85;this.side=-(this.side||1);this.play('step',{o:this.surf,v:v*3.6*m,pan:.10*this.side,sp:.07,bus:this.gbus})}
 heart(v){this.play('heart',{v:v*1.15,bus:this.ubus,sp:.02})}
 breath(out,v=.05){this.play(out?'exhale':'inhale',{v:v*3.4,bus:this.gbus,sp:.05})}
 hurt(){this.play('hurt',{v:1,bus:this.ubus});this.play('tinnitus',{v:.045,bus:this.ubus});this.muffle(1.4)}
 dying(){const t=this.t;if(!this.c)return;this.play('collapse',{v:.95,bus:this.ubus,vary:0});this.play('tinnitus',{v:.07,bus:this.ubus,dl:.1});[.5,1.5,2.7].forEach((d,i)=>this.play('heart',{v:.9-i*.25,dl:d,r:1-i*.08,bus:this.ubus}));this.play('exhale',{v:.42,dl:1.15,r:.86,bus:this.ubus});const f=this.lp.frequency;f.cancelScheduledValues(t);f.setTargetAtTime(240,t+.1,.55);this.hold=1}
 // hearing goes dull, then comes back
 muffle(s){if(!this.c||this.hold)return;const f=this.lp.frequency,t=this.t;f.cancelScheduledValues(t);f.setTargetAtTime(520,t,.02);f.setTargetAtTime(this.slow?900:19000,t+s*.6,s*.7)}
 // ---- interface ----
 ui(n){this.ui_('ui',{v:n==='over'?.35:.62,o:n})}
 go(){this.ui_('go',{v:.8})}
 ding(ok=true){this.ui_('bell',{o:ok?'ok':'no',v:.42})}
 end(win){this.ui_(win?'win':'lose',{v:win?.62:.6});this.calm()}
 radio(){this.play('radio',{v:.42,rev:.05})}
 // ---- slow motion ----
 slowmo(on){if(!this.c||!!on===!!this.slow)return;this.slow=on;const t=this.t,f=this.lp.frequency;f.cancelScheduledValues(t);f.setTargetAtTime(on?900:19000,t,on?.10:.16);if(on){this.play('slowin',{v:.62,bus:this.ubus,sp:0,vary:0});this.fl=this.loop('flight',undefined,0,this.ubus);this.fl?.g.gain.setTargetAtTime(.20,t+.05,.18)}else{this.fly();this.play('slowout',{v:.30,bus:this.ubus,vary:0})}}
 fly(){const l=this.fl;if(!l)return;this.fl=null;l.g.gain.cancelScheduledValues(this.t);l.g.gain.setTargetAtTime(0,this.t,.03);l.s.stop(this.t+.25)}
 slowhit(){this.fly();this.play('slowhit',{v:.85,bus:this.ubus,vary:0})}
 whoosh(){this.play('whoosh',{v:.4,bus:this.ubus})}
 siren(){const t=this.t;if(!this.c)return;const c=this.c,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=760;const o=[0,3].map(d=>{const s=c.createOscillator();s.type='triangle';s.detune.value=d*4;s.frequency.setValueAtTime(290,t);for(let i=0;i<4;i++){s.frequency.linearRampToValueAtTime(545,t+i*3.2+1.8);s.frequency.linearRampToValueAtTime(310,t+i*3.2+3.2)}s.connect(f);s.start(t);s.stop(t+13.2);return s});g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.075,t+.8);g.gain.setValueAtTime(.075,t+11);g.gain.linearRampToValueAtTime(0,t+13);f.connect(g);g.connect(this.wbus);const q=c.createGain();q.gain.value=.8;g.connect(q);q.connect(this.rin);o[0].onended=()=>{g.disconnect();q.disconnect()}}
 // ---- the place ----
 loop(n,o,v=0,bus){const c=this.c;if(!c)return null;const s=c.createBufferSource();s.buffer=this.get(n,0,o);s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=16000;const g=c.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(bus||this.abus);s.start(this.t,Math.random()*1.5);return{s,g,f}}
 scene(L,w){this.engines();this.sceneL=L;this.sceneW=w;this.gun=L.gun.id;this.hold=0;this.slow=false;if(!this.c)return;const c=this.c,t=this.t,e=L.env,b=L.ground.base;for(const k in this.loops){const l=this.loops[k];l.g.gain.setTargetAtTime(0,t,.1);l.s.stop(t+.6)}this.loops={};this.fly();this.lp.frequency.cancelScheduledValues(t);this.lp.frequency.setTargetAtTime(19000,t,.05);
  const town=/concrete|asphalt/.test(b),wet=!!w?.water;const sp=town?'street':b==='snow'?'snow':b==='sand'?'desert':wet?'water':'open';const d=this.get('space',0,sp);if(this.sp!==sp){this.sp=sp;this.rv.buffer=this.fit(d)}
  const add=(k,o)=>this.loops[k]=this.loop('loop',o||k);add('wind');add('whistle');add('room');if(b==='grass')add('leaves');if(e.rain)add('rain');if(wet)add('water');this.night=!!L.night;if(L.night&&b!=='snow'&&!town)add('cricket');this.life=e.rain||b==='sand'?0:L.night?2:b==='grass'?1:b==='snow'||/fog/.test(L.id)||b==='gravel'?3:town?3:0;this.lifeT=2+Math.random()*3}
  // engines and wheels: fade to loudness v, pitch r
 engine(k,v,r=1,f=9000){if(!this.c)return;this.eng=this.eng||{};let l=this.eng[k];if(!l){if(v<=0)return;l=this.eng[k]=this.loop('loop',k,0,this.wbus)}const t=this.t;l.g.gain.setTargetAtTime(v,t,.3);l.s.playbackRate.setTargetAtTime(r,t,.3);l.f.frequency.setTargetAtTime(f,t,.2)}
 engines(){for(const k in this.eng||{}){const l=this.eng[k];l.g.gain.cancelScheduledValues(this.t);l.g.gain.setTargetAtTime(0,this.t,.2);l.s.stop(this.t+1.2)}this.eng={}}
 calm(){this.engines();for(const k in this.loops)this.loops[k].g.gain.setTargetAtTime(0,this.t,.5)}
 ambient(wind,rain){if(!this.c)return;const t=this.t,L=this.loops,s=(k,v,f)=>{const l=L[k];if(!l)return;l.g.gain.setTargetAtTime(v,t,.45);if(f)l.f.frequency.setTargetAtTime(f,t,.45)};const w=clamp(wind/14);s('wind',.016+w*.26,500+wind*150);s('whistle',clamp((wind-4)/13)*.055,2600);s('room',.030);s('leaves',.008+w*.075);s('rain',.20*rain);s('water',.085);s('cricket',clamp((t-this.shotAt-5)/9)*.030);
  // birds fall silent after a shot and come back when it stays quiet
  if(this.life&&wind+rain>0&&(this.lifeT-=.25)<=0){const q=t-this.shotAt;this.lifeT=this.life===1?1.4+Math.random()*4.5:7+Math.random()*13;if(q<14)return;const p=Math.random()*1.7-.85,n=this.life===1?'bird':this.life===2?'owl':'crow';this.play(n,{v:(n==='bird'?.06:.075)*(.5+Math.random()*.8),pan:p,lp:2800+Math.random()*4200,rev:.5,sp:.06,bus:this.abus})}}
}
