// Eight more Full Auto levels. The first four move: a snowmobile, a tank, a plane in the air, a ship going down.
import * as THREE from 'three';
import {fbm,noise2,ridge,smooth,lerp,clamp,damp,hex,V3,M,TAU,GB} from '../util.js';
import {COL,Mover,Kit} from '../props.js';
import {env,scatter,DAY,SNOW,DES,URB,BLK,MER} from '../levels.js';
import {plan,cover} from './plan.js';
import {pickUp,Extra,group} from './ride.js';
import {Sled,sledMesh,RIDER,Chase,cine,bail,lift,Zip,tell,foeTank,crushable,big} from './ride2.js';
import {G1,K,U,GO,F,base,ring,wallRing} from './kit.js';
const R_=()=>Math.random();
// steps from one floor up to the next, walking toward -z. Solid all the way down, with a wall on each side
function steps(k,x,z0,y0,z1,y1,w,o={}){const n=Math.round((y1-y0)/.25),d=(z0-z1)/n,H=o.h||3;for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+1)/n;k.b(o.m||'steel',x,y0-.4,z0-d*(i+.5),w,y-y0+.4,d,0,o.col||G1(.22),{cover:0});k.b('paint',x,y-.03,z0-d*i-.03,w,.035,.05,0,[.6,.45,.05],{nc:1})}if(o.walls!==0)for(const s of[-1,1])for(let i=0;i<4;i++){const a=i/4,b=(i+1)/4,ya=lerp(y0,y1,a);k.b(o.wm||'paint',x+s*(w/2+.10),ya-.3,lerp(z0,z1,(a+b)/2),.2,H+.3+(y1-y0)/4,(z0-z1)/4,0,o.wc||[.6,.62,.58],{cover:0,noStand:1})}if(o.roof!==0)for(let i=0;i<4;i++)k.b(o.wm||'paint',x,lerp(y0,y1,(i+1)/4)+H-.15,lerp(z0,z1,(i+.5)/4),w+.4,.14,(z0-z1)/4+.05,0,o.wc||[.5,.52,.5],{cover:0,noStand:1});for(const s of[-1,1])if(o.rail!==0)k.rod('steel',V3(x+s*(w/2-.06),y0+1,z0),V3(x+s*(w/2-.06),y1+1,z1),.025,G1(.45),8)}
// ---- the inside of a big transport plane: floor at 0, 7.2 wide, tail at z 0, nose at z -58 ----
const PX=3.6,PH=3.8;
function plane(k,S,R,w){const c=[.23,.25,.24],d=[.13,.14,.14],ln=-58;w.indoor(-PX,ln,PX,0,PH);k.b('steel',0,-.22,ln/2,PX*2+.2,.22,-ln,0,G1(.15),{cover:0});for(let z=-1;z>ln;z-=1.45){k.b('paint',0,.0,z,PX*2,.012,.05,0,G1(.10),{nc:1});for(const x of[-2.6,-.9,.9,2.6])k.g('steel').cyl(.05,.05,.012,10,M(x,.008,z-.7),G1(.42))}for(const s of[-1,1])k.b('paint',s*.62,.002,ln/2,.07,.010,-ln,0,[.6,.46,.05],{nc:1});
 for(const s of[-1,1]){const gap=s>0?[-37.2,-35.4]:null,seg=(y,h,z0,z1,q={})=>{const parts=gap&&z0>gap[1]&&z1<gap[0]?[[z0,gap[1]],[gap[0],z1]]:gap&&z0<=gap[1]&&z1>=gap[0]?[]:[[z0,z1]];for(const[a,b]of parts)k.b('paint',s*(PX+.06),y,(a+b)/2,.12,h,Math.abs(a-b),0,c,{cover:0,...q})};
  seg(0,1.28,0,ln);seg(1.80,PH-1.80,0,ln);for(let z=0;z>ln;z-=2.9){seg(1.28,.52,z,Math.max(ln,z-2.35));const a=z-2.4,b=z-2.85,q=y=>[V3(s*(PX+.06),y,a),V3(s*(PX+.06),y,b)];if(b>ln&&!(gap&&a<gap[1]+.5&&b>gap[0]-.5)){const[p0,p1]=q(1.28),[p3,p2]=q(1.80);k.sheet('pane',p0,p1,p2,p3,[1,1,1]);k.b('paint',s*(PX-.02),1.24,(a+b)/2,.06,.05,.55,0,d,{nc:1});k.b('paint',s*(PX-.02),1.79,(a+b)/2,.06,.05,.55,0,d,{nc:1})}}
  for(let i=0;i<3;i++){const a=.35+i*.42;k.g('paint').box(.05,1.02,-ln,M(s*(PX-.10-i*.40-i*i*.10),PH-1.00+i*.42,ln/2,0,0,s*a),c.map(v=>v*(1.04+i*.07)))}
  for(let z=-.1;z>ln;z-=1.45){k.b('steel',s*(PX-.06),0,z,.13,PH-1.1,.10,0,d,{nc:1});for(let i=0;i<3;i++){const a=.35+i*.42;k.g('steel').box(.14,1.05,.10,M(s*(PX-.15-i*.40-i*i*.10),PH-1.02+i*.42,z,0,0,s*a),d)}}
  for(const[x,y,r,cc]of[[2.72,3.12,.05,[.10,.22,.34]],[2.86,3.00,.035,[.40,.08,.05]],[2.60,3.24,.045,G1(.35)]])k.rod('steel',V3(s*x,y,0),V3(s*x,y,ln),r,cc,8)}
 k.b('paint',0,PH,ln/2,PX*2,.10,-ln,0,c,{cover:0,noStand:1});for(let z=-3;z>-50;z-=6.5){k.b('steel',0,PH-.24,z,1.5,.08,.26,0,G1(.2),{nc:1});k.b('lit',0,PH-.255,z,1.3,.02,.16,0,[2.1,2.3,2.5],{nc:1});w.addLamp(0,PH-.5,z,{col:'#dfeaff',i:26,r:11})}
 // bulkheads with a door each, never in line with one another
 for(const[z,x]of[[-26,-1.7],[-44,1.7]]){const a=x-.7,b=x+.7;k.b('paint',(-PX+a)/2,0,z,a+PX,PH,.14,0,c,{cover:0});k.b('paint',(PX+b)/2,0,z,PX-b,PH,.14,0,c,{cover:0});k.b('paint',x,2.15,z,1.4,PH-2.15,.14,0,c,{cover:0,noStand:1});for(const e of[a,b])k.b('steel',e,0,z,.08,2.2,.22,0,[.55,.42,.05],{nc:1});k.b('steel',x,2.13,z,1.5,.08,.22,0,[.55,.42,.05],{nc:1});k.b('lit',x,2.5,z+.09,.4,.10,.03,0,[.2,2.2,.6],{nc:1})}
 // cockpit: glass all round and two men who never look back
 k.b('paint',0,0,-53.6,PX*2,1.0,.12,0,c,{cover:0});for(const s of[-1,1])k.b('paint',s*2.3,1.0,-53.6,2.6,PH-1,.12,0,c,{cover:0});k.b('paint',0,2.2,-53.6,2,PH-2.2,.12,0,c,{cover:0,noStand:1});k.sheet('pane',V3(-1,1,-53.6),V3(1,1,-53.6),V3(1,2.2,-53.6),V3(-1,2.2,-53.6),[1,1,1]);k.solid(0,1.6,-53.6,1,.6,.05,0,'metal',{see:1,cover:0,noStand:1});k.b('paint',0,0,-57.0,5.4,.85,1.4,0,G1(.07),{cover:0});for(let i=0;i<22;i++)k.b('lit',-2.2+(i%11)*.44,.86+(i>10?.10:0),-56.4-(i>10?.2:0),.09,.05,.05,0,R.pick([[.3,2.2,.7],[2.4,1.2,.2],[.3,1.4,2.4]]),{nc:1});for(const x of[-2.4,-.9,.9,2.4])k.b('paint',x,.85,-57.8,.12,2.2,.12,0,d,{nc:1});
 // what you see of it from outside
 const o=[.36,.39,.41],g=k.g('paint');g.lathe([[-61,4.55],[-5,4.55]].map(([z,r])=>[z,r]),36,M(0,1.55,0),o);g.lathe([[-70,.2],[-68.5,2.0],[-65.5,3.6],[-61,4.55]],36,M(0,1.55,0),o);g.lathe([[-5,4.55],[2,4.2],[14,1.6],[18,.5]],24,M(0,3.0,0),o);g.box(56,.7,6.2,M(0,6.0,-34),o,{ch:.2});for(const x of[-19,-11,11,19]){g.lathe([[-3.4,.75],[-2.8,1.15],[1.4,1.05],[2.6,.5]],20,M(x,4.6,-38.5),o.map(v=>v*.8));k.g('steel').cyl(.85,.85,.05,20,M(x,4.6,-41.95,0,Math.PI/2),G1(.05))}g.box(.7,10,5.4,M(0,10.5,13,0,.35),o,{ch:.1});g.box(19,.45,3.6,M(0,15.4,15),o,{ch:.1})}
// ---- a palm tree, bent by the wind ----
export function palms(k,L){for(const[x,z,h,s]of L){const y=k.gy(x,z)-.1,a=x*3.1+z,lx=Math.sin(a)*.22*h,lz=Math.cos(a)*.22*h;let p=V3(x,y,z);for(let i=1;i<=6;i++){const t=i/6,q=V3(x+lx*t*t,y+h*t,z+lz*t*t);k.rod('bark',p,q,lerp(.20,.12,t)*s,G1(.85-.1*(i%2)),9);p=q}k.solid(x+lx*.1,y+h*.3,z+lz*.1,.17,h*.3,.17,0,'wood',{noStand:1,cover:0});const g=k.g('plain'),n=13;for(let i=0;i<n;i++){const b=i/n*TAU+a,L2=(2.5+Math.sin(i*2.3)*.5)*s,up=.55+Math.sin(i*1.7)*.35,dr=c=>V3(p.x+Math.cos(b)*L2*c,p.y+up*Math.sin(c*2.2)*1.0-c*c*1.55*s,p.z+Math.sin(b)*L2*c),sx=-Math.sin(b),sz=Math.cos(b),cc=[.10+R_()*.03,.20+R_()*.05,.045];let q0=dr(0),w0=.06;for(let j=1;j<=5;j++){const q1=dr(j/5),w1=j<5?.36*s*Math.sin(j/5*2.6+.3):.02;for(const e of[-1,1]){const A=q0.clone(),B=q1.clone(),C=V3(q1.x+sx*w1*e,q1.y-w1*.5,q1.z+sz*w1*e),D=V3(q0.x+sx*w0*e,q0.y-w0*.5,q0.z+sz*w0*e),cl=cc.map(v=>v*(e>0?1:.8));g.quad(A,B,C,D,cl);g.quad(D,C,B,A,cl.map(v=>v*.7))}q0=q1;w0=w1}}}}
const cash=(k,x,y,z,n=5)=>{for(let i=0;i<n;i++)k.b('plain',x+(i%3-1)*.19,y+(i/3|0)*.06,z+((i*7)%2)*.10-.05,.17,.055,.08,(i%2-.5)*.16,[.16,.27,.15],{nc:1})};

