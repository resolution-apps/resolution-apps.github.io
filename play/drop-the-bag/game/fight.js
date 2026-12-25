/* fight.js: health, body damage, punches, kicks, blocking, how people react, and the small body screen */
const BP=['h','t','la','ra','ll','rl'],BPN={h:'head',t:'chest',la:'left arm',ra:'right arm',ll:'left leg',rl:'right leg'};
const body=o=>o.bd||(o.bd={h:0,t:0,la:0,ra:0,ll:0,rl:0});
const fightMax=p=>p.fm||(p.fm=p.age===0?9:Math.max(4,({brave:13,caller:9.5,filmer:8.5,coward:8}[p.temper]||10)*(p.age>1?.62:1)*(p.big||1)*(p.fat>1?1.2:1)*rnd(.86,1.2)));
const smack=(v,head)=>{hiss(.06,.34*v,head?1500:700,.7);tone(head?150:96,.1,'sine',.5*v,48);if(v>.8)hiss(.12,.2,240,.6)};
// part of someone's health that is left, whatever kind of person it is
const lifeOf=o=>o.out?0:o.fh!==undefined?clamp(o.fh/o.fm,0,1):o.hpM?clamp(o.hp/o.hpM,0,1):1;
function hurtPart(o,part,share){const b=body(o);b[part]=Math.min(1,b[part]+share);o.hrt=.5;o.rk=part}
const pickPart=(k,p)=>{const r=Math.random(),s=r<.5?'l':'r';if(k==='kick')return p>.15?'t':p<-.2||r<.55?s+'l':'t';if(p>.13)return'h';if(p<-.24)return r<.6?'t':s+'a';if(k==='heavy')return r<.55?'h':'t';if(k==='hook')return r<.7?'h':'t';return r<.45?'h':r<.76?'t':(r<.88?'l':'r')+'a'};
const canFight=()=>!P.car&&!P.down&&!P.hidden&&!P.cuff&&!P.give&&!G.fd&&!MG&&!JL.sleep&&(slotK()==='fist'||slotK()==='crow')&&!P.safeZ&&!(P.stunT>.5);
const foeNear=(r=3.4)=>W.peds.some(p=>p.st==='fight'&&hyp(p.x-P.x,p.z-P.z)<r)||JL.on&&[...JL.inm,...JL.gd].some(p=>(p.st==='fight'||p.st==='chase'||p.st==='mad')&&hyp(p.x-P.x,p.z-P.z)<r);
const canGuard=()=>canFight()&&(!P.bags.length||foeNear());
// jab, jab, hook. a crowbar swings, and every third swing is a hard one
function comboKind(bar){P.cbN=G.t-(P.cbT||-9)<.95?(P.cbN||0)+1:0;P.cbT=G.t;return bar?(P.cbN%3===2?'heavy':'bar'):P.cbN%3===2?'hook':'jab'}
const BLOW={jab:{d:1,t:.34,a:.22,r:2.1,s:.2,k:1.2},hook:{d:1.7,t:.46,a:.28,r:2.1,s:.42,k:2.2},heavy:{d:3,t:.62,a:.34,r:2.35,s:.8,k:4.2},kick:{d:1.9,t:.58,a:.36,r:2.5,s:.5,k:4},bar:{d:2.4,t:.5,a:.32,r:2.4,s:.45,k:2.2}};
function landBlow(kind,a){const B=BLOW[kind],bar=slotK()==='crow'&&save.tools.crow>0;P.aim=a;P.a=a;P.atk=B.t;P.act=kind==='kick'?'kick':'punch';P.actT=B.a;P.actM=B.a;P.big1=kind==='heavy'||kind==='hook'?1:0;if(kind!=='kick')P.fist=bar?false:!P.fist;sfx.swing();
 const bd=body(P),pit=eyes()?LK.p+(save.view===1?.12:0):0,weak=1-.35*(kind==='kick'?Math.max(bd.ll,bd.rl):Math.max(bd.la,bd.ra)),dmg=B.d*weak*jp()*(bar&&kind==='heavy'?1.25:1),part=pickPart(kind,pit);
 const inArc=o=>{const d=hyp(o.x-P.x,o.z-P.z);return d<B.r&&Math.abs(angDiff(Math.atan2(o.x-P.x,o.z-P.z),a))<1},S=Math.sin(a),C=Math.cos(a),near1=(L,ok)=>{let b=null,m=9;for(const o of L)if(ok(o)&&inArc(o)){const d=hyp(o.x-P.x,o.z-P.z);if(d<m){m=d;b=o}}return b};
 const land=(o,x,z)=>{smack(kind==='heavy'||bar?1:kind==='jab'?.6:.8,part==='h');shake(kind==='heavy'?.16:.06);G.foeB=o;G.foeT=G.t;if((part==='h'&&(B.d>1.5||body(o).h>.4)||bar)&&Math.random()<.7)bleed(x,1.55,z,S*.6,C*.6,3)};
 if(P.inBank){const L=P.inBank;for(const g of L.guards)if(!g.ko&&inArc({x:bx2w(L,g.x),z:by2w(L,g.y)})){land(g,bx2w(L,g.x),by2w(L,g.y));g.hpM=3;hurtPart(g,part,dmg/5*1.3);g.hp-=dmg*.6;g.stun=Math.max(.5,B.s);if(g.hp<=0)koGuard(L,g);else if(!L.alarm)raise(L,'A guard hit the alarm.');return}}
 if(JL.on){const o=near1([...JL.gd,...JL.inm],q=>q.st!=='down');if(o){o.hpM=o.hpM||Math.max(o.hp,5);hurtPart(o,part,dmg/o.hpM*1.3);land(o,o.x,o.z)}if(jailPunch(inArc,a,dmg/jp()))return}
 const c=near1(W.cops,o=>!(o.down>0));if(c){land(c,c.x,c.z);c.hpM=3;hurtPart(c,part,dmg/8*1.3);c.hp-=dmg*.375;c.stag=B.s;c.aimT=0;c.kx=S*B.k;c.kz=C*B.k;crime(.5,'',1);if(c.hp<=0)downCop(c,S*1.5,C*1.5,16);return}
 const p=near1(W.peds,o=>o.st!=='down');if(p){if(p.safe){famRun(p,P.x,P.z);return crime(.3)}land(p,p.x,p.z);return hitPed(p,dmg,part,a,kind,B,bar)}
 if(P.inB&&P.inB.I.cases&&hitCase(a,kind,bar))return;
 if(bar&&!P.inBank){for(const q of ATMS)if(q.cool<G.t&&hyp(q.sx-P.x,q.sz-P.z)<1.5&&Math.abs(angDiff(Math.atan2(q.x-P.x,q.z-P.z),a))<1.1){hitAtm(q,1);if(Math.random()<.12)save.tools.crow--;return}const k=carNear();if(k&&k.locked&&!k.sale&&Math.abs(angDiff(Math.atan2(k.x-P.x,k.z-P.z),a))<1.1)return smashCar(k)}}

