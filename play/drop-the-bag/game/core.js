/* Drop the Bag, PC edition. core.js: helpers, data, save, sound, input */
const $=id=>document.getElementById(id),TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const REDUCED=matchMedia('(prefers-reduced-motion:reduce)').matches;

const LOOT={art:{v:3.6,w:1.4,col:'#d89058',hex:0xd89058},cash:{v:1,w:1,col:'#86b84e',hex:0x86b84e},gold:{v:3,w:2,col:'#e8b430',hex:0xe8b430},gem:{v:2,w:.5,col:'#7cc4e4',hex:0x7cc4e4}};

// bx,bz: city block. gw,gh: floor size in tiles.
const BANKS=[
 {name:'Corner Credit',sign:'CREDIT',bx:1,bz:5,gw:19,gh:17,cols:2,rows:2,guards:1,cams:0,lasers:0,locks:0,bags:4,side:1,pins:2,pay:900,stars:2,seed:11,col:0xb8483a},
 {name:'Harbor Savings',sign:'HARBOR',bx:3,bz:11,gw:22,gh:24,cols:2,rows:3,guards:2,cams:1,lasers:0,locks:1,bags:5,side:2,pins:3,pay:1700,stars:2,seed:37,col:0x4a86a0},
 {name:'Violet Trust',sign:'VIOLET',bx:12,bz:5,gw:26,gh:25,cols:3,rows:3,guards:3,cams:1,lasers:1,locks:1,bags:6,side:2,pins:3,pay:2800,stars:3,seed:58,col:0x80608e},
 {name:'Glasshouse Bank',sign:'GLASSHOUSE',bx:4,bz:2,gw:27,gh:25,cols:3,rows:3,guards:4,cams:2,lasers:1,locks:2,bags:7,side:3,pins:4,pay:4200,stars:3,seed:71,col:0x5e8e5c},
 {name:'Orbit Exchange',sign:'ORBIT',bx:4,bz:5,gw:28,gh:28,cols:3,rows:4,guards:5,cams:3,lasers:2,locks:2,bags:8,side:3,pins:4,pay:6500,stars:4,seed:103,col:0xc47c38},
 {name:'City Reserve',sign:'CITY RESERVE',bx:9,bz:4,gw:28,gh:28,cols:3,rows:4,guards:6,cams:4,lasers:3,locks:3,bags:10,side:4,pins:5,pay:12000,stars:4,seed:131,col:0xcaa23c},
 // the rest are not banks, but they work the same way inside. lv: how hard, lob: how deep the public room is
 {name:'Palm House',kind:'mansion',sign:'',bx:5,bz:2,gw:20,gh:19,lob:6,cols:2,rows:2,guards:1,cams:0,lasers:0,locks:1,bags:4,side:4,pins:2,pay:1200,stars:2,seed:211,col:0xf0c494,lv:0,types:['bed','dining','lounge','office']},
 {name:'Villa Moreau',kind:'mansion',sign:'',bx:2,bz:3,gw:23,gh:21,cols:3,rows:3,guards:2,cams:1,lasers:0,locks:2,bags:5,side:6,pins:3,pay:2300,stars:2,seed:229,col:0xe49c7c,lv:2,types:['bed','dining','lounge','office']},
 {name:'City Museum',kind:'museum',sign:'MUSEUM',bx:8,bz:8,gw:28,gh:27,lob:7,cols:2,rows:3,guards:3,cams:2,lasers:0,locks:1,beams:2,bags:5,side:7,pins:4,pay:3000,stars:3,seed:241,col:0xb8a880,lv:3,types:['gallery']},
 {name:'Voss Manor',kind:'mansion',sign:'',bx:4,bz:1,gw:26,gh:24,cols:3,rows:3,guards:4,cams:2,lasers:1,locks:2,bags:7,side:7,pins:4,pay:5200,stars:3,seed:257,col:0xb4b8b4,lv:4,types:['bed','dining','lounge','office','bed']},
 {name:'The Oasis Casino',kind:'casino',sign:'CASINO',bx:13,bz:5,gw:28,gh:28,lob:11,cols:3,rows:3,guards:6,cams:4,lasers:2,locks:2,bags:10,side:8,pins:5,pay:9000,stars:4,seed:281,col:0xb8842e,lv:5,types:['boxes','office','server','lounge']}];