export const NEW=[
// ================================================================ snowmobile, and then the mountain
base({id:'fa_sled',ease:.6,name:'Whiteline',place:'Mount Korvat',task:'Escape by snowmobile',light:'Morning, clear',brief:'You found the missile plans in a mountain camp. Now steal a snowmobile, ride down through the trees and shoot the men who come after you. The snow above you does not look safe.',seed:341,par:230,heads:3,forest:0,ammo:2,sup:'vz9',
 env:env.snow({az:155,el:21,sun:'#ffe9cf',sunI:3.4,cov:.25,zen:'#4c78ad',hor:'#c4d3df',fogCol:'#c3d0db',fog:.0021,exp:.74,amb:.8,glowK:1}),uniform:SNOW,ground:{base:'snow',alt:'snow',slope:'rock',road:'snow',rockTint:'#aab0b8'},player:{x:-8,z:62,yaw:-.1},rect:[-19,-9,19,66],guns:['vz9','kr5'],
 height:x=>smooth(15,60,Math.abs(x))*24+smooth(50,200,Math.abs(x))*70+Math.sin(Math.abs(x)*.3)*smooth(15,30,Math.abs(x))*1.2,
 talk:[[1.5,'Rook: You have the plans? Good. There is a snowmobile at the bottom of the camp.'],[7.5,'They think you are still in the hut. Go around them, or go quietly.'],[13,'Rook: And listen. There is a lot of fresh snow up there. No big noises, please.']],
 build(k,S,R,w){const T=S.G.run,PER=240,sc=S.scroller({period:PER,bump:1,acc:7,snag:.85});const obs=[];let z=36;while(z<196){const n=R()<.35?2:1;let x0=99;for(let i=0;i<n;i++){let x=R.range(-10.5,10.5);if(Math.abs(x-x0)<5)x=x0>0?x0-9:x0+9;x0=x;const q=R();obs.push(q<.62?{x,z:z+i*2,r:.55,k:'tree',kd:R.pick(['fir','fir','pine','dead']),s:R.range(.55,.85)}:{x,z:z+i*2,r:1.0,h:1.2,k:'rock',s:R.range(.9,1.2)})}z+=R.range(11,16)}for(const[x,z]of[[-4,60],[5.5,112],[-1,168]]){for(let i=obs.length-1;i>=0;i--)if(Math.hypot(obs[i].x-x,(obs[i].z-z)*.5)<4.6)obs.splice(i,1);obs.push({x,z,k:'ramp',r:0})}
  const copies=f=>{for(let n=-2;n<=0;n++)f(n*PER)};
  sc.strip(q=>{const tr=[];for(let i=0;i<150;i++){const s=R()<.5?-1:1,x=s*(14.5+R()*R()*60),z=R()*PER,kd=R.pick(['fir','fir','fir','pine']),sz=R.range(.7,1.3),ry=R()*6;for(let n=-2;n<=1;n++)if(n<1||z<110)tr.push({x,z:z+n*PER,kind:kd,s:sz,ry})}S.trees(tr);const rk=[];for(let i=0;i<14;i++){const s=R()<.5?-1:1,x=s*R.range(14,30),z=R()*PER,sz=R.range(1,2.4);for(let n=-2;n<=0;n++)rk.push({x,z:z+n*PER,s:sz})}S.rocks(rk);copies(o=>{for(let z=0;z<PER;z+=30)for(const s of[-1,1]){q.rod('planks',V3(s*13.2,0,o+z),V3(s*13.2,1.5,o+z),.035,s<0?[.6,.08,.05]:[.9,.42,.05],6);q.b('cloth',s*13.2+.16,1.15,o+z,.32,.30,.02,0,s<0?[.7,.07,.05]:[.95,.45,.05],{nc:1})}for(let z=20;z<PER;z+=80){for(const s of[-1,1])q.rod('steel',V3(24,0,o+z),V3(24+s*.0,9,o+z),.18,G1(.4),10);q.b('steel',24,8.8,o+z,4,.2,.3,0,G1(.35),{nc:1})}for(const s of[-1.7,1.7])q.rod('plain',V3(24+s,8.9,o),V3(24+s,8.9,o+PER),.03,G1(.05),4)})});
  // the things you must steer round stay out of sight until you are riding
  const n0=sc.g.children.length;sc.strip(q=>{const tr=[],rk=[];copies(o=>{for(const b of obs){if(b.k==='tree')tr.push({x:b.x,z:b.z+o,kind:b.kd,s:b.s,ry:b.x});else if(b.k==='rock')rk.push({x:b.x,z:b.z+o,s:b.s});else{const g=q.g('snow'),W=1.9,P=(x,y,z)=>V3(b.x+x,y,b.z+o+z),c=[.95,.97,1.02];g.quad(P(-W,0,2.6),P(W,0,2.6),P(W,1.15,-1.6),P(-W,1.15,-1.6),c);g.quad(P(W,0,-1.7),P(-W,0,-1.7),P(-W,1.15,-1.6),P(W,1.15,-1.6),c.map(v=>v*.6));for(const s of[-1,1]){const t=[P(s*W,0,2.6),P(s*W,1.15,-1.6),P(s*W,0,-1.7)];g.quad(...(s>0?[t[0],t[2],t[1],t[1].clone()]:[t[2],t[0],t[1],t[1].clone()]),c.map(v=>v*.8));q.b('cloth',b.x+s*1.9,.2,b.z+o-1.6,.10,1.6,.10,0,[.9,.35,.03],{nc:1})}}}});S.trees(tr);S.rocks(rk)});const hid=sc.g.children.slice(n0);for(const m of hid)m.visible=false;
  sc.camp(q=>{q.hut(-12,50,.5,{lit:.8,litK:3});q.hut(12,56,-.6,{lit:.8,litK:3});q.hut(-12.5,24,1.5,{lit:.8,litK:3});q.hut(12.5,28,-1.4,{lit:.8,litK:3});q.net(-6,37,.1);q.camp(1,40);for(const[x,z,r]of[[-3,54,.1],[6,46,-.2],[-5,30,.3],[5,22,0],[-4,13,-.1]])q.bags(x,z,r,3.2,4,{col:hex('#9aa0a4',1.8)});for(const[x,z]of[[7,38],[8.1,37.5],[-8,42],[-9,18],[3,32],[8,14],[-6.8,8]])q.crate(x,z,R()*3,1.05);for(const[x,z]of[[-11,36],[11,18]])q.barrel(x,z,COL.rust);q.tower(-14,8,.2,{h:5});q.fence([[-18,65],[-4,65]],{h:2});q.fence([[4,65],[18,65]],{h:2})});
  for(const[x,z,r]of[[-3.2,.6,2.7],[3.4,1.4,3.5]]){const m=new Mover(w,q=>sledMesh(q,[.10,.14,.20]),{x,z,ry:r,y:0});m.o={};m.hp=9;S.keep=[...(S.keep||[]),m]}
  S.ammo(-6.4,58);S.ammo(9,32);S.find('armor',9.6,49);S.find('nade',-9.6,31);S.find('med',-10,14);S.troop('guard',-1.2,41.4,{ry:Math.PI,pose:'smoke'});S.troop('guard',2.2,38.8,{ry:-.6,pose:'smoke'});S.walk(9,42);S.walk(-9,28);S.walk(4,17);S.troop('guard',2.2,7,{ry:.1,sweep:1});
  const m=new Mover(w,q=>sledMesh(q),{x:0,z:-2,ry:Math.PI,y:0});m.o={};
  S.use(0,1.4,{tag:'sled',label:'Climb onto the snowmobile',time:.9,h:.8,fn:()=>{const G=S.G;cine(G,()=>{T.rect=[-40,-80,40,140];T.flags.drive=1;T.rq=[];for(const h of hid)h.visible=true;for(const q of S.keep){q.g.visible=false;for(const c of q.cols){c.off=true;c.top=c.bot=-999}}T.sled=new Sled(T,{m,sc,v:27,obs,w:11.6});for(const a of G.hostiles())a.lost=1})}});
  T.drive=()=>new Chase(T,[{wait:6,say:'Rook: Two riders behind you! Look back and shoot.',cars:[RIDER({x:-5,z:11}),RIDER({x:5,z:15})]},{wait:6,say:'These two want to get in front of you. Watch both sides.',cars:[RIDER({x:-5.5,z:-13,ahead:1}),RIDER({x:6,z:-18,ahead:1})]},{wait:7,say:'Rook: Three more, coming fast! Use the jumps.',cars:[RIDER({x:-7,z:10}),RIDER({x:7,z:14}),RIDER({x:0,z:-16,ahead:1})]}],()=>{const G=S.G;T.radio('Rook: Do you hear that? That is not an engine.');G.after(3.5,()=>{T.radio('Avalanche! Hold W and do not hit anything!');T.sled.avalanche(26,()=>{T.radio('Rook: You outran a mountain. I have no words.');G.after(3,()=>{T.flags.safe=1})})})})},
 waves:[{id:'b',flag:'drive',wait:1,say:'Rook: Steer with A and D. W is faster. Go, go!',fn:(G,T)=>T.drive()}],seq:1,goals:[U('Get to the red snowmobile','sled'),F('Stop the riders','chase'),F('Outrun the avalanche','safe')],lines:['Rook: Two riders behind you! Look back and shoot.','These two want to get in front of you. Watch both sides.','Rook: Three more, coming fast! Use the jumps.','Rook: Do you hear that? That is not an engine.','Avalanche! Hold W and do not hit anything!','Rook: You outran a mountain. I have no words.','Rook: Mind the trees! Steer with A and D.']}),
// ================================================================ a battle tank in a small town
base({id:'fa_tank',ease:.42,name:'Heavy Metal',place:'Town of Darrow',task:'Drive a tank',light:'Afternoon, smoke',brief:'They took the town of Darrow with four tanks. You have one, and it is better. Drive down the main street, blow up their armour and bring down the radio mast.',seed:342,par:260,heads:2,ammo:3,noNade:0,
 env:env.overcast({exp:1.12,cov:.7,sunI:2.6,el:34,az:215,fog:.0032}),uniform:DAY,ground:{base:'dirt',alt:'gravel',road:'asphalt',altAmt:.5},player:{x:0,z:22,yaw:0},rect:[-34,-252,34,34],guns:['lm6'],start:{type:'tank',at:[0,22,0]},
 height:(x,z)=>fbm(x*.012,z*.012,3,6)*.8*smooth(16,30,Math.abs(x))+smooth(60,240,Math.abs(x))*30,roads:[{p:[[0,300],[0,-400]],w:8},{p:[[-300,-104],[300,-104]],w:7},{p:[[-300,-188],[300,-188]],w:6}],pads:[],
 talk:[[1,'Rook: I always wanted to see you in one of these.'],[5,'Main street, straight ahead. Four enemy tanks are driving around between here and the square.'],[11.5,'It takes two hits to kill a tank. Keep moving, and do not let them hit you twice.'],[18,'Rook: Oh, and the parked cars? Drive over them. Nobody is coming back for those.']],
 build(k,S,R,w){const T=S.G.run;let i=0;const cs=[[1,.92,.8],[.9,.95,1],[1,.85,.74],[.95,1,.92],[1,1,1]];for(const s of[-1,1])for(let z=2;z>-240;){const W=R.range(11,17),D=R.range(9,12);if(Math.abs(z-W/2+104)<W/2+6||Math.abs(z-W/2+188)<W/2+6){z-=5;continue}const h=1+(R()*3|0);k.building(s*(12.5+D/2),z-W/2,s>0?-Math.PI/2:Math.PI/2,{w:W,d:D,floors:h,wall:R.pick(['plaster','brick','plaster']),col:cs[i++%5],lit:.12,litK:1.5});if(R()<.4)k.rubble(s*(11.5),z-W-.8,2.2,10,'brick');z-=W+R.range(1.5,5)}
  for(let z=-10;z>-240;z-=26)k.street((z/26|0)%2?-8.6:8.6,z,(z/26|0)%2?1.57:-1.57,{on:0,h:6});
  for(const[x,z,r,q]of[[-5.6,-6,.05,'sedan'],[5.8,-24,3.1,'van'],[-5.4,-38,.1,'suv'],[5.6,-52,2.9,'sedan'],[2.6,-78,1.4,'sedan'],[5.4,-122,3.2,'suv'],[-5.7,-136,0,'sedan'],[-1.8,-150,1.7,'suv'],[-5.4,-204,3,'van']])crushable(T,q,x,z,r,{col:R.pick([COL.rust,COL.blue,COL.white,COL.teal,COL.grey,COL.sand])});
  for(const[x,z,r]of[[4.4,-34,.2],[-4.2,-58,-.2],[-4.6,-112,.1],[4,-140,-.1],[-4,-176,.2],[4.6,-216,0],[-4.4,-218,0]])k.bags(x,z,r,4.4,4);for(const[x,z]of[[-7,-20],[7,-44],[-7,-72],[7,-96],[-7.4,-126],[7,-152],[-7,-196]]){k.crate(x,z,R()*3,1.1);k.crate(x+.3,z-1.3,R()*3,1)}for(const[x,z]of[[6.8,-64],[-6.8,-100],[7,-130],[-7,-160],[6.4,-206],[-3,-232]])S.boomer(x,z);k.smokes.push({x:-20,y:6,z:-70,s:2.6,a:.4},{x:22,y:5,z:-140,s:3,a:.4},{x:-24,y:4,z:-210,s:3,a:.45});
  foeTank(S,-4.7,-86,.12);foeTank(S,17,-104,-Math.PI/2+.2,{see:75,wx:34,wz:44});foeTank(S,4.8,-172,-.12);foeTank(S,-4.7,-222,.12,{hp:560});
  // the mast on the square. One good hit at its feet and it falls across the road
  {const g=new THREE.Group(),kk=new Kit(w,[]),h=34;for(const a of[-1,1])for(const b of[-1,1])kk.rod('steel',V3(a*1.5,0,b*1.5),V3(a*.25,h,b*.25),.09,a>0?[.62,.10,.05]:G1(.8),7);for(let i=0;i<11;i++){const t=i/11,u=(i+1)/11,e=q=>lerp(1.5,.25,q),c=i%2?[.62,.10,.05]:G1(.8);for(const[a,b,p,q]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){kk.rod('steel',V3(a*e(t),h*t,b*e(t)),V3(p*e(u),h*u,q*e(u)),.04,c,5);kk.rod('steel',V3(a*e(t),h*t,b*e(t)),V3(p*e(t),h*t,q*e(t)),.04,c,5)}}for(const y of[22,27])kk.g('paint').cyl(1.1,1.1,.3,20,M(.9,y,.6,.6,Math.PI/2),G1(.75));kk.finish(g);g.position.set(0,w.height(0,-240),-240);w.scene.add(g);const y=g.position.y;for(const s of[-1,1])k.b('concrete',s*3,y-.2,-240,1.4,1.2,4,0,G1(.7));const col=w.addCollider({x:0,y:y+2,z:-240,hx:1.6,hy:2.4,hz:1.6,ry:0,mat:'metal'});const it=T.item({type:'boom',blast:1,tag:'mast',x:0,y:y+1.5,z:-240,hp:200});it.hit=n=>{if(it.done||n<100)return;it.done=1;S.G.shake=.6;S.G.note('Mast is falling',1);S.G.au.play('fall',{o:'hard',v:1,r:.4});let a=0,v=.02;T.things.push(dt=>{v+=a*1.1*dt+.05*dt;a+=v*dt;g.rotation.x=Math.min(1.50,a);if(a>=1.5){S.G.shake=1;S.G.au.boom(40,0);for(let i=0;i<30;i++)S.G.fx.puff(V3((R_()-.5)*3,y+.4,-240+i*1.1),[(R_()-.5)*2,1,0],'dirt',1.6);T.flags.mast=1;return false}})}}
  for(const[x,z]of[[-4.6,-32],[5,-36],[8.6,-58],[-8.4,-62],[4.2,-70],[-8.6,-108],[-4.4,-114],[8.4,-118],[4,-142],[-8.2,-146],[8.6,-160],[-4,-178],[8.4,-184],[-8.4,-200],[4.4,-218],[2.2,-220],[0,-228]])S.troop('guard',x,z,{ry:0,sweep:1});for(const[x,z]of[[3.4,-36.5],[-3.4,-60.5],[3.4,-142],[-3.6,-178.5]])S.troop('mg',x,z,{ry:0,hold:1});for(const[x,z]of[[-9,-150],[9,-150],[-9,-170],[9,-176],[-9.4,-206],[9.4,-206]])S.troop('guard',x,z,{w:1});
  S.trees(scatter(R,130,[-220,-400,220,120],(x,z)=>Math.abs(x)>40,['oak','oak','fir'],[.8,1.2]))},
 waves:[{id:'a',z:-30,say:'Men with rifles in the street. Your machine gun is on the left mouse button.'},{id:'c',z:-62,say:'Tank ahead, middle of the road! Hit it before it turns.'},{id:1,z:-128,say:'Rook: They are running out of the side streets!'},{id:'d',z:-196,say:'There is the mast. Put a shell into its feet.'}],seq:1,goals:[{t:'Destroy the four tanks',type:'blast',tag:'armor'},{t:'Bring down the radio mast',type:'blast',tag:'mast'}]}),
// ================================================================ a fight inside a plane, and a long way down
base({id:'fa_plane',ease:.85,name:'High Cargo',place:'4,000 m above the coast',task:'Steal the codes, then jump',light:'Morning, in the air',brief:'You hid in a crate on their cargo plane. Fight your way to the front, copy the launch codes, open the ramp at the back and jump with the parachute.',seed:343,par:240,heads:4,navY:0,dim:1,forest:0,sup:'vz9',quiet:16,quietK:.6,scroll:1,nades:2,
 env:env.morning({az:70,el:26,fog:.0007,fogY:-300,fogK:.03,exp:1.0,cov:.5}),uniform:URB,ground:{base:'grass',alt:'dirt',road:'dirt'},player:{x:-2.6,z:-3.4,yaw:-.3},rect:[-PX,-53.2,PX,3.6],guns:['vz9','as12'],height:(x,z)=>-300+fbm(x*.006,z*.006,4,5)*4,
 talk:[[1.2,'You are in the air, and nobody opened the crate. So far, so good.'],[6.5,'The launch codes are on a computer behind the cockpit. Copy them before they land.'],[12.5,'Rook: There is a parachute on your back. Please check that it is a parachute.']],
 build(k,S,R,w){const T=S.G.run,G=S.G;k.gy=()=>0;const sc=S.scroller({period:240,low:-60});sc.v=sc.want=75;plane(k,S,R,w);
  sc.strip(q=>{const tr=[];for(let i=0;i<150;i++){const x=(R()-.5)*300,z=R()*240;if(Math.abs(x)<20&&R()<.8)continue;const kd=R.pick(['oak','fir','oak','pine']),s=R.range(.9,1.5);for(let n=-2;n<=1;n++)tr.push({x,z:z+n*240,kind:kd,s})}S.trees(tr);for(let n=-1;n<=1;n++)for(const[x,z,r]of[[-60,40,.4],[70,150,1.2],[-90,190,.1]])q.building(x,z+n*240,r,{w:12,d:9,floors:1,wall:'planks',col:[1,.5,.4]})});
  // what they are carrying
  const pal=(x,z,n)=>{k.b('steel',x,0,z,2.1,.10,2.3,0,G1(.4),{cover:0});for(const[a,b]of[[-.52,-.55],[.52,-.55],[-.52,.55],[.52,.55]])k.crate(x+a,z+b,0,1.02,{y:.10});if(n)k.crate(x-.3,z+.3,.05,1,{y:1.12});for(const s of[-1,1])k.rod('cloth',V3(x+s*1.06,.1,z-1.1),V3(x+s*1.06,1.15,z+1.1),.012,[.6,.42,.05],4)};
  pal(-1.9,-8.6,1);pal(2.1,-13.6,0);k.jeep(-1.9,-17.6,0,{col:COL.olive,y:0});pal(2.2,-21,1);S.boomer(-3.0,-22.6,0);S.boomer(3.0,-5.2,0);k.crate(-3.0,-2.2,.1,1.1,{y:0});k.crate(3,-2.0,.1,1,{y:0});
  for(const s of[-1,1])for(let z=-28;z>-43;z-=2.4){if(s>0&&z<-34&&z>-39)continue;k.b('cloth',s*3.15,.42,z,.62,.07,1.9,0,[.42,.10,.07],{nc:1});k.b('cloth',s*3.44,.5,z,.07,.75,1.9,0,[.38,.09,.06],{nc:1});k.solid(s*3.2,.35,z,.34,.35,.95,0,'cloth',{cover:0})}pal(0,-31.6,0);pal(-.6,-39.4,0);
  k.b('paint',-2.9,0,-47,.8,.78,2.6,0,G1(.2),{cover:1});k.prop('laptop',-2.9,.78,-46.4,1.57,.95);k.prop('radio',-2.9,.78,-47.6,1.57,1);k.b('paint',2.9,0,-48.6,.9,2.0,2.4,0,G1(.10),{cover:0});for(let i=0;i<24;i++)k.b('lit',2.44,.4+(i%6)*.26,-47.7-(i/6|0)*.5,.02,.05,.12,0,R.pick([[.2,2,.5],[2.2,1.1,.2],[.2,1,2.2]]),{nc:1});k.prop('chairp',-1.9,0,-46.6,1.6,.95);
  S.ammo(3.0,-9.4,0);S.ammo(-2.9,-41.4,0);S.find('armor',3.1,-24.4,0);S.find('med',3.0,-28.2,.5);S.find('nade',-3.1,-50.6,0);
  const men=[[-1.4,-56],[1.4,-56]].map(([x,z],i)=>new Extra(G,{matrixWorld:new THREE.Matrix4()},{x,y:.25,z,ry:Math.PI,pose:'drive',seed:i*3+2}));T.things.push(dt=>{if(T.flags.jumped)return;for(const m of men)m.update(dt)});
  S.troop('guard',.4,-12.4,{ry:Math.PI,pose:'smoke'});S.troop('guard',1.0,-18.2,{ry:.6,sweep:1});S.troop('guard',-.4,-24.2,{ry:2.6});S.troop('guard',1.4,-30,{ry:.3,sweep:1});S.troop('guard',-2.0,-34,{ry:1.4,pose:'smoke'});S.troop('guard',1.6,-36.6,{ry:-1.2});S.troop('guard',2.2,-41,{ry:.4,sweep:1});S.troop('officer',-1.0,-49.4,{ry:.4,hold:1});S.troop('guard',1.2,-47,{ry:.2});
  for(const[x,z,t]of[[-1.7,-28,'guard'],[-.6,-24.6,'guard'],[2.0,-9.6,'guard'],[.2,-15.4,'mg'],[2.9,-17.4,'guard'],[-2.6,-13,'guard'],[.4,-6,'guard']])S.troop(t,x,z,{w:1,...(t==='mg'?{hold:1,ry:Math.PI}:{})});
  S.use(-2.35,-46.4,{tag:'codes',label:'Copy the launch codes',time:2.2,y:0,h:.9});S.use(2.95,-1.6,{tag:'ramp',label:'Pull the ramp lever',time:1.1,y:0,h:1.1,fn:()=>{T.flags.ramp=1}});k.b('paint',3.4,.85,-1.6,.14,.5,.36,0,[.55,.10,.05],{nc:1});k.b('lit',3.32,1.38,-1.6,.03,.06,.2,0,[2.6,1.2,.2],{nc:1});
  // the ramp
  const rp=group(G,(q,B)=>{B('paint',PX*2,PH+.35,.18,0,(PH+.35)/2,0,[.21,.23,.22]);for(let i=0;i<9;i++)B('steel',PX*2-.3,.09,.08,0,.3+i*.44,-.12,[.13,.14,.14]);for(const s of[-1,1])B('steel',.14,PH,.12,s*2.4,PH/2,-.12,[.13,.14,.14])});rp.rotation.x=.10;const rc=w.addCollider({x:0,y:PH/2,z:.1,hx:PX,hy:PH/2+.3,hz:.12,ry:0,mat:'metal',noStand:1});k.b('steel',0,-.25,2.1,PX*2,.10,4.4,0,G1(.15),{cover:0,nc:0});
  T.things.push(dt=>{if(!T.flags.ramp)return;const t=T.rmp=(T.rmp||0)+dt;if(!T.rs){T.rs=1;G.au.play('whoosh',{v:1,r:.6});G.shake=.5}const q=smooth(.2,2.8,t);rp.rotation.x=lerp(.10,1.72,q);G.au.engine('motor',.5,1.1,2600);if(q>.5&&!rc.off){rc.off=true;rc.top=rc.bot=-999}T.air=q*30;G.shake=Math.max(G.shake,.05*q);if(!T.ride&&q>.4){G.pl.vz+=1.6*q*dt;if(R_()<.5)G.fx.p({x:(R_()-.5)*6,y:.4+R_()*3,z:-14*R_(),vz:16,vx:0,vy:0,s:.03,a:.4,l:.5,c:G1(.8),dr:0,w:0})}if(q>=1&&!T.ride&&!G.over){const p=G.pl.p;big(p.z>-3.4?'Space':'',p.z>-3.4?'Jump':'Run to the ramp and jump');if(p.z>2.2||p.z>-3&&G.keys.Space){bail(T,{land:[0,120,60]});for(const a of G.hostiles()){a.gone=true;a.s.group.visible=false;if(a.s.gun)a.s.gun.visible=false}return false}}});
  // a door goes in the middle of the plane
  const dg=group(G,(q,B)=>{B('paint',.10,PH-.3,1.8,0,(PH-.3)/2,0,[.26,.28,.27]);B('steel',.05,.4,.06,-.07,1.2,.6,[.7,.55,.1]);B('paint',.02,.5,.9,-.06,1.6,0,[.6,.08,.05])});dg.position.set(PX+.04,0,-36.3);const dc=w.addCollider({x:PX+.06,y:PH/2,z:-36.3,hx:.08,hy:PH/2,hz:.95,ry:0,mat:'metal',noStand:1});let pull=0;T.blow=()=>{G.shake=1;G.au.boom(14,.5);G.au.play('whoosh',{v:1,r:.5});pull=6.5;let v=0;T.things.push(dt=>{v+=60*dt;dg.position.x+=v*dt;dg.position.z+=v*.8*dt;dg.rotation.y+=5*dt;dg.rotation.z+=3*dt;if(dg.position.x>90){dg.visible=false;return false}});for(const a of G.actors)if(!a.dead&&!a.gone&&Math.abs(a.p.z+36.3)<4.2&&a.p.x>-.5){a.hp=0;a.die(V3(9,1.5,1),a.p.clone().setY(1.2),{blast:1});G.stat.kills++}for(let i=0;i<30;i++)G.fx.p({x:(R_()-.5)*5,y:R_()*2.5,z:-36+(R_()-.5)*10,vx:8+R_()*6,vy:1,vz:2,s:.10,a:.9,l:1.2,c:G1(.8),dr:.2,w:0,vr:6})};
  T.things.push(dt=>{const t=G.time;if(!T.ride&&!T.flags.jumped){G.au.engine('rotor',.10,.55,420);const roll=noise2(t*.23,3,2)*.05+(pull>0?.05:0);T.sh=e=>{e.z+=roll;e.x+=noise2(t*.31,9,2)*.012}}if(pull>0){pull-=dt;const p=G.pl,k=clamp(pull/2);if(!T.ride&&Math.abs(p.p.z+36.3)<12){const dx=PX-p.p.x,dz=-36.3-p.p.z,l=Math.hypot(dx,dz)||1,f=26*k/(1+l*.35);p.vx+=dx/l*f*dt;p.vz+=dz/l*f*dt}T.air=30*k;G.shake=Math.max(G.shake,.18*k);if(R_()<.7)G.fx.p({x:(R_()-.5)*6,y:.3+R_()*3,z:-36.3+(R_()-.5)*16,vx:12,vy:0,vz:0,s:.025,a:.5,l:.5,c:G1(.8),dr:0,w:0})}else if(!T.ride&&!T.flags.ramp)T.air=0;
   // clouds slide past underneath
   if((T.cl=(T.cl||0)-dt)<=0&&!T.flags.jumped){T.cl=.12;const l=G.fx.light;G.fx.p({x:(R_()-.5)*180,y:-30-R_()*70,z:-150,vx:0,vy:0,vz:75,s:9+R_()*9,gr:.4,a:.35,l:4.5,c:[.95*l.r,.97*l.g,l.b],dr:0,w:0})}});
  dc.onHit=()=>{}},
 waves:[{id:'a',z:-9,say:'One of them is right in front of you, looking the other way.'},{id:'d',z:-33.4,wait:1.2,say:'Watch out! The side door is breaking!',fn:(G,T)=>T.blow()},{id:'o',z:-45,say:'That is the radio room. The computer is on your left.'},{id:1,goal:0,say:'You have them. Now everyone on that plane wants you. Back to the ramp!'},{id:'e',flag:'jumped',say:'Rook: It is a parachute! Good. I was only half sure.'}],seq:1,goals:[U('Copy the launch codes','codes'),U('Open the ramp at the back','ramp'),F('Jump out of the plane','jumped'),F('Land with the parachute','landed')],lines:[]}),
// ================================================================ a ship on its way to the bottom
base({id:'fa_sink',ease:.8,name:'Going Down',place:'The Astrid, North Sea',task:'Get off the sinking ship',light:'Night, lamps failing',brief:'Somebody put a hole in the Astrid while you were in the engine room. The water is rising. Get up through three decks, take the captain\'s log and reach the lifeboat.',seed:344,par:260,heads:4,night:1,dim:1,vis:.8,forest:0,sup:0,quiet:16,
 env:env.storm({rain:.6,wet:1,exp:2.1,fog:.004,thunder:0}),uniform:MER,ground:{base:'dirt',alt:'dirt',road:'dirt'},player:{x:0,z:-3,yaw:0},rect:[-10,-107,10,0],guns:['vz9','as12'],height:()=>-16,splat:()=>[0,0,0,0],
 navH:(x,z)=>z>-20.4?-6:z>-26.4?lerp(-6,-3,(-20.4-z)/6):z>-47.4?-3:z>-53.4?lerp(-3,0,(-47.4-z)/6):z>-74.4?0:z>-80.4?lerp(0,3,(-74.4-z)/6):3,
 talk:[[1.2,'That was an explosion. A big one, under the water line.'],[6,'The water is coming in behind you. Go up, and do not stop for long.'],[12,'Rook: I am five minutes out with a boat hook and a bad feeling.']],
 build(k,S,R,w){const T=S.G.run,G=S.G,H=this.navH;k.gy=H;const wa=w.addWater(-6.4,{col:'#16262a'});const pt=[.80,.82,.76],bd=[.10,.24,.30];
  const A=plan(k,S,R,-9.75,-21,`
######D######
#...........#
#.g...l...g.#
#...........#
#.g..#.#..g.#
#...........#
#..e..l..e..#
#.....E.....#
#.g..#.#..g.#
#...........#
#..E..l..E..#
#.s.......b.#
#...........#
#############`,{y:-6,wall:'paint',col:[.52,.56,.52],floor:'steel',fcol:G1(.3),ceil:G1(.3),h:3,lampI:22,lampC:'#ffcf9a',lampR:10,skirt:0,band:[.55,.42,.06]});
  for(const[y,z,d]of[[-6,-10.5,10.5],[-3,-37.2,10.8],[0,-64.2,10.8]])k.solid(0,y-.15,z,9.75,.15,d,0,'metal',{cover:0});
  steps(k,0,-20.6,-6,-26.6,-3,1.35);
  const B=plan(k,S,R,-9.75,-48,`
######D######
#.....l.....#
#.B#.....#B.#
#..D..E..D..#
####.....####
#.B#.....#B.#
#..D..l..D..#
####.....####
#.f#..E..#f.#
#..D.....D..#
####.....####
#.t#..l..#s.#
#..D.....D..#
#..#..P..#..#
######D######`,{y:-3,wall:'paint',col:pt,floor:'floorwood',fcol:[.8,.6,.5],ceil:G1(.75),h:3,lampI:18,lampR:10,band:bd});
  steps(k,0,-47.6,-3,-53.6,0,1.35);
  const C=plan(k,S,R,-9.75,-75,`
######D######
#..t..O..s..#
#...........#
####DD#DD####
#...........#
#.T..l...T..#
#......E....#
#.T......T..#
#....E......#
#.T..l...T..#
#...........#
#.T..E...T..#
#....l......#
#...........#
######D######`,{y:0,wall:'paint',col:[.84,.78,.64],floor:'floorwood',fcol:[.7,.42,.3],ceil:G1(.8),h:3.1,lampI:26,lampC:'#ffd9a4',band:[.45,.33,.08],offTag:'captain',lampR:12});
  steps(k,0,-74.6,0,-80.6,3,1.35,{walls:1});
  // the outside: hull, deck, the house the stairs come out of, and the lifeboat
  const blk=[.05,.065,.08],red=[.26,.05,.035];for(const s of[-1,1]){k.b('paint',s*10.7,-16,-49,.3,9,118,0,red,{cover:0});k.b('paint',s*10.7,-7,-49,.3,10,118,0,blk,{cover:0});k.b('paint',s*10.7,3,-95,.16,1.05,28,0,blk.map(v=>v*2),{cover:1});for(let i=0;i<14;i++)k.b('lit',s*10.87,-1.4+((i%2)*2.2),-82-i*1.7,.03,.4,.4,0,R()<.6?[1.5,1.1,.5]:G1(.04),{nc:1})}
  k.b('paint',0,2.72,-94.4,21.4,.28,27.4,0,[.23,.12,.085],{cover:0});k.b('paint',0,-16,-108.3,21.6,20,.4,0,blk,{cover:0});k.b('paint',0,3.35,-64,21,6,23,0,[.80,.80,.74],{cover:0,noStand:1});k.b('paint',0,9.35,-62,16,2.6,14,0,[.80,.80,.74],{cover:0,noStand:1});for(let i=0;i<9;i++)k.b('lit',-8+i*2,6.4,-75.54,.7,.6,.04,0,R()<.6?[1.7,1.2,.55]:G1(.05),{nc:1});k.g('paint').cyl(1.5,1.7,7,24,M(0,14,-60),[.55,.12,.05]);for(const s of[-1,1])k.b('paint',s*1.55,3,-78.3,1.4,2.9,5.4,0,[.80,.80,.74],{cover:0,noStand:1});k.b('paint',0,5.9,-78.3,4.5,.16,5.4,0,[.80,.80,.74],{cover:0,noStand:1});
  k.crate(-7,-86,.1,1.1,{y:3});k.crate(-5.8,-86.4,.3,1,{y:3});k.crate(6.6,-90,.2,1.1,{y:3});k.barrel(3.4,-88,COL.blue,{y:3});k.barrel(-8.4,-94,COL.rust,{y:3});k.crate(-3,-95,.5,1.1,{y:3});k.crate(2.4,-99,.1,1.1,{y:3});S.boomer(8.6,-86,3);for(const[x,z,q]of[[-9.6,-84,1.57],[9.6,-94,-1.57],[-9.6,-103,1.57]])k.street(x,z,q,{i:70,r:22,h:4.4});
  // lifeboat on its arms, over the side
  k.boat(8.2,-101,0,{y:3.35,l:7.5,w:2.4,col:[.85,.36,.05]});k.solid(8.2,4.1,-101,1.2,.7,3.7,0,'wood',{cover:1});for(const z of[-98.6,-103.4]){k.rod('steel',V3(9.9,3,z),V3(9.9,7.2,z),.10,G1(.75),10);k.rod('steel',V3(9.9,7.2,z),V3(8.2,7.6,z),.09,G1(.75),10);k.rod('plain',V3(8.2,7.6,z),V3(8.2,4.5,z),.02,G1(.3),5)}
  S.ammo(6.6,-18.4,-6);S.ammo(-1.6,-29,-3);S.ammo(7.4,-55,0);S.ammo(-1.6,-83,3);S.stash(A,'armor','nade');S.stash(B,'med','nade');S.stash(C,'med');
  const hd=S.door(0,-20.25,0,{w:1.5,h:2.2,y:-6,col:[.42,.30,.06]});S.use(0,-19.2,{tag:'hatch',label:'Turn the hatch lever',time:1.8,y:-6,h:1.1,fn:()=>hd.open()});const o=C.at.t[0];S.use(o[0],o[1]+.9,{tag:'log',label:'Take the files',time:1.6,y:0,h:.8});
  for(const[x,z]of[[-4,-90],[5,-94]])S.troop('guard',x,z,{ry:0,sweep:1});S.troop('mg',.6,-97,{ry:.1,hold:1});S.walk(-7,-99);for(const[x,z]of[[-8.4,-104],[8.4,-106],[-2,-106],[4,-105]])S.troop('guard',x,z,{w:2});for(const[x,z]of[[-7.6,-62],[7.6,-58],[0,-68]])S.troop('guard',x,z,{w:1});
  // the sea comes in. It follows you up, but it never closes over a room you have only just reached
  const p=G.pl,jets=[[-9.2,-5.0,-9,1],[9.2,-4.6,-15,-1],[-9.2,-2,-33,1],[9.2,-1.7,-44,-1],[-9.2,1.4,-60,1]];T.water=-6.4;T.things.push(dt=>{if(G.over)return;const f=H(p.p.x,p.p.z),t=G.time;if(T.wf!==f&&f===Math.round(f)){T.wf=f;T.wt=0}T.wt=(T.wt||0)+dt;const cap=(T.wf??-6)+Math.min(1.9,-.25+Math.max(0,T.wt-6)*.026);T.water+=clamp(cap-T.water,-.5*dt,(T.water<(T.wf??-6)-.6?.35:.05)*dt);wa.position.y=Math.min(T.water,2.2)+Math.sin(t*.8)*.03;const dp=wa.position.y-p.p.y;T.wade=dp>.15?clamp(1-dp*.42,.42,1):1;if(dp>.1&&p.speed>.8&&(T.spl=(T.spl||0)-dt*p.speed)<=0){T.spl=1.5;G.au.play('whoosh',{v:.22,r:1.5,lp:1500});for(let i=0;i<9;i++)G.fx.p({x:p.p.x+(R_()-.5)*.7,y:wa.position.y+.03,z:p.p.z+(R_()-.5)*.7,vx:(R_()-.5)*2,vy:1+R_()*1.4,vz:(R_()-.5)*2,s:.05,gr:.3,a:.5,l:.5,c:G1(.5*G.fx.light.r+.05),dr:.5,w:0,gy:9})}
   if(dp>1.55){T.dr=(T.dr||0)+dt;if(T.dr>1){T.dr=0;G.hurt(9);G.say('The water is too deep! Go up!',2)}}
   const tl=smooth(0,150,t)*.075+.02;T.sh=e=>{e.z+=tl+Math.sin(t*.45)*.014;e.x+=Math.sin(t*.33)*.008};if(!p.air&&p.p.y<2.5)p.vx-=tl*4*dt;
   for(const[x,y,z,s]of jets)if(Math.abs(z-p.p.z)<17&&R_()<.8)for(let i=0;i<2;i++)G.fx.p({x,y,z:z+(R_()-.5)*.3,vx:s*(6+R_()*3),vy:.6+R_(),vz:(R_()-.5),s:.07,gr:.5,a:.45,l:.8,c:G1(.55*G.fx.light.r+.05),dr:.3,w:0,gy:9});
   if((T.gr=(T.gr??9)-dt)<=0){T.gr=9+R_()*9;G.shake=.55;G.au.play('thunder',{v:.6,r:.55,lp:500});G.au.play('fall',{o:'hard',v:.6,r:.4,lp:900,dl:.2});for(const l of w.lamps)if(!l.dead_&&R_()<.35){l.fl=.8+R_()*.8}}for(const l of w.lamps)if(l.fl>0){l.fl-=dt;l.on=l.fl<=0||R_()<.5}})},
 waves:[{id:'a',goal:0,say:'Stairs. Cabins above you. They are looking for a way out too.'},{id:'b',z:-55,say:'Dining room. The captain\'s office is at the far end.'},{id:1,z:-60,say:'They want your lifeboat. More of them behind the pillars!'},{id:2,goal:1,wait:3,say:'That is the log. Now get up on deck!'},{id:'c',z:-81,say:'Rook: I can see you! The orange boat, right side of the deck!'}],seq:1,goals:[U('Open the engine room hatch','hatch'),U('Take the captain\'s log','log'),GO('Reach the lifeboat',6.4,-101,2.4)]}),
// ================================================================ up a tower, across a wire
base({id:'fa_tower',name:'Glass Tower',place:'Meridian City',task:'Climb the tower',light:'Night, city lights',brief:'The buyer lives at the top of a glass tower. Fight through the lobby, ride the lift to floor 40, copy his files, then slide down a wire to the next roof and get to the helicopter.',seed:345,par:270,heads:5,night:1,vis:.8,forest:0,sup:0,net:1,quiet:18,
 env:env.night({cov:.5,az:-140,exp:3.1,amb:2.0,sunI:1.9,fog:.0022,hor:'#3a3f58',fogCol:'#232a42',glow:'#a07a5a',glowK:.5}),uniform:BLK,dress:{guard:['suit',0,'suit',0],officer:0},ground:{base:'asphalt',alt:'asphalt',road:'asphalt'},player:{x:0,z:9,yaw:0},rect:[-14,-150,92,14],guns:['vz9','kr5'],height:()=>0,splat:()=>[0,0,0,0],
 navH:(x,z)=>x<32?0:z<-104?68:z<-46?83:z<-40?lerp(80,83,(-40-z)/6):80,seeds:[[68.75,-20],[62,-60],[62,-120]],
 talk:[[1.2,'That is the place. Forty floors of glass, and the man we want is on the top one.'],[7,'The lift is at the back of the lobby. The guards wear suits, but they still have rifles.'],[13.5,'Rook: I will be on the roof next door. The one with the H on it.']],
 build(k,S,R,w){const T=S.G.run,G=S.G,H=this.navH;k.gy=H;
  // ---- the street and the lobby
  const P=plan(k,S,R,-13.5,-33,`
########D#########
#......#...#.....#
#..t...#...#..s..#
#......D...D..e..#
###D########D#####
#................#
#.f..l......l..f.#
#....#......#....#
#................#
#.......E........#
#....#......#....#
W....l......l....W
W.E............E.W
W.f..........f...W
#................#
####WWDDDDWW######`,{wall:'tile',col:[.62,.60,.58],floor:'tile',fcol:[.35,.35,.38],h:3.6,lampI:30,lampC:'#ffe9cc',skirt:0,ceil:G1(.8),pillar:'tile',pband:[.5,.42,.2]});
  k.b('tile',0,0,-21.4,5,1.1,.9,0,[.16,.16,.18],{cover:1});k.b('steel',0,1.1,-21.4,5.2,.06,1.1,0,[.55,.45,.22],{nc:1});k.b('lit',0,2.5,-26.10,3.4,.5,.05,0,[2.6,2.0,.9],{nc:1});for(const x of[-9,9])for(const z of[-14,-20]){k.b('tile',x,0,z,1.2,.55,1.2,0,[.2,.2,.22],{cover:0});k.g('plain').cyl(.28,.5,1.0,12,M(x,1.0,z),[.07,.15,.05]);k.g('plain').cyl(.05,.45,.6,12,M(x,1.7,z),[.09,.19,.06])}
  k.jeep(-8,4,1.4,{col:COL.black,kind:'sedan'});k.jeep(7.6,5,1.7,{col:COL.dark});for(const x of[-5,-2.5,2.5,5]){k.g('steel').cyl(.10,.10,.95,14,M(x,.47,-6),[.5,.5,.52]);k.solid(x,.47,-6,.1,.47,.1,0,'metal',{cover:0})}k.street(-10,9,3.1,{i:160,r:34});k.street(11,9,3.1,{i:160,r:34});k.street(-5.4,1.5,1.57,{i:150,r:30});k.street(5.4,1.5,-1.57,{i:150,r:30});for(const x of[-9,-3,3,9]){k.b('lit',x,3.45,-8.1,1.2,.06,.10,0,[3,2.6,1.9],{nc:1});w.addLamp(x,3.2,-7.4,{col:'#ffe2b4',i:40,r:13})}k.b('concrete',0,3.62,-20.6,28,60,25,0,[.05,.055,.07],{cover:0,noStand:1});
  S.ammo(-2.6,6.5);S.stash(P,'armor','med');S.walk(-4,-12);S.walk(5,-17);S.troop('guard',-1.2,-23,{ry:0,sweep:1});S.troop('guard',1.4,-22.6,{ry:.3});S.troop('guard',-8,-29,{ry:1});
  lift(S,k,{x:0,z:-31.0,y:0,s:1},{x:68.75,z:-15.8,y:80,s:-1},{tag:'lift',label:'Press the button for floor 40',from:1,to:40,sec:9,fn:()=>T.radio('Floor forty. The whole top floor is his. The computer is in the corner office.')});
  // ---- floor 40: glass on every side
  k.b('concrete',68,79.6,-25,27.5,.4,34,0,G1(.3),{cover:0});
  const Q=plan(k,S,R,54.5,-40.5,`
WWWWWWWDDWWWWWWWWW
W.....#..#.......W
W..t..#..D..l....W
W.O.l.D..#.....T.W
W.....#..#.......W
Ws....#..###DDD###
###D###..........W
W...........l....W
W..T..T..........W
W...........f..f.W
W..T..T.E........W
W....l......E....W
W..............s.W
W.E.............eW
W......#...#.....W
####WWWW#D#WWWWWW#`,{y:80,wall:'iplaster',col:[.72,.74,.78],floor:'floorwood',fcol:[.5,.42,.36],h:3.0,lampI:34,lampC:'#eef2ff',lampG:[2.2,2.3,2.6],lampR:15,ceil:G1(.7),glass:1,broken:0,offTag:'buyer',skirt:0,roof:1});
  const q=Q.at.t[0];S.use(q[0]+.0,q[1]+.95,{tag:'files',label:'Copy the buyer\'s files',time:2.4,y:80,h:.9});S.stash(Q,'med','nade');S.ammo(66.2,-20.4,80);S.walk(70,-24);S.walk(60,-26);S.troop('guard',74,-33,{ry:2,pose:'smoke'});
  for(const[x,z]of[[76,-14],[58,-16],[76,-28],[73,-35]])S.troop('guard',x,z,{w:1});
  // ---- outside stairs to the roof
  k.b('concrete',67.25,79.6,-43.5,6,.4,8,0,G1(.3),{cover:0});steps(k,67.25,-41,80,-47,83,2.6,{walls:0,roof:0,col:G1(.3)});for(const s of[-1,1])k.b('paint',67.25+s*2.95,80,-43.4,.10,1.1,7,0,G1(.2),{cover:0});
  k.b('concrete',62,63,-67.5,38,20,41,0,[.10,.105,.12],{cover:0});for(const[x,z,W,D]of[[62,-47.0,38,.5],[62,-87.9,38,.5],[43.1,-67.5,.5,41],[80.9,-67.5,.5,41]]){if(D<1&&z>-50){k.b('concrete',52.4,83,z,18.8,1.0,D,0,G1(.4),{cover:1});k.b('concrete',75.2,83,z,11.6,1.0,D,0,G1(.4),{cover:1})}else if(z<-80){k.b('concrete',50.5,83,z,15,1,D,0,G1(.4),{cover:1});k.b('concrete',73.2,83,z,15.5,1,D,0,G1(.4),{cover:1})}else k.b('concrete',x,83,z,W,1.0,D,0,G1(.4),{cover:1})}
  const box=(x,z,W,h,D,y=83)=>{k.b('corr',x,y,z,W,h,D,0,G1(.55),{cover:1});for(let i=0;i<4;i++)k.b('steel',x-W/2+W*(i+.5)/4,y+h*.25,z+D/2+.03,W/4-.2,h*.5,.04,0,G1(.12),{nc:1})};box(52,-56,4,1.5,2.4);box(74,-60,3,2.4,3);box(60,-68,5,1.3,2);box(50,-76,3,1.6,3);box(72,-78,4,1.4,2.2);box(63,-57,2,1.1,2);for(const[x,z]of[[56,-63],[69,-70]]){k.g('steel').cyl(.5,.5,.8,18,M(x,83.4,z),G1(.4));k.solid(x,83.4,z,.5,.4,.5,0,'metal')}
  k.g('planks').cyl(2.0,2.0,3.4,22,M(48,86.6,-52),[.6,.5,.42]);for(const a of[-1,1])for(const b of[-1,1])k.rod('steel',V3(48+a*1.4,83,-52+b*1.4),V3(48+a*1.4,85,-52+b*1.4),.08,G1(.2),8);k.solid(48,85,-52,1.6,2.6,1.6,0,'wood',{cover:0});
  S.ammo(66,-50.4,83);S.find('armor',54.4,-57,83);for(const[x,z]of[[56,-60],[70,-66],[62,-74],[52,-80]])S.troop('guard',x,z,{ry:0,sweep:1});S.troop('mg',66,-84,{ry:.1,hold:1});S.walk(76,-72);S.walk(58,-82);
  const flood=(x,z,y,a)=>{k.rod('steel',V3(x,y,z),V3(x,y+3.4,z),.05,G1(.25),8);k.b('steel',x,y+3.3,z,.5,.32,.16,a,G1(.2),{nc:1});k.b('lit',x+Math.sin(a)*.09,y+3.34,z+Math.cos(a)*.09,.44,.24,.02,a,[4.2,3.9,3.2],{nc:1});w.addLamp(x+Math.sin(a)*1.6,y+3.2,z+Math.cos(a)*1.6,{col:'#fff0d2',i:130,r:26})};flood(46,-49,83,.8);flood(78,-55,83,-.8);flood(46,-84,83,2.4);flood(78,-84,83,-2.4);flood(45,-108,68,.6);flood(79,-108,68,-.6);flood(46,-146,68,2.4);flood(78,-146,68,-2.4);
  // ---- the wire, and the roof with the helicopter
  const za=[62,86.4,-88.4],zb=[62,72.6,-122];k.rod('steel',V3(62,83,-86.4),V3(62,86.6,-87.6),.09,[.6,.45,.05],10);k.rod('steel',V3(60.8,83,-85),V3(62,86.6,-87.6),.05,[.6,.45,.05],8);k.rod('steel',V3(63.2,83,-85),V3(62,86.6,-87.6),.05,[.6,.45,.05],8);k.rod('plain',V3(62,86.5,-87.6),V3(62,72.4,-123.5),.025,G1(.10),6);k.rod('steel',V3(62,68,-124),V3(62,72.6,-123.6),.09,[.6,.45,.05],10);
  S.use(62,-86.0,{tag:'wire',label:'Hook onto the wire',time:.7,y:83,h:1.2,fn:()=>new Zip(T,za,zb,[62,68.05,-120.5])});
  k.b('concrete',62,48,-127,40,20,45,0,[.10,.105,.12],{cover:0});for(const[x,z,W,D]of[[52,-104.8,18,.5],[73,-104.8,16,.5],[62,-149.4,40,.5],[42.2,-127,.5,45],[81.8,-127,.5,45]])k.b('concrete',x,68,z,W,.9,D,0,G1(.4),{cover:1});box(48,-112,4,1.5,2.4,68);box(75,-114,3,2.2,3,68);box(54,-128,2.4,1.3,2.4,68);box(72,-124,2.4,1.2,2.4,68);{const y=68.02,g=k.g('lit');for(let i=0;i<40;i++){const a=i/40*TAU;g.box(.9,.02,.22,M(62+Math.cos(a)*6,y,-138+Math.sin(a)*6,-a+Math.PI/2),[1.6,1.5,1.2])}for(const s of[-1,1])g.box(.5,.02,4,M(62+s*1.4,y,-138),[1.6,1.5,1.2]);g.box(2.8,.02,.5,M(62,y,-138),[1.6,1.5,1.2]);for(let i=0;i<8;i++){const a=i/8*TAU;g.box(.2,.12,.2,M(62+Math.cos(a)*7.2,y+.05,-138+Math.sin(a)*7.2),[.3,2.6,.7])}}
  for(const[x,z]of[[52,-116],[72,-118],[56,-132],[70,-134]])S.troop('guard',x,z,{ry:0,sweep:1});for(const[x,z]of[[46,-136],[78,-136],[50,-144],[74,-144]])S.troop('guard',x,z,{w:2});S.ammo(64.5,-117,68);
  // the helicopter waits above the H and comes down when you are on that roof
  T.fetch=()=>{const h0=w.height;w.height=(x,z)=>68;pickUp(T,62,-138,.4);w.height=h0;T.flags.come=1};
  // ---- the rest of the city: towers full of lit windows, streets far below
  const C=[[.05,.055,.07],[.07,.065,.06],[.045,.06,.065]],tower=(x,z,W,D,h,i)=>{const c=C[i%3];k.g('concrete').box(W,h,D,M(x,h/2,z),c);k.g('concrete').box(W*.5,4,D*.5,M(x,h+2,z),c.map(v=>v*.7));const L=k.g('lit'),fl=Math.floor(h/3.6),warm=[1.35,.95,.46],cool=[.75,.95,1.25];for(let f=1;f<fl;f++)for(const[ax,s]of[[0,1],[0,-1],[1,1],[1,-1]]){const l=ax?D:W,n=Math.max(2,Math.round(l/5));if(((ax?x:z)-(ax?62:-60))*s>0)continue;for(let q=0;q<n;q++){if(R()<.50)continue;const u=(q+.5)/n*l-l/2,cc=(R()<.72?warm:cool).map(v=>v*R.range(.25,1.1)),ww=l/n*.72;ax?L.box(.06,1.5,ww,M(x+s*(W/2+.02),f*3.6,z+u),cc):L.box(ww,1.5,.06,M(x+u,f*3.6,z+s*(D/2+.02)),cc)}}if(h>70)L.box(.4,.4,.4,M(x,h+4.3,z),[3.2,.15,.08])};
  let n=0;for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const x=62+i*42+R.range(-5,5),z=-66+j*42+R.range(-5,5);if(Math.abs(x-62)<44&&z>-172&&z<32)continue;if(Math.abs(x)<26&&z>-46&&z<40)continue;tower(x,z,R.range(18,27),R.range(18,27),R.range(26,118)*(Math.hypot(i,j)>4?.8:1),n++)}
  for(let i=-6;i<=6;i++){const L=k.g('lit');for(let j=0;j<60;j++){const u=-330+j*11+R()*6;for(const[a,b]of[[62+i*42-21,-66+u],[62+u,-66+i*42-21]])if(R()<.6)L.box(.6,.3,.6,M(a+R.range(-2.5,2.5),.6,b),R()<.5?[2.2,1.8,1.2]:[2.0,.2,.08])}}
  for(const[x,z]of[[62,-66],[62,-127],[68,-25]]){k.b('concrete',x,0,z,z===-25?27:36,z===-66?62.9:z===-127?47.9:79.5,z===-25?33:40,0,C[0],{cover:0,noStand:1})}},
 waves:[{id:'a',z:-7,say:'Lobby. Four of them, maybe five. The marble is good cover.'},{id:1,goal:1,say:'That is everything he ever sold. Security is coming up. Get to the roof!'},{id:'c',goal:1,z:-48,wait:.5,say:'Rook: There is a wire at the far edge of the roof. It holds. I tested it with a bag of sand.'},{id:2,flag:'zip',say:'Rook: Ha! It worked! Coming down for you now.',fn:(G,T)=>T.fetch()}],seq:1,goals:[U('Take the lift to floor 40','lift'),U('Copy the buyer\'s files','files'),U('Slide down the wire','wire'),GO('Get to the helicopter',62,-138,5)],lines:['Floor forty. The whole top floor is his. The computer is in the corner office.']}),