/* ---- the other side of the fight ---- */
const OUCH={h:['My face!','Ow! My nose!','Argh!'],t:['Oof!','My ribs!','Ugh!'],la:['My arm!','Ow!'],ra:['My arm!','Ow!'],ll:['My leg!','My knee!'],rl:['My leg!','My knee!']};
function hitPed(p,dmg,part,a,kind,B,bar){const S=Math.sin(a),C=Math.cos(a),M=fightMax(p),front=Math.abs(angDiff(a+Math.PI,p.a))<1.1;if(p.fh===undefined)p.fh=M;if(p.bn)p.bn=null;p.hbT=6;
 if(p.st==='sleep'){p.y=0;p.st='in'}if(p.st==='host')p.wasHost=1;
 if(p.gd>0&&front&&kind!=='heavy'){dmg*=.25;part=Math.random()<.5?'la':'ra';if(kind==='kick')p.gd=0;pop(p.x,p.z,'Blocked','#c4b89c')}
 p.fh-=dmg;hurtPart(p,part,dmg/M*1.35);const tough=p.sgT>G.t&&kind!=='heavy'&&kind!=='kick';p.stag=tough?.03:B.s;if(!tough){p.sgT=G.t+2;p.wind=Math.min(p.wind||0,-.12)}p.kx=S*B.k;p.kz=C*B.k;p.sus=1;p.q=1;p.hit=0;if(part==='ll'||part==='rl')p.limp=Math.min(1,(p.limp||0)+.4);if(p.st==='fight'&&!(p.wind>.15)&&!(p.gdC>G.t)&&Math.random()<.3){p.gd=rnd(.45,.85);p.gdC=G.t+2.6}
 if(p.foe){p.hot=1;p.hpv=Math.min(p.hpv??3.2,3.2*Math.max(.05,p.fh/M));if(p.fh<=0)outPed(p,S*.5,C*.5);return}
 const first=!p.struck;p.struck=1;p.saw={x:P.x,z:P.z,b:P.inB,t:G.t};
 // friends step in, or get away
 if(first)for(const q of W.peds)if(q!==p&&!q.safe&&(q.lead===p||p.lead===q||p.grp&&q.grp===p.grp)&&hyp(q.x-p.x,q.z-p.z)<7){q.lead=null;if(Math.random()<(q.temper==='brave'?.95:q.temper==='coward'?.1:.45)){q.st='fight';q.t=14;q.wind=-.8;bark(q,pick(['Get off him!'.replace('him',p.fem?'her':'him'),'You want some too?','Leave my friend alone!']))}else{q.st='flee';q.t=5;q.then='call';q.fx=P.x;q.fz=P.z}}
 p.lead=null;
 if(p.fh<=0)return fallPed(p,a,kind,bar);
 if(p.fh<M*.42&&!p.fate){const r=Math.random();p.fate=r<.66?'run':r<.88?'fight':'drop'}
 const go=p.fate?p.fate!=='run':p.st==='fight'||Math.random()<({brave:1,caller:.5,filmer:.35,coward:.12}[p.temper]??.4);
 if(go){if(p.st!=='fight'){p.st='fight';p.wind=-.5;bark(p,pick(['You want to fight?','Oh, you picked the wrong one!','Come on then!','Big mistake!']))}else if(Math.random()<.3)bark(p,pick(OUCH[part]));p.t=16}
 else{const was=p.st;p.st='flee';p.adr=G.t+5;p.t=rnd(6,9);p.fx=P.x;p.fz=P.z;p.then=p.temper==='coward'?0:'call';if(was!=='flee'||Math.random()<.3)bark(p,p.fate?pick(['Enough! Stop!','Okay, you win!','Leave me alone!','Somebody help me!']):pick(OUCH[part]));if(p.fate&&!p.paid&&Math.random()<.4){p.paid=1;dropCash(p,15+(rnd(70)|0));bark(p,'Take my money! Just stop!')}}
 crime(first?.45:.25);watchFight(p)}
