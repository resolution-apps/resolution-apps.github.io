// The player's gloved hands. Every finger joint is a bone, so hands can really hold, pinch, slap and let go.
import * as THREE from 'three';
import {V3,clamp} from '../util.js';
import {HAND} from './handmodel.js';
const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
// one part of the player's arm: the sleeve ('g') or the hand itself ('h'); the right one is the left one mirrored
const geo={};function read(d,s){const sg=s==='L'?1:-1,g=new THREE.BufferGeometry(),p=dec(d.p,Int16Array),n=dec(d.nr,Int8Array),P=new Float32Array(d.n*3),N=new Float32Array(d.n*3),A=new Float32Array(d.n),B=(a,k,z)=>new THREE.BufferAttribute(a,k,z);
 for(let i=0;i<d.n;i++){for(let a=0;a<3;a++){const k=a===0?sg:1;P[i*3+a]=k*p[i*3+a]/16000;N[i*3+a]=k*n[i*4+a]/127}A[i]=n[i*4+3]/127}
 g.setAttribute('position',B(P,3));g.setAttribute('normal',B(N,3));g.setAttribute('aAO',B(A,1));if(d.m)g.setAttribute('aMat',B(dec(d.m,Uint8Array),4,true));if(d.e){g.setAttribute('aE',B(dec(d.e,Uint8Array),4,true));const R=new Float32Array(d.n*3);for(let i=0;i<R.length;i++)R[i]=p[i]/16000;g.setAttribute('aRs',B(R,3))}
 g.setAttribute('skinIndex',B(dec(d.bi,Uint8Array),4));g.setAttribute('skinWeight',B(dec(d.bw,Uint8Array),4,true));
 const ix=dec(d.i,Uint16Array);if(sg<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(B(ix,1));g.boundingSphere=new THREE.Sphere(V3(),1);g.userData.keep=1;return g}
const handGeo=(s,k)=>geo[s+k]||(geo[s+k]=read(HAND[k],s));
// everybody else: the same hand frozen in a pose
const still={};export function stillHand(side,name,l=0){const id=side+name+l;if(still[id])return still[id];const h=new Hand(side,null,null);h.pose(HP[name]||HP.hang);h.g.updateMatrixWorld(true);const src=geo[side+'n'+l]||(geo[side+'n'+l]=read(HAND.l[l],side)),g=new THREE.BufferGeometry(),P=src.attributes.position.array,N=src.attributes.normal.array,I=src.attributes.skinIndex.array,W=src.attributes.skinWeight.array,n=P.length/3,p=new Float32Array(n*3),q=new Float32Array(n*3),inv=h.rest.map((m,i)=>new THREE.Matrix4().multiplyMatrices(h.b[i].matrixWorld,m)).map(m=>m.elements);
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],a=N[i*3],b=N[i*3+1],c=N[i*3+2];for(let k=0;k<4;k++){const w=W[i*4+k]/255;if(!w)continue;const e=inv[I[i*4+k]];for(let j=0;j<3;j++){p[i*3+j]+=w*(e[j]*x+e[4+j]*y+e[8+j]*z+e[12+j]);q[i*3+j]+=w*(e[j]*a+e[4+j]*b+e[8+j]*c)}}const l2=Math.hypot(q[i*3],q[i*3+1],q[i*3+2])||1;for(let j=0;j<3;j++)q[i*3+j]/=l2}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));for(const k of['aAO','aE','aRs'])g.setAttribute(k,src.attributes[k]);g.setIndex(src.index);g.boundingSphere=new THREE.Sphere(V3(0,.06,0),.2);return still[id]=g}
// degrees: index base, index middle, middle b, m, ring b, m, little b, m, thumb across the palm, thumb base, thumb end, spread
export const HP={
 hang:[16,24,22,32,28,38,32,42,2,0,12,1.5],point:[2,4,62,78,68,82,70,82,54,20,38,0],phone:[40,40,44,42,46,44,46,48,34,2,12,2],case:[78,84,80,86,80,86,78,86,58,24,34,-1],type:[30,34,32,36,32,38,34,38,16,4,8,3],smoke:[14,24,18,26,40,50,48,56,34,12,20,0],npcTrigger:[24,42,64,80,70,82,72,82,60,14,28,0],npcFore:[52,56,56,58,58,60,58,60,46,8,20,2],npcSupp:[58,56,60,58,62,60,64,60,30,4,16,1],

 open:[6,8,4,8,6,10,10,12,8,0,0,5],relax:[26,34,32,42,38,48,42,50,20,10,12,1],
 grip:[60,72,66,80,70,82,72,82,62,16,30,0],trigger:[24,42,64,80,70,82,72,82,60,14,28,0],
 fore:[52,56,56,58,58,60,58,60,46,8,20,2],mag:[64,34,66,34,66,36,64,36,66,10,18,0],hold:[50,46,54,48,58,50,60,50,60,12,20,1],
 knob:[58,62,62,66,58,60,52,56,64,20,34,0],fist:[82,92,86,96,86,96,86,94,70,30,44,-2],slap:[10,10,8,8,8,10,10,12,4,-6,0,3],
 press:[22,30,58,64,64,70,66,72,30,14,10,0],flick:[30,24,34,26,38,30,42,34,52,-8,-4,3],cup:[34,38,34,36,36,38,40,42,34,4,14,2]
};
const FIN=['i','m','r','p'],_q=new THREE.Quaternion(),_a=V3(),_b=V3(),Y=V3(0,1,0);
export class Hand{
 constructor(side,mat,glove){this.s=side==='L'?1:-1;const s=this.s,bones=HAND.bones.map(()=>new THREE.Bone()),I=Object.fromEntries(HAND.bones.map((n,i)=>[n,i])),at=n=>V3(HAND.at[n][0]*s,HAND.at[n][1],HAND.at[n][2]),dr=n=>V3(HAND.dir[n][0]*s,HAND.dir[n][1],HAND.dir[n][2]);
  this.g=new THREE.Group();this.b=bones;this.I=I;this.g.add(bones[I.arm],bones[I.palm]);this.ax={};const palm=V3(s,0,0);
  for(const f of[...FIN,'t'])for(let k=0;k<3;k++){const b=bones[I[f+k]],p=at(f+k);if(k===0){bones[I.palm].add(b);b.position.copy(p)}else{bones[I[f+(k-1)]].add(b);b.position.copy(p).sub(at(f+(k-1)))}const to=f==='t'?V3(.62*s,.10,-.75).normalize():palm;this.ax[f+k]=V3().crossVectors(dr(f+k),to).normalize()}
  this.g.updateMatrixWorld(true);this.rest=bones.map(b=>b.matrixWorld.clone().invert());if(mat){const sk=new THREE.Skeleton(bones),put=(k,mt)=>{const m=new THREE.SkinnedMesh(handGeo(side,k),mt);m.frustumCulled=false;m.bind(sk,new THREE.Matrix4());this.g.add(m);return m};this.m=put('g',mat);this.k=put('h',glove);this.k.userData.gl=1}this.p=HP.relax.slice();this.elbow=V3(0,-1,0);this.pose(this.p)}
 // the mesh follows its bones, which live under the hand's own group
 pose(p){const D=Math.PI/180,b=this.b,I=this.I,A=this.ax,s=this.s;FIN.forEach((f,j)=>{const a=p[j*2]*D,c=p[j*2+1]*D;b[I[f+0]].quaternion.setFromAxisAngle(A[f+0],a);const sp=p[11]*D*[1.4,.35,-.6,-1.5][j];if(sp)b[I[f+0]].quaternion.premultiply(_q.setFromAxisAngle(_a.set(1,0,0),sp));b[I[f+1]].quaternion.setFromAxisAngle(A[f+1],c);b[I[f+2]].quaternion.setFromAxisAngle(A[f+2],c*.72)});
  b[I.t0].quaternion.setFromAxisAngle(A.t0,p[9]*D).premultiply(_q.setFromAxisAngle(Y,p[8]*D*s));b[I.t1].quaternion.setFromAxisAngle(A.t1,p[10]*D);b[I.t2].quaternion.setFromAxisAngle(A.t2,p[10]*D*.9)}
 // point the forearm at an elbow, in the space the hand's group lives in
 arm(e,k=1){_a.copy(e).sub(this.g.position).applyQuaternion(_q.copy(this.g.quaternion).invert()).normalize();_b.set(0,-1,0);const c=clamp(_a.dot(_b),-1,1),an=Math.acos(c),mx=1.0;if(an>mx){const ax=V3().crossVectors(_b,_a).normalize();_a.copy(_b).applyAxisAngle(ax,mx)}_q.setFromUnitVectors(_b,_a);this.b[this.I.arm].quaternion.slerp(_q,k)}
}
export const mixPose=(a,b,t,o)=>{for(let i=0;i<12;i++)o[i]=a[i]+(b[i]-a[i])*t;return o};
