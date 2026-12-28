// Records what everyone did during the mission and plays the winning shots back as a short film.
import * as THREE from 'three';
import {V3,clamp,lerp,smooth,damp} from './util.js';
const RATE=1/24,KEEP=8,MAX=6;
const _a=V3(),_b=V3(),_c=V3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_m=new THREE.Matrix4(),_p=V3(),_s=V3(),Z=V3(0,0,1),UP=V3(0,1,0);
export class Reel{
 constructor(G){this.G=G;this.clear()}
 clear(){this.buf=[];this.open=[];this.clips=[];this.ms=null;this.acc=0;this.on=false}
 // ---- recording ----
 frame(){const G=this.G,A=[];for(const a of G.actors){const s=a.s,n=s.pos.length,d=new Float32Array(10+n*7+48+16);const g=s.group;d[0]=a.gone||!g.visible?0:1;d[1]=g.position.x;d[2]=g.position.y;d[3]=g.position.z;d[4]=g.quaternion.x;d[5]=g.quaternion.y;d[6]=g.quaternion.z;d[7]=g.quaternion.w;d[8]=g.scale.x;d[9]=s.rp&&!s.dp?1:0;let o=10;for(let i=0;i<n;i++){const p=s.pos[i],q=s.q[i];d[o++]=p.x;d[o++]=p.y;d[o++]=p.z;d[o++]=q.x;d[o++]=q.y;d[o++]=q.z;d[o++]=q.w}
   const L=s.loose?.g,guns=[L||s.gun,L?s.gun:null,s.hat];guns.forEach((w,k)=>{if(!w)return;if(w.parent===g){_m.multiplyMatrices(g.matrixWorld,s.gunM)}else{if(w.matrixAutoUpdate)w.updateMatrix();_m.copy(w.matrix)}_m.toArray(d,o+k*16)});o+=48;for(const w of s.wounds){d[o++]=w.x;d[o++]=w.y;d[o++]=w.z;d[o++]=w.w}A.push(d)}
  const M=G.movers.map(m=>{const g=m.g;return[g.position.x,g.position.y,g.position.z,g.rotation.x,g.rotation.y,g.rotation.z]});const K=G.fx.marks;return{t:G.time,A,M,k:[K.blood.im.count,K.pool.im.count,K.hole.im.count]}}
 rec(dt){this.acc+=dt;if(this.acc<RATE)return;this.acc%=RATE;const f=this.frame();this.buf.push(f);while(this.buf.length&&f.t-this.buf[0].t>KEEP)this.buf.shift();for(let i=this.open.length-1;i>=0;i--){const c=this.open[i];c.f.push(f);if(f.t>c.t1)this.open.splice(i,1)}}
 // a winning shot: b is the bullet, with the path it flew
 mark(b,o){if(!b.tl||b.tl.length<3)return;const t=this.G.time,t0=b.tl[0].t;const c={t0:t0-.6,ts:t0,th:t,t1:t+3.4,path:b.tl.slice(),f:this.buf.filter(f=>f.t>=t0-.75),v:b.v.clone(),...o};c.f.push(this.frame());c.p=o.p.clone();this.clips.push(c);this.open.push(c);
  if(this.clips.length>24){const i=this.clips.indexOf(this.clips.slice(0,-6).sort((x,y)=>this.score(x)-this.score(y))[0]);if(i>=0)this.clips.splice(i,1)}}
 score(c){return(c.head?2:0)+c.d/140+(c.big?4:0)+(c.mover?2.5:0)}
 // ---- playing ----
 start(done){const G=this.G;let L=this.clips.slice();if(L.length>MAX){const last=L[L.length-1];L=[last,...L.slice(0,-1).sort((a,b)=>this.score(b)-this.score(a)).slice(0,MAX-1)].sort((a,b)=>a.th-b.th)}if(!L.length)return false;this.L=L;this.done=done;this.on=true;this.i=-1;this.fade=1;this.end=this.frame();
  for(const a of G.actors){const s=a.s;for(const w of[s.loose?.g,s.gun,s.hat])if(w){w.removeFromParent();w.matrixAutoUpdate=false;G.world.scene.add(w)}if(a.gl)a.gl.visible=false}
  G.bullets.length=0;G.kc={reel:1,ph:1};G.scoped=false;G.shake=0;this.next();return true}
 next(){this.i++;this.G.wipe();if(this.i>=this.L.length){this.stop();return}const c=this.c=this.L[this.i];this.u=0;this.g=c.ts-.02;this.hit=false;this.ph=0;this.style=c.mover?0:[0,1,2][this.i%3];if(this.L.length>1&&this.i===this.L.length-1)this.style=0;this.fly=c.th-c.ts;this.dur=clamp(this.fly*2.6,1.25,2.3);this.fade=1;this.G.fx.P.length=0;this.setup(c);this.G.reelText?.(this.i,this.L,c);const G=this.G;G.au.whoosh();G.au.shot(G.L.gun.id,G.L.gun.sup,.62);G.au.slowmo(true);c.en=0}
 stop(){this.on=false;this.G.wipe();this.G.au.slowmo(false);this.apply(this.end,this.end,0);for(const e of this.G.fx.emit)if(e.t0!==undefined)e.off=false;const f=this.done;this.G.bg.visible=false;this.G.kc=null;f?.()}
 // a clear spot beside whoever is hit
 spot(p,d,opts){const w=this.G.world,r=_b.crossVectors(d,UP).normalize().clone();let best=null,bn=0;for(const[a,u,f]of[...opts,[.35,.3,-2.8],[.2,.5,-4.2]])for(const s of[1,-1]){const q=p.clone().addScaledVector(r,s*a).addScaledVector(d,f);q.y+=u;const h=w.height(q.x,q.z)+.3;if(q.y<h)q.y=h;let n=w.clear2(q,p)?this.sees(q,p):0;if(n&&n<3&&a<.5)n+=.7;if(n>bn&&!w.colliders.some(c=>c.r<30&&Math.abs(q.x-c.x)<c.r+.3&&Math.abs(q.z-c.z)<c.r+.3&&!c.see&&w.inBox(c,q))){best=q;bn=n;if(n===3){this.held=false;return q}}}this.held=true;if(best)return best;return p.clone().addScaledVector(d,-3.2).setY(p.y+.5)}
 // checks the drawn scenery too, so no post or railing ends up in front of the camera
 sees(q,p){if(!this.ms){this.ms=[];this.G.world.scene.traverseVisible(m=>{if(m.isMesh&&!m.isSkinnedMesh&&!m.isInstancedMesh&&!m.geometry.isInstancedBufferGeometry&&!m.material.isShaderMaterial&&!m.material.transparent&&m.geometry.index&&!(m.matrixAutoUpdate===false&&m.parent!==this.G.world.scene)&&!this.G.actors.some(a=>a.s.gun===m||a.s.loose?.g===m))this.ms.push(m)});this.rc=new THREE.Raycaster()}let n=0;for(const h of[0,.45,-.5]){const d=_a.copy(p);d.y+=h;d.sub(q);const L=d.length();this.rc.set(q,d.divideScalar(L));this.rc.far=L-.45;if(!this.rc.intersectObjects(this.ms,false).length)n++;else if(h===0)return 0}return n}
 setup(c){const d=_c.copy(c.v).normalize().clone();d.y*=.3;d.normalize();this.d=d;this.side=this.i%2?1:-1;const k=c.mover?3.4:1;this.cam1=this.spot(c.p,d,[[2.7*k,.35*k,-1.2*k],[2.2*k,.2,-2.2*k],[3.3*k,1.0*k,-1.6*k],[1.6*k,.5,-3.2*k],[2.6*k,1.8*k,.6],[4.2*k,2.2*k,-3*k],[.8*k,.5,-4.4*k],[3*k,3*k,2*k]]);this.hold=this.held;this.cam2=this.spot(c.p,d,[[1.5*k,.25,2.5*k],[2.4*k,.4,1.4*k],[2.6*k,.6,-.6],[1.3*k,.4,-2.6*k],[3.4*k,2*k,3*k],[.8*k,.5,-4.2*k]]);if(this.held)this.cam2=this.cam1;if(this.style===1)this.hold=this.held}
 at(c,t){const L=c.path;let i=1;while(i<L.length-1&&L[i].t<t)i++;const a=L[i-1],b=L[i],k=clamp((t-a.t)/Math.max(1e-5,b.t-a.t));return _p.set(lerp(a.x,b.x,k),lerp(a.y,b.y,k),lerp(a.z,b.z,k))}
 update(rdt){const G=this.G,c=this.c,cam=G.cam;this.u+=rdt;let fov=42;let b=null;
  if(this.ph===0){ // the bullet on its way
   const k=clamp(this.u/this.dur);this.g=lerp(c.ts,c.th,k);const p=this.at(c,this.g).clone(),q=this.at(c,Math.min(c.th,this.g+.012)).clone(),d=q.sub(p);if(d.lengthSq()<1e-9)d.copy(this.d);d.normalize();b=p;const r=_b.crossVectors(d,UP).normalize();
   if(this.style===1&&k>.42){cam.position.copy(this.cam2);cam.position.addScaledVector(this.d,-(k-.42)*.5);cam.lookAt(_a.copy(c.p).setY(c.p.y-.05));fov=36}
   else if(this.style===2){const f=lerp(1.5,.55,smooth(0,1,k));cam.position.copy(p).addScaledVector(d,f).addScaledVector(r,this.side*lerp(.22,.12,k));cam.position.y+=.07;cam.lookAt(_a.copy(p).addScaledVector(d,-.6));fov=40}
   else{const s=smooth(0,.9,k);cam.position.copy(p).addScaledVector(d,-lerp(.30,.95,s)).addScaledVector(r,lerp(.09,.24,s)*this.side);cam.position.y+=lerp(.04,.13,s);cam.lookAt(_a.copy(p).addScaledVector(d,lerp(2.5,10,s)));fov=lerp(50,34,s)}
   cam.position.y=Math.max(cam.position.y,G.world.height(cam.position.x,cam.position.z)+.10);
   if(k>=1){this.ph=1;this.u=0;this.g=c.th;const v=c.v;if(c.mover){G.fx.puff(c.p,[-this.d.x,.3,-this.d.z],'metal',1.6);if(c.blast)G.fx.blast(_a.set(c.blast[0],c.blast[1],c.blast[2]),1.2);c.blast?G.au.boom(40,0):G.au.impact('metal',6,0,true);G.au.slowmo(false)}else{G.fx.puff(c.p,[-v.x/900,.2,-v.z/900],'fabric',.5);if(G.set.blood)G.fx.blood(c.p,_a.copy(v).normalize(),c.head?1.3:1);G.au.impact('body',6,0,true,c.head?'head':'');G.au.slowhit();G.au.kill(c.head,1,.6);if(c.a)G.figure(c.a,c.sp,true,c.d);G.au.slowmo(false)}}}
  if(this.ph===1){const u=this.u,ts=lerp(.07,.80,smooth(.35,1.5,u));this.g=Math.min(c.t1,this.g+rdt*ts);while(c.ev&&c.en<c.ev.length&&c.ev[c.en][0]<=this.g){const q=c.ev[c.en++];G.land(q[1],q[2],q[3],q[4],true)}const k=clamp(u/3.8);cam.position.copy(this.style===1?this.cam2:this.cam1).addScaledVector(this.d,.32*k).add(_a.set(0,.10*k,0));const s=c.a?.s;let t=c.p;if(c.mover){const m=c.mover.g.position;t=_a.set(m.x,m.y+1.3,m.z)}else if(s&&!this.hold&&this.g>c.th+.05){const h=s.pos[2];t=_a.copy(h).applyMatrix4(s.group.matrixWorld)}this.look=this.look&&u>rdt*1.5?this.look.lerp(t,1-Math.exp(-4.5*rdt)):t.clone();cam.lookAt(this.look);fov=lerp(40,34,k);if(u>3.8){this.next();if(!this.on)return;return this.update(0)}}
  this.fade=Math.max(0,Math.max(1-this.time()/.22,this.ph===1?smooth(3.5,3.8,this.u):0));
  cam.fov=fov;cam.near=.06;cam.updateProjectionMatrix();cam.updateMatrixWorld();G.camDirs();
  // people and vehicles as they were at this moment
  const F=c.f;let i=1;while(i<F.length-1&&F[i].t<this.g)i++;const A=F[Math.max(0,i-1)],B=F[Math.min(i,F.length-1)];this.apply(A,B,clamp((this.g-A.t)/Math.max(1e-4,B.t-A.t)));
  for(const e of G.fx.emit)if(e.t0!==undefined)e.off=e.t0>this.g;
  G.bg.visible=!!b;if(b){G.bg.position.copy(b);G.bg.quaternion.setFromUnitVectors(Z,_a.copy(this.at(c,Math.min(c.th,this.g+.012))).sub(b).normalize());G.bm.rotation.z+=rdt*22;G.bm.scale.setScalar(1.25)}
  G.focus=(G.focus||V3()).copy(this.ph?c.p:b||c.p);G.fDist=null;G.reelBar?.(this.i,this.ph===0?this.u/this.dur*.42:.42+.58*clamp(this.u/3.8))}
 time(){return this.ph===0?this.u:9}
 apply(A,B,k){const G=this.G;G.actors.forEach((a,n)=>{const s=a.s,x=A.A[n],y=B.A[n],g=s.group;const vis=!!x&&!!x[0];g.visible=vis;for(const w of[s.loose?.g,s.gun,s.hat])if(w)w.visible=false;if(!vis||!y)return;
   const far=x[9]===y[9]&&Math.abs(x[1]-y[1])+Math.abs(x[3]-y[3])>4;if(far)k=k<.5?0:1;g.position.set(lerp(x[1],y[1],k),lerp(x[2],y[2],k),lerp(x[3],y[3],k));g.quaternion.set(x[4],x[5],x[6],x[7]).slerp(_q.set(y[4],y[5],y[6],y[7]),k);g.scale.setScalar(x[8]);
   // a body switches to world-space bones the moment it falls: do not blend across that
   const jump=x[9]!==y[9];const j=jump?(k<.5?0:1):k;if(jump){const z=j?y:x;g.position.set(z[1],z[2],z[3]);g.quaternion.set(z[4],z[5],z[6],z[7])}
   let o=10;for(let i=0;i<s.pos.length;i++){s.pos[i].set(lerp(x[o],y[o],j),lerp(x[o+1],y[o+1],j),lerp(x[o+2],y[o+2],j));s.q[i].set(x[o+3],x[o+4],x[o+5],x[o+6]).slerp(_q.set(y[o+3],y[o+4],y[o+5],y[o+6]),j);o+=7}
   g.updateMatrixWorld(true);s.write();for(const t of s.att)t.me.matrixWorldNeedsUpdate=true;const z=j<.5?x:y;[s.loose?.g||s.gun,s.loose?s.gun:null,s.hat].forEach((w,q)=>{if(!w)return;if(z[o+q*16+15]===0){if(q<2)return;_m.multiplyMatrices(g.matrixWorld,s.bonesM[4].matrixWorld);w.matrix.copy(_m).multiply(_hm.makeTranslation(0,.125,-.01));w.visible=true;w.matrixWorldNeedsUpdate=true;return}w.visible=true;_m.fromArray(x,o+q*16);if(!jump&&x[o+q*16+15]!==0){_m.decompose(_p2,_q,_s);_m.fromArray(y,o+q*16).decompose(_p3,_q2,_s2);w.matrix.compose(_p2.lerp(_p3,k),_q.slerp(_q2,k),_s)}else w.matrix.fromArray(z,o+q*16);w.matrixWorldNeedsUpdate=true});o+=48;s.wounds.forEach((w,i)=>w.set(z[o+i*4],z[o+i*4+1],z[o+i*4+2],z[o+i*4+3]))});
  G.movers.forEach((m,n)=>{const x=A.M[n],y=B.M[n];if(!x||!y)return;m.g.position.set(lerp(x[0],y[0],k),lerp(x[1],y[1],k),lerp(x[2],y[2],k));m.g.rotation.set(lerp(x[3],y[3],k),lerp(x[4],y[4],k),lerp(x[5],y[5],k),'YXZ')});
  const K=G.fx.marks;K.blood.im.count=A.k[0];K.pool.im.count=A.k[1];K.hole.im.count=A.k[2]}
}
const _hm=new THREE.Matrix4(),_p2=V3(),_p3=V3(),_s2=V3();