const dropCash=(p,n)=>W.drops.push({x:p.x+rnd(-.5,.5),z:p.z+rnd(-.5,.5),cash:n,t:40});
// out of health: most stagger away one last time, some go down, very few do not get up
function fallPed(p,a,kind,bar){const S=Math.sin(a),C=Math.cos(a);if(!p.last&&p.fate!=='drop'&&Math.random()<(p.fate==='fight'?.35:.6)){p.last=1;p.fate='run';p.fh=fightMax(p)*.07;p.st='flee';p.t=11;p.then=0;p.limp=1;p.fx=P.x;p.fz=P.z;bark(p,pick(['Please... no more...','I am done! I am done!','I need a doctor...']));return crime(.4)}
 p.fh=0;if(Math.random()<(bar?.34:kind==='heavy'||kind==='kick'?.12:.05)){outPed(p,S*.4,C*.4);addNoto(3);crime(1.1);scare(P.x,P.z,16);return}
 downPed(p,S*.9,C*.9,rnd(26,40));p.vy=0;p.kne=.55;p.ko=1;dropCash(p,10+(rnd(60)|0));crime(.6);scare(P.x,P.z,13)}
// a crowd forms around a fight: some film, some back away
function watchFight(p){for(const q of W.peds)if(q!==p&&!q.safe&&!q.foe&&!q.contact&&['walk','hang','host','watch'].includes(q.st)){const d=hyp(q.x-P.x,q.z-P.z);if(d>16||d<1.5||!clear(q.x,q.z,P.x,P.z))continue;q.face={x:P.x,z:P.z};q.q=1;if(d<5){q.st='flee';q.then=0;q.t=1.2;q.fx=P.x;q.fz=P.z}else if(q.st!=='host'&&q.st!=='hang'){q.st='watch';if(!(q.sayT>0)&&Math.random()<.35)bark(q,pick(['Fight!','Somebody stop them!','Whoa!','Did you see that?','Break it up!']))}}}
const HITS={jab:{w:.34,n:5,r:1.75,p:['h','h','t','la','ra']},hook:{w:.52,n:9,r:1.75,p:['h','h','t']},kick:{w:.6,n:10,r:2.1,p:['t','ll','rl']},push:{w:.3,n:2,r:1.6,p:['t']}};
function stepFight(p,dt,d){const b=p.inn;p.t-=dt;if(P.down||P.hidden||P.car&&d>5||p.t<=0||d>28){p.st=b?'in':'flee';p.then=p.t<=0?'call':0;p.t=3;p.sus=0;p.fx=P.x;p.fz=P.z;return}
 const legs=1-.45*Math.max(body(p).ll,body(p).rl),wounded=p.fh!==undefined&&p.fh<fightMax(p)*.42;p.gd=Math.max(0,(p.gd||0)-dt);p.hit=Math.max(0,(p.hit||0)-dt);p.kc=Math.max(0,(p.kc||0)-dt);
 const k=p.mvk||(p.mvk=pick(['jab','jab','jab','hook','kick','push'])),H=HITS[k];
 if(d>1.45)goTo(p,P.x,P.z,P.inB,(d>3?5:3.6)*legs,dt,1.15);else{// circle around, keep a little distance
  if((p.cT=(p.cT||0)-dt)<0){p.cT=rnd(.7,1.8);p.cir=pick([-1,0,0,1])*rnd(.7,1.2)}const a=Math.atan2(p.x-P.x,p.z-P.z),s=p.cir||0,o=d<.95?1.6:0;p.x+=(Math.cos(a)*s+Math.sin(a)*o)*dt;p.z+=(-Math.sin(a)*s+Math.cos(a)*o)*dt;resolve(p,.35);p.mv=s||o?.45:0;p.ph+=dt*5*(s||o?1:0)}
 p.a+=clamp(angDiff(Math.atan2(P.x-p.x,P.z-p.z),p.a),-10*dt,10*dt);
 p.wind=(p.wind||0)+dt*(d<1.9&&!(p.gd>0)?wounded?.85:1:0);if(d>2.6)p.wind=Math.min(p.wind,0);p.tell=p.wind>.05?k:0;
 if(p.wind>H.w){p.wind=-rnd(.1,.6);p.mvk=0;p.tell=0;if(k==='kick')p.kc=.36;else{p.hit=.24;p.fst=!p.fst}sfx.swing();if(d<H.r&&!P.car&&P.roll<=0){const pt=pick(H.p),w=1-.4*Math.max(body(p).la,body(p).ra);G.foeB=p;G.foeT=G.t;takeBlow(H.n*w*(p.big||1),pt,p,k==='push'?3.6:k==='kick'?2.4:1.1,k)}}}
