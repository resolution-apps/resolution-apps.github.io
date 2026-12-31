// Things that break: window glass, crates, tables, thin walls, room lamps. And the pieces that fly off, bounce and stay where they land.
import * as THREE from 'three';
import {GB,M,V3,clamp,lerp,TAU} from './util.js';
import {stdMat} from './world.js';
import {hideProp} from './scan.js';
const _p=V3(),_q=new THREE.Quaternion(),_s=V3(),_m=new THREE.Matrix4(),_ax=V3(),_a=V3(),_b=V3(),R=()=>Math.random()-.5;
const N={wood:240,stone:300,glass:260};
export class Wreck{
 constructor(G){this.G=G}
 attach(k){const w=this.w=this.G.world,sc=w.scene;this.k=k;this.live=[];this.K={};this.bin=new Map();
  const mk=(n,g,m)=>{const im=new THREE.InstancedMesh(g,m,N[n]);im.count=0;im.frustumCulled=false;im.castShadow=n!=='glass';im.receiveShadow=true;im.setColorAt(0,new THREE.Color(1,1,1));sc.add(im);this.K[n]={im,i:0,n:N[n]}};
  const box=c=>new GB().box(1,1,1,M(0,0,0),c).build();
  mk('wood',box([.95,.9,.8]),stdMat(w.T,'planks'));mk('stone',box([.92,.9,.86]),stdMat(w.T,'concrete'));
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,-.4,.55,0,-.15,-.1,0,.5],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));mk('glass',g,this.gm||(this.gm=new THREE.MeshStandardMaterial({color:'#b9cccc',roughness:.05,metalness:.3,envMapIntensity:1.8,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false})))}
  if(this.G.L.run)for(const it of this.G.run.items||[])if(it.type==='use')for(const q of w.breaks)if(q.kind==='wood'&&Math.hypot(q.p.x-it.x,q.p.z-it.z)<1.9)q.gone=1;
  for(const q of w.wins||[]){if(q.pre)this.shatter(q,null,1);const c=Math.floor(q.p.x/8)*4096+Math.floor(q.p.z/8);let l=this.bin.get(c);if(!l)this.bin.set(c,l=[]);l.push(q)}}
 // one loose piece. s: size on three axes
 bit(n,p,v,s,o={}){const K=this.K?.[n];if(!K)return;const i=K.i++%K.n;K.im.count=Math.max(K.im.count,Math.min(K.n,i+1));for(let j=this.live.length-1;j>=0;j--)if(this.live[j].K===K&&this.live[j].i===i){this.live.splice(j,1);break}const e={K,i,p:p.clone(),v:v.clone(),s,q:new THREE.Quaternion().setFromAxisAngle(_ax.set(R(),R(),R()).normalize(),Math.random()*TAU),w:V3(R()*18,R()*18,R()*18),t:0,h:Math.min(...s)*.5+.006,flat:n!=='stone'};if(o.c){K.im.setColorAt(i,_c.setRGB(...o.c));K.im.instanceColor.needsUpdate=true}this.put(e);this.live.push(e)}
 put(e){_m.compose(e.p,e.q,_s.set(...e.s));e.K.im.setMatrixAt(e.i,_m);e.K.im.instanceMatrix.needsUpdate=true}
 update(dt){if(!this.w)return;const w=this.w;for(let i=this.live.length-1;i>=0;i--){const e=this.live[i];e.t+=dt;e.v.y-=9.8*dt;e.v.multiplyScalar(Math.exp(-.25*dt));e.p.addScaledVector(e.v,dt);const l=e.w.length();if(l>.01)e.q.premultiply(_q.setFromAxisAngle(_ax.copy(e.w).divideScalar(l),l*dt));
   const y=w.support(e.p.x,e.p.z,e.p.y+.12)+e.h;let done=0;if(e.p.y<y){e.p.y=y;if(e.v.y<-1.1){e.v.y*=-.26;e.v.x*=.55;e.v.z*=.55;e.w.multiplyScalar(.45)}else{e.v.set(0,0,0);if(e.flat){ // settles on its broad side
      let k=0;for(let a=1;a<3;a++)if(e.s[a]<e.s[k])k=a;if(e.K===this.K.glass)k=1;_a.set(k===0?1:0,k===1?1:0,k===2?1:0).applyQuaternion(e.q);if(_a.y<0)_a.negate();e.q.premultiply(_q.setFromUnitVectors(_a,_b.set(0,1,0)));}done=1}}
   if(e.t>7)done=1;this.put(e);if(done)this.live.splice(i,1)}}
 // take away the geometry between two vertices of a merged mesh
 cut([at,s,e],q){if(!at)return;const A=at.array,z0=q&&A.slice(s*3,e*3),x=A[s*3],y=A[s*3+1],z=A[s*3+2];for(let i=s;i<e;i++){A[i*3]=x;A[i*3+1]=y;A[i*3+2]=z}at.addUpdateRange(s*3,(e-s)*3);at.needsUpdate=true;if(q)(q.sv=q.sv||[]).push([at,s*3,z0,A.slice(s*3,e*3)])}
 // teeth of glass stay in the frame
 teeth([at,s,e,co],Q){if(!at)return;const z0=Q&&at.array.slice(s*3,e*3);if(co&&co.array[s*3]===1){for(let i=s*3;i<e*3;i++)co.array[i]=3;co.addUpdateRange(s*3,(e-s)*3);co.needsUpdate=true}const A=at.array;for(let i=s;i<e;i+=3){const g=k=>[A[(i+k)*3],A[(i+k)*3+1],A[(i+k)*3+2]],a=g(0),b=g(1),c=g(2),t=Math.random()<.34?0:.10+Math.random()*.30;for(let q=0;q<3;q++){const m=(a[q]+b[q])/2;if(t)A[(i+2)*3+q]=lerp(m,c[q],t);else{A[(i+1)*3+q]=A[(i+2)*3+q]=a[q]}}}at.addUpdateRange(s*3,(e-s)*3);at.needsUpdate=true;if(Q)(Q.sv=Q.sv||[]).push([at,s*3,z0,A.slice(s*3,e*3)])}
 // which window, if any, did a round strike on the face of a building
 window(p){const L=this.bin?.get(Math.floor(p.x/8)*4096+Math.floor(p.z/8));let r=null;const t=l=>{if(l)for(const q of l){const dx=p.x-q.p.x,dy=p.y-q.p.y,dz=p.z-q.p.z;if(Math.abs(dy)>q.h||Math.abs(dx*q.n.x+dz*q.n.z)>.34)continue;if(Math.abs(dx*q.n.z-dz*q.n.x)<q.w){r=q;return}}};t(L);if(!r)for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){t(this.bin?.get(Math.floor((p.x+i*2)/8)*4096+Math.floor((p.z+j*2)/8)));if(r)break}return r}
 shatter(q,v,quiet){if(q.gone)return;q.gone=1;if(!quiet)this.G.duo.broke(q,!this.w.breaks.includes(q));if(!quiet){q.gt=this.G.time;this.G.film?.broke(q)}for(const r of q.R)this.teeth(r,quiet?null:q);if(q.col){q.col.off=true;q.col.top=q.col.bot=-999}if(quiet)return;const G=this.G,d=q.p.distanceTo(G.cam.position),far=d>90&&!G.scoped,n=far?5:Math.round(clamp(q.w*q.h*26,7,20)),sz=clamp(d/900,.05,.16);for(let i=0;i<n;i++){const u=R()*2*q.w,t=R()*2*q.h,p=_p.set(q.p.x+q.n.z*u,q.p.y+t,q.p.z-q.n.x*u);const s=sz*(.5+Math.random()*1.5),out=(v?clamp(v.x*q.n.x+v.z*q.n.z,-1,1)*1.6:0)+R()*2.2;this.bit('glass',p,_a.set(q.n.x*out+R()*.8,R()*1.2,q.n.z*out+R()*.8),[s,1,s*(.6+Math.random())])}
  for(let i=0;i<(far?4:10);i++)G.fx.p({x:q.p.x+q.n.z*R()*q.w*2,y:q.p.y+R()*q.h*2,z:q.p.z-q.n.x*R()*q.w*2,vx:q.n.x*R()*3,vy:R()*2,vz:q.n.z*R()*3,s:.006+Math.random()*.010,a:.9,l:.7+Math.random()*.4,c:[.75*G.fx.light.r,.82*G.fx.light.g,.85*G.fx.light.b],dr:.4,w:0,gy:9.8,fr:1});
  this.say(q.p,'shatter',clamp(26/(d+14),.10,.8))}
 say(p,n,v,o){const G=this.G,d=p.distanceTo(G.pl.p);G.after(G.kc?0:d/G.air.a,()=>G.au.play(n,{o,v,pan:G.pan(p),lp:clamp(14000*Math.exp(-d/260),1400,14000),rev:v*.25,sp:.08}))}
 // damage to something breakable. how: 1 for an explosion
 hurt(q,n,p,v,how){if(q.gone)return;if(q.kind==='glass'){this.shatter(q,v);return}q.hp-=how?n:n*(q.soak??1);if(q.hp<=0)this.burst(q,p,v,how);else if(!how&&this.w&&Math.random()<.6)this.chips(p,v,q.kind==='wall'?'stone':'wood',1,q.c)}
 chips(p,v,n,k=2,c){for(let i=0;i<k;i++){const s=.02+Math.random()*.045;this.bit(n,p,_a.set(-v.x*(1+Math.random()*2.4)+R()*2.4,1+Math.random()*2.4,-v.z*(1+Math.random()*2.4)+R()*2.4),n==='wood'?[s*.5,s*.4,s*2.6]:[s,s*.8,s*1.2],{c})}}
 burst(q,p,v,how){q.gone=1;const G=this.G,w=this.w;G.duo.broke(q,false);q.gt=G.time;G.film?.broke(q);if(q.lamp){q.lamp.on=false;for(const[at,s,e,co]of q.R)if(co){const A=co.array;for(let i=s*3;i<e*3;i++)A[i]=.03;co.addUpdateRange(s*3,(e-s)*3);co.needsUpdate=true}for(const c of q.cols){c.off=true;c.top=c.bot=-999}G.fx.puff(q.p,[0,-1,0],'metal',.5);this.say(q.p,'shatter',.45);G.lampsMoved=true;return}
  for(const r of q.R)this.cut(r,q);for(const a of q.pr||[])if(!a.gone){for(const[im,i]of a.im||[]){im.getMatrixAt(i,_m);(q.pv=q.pv||[]).push([im,i,_m.clone()])}hideProp(a)}for(const c of q.cols){c.off=true;c.top=c.bot=-999}const d=v||V3(),big=how?3.2:1.2,B=q.box;
  if(q.kind==='wood'){const n=Math.round(clamp(B.w*B.h*B.d*13,7,20));for(let i=0;i<n;i++){const P=_p.set(q.p.x+R()*B.w,q.p.y+R()*B.h,q.p.z+R()*B.d),L=.25+Math.random()*Math.max(B.w,B.d)*.7;this.bit('wood',P,_a.set((P.x-q.p.x)*2.4*big+d.x*1.5+R(),.7+Math.random()*2.2*big*.6,(P.z-q.p.z)*2.4*big+d.z*1.5+R()),[.07+Math.random()*.10,.022,L])}for(let i=0;i<5;i++)G.fx.puff(_p.set(q.p.x+R()*B.w,q.p.y+R()*B.h*.7,q.p.z+R()*B.d),[R(),.6,R()],'wood',.8);this.say(q.p,'splinter',clamp(24/(q.p.distanceTo(G.pl.p)+12),.12,.95))}
  else{const c=q.c||[.85,.82,.78],hz=B.w>B.d,n=how?30:22;for(let i=0;i<n;i++){const s=.07+Math.random()*Math.random()*.24,P=_p.set(q.p.x+R()*B.w,q.y0+Math.random()*B.h,q.p.z+R()*B.d);this.bit('stone',P,_a.set(d.x*(1+Math.random()*2)*big+R()*1.4+(hz?0:R()*2*big),Math.random()*1.6,d.z*(1+Math.random()*2)*big+R()*1.4+(hz?R()*2*big:0)),[s*1.5,s*.8,s],{c:c.map(x=>x*(.75+Math.random()*.4))})}
   for(let i=0;i<14;i++){const P=_p.set(q.p.x+R()*B.w,q.y0+Math.random()*B.h,q.p.z+R()*B.d),l=G.fx.light;G.fx.p({x:P.x,y:P.y,z:P.z,vx:d.x*2+R()*2.2,vy:.3+R(),vz:d.z*2+R()*2.2,s:.35,gr:1.1,a:.42,l:2.2+Math.random()*2.4,c:[.62*l.r,.58*l.g,.52*l.b],dr:2.2,w:.3,vr:R()*.6,fr:Math.random()<.5?0:3})}this.say(q.p,'crumble',clamp(28/(q.p.distanceTo(G.pl.p)+12),.15,1));G.after(0,()=>this.edges(q,B,hz,c))}
  G.run?.L&&G.L.run&&G.run.renav(q.p.x,q.p.z,Math.max(B.w,B.d)*.5+1);for(const a of G.actors)if(!a.dead&&!a.gone&&a.p.distanceTo(q.p)<9)a.nerve_?.(.10)}
 // broken masonry round the hole, and a low heap in it. A side is left open where the next panel is gone as well
 edges(q,B,hz,c){const L=hz?B.w:B.d,t=hz?B.d:B.w,br=q.mat==='plaster'||q.mat==='brick',mt=stdMat(this.w.T,br?'brick':q.mat==='planks'?'planks':'concrete'),cc=br?[1.15,1.1,1.05]:c,G=[new GB(),new GB(),new GB()],at=(g,u,y,ww,hh,dd,r=0)=>{const k=.72+Math.random()*.42;g.box(hz?ww:dd,hh,hz?dd:ww,M(q.p.x+(hz?u:0),q.y0+y,q.p.z+(hz?0:u),0,0,hz?r:0),cc.map(x=>x*k),{ch:.012,uo:Math.random()*3})};
  const nb=s=>this.w.breaks.find(o=>o!==q&&o.kind==='wall'&&o.gone&&Math.abs(o.p.x-q.p.x-(hz?s*L:0))<.4&&Math.abs(o.p.z-q.p.z-(hz?0:s*L))<.4);
  for(const s of[-1,1]){const o=nb(s);if(o){const m=o.sd?.[s<0?1:0];if(m)m.visible=false;continue}for(let y=.1;y<B.h;y+=.2){const w=.05+Math.random()*.27*(y<.5||y>B.h-.4?1.35:1);at(G[s<0?0:1],s*(L/2-w/2+.02),y,w,.205,t*.96)}}
  for(let u=-L/2;u<L/2-.05;u+=.2){const h=.04+Math.random()*.24;at(G[2],u+.1,B.h-h/2+.01,.205,h,t*.96);const h2=.04+Math.random()*.16;at(G[2],u+.1,h2/2+.02,.21,h2,t*(1.1+Math.random()*.7),R()*.3)}
  q.sd=G.map(g=>{if(!g.count)return null;const m=new THREE.Mesh(g.build(),mt);m.castShadow=m.receiveShadow=true;this.w.scene.add(m);return m})}
 // an explosion reaches everything near it
 blast(p,k){if(!this.w)return;for(const q of this.w.wins||[])if(!q.gone){const d=q.p.distanceTo(p);if(d<13*k&&Math.random()<1.25-d/(15*k))this.shatter(q,_b.subVectors(q.p,p).normalize().clone())}for(const q of this.w.breaks){if(q.gone)continue;const x=Math.max(0,Math.abs(p.x-q.p.x)-(q.box?.w||0)/2),z=Math.max(0,Math.abs(p.z-q.p.z)-(q.box?.d||0)/2),y=Math.max(0,Math.abs(p.y-q.p.y)-(q.box?.h||0)/2),d=Math.hypot(x,y,z),r=(q.lamp?7:4.2)*k;if(d<r)this.hurt(q,330*k*(1-d/r),q.p,_b.subVectors(q.p,p).setY(0).normalize().clone(),1)}}
 // a round struck c at p. Returns the material to use for the effect
 strike(b,h){const v=_ax.copy(b.v).normalize().clone(),c=h.col;if(c?.brk){this.hurt(c.brk,b.dmg,h.p,v);return h.mat}
  if(c&&!c.owner&&!c.moving&&['concrete','wood','metal'].includes(h.mat)&&this.w.wins?.length){const q=this.window(h.p);if(q){if(!q.gone){this.shatter(q,v);return'glass'}return'none'}}
  if(b.pl&&!h.lost&&['concrete','asphalt','rock','wood'].includes(h.mat)&&(this.G.scoped||h.p.distanceTo(this.G.pl.p)<45)&&Math.random()<.75)this.chips(h.p,_a.set(-h.n[0],0,-h.n[2]).clone(),h.mat==='wood'?'wood':'stone',b.dmg>90?4:1+(Math.random()*2|0));return h.mat}
}
const _c=new THREE.Color();