// ================================================================ a casino after closing time
base({id:'fa_vault',ease:.8,name:'House Edge',place:'Casino Belladonna',task:'Open the vault',light:'Night, inside',brief:'The Belladonna is closed tonight, because the people who own it are moving their black book. Sneak past the tables, switch off the cameras, open the vault and get out through the kitchen.',seed:346,par:300,heads:5,night:1,dim:1,vis:.62,sup:1,forest:0,quiet:16,
 env:env.night({cov:.4,exp:3.0,amb:2.1,sunI:1.4}),uniform:BLK,dress:{guard:['suit','suit',0],officer:'boss'},ground:{base:'asphalt',alt:'asphalt',road:'asphalt'},player:{x:0,z:5,yaw:0},rect:[-27,-58,27,9],guns:['vz9','as12'],height:()=>0,splat:()=>[0,0,0,0],
 talk:[[1.2,'Closed for the night. No guests, only guards. Your guns are silenced.'],[7,'The camera room is on the left side. Do that first, or the vault will tell on you.'],[13.5,'Rook: If you see the chips, bring me one. A lucky one.']],
 build(k,S,R,w){const T=S.G.run,G=S.G;
  const P=plan(k,S,R,-26.25,-55.5,`
###################################
#......#.........#......#.........#
#.s..s.#.V.....V.#..s...#..c.c..b.#
#......#.........#......#.........#
D...E..D....l....#..l...D....l..E.D
#......#.........#......#.........#
#.c..l.#.V.....V.#..b...#..T...T..#
#......#.........#......#.........#
####D#######.#######D#######DD#####
#.................................#
#..l......E..l.........l.......l..#
#................................P#
####D##########DDD#######D#########
#......#.................#........#
#.t..t.#..M.M.M...M.M.M..#..f..f..#
#......#.................#........#
#..l...D..l.....l.....l..D...l....#
#.E....#..M.M.M...M.M.M..#.....O..#
#.e..s.#.................#..T..s..#
########.................##########
#.................................#
#..R.....K.....R.....K.....R....K.#
#.................................#
#..l.......l.......l.......l......#
#.................................#
#..K.....R.....K.....R.....K....R.#
#.................................#
#.....#........l........#.........#
#.U.................#......#...f..#
#.U...l.......................l...#
#.U.....#...............#......f..#
#.................................#
#######WWWW####DDDDD####WWWW#######`,{wall:'iplaster',col:[.66,.18,.13],floor:'cloth',fcol:[.50,.085,.075],h:3.5,ceil:[.72,.60,.40],lampI:62,lampC:'#ffd394',lampG:[3,2.2,1.0],lampR:19,band:[.55,.40,.10],pillar:'tile',pcol:[.75,.62,.36],pband:[.55,.40,.10],skirtC:[.35,.25,.06],offTag:'owner'});
  const at=P.at;
  // slot machines, back to back, still blinking
  for(const[x,z]of at.M||[])for(const s of[-1,1]){k.b('paint',x,0,z+s*.36,.78,.85,.60,0,[.10,.10,.12],{cover:1,ch:.04});k.b('paint',x,.85,z+s*.28,.78,1.0,.42,0,R.pick([[.50,.05,.05],[.08,.14,.45],[.42,.30,.05],[.28,.05,.36]]),{cover:0,ch:.05});k.b('lit',x,1.12,z+s*.495,.56,.34,.012,0,R.pick([[1.4,1.2,.5],[.5,1.3,1.5],[1.5,.5,.9]]),{nc:1});for(let i=-1;i<2;i++)k.b('paint',x+i*.18,1.16,z+s*.503,.15,.26,.008,0,G1(1.6),{nc:1}),k.b('lit',x+i*.18,1.25,z+s*.509,.07,.07,.006,0,R.pick([[2,.1,.1],[.2,1.6,.3],[2,1.5,.1]]),{nc:1});k.b('lit',x,1.62,z+s*.495,.6,.12,.012,0,[2.6,1.7,.3],{nc:1});k.b('steel',x,.86,z+s*.60,.62,.04,.16,0,G1(.5),{nc:1});k.rod('steel',V3(x+.44,.95,z+s*.35),V3(x+.44,1.4,z+s*.42),.016,G1(.7),6);k.g('paint').cyl(.04,.04,.07,10,M(x+.44,1.42,z+s*.42),[.7,.04,.03]);k.g('cloth').cyl(.19,.19,.09,16,M(x,.62,z+s*1.12),[.40,.05,.05]);k.g('steel').cyl(.03,.03,.58,8,M(x,.29,z+s*1.12),G1(.6))}
  // roulette and card tables
  const felt=[.035,.20,.10];for(const[x,z]of at.R||[])k.brk({kind:'wood',hp:260,p:V3(x,.6,z),box:{w:3,h:.9,d:1.4}},()=>{k.g('floorwood').box(3.1,.12,1.45,M(x,.86,z),[.40,.22,.12],{ch:.04});k.g('cloth').box(1.75,.02,1.2,M(x+.55,.925,z),felt);for(let i=0;i<12;i++)for(let j=0;j<3;j++)k.g('plain').box(.11,.004,.22,M(x-.12+i*.125,.938,z-.28+j*.26),(i+j)%2?[.45,.03,.03]:[.03,.03,.03]);k.g('floorwood').cyl(.52,.46,.16,30,M(x-.95,.98,z),[.45,.25,.12]);k.g('steel').cyl(.40,.40,.02,30,M(x-.95,1.065,z),[.5,.38,.12]);for(let i=0;i<18;i++){const a=i/18*TAU;k.g('plain').box(.09,.012,.12,M(x-.95+Math.cos(a)*.32,1.08,z+Math.sin(a)*.32,-a),i%2?[.5,.03,.03]:[.02,.02,.02])}k.g('steel').cyl(.03,.05,.14,10,M(x-.95,1.13,z),[.8,.62,.2]);for(const s of[-1,1])k.g('floorwood').box(.5,.8,.9,M(x+s*.95,.40,z),[.30,.16,.09]);for(let i=0;i<9;i++)k.g('paint').cyl(.022,.022,.012*(1+i%4),10,M(x+.2+(i%5)*.17,.95,z+.42-(i%3)*.08),[[.6,.05,.05],[.05,.12,.5],[.05,.35,.1]][i%3]);k.solid(x,.47,z,1.5,.47,.72,0,'wood')});
  for(const[x,z]of at.K||[]){k.brk({kind:'wood',hp:200,p:V3(x,.6,z),box:{w:2,h:.9,d:1.2}},()=>{k.g('floorwood').cyl(1.05,1.05,.09,26,M(x,.80,z),[.38,.20,.11]);k.g('cloth').cyl(.95,.95,.02,26,M(x,.853,z),felt);k.g('floorwood').cyl(.16,.34,.78,14,M(x,.39,z),[.3,.16,.09]);for(let i=0;i<10;i++)k.g('plain').box(.065,.003,.095,M(x+Math.cos(i*2.1)*.5,.867,z+Math.sin(i*2.1)*.5,i),i%2?G1(1.5):[.5,.05,.06]);k.solid(x,.42,z,.92,.42,.92,0,'wood')});for(let i=0;i<4;i++){const a=i*1.57+.5;k.prop('chairp',x+Math.cos(a)*1.45,0,z+Math.sin(a)*1.45,-a-Math.PI/2,.95)}}
  // the bar
  {const b=at.U;for(const[x,z]of b)k.b('floorwood',x+.6,0,z,.7,1.1,1.5,0,[.34,.18,.10],{cover:1}),k.b('steel',x+.6,1.1,z,.8,.05,1.5,0,[.5,.40,.16],{nc:1});const z0=b[1][1];for(let j=0;j<3;j++)for(let i=0;i<14;i++)k.g('glass').cyl(.035,.035,.26,8,M(-24.75,1.2+j*.42,z0-1.9+i*.29),[1,1,1]),k.g('plain').cyl(.033,.033,.16,8,M(-24.75,1.15+j*.42,z0-1.9+i*.29),R.pick([[.5,.25,.05],[.1,.3,.12],[.45,.06,.05],[.6,.5,.3]]));for(let j=0;j<3;j++)k.b('floorwood',-24.8,1.02+j*.42,z0,.3,.03,4.3,0,[.4,.22,.12],{nc:1});k.b('lit',-24.95,2.35,z0,.03,.05,4.2,0,[2.4,1.2,.4],{nc:1})}
  // chandeliers over the big room
  for(const x of[-13,0,13])w.addLamp(x,2.7,-17,{col:'#ffd394',i:95,r:26});w.addLamp(0,3,-9,{col:'#ffd394',i:60,r:18});
  for(const x of[-12,0,12])for(const z of[-15,-21]){k.rod('steel',V3(x,3.5,z),V3(x,3.0,z),.02,[.6,.46,.16],6);for(const[r,y,n]of[[.55,2.95,14],[.34,2.80,9]])for(let i=0;i<n;i++){const a=i/n*TAU;k.b('lit',x+Math.cos(a)*r,y,z+Math.sin(a)*r,.045,.12,.045,a,[3.2,2.4,1.2],{nc:1})}k.g('steel').cyl(.57,.57,.03,26,M(x,2.94,z),[.6,.46,.16],{caps:false})}
  // the vault: a round door as thick as your arm is long
  const vx=P.X(11),vz=P.Z(8),dg=group(G,(q,B)=>{q.g('steel').cyl(1.10,1.10,.42,40,M(0,0,0,0,Math.PI/2),G1(.42));q.g('steel').cyl(1.18,1.18,.14,40,M(0,0,.10,0,Math.PI/2),G1(.55));q.g('steel').cyl(.80,.80,.10,36,M(0,0,.25,0,Math.PI/2),[.5,.42,.24]);q.g('steel').cyl(.30,.30,.12,24,M(0,0,.32,0,Math.PI/2),G1(.6));for(let i=0;i<10;i++){const a=i/10*TAU;q.g('steel').cyl(.05,.05,.12,12,M(Math.cos(a)*.95,Math.sin(a)*.95,.22,0,Math.PI/2),G1(.75))}for(let i=0;i<5;i++){const a=i/5*TAU;q.rod('steel',V3(0,0,.42),V3(Math.cos(a)*.42,Math.sin(a)*.42,.42),.022,G1(.8),8);q.g('steel').cyl(.045,.045,.07,10,M(Math.cos(a)*.42,Math.sin(a)*.42,.42,0,Math.PI/2),G1(.85))}});const hinge=new THREE.Group();hinge.position.set(vx-1.05,1.15,vz+.05);w.scene.add(hinge);hinge.add(dg);dg.position.set(1.05,0,0);const vc=w.addCollider({x:vx,y:1.2,z:vz,hx:.95,hy:1.2,hz:.24,ry:0,mat:'metal',noStand:1});T.doors.push({o:0,col:vc,x:vx,z:vz,open(){}});for(const s of[-1,1])k.b('steel',vx+s*1.25,0,vz,1.0,3.4,.5,0,G1(.30),{cover:0});k.b('steel',vx,2.35,vz,1.6,1.1,.5,0,G1(.30),{cover:0,noStand:1});
  S.use(vx+.3,vz+1.0,{tag:'vault',label:'Pick the lock of the vault',time:4.2,h:1.15,fn:()=>{let t=0;G.au.bolt('release');G.after(.4,()=>G.au.play('fall',{o:'hard',v:.6,r:.5}));vc.off=true;vc.top=vc.bot=-999;T.renav(vx,vz,2.4);T.things.push(dt=>{t+=dt;hinge.rotation.y=-1.9*smooth(.3,2.6,t);if(t>2.8)return false})}});
  // what is inside it
  for(const[x,z]of at.V||[]){for(let j=0;j<3;j++){k.b('steel',x,.10+j*.55,z,1.3,.04,2.2,0,G1(.35),{nc:1});for(let i=0;i<5;i++){if(j===1)cash(k,x+(i%2-.5)*.5,.14+j*.55,z-.8+i*.4,6);else for(let q=0;q<4;q++)k.b('steel',x-.42+q*.27,.14+j*.55+(i%2)*.07,z-.8+(i>>1)*.62,.10,.07,.24,(q%2)*.1,[1.0,.70,.16],{nc:1})}}for(const a of[-1,1])for(const b of[-1,1])k.b('steel',x+a*.64,0,z+b*1.08,.05,1.7,.05,0,G1(.3),{nc:1});k.solid(x,.85,z,.68,.85,1.1,0,'metal')}
  const bx=P.X(11.5),bz=P.Z(1)+.2;k.b('floorwood',bx,0,bz,1.3,.95,.7,0,[.30,.16,.09],{cover:1});const bk=group(G,(q,B)=>{B('cloth',.26,.07,.36,0,.035,0,[.03,.03,.035]);B('plain',.24,.05,.34,.008,.035,0,[.8,.76,.62]);B('steel',.10,.004,.10,0,.073,0,[.8,.6,.2])});bk.position.set(bx,.95,bz);bk.rotation.y=.3;S.use(bx,bz+.75,{tag:'book',label:'Take the files',time:1.3,h:1,fn:()=>{bk.visible=false}});
  const c=at.t[0];S.use(c[0],c[1]+.9,{tag:'cam',label:'Copy over the camera recording',time:2.0,h:.9});for(let i=0;i<10;i++)k.b('lit',P.X(1.2+(i%5)*.9),1.55+(i/5|0)*.5,P.Z(12)+.2,1.0,.40,.03,0,[.25+R()*.3,.45+R()*.3,.5+R()*.3],{nc:1});
  k.jeep(23,3,0,{col:COL.black,kind:'sedan'});k.jeep(-9,5,1.5,{col:COL.dark});for(let i=0;i<13;i++)k.b('lit',-3.2+i*.53,3.55,-5.9,.12,.12,.06,0,i%2?[3,1.8,.4]:[2.6,.3,.7],{nc:1});k.b('paint',0,3.75,-5.9,7.4,1.1,.12,0,[.10,.02,.03],{nc:1});k.b('lit',0,4.05,-5.82,5.6,.14,.02,0,[3,.5,.9],{nc:1});k.b('lit',0,4.45,-5.82,4.4,.14,.02,0,[3,2.0,.6],{nc:1});for(const x of[-14,14])k.street(x,6,3.1,{i:150,r:32});for(const x of[-3,3])w.addLamp(x,3.6,-4.6,{col:'#ff9fb0',i:45,r:14});
  S.ammo(-3,4);S.ammo(P.X(14),P.Z(10));S.stash(P,'armor','med','nade');S.walk(-14,-14);S.walk(8,-20);S.walk(16,-12);S.troop('guard',0,-24,{ry:0,sweep:1});S.troop('guard',-6,-33.4,{ry:1.6,pose:'smoke'});S.troop('guard',-4.6,-33.6,{ry:-1.6,pose:'smoke'});S.troop('guard',P.X(12),P.Z(10),{ry:.2,sweep:1});
  for(const[i,j]of[[27,6],[30,3],[26,2],[20,3],[20,6],[3,6],[14,10],[22,10]])S.troop('guard',P.X(i),P.Z(j),{w:1});S.troop('mg',P.X(28),P.Z(10),{w:1,hold:1,ry:-1.57});
  for(const r of[-55.4,8.6])k.fence([[-26.8,r],[26.8,r]],{h:2.4})},
 waves:[{id:'a',z:-10,say:'The tables give you cover. Go around the edge of the room.'},{id:'b',goal:0,say:'Cameras are off. The vault is behind the slot machines, straight north.'},{id:'c',goal:1,say:'Look at that door. Look at that gold. Leave the gold, take the book.'},{id:1,goal:2,say:'The book was sitting on a switch! The kitchen is your way out, right side!'}],seq:1,goals:[U('Switch off the cameras','cam'),U('Open the vault','vault'),U('Take the black book','book'),GO('Get out through the kitchen',25.6,-48.75,1.6)]}),