// you are hit. a raised guard takes most of it, and raising it at the last moment throws them off balance
function takeBlow(n,part,p,push,k){if(P.inv>0&&!(P.softT>G.t)||P.roll>0||P.down)return;const a=Math.atan2(P.x-p.x,P.z-p.z);
 if(P.guard&&Math.abs(angDiff(a+Math.PI,P.a))<1.25){const late=G.t-P.gdT<.28;smack(.4);if(late){p.stag=.85;p.sgT=0;p.hrt=.5;p.rk='t';p.kx=-Math.sin(a)*2.6;p.kz=-Math.cos(a)*2.6;pop(P.x,P.z,'Perfect block','#a4d068');tip('parry','Raise your guard just before a punch lands and they lose their balance');return}n*=.2;part=Math.random()<.5?'la':'ra';push*=.5}
 else{smack(k==='jab'?.6:.9,part==='h');if(k==='push')P.stunT=Math.max(P.stunT,.35);if(part==='h'&&body(P).h>.35&&Math.random()<.5)bleed(P.x,1.6,P.z,Math.sin(a)*.5,Math.cos(a)*.5,2)}
 hurtPart(P,part,n/maxHp()*1.6);P.vx+=Math.sin(a)*push*1.6;P.vz+=Math.cos(a)*push*1.6;P.inv=0;P.softT=G.t+.4;if(!P.guard){G.red=Math.min(1,(G.red||0)+.25);G.redA=a+Math.PI}tip('guard','Hold right-click to block. Press R to kick, and hold click for a heavy punch');hurtPlayer(n,'You lost a fist fight',1)}
