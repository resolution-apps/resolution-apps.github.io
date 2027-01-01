// What you see on the screen in Full Auto Endless: the small map, health bars of enemies, names over friends, and arrows to things on the ground.
import {V3,clamp} from './util.js';
import {AG} from './run/autoguns.js';
const $=i=>document.getElementById(i),_a=V3(),_b=V3(),_f=V3();
const FIND={armor:['Body armour','arm'],med:['Medical bag','aid'],nade:['Grenades','nade'],ammo:['Ammunition','ammo'],intel:['Orders','eye']};
const MAP=36; // metres from the middle of the map to its edge
const RED='#ff4a3d',BLUE='#5db4ff',ORANGE='#ffa02e',YELLOW='#ffd23e',GREEN='#6fe06a';
export const sees=L=>!!(L?.endless&&L.run&&!L.tk);
export class Sight{
 constructor(G){this.G=G;this.t=0;this.bars=[];this.pals=[];this.drops=[];this.bg=null;this.pool=[];$('sgt').innerHTML='';$('hdF').className='';this.show(true)}
 show(v){document.body.classList.toggle('rdr',v);for(const i of['rad','sgt'])$(i).hidden=!v;if(!v)$('xh').classList.remove('pal')}
 // hit in the head: a red flash and a hard knock
 head(){const e=$('hdF');e.className='';void e.offsetWidth;e.className='on';this.G.au.play('skull',{v:.9,r:.8})}
 // does the middle of the screen point at this body?
 aimed(p,h,wide){const G=this.G,e=G.cam.position;_a.set(p.x,p.y+h*.55,p.z).sub(e);const l=_a.dot(_f);if(l<.5||l>95)return false;const y=_a.y-_f.y*l,x=Math.hypot(_a.x-_f.x*l,_a.z-_f.z*l);return x<.34+l*wide&&Math.abs(y)<h*.55+l*wide}
 clear(p,h){const w=this.G.world,e=_b.copy(this.G.cam.position);return w.clear2(e,_a.set(p.x,p.y+h,p.z))||w.clear2(e,_a.set(p.x,p.y+h*.62,p.z))}
 mates(){return this.G.actors.filter(a=>a.T.civil&&!a.dead&&!a.gone)}
 look(){const G=this.G,T=G.time,p=G.pl.p;_f.set(0,0,-1).applyQuaternion(G.cam.quaternion);
  // enemies: only those you aim at or that were just hit, and only when you can see them
  this.bars=[];for(const a of G.hostiles()){if(a.hpS!==undefined&&a.hp<a.hpS-.5)a.hbT=T+3;a.hpS=a.hp;const h=a.crawl?.7:a.boss?1.95:1.72;if(this.aimed(a.p,h,.012))a.hbT=Math.max(a.hbT||0,T+.5);if(a.hbT>T&&this.clear(a.p,h))this.bars.push(a)}
  this.pals=this.mates();let on=this.pals.some(a=>this.aimed(a.p,1.7,.004)&&this.clear(a.p,1.6));const U=G.duo;if(U.here&&U.m?.x!==undefined&&!U.m.down&&this.aimed(U.m,1.7,.004)&&this.clear(U.m,1.6))on=true;this.on=on;
  // things to take: what the fallen carry, the green boxes, and what lies about
  const L=[],add=(x,y,z,t,i,c)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<34)L.push({x,y,z,t,i,c,d})};this.all=[];
  for(const a of G.actors)if(a.dead&&!a.took&&!a.gone&&!a.T.civil&&T-(a.dieT||0)>.9){const q=a.bodyPos();this.all.push([q.x,q.z,YELLOW]);add(q.x,q.y+.35,q.z,'Ammo','ammo','')}
  for(const it of G.run.items){if(it.done||it.off)continue;if(it.type==='ammo'){const ok=(it.cd||0)<T;this.all.push([it.x,it.z,ok?GREEN:'#5b6f5a',1]);if(ok)add(it.x,it.y+.85,it.z,'Ammo box','ammo','g')}else if(it.find){const f=FIND[it.find]||[AG[it.find]?.name||'Gun','auto'];this.all.push([it.x,it.z,YELLOW]);add(it.x,it.y+.25,it.z,f[0],f[1],'')}}
  this.drops=L.sort((a,b)=>a.d-b.d).slice(0,8)}
 // ---- on the screen ----
 draw(rdt){const G=this.G;if((this.t-=rdt)<=0){this.t=.08;this.look()}let n=0;const W=innerWidth,H=innerHeight,put=(x,y,z,k,html,f)=>{_a.set(x,y,z).project(G.cam);if(_a.z>1||Math.abs(_a.x)>1||Math.abs(_a.y)>1)return;let e=this.pool[n];if(!e){e=this.pool[n]=document.createElement('div');$('sgt').append(e)}n++;if(e.k!==k){e.k=k;e.className=k}if(e.h!==html){e.h=html;e.innerHTML=html}e.hidden=false;e.style.transform=`translate(${((_a.x*.5+.5)*W).toFixed(1)}px,${((.5-_a.y*.5)*H).toFixed(1)}px)`;f?.(e)};
  if(!G.over){for(const q of this.drops)put(q.x,q.y,q.z,'dr '+q.c+(q.d>16?' fr':''),`<svg><use href="#i-${q.i}"/></svg><i></i>${q.d<11?`<b>${q.t}</b>`:''}`);
   for(const a of this.pals){const q=a.s.joint('head',_b)||_b.copy(a.p).setY(a.p.y+1.7),d=q.distanceTo(G.cam.position);put(q.x,q.y+.34,q.z,'pl',`<b>Backup${d>15?`, ${Math.round(d)} m`:''}</b><i></i>`)}
   for(const a of this.bars){if(a.dead||a.gone)continue;const q=a.s.joint('head',_b)||_b.copy(a.p).setY(a.p.y+1.7),d=q.distanceTo(G.cam.position),w=(a.boss?116:66)*clamp(1.15-d/110,.5,1);put(q.x,q.y+.30,q.z,'hb','<u><i></i><s></s></u>',e=>{const v=clamp(a.hp/(a.hp0||100));e.firstChild.style.width=w.toFixed(0)+'px';for(const c of e.firstChild.children)c.style.transform=`scaleX(${v.toFixed(3)})`})}}
  for(let i=n;i<this.pool.length;i++)this.pool[i].hidden=true;
  const x=$('xh');x.classList.toggle('pal',!!this.on&&!G.over);if(this.on&&!G.over)x.style.opacity=1;
  if((this.f=!this.f))this.map()}
 // ---- the map. You are in the middle, up is where you look ----
 land(){const w=this.G.world,r=this.G.L.rect,k=4,c=document.createElement('canvas'),pad=4;c.width=(r[2]-r[0]+pad*2)*k;c.height=(r[3]-r[1]+pad*2)*k;const g=c.getContext('2d');g.scale(k,k);g.translate(pad-r[0],pad-r[1]);g.fillStyle='rgba(120,140,100,.30)';g.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);
  for(const q of w.colliders){if(q.off||q.tree||q.soft||q.moving||q.x<r[0]-2||q.x>r[2]+2||q.z<r[1]-2||q.z>r[3]+2)continue;const y=w.height(q.x,q.z);if(q.top<y+.6||q.bot>y+1.3)continue;g.fillStyle=q.top>y+1.7?'rgba(236,232,218,.92)':'rgba(214,206,182,.55)';if(q.rk){g.beginPath();g.arc(q.x,q.z,q.r*.72,0,7);g.fill();continue}g.save();g.translate(q.x,q.z);g.rotate(-Math.atan2(q.s,q.c));const a=Math.max(q.hx,.22),b=Math.max(q.hz,.22);g.fillRect(-a,-b,a*2,b*2);g.restore()}
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.5;g.strokeRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);this.bg={c,x:r[0]-pad,z:r[1]-pad,k}}
 map(){const G=this.G,e=$('rad'),s=e.clientWidth;if(!s)return;const q=Math.min(2,devicePixelRatio||1),N=Math.round(s*q);if(e.width!==N)e.width=e.height=N;if(!this.bg)this.land();const g=e.getContext('2d'),p=G.pl,R=N/2,m=(R-2*q)/MAP,B=this.bg,sn=Math.sin(p.yaw),cs=Math.cos(p.yaw);
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,N,N);g.save();g.beginPath();g.arc(R,R,R-q,0,7);g.clip();g.fillStyle='rgba(12,16,18,.66)';g.fillRect(0,0,N,N);g.translate(R,R);g.rotate(p.yaw);g.scale(m,m);g.translate(-p.p.x,-p.p.z);g.drawImage(B.c,B.x,B.z,B.c.width/B.k,B.c.height/B.k);g.restore();
  // where you look
  g.fillStyle='rgba(255,255,255,.10)';g.beginPath();g.moveTo(R,R);g.arc(R,R,R-q,-Math.PI/2-.55,-Math.PI/2+.55);g.fill();
  const at=(x,z)=>{x-=p.p.x;z-=p.p.z;return[(x*cs-z*sn)*m,(x*sn+z*cs)*m]},lim=R-9*q,dot=(x,z,r,c,sq)=>{const[a,b]=at(x,z);if(Math.hypot(a,b)>lim)return;g.fillStyle=c;if(sq)g.fillRect(R+a-r,R+b-r,r*2,r*2);else{g.beginPath();g.arc(R+a,R+b,r,0,7);g.fill()}};
  // an arrow: turned by h, or on the edge pointing out when it is further away
  const arrow=(x,y,h,r,c)=>{g.save();g.translate(x,y);g.rotate(h);g.beginPath();g.moveTo(0,-r*1.25);g.lineTo(r,r);g.lineTo(0,r*.45);g.lineTo(-r,r);g.closePath();g.fillStyle=c;g.strokeStyle='rgba(8,10,12,.9)';g.lineWidth=1.4*q;g.stroke();g.fill();g.restore()},rim=(a,b,c)=>{const h=Math.atan2(a,-b);g.save();g.translate(R,R);g.rotate(h);g.beginPath();g.moveTo(0,-(R-2.5*q));g.lineTo(5.5*q,-(R-11*q));g.lineTo(-5.5*q,-(R-11*q));g.closePath();g.fillStyle=c;g.fill();g.restore()};
  for(const d of this.all||[])dot(d[0],d[1],(d[3]?3:2)*q,d[2],1);
  for(const a of G.hostiles()){const[x,y]=at(a.p.x,a.p.z);if(Math.hypot(x,y)>lim){rim(x,y,RED);continue}g.beginPath();g.arc(R+x,R+y,(a.boss?6.2:4.1)*q,0,7);g.fillStyle=RED;g.strokeStyle='rgba(8,10,12,.9)';g.lineWidth=1.4*q;g.stroke();g.fill()}
  for(const d of G.drones||[]){if(d.dead)continue;const[x,y]=at(d.p.x,d.p.z);if(Math.hypot(x,y)>lim){rim(x,y,ORANGE);continue}g.strokeStyle=ORANGE;g.lineWidth=2.6*q;g.beginPath();const r=4.4*q;g.moveTo(R+x-r,R+y-r);g.lineTo(R+x+r,R+y+r);g.moveTo(R+x+r,R+y-r);g.lineTo(R+x-r,R+y+r);g.stroke()}
  for(const a of this.pals){const[x,y]=at(a.p.x,a.p.z);if(Math.hypot(x,y)>lim){rim(x,y,BLUE);continue}arrow(R+x,R+y,Math.PI-a.ry+p.yaw,5*q,BLUE)}
  const U=G.duo;if(U.here&&U.m?.x!==undefined){const[x,y]=at(U.m.x,U.m.z),c=U.m.down?(performance.now()%600<300?YELLOW:'#fff'):BLUE;if(Math.hypot(x,y)>lim)rim(x,y,c);else arrow(R+x,R+y,p.yaw-U.m.yaw,6.6*q,c)}
  arrow(R,R,0,6.4*q,'#fff');g.strokeStyle='rgba(243,241,234,.55)';g.lineWidth=1.5*q;g.beginPath();g.arc(R,R,R-q,0,7);g.stroke()}
}
