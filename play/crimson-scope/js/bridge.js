// The last level of the story: two ends of a broken bridge, a ruined church, and Vesper. Three hits to beat her.
import {fbm,noise2,ridge,smooth,clamp,damp,lerp,V3} from './util.js';
import {E,scatter,SNOW} from './levels.js';
import {COL} from './props.js';
import {vesHide,smoke} from './vesper.js';
const G338={id:'r338',mag:5,res:25},near=(x,z,a,b)=>Math.hypot(x-a,z-b);
const FOG0=.00055,FOG1=.0050,Y0=52,Y1=54;
// how much of the falling snow is drawn, how thick the air is. 0: a calm evening, 1: the storm
const weather=(G,k)=>{const w=G.world,p=w.precip;w.scene.fog.density=w.fog0=lerp(FOG0,FOG1,k);if(p){const n=p.geometry.attributes.position.count;p.geometry.setDrawRange(0,Math.round(n*lerp(.14,1,k)))}G.L.wind.speed=lerp(3.2,7.5,k);G.L.wind.gust=lerp(.3,.55,k);G.post.u.sat.value=lerp(G.L.env.sat,.62,k)};
export const BRIDGE={id:'st_end',name:'The Red Scarf',place:'Isenfell gorge',dist:'190 to 290 m',light:'Red sunset, snow',fin:1,ves:1,duel:1,seed:4431,talk0:1,
 brief:'This is where the bridge fell, three years ago. Vesper waits in the ruins on the far side. Hit her three times. She is as good as you, and she has a few tricks left.',
 env:E({az:-58,el:7.5,sun:'#ff8d4e',sunI:4.4,zen:'#34486e',hor:'#d99a72',glow:'#ff6a34',glowK:1.6,fogCol:'#a3938f',fog:FOG0,cov:.5,cloudL:'#ff9f72',cloudD:'#56586c',snowy:1,snow:1,alt:1500,temp:-9,exp:1.12,amb:1.15,gnd:'#7c8a9a',fogSun:1.3,sat:.94,tint:[.99,1.02,1.0]}),
 wind:{speed:3.2,dir:82,gust:.3},gun:G338,uniform:SNOW,player:{x:0,z:7,rect:[-19,1.6,19,14]},far:{h:620,s:.0012,ridge:1,grow:1.4},
 ground:{base:'snow',alt:'gravel',slope:'rock',road:'gravel',altAmt:.22,slope0:.82,slope1:.64,rockTint:'#b3a9b4'},meet:{x:2,z:-186},
 height:(x,z)=>{const q=noise2(x*.013,4,7)*12,g=smooth(-34+q*.35,-58+q*.35,z)*smooth(-160+q*.4,-138+q*.4,z),far=smooth(-60,-140,z);return lerp(Y0,Y1,far)-g*70+ridge(x*.004,z*.004,8,4)*46*smooth(70,260,Math.abs(x)+Math.max(0,-z-330)*.8)+fbm(x*.02,z*.02,4,3)*2*smooth(16,50,Math.abs(x)+Math.max(0,-z-262)*.5)+smooth(-330,-620,z)*110},
 pads:[[0,-12,24,30,Y0],[0,-214,66,58,Y1]],roads:[{p:[[0,30],[0,-20]],w:3.4},{p:[[0,-160],[2,-200],[-6,-262]],w:3.4}],
 build(k,S,R,w){const bk=[.92,.90,.94],B=(x,y,z,a,h,d,ry=0,o)=>k.b('brick',x,y,z,a,h,d,ry,bk,o);
  // the bridge: what still stands on both sides, and the piers between
  const deck=(z0,z1,y)=>{const n=Math.round(Math.abs(z1-z0)/2);for(let i=0;i<n;i++){const z=z0+(z1-z0)*(i+.5)/n,e=(i+1)/n,cut=e>.72?(e-.72)/.28:0;k.b('concrete',cut*R.range(-1.6,1.6),y-.9-cut*.25,z,7.4-cut*4.4*R.range(.6,1),1.0,2.06,0,[.82,.80,.84],{cover:0});if(cut<.35)for(const s of[-1,1]){if(R()<.86)B(s*3.55,y+.05,z,.4,.92,2.06)}}};
  deck(-20,-58,Y0+.15);deck(-172,-126,Y1+.15);for(const[z,h,y]of[[-34,60,Y0],[-52,60,Y0],[-84,42,Y0-22],[-112,36,Y0-26],[-140,60,Y1],[-160,60,Y1]]){k.b('rock',0,y-h-1.2,z,6.4,h,4.4,0,[.86,.84,.90],{cover:0});if(y<Y0-5)k.b('rock',R.range(-.6,.6),y-1.6,z,4.2,2.6,3,.2,[.86,.84,.90],{cover:0})}for(const z of[-54,-131])for(let i=0;i<7;i++)k.rod('steel',V3(R.range(-2.4,2.4),(z>-90?Y0:Y1)-.4,z),V3(R.range(-2.8,2.8),(z>-90?Y0:Y1)-R.range(.2,1.6),z+(z>-90?-1:1)*R.range(1.4,3.2)),.025,[.35,.22,.16],5);
  // your side: a broken toll house
  for(const[x,z,l,h]of[[-16.5,2,4.6,1.15],[-10.5,1.7,4,.85],[-4.6,2.2,3.4,1.35],[5,1.8,4.4,.9],[10.6,2.3,3.6,1.6],[16.6,1.8,4.2,1.05]]){B(x,k.gy(x,z)-.4,z,l,h+.4,.4,R.range(-.08,.08));k.rubble(x+l*.5,z+.9,1.0,7,'brick')}for(const x of[-13.4,.4,13.6]){const y=k.gy(x,3),z=2.6;B(x,y-.3,z,2.8,1.14,.3);B(x,y+1.15,z,2.8,1.3,.3,0,{noStand:1,cover:0});for(const s of[-1,1])B(x+s*1.25,y+.8,z,.3,.4,.3,0,{cover:0,noStand:1})}
  for(const[x,z,a,h]of[[-19.6,9,.4,3.2],[19.6,9,.4,2.6]])B(x,k.gy(x,z)-.3,z,a,h,11);k.fires.push({x:-7.5,y:k.gy(-7.5,11)+.1,z:11,s:.45});w.addLamp(-7.5,k.gy(-7.5,11)+1,11,{col:'#ff8a3c',i:26,r:15,fire:1});k.crate(-9.4,10.4,.4);k.crate(8.8,11,.9);
  // her side
  const H=[],ru={ruin:1,broken:.6,roof:'flat',clutter:0,smoke:0},put=(q,l)=>l.forEach(([c,f])=>H.push({...q.win(c,f),ry:q.ry})),mk=(x,z,r,o,l)=>put(k.building(x,z,r,{...ru,...o,open:l}),l);
  mk(-44,-206,.22,{w:16,d:10,floors:3,wall:'brick'},[[1,2],[3,1]]);mk(-20,-238,.08,{w:14,d:10,floors:3,wall:'plaster'},[[1,1],[3,2]]);mk(46,-208,-.24,{w:18,d:10,floors:3,wall:'plaster'},[[1,1],[4,2]]);mk(58,-250,-.2,{w:16,d:10,floors:4,wall:'brick'},[[2,3]]);mk(-62,-252,.25,{w:16,d:10,floors:4,wall:'concrete'},[[2,3]]);
  // the church: roof gone, one bell tower still standing
  const cx=18,cz=-246,y=k.gy(cx,cz),W=(x,z,a,h,d,o)=>B(cx+x,y-.4,cz+z,a,h+.4,d,0,o);for(const s of[-1,1])for(let i=0;i<5;i++){const z=-11+i*5.5,h=R.range(6,10.5);W(s*7,z,1.0,h,1.3);if(i<4){W(s*7,z+2.75,.7,2.4,4.4);if(R()<.7)k.b('brick',cx+s*7,y+R.range(5,6),cz+z+2.75,.7,R.range(1,3),4.4,0,bk,{cover:0,noStand:1})}}
  for(const s of[-1,1]){W(s*4.9,12.5,3.4,11,1.0);k.b('brick',cx+s*3.4,y+10.6,cz+12.5,2.6,2.4,1.0,s*.02,bk,{cover:0,noStand:1})}k.b('brick',cx,y+5.2,cz+12.5,6.6,1.1,1.0,0,bk,{cover:0,noStand:1});k.b('brick',cx,y+9.2,cz+12.5,6.8,1.2,1.0,0,bk,{cover:0,noStand:1});W(0,-13,14.6,8,1.0);
  const tx=cx-10.6,tz=cz+9.4,ty=y+15.2;for(const a of[-1,1])for(const b of[-1,1])k.b('brick',tx+a*2.35,y-.4,tz+b*2.35,1.0,20.4,1.0,0,bk,{cover:0});for(const[x,z,a,d]of[[0,2.35,3.8,.7],[0,-2.35,3.8,.7],[2.35,0,.7,3.8],[-2.35,0,.7,3.8]])k.b('brick',tx+x,y-.4,tz+z,a,15.0,d,0,bk,{cover:0});k.b('planks',tx,ty-.2,tz,4.6,.2,4.6,0,[.7,.62,.55]);for(const[x,z,a,d]of[[0,2.35,3.8,.5],[2.35,0,.5,3.8],[-2.35,0,.5,3.8]])k.b('brick',tx+x,ty,tz+z,a,.78,d,0,bk,{cover:0,noStand:1});k.b('brick',tx,y+20,tz,5.9,.8,5.9,0,bk,{cover:0});k.g('roof').cyl(4.1,.1,6.5,4,k.at(tx,y+24,tz),[.5,.46,.54]);k.rod('bark',V3(tx-2,y+19.2,tz),V3(tx+2,y+19.2,tz),.09,[.6,.5,.45],6);k.g('steel').cyl(.62,.30,.85,14,k.at(tx,y+18.6,tz),[.30,.24,.13]);
  H.splice(2,0,{x:tx,y:ty,z:tz+.9,ry:0});H.push({x:cx+1.2,y,z:cz+9.6,ry:0});
  for(const[x,z]of[[3.4,-199],[-3.2,-199],[-30,-196],[30,-192],[-12,-214],[10,-216],[-52,-190],[36,-222]])k.bags(x,z,R.range(-.2,.2),3.4,3);k.jeep(-10,-200,.9,{col:COL.rust});k.truck(30,-206,2.4,{col:COL.dark,bed:'open'});for(const[x,z,r,m]of[[-32,-216,4,'brick'],[2,-228,4,'brick'],[28,-232,4,'brick'],[-52,-222,3,'concrete'],[44,-226,3,'concrete'],[13,-236,3,'brick']])k.rubble(x,z,r,24,m);
  for(const[x,z,s,i]of[[-27,-204,1.3,70],[37,-198,1.0,55],[24,-243,1.6,80],[-54,-240,1.4,70],[8,-205,.6,40]]){const g=k.gy(x,z);k.fires.push({x,y:g+.2,z,s});w.addLamp(x,g+2,z,{col:'#ff7a30',i,r:26,fire:1});k.smokes.push({x,y:g+1.5,z,s:s*1.2,c:[.10,.09,.10],a:.5})}
  w.addFlag(3.9,-178,{y:Y1,h:5,col:'#8a1024',l:2.4,w:.7});w.addFlag(-6,-3,{h:4,col:'#7f7a80'});
  // her first: the others only look like her. No doll in the best window
  const D=[H[4],H[6]],V=H.filter(h=>!D.includes(h));S.rival(V[0].x,V[0].z,{hides:V});D.forEach(h=>S.rival(h.x,h.z,{ves:1,doll:1,tag:'doll',hides:[h]}));
  S.trees(scatter(R,300,[-330,-560,330,60],(x,z)=>(z>18||z<-276||Math.abs(x)>84)&&!(z<-26&&z>-172)&&near(x,z,0,7)>24&&!(Math.abs(x)<60&&z>-20&&z<18),['fir','fir','dead'],[.6,1.1]));S.trees(scatter(R,16,[-80,-270,84,-186],(x,z)=>[[-44,-206],[-20,-238],[46,-208],[58,-250],[-62,-252],[18,-246],[7,-237]].every(q=>near(x,z,q[0],q[1])>14)&&Math.abs(x)>9,['dead'],[.6,.9]));
  S.rocks(scatter(R,150,[-220,-330,220,-24],(x,z)=>Math.abs(x)>8&&!(Math.abs(x)<74&&z<-176&&z>-270),['r'],[.6,4]));S.rocks([{x:-7.6,z:.8,s:1.2},{x:2.6,z:.6,s:1.1},{x:8.0,z:.7,s:1.2}])},
 goals:[{t:'Beat Vesper',type:'kill',tag:'rival'}],lose:[],tip:'Two of the glints are dolls. After each hit she drops smoke and changes windows. Keep moving too.',
 // ---- how the fight goes
 stage(G,T){this.dr=this.gone_=this.set=0;this.sh=undefined;this.sT=0;this.mT=undefined;this.k=this.to=0;this.ph=0;this.dolls=0;this.miss=0;this.t=0;this.men=[]},
 calm:(G,k=0)=>weather(G,k),
 event(G,T,n,a){if(n==='doll'){if(!this.dolls++)T.talk('h5',.5);return}if(n!=='stage')return;this.ph=a.stg;this.t=0;if(a.stg===1){T.talk('h6',1.4);T.talk('h7',1.5)}else{T.talk('h8',2);this.to=1}},
 tick(G,T,dt){this.t+=dt;const her=G.actors.find(a=>a.ves&&!a.doll);if(!her)return;
  if(this.ph===1){if(!this.men.length&&this.t>5.5){const at=[[-33,-219,-30,-197],[-29,-222,-12,-215],[31,-221,30,-193.5],[27,-226,10,-217],[-50,-224,-52,-191.5],[41,-228,36,-223.5]];for(const[x,z]of at){const a=G.SP.guard(x,z,{hold:1,tag:'men'});if(a){a.state='combat';this.men.push(a)}}G.alarm=true;G.fix=Math.min(G.fix,.25);G.fly(1,{r:60,cd:7});this.dr=1}
   // the second drone comes later, never two bombs at once
   if(this.dr===1&&this.t>19){this.dr=2;G.fly(1,{r:60,cd:7})}
   // they need time to find you, so there is a chance to thin them out
   G.fix=Math.min(G.fix,.22+Math.max(0,this.t-8)*.012);
   // she waits until most of them are down
   if(this.men.length?this.men.filter(a=>!a.dead).length>2&&this.t<75:true)if(her.mode==='down')her.mt=Math.max(her.mt,2.5)}
  if(this.ph===2){for(const d of G.drones||[])if(d.n){d.n=0;d.ph=0}if(this.t>3.2&&!this.gone_){this.gone_=1;for(const a of G.actors)if(a.doll&&!a.out){a.out=true;smoke(G,a.p,.7);vesHide(a)}for(const a of this.men)if(!a.dead)this.leave(a)}
   if(G.stat.shots!==this.sh){if(this.sh!==undefined&&G.time-(this.mT??-99)>25&&G.time>8){this.sT=1.6;this.hits=G.stat.hits}this.sh=G.stat.shots}if(this.sT>0&&(this.sT-=dt)<=0&&G.stat.hits===this.hits&&!this.miss){this.miss=1;this.mT=G.time;T.talk('h9',.2)}}
  if(this.k!==this.to||!this.set){this.set=1;this.k=damp(this.k,this.to,.35,dt);if(Math.abs(this.k-this.to)<.004)this.k=this.to;weather(G,this.k)}},
 leave(a){a.out=true;a.gone=true;a.s.group.visible=false;if(a.s.gun)a.s.gun.visible=false}
};