const softBlow=(n,p)=>{const a=Math.atan2(P.x-p.x,P.z-p.z);G.foeB=p;G.foeT=G.t;if(P.guard&&Math.abs(angDiff(a+Math.PI,P.a))<1.25){smack(.4);if(G.t-P.gdT<.28){p.stag=.9;p.hrt=.5;p.rk='t';pop(P.x,P.z,'Perfect block','#a4d068');return 0}hurtPart(P,Math.random()<.5?'la':'ra',.05);return n*.2}const q=pick(['h','h','t','t','la','ra','ll']);hurtPart(P,q,n/maxHp()*1.5);return n};
// pushes and pain wear off, for everyone
function stepHurt(p,dt){if(p.hrt>0)p.hrt-=dt;if(p.hbT>0)p.hbT-=dt;if(p.kx||p.kz){p.x+=p.kx*dt;p.z+=p.kz*dt;p.kx*=Math.exp(-dt*7);p.kz*=Math.exp(-dt*7);if(hyp(p.kx,p.kz)<.12)p.kx=p.kz=0;resolve(p,.35)}}
function stepFighter(dt){if(P.hrt>0)P.hrt-=dt;const ok=canFight(),g=ok&&mouse.r&&P.atk<=.12&&canGuard();if(g&&!P.guard)P.gdT=G.t;P.guard=g;if(ok&&mouse.down&&!g)P.hv=(P.hv||0)+dt;else{if(ok&&P.hv>.5&&!g){P.atk=0;landBlow('heavy',Math.atan2(mouse.wx-P.x,mouse.wz-P.z))}P.hv=0}
 P.chg=clamp(((P.hv||0)-.28)/.3,0,1);if(P.bd){const k=dt*(P.heal<0?.035:.006);for(const q of BP)P.bd[q]=Math.max(0,P.bd[q]-k)}
 for(const L of[W.cops,JL.on?JL.gd:[],JL.on?JL.inm:[]])for(const o of L)if(o.hrt>0||o.kx||o.hbT>0)stepHurt(o,dt);if(P.inBank)for(const o of P.inBank.guards)if(o.hrt>0)o.hrt-=dt}
function kick(){if(!canFight()||P.atk>0||P.guard)return;landBlow('kick',Math.atan2(mouse.wx-P.x,mouse.wz-P.z));P.cbN=-1}

/* ---- the body screen ---- */
const WORDS={h:['a sore jaw','a bloody nose','badly dazed'],t:['bruised ribs','cracked ribs','broken ribs'],la:['a sore left arm','a hurt left arm','a broken left arm'],ra:['a sore right arm','a hurt right arm','a broken right arm'],ll:['a sore left leg','a limp on the left','a broken left leg'],rl:['a sore right leg','a limp on the right','a broken right leg']};
function describe(o,me){const b=body(o),L=BP.filter(k=>b[k]>.1).sort((x,y)=>b[y]-b[x]).slice(0,2).map(k=>WORDS[k][b[k]>.68?2:b[k]>.36?1:0]),cap=s=>s[0].toUpperCase()+s.slice(1),hurt=L.length?cap(L.join(' and '))+'.':'';
 if(me){const h=P.hp/maxHp();return(hurt||'Not a scratch.')+(h<.25?' Get out of there!':P.guard?' Guard up.':h<.5?' Take care.':'')}
 const l=lifeOf(o),s=o.st;if(o.out)return'Not moving. Someone should call an ambulance.';if(s==='down'||o.down>0||o.ko)return'Knocked out cold.'+(hurt?' '+hurt:'');return(hurt||'Not hurt yet.')+' '+(s==='flee'?'Running away.':s==='call'?'Calling the police.':s==='hands'||s==='cower'?'Giving up.':l<.42?'Nearly finished.':s==='fight'?(o.gd>0?'Guard up.':'Angry.'):s==='film'?'Filming you.':'')}