BANKS.forEach((b,i)=>{b.i=i;b.lv=b.lv??i});
const HIDEOUTS=[{name:'Laundromat',bx:0,bz:6,cost:0},{name:'Boat shed',bx:5,bz:11,cost:15000},{name:'Penthouse garage',bx:8,bz:5,cost:60000}];
const GEAR={
 vest:{n:'Padded vest',d:'20 more health.',base:1200},
 shoes:{n:'Soft shoes',d:'Running in banks makes less noise.',base:900},
 hands:{n:'Quick hands',d:'Pick locks, hack and grab faster.',base:900},
 back:{n:'Strong back',d:'Bags slow you down less.',base:1200},
 coins:{n:'Coin pouch',d:'One more free coin at the hideout.',base:600},
 stun:{n:'Stun gun battery',d:'One more shot, and faster recharge.',base:1500}};
const gearCost=(k,l)=>Math.round(GEAR[k].base*[1,2.4,5,10][l]/50)*50;
const CREW={
 pixel:{n:'Camera jammer',d:'Cameras stay off for the first 45 seconds.',cost:5000},
 tumbler:{n:'Listening device',d:'One vault pin fewer, and a slower needle.',cost:8000},
 brick:{n:'Carry harness',d:'Bags weigh 40% less.',cost:14000},
 dice:{n:'Armour plates',d:'Your cars take half damage, and thrown bags hit wider.',cost:20000}};
// len, wid, top speed (m/s), acceleration, grip, turning, health, value at the chop shop, price (0 = not for sale)
const CARS={
 hatch:{n:'Pip',lock:'slim',len:3.7,wid:1.75,max:27,acc:13,grip:7,turn:2.5,hp:90,val:500,price:2400},
 sedan:{n:'Marlin',lock:'slim',len:4.6,wid:1.9,max:30,acc:13,grip:6.5,turn:2.3,hp:110,val:800,price:3800},
 taxi:{n:'City Cab',lock:'hack',len:4.6,wid:1.9,max:31,acc:14,grip:6.5,turn:2.35,hp:120,val:900,price:0},
 van:{n:'Rust Bucket',lock:'slim',len:5.2,wid:2.1,max:27,acc:11,grip:5.6,turn:2.0,hp:190,val:1000,price:4000},
 drip:{n:'Mister Drip',lock:'slim',len:5.4,wid:2.15,max:25,acc:10,grip:5.4,turn:1.9,hp:230,val:2200,price:9000},
 muscle:{n:'Bruno 77',lock:'slim',len:4.9,wid:2,max:38,acc:20,grip:4.6,turn:2.3,hp:140,val:2600,price:18000},
 sport:{n:'Vesper',lock:'hack',len:4.5,wid:1.95,max:44,acc:23,grip:7.4,turn:2.6,hp:110,val:4000,price:36000},
 pickup:{n:'Rancher',lock:'slim',len:5.2,wid:2,max:30,acc:13,grip:5.8,turn:2.1,hp:170,val:1100,price:6500},
 ambul:{n:'Ambulance',lock:'hack',len:5.4,wid:2.15,max:31,acc:13,grip:5.8,turn:2,hp:240,val:2400,price:0},
 truck:{n:'Old Iron',lock:'slim',len:6.2,wid:2.4,max:27,acc:11,grip:6,turn:1.8,hp:420,val:3500,price:52000},
 police:{n:'Police cruiser',lock:'hack',len:4.7,wid:1.95,max:36,acc:18,grip:7,turn:2.6,hp:130,val:3000,price:0},
 suv:{n:'Bison',lock:'hack',len:4.9,wid:2.05,max:33,acc:16,grip:6.4,turn:2.15,hp:240,val:2600,price:24000},
 super:{n:'Falcone',lock:'hack',len:4.55,wid:2.02,max:52,acc:28,grip:8.4,turn:2.65,hp:120,val:9000,price:95000},
 moto:{n:'Hornet',lock:'slim',len:2.15,wid:.85,max:45,acc:25,grip:7.2,turn:2.9,hp:60,val:1800,price:9000},
 cabrio:{n:'Bellini',lock:'slim',len:4.3,wid:1.86,max:38,acc:18,grip:7,turn:2.55,hp:105,val:3000,price:22000},
 low:{n:'Santa Rosa',lock:'slim',len:5.5,wid:2.04,max:31,acc:13,grip:5.2,turn:1.95,hp:170,val:2400,price:15000}};

