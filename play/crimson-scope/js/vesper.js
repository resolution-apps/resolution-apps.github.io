// Vesper. Nobody knows her name. A black shell over the lower half of her face, long dark hair, and a rifle that is never far away.
import * as THREE from 'three';
import {Soldier,PAL,POSE} from './soldier.js';
import {headGeo} from './ss/face.js';
import {kitMask} from './ss/kit.js';
import {MODELS} from './models.js';
import {V3,clamp,wrapPi} from './util.js';
PAL.vesper={c:['#2f2f32','#2a2a2d','#343437','#262629'],gear:'#303032',hard:'#212123',skin:'#d0a48c'};
export const FACE='fA';
export const LOOK={kit:'vesper',kitBoot:[.72,.68,.66],kitGain:.92,kitHair:'#2b2528',fem:true,body:'trooper',pal:'vesper',gear:'hair',hair:'hVes',faceId:FACE,hairCol:'#120d10',skin:'#d3a78e',weapon:'sniper',seed:4.37,civ:0,mask:0,glove:['#1c1d20','#17171a','#0e0f11'],boot:'#0f0f11',dirt:.04,scale:1,vesper:1,fat:-.55,makeup:[.8,1,0,0],lip:'#7a1a22',lipK:.75,iris:'#46564b',brow:.6,shape:[-.045,.65,-.35,-.15],scarf:['#6a0d1c','#4c0813','#7d1424','#33060d']};
const cache={};
// the shell: the lower face, smoothed until there are no lips under it, then lifted a little off the skin
function shell(k,l){const id=k+l;if(cache[id])return cache[id];const s=headGeo(k,l),P=s.attributes.position.array.slice(),N=s.attributes.normal.array,I=s.index.array,key=new Map(),m=new Int32Array(P.length/3),R=[];for(let i=0;i<m.length;i++){const q=Math.round(P[i*3]*2e4)+','+Math.round(P[i*3+1]*2e4)+','+Math.round(P[i*3+2]*2e4);let v=key.get(q);if(v===undefined){key.set(q,v=R.length);R.push([P[i*3],P[i*3+1],P[i*3+2],N[i*3],N[i*3+1],N[i*3+2]])}m[i]=v}
 const T=[],nb=R.map(()=>new Set()),kd=s.attributes.aKd?.array;for(let t=0;t<I.length;t+=3){if(kd&&(kd[I[t]]>.5||kd[I[t+1]]>.5||kd[I[t+2]]>.5))continue;const a=m[I[t]],b=m[I[t+1]],c=m[I[t+2]];if(a===b||b===c||a===c)continue;const y=(R[a][1]+R[b][1]+R[c][1])/3,z=(R[a][2]+R[b][2]+R[c][2])/3;if(y>.115||y<-.05||z<-.035)continue;T.push(a,b,c);nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
 const V=R.map(r=>[r[0]+r[3]*.002,r[1]+r[4]*.002,r[2]+r[5]*.002]);for(let it=0;it<70;it++){const W=V.map((v,i)=>{const n=nb[i];if(!n.size)return v;let x=0,y=0,z=0;for(const j of n){x+=V[j][0];y+=V[j][1];z+=V[j][2]}const k=.6,f=1/n.size;return[v[0]+(x*f-v[0])*k,v[1]+(y*f-v[1])*k,v[2]+(z*f-v[2])*k]});for(let i=0;i<V.length;i++)V[i]=W[i]}
 // never inside the face
 const g=new THREE.BufferGeometry(),pos=new Float32Array(V.flat());g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(T);g.computeVertexNormals();const Q=g.attributes.normal.array;let F=V.map((v,i)=>{const r=R[i];return Math.max(0,.0044-((v[0]-r[0])*r[3]+(v[1]-r[1])*r[4]+(v[2]-r[2])*r[5]))}),far=l?2:5;for(let it=0;it<far*3;it++)F=F.map((f,i)=>{const n=[...nb[i]];if(!n.length)return f;return it<far?Math.max(f,...n.map(j=>F[j])):f*.4+n.reduce((a,j)=>a+F[j],0)/n.length*.6});for(let i=0;i<V.length;i++)for(let a=0;a<3;a++)pos[i*3+a]+=Q[i*3+a]*F[i];g.computeVertexNormals();g.userData.keep=1;g.boundingSphere=new THREE.Sphere(V3(0,.05,.03),.2);return cache[id]=g}
let MM=null;const mat=()=>{if(MM)return MM;const m=MM=new THREE.MeshStandardMaterial({color:'#111216',roughness:.34,metalness:.35,side:THREE.DoubleSide,envMapIntensity:1.1});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <color_fragment>',`
 float ax=abs(vQ.x),top=.0905-.62*max(0.,ax-.006)+smoothstep(.016,.052,ax)*(.030+.42*max(0.,ax-.016)),e=min(top-vQ.y,min(vQ.z+.020-.10*max(0.,.04-vQ.y),vQ.y+.034));if(e<0.)discard;
 float px=max(fwidth(e),1e-5),edge=1.-smoothstep(.0016-px,.0016+px,e);float ln=smoothstep(.0011+px,.0011-px,abs(e-.0052));float rg=smoothstep(.0009+px,.0009-px,ax)*step(vQ.y,.060)*step(.0,vQ.z);
 // three slots each side to breathe through
 float vt=0.;for(int i=0;i<3;i++){vec2 q=vec2(ax-.0165-float(i)*.0062,vQ.y-.030-float(i)*.0020);vt=max(vt,smoothstep(.0014+px,.0014-px,abs(q.x-q.y*.35))*smoothstep(.0085+px,.0085-px,abs(q.y)));}vt*=step(.03,vQ.z);
 diffuseColor.rgb*=1.-.55*edge;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.012,.035),ln);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.002),max(vt,rg*.7));`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.22,.006,.018)*ln;')};m.customProgramCacheKey=()=>'vesper';return m};
// the mask of her 3D model: matt black, with a red edge that glows a little
let KM=null;const kitMat=()=>{if(KM)return KM;const m=KM=new THREE.MeshStandardMaterial({color:'#0d0d10',roughness:.62,metalness:.05,side:THREE.DoubleSide,envMapIntensity:1});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aRed;varying float vRed;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRed=aRed;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vRed;').replace('#include <color_fragment>','diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.012,.035),step(.5,vRed));').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(.22,.006,.018)*step(.5,vRed);')};m.customProgramCacheKey=()=>'vesperKit';return m};
export function putMask(s){const add=l=>{const me=s.kit?new THREE.Mesh(kitMask(s.kit,l),kitMat()):new THREE.Mesh(shell(s.o.faceId||FACE,l),mat());me.matrixAutoUpdate=false;me.castShadow=true;me.visible=l===0;s.group.add(me);s.att.push({me,b:MODELS.bones.indexOf('head')});return me};s.vm=[add(0)];return s}
export const takeOff=(s,on=false)=>{for(const m of s.vm||[])m.visible=on};
export function makeVesper(o={}){const s=new Soldier({...LOOK,...o});putMask(s);return s}
// ---- how she fights ----
POSE.kneel=(p=>{p[29]=.15;p[30]=-.40;p[31]=.17;p[33]=-.15;p[34]=-.40;p[35]=.17;p[6]=.20;p[9]=.16;return p})(POSE.kneelup.slice());
const _a=V3(),_b=V3(),_c=V3(),gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
// a smoke grenade at her feet: when it clears she is somewhere else
export function smoke(G,p,k=1){const L=G.fx.light;for(let i=0;i<42*k;i++){const a=Math.random()*6.283,s=.3+Math.random()*2.6,g=.42+Math.random()*.2;G.fx.p({x:p.x+Math.cos(a)*.3,y:p.y+.2+Math.random()*1.3,z:p.z+Math.sin(a)*.3,vx:Math.cos(a)*s,vy:.25+Math.random()*1.0,vz:Math.sin(a)*s,s:.45+Math.random()*.5,gr:.55,a:.55,l:2.2+Math.random()*2,c:[g*L.r,g*L.g,g*L.b*1.03],dr:1.7,w:.5,vr:Math.random()-.5})}G.au.play('whoosh',{v:.5,r:.7})}
const hide=a=>{a.gone=true;a.s.group.visible=false;if(a.s.gun)a.s.gun.visible=false;if(a.gl)a.gl.visible=false;a.beam&&(a.beam.visible=false)};
const show=a=>{a.gone=false;a.s.group.visible=true;if(a.s.gun)a.s.gun.visible=true};
export{hide as vesHide,show as vesShow};
// she is hit hard enough to bring anyone else down
export function vesHit(a,dir,pt,part){const G=a.G;a.hp=100;if(a.slipT>0||a.down)return null;const c=Math.cos(a.ry),q=Math.sin(a.ry);if(!a.doll){a.s.act=null;a.s.react(part,dir.x*c-dir.z*q,dir.x*q+dir.z*c,0,1.5);a.s.ouch(part)}a.aimT=0;a.warned=false;a.mode='down';
 if(a.doll){a.out=true;a.slipT=.01;G.story?.event('doll',a);return'slip'}
 if(a.wt){a.wt.hits++;a.slipT=.75;if(a.beam)a.beam.visible=false;G.story?.event('watch',a);return'slip'}
 a.stg=(a.stg||0)+1;if(G.L.fin&&a.stg<3){a.slipT=.95;a.stay=1;G.story?.event('stage',a);return'slip'}a.out=true;if(G.L.fin)a.down=1;else a.slipT=.95;G.story?.event('beaten',a);return'slip'}
// runs before everything else she could be doing. true: nothing else to do this moment
export function vesTick(a,dt){const G=a.G,s=a.s;a.t+=dt;
 if(a.down){a.aiming=false;s.animate(dt,{pose:'kneel',rate:4,root:a.root(),still:true});a.sync();return true}
 if(a.slipT>0){const o=a.slipT;a.slipT-=dt;a.aiming=false;if(a.doll){for(let i=0;i<14;i++)G.fx.p({x:a.p.x,y:a.p.y+.7+Math.random()*.7,z:a.p.z,vx:gauss()*1.3,vy:gauss()+1,vz:gauss()*1.3,s:.05,gr:.02,a:.9,l:1.2,c:[.5,.4,.2],dr:1,w:-3});hide(a);return true}s.animate(dt,{pose:'clutch',rate:10,root:a.root(),still:true});a.sync();if(o>.55&&a.slipT<=.55)smoke(G,a.p);if(a.slipT<=0){if(a.stay){a.stay=0;a.hideOut();a.mt=4.5+Math.random()*2}else hide(a);if(a.wt){a.wt.t=0;a.wt.st='wait'}}return true}
 if(a.wt){watch(a,dt);return true}
 return false}
// in the streets she stands on a roof with a red light. It settles on you, then she fires. Break the line and she has to start again
function beam(G){const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,5,1,true).translate(0,.5,0).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(5,.10,.12),transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.frustumCulled=false;m.renderOrder=9;m.visible=false;G.world.scene.add(m);return m}
function watch(a,dt){const G=a.G,w=a.wt,s=a.s,p=G.pl;w.t+=dt;if(!a.beam)a.beam=beam(G);const ez=G.diff.dmg<.6?1.5:G.diff.dmg>1.2?.8:1;
 if(w.st==='wait'){hide(a);if(G.over||w.n>=w.max||w.hits>=2)return;if(w.t<(w.n?13:w.first))return;const c=w.spots.filter(q=>(q!==w.at||w.spots.length<2)&&G.world.clear2(_a.set(q[0],q[2]+1.5,q[1]),G.eye(_b))&&Math.hypot(q[0]-p.p.x,q[1]-p.p.z)>12);if(!c.length||G.run.ride)return;const q=c[Math.random()*c.length|0];w.at=q;w.n++;w.t=0;w.st='aim';w.sh=0;a.p.set(q[0],q[2],q[1]);a.fy=q[2];show(a);a.aimT=0;a.lx=V3().copy(p.p).setY(p.p.y+.2);a.lx.x+=4;a.ry=Math.atan2(p.p.x-a.p.x,p.p.z-a.p.z);G.story?.event(w.n===1?'laser':'laser2',a);return}
 const e=_b.copy(p.p);e.y+=p.eh*.72;const ry=Math.atan2(a.lx.x-a.p.x,a.lx.z-a.p.z);a.ry+=wrapPi(ry-a.ry)*(1-Math.exp(-7*dt));
 if((a.sc=(a.sc||0)-dt)<=0){a.sc=.12;a.los=G.world.clear2(a.eye(_a),e)}if(a.los){const k=1-Math.exp(-(w.rest>0?1.2:3.2)*dt);a.lx.lerp(e,k)}else{a.lx.x+=Math.sin(a.t*2.1)*.5*dt;a.lx.z+=Math.cos(a.t*1.7)*.5*dt}
 w.rest=Math.max(0,(w.rest||0)-dt);const off=a.lx.distanceTo(e);if(a.los&&!w.rest&&off<.8)a.aimT+=dt/(1.9*ez);else a.aimT=Math.max(0,a.aimT-dt*.8);
 const ap=clamp(Math.atan2(a.lx.y-(a.p.y+1.45),Math.hypot(a.lx.x-a.p.x,a.lx.z-a.p.z)),-.75,.5);s.animate(dt,{pose:'aim',aimP:ap,rate:7,root:a.root(),still:true});a.aiming=true;a.sync();s.group.updateMatrixWorld(true);
 const m=s.muzzle(V3()),d=_c.copy(a.lx).sub(m),l=d.length();d.normalize();const h=G.world.cast(m,_a.copy(m).addScaledVector(d,l+30),{see:1}),L=h?h.p.distanceTo(m):l+30,b=a.beam;b.visible=!w.rest&&!G.over;b.position.copy(m);b.quaternion.setFromUnitVectors(_a.set(0,0,1),d);const th=.004+.006*a.aimT;b.scale.set(th,th,L);b.material.opacity=.32+.5*a.aimT*(.7+.3*Math.sin(a.t*(14+20*a.aimT)));if(b.visible&&h)G.fx.p({x:h.p.x-d.x*.03,y:h.p.y-d.y*.03,z:h.p.z-d.z*.03,s:.045,gr:0,a:.8,l:.035,c:[7,.2,.2],w:0,add:1});
 if(a.aimT>=1&&!G.over){a.aimT=0;w.rest=2.1*ez;w.sh++;const v=780,q=_a.copy(e).sub(m);q.y+=4.9*(q.length()/v)**2;q.normalize();const sg=.004+.0025*Math.min(6,p.speed);q.x+=gauss()*sg;q.y+=gauss()*sg*.5;q.z+=gauss()*sg;q.normalize();s.recoil=2.2;s.play('bolt','aim');G.fx.flash(m,q.clone(),1.2,false);G.bullets.push({p:m.clone(),v:q.clone().multiplyScalar(v),t:0,bc:.2,dmg:30*Math.max(.35,G.run.D.dmg),en:a,o:m.clone(),tr:1});G.au.foe('sn',a.dist(),G.pan(m))}
 if(w.sh>=3||w.t>26){if(!w.rest||w.t>26){w.st='wait';w.t=0;smoke(G,a.p,.8);hide(a)}}}
export const giveWatch=(a,o)=>{a.wt={st:'wait',t:0,n:0,hits:0,hit0:0,sh:0,max:3,first:14,spots:[],...o};a.out=true;hide(a)};