const whoIs=o=>{const s=who_(o);return s[0].toUpperCase()+s.slice(1)},who_=o=>JL.on&&o.jail?'Inmate':o.guard||o.route?'Guard':W.cops.includes(o)?'Officer':o.role==='clerk'?'Shopkeeper':o.role==='sec'?'Security':(o.age>1?'Old ':o.big>1.04||o.fat>1?'Big ':o.temper==='brave'?'Tough ':'')+(o.age===0?'kid':o.fem?'woman':'man');
const partCol=v=>v<.08?'#7c9c58':v<.25?'#b0b04c':v<.45?'#e0a838':v<.7?'#d86c34':v<.92?'#b8321f':'#5c1712';
let bodyA=0;function drawBodies(dt){const x=ox,f=G.foeB,bd=P.bd,sore=bd&&BP.some(k=>bd[k]>.12),alive=f&&G.t-G.foeT<14&&(f.out||!f.gone)&&hyp((f.route?P.x:f.x)-P.x,(f.route?P.z:f.z)-P.z)<26;const on=!MG&&!P.car&&(alive||sore||P.guard);bodyA=clamp(bodyA+(on?.09:-.05),0,1);if(bodyA<=0){if(!alive)G.foeB=null;return}
 const w=alive?308:158,h=226,X=OW-w-24,Y=Math.round(OH*.36);x.save();x.globalAlpha=bodyA;const R=(a,b,c,d,e)=>{x.fillStyle=e;x.fillRect(Math.round(a),Math.round(b),Math.round(c),Math.round(d))};R(X-6,Y-6,w+12,h+12,'#0e0d0c');R(X-3,Y-3,w+6,h+6,'#6a6256');R(X,Y,w,h,'#211f1cf0');
 const fig=(o,cx,name,l,txt)=>{const b=body(o),t=G.t,u=4,B=(k,a,c,d,e)=>{const hot=o.rk===k&&o.hrt>0,q=hot&&Math.sin(t*40)>0?'#fff4dc':partCol(b[k]);R(cx+a*u,Y+32+c*u,d*u,e*u,'#0e0d0c');R(cx+a*u+1.5,Y+32+c*u+1.5,d*u-3,e*u-3,q);R(cx+a*u+1.5,Y+32+c*u+1.5,2,e*u-3,'#ffffff30')};
  // the figure faces you, so its left side is on your right
  B('h',-3,0,6,6);R(cx-u*1.6,Y+32+u*2.4,u*.8,u*.9,'#0e0d0c');R(cx+u*.8,Y+32+u*2.4,u*.8,u*.9,'#0e0d0c');B('t',-4,6.6,8,9.4);B('ra',-7,6.8,2.7,10);B('la',4.3,6.8,2.7,10);B('rl',-3.8,16.4,3.5,11);B('ll',.3,16.4,3.5,11);
  x.textAlign='center';x.textBaseline='alphabetic';x.font='22px "Jersey 15",monospace';x.fillStyle='#f0c040';x.fillText(name,cx,Y+21);R(cx-62,Y+148,124,9,'#0e0d0c');R(cx-60,Y+150,120*l,5,l<.3?'#d84c34':l<.6?'#e0a030':'#86b84e');x.font='17px "Jersey 15",monospace';x.fillStyle='#e8dcc0';const W_=txt.split(' ');let line='',y=Y+173;for(const q of W_){if(x.measureText(line+q).width>140){x.fillText(line,cx,y);line='';y+=15;if(y>Y+h-4)break}line+=q+' '}if(y<=Y+h-4)x.fillText(line,cx,y)};
 fig(P,X+79,'You',P.hp/maxHp(),describe(P,1));if(alive){R(X+153,Y+10,2,h-20,'#4c463c');fig(f,X+230,whoIs(f),lifeOf(f),describe(f))}x.restore()}
// a small bar over anyone you have hurt
function drawHurtBars(){for(const o of[...W.peds,...W.cops,...(JL.on?[...JL.inm,...JL.gd]:[])]){const f=G.foeB===o&&G.t-G.foeT<8;if(!(o.hbT>0||f)||o.st==='down'||o.down>0||o.out)continue;const d=hyp(o.x-P.x,o.z-P.z);if(d>30||(o.inn||null)!==(P.inB||null))continue;const q=scr(o.x,2.14*(o.big||1)+(o.y||0),o.z);if(!q[2])continue;const l=lifeOf(o),w=54;ox.globalAlpha=Math.min(1,f?1:o.hbT);ox.fillStyle='#0e0d0c';ox.fillRect(q[0]-w/2-2,q[1]-2,w+4,10);ox.fillStyle='#4a1a12';ox.fillRect(q[0]-w/2,q[1],w,6);ox.fillStyle=l<.3?'#d84c34':l<.6?'#e0a030':'#86b84e';ox.fillRect(q[0]-w/2,q[1],w*l,6);ox.globalAlpha=1;if(o.tell&&o.wind>.12){ox.fillStyle=o.tell==='jab'||o.tell==='push'?'#f0c040':'#e04838';ox.beginPath();ox.arc(q[0]+w/2+12,q[1]+3,5,0,TAU);ox.fill()}}
 if(P.chg>0){const X=eyes()?OW/2:mouse.x,Y=eyes()?OH/2:mouse.y;ringP(X,Y,22,P.chg,P.chg>=1?'#e04838':'#f0c040',5)}}
