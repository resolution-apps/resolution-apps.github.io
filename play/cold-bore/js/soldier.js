// Animated soldiers: skinned mesh, procedural poses with inverse kinematics, gait, and a ragdoll for the fall.
import * as THREE from 'three';
import {MODELS} from './models.js';
import {weaponGeo,gunMaterial} from './guns.js';
import {GB,M,V3,clamp,lerp,smooth,damp,hex,TAU} from './util.js';
const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
function geoOf(d){const g=new THREE.BufferGeometry(),p=dec(d.p,Int16Array),n=dec(d.nr,Int8Array),P=new Float32Array(d.n*3),N=new Float32Array(d.n*3),A=new Float32Array(d.n);
 for(let i=0;i<d.n;i++){for(let a=0;a<3;a++){P[i*3+a]=p[i*3+a]/16000;N[i*3+a]=n[i*4+a]/127}A[i]=n[i*4+3]/127}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('aAO',new THREE.BufferAttribute(A,1));g.setAttribute('aMat',new THREE.BufferAttribute(dec(d.m,Uint8Array),4,true));
 if(d.bi){g.setAttribute('skinIndex',new THREE.BufferAttribute(dec(d.bi,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(dec(d.bw,Uint8Array),4,true))}
 g.setIndex(new THREE.BufferAttribute(dec(d.i,Uint16Array),1));g.boundingSphere=new THREE.Sphere(V3(0,d.bi?.9:0,0),d.bi?1.6:.6);return g}
const cache={};export const bodyGeo=(k,l)=>cache[k+l]||(cache[k+l]=geoOf(MODELS.body[k][l])),gearGeo=(k,l=0)=>cache['g'+k+l]||(cache['g'+k+l]=geoOf(MODELS.gear[k][Math.min(l,MODELS.gear[k].length-1)]));
// Uniform colours: [camo a,b,c,d], gear, hard, skin
export const PAL={
 woodland:{c:['#4b4a34','#2f3524','#6b6244','#1f2219'],gear:'#4a4633',hard:'#1d1c1a',skin:'#a67c62'},
 ranger:{c:['#575a45','#454836','#6a6b52','#34372a'],gear:'#2e3029',hard:'#191918',skin:'#b48a70'},
 desert:{c:['#a18a66','#86704f','#b7a27e','#6d5a40'],gear:'#7d6a4b',hard:'#3b2f24',skin:'#96694c'},
 urban:{c:['#5c5f63','#3d4044','#7b7e80','#26282b'],gear:'#26282b',hard:'#121314',skin:'#ab8169'},
 snow:{c:['#c9ccd0','#aab0b6','#dfe1e3','#8b9197'],gear:'#6f7268',hard:'#25262a',skin:'#b98d76'},
 black:{c:['#24262a','#1c1e21','#2d3034','#141518'],gear:'#17181a',hard:'#0e0e0f',skin:'#a47a62'},
 officer:{c:['#4d4f42','#494b3e','#525446','#45473a'],gear:'#33281d',hard:'#17120e',skin:'#ba917a'},
 beret:{c:['#5b2422','#5b2422','#5b2422','#5b2422'],gear:'#5e2321',hard:'#17120e',skin:'#ba917a'},
 civil:{c:['#5a6a7a','#556575','#5f6f80','#4f5f6e'],gear:'#3a332c',hard:'#201c1a',skin:'#b98f77'},
 friendly:{c:['#6d7358','#565c44','#858a6c','#3f4533'],gear:'#5d5a43',hard:'#22211e',skin:'#9a6f55'}
};
export function soldierMaterial(pal,o={}){const m=new THREE.MeshStandardMaterial({roughness:.9,metalness:0,envMapIntensity:o.env??1});const p=typeof pal==='string'?PAL[pal]:pal;
 const U={uC:{value:p.c.map(c=>new THREE.Color(c))},uG:{value:new THREE.Color(p.gear)},uH:{value:new THREE.Color(p.hard)},uS:{value:new THREE.Color(p.skin)},uSeed:{value:o.seed||0},uRound:{value:o.round?1:0},uHead:{value:V3(...(o.origin||[0,0,0]))},uDirt:{value:o.dirt??.35},uW:{value:o.wounds||Array.from({length:4},()=>new THREE.Vector4(0,0,0,0))},uBl:o.blink||{value:0}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aMat;attribute float aAO;varying vec4 vMt;varying float vAo;varying vec3 vB;uniform vec3 uHead;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=aMat;vAo=aAO;vB=position+uHead;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vMt;varying float vAo;varying vec3 vB;uniform vec3 uC[4];uniform vec3 uG,uH,uS;uniform float uSeed,uDirt,uBl;uniform vec4 uW[4];float gB;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float gH;`).replace('#include <color_fragment>',`
 vec4 mt=vMt/max(1e-3,dot(vMt,vec4(1.)));vec3 q=vB+uSeed;float px=length(fwidth(vB));float fine=1.-smoothstep(.0015,.006,px);
 vec3 w=q*vec3(9.,6.5,9.)+1.4*n3(q*17.);float a=n3(w),b=n3(w*1.35+31.),d=n3(w*1.9+77.);
 vec3 cam=uC[0];cam=mix(cam,uC[2],smoothstep(.52,.56,a));cam=mix(cam,uC[1],smoothstep(.55,.58,b));cam=mix(cam,uC[3],smoothstep(.66,.69,d));
 float weave=mix(.5,n3(q*vec3(900.,900.,900.)),fine);float mott=n3(q*38.);cam*=.80+.32*mott+.18*(weave-.5);float rip=max(smoothstep(.44,.5,abs(fract(vB.y/.0062)-.5)),smoothstep(.44,.5,abs(fract((vB.x+vB.z)/.0062)-.5)))*fine;cam*=1.-.10*rip;{float seam=smoothstep(.0022,.0004,abs(abs(vB.x)-.118-.03*sin(vB.y*3.))*step(vB.y,.92)+step(.92,vB.y))*fine;float ss=smoothstep(.0018,.0005,abs(abs(vB.z+.004)))*step(.95,vB.y)*step(vB.y,1.42)*step(.13,abs(vB.x))*fine;float sd=max(seam,ss);cam*=1.-.42*sd;float fade=smoothstep(.09,.0,length(vec2(vB.y-.52,abs(vB.x)-.115)))*step(0.,vB.z);cam=mix(cam,cam*1.35+.02,fade*.6);if(vB.x>.20&&vB.x<.33&&vB.y>1.30&&vB.y<1.385&&vB.z>-.06){vec2 pq=vec2((vB.z+.018)/.030,(vB.y-1.345)/.020);if(abs(pq.x)<1.&&abs(pq.y)<1.){vec3 pc=pq.y>.33?vec3(.20,.19,.17):pq.y>-.33?vec3(.16,.035,.03):vec3(.03,.035,.05);cam=mix(cam,pc*(.7+.6*weave),fine*.9+.1);}}}
 float row=abs(fract(vB.y/.0254)-.5),colm=abs(fract(vB.x/.038+.5)-.5);float mol=smoothstep(.40,.47,row)*fine;float st=smoothstep(.45,.485,colm)*fine;
 vec3 gear=uG*(.8+.35*mott)*(1.-.45*mol)*(1.-.25*st)*(.92+.16*weave);
 vec3 f=vB-vec3(0.,1.622,0.);float pore=n3(q*340.),blot=n3(q*55.),ax=abs(f.x);vec3 skin=uS*(.86+.14*blot+.10*(pore-.5)*fine);
 if(mt.z>.02){float red=smoothstep(.030,.0,length(vec3(ax-.043,f.y-.004,f.z-.066)))*.55+smoothstep(.018,.0,length(vec3(ax*.8,f.y,f.z-.108)))*.55+smoothstep(.02,.0,abs(ax-.074))*step(f.z,.03)*.4;skin=mix(skin,skin*vec3(1.10,.76,.70),red);
  float beard=smoothstep(.004,-.016,f.y)*smoothstep(-.01,.03,f.z)*smoothstep(-.105,-.07,f.y)+smoothstep(.007,.0,abs(f.y+.013))*step(ax,.026)*step(.07,f.z)*.7;skin*=mix(vec3(1.),vec3(.60,.61,.64),clamp(beard,0.,1.)*(.45+.55*n3(q*620.)*fine+.1));
  vec2 e=vec2(ax-.0315,f.y-.0283);if(f.z>.055){vec3 s0=skin;skin*=1.-.22*smoothstep(.020,.008,length(e*vec2(.8,1.)-vec2(0.,-.006)));
   float op=length(vec2(e.x/.0128,(e.y+e.x*e.x*6.)/.0052));vec3 eye=mix(vec3(.40,.37,.34),vec3(.24,.18,.15),smoothstep(.55,1.,abs(e.x)/.0128));float ir=length(e-vec2(0.,.0006));eye=mix(eye,mix(vec3(.10,.065,.035),vec3(.10,.13,.14),step(.5,fract(uSeed*1.7))),smoothstep(.0060,.0053,ir));eye=mix(eye,vec3(.006),smoothstep(.0028,.0022,ir));eye*=.45+.55*smoothstep(.0052,.0005,e.y);eye+=.55*smoothstep(.0012,.0006,length(e-vec2(-.0016,.0024)));
   float lid=step(e.y,.0056-.0118*uBl);skin=mix(skin,eye,smoothstep(1.04,.92,op)*lid);skin*=1.-.75*smoothstep(.0016,.0003,abs(e.y+e.x*e.x*6.-mix(.0053,-.0050,uBl)))*step(abs(e.x),.0132);
   float bw=smoothstep(.0052,.0022,abs(e.y-.0205+max(0.,e.x-.004)*.28))*smoothstep(-.0205,-.0165,e.x)*smoothstep(.0200,.0130,e.x);skin=mix(skin,vec3(.045,.030,.020),bw*(.35+.65*n3(q*vec3(300.,900.,300.)))*.9);
   float lp=smoothstep(.0075,.0045,abs(f.y+.0303))*smoothstep(.0225,.0170,ax);skin=mix(skin,skin*vec3(.86,.56,.53),lp*.85);skin*=1.-.72*smoothstep(.0014,.0003,abs(f.y+.0302+ax*ax*4.))*step(ax,.021);skin*=1.-.6*smoothstep(.0042,.0022,length(vec2(ax-.0068,(f.y+.0050)*1.3)))*step(.092,f.z);}}
 vec3 hard=uH*(.70+.5*mott+.35*n3(q*420.)*fine);{float cr=n3(q*vec3(180.,300.,180.));hard*=1.-.35*smoothstep(.60,.75,cr)*fine;}
 vec3 al=cam*mt.x+gear*mt.y+skin*mt.z+hard*mt.w;
 float dust=(smoothstep(.62,.0,vB.y)+.35*smoothstep(.60,.80,n3(q*9.)))*uDirt*(.4+.9*n3(q*14.))*1.25;al=mix(al,vec3(.21,.165,.115),clamp(dust,0.,.7)*(1.-mt.z));
 gB=0.;for(int i=0;i<4;i++){float r=uW[i].w;if(r>0.){vec3 e2=vB-uW[i].xyz;if(e2.y<0.)e2.y*=.55;float d=length(e2)+(n3(q*42.)-.5)*.045+(n3(q*13.)-.5)*.05;gB=max(gB,smoothstep(r,r*.5,d));}}al=mix(al,vec3(.115,.006,.005)*(.65+.6*mott),gB*.93);
 diffuseColor.rgb=al;gH=(.62*n3(q*vec3(24.,34.,24.))+.34*n3(q*vec3(66.,90.,66.))+.07*weave*fine-.10*rip)*(mt.x+.5*mt.y)-mol*.12*mt.y;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=.95*mt.x+.86*mt.y+(.50+.14*blot)*mt.z+.55*mt.w;roughnessFactor=mix(roughnessFactor,.30,gB);')
  .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gH),dFdy(gH))*.011;vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*faceDirection;vec3 gr=sign(det)*(dh.x*R1+dh.y*R2);normal=normalize(abs(det)*normal-gr);}`)
  .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vAo;reflectedLight.indirectSpecular*=vAo*vAo;reflectedLight.directDiffuse*=.55+.45*vAo;')};
 m.customProgramCacheKey=()=>'soldier';return m}
// ---- rig ----
const J=MODELS.joints,BN=MODELS.bones,BI=Object.fromEntries(BN.map((n,i)=>[n,i])),jv=n=>V3(...J[n]);
const LEN={ua:jv('uaL').distanceTo(jv('faL')),fa:jv('faL').distanceTo(jv('haL')),th:jv('thL').distanceTo(jv('shL')),sh:jv('shL').distanceTo(jv('foL'))};
const _x=V3(),_y=V3(),_z=V3(),_mb=new THREE.Matrix4();
export function basisQ(d,h,out=new THREE.Quaternion()){_y.copy(d).normalize();_z.copy(h).addScaledVector(_y,-h.dot(_y));if(_z.lengthSq()<1e-8)_z.set(1,0,0).addScaledVector(_y,-_y.x);_z.normalize();_x.crossVectors(_y,_z);return out.setFromRotationMatrix(_mb.makeBasis(_x,_y,_z))}
export const BQ={};const FWD=V3(0,0,1);for(const s of['L','R']){BQ['ua'+s]=basisQ(jv('fa'+s).sub(jv('ua'+s)),FWD).invert();BQ['fa'+s]=basisQ(jv('ha'+s).sub(jv('fa'+s)),FWD).invert();BQ['ha'+s]=BQ['fa'+s].clone();BQ['th'+s]=basisQ(jv('sh'+s).sub(jv('th'+s)),FWD).invert();BQ['sh'+s]=basisQ(jv('fo'+s).sub(jv('sh'+s)),FWD).invert()}
const HOFF={};for(const n in J){const par={spine:'hips',chest:'spine',neck:'chest',head:'neck',uaL:'chest',uaR:'chest',thL:'hips',thR:'hips'}[n];if(par)HOFF[n]=jv(n).sub(jv(par))}
const E=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
// a pose is a flat list of numbers so poses can be blended
// 0-2 hip pos, 3-5 hip pitch/yaw/roll, 6-8 chest pitch/yaw/roll, 9-11 head, 12-14 gun pos (chest space), 15-17 gun pitch/yaw/roll, 18-22 foot L xyz pitch yaw, 23-27 foot R, 28 left hand on gun, 29-31 free left hand (chest space), 32 right hand on gun, 33-35 free right hand
const P=o=>[...(o.hip||[0,.93,0]),...(o.hr||[0,0,0]),...(o.ch||[0,0,0]),...(o.hd||[0,0,0]),...(o.gp||[-.10,-.17,.27]),...(o.gr||[.55,.55,0]),...(o.fl||[.12,.09,.05,0,.15]),...(o.fr||[-.12,.09,-.05,0,-.15]),o.lg??1,...(o.lh||[.22,-.42,.12]),o.rg??1,...(o.rh||[-.22,-.42,.12])];
export const POSE={
 stand:P({hd:[.02,0,0]}),
 relaxed:P({hip:[.02,.925,0],hr:[0,-.1,.03],ch:[.04,.05,-.03],gp:[-.08,-.24,.20],gr:[.75,.95,.1],fl:[.15,.09,.08,0,.3],fr:[-.10,.09,-.04,0,-.2]}),
 aim:P({hip:[0,.88,-.02],hr:[.05,-.55,0],ch:[.12,-.10,0],hd:[.10,.62,-.12],gp:[-.075,.115,.20],gr:[-.17,.65,0],fl:[.10,.09,.24,0,.1],fr:[-.16,.10,-.22,.1,-.7]}),
 crouch:P({hip:[0,.50,-.06],hr:[.18,-.35,0],ch:[.22,0,0],hd:[-.05,.35,0],gp:[-.09,-.06,.26],gr:[.25,.55,0],fl:[.13,.09,.26,0,.15],fr:[-.13,.16,-.24,.75,-.2]}),
 crouchAim:P({hip:[0,.50,-.06],hr:[.10,-.55,0],ch:[.12,-.05,0],hd:[.08,.58,-.12],gp:[-.075,.115,.20],gr:[-.17,.60,0],fl:[.13,.09,.26,0,.15],fr:[-.15,.16,-.24,.75,-.5]}),
 cower:P({hip:[0,.40,-.10],hr:[.45,-.1,0],ch:[.45,0,0],hd:[.35,0,0],gp:[-.09,-.10,.20],gr:[-.35,.45,0],fl:[.14,.09,.18,0,.2],fr:[-.14,.16,-.18,.75,-.2]}),
 prone:P({hip:[0,.15,-.35],hr:[1.45,0,0],ch:[-.22,0,0],hd:[-1.05,0,0],gp:[-.07,.21,.20],gr:[-1.23,0,0],fl:[.24,.08,-1.18,1.35,.4],fr:[-.22,.08,-1.18,1.35,-.4]}),
 sit:P({hip:[0,.46,-.1],hr:[-.05,0,0],ch:[.25,0,0],hd:[-.02,0,0],gp:[-.09,-.22,.22],gr:[.8,.8,0],fl:[.17,.09,.38,0,.2],fr:[-.16,.09,.34,0,-.2]}),
 drive:P({hip:[0,.46,-.1],hr:[-.1,0,0],ch:[.10,0,0],hd:[.0,0,0],fl:[.12,.09,.45,.2,0],fr:[-.12,.09,.45,.2,0],lg:0,lh:[.13,-.08,.42],rg:0,rh:[-.13,-.08,.42]}),
 captive:P({hip:[0,.42,-.14],hr:[.1,0,0],ch:[.25,0,0],hd:[.25,0,0],fl:[.11,.10,-.42,1.4,0],fr:[-.11,.10,-.42,1.4,0],lg:0,lh:[.07,-.36,-.20],rg:0,rh:[-.07,-.36,-.20]}),
 radio:P({hip:[.02,.925,0],hr:[0,-.1,.02],ch:[.02,.05,0],hd:[.12,.1,.1],lg:0,lh:[.15,.23,.16],rg:0,rh:[-.20,-.32,.16],fl:[.14,.09,.05,0,.3],fr:[-.11,.09,-.03,0,-.2]}),
 smoke:P({hip:[-.02,.925,0],hr:[0,.1,-.03],ch:[.03,0,.03],hd:[.05,-.1,0],lg:0,lh:[.20,-.34,.12],rg:0,rh:[-.07,.17,.20],fl:[.13,.09,.0,0,.3],fr:[-.13,.09,.08,0,-.25]}),
 fallen:P({hip:[0,.17,-.05],hr:[-.45,.1,.12],ch:[.62,.05,0],hd:[.15,0,.1],fl:[.17,.09,.62,.1,.3],fr:[-.10,.10,.34,.2,-.2],lg:0,lh:[-.02,-.33,.36],rg:0,rh:[-.14,-.30,.34]}),
 clutch:P({hip:[.02,.86,-.03],hr:[.12,.15,.05],ch:[.30,.18,.06],hd:[.25,-.2,.1],fl:[.15,.09,.12,0,.3],fr:[-.13,.09,-.12,.1,-.3],lg:0,lh:[-.20,.02,.20],rg:0,rh:[-.25,-.36,.12]}),
 crawl:P({hip:[0,.16,-.35],hr:[1.42,0,0],ch:[-.28,0,0],hd:[-.95,0,0],fl:[.22,.08,-1.10,1.35,.4],fr:[-.20,.08,-1.16,1.35,-.4],lg:0,lh:[.26,.33,.14],rg:0,rh:[-.26,.33,.14]}),
 look:P({hip:[-.02,.925,0],hr:[0,.12,-.02],ch:[-.02,.08,.02],hd:[-.08,.35,0],gp:[-.09,-.20,.24],gr:[.62,.75,.1],fl:[.13,.09,.0,0,.3],fr:[-.14,.09,.06,0,-.25]}),
 check:P({hip:[.01,.92,0],hr:[0,-.05,.02],ch:[.16,0,0],hd:[.42,-.1,0],gp:[-.06,-.06,.24],gr:[.1,.95,.35],fl:[.14,.09,.06,0,.25],fr:[-.11,.09,-.05,0,-.2]}),
 point:P({hip:[0,.92,0],hr:[0,.2,0],ch:[0,.1,0],hd:[0,0,0],lg:0,lh:[.20,-.36,.10],rg:0,rh:[-.16,.10,.52],fl:[.13,.09,.05,0,.3],fr:[-.13,.09,-.03,0,-.25]})
};
const GRIP={rifle:.29,ak:.28,sniper:.33,mg:.33,pistol:.0,radio:0};
const RD={r:[.12,.13,.10,.07,.07,.05,.05,.045,.045,.11,.11,.07,.07,.06,.06]};
let skelId=0;
export class Soldier{
 constructor(o){this.o=o;this.group=new THREE.Group();this.bonesM=BN.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;return b});
  const inv=BN.map(n=>new THREE.Matrix4().makeTranslation(-J[n][0],-J[n][1],-J[n][2]));this.skel=new THREE.Skeleton(this.bonesM,inv);
  this.wounds=Array.from({length:4},()=>new THREE.Vector4(0,0,0,0));this.wt=[];this.blink={value:0};this.blT=1+Math.random()*3;const mat=o.material||soldierMaterial(o.pal,{seed:o.seed||0,wounds:this.wounds,blink:this.blink});this.mat=mat;this.lods=[0,1].map(l=>{const m=new THREE.SkinnedMesh(bodyGeo(o.body||'trooper',l),mat);m.bindMode='detached';m.bind(this.skel,new THREE.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=true;m.boundingSphere=new THREE.Sphere(V3(0,.9,0),2.2);m.visible=l===0;this.group.add(m);return m});
  const pb=typeof o.pal==='string'?PAL[o.pal]:o.pal,sk=['#a67c62','#b48a70','#96694c','#7a5138','#bd9279','#8a6046'][Math.floor((o.seed||0)*7.3)%6];this.att=[];const add=(geo,m,bone,off)=>{const me=new THREE.Mesh(geo,m);me.matrixAutoUpdate=false;me.castShadow=me.receiveShadow=true;this.group.add(me);this.att.push({me,b:BI[bone],off});return me};
  {const g=o.body!=='jacket'&&Math.floor((o.seed||0)*3.7)%5>1;this.face=add(gearGeo(g?'faceG':['faceA','faceB','faceC'][Math.floor((o.seed||0)*5.1)%3]),soldierMaterial({...pb,skin:sk},{wounds:this.wounds,blink:this.blink,origin:J.head,seed:o.seed||0,dirt:0}),'head',new THREE.Matrix4())}
  if(o.gear){const hm=soldierMaterial(o.gearPal||o.pal,{wounds:this.wounds,origin:J.head,seed:o.seed||0,dirt:0});if(o.gear==='hair'){hm.dispose();}this.gearMesh=add(gearGeo(o.gear),o.gear==='hair'?soldierMaterial({...(typeof o.pal==='string'?PAL[o.pal]:o.pal),hard:o.hairCol||'#2a1d14'},{wounds:this.wounds,origin:J.head,dirt:0}):hm,'head',new THREE.Matrix4())}
  if(o.pack)add(gearGeo('pack'),soldierMaterial(o.pal,{wounds:this.wounds,origin:J.chest,dirt:0}),'chest',new THREE.Matrix4());
  this.weapon=o.weapon||'rifle';this.gunM=new THREE.Matrix4();if(this.weapon!=='none'){this.gun=new THREE.Mesh(weaponGeo(this.weapon),o.gunMat||(o.gunMat=Soldier.gunMat()));this.gun.matrixAutoUpdate=false;this.gun.castShadow=true;this.group.add(this.gun)}
  this.scale=o.scale||1;this.group.scale.setScalar(this.scale);
  this.pose=POSE[o.pose||'stand'].slice();this.pos=BN.map(()=>V3());this.q=BN.map(()=>new THREE.Quaternion());this.phase=o.seed%1||0;this.t=(o.seed||0)*7;this.speed=0;this.lookYaw=0;this.lookPitch=0;this.flinch=0;this.recoil=0;this.dead=false;this.solve()}
 static gunMat(){return Soldier._gm||(Soldier._gm=gunMaterial({env:1,wear:.5,detail:.6}))}
 setLOD(l){if(this.lod===l)return;this.lod=l;this.lods[0].visible=l===0;this.lods[1].visible=l===1;if(this.face){const k=this.face.geometry===this.f1?0:1;if(!this.f0){this.f0=this.face.geometry;for(const n of['faceA','faceB','faceC','faceG'])if(gearGeo(n)===this.f0)this.f1=gearGeo(n,1)}this.face.geometry=l?this.f1:this.f0}}
 // blend toward a named pose, layering the walk cycle, breathing and head look on top
 animate(dt,o){this.t+=dt;const tgt=POSE[o.pose||'stand'],k=1-Math.exp(-(o.rate||7)*dt),p=this.pose;for(let i=0;i<p.length;i++)p[i]+=(tgt[i]-p[i])*k;
  const c=this.cur||(this.cur=p.slice());for(let i=0;i<p.length;i++)c[i]=p[i];this.speed=damp(this.speed,o.speed||0,9,dt);const s=o.crawl?0:this.speed,br=Math.sin(this.t*1.7)*.012;this.bleed(dt);
  // nobody stands perfectly still: weight shifts, small turns of the head, blinking
  if(s<.1&&c[1]>.7){const k=1-clamp(s*10),e=this.t*.31+this.o.seed*5;c[0]+=Math.sin(e)*.022*k;c[5]+=Math.sin(e)*-.028*k;c[8]+=Math.sin(e)*.030*k;c[4]+=Math.sin(e*.7+1)*.05*k;c[7]+=Math.sin(e*1.3)*.035*k;c[9]+=Math.sin(e*2.1+2)*.035*k;c[10]+=Math.sin(e*1.7)*.07*k;c[11]+=Math.sin(e*1.1+.5)*.03*k;c[13]+=Math.sin(e*1.9)*.006*k}
  this.blT-=dt;if(this.blT<-.14)this.blT=1.4+Math.random()*4;this.blink.value=this.blT<0?Math.sin(-this.blT/.14*Math.PI):0;
  if(o.crawl){const a=(this.crT=(this.crT||0)+dt*2.6*Math.min(1,this.speed/.3)),q=Math.sin(a);c[4]+=.16*q;c[7]-=.22*q;c[8]+=.12*q;c[20]+=.17*q;c[25]-=.10*q;c[18]+=.05*Math.max(0,q);c[30]+=.15*q;c[34]-=.15*q;c[1]+=.02*Math.abs(q)}
  c[1]+=br*.25;c[6]+=br*.6;c[13]+=br*.3;const w=clamp(s/.5);
  if(w>.01){const run=smooth(2.2,4,s),cyc=lerp(1.02,.68,run)/(.75+.25*clamp(s/1.35,.4,1.5)),stance=lerp(.62,.38,run),str=s*cyc;this.phase=(this.phase+dt/cyc)%1;const low=clamp((.93-c[1])/.4);
   const foot=ph=>{ph=((ph%1)+1)%1;if(ph<stance){const u=ph/stance,z=(.5-u)*str*stance,hl=smooth(.55,1,u)*(.75+run*.3);return[z,.09+Math.sin(hl)*.13,hl-(1-smooth(0,.18,u))*.32*(1-run)]}
    const u=(ph-stance)/(1-stance),e=u*u*(3-2*u);return[(-.5+e)*str*stance,.09+Math.sin(u*Math.PI)*lerp(.09,.24,run)+.10*(1-u)*(1-u),lerp(.85,-.3,smooth(0,.85,u))+run*.35*(1-u)]};
   const L=foot(this.phase),R=foot(this.phase+.5);const dir=o.back?-1:1;c[20]=lerp(c[20],L[0]*dir,w);c[19]=lerp(c[19],L[1],w);c[21]=lerp(c[21],L[2],w);c[18]=lerp(c[18],.085,w);c[22]=lerp(c[22],.05,w);c[25]=lerp(c[25],R[0]*dir,w);c[24]=lerp(c[24],R[1],w);c[26]=lerp(c[26],R[2],w);c[23]=lerp(c[23],-.085,w);c[27]=lerp(c[27],-.05,w);
   const a=this.phase*TAU;c[1]+=(-Math.cos(a*2+.5)*lerp(.018,.035,run)-.025-run*.05)*w;c[0]+=-Math.sin(a+.4)*.022*w*(1-run*.5);c[4]=lerp(c[4],Math.cos(a)*.13*(1+run*.6),w);c[5]+=Math.sin(a+.4)*.04*w;c[7]=lerp(c[7],-Math.cos(a)*.20*(1+run*.4),w);c[3]=lerp(c[3],.05+run*.20+low*.25,w);c[6]+=run*.10*w;c[12]+=Math.cos(a)*.012*w;c[13]+=Math.sin(a*2)*.012*w;c[9]-=(.05+run*.2+low*.2)*w;c[10]+=Math.cos(a)*.07*w;c[30]-=Math.cos(a)*0;c[31]+=Math.cos(a)*.22*w;c[35]-=Math.cos(a)*.22*w;c[30]+=.03*w;c[34]+=.03*w}
  if(o.limp&&w>.01){const a=Math.sin(this.phase*TAU);c[1]-=.055*Math.max(0,a)*w;c[5]+=.10*Math.max(0,a)*w;c[8]-=.10*Math.max(0,a)*w;c[3]+=.08*w}
  this.lookYaw=damp(this.lookYaw,o.look||0,5,dt);this.lookPitch=damp(this.lookPitch,o.lookP||0,5,dt);c[10]+=this.lookYaw*.65;c[7]+=this.lookYaw*.3;c[9]+=this.lookPitch*.7;c[6]+=this.lookPitch*.3;
  if(o.aimP){c[6]+=o.aimP}
  if(this.recoil>0){this.recoil=Math.max(0,this.recoil-dt*8);c[14]-=.05*this.recoil;c[6]-=.05*this.recoil;c[15]-=.06*this.recoil}
  if(this.flinch>0){this.flinch=Math.max(0,this.flinch-dt*1.6);const f=Math.sin(this.flinch*Math.PI);c[6]+=.35*f;c[7]+=.3*f*(this.o.seed%2<1?1:-1);c[1]-=.09*f;c[9]+=.2*f}
  this.solve(c,o.ground)}
 solve(c=this.pose,ground){const p=this.pos,q=this.q,B=BI,Y=_v1;
  p[0].set(c[0],c[1],c[2]);q[0].setFromEuler(_e.set(c[3],c[4],c[5],'YXZ'));_q1.setFromEuler(_e.set(c[6]*.5,c[7]*.5,c[8]*.5,'YXZ'));
  const fk=(n,par)=>{p[B[n]].copy(HOFF[n]).applyQuaternion(q[B[par]]).add(p[B[par]])};
  fk('spine','hips');q[1].copy(q[0]).multiply(_q1);fk('chest','spine');q[2].copy(q[1]).multiply(_q1);fk('neck','chest');_q2.setFromEuler(_e.set(c[9]*.4,c[10]*.4,c[11]*.4,'YXZ'));q[3].copy(q[2]).multiply(_q2);fk('head','neck');_q2.setFromEuler(_e.set(c[9]*.6,c[10]*.6,c[11]*.6,'YXZ'));q[4].copy(q[3]).multiply(_q2);
  for(const s of['L','R']){const sg=s==='L'?1:-1,i=s==='L'?18:23;fk('th'+s,'hips');let gy=0;if(ground)gy=ground(c[i],c[i+2]);const T=_v2.set(c[i],c[i+1]+gy,c[i+2]);
   const pole=_v3.set(.22*sg,.15,1).applyQuaternion(q[0]);if(c[3]>1)pole.set(.6*sg,-1,.2);this.ik(p[B['th'+s]],T,LEN.th,LEN.sh,pole,B['th'+s],B['sh'+s],B['fo'+s],'th'+s,'sh'+s);
   q[B['fo'+s]].setFromEuler(_e.set(c[i+3],c[i+4]+c[4]*.5,0,'YXZ'))}
  // weapon in chest space, then hands reach for it
  _q3.setFromEuler(_e.set(c[15],c[16],c[17],'YXZ'));const gq=_q4.copy(q[2]).multiply(_q3),gp=_v4.set(c[12],c[13],c[14]).applyQuaternion(q[2]).add(p[2]).addScaledVector(_v5.set(0,.17,0).applyQuaternion(q[2]),1);
  this.gunQ=(this.gunQ||new THREE.Quaternion()).copy(gq);this.gunP=(this.gunP||V3()).copy(gp);
  fk('uaL','chest');fk('uaR','chest');const g=GRIP[this.weapon]??.28;
  const arm=(s,on,free)=>{const sg=s==='L'?1:-1;let d,id;if(s==='R'){d=_h1.set(.10,-.30,1).normalize();id=_h2.set(0,1,.25)}else{d=_h1.set(-.45,.25,.85).normalize();id=_h2.set(1,.2,.1)}
   d.applyQuaternion(gq);id.applyQuaternion(gq);const w=s==='R'?_h3.set(-.028,-.028,-.062):_h3.set(.030,-.012,g-.055);w.applyQuaternion(gq).add(gp);
   if(on<.99){const f=_h4.set(free[0],free[1],free[2]).applyQuaternion(q[2]).add(p[2]);f.addScaledVector(_v5.set(0,.17,0).applyQuaternion(q[2]),1);w.lerp(f,1-on)}
   const pole=_v3.set(.55*sg,-1,-.35).applyQuaternion(q[2]);if(c[3]>1)pole.set(1.2*sg,-.35,0);this.ik(p[B['ua'+s]],w,LEN.ua,LEN.fa,pole,B['ua'+s],B['fa'+s],B['ha'+s],'ua'+s,'fa'+s,true);
   if(on>.5){basisQ(d,id,q[B['ha'+s]]).multiply(BQ['ha'+s])}else q[B['ha'+s]].copy(q[B['fa'+s]])};
  arm('L',c[28],[c[29],c[30],c[31]]);arm('R',c[32],[c[33],c[34],c[35]]);
  this.write();if(this.gun){const holst=c[32]<.5&&this.weapon!=='radio';if(holst){ // slung on the back / hip when hands are busy
    _q3.setFromEuler(_e.set(1.15,.25,0,'YXZ'));_h4.set(.06,.02,-.22).applyQuaternion(q[2]).add(p[2]);_q3.premultiply(q[2]);this.gunM.compose(_h4,_q3,_one)}else this.gunM.compose(gp,gq,_one);this.gun.matrix.copy(this.gunM);this.gun.matrixWorldNeedsUpdate=true}}
 ik(a,t,l1,l2,pole,i,j,k,n1,n2,arm){const d=_i1.subVectors(t,a);let L=d.length();const mx=(l1+l2)*.998;if(L>mx){d.multiplyScalar(mx/L);L=mx}if(L<.12){d.set(0,-.12,.02);L=d.length()}d.divideScalar(L);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));const pl=_i2.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
  this.pos[j].copy(a).addScaledVector(d,x).addScaledVector(pl,h);this.pos[k].copy(a).addScaledVector(d,L);const hint=arm?_i3.copy(pl).negate():_i3.copy(pl);
  basisQ(_i4.subVectors(this.pos[j],a),hint,this.q[i]).multiply(BQ[n1]);basisQ(_i4.subVectors(this.pos[k],this.pos[j]),hint,this.q[j]).multiply(BQ[n2])}
 write(){for(let i=0;i<BN.length;i++){this.bonesM[i].matrixWorld.compose(this.pos[i],this.q[i],_one)}for(const a of this.att){a.me.matrix.copy(this.bonesM[a.b].matrixWorld);a.me.matrixWorldNeedsUpdate=true}this.skel.boneTexture&&(this.skel.boneTexture.needsUpdate=true)}
 toWorld(v){return v.applyMatrix4(this.group.matrixWorld)}
 joint(n,out=V3()){return this.toWorld(out.copy(this.pos[BI[n]]))}
 muzzle(out=V3()){return this.toWorld(out.set(0,.056,{rifle:.56,ak:.66,sniper:.84,mg:.88,pistol:.15}[this.weapon]||.5).applyMatrix4(this.gunM))}
 // hit volumes in world space: [name, a, b, radius]
 capsules(){this.group.updateWorldMatrix(true,false);const j=n=>this.joint(n,V3());const hd=V3(0,.10,.005).applyQuaternion(this.q[4]).add(this.pos[4]);this.toWorld(hd);const ch=V3(0,.15,0).applyQuaternion(this.q[2]).add(this.pos[2]);this.toWorld(ch);
  return[['head',hd,hd,.125],['torso',j('hips'),j('chest'),.17],['torso',j('chest'),ch,.18],['arm',j('uaL'),j('faL'),.065],['arm',j('faL'),j('haL'),.055],['arm',j('uaR'),j('faR'),.065],['arm',j('faR'),j('haR'),.055],['leg',j('thL'),j('shL'),.095],['leg',j('shL'),j('foL'),.07],['leg',j('thR'),j('shR'),.095],['leg',j('shR'),j('foR'),.07]]}
 // a wound: find the body part, remember the spot on the uniform and let the stain spread
 wound(pt,dir,k){const C=this.capsules(),B=[4,1,2,5,6,8,9,11,12,14,15];let bi=0,bd=9;C.forEach(([n,a,b,r],i)=>{const ab=V3().subVectors(b,a),l=ab.lengthSq(),t=l?clamp(V3().subVectors(pt,a).dot(ab)/l):0,d=a.clone().addScaledVector(ab,t).distanceTo(pt)-r;if(d<bd){bd=d;bi=i}});const b=B[bi],inv=this.group.matrixWorld.clone().invert(),bm=this.bonesM[b].matrixWorld.clone().invert(),j=J[BN[b]];const small=bi>2,put=(p,r,tau)=>{const q=p.clone().applyMatrix4(inv).applyMatrix4(bm);const i=(this.wi=(this.wi||0)+1)%4;this.wounds[i].set(q.x+j[0],q.y+j[1],q.z+j[2],.02);this.wt[i]={r,tau,t:0}};const e=small?.05:bi?.165:.09;put(pt.clone().addScaledVector(dir,-e),(small?.10:.15)*(.8+.25*k),3);put(pt.clone().addScaledVector(dir,e),(small?.12:.21)*(.8+.3*k),2.5)}
 bleed(dt){for(let i=0;i<4;i++){const w=this.wt[i];if(w&&w.t<30){w.t+=dt;this.wounds[i].w=w.r*(.62+.38*(1-Math.exp(-w.t/w.tau)))}}if(this.loose)this.fall(this.loose,dt)}
 dropGun(v,support){if(!this.gun)return;const g=this.gun;this.gun=null;this.support=this.support||support;const m=new THREE.Matrix4().multiplyMatrices(this.group.matrixWorld,this.gunM);g.removeFromParent();m.decompose(g.position,g.quaternion,g.scale);g.matrixAutoUpdate=true;this.group.parent.add(g);this.loose={g,support,v:v.clone(),w:V3((Math.random()-.5)*6,(Math.random()-.5)*4,(Math.random()-.5)*6)}}
 arm(kind){this.weapon=kind;this.gun=new THREE.Mesh(weaponGeo(kind),Soldier.gunMat());this.gun.matrixAutoUpdate=false;this.gun.castShadow=true;this.group.add(this.gun)}
 fall(l,dt){const g=l.g;l.v.y-=9.81*dt;g.position.addScaledVector(l.v,dt);const y=l.support(g.position.x,g.position.z,g.position.y+.2)+.04;if(g.position.y<y){g.position.y=y;l.v.multiplyScalar(.2);l.v.y=Math.abs(l.v.y)*.2;l.w.multiplyScalar(.2);const f=new THREE.Euler().setFromQuaternion(g.quaternion,'YXZ');f.x*=.6;f.z=lerp(f.z,1.5*Math.sign(f.z||1),.4);g.quaternion.setFromEuler(f)}else{_q1.setFromEuler(_e.set(l.w.x*dt,l.w.y*dt,l.w.z*dt));g.quaternion.multiply(_q1)}}
 // ---- ragdoll ----
 die(vel,hitPoint,support,vmove=V3(),tone=.5,aside=null){this.dead=true;this.aside=aside;this.tone=tone;this.support=support;this.group.updateWorldMatrix(true,false);const w=n=>this.joint(n,V3()),chT=V3(0,.17,0).applyQuaternion(this.q[2]).add(this.pos[2]);this.toWorld(chT);const hT=V3(0,.11,.0).applyQuaternion(this.q[4]).add(this.pos[4]);this.toWorld(hT);
  const pts=[w('hips'),chT,hT,w('uaL'),w('uaR'),w('faL'),w('faR'),w('haL'),w('haR'),w('thL'),w('thR'),w('shL'),w('shR'),w('foL'),w('foR')];
  this.rp=pts;this.rv=pts.map((p,i)=>{const v=vmove.clone();if(hitPoint){const f=Math.exp(-p.distanceToSquared(hitPoint)/.09);v.addScaledVector(vel,f*.85+.10)}return v});this.r0=pts.map(p=>p.clone());
  const D=(a,b,s=1)=>({a,b,l:pts[a].distanceTo(pts[b]),s});this.rc=[D(0,1),D(1,2),D(0,3),D(0,4),D(1,3),D(1,4),D(3,4),D(9,10),D(0,9),D(0,10),D(3,9),D(4,10),D(3,10),D(4,9),D(2,3,.6),D(2,4,.6),D(3,5),D(5,7),D(4,6),D(6,8),D(9,11),D(11,13),D(10,12),D(12,14),D(1,9),D(1,10)];
  this.rmin=[[0,2,.55],[9,13,.38],[10,14,.38],[3,7,.24],[4,8,.24],[11,12,.13],[13,14,.12],[1,11,.42],[1,12,.42],[5,0,.18],[6,0,.18],[7,8,.1],[2,11,.35],[2,12,.35],[13,1,.6],[14,1,.6]].map(([a,b,l])=>[a,b,l*this.scale]);
  // muscle tone: legs and trunk resist folding for a moment, then give way
  this.rsoft=[D(0,13),D(0,14),D(1,11),D(1,12),D(0,2),D(3,7),D(4,8)];
  this.rtime=0;this.rsleep=false;this.fwdH=FWD.clone().transformDirection(this.group.matrixWorld);if(this.gun){this.gun.parent.remove(this.gun);this.gunWorld={v:vmove.clone().addScaledVector(vel,.12).add(V3((Math.random()-.5)*.6,.25,(Math.random()-.5)*.6)),w:V3((Math.random()-.5)*3,(Math.random()-.5)*2,(Math.random()-.5)*3)};const m=new THREE.Matrix4().multiplyMatrices(this.group.matrixWorld,this.gunM);m.decompose(this.gun.position,this.gun.quaternion,this.gun.scale);this.gun.matrixAutoUpdate=true;this.group.parent.add(this.gun)}
  // switch to world-space bones
  this.group.position.set(0,0,0);this.group.rotation.set(0,0,0);this.group.scale.setScalar(1);this.lods.forEach(l=>{l.frustumCulled=false});this.origin=pts[0].clone().setY(0);this.origin.x=Math.round(this.origin.x);this.origin.z=Math.round(this.origin.z);this.group.position.copy(this.origin);this.group.updateMatrixWorld(true)}
 // Contacts never add speed: whatever the ground or a wall pushes back is left out of the velocity, and the body as a whole can only lose height once it is falling.
 ragdoll(dt){if(this.rsleep)return;const n=3,h=Math.min(dt,.033)/n,p=this.rp,v=this.rv,N=p.length;this.rtime+=dt;const stiff=Math.max(0,1-this.rtime/Math.max(.05,this.tone)),late=smooth(.9,2.2,this.rtime);const vm=_f2.set(0,0,0);const old=this.ro||(this.ro=p.map(a=>a.clone())),cy=this.rcy||(this.rcy=new Float32Array(N)),cx=this.rcx||(this.rcx=new Float32Array(N)),cz=this.rcz||(this.rcz=new Float32Array(N)),ct=this.rct||(this.rct=new Uint8Array(N));let low=1e9;
  for(let s=0;s<n;s++){vm.set(0,0,0);for(const a of v)vm.addScaledVector(a,1/N);const vy0=vm.y-9.81*h;const jf=1-Math.exp(-(5.5+9*late)*h);for(let i=0;i<N;i++){v[i].lerp(vm,jf);v[i].y-=9.81*h;v[i].x*=1-.5*h;v[i].z*=1-.5*h;old[i].copy(p[i]);p[i].addScaledVector(v[i],h);cy[i]=cx[i]=cz[i]=0;ct[i]=0}
   for(let it=0;it<10;it++){for(const c of this.rc)this.con(p[c.a],p[c.b],c.l,c.s);if(stiff>0)for(const c of this.rsoft)this.con(p[c.a],p[c.b],c.l,.22*stiff*stiff);this.hinge(p);for(const[a,b,l]of this.rmin){const d=_r1.subVectors(p[b],p[a]),L=d.length();if(L<l&&L>1e-4){d.multiplyScalar((l-L)/L*.5);p[a].sub(d);p[b].add(d)}}
    for(let i=0;i<N;i++){if(this.aside&&it%3===0){const x=p[i].x,z=p[i].z;if(this.aside(p[i],.05,old[i].y,.03)){cx[i]+=p[i].x-x;cz[i]+=p[i].z-z;ct[i]|=2}}const g=this.support(p[i].x,p[i].z,old[i].y)+RD.r[i];if(p[i].y<g){cy[i]+=g-p[i].y;p[i].y=g;ct[i]|=1}}}
   const fr=Math.exp(-(13+12*late)*h);for(let i=0;i<N;i++){v[i].subVectors(p[i],old[i]);v[i].x-=cx[i];v[i].y-=cy[i];v[i].z-=cz[i];v[i].divideScalar(h);if(ct[i]&1){v[i].x*=fr;v[i].z*=fr;if(v[i].y<0)v[i].y=0;else v[i].y*=.6}if(ct[i]&2){v[i].x*=.5;v[i].z*=.5}const sp=v[i].length();if(sp>9)v[i].multiplyScalar(9/sp)}
   vm.set(0,0,0);for(const a of v)vm.addScaledVector(a,1/N);const ex=vm.y-Math.max(vy0,0);if(ex>0)for(const a of v)a.y-=ex;if(late>0){const k=Math.exp(-3*late*h);for(const a of v)a.multiplyScalar(k)}}
  let e=0;for(let i=0;i<N;i++){e+=v[i].lengthSq();low=Math.min(low,p[i].y-this.support(p[i].x,p[i].z,p[i].y)-RD.r[i])}if(low<.04&&(this.rtime>1.8&&e<.06||this.rtime>5)||this.rtime>14)this.rsleep=true;
  if(this.gunWorld&&this.gun){const g=this.gunWorld;g.v.y-=9.81*dt;this.gun.position.addScaledVector(g.v,dt);const y=this.support(this.gun.position.x,this.gun.position.z,this.gun.position.y+.2)+.04;if(this.gun.position.y<y){this.gun.position.y=y;g.v.multiplyScalar(.2);g.v.y=Math.abs(g.v.y)*.2;g.w.multiplyScalar(.2);const f=new THREE.Euler().setFromQuaternion(this.gun.quaternion,'YXZ');f.x*=.6;f.z=lerp(f.z,1.5*Math.sign(f.z||1),.4);this.gun.quaternion.setFromEuler(f)}else{_q1.setFromEuler(_e.set(g.w.x*dt,g.w.y*dt,g.w.z*dt));this.gun.quaternion.multiply(_q1)}}
  this.fit()}
 // knees only bend forward, elbows only bend back
 hinge(p){const up=_g1.subVectors(p[1],p[0]).normalize(),lx=_g2.subVectors(p[9],p[10]).normalize(),f=_g3.crossVectors(lx,up).normalize();for(const[a,b,c,s]of HG){const m=_g4.addVectors(p[a],p[c]).multiplyScalar(.5),d=_g5.subVectors(p[b],m).dot(f)*s;if(d<.012){const k=(.012-d)*.35*s;p[b].addScaledVector(f,k);p[a].addScaledVector(f,-k*.5);p[c].addScaledVector(f,-k*.5)}}}
 con(a,b,l,s){const d=_r1.subVectors(b,a),L=d.length()||1e-4;d.multiplyScalar((L-l)/L*.5*s);a.add(d);b.sub(d)}
 fit(){ // orient bones to the simulated points
  const r=this.rp,o=this.origin,L=i=>_f[i].copy(r[i]).sub(o).divideScalar(this.scale),p=this.pos,q=this.q,B=BI;for(let i=0;i<15;i++)L(i);const f=_f;
  const up=_r1.subVectors(f[1],f[0]).normalize(),lx=_r2.subVectors(f[9],f[10]).normalize(),sx=_r3.subVectors(f[3],f[4]).normalize();const hz=_r4.crossVectors(lx,up).normalize(),cz=_r5.crossVectors(sx,up).normalize();
  const bind=basisQ(V3(0,1,0),FWD).invert();basisQ(up,hz,q[0]).multiply(bind);basisQ(up,cz,q[2]).multiply(bind);q[1].slerpQuaternions(q[0],q[2],.5);p[0].copy(f[0]);const fk=(n,par)=>{p[B[n]].copy(HOFF[n]).applyQuaternion(q[B[par]]).add(p[B[par]])};fk('spine','hips');fk('chest','spine');fk('neck','chest');
  const hu=_v1.subVectors(f[2],p[3]).normalize();basisQ(hu,_v2.copy(cz).addScaledVector(hu,-.3),q[4]).multiply(bind);q[3].slerpQuaternions(q[2],q[4],.5);fk('head','neck');
  for(const[s,a,b,c]of[['L',3,5,7],['R',4,6,8]]){p[B['ua'+s]].copy(f[a]);p[B['fa'+s]].copy(f[b]);p[B['ha'+s]].copy(f[c]);basisQ(_v1.subVectors(f[b],f[a]),cz,q[B['ua'+s]]).multiply(BQ['ua'+s]);basisQ(_v1.subVectors(f[c],f[b]),cz,q[B['fa'+s]]).multiply(BQ['fa'+s]);q[B['ha'+s]].copy(q[B['fa'+s]])}
  for(const[s,a,b,c]of[['L',9,11,13],['R',10,12,14]]){p[B['th'+s]].copy(f[a]);p[B['sh'+s]].copy(f[b]);p[B['fo'+s]].copy(f[c]);basisQ(_v1.subVectors(f[b],f[a]),hz,q[B['th'+s]]).multiply(BQ['th'+s]);basisQ(_v1.subVectors(f[c],f[b]),hz,q[B['sh'+s]]).multiply(BQ['sh'+s]);q[B['fo'+s]].copy(q[B['sh'+s]]).multiply(_q1.setFromEuler(_e.set(.45,0,0)))}
  if(this.scale!==1)this.group.scale.setScalar(this.scale);this.write()}
 dispose(){this.loose?.g.removeFromParent();this.skel.dispose();this.group.removeFromParent();this.gun?.removeFromParent()}
}
const HG=[[9,11,13,1],[10,12,14,1],[3,5,7,-1],[4,6,8,-1]],_g1=V3(),_g2=V3(),_g3=V3(),_g4=V3(),_g5=V3(),_f2=V3();
const _v1=V3(),_v2=V3(),_v3=V3(),_v4=V3(),_v5=V3(),_h1=V3(),_h2=V3(),_h3=V3(),_h4=V3(),_i1=V3(),_i2=V3(),_i3=V3(),_i4=V3(),_r1=V3(),_r2=V3(),_r3=V3(),_r4=V3(),_r5=V3(),_one=V3(1,1,1),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_q4=new THREE.Quaternion(),_e=new THREE.Euler(),_f=Array.from({length:15},()=>V3());
