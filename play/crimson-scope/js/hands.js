// The player's gloved hands. Every finger joint is a bone, and fingers close on a thing until they touch it.
import * as THREE from 'three';
import {V3,clamp,lerp} from './util.js';
import {HAND} from './handmodel.js';
const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const geo={};function handGeo(s){if(geo[s])return geo[s];const d=HAND.g,sg=s==='L'?1:-1,g=new THREE.BufferGeometry(),p=dec(d.p,Int16Array),n=dec(d.nr,Int8Array),P=new Float32Array(d.n*3),N=new Float32Array(d.n*3),A=new Float32Array(d.n);
 for(let i=0;i<d.n;i++){for(let a=0;a<3;a++){const k=a===0?sg:1;P[i*3+a]=k*p[i*3+a]/16000;N[i*3+a]=k*n[i*4+a]/127}A[i]=n[i*4+3]/127}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('aAO',new THREE.BufferAttribute(A,1));g.setAttribute('aMat',new THREE.BufferAttribute(dec(d.m,Uint8Array),4,true));g.setAttribute('aF',new THREE.BufferAttribute(dec(d.f,Int8Array),4,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(dec(d.bi,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(dec(d.bw,Uint8Array),4,true));
 const ix=dec(d.i,Uint16Array);if(sg<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(V3(),1);g.userData.keep=1;return geo[s]=g}
// ---- glove: knitted back, leather palm and fingertips with stitched seams, moulded rubber guards; sleeve in woven camouflage
export function handMaterial(o){const m=new THREE.MeshStandardMaterial({roughness:.9,metalness:0});const C=c=>new THREE.Color(c),U={uC:{value:o.c.map(C)},uK:{value:C(o.knit)},uL:{value:C(o.leather)},uG:{value:C(o.rubber)}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aMat,aF;attribute float aAO;varying vec4 vMt,vF;varying float vAo;varying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=aMat;vAo=aAO;vF=aF;vB=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vMt,vF;varying float vAo;varying vec3 vB;uniform vec3 uC[4],uK,uL,uG;
float h3(vec3 p){vec3 a=fract(p*vec3(.1031,.1030,.0973));a+=dot(a,a.yxz+33.33);return fract((a.x+a.y)*a.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float gH,gR;`).replace('#include <color_fragment>',`
 vec4 mt=vMt/max(1e-3,dot(vMt,vec4(1.)));{float g=smoothstep(.34,.60,mt.y),o=max(1e-3,1.-mt.y);mt=vec4(mt.x/o*(1.-g),g,mt.z/o*(1.-g),mt.w/o*(1.-g));}float rim=smoothstep(.08,.42,vMt.y)*(1.-smoothstep(.42,.62,vMt.y));vec3 q=vB+vec3(3.,5.,7.);float px=length(fwidth(vB)),fine=1.-smoothstep(.00012,.00036,px),stf=1.-smoothstep(.0006,.0016,px),mid=1.-smoothstep(.0018,.0060,px);
 float fing=smoothstep(.35,.65,vF.w),dors=vF.x+.05*(n3(q*90.)-.5),u=vF.z*3.;float mott=n3(q*46.),grain=n3(q*380.);
 // which part of the glove is leather
 float L=smoothstep(.16,.06,dors);L=max(L,fing*smoothstep(2.36,2.42,u));
 float edge=fing*max(1.-smoothstep(.0,.085,abs(dors-.11)),1.-smoothstep(.0,.035,abs(u-2.39))*1.)+(1.-fing)*(1.-smoothstep(.0,.07,abs(dors-.11)));edge*=mid;
 float run=mix(vB.y*1.,u*.028,fing);float st=step(.42,fract(run*330.))*(1.-smoothstep(.05,.09,abs(dors-.23)))*stf;
 // knit: small ribs along the hand
 float rib=.5+.5*sin((vB.z+vB.x*.6)*2500.),purl=.5+.5*sin(vB.y*2100.+3.14*step(.0,sin((vB.z+vB.x*.6)*1250.)));vec3 knit=uK*(.78+.34*mott)*(1.-.30*stf*rib*purl);
 // leather: pores, wear on the pads, folds where the joints bend
 float jn=abs(fract(u+.5)-.5)*step(.6,u)*fing,fold=smoothstep(.13,.02,jn)*smoothstep(.35,-.35,dors);float wr=.5+.5*sin(u*62.+4.*n3(q*120.))*stf;
 float palmL=(1.-fing)*(smoothstep(.0022,.0,abs(vB.y-.070+.010*sin(vB.z*60.)))+smoothstep(.0020,.0,abs(vB.y-.052-.35*(vB.z+.02)))+smoothstep(.0022,.0,abs(length(vB.yz-vec2(.030,.030))-.034)))*smoothstep(.0,-.4,vF.x);palmL=clamp(palmL,0.,1.)*(.5+.5*n3(q*70.));
 float wear=smoothstep(-.2,-.95,dors)*smoothstep(.45,.75,n3(q*vec3(60.,38.,60.)));vec3 lea=uL*(.78+.36*mott+.14*(grain-.5)*fine)*(1.-.38*fold*(.4+.6*wr)-.42*palmL);lea=mix(lea,lea*1.55+.010,wear*.45);
 vec3 glove=mix(knit,lea,L);glove*=1.-.55*edge;glove=mix(glove,uL*2.3+.02,st*.75);
 vec3 rub=uG*(.86+.22*mott+.10*(grain-.5)*fine);
 // sleeve
 vec3 w=q*vec3(15.,11.,15.)+1.3*n3(q*26.);float a=n3(w),b=n3(w*1.35+31.),d=n3(w*1.9+77.);vec3 cam=uC[0];cam=mix(cam,uC[2],smoothstep(.52,.57,a));cam=mix(cam,uC[1],smoothstep(.55,.59,b));cam=mix(cam,uC[3],smoothstep(.66,.70,d));
 float an=atan(vB.x,vB.z)*.042,tw=(.5+.5*sin((vB.y+an)*2300.))*(.6+.4*n3(q*300.));cam*=(.78+.30*mott)*(1.-.17*tw*stf)*(.90+.20*n3(q*170.));
 float hem=smoothstep(.0009,.0003,abs(abs(vB.y+.0420)-.0066))*stf,seam=smoothstep(.0012,.0003,abs(vB.z+.004))*step(0.,vB.x*sign(vB.x))*step(vB.y,-.055)*stf;cam*=1.-.35*max(hem*step(.4,fract(an*330.)),seam*.8);
 vec3 al=cam*mt.x+rub*mt.y+glove*(mt.z+mt.w);al*=1.-.45*rim;diffuseColor.rgb=al;
 float gl=mt.z+mt.w;gH=gl*(mix(-.75*rib*purl*stf+.10*mott,.16*grain*fine+.34*n3(q*150.)*stf-.85*fold*wr-.9*palmL,L)-1.3*edge+.55*st)+mt.y*(.9+.10*grain*fine)+mt.x*(-.55*tw*stf+.9*n3(q*64.)-.7*seam-.5*hem);
 gR=mt.x*.95+mt.y*(.44+.18*mott)+gl*mix(.96,.66+.16*mott-.14*wear,L);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.3,1.);')
  .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gH),dFdy(gH))*.00055;vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*faceDirection;vec3 gr=sign(det)*(dh.x*R1+dh.y*R2);normal=normalize(abs(det)*normal-gr);}`)
  .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vAo;reflectedLight.indirectSpecular*=vAo*vAo;reflectedLight.directDiffuse*=.60+.40*vAo;')};
 m.customProgramCacheKey=()=>'glove2';return m}
// degrees: index base, index middle, middle b, m, ring b, m, little b, m, thumb across the palm, thumb base, thumb end, spread
export const HP={
 open:[4,8,2,8,4,10,8,12,6,-4,2,5],relax:[24,30,30,36,36,42,40,46,20,8,14,1],
 grip:[60,72,66,80,70,82,72,82,62,16,30,0],trigger:[24,42,64,80,70,82,72,82,60,14,28,0],
 fore:[52,56,56,58,58,60,58,60,46,8,20,2],hold:[50,46,54,48,58,50,60,50,60,12,20,1],
 knob:[58,62,62,66,58,60,52,56,64,20,34,0],fist:[82,94,86,98,86,98,86,96,72,28,44,-2],slap:[6,8,4,6,4,8,8,12,2,-8,0,4],
 press:[20,28,56,62,62,68,64,70,28,12,10,0],flick:[26,22,30,24,34,28,38,32,46,-6,-2,3],cup:[30,34,30,32,32,34,36,38,30,2,12,3]
};
const FIN=['i','m','r','p'],_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_a=V3(),_b=V3(),_c=V3(),Y=V3(0,1,0),D=Math.PI/180;
export class Hand{
 constructor(side,mat){this.s=side==='L'?1:-1;const s=this.s,bones=HAND.bones.map(()=>new THREE.Bone()),I=Object.fromEntries(HAND.bones.map((n,i)=>[n,i])),at=n=>V3(HAND.at[n][0]*s,HAND.at[n][1],HAND.at[n][2]),dr=n=>V3(HAND.dir[n][0]*s,HAND.dir[n][1],HAND.dir[n][2]);
  this.g=new THREE.Group();this.b=bones;this.I=I;this.g.add(bones[I.arm],bones[I.palm]);this.ax={};this.dr=dr;const palm=V3(s,0,0);
  for(const f of[...FIN,'t'])for(let k=0;k<3;k++){const b=bones[I[f+k]],p=at(f+k);if(k===0){bones[I.palm].add(b);b.position.copy(p)}else{bones[I[f+(k-1)]].add(b);b.position.copy(p).sub(at(f+(k-1)))}const to=f==='t'?V3(.62*s,.10,-.75).normalize():palm;this.ax[f+k]=V3().crossVectors(dr(f+k),to).normalize()}
  this.g.updateMatrixWorld(true);const m=this.m=new THREE.SkinnedMesh(handGeo(side),mat);m.frustumCulled=false;m.bind(new THREE.Skeleton(bones),new THREE.Matrix4());this.g.add(m);this.pose(HP.relax)}
 pose(p){const b=this.b,I=this.I,A=this.ax,s=this.s;FIN.forEach((f,j)=>{const a=p[j*2]*D,c=p[j*2+1]*D;b[I[f+0]].quaternion.setFromAxisAngle(A[f+0],a);const sp=p[11]*D*[1.4,.35,-.6,-1.5][j];if(sp)b[I[f+0]].quaternion.premultiply(_q.setFromAxisAngle(_a.set(1,0,0),sp));b[I[f+1]].quaternion.setFromAxisAngle(A[f+1],c);b[I[f+2]].quaternion.setFromAxisAngle(A[f+2],c*.72)});
  b[I.t0].quaternion.setFromAxisAngle(A.t0,p[9]*D).premultiply(_q.setFromAxisAngle(Y,p[8]*D*s));b[I.t1].quaternion.setFromAxisAngle(A.t1,p[10]*D);b[I.t2].quaternion.setFromAxisAngle(A.t2,p[10]*D*.9)}
 // point the forearm at an elbow, in the space the hand's group lives in
 arm(e,k=1){_a.copy(e).sub(this.g.position).applyQuaternion(_q.copy(this.g.quaternion).invert()).normalize();_b.set(0,-1,0);const c=clamp(_a.dot(_b),-1,1),an=Math.acos(c),mx=.95;if(an>mx){const ax=_c.crossVectors(_b,_a).normalize();_a.copy(_b).applyAxisAngle(ax,mx)}_q.setFromUnitVectors(_b,_a);this.b[this.I.arm].quaternion.slerp(_q,k)}
 // smallest gap between one finger and a thing. sd gives the distance to the thing from a point in the hand's own space
 gap(f,p,sd,from=0){this.pose(p);let P=_a.copy(this.b[this.I[f+0]].position),Q=_q2.identity(),m=1e9;for(let k=0;k<3;k++){const b=this.b[this.I[f+k]];if(k)P.add(_b.copy(b.position).applyQuaternion(Q));Q.multiply(b.quaternion);if(k<from)continue;const[l,r1,r2]=HAND.cap[f+k];const d=_c.copy(this.dr(f+k)).applyQuaternion(Q);for(const t of[.15,.4,.65,.92]){const x=_b.copy(P).addScaledVector(d,l*t);m=Math.min(m,sd(x)-lerp(r1,r2,t))}}return m}
 // close every finger from an open pose until it rests on the thing
 grasp(sd,o={}){const p=(o.from||HP.open).slice(),gv=o.give??.0012,mx=o.max||[86,98];p[11]=o.spread??0;FIN.forEach((f,j)=>{if(o.skip?.includes(f))return;let a=p[j*2],c=p[j*2+1];for(;a>-25&&this.gap(f,p,sd)<-gv;)p[j*2]=a-=2;let ga=true,gc=true,n=0;while((ga||gc)&&n++<160){if(ga){p[j*2]=a+2;if(a+2<=mx[0]&&this.gap(f,p,sd)>-gv)a+=2;else{ga=false;p[j*2]=a}}if(gc&&(!ga||n%2)){p[j*2+1]=c+2;if(c+2<=mx[1]&&this.gap(f,p,sd,1)>-gv)c+=2;else{gc=false;p[j*2+1]=c}}}});
  if(!o.noThumb){p[8]=o.opp??58;p[9]=-14;p[10]=0;for(;p[8]>0&&this.gap('t',p,sd)<-gv;)p[8]-=2;for(const[i,m]of[[9,34],[10,56]])while(p[i]<m){p[i]+=2;if(this.gap('t',p,sd,i===10?1:0)<-gv){p[i]-=2;break}}}
  return p}
}
// t runs a little ahead in the first finger and a little behind in the last, the way real fingers move
export const mixPose=(a,b,t,o)=>{for(let i=0;i<12;i++){const j=i<8?i>>1:1,u=t<=0||t>=1?t:clamp(t*1.24-j*.08),e=i<8?u*u*(3-2*u)*.5+u*.5:u;o[i]=a[i]+(b[i]-a[i])*e}return o};