// ================================================================ boats, sand, two bunkers
base({id:'fa_beach',ease:.8,name:'First Wave',place:'Sable Beach',task:'Take the beach',light:'Grey morning',brief:'You land with four of your own men. The door drops, you run. Get up the sand from cover to cover, blow up both bunkers and raise our flag on the hill.',seed:347,par:300,heads:5,ammo:1.6,nades:5,forest:0,spread:1,
 env:env.overcast({exp:1.08,cov:.85,fog:.0030,az:150,el:30,sunI:2.1}),uniform:DAY,ground:{base:'sand',alt:'sand',slope:'dirt',road:'sand'},player:{x:0,z:2,yaw:0},rect:[-36,-112,36,9],guns:['kr5','lm6'],
 height:(x,z)=>z>6?-smooth(6,60,z)*6-.9:lerp(-.9,.4,smooth(6,-6,z))+smooth(-6,-44,z)*1.8+smooth(-46,-58,z)*(4.4+fbm(x*.05,7,3,2)*1.2)+smooth(-80,-112,z)*4+fbm(x*.09,z*.09,3,3)*.35*smooth(0,-12,z)+smooth(70,220,Math.abs(x))*18,pads:[[-15,-61,10,8],[15,-61,10,8],[0,-98,9,9]],
 start:{type:'craft',v:7.6,path:[[34,168],[22,130],[10,90],[3,50],[0,24],[0,11.5]],ground:T=>T.radio('Rook: Door is down! Run! Do not stop on the sand!'),tick:(T,c,dt)=>{const G=T.G,p=G.pl.p;if((c.sh_=(c.sh_??3)-dt)<=0){c.sh_=.9+R_()*1.5;const a=R_()*TAU,r=13+R_()*22,x=p.x+Math.cos(a)*r,z=Math.max(12,p.z+Math.sin(a)*r-6);G.fx.blast(V3(x,-.4,z),.5);for(let i=0;i<30;i++)G.fx.p({x:x+(R_()-.5)*1.6,y:0,z:z+(R_()-.5)*1.6,vx:(R_()-.5)*3,vy:7+R_()*9,vz:(R_()-.5)*3,s:.3,gr:1.2,a:.6,l:1.7,c:[.6*G.fx.light.r,.66*G.fx.light.g,.7*G.fx.light.b],dr:.3,w:.1,gy:9});G.au.boom(r*1.6,G.pan(V3(x,0,z)));G.shake=Math.max(G.shake,.25);G.wreck.blast(V3(x,0,z),.2)}
   if(c.s>c.L_-46&&(c.tr_=(c.tr_||0)-dt)<=0){c.tr_=.10+(R_()<.12?.9:0);const f=V3((R_()<.5?-15:15)+R_(),4.5,-58),t=V3(p.x+(R_()-.5)*9,p.y+2.7+R_()*2.2,p.z+(R_()-.5)*6);G.fx.tracer(f,t.add(t.clone().sub(f).multiplyScalar(.3)),[8,4,1.4]);if(R_()<.35){G.au.crack(.5,R_()-.5);if(R_()<.4)G.fx.puff(V3(p.x+(R_()-.5)*3,1.7,p.z-3.4),[0,.6,.6],'metal',.5)}G.au.foe('mg',70,G.pan(f))}}},
 talk:[[1,'Rook: Thirty seconds! Keep your heads down behind the door!'],[7,'Two bunkers with machine guns look at that beach. As long as they stand, nobody else can land.'],[14,'When the door drops, run to the first steel cross and get behind it.']],
 build(k,S,R,w){const T=S.G.run,G=S.G;w.addWater(-.55,{col:'#2a3a3c',z:700,d:1400});
  // steel crosses, wire, craters
  const hog=(x,z)=>{const y=k.gy(x,z)+.55,a=x*2.3+z,c=[.13,.09,.065];for(let i=0;i<3;i++){const b=a+i*2.094,d=V3(Math.cos(b)*.62,.75,Math.sin(b)*.62).normalize().multiplyScalar(1.05);k.g('steel').rod(V3(x,y,z).sub(d),V3(x,y,z).add(d),.085,4,c)}k.solid(x,y,z,.62,.62,.62,0,'metal',{cover:1})};for(let j=0;j<5;j++)for(let i=-4;i<=4;i++){const x=i*7.4+(j%2)*3.4+R.range(-1.4,1.4),z=2-j*7.6+R.range(-1.5,1.5);if(Math.abs(x)<34&&Math.hypot(x,z-6)>3.4)hog(x,z)}
  for(const[x,z,r]of[[-9,-13,.2],[7,-19,-.1],[-20,-22,.1],[19,-12,0],[0,-31,.05],[-13,-35,-.2],[14,-34,.2],[26,-28,0],[-27,-36,.1]])k.bags(x,z,r,3.6,4);for(const[x0,x1]of[[-34,-20],[-16,-4],[4,16],[20,34]])for(let x=x0;x<x1;x+=.5){const y=k.gy(x,-41)+.35;const a=x*3;k.rod('steel',V3(x,y+Math.sin(a)*.32,-41+Math.cos(a)*.32),V3(x+.5,y+Math.sin(a+1.5)*.32,-41+Math.cos(a+1.5)*.32),.014,G1(.3),4)}for(const[x0,x1]of[[-34,-20],[-16,-4],[4,16],[20,34]]){k.solid((x0+x1)/2,k.gy((x0+x1)/2,-41)+.4,-41,(x1-x0)/2,.42,.3,0,'metal',{cover:0,see:1,noStand:1});for(let x=x0;x<=x1;x+=3)k.rod('planks',V3(x,k.gy(x,-41)-.2,-41),V3(x,k.gy(x,-41)+.9,-41),.05,G1(.5),6)}
  for(const s of[-1,1]){const x=s*15,y=k.gy(x,-59);const P=plan(k,S,R,x-6,-64.5,`
#DD###DD#
#...#...#
#...D...#
#c..#..c#
#...#...#
#.......#
LLLLLLLLL`,{y,wall:'concrete',col:[.78,.76,.70],floor:'concrete',roofM:'concrete',h:2.4,glass:0,skirt:0,t:.3,solidWalls:1});for(const q of[-3.2,3.2])S.troop('mg',x+q,-57.2,{ry:0,hold:1,pose:'stand'});S.troop('guard',x+s*1.2,-61.2,{ry:0});k.b('concrete',x,y+2.35,-59.6,15,.8,12,0,[.62,.60,.54],{cover:0,noStand:1,ch:.2});for(const q of[-7.4,7.4])k.b('concrete',x+q,y-1.5,-55.5,1.2,3.2,3,0,[.62,.60,.54],{cover:0});S.use(x-2.25,-61.6,{tag:'bunker',label:'Plant the charge',time:1.7,y,h:.9,bomb:1,by:.5,bz:-.4,fn:()=>{const c=V3(x,y+1,-60);G.after(4.5,()=>{T.bang(c,1.7,1);G.shake=1;for(const q of[-4,0,4]){G.fx.smoke({x:x+q,y:y+1.4,z:-55,s:1.6,a:.6});G.fx.smoke({x:x+q,y:y+1.2,z:-55.5,s:.8,fire:1,rate:14})}for(const a of G.actors)if(!a.dead&&!a.gone&&!a.T.civil&&Math.abs(a.p.x-x)<7&&Math.abs(a.p.z+60)<6){a.hp=0;a.die(V3(0,1.5,2),a.p.clone().setY(a.p.y+1),{blast:1});G.stat.kills++}});G.after(.8,()=>G.say('Charge is set. Get away from the bunker!',3))}})}
  // the trench road behind them, and the hill with the pole
  for(const[x,z,r]of[[-4,-68,.1],[6,-72,-.2],[-16,-76,.2],[18,-78,-.1],[-7,-84,0],[8,-86,.1],[-3,-92,.05]])k.bags(x,z,r,3.6,4);k.tent(-22,-82,.4,{});k.tent(23,-86,-.5,{});k.truck(-26,-70,.8,{col:COL.olive});k.net(12,-80,.1);for(const[x,z]of[[-10,-72],[11,-68],[-20,-88],[20,-92]])k.crate(x,z,R()*3,1.1);S.boomer(8,-79);S.boomer(-13,-87);
  {const x=0,z=-100,y=k.gy(x,z);k.rod('steel',V3(x,y,z),V3(x,y+9,z),.06,G1(.7),12);k.b('concrete',x,y-.2,z,1.4,.45,1.4,0,G1(.8),{cover:0});w.addFlag(x,z,{h:1.9,l:2.4,w:1.4,col:'#b0201a',y});const kid=[w.flags[w.flags.length-1].me];S.use(x,z+1.2,{tag:'flag',label:'Pull the flag up',time:2.6,h:1,fn:()=>{let t=0;const y0=kid.map(m=>m.position.y);T.things.push(dt=>{t+=dt;kid.forEach((m,i)=>{m.position.y=y0[i]+6.6*smooth(0,3,t)});if(t>3){T.flags.up=1;return false}})}})}
  S.ammo(-3.6,-29.4);S.ammo(3,-50);S.ammo(-2,-74);S.ammo(5,-94);S.find('med',19.4,-14);S.find('armor',-8.6,-14.6);S.find('nade',15,-36);S.find('med',-21,-79);
  for(const[x,z]of[[-24,-50],[24,-50],[0,-54],[-6,-56],[6,-56]])S.troop('guard',x,z,{ry:0,sweep:1});for(const[x,z]of[[-10,-74],[10,-76],[0,-82],[-18,-80],[20,-82]])S.troop('guard',x,z,{ry:0,sweep:1});S.troop('mg',-2,-90,{ry:0,hold:1});for(const[x,z]of[[-24,-104],[24,-104],[-10,-108],[10,-108],[-30,-92],[30,-94]])S.troop('guard',x,z,{w:1});
  // your own men. They stand in the boat with you and run when the door drops
  for(let i=0;i<4;i++){const a=S.troop('hostage',0,150,{crew:1,seed:i*2.7+1,pal:'ranger',body:'trooper',gear:['helmet','helmet','beanie','helmet'][i],weapon:'rifle',pose:'ready'});a.state='calm'}
  S.trees(scatter(R,150,[-240,-380,240,-60],(x,z)=>Math.abs(x)>42||z<-122,['pine','pine','bush'],[.8,1.2]));k.boat(-30,18,.4,{y:-.9,col:[.12,.13,.14]});for(const x of[-46,52]){k.b('paint',x,-1,30,3.8,2.6,9.4,x>0?.2:-.1,[.10,.12,.125],{cover:0})}
  // shells land on the sand, but never on you
  let sh=2;T.things.push(dt=>{if(!T.flags.landed||G.over||T.items.filter(i=>i.tag==='bunker'&&i.done).length>1)return;if((sh-=dt)<=0){sh=1.8+R_()*2.6;const p=G.pl.p;let x=(R_()-.5)*64,z=-2-R_()*34;if(Math.hypot(x-p.x,z-p.z)<10)x+=x>p.x?12:-12;const y=k.gy(x,z),v=V3(x,y,z);G.fx.blast(v,.75);for(let i=0;i<14;i++)G.fx.puff(V3(x,y+.2,z),[(R_()-.5)*1.4,1.6,(R_()-.5)*1.4],'sand',1.5);G.au.boom(v.distanceTo(p),G.pan(v));G.shake=Math.max(G.shake,clamp(8/v.distanceTo(p),0,.6))}})},
 waves:[{id:'a',z:-16,say:'Keep moving! The bags under the bunkers are blind to their guns.'},{id:'b',z:-44,say:'You are under them. Go around the back and put a charge in each one.'},{id:1,goal:0,say:'Both bunkers are gone! The rest of the boats are coming in. Now the hill!'}],seq:1,goals:[U('Blow up both bunkers','bunker'),U('Raise the flag on the hill','flag')],lines:['Rook: Door is down! Run! Do not stop on the sand!']}),