const KEY='drop-the-bag-pc-v1';
const fresh=()=>({cash:0,gear:{vest:0,shoes:0,hands:0,back:0,coins:0,stun:0},crew:[],pick:'',hide:[0],cars:[],car:'',robbed:BANKS.map(()=>0),kit:{drill:0,boom:0,suit:0},heists:0,topPay:0,train:0,clock:9.5,step:0,mute:false,gfx:2,races:0,bestHaul:0,tips:{},haul:[],view:1,fit:-1,tools:{pick:3,slim:6,crow:0,hack:0,coin:3},ammo:{pistol:0,smg:0,shot:0,rifle:0},guns:{},biz:{},bank:0,mis:0,mods:{},armor:0,noto:0,orange:0,treats:0,str:0,jail:null,held:null,paint:{},bling:[]});
let save=fresh();try{const s=JSON.parse(localStorage.getItem(KEY));if(s)save={...save,...s,gear:{...save.gear,...s.gear},tools:{...save.tools,...s.tools},ammo:{...save.ammo,...s.ammo},kit:{...save.kit,...s.kit}};while(save.robbed.length<BANKS.length)save.robbed.push(0)}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};

/* ---- sound: everything is synthesised ---- */
let AC=null,master=null,noiseBuf=null,eng=null,sir=null;
function audio(){if(AC){if(AC.state==='suspended')AC.resume();return}
 try{AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=save.mute?0:.5;master.connect(AC.destination);
  noiseBuf=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const mk=(type,f)=>{const o=AC.createOscillator(),b=AC.createBiquadFilter(),g=AC.createGain();o.type=type;o.frequency.value=f;b.type='lowpass';b.frequency.value=500;g.gain.value=0;o.connect(b).connect(g).connect(master);o.start();return{o,b,g}};
  eng=mk('sawtooth',60);sir=mk('triangle',700);sir.b.frequency.value=2600;soundInit()}catch(e){AC=null}}
function tone(f,t=.12,type='square',v=.15,to=0,at=0){if(!AC||save.mute)return;const n=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g).connect(BUS||master);o.start(n);o.stop(n+t+.02)}
function hiss(t=.2,v=.2,f=1200,q=.8,at=0,type='bandpass'){if(!AC||save.mute)return;const n=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(b).connect(g).connect(BUS||master);s.start(n,0,t+.05)}
const sfx={step(l){hiss(.05,l?.05:.015,l?500:300)},coin(){tone(2100,.09,'sine',.14);tone(2800,.2,'sine',.12,0,.07)},grab(){tone(420,.08,'triangle',.25,700);hiss(.14,.16,2600);tone(980,.16,'sine',.14,0,.08)},
 pin(){tone(620,.09,'triangle',.28);tone(930,.16,'triangle',.2,0,.05)},bad(){tone(180,.2,'sawtooth',.16,90)},vault(){hiss(.6,.3,160,.6);tone(70,.7,'sine',.5,38);[392,523,659,784].forEach((f,i)=>tone(f,.35,'triangle',.14,0,.18+i*.08))},
 alarm(){for(let i=0;i<4;i++){tone(780,.16,'square',.1,0,i*.32);tone(560,.16,'square',.1,0,i*.32+.16)}},huh(){tone(360,.1,'triangle',.18,540)},ko(){hiss(.12,.4,320);tone(130,.18,'sine',.5,50)},hit(){hiss(.25,.45,700);tone(220,.3,'sawtooth',.2,55)},
 crash(v=1){hiss(.4,.5*v,420,.5);tone(95,.3,'square',.2*v,32)},toss(){hiss(.16,.2,900);tone(520,.14,'triangle',.14,240)},open(){tone(300,.08,'square',.08);tone(450,.12,'square',.08,0,.07)},door(){hiss(.09,.3,240);tone(110,.09,'sine',.3,70)},
 zap(){tone(1400,.16,'sawtooth',.12,240);hiss(.12,.2,5200)},swing(){hiss(.1,.14,1300)},win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.4,'triangle',.18,0,i*.1))},lose(){[330,294,247,165].forEach((f,i)=>tone(f,.4,'sawtooth',.12,0,i*.16))},buy(){tone(880,.1,'triangle',.2);tone(1320,.25,'triangle',.2,0,.08)},star(){tone(880,.1,'square',.09);tone(1175,.16,'square',.09,0,.1)},clear(){tone(784,.14,'triangle',.18);tone(1047,.3,'triangle',.18,0,.12)},horn(){tone(392,.32,'sawtooth',.13);tone(494,.32,'sawtooth',.1)},tick(){tone(1300,.04,'square',.05)}};
/* ---- keyboard and mouse ---- */
const keys={},mouse={x:0,y:0,wx:0,wz:0,down:false,r:false};
const GAMEKEYS=new Set(['arrowup','arrowdown','arrowleft','arrowright',' ','tab','1','2','3','4','5','6','7','8','9','0','`',"'",'/']);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey||e.altKey)return;if(GAMEKEYS.has(k)&&G.mode==='play')e.preventDefault();if(keys[k])return;keys[k]=1;audio();onKey(k)});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;mouse.down=mouse.r=false});