// ================================================================ a temple that does not want you to leave
base({id:'fa_temple',ease:.85,name:'Sun Door',place:'Island of Quetara',task:'Take the golden sun',light:'Morning, jungle',brief:'Soldiers are digging in an old temple in the jungle. They want the golden sun inside, and so do we. Sneak in, take it, and run, because the temple is very old and very angry.',seed:348,par:280,heads:4,vis:.7,sup:'vz9',quiet:18,quietK:.7,forest:0,
 env:env.morning({az:-60,el:34,fog:.0052,fogCol:'#a9bfa4',hor:'#b9cdb6',zen:'#5f8d9f',exp:1.02,cov:.45,gnd:'#33401f',grass:'#b9d98a'}),uniform:DES,ground:{base:'grass',alt:'dirt',slope:'rock',road:'dirt',tint:'#c9dca4'},player:{x:-10,z:8,yaw:-.2},rect:[-32,-108,32,14],guns:['vz9','kr5'],
 height:(x,z)=>fbm(x*.03,z*.03,3,5)*1.2*smooth(-30,-14,z)+smooth(34,60,Math.abs(x))*13+smooth(60,200,Math.abs(x))*30+smooth(-132,-170,z)*22,pads:[[0,-72,30,46,0]],roads:[{p:[[-10,20],[-8,-6],[2,-16],[0,-34]],w:2.6}],
 talk:[[1.2,'Hot, wet and full of insects. The soldiers have been here for two weeks.'],[7,'They have opened the temple, but they are afraid to go to the last room. I wonder why.'],[13.5,'Rook: I have a jeep behind their tents. Please hurry, something here is looking at me.']],
 build(k,S,R,w){const T=S.G.run,G=S.G,st=[.92,.90,.78],ms=[.62,.70,.48];
  const P=plan(k,S,R,-15.75,-106.5,`
#####################
#........D..........#
#........#..........#
#..###...#....#..#..#
#..#..............l.#
#..#.....#....#..#..#
#......l.#..........#
#####DDD#####.......#
    #...#   #.......#
    #...#   ####.####
    #...#      #.#   
    #...#      #.#   
    #.l.#      #.#   
    #...#      #.#   
    #...#      #.#   
    #...#      #.#   
    #...#      #.#   
    #...#      #.#   
####DDD######  #.#   
#..........#####D####
#..........D........#
#..#....#..#..l.....#
#....l.....#........#
#..........###D######
#..#....#..#........#
#..........#..#..#..#
#....E.....D....E...#
#..........#..#..#..#
#..#....#..#....l...#
#..........#........#
####DDD#######WW#####
`,{y:0,wall:'rock',col:st,floor:'rock',fcol:[.75,.72,.62],roofM:'rock',ceilM:'rock',ceil:[.55,.53,.46],h:4.2,t:.7,lampI:0,lampG:[0,0,0],skirt:0,solidWalls:1,pillar:'rock',pcol:st,pband:ms,frame:[.5,.5,.42],jamb:'rock',sill:st,roofC:ms});
  for(const l of w.lamps)l.on=false;
  // torches
  const tor=(x,z,y=1.9)=>{k.rod('planks',V3(x,y-.45,z),V3(x,y,z),.035,G1(.4),7);k.g('steel').cyl(.07,.04,.10,10,M(x,y,z),[.3,.2,.08]);k.fires.push({x,y:y+.12,z,s:.10,a:.9});w.addLamp(x,y+.35,z,{col:'#ff9c48',i:24,r:10})};for(const[i,j]of[[5,8.2],[7,14],[5,17],[1.3,20],[9.7,20],[1.3,28],[9.7,28],[12.6,20],[19.2,22],[12.6,25],[19.2,29],[16,11],[16,16],[2,1.2],[7,1.2],[10.6,1.2],[19,1.2],[12.6,8],[19,6],[1.2,6]])tor(P.X(i)-(i%1?.0:0),P.Z(j));
  // the outside: steps of stone going up over the rooms, moss on every edge, and a face over the door
  const tier=(x,z,W,D,y,h)=>{k.b('rock',x,y,z,W,h,D,0,st,{cover:0,noStand:1});k.b('rock',x,y+h-.12,z,W+.5,.28,D+.5,0,ms,{nc:1})};tier(0,-68.2,32.5,18.5,4.5,2.4);tier(0,-68.2,25,14,6.9,2.4);tier(0,-68.2,17,10,9.3,2.6);tier(0,-68.2,8,6,11.9,3.4);tier(0,-100.5,32.5,13,4.5,2.4);tier(0,-100.5,24,9,6.9,2.2);tier(-8.2,-86,8,16,4.5,1.4);tier(8.2,-86,5,16,4.5,1.4);
  const fx=P.X(5),fz=P.Z(29)+1.0;for(const s of[-1,1]){k.b('rock',fx+s*3.0,0,fz+.5,1.3,5.4,1.3,0,st,{cover:1});k.b('rock',fx+s*3.0,5.4,fz+.5,1.7,.5,1.7,0,ms,{nc:1});tor(fx+s*2.2,fz+1.0,2.2);for(let i=0;i<4;i++)k.b('rock',fx+s*3.0,.9+i*1.1,fz+1.17,.7,.5,.12,0,st.map(v=>v*(i%2?.7:.85)),{nc:1})}k.b('rock',fx,4.4,fz+.5,7.6,1.5,1.5,0,st,{cover:0,noStand:1});k.g('steel').cyl(.85,.85,.14,26,M(fx,5.2,fz+1.3,0,Math.PI/2),[.75,.55,.16]);for(let i=0;i<12;i++){const a=i/12*TAU;k.g('steel').box(.12,.5,.08,M(fx+Math.cos(a)*1.15,5.2+Math.sin(a)*1.15,fz+1.3,0,0,a-Math.PI/2),[.7,.5,.14])}for(const s of[-1,1])k.g('rock').cyl(.14,.14,.06,14,M(fx+s*.3,5.35,fz+1.39,0,Math.PI/2),G1(.10));
  // blocks that fell long ago, vines
  for(let i=0;i<26;i++){const x=R.range(-24,24),z=R.range(-50,-24);if(Math.abs(x-fx)<4&&z<-30||w.clash(x,z,1.4))continue;const s=R.range(.5,1.5);k.b('rock',x,k.gy(x,z)-.2,z,s,s*R.range(.6,1.2),s*R.range(.8,1.5),R()*3,st.map(v=>v*R.range(.65,1)),{cover:1})}for(let i=0;i<60;i++){const x=R.range(-16,16),L=R.range(.8,3);k.rod('plain',V3(x,4.6,fz-.2+(R()-.5)*.1+.45),V3(x+R.range(-.2,.2),4.6-L,fz+.42),.018,[.07,.15,.04],4)}
  // the last room: a stone table with the sun on it
  const ax=P.X(15),az=P.Z(4);k.b('rock',ax,0,az,2.0,.5,2.0,0,st,{cover:0});k.b('rock',ax,.5,az,1.1,.55,1.1,0,ms,{cover:1});const sun=group(G,(q,B)=>{q.g('steel').cyl(.17,.17,.045,26,M(0,.24,0,0,Math.PI/2),[1.5,1.0,.22]);for(let i=0;i<14;i++){const a=i/14*TAU;q.g('steel').box(.035,i%2?.12:.08,.03,M(Math.cos(a)*.22,.24+Math.sin(a)*.22,0,0,0,a-Math.PI/2),[1.4,.92,.2])}q.g('steel').cyl(.05,.08,.06,14,M(0,.03,0),[.9,.6,.15])});sun.position.set(ax,1.05,az);w.addLamp(ax,2.4,az,{col:'#ffd27a',i:22,r:9});for(let i=0;i<5;i++)k.b('lit',ax,4.18,az,.5,.02,.5,0,[2.4,2.2,1.7],{nc:1});
  // a round stone waits at the top of the wide passage
  const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(1.85,4),k.mat('rock').clone());{const a=ball.geometry.attributes.position;for(let i=0;i<a.count;i++){const n=1+noise2(a.getX(i)*1.7+3,a.getY(i)*1.7+a.getZ(i),4)*.07;a.setXYZ(i,a.getX(i)*n,a.getY(i)*n,a.getZ(i)*n)}const n=a.count,c=new Float32Array(n*3).fill(.8),u=new Float32Array(n*2);for(let i=0;i<n;i++){u[i*2]=a.getX(i)+a.getZ(i);u[i*2+1]=a.getY(i)}ball.geometry.setAttribute('color',new THREE.BufferAttribute(c,3));ball.geometry.setAttribute('uv',new THREE.BufferAttribute(u,2));ball.geometry.computeVertexNormals()}ball.castShadow=true;ball.position.set(P.X(6),1.85,P.Z(1.6));ball.visible=false;w.scene.add(ball);
  S.use(ax,az+1.35,{tag:'sun',label:'Take the golden sun',time:1.4,h:1.1,fn:()=>{sun.visible=false;T.quake=.01;G.shake=1;G.au.play('thunder',{v:1,r:.6,lp:900})}});
  T.things.push(dt=>{if(!T.quake||G.over)return;const t=T.quake+=dt,p=G.pl.p,ins=p.z<fz&&p.z>P.Z(0)-1&&Math.abs(p.x)<16;const k2=ins?1:.35;G.shake=Math.max(G.shake,(.16+.10*Math.sin(t*3.1))*k2);if((T.q1=(T.q1||0)-dt)<=0){T.q1=1.5+R_();G.au.play('thunder',{v:.7*k2,r:.5+R_()*.2,lp:700})}
   if(ins&&(T.q2=(T.q2||0)-dt)<=0){T.q2=Math.max(.38,1.15-t*.012);const a=R_()*TAU,r=1.2+R_()*5.5,x=p.x+G.pl.vx*.9+Math.cos(a)*r,z=p.z+G.pl.vz*.9+Math.sin(a)*r;if(w.cast(V3(p.x,2.5,p.z),V3(x,2.5,z),{}))return;const s=.35+R_()*.6,m=new THREE.Mesh(new THREE.BoxGeometry(s,s*.8,s*1.1),ball.material);m.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(72).fill(.75),3));m.position.set(x,4.1,z);m.castShadow=true;w.scene.add(m);for(let i=0;i<4;i++)G.fx.puff(V3(x,4,z),[0,-.6,0],'rock',.7);let v=0,u=0,h=0;T.things.push(d=>{u+=d;if(u<.35){m.position.x=x+(R_()-.5)*.04;return}v+=13*d;m.position.y-=v*d;m.rotation.x+=2*d;m.rotation.z+=1.4*d;if(!h&&m.position.y<p.y+1.7&&m.position.y>p.y&&Math.hypot(p.x-x,p.z-z)<s*.6+.28){h=1;G.hurt(16*s)}if(m.position.y<s*.35){m.position.y=s*.35;G.au.play('fall',{o:'hard',v:clamp(5/(Math.hypot(p.x-x,p.z-z)+2),.1,.8),r:.7});for(let i=0;i<4;i++)G.fx.puff(V3(x,.2,z),[(R_()-.5)*1.5,.6,(R_()-.5)*1.5],'rock',.9);if(s>.6)w.addCollider({x,y:s*.35,z,hx:s*.45,hy:s*.36,hz:s*.45,ry:0,mat:'rock'});return false}})}
   if(ins&&R_()<dt*14)G.fx.p({x:p.x+(R_()-.5)*10,y:4,z:p.z+(R_()-.5)*10,vy:-1.4,s:.25,gr:.8,a:.25,l:2.2,c:[.4*G.fx.light.r,.36*G.fx.light.g,.28*G.fx.light.b],dr:.2,w:.1})
   if(p.z>fz+1.4)T.flags.out=1;if(t>75&&ins&&(T.q3=(T.q3||0)-dt)<=0){T.q3=1.6;G.hurt(9);G.say('The roof is coming down! Get out!',2)}});
  // the stone starts to roll when you run back down the wide passage
  let br=0,bv=0;T.things.push(dt=>{const p=G.pl.p,x=P.X(6),in_=Math.abs(p.x-x)<2;if(!br){if(T.quake&&in_&&p.z>P.Z(8)&&p.z<P.Z(12)){br=1;ball.visible=true;G.shake=.7;G.au.play('fall',{o:'hard',v:1,r:.35});T.radio('Run! Run! Run!')}return}bv=Math.min(6.0,bv+5*dt);const z=ball.position.z+=bv*dt;ball.rotation.x+=bv*dt/1.85;const d=ball.position.distanceTo(p);G.shake=Math.max(G.shake,clamp(3/d,0,.5));if((T.bs=(T.bs||0)-dt)<=0){T.bs=.35;G.au.play('thunder',{v:clamp(6/(d+2),.1,.9),r:.9,lp:600})}G.fx.p({x:x+(R_()-.5)*2,y:.1,z:z-1.4,vy:.8,vx:(R_()-.5)*2,vz:-1,s:.3,gr:1.6,a:.3,l:1.1,c:[.4*G.fx.light.r,.36*G.fx.light.g,.28*G.fx.light.b],dr:.9,w:.2});if(Math.abs(p.x-x)<1.9&&p.z>z-1.3&&p.z<z+2.1&&!G.over){G.hurt(34,{o:ball.position.clone()});G.pl.vz=9;p.z=z+2.3;bv=1.2}for(const a of G.actors)if(!a.dead&&!a.gone&&Math.abs(a.p.x-x)<2&&Math.abs(a.p.z-z)<2.1){a.hp=0;a.die(V3(0,.5,2),a.p.clone().setY(1),{big:1});G.stat.kills++}if(z>P.Z(17)){ball.position.z=P.Z(17);G.shake=1;G.au.play('fall',{o:'hard',v:1,r:.35});for(let i=0;i<14;i++)G.fx.puff(V3(x+(R_()-.5)*3,1+R_()*2,P.Z(18)),[(R_()-.5),.3,1],'rock',1.4);w.addCollider({x,y:1.85,z:P.Z(17),hx:1.7,hy:1.85,hz:1.7,ry:0,mat:'rock'});return false}});
  // their camp in front, and the people inside
  k.tent(-22,-14,.5,{});k.tent(20,-16,-.5,{});k.tent(22,-30,-.8,{});k.camp(12,-20);k.net(-20,-26,.2);k.jeep(14,-8,.6,{col:COL.sand});for(const[x,z]of[[-17,-20],[-16,-21],[16,-24],[8,-28],[-20,-32]])k.crate(x,z,R()*3,1.05);for(const[x,z,r]of[[4,-22,.2],[-14,-30,-.2],[14,-32,.1]])k.bags(x,z,r,3.4,4);S.boomer(18,-20);
  S.ammo(-13,5);S.ammo(P.X(2),P.Z(21));S.ammo(P.X(18),P.Z(25));S.ammo(fx-2.4,fz+2.6);S.stash(P,'armor','med','nade');S.find('intel',19.4,-12.2);S.troop('guard',11,-18.6,{ry:2.6,pose:'smoke'});S.troop('guard',13.2,-19,{ry:-2.2,pose:'smoke'});S.walk(-10,-20);S.walk(6,-30);S.walk(-20,-22);S.troop('guard',fx+1.4,-46,{ry:0,sweep:1});S.troop('guard',P.X(15),P.Z(21),{ry:.4,sweep:1});S.troop('guard',P.X(6),P.Z(15),{ry:0,sweep:1});S.troop('guard',P.X(3),P.Z(2),{ry:1.2,sweep:1});
  for(const[x,z]of[[-15,-12],[3,-13],[24,-10],[-23,-22],[9,-25],[17,-15],[-6,-34]])S.troop('guard',x,z,{w:1});
  // jungle
  const ok=(x,z)=>!(Math.abs(x)<30&&z<14&&z>-112)||(Math.abs(x)>21&&z>-34&&!w.clash(x,z,2)),L=[];for(let i=0;i<46;i++){const x=R.range(-62,62),z=R.range(-150,34);if(ok(x,z))L.push([x,z,R.range(6,11),R.range(.8,1.2)])}for(const[x,z]of[[-15,-3],[-4,-9],[8,2],[17,-2],[-24,-8],[25,-24],[-26,-38],[27,-42],[-27,-52],[28,-54]])L.push([x,z,R.range(6,9),1]);palms(k,L);
  S.trees([...scatter(R,170,[-120,-200,120,70],(x,z)=>Math.abs(x)>31||z<-132||z>18,['oak','oak','bush'],[.8,1.4]),...scatter(R,110,[-31,-52,31,13],(x,z)=>Math.hypot(x+10,z-8)>4&&!w.clash(x,z,1)&&Math.abs(x-fx)>3.5&&Math.abs(x+8)>1.8,['bush'],[.5,1.1])]);S.grass({h:1.0})},
 waves:[{id:'a',z:-16,say:'Use the bushes. If you crouch in there, they will not see you.'},{id:'b',z:-52,say:'You are inside. The last room is at the far end, right side. There are two ways to it.'},{id:'c',goal:0,say:'What did you touch? Get out! Back to the front door, run!'},{id:1,flag:'out',say:'Rook: I am at the jeep! Bring the sun, and bring bullets!'}],seq:1,goals:[U('Take the golden sun','sun'),F('Get out of the temple','out'),GO('Reach the jeep',13,-4.6,3.2)],lines:['Run! Run! Run!']})
];

