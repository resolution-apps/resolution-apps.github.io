// Animated soldiers: skinned mesh, poses driven by springy muscles, planted feet, inverse kinematics, acted deaths that settle on the ground.
import * as THREE from 'three';
import {MODELS} from './models.js';
import {weaponGeo,gunMaterial} from './guns.js';
import {GB,M,V3,clamp,lerp,smooth,damp,hex,wrapPi,TAU} from './util.js';
import {Player,actPlayer,chooseDeath,ACTS,MOVES,Hurt} from './anim.js';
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
 slumpD:P({hip:[0,.45,-.1],hr:[-.05,0,.05],ch:[.52,.05,.12],hd:[.55,.2,.18],fl:[.13,.09,.45,.2,.2],fr:[-.14,.09,.45,.2,-.2],lg:0,lh:[.10,-.40,.24],rg:0,rh:[-.16,-.42,.16]}),
 startle:P({hip:[0,.86,-.05],hr:[.02,-.15,0],ch:[.12,-.05,0],hd:[-.06,.15,0],gp:[-.08,-.08,.25],gr:[.30,.55,0],fl:[.17,.09,.12,0,.25],fr:[-.17,.09,-.12,0,-.3]}),
 ready:P({hip:[0,.89,-.02],hr:[.05,-.40,0],ch:[.12,-.08,0],hd:[.02,.48,-.04],gp:[-.08,.02,.23],gr:[.22,.62,0],fl:[.11,.09,.20,0,.1],fr:[-.16,.10,-.18,.05,-.6]}),
 point:P({hip:[0,.92,0],hr:[0,.2,0],ch:[0,.1,0],hd:[0,0,0],lg:0,lh:[.20,-.36,.10],rg:0,rh:[-.16,.10,.52],fl:[.13,.09,.05,0,.3],fr:[-.13,.09,-.03,0,-.25]}),
 // bent double, hauling a wounded friend backwards by his collar
 dragger:P({hip:[0,.74,-.08],hr:[.62,0,0],ch:[.38,0,0],hd:[-.55,.1,0],fl:[.16,.09,.18,0,.25],fr:[-.15,.12,-.24,.4,-.25],lg:0,lh:[.10,-.46,.30],rg:0,rh:[-.10,-.46,.30]}),
 dragged:P({hip:[0,.15,-.10],hr:[-.72,0,.05],ch:[.46,.05,.06],hd:[.30,.15,.12],fl:[.17,.09,.66,.1,.35],fr:[-.13,.10,.52,.15,-.3],lg:0,lh:[.05,-.34,.26],rg:0,rh:[-.22,-.40,.18]}),
 panic:P({hip:[0,.38,-.12],hr:[.50,.1,.05],ch:[.62,0,0],hd:[.62,0,0],fl:[.13,.09,.16,0,.2],fr:[-.13,.16,-.18,.75,-.2],lg:0,lh:[.13,.26,.12],rg:0,rh:[-.13,.26,.12]}),
 handsup:P({hip:[0,.92,0],hr:[0,0,0],ch:[-.02,0,0],hd:[.05,0,0],fl:[.14,.09,.03,0,.25],fr:[-.14,.09,-.02,0,-.25],lg:0,lh:[.36,.40,.12],rg:0,rh:[-.36,.40,.12]}),
 kneelup:P({hip:[0,.42,-.14],hr:[.08,0,0],ch:[.10,0,0],hd:[.20,0,0],fl:[.12,.10,-.42,1.4,0],fr:[-.12,.10,-.42,1.4,0],lg:0,lh:[.14,.27,-.04],rg:0,rh:[-.14,.27,-.04]}),
 folded:P({hip:[-.02,.925,0],hr:[0,.08,-.03],ch:[-.02,.02,.03],hd:[.0,-.05,0],lg:0,lh:[-.10,-.06,.18],rg:0,rh:[.10,-.10,.16],gp:[-.02,-.10,-.17],gr:[1.1,0,.7],fl:[.14,.09,.0,0,.3],fr:[-.14,.09,.05,0,-.25]}),
 belt:P({hip:[.02,.925,.01],hr:[-.02,-.08,.03],ch:[-.02,.05,-.03],hd:[-.02,.05,0],lg:0,lh:[.13,-.30,.13],rg:0,rh:[-.13,-.30,.13],gp:[-.06,-.18,.17],gr:[1.0,.2,.6],fl:[.16,.09,.05,0,.3],fr:[-.13,.09,.0,0,-.3]}),
 phone:P({hip:[-.02,.925,0],hr:[0,.05,-.02],ch:[.10,0,0],hd:[.40,-.05,0],lg:0,lh:[.05,-.05,.26],rg:0,rh:[-.05,-.07,.25],gp:[-.06,-.20,.15],gr:[1.0,.2,.6],fl:[.13,.09,.02,0,.25],fr:[-.13,.09,.0,0,-.25]}),
 perch:P({hip:[0,.56,-.12],hr:[.02,0,0],ch:[.30,.03,0],hd:[-.06,.05,0],lg:0,lh:[.13,-.30,.30],rg:0,rh:[-.13,-.30,.30],gp:[.06,-.16,-.17],gr:[1.1,0,.7],fl:[.17,.09,.32,0,.25],fr:[-.16,.09,.22,.1,-.25]})
};
const GRIP={rifle:.29,ak:.28,sniper:.33,mg:.33,pistol:.0,radio:0};
const RD={r:[.12,.13,.10,.07,.07,.05,.05,.045,.045,.11,.11,.07,.07,.06,.06]};
let skelId=0;
export class Soldier{
 constructor(o){this.o=o;this.group=new THREE.Group();this.bonesM=BN.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;return b});
  const inv=BN.map(n=>new THREE.Matrix4().makeTranslation(-J[n][0],-J[n][1],-J[n][2]));this.skel=new THREE.Skeleton(this.bonesM,inv);
  this.wounds=Array.from({length:4},()=>new THREE.Vector4(0,0,0,0));this.wt=[];this.blink={value:0};this.blT=1+Math.random()*3;if(!Soldier.R)o.real=0;else if(o.real===undefined)o.real=o.civ||o.gear&&o.gear!=='hair'&&o.gear!=='beret'?(o.civ||Math.sin((o.seed||0)*91.7+3)*9999%1>0?1:0):1;if(!o.real&&o.civ){o.pal='civil';o.body='jacket';o.gear='hair';o.civ=0}
  const mesh=(g,mat,l)=>{const m=new THREE.SkinnedMesh(g,mat);m.bindMode='detached';m.bind(this.skel,new THREE.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=true;m.boundingSphere=new THREE.Sphere(V3(0,.9,0),2.2);m.visible=l===0;this.group.add(m);return m};
  if(o.real)Soldier.R.build(this,o,mesh);else{const mat=o.material||soldierMaterial(o.pal,{seed:o.seed||0,wounds:this.wounds,blink:this.blink});this.mat=mat;this.lods=[0,1].map(l=>mesh(bodyGeo(o.body||'trooper',l),mat,l));
  const pb=typeof o.pal==='string'?PAL[o.pal]:o.pal,sk=['#a67c62','#b48a70','#96694c','#7a5138','#bd9279','#8a6046'][Math.floor((o.seed||0)*7.3)%6];this.att=[];const add=(geo,m,bone,off)=>{const me=new THREE.Mesh(geo,m);me.matrixAutoUpdate=false;me.castShadow=me.receiveShadow=true;this.group.add(me);this.att.push({me,b:BI[bone],off});return me};
  {const g=o.body!=='jacket'&&Math.floor((o.seed||0)*3.7)%5>1;this.face=add(gearGeo(g?'faceG':['faceA','faceB','faceC'][Math.floor((o.seed||0)*5.1)%3]),soldierMaterial({...pb,skin:sk},{wounds:this.wounds,blink:this.blink,origin:J.head,seed:o.seed||0,dirt:0}),'head',new THREE.Matrix4())}
  if(o.gear){const hm=soldierMaterial(o.gearPal||o.pal,{wounds:this.wounds,origin:J.head,seed:o.seed||0,dirt:0});if(o.gear==='hair'){hm.dispose();}this.gearMesh=add(gearGeo(o.gear),o.gear==='hair'?soldierMaterial({...(typeof o.pal==='string'?PAL[o.pal]:o.pal),hard:o.hairCol||'#2a1d14'},{wounds:this.wounds,origin:J.head,dirt:0}):hm,'head',new THREE.Matrix4())}
  if(o.pack)add(gearGeo('pack'),soldierMaterial(o.pal,{wounds:this.wounds,origin:J.chest,dirt:0}),'chest',new THREE.Matrix4())}
  this.weapon=o.weapon||'rifle';this.gunM=new THREE.Matrix4();if(this.weapon!=='none'){this.gun=new THREE.Mesh(weaponGeo(this.weapon),o.gunMat||(o.gunMat=Soldier.gunMat()));this.gun.matrixAutoUpdate=false;this.gun.castShadow=true;this.group.add(this.gun)}
  this.scale=o.scale||1;this.group.scale.setScalar(this.scale);
  this.pose=POSE[o.pose||'stand'].slice();this.pos=BN.map(()=>V3());this.q=BN.map(()=>new THREE.Quaternion());this.phase=o.seed%1||0;this.t=(o.seed||0)*7;this.speed=0;this.lookYaw=0;this.lookPitch=0;this.dead=false;this.v=new Float32Array(36);this.tg=this.pose.slice();this.act=null;this.puffed=0;this.solve()}
 // a shove that the muscles then recover from: pairs of channel and speed
 shove(o){for(const i in o)this.v[i]+=o[i]}
 set recoil(k){this.shove({14:-1.5*k,13:.15*k,15:-.8*k,6:-.45*k,9:.35*k,3:-.15*k,7:.35*k})}
 set flinch(k){const s=this.o.seed%2<1?1:-1;this.shove({6:4.2*k,7:3*k*s,1:-1.1*k,9:2.6*k,8:1.6*k*s})}
 // struck: the part that was hit is pushed along the bullet's path, everything else follows. x,z: direction of the bullet as he sees it
 react(part,x,z,side,k=1){k*=2.3;if(part==='head')this.shove({9:z*9*k,11:-x*7*k,6:z*2*k});else if(part==='leg')this.shove({1:-1.9*k,5:(side>0?-3:3)*k,6:3.4*k,9:2.2*k,3:1.6*k,0:(side>0?.5:-.5)*k});else if(part==='arm')this.shove({7:(side>0?6:-6)*z*k,6:z*1.6*k,8:-x*3*k,9:1.8*k,1:-.6*k,15:3*k,13:-.5*k});else this.shove({6:(z*3+3.6)*k,8:-x*4.5*k,7:side*20*z*k,1:-1.15*k,3:z*2.2*k,9:(2.8-z*3)*k,10:-side*9*k,2:z*.75*k,15:3*k,13:-.6*k})}
 // start one of the small acted movements, unless one is already running
 // a move that takes the whole body: roll, vault, held
 move(n){const c=MOVES[n];this.act=null;this.clip(false);this.hurt_=null;const f=(this.cur||this.pose).slice(0,36);this.mv=new Player(c,f);this.mv.wrap=c.wrap;this.mv.name=n;return this.mv.T}
 ouch(part){if(!this.mv)this.hurt_=new Hurt(part)}
 play(n,pose){if(this.act||!ACTS[n])return false;this.act=actPlayer(n,POSE[pose||'stand']);this.actPose=pose||'stand';return true}
 static gunMat(){return Soldier._gm||(Soldier._gm=gunMaterial({env:1,wear:.5,detail:.6}))}
 setLOD(l){if(this.lod===l)return;this.lod=l;this.lods[0].visible=l===0;this.lods[1].visible=l===1;if(this.real){Soldier.R.lod(this,l);return}if(this.face){const k=this.face.geometry===this.f1?0:1;if(!this.f0){this.f0=this.face.geometry;for(const n of['faceA','faceB','faceC','faceG'])if(gearGeo(n)===this.f0)this.f1=gearGeo(n,1)}this.face.geometry=l?this.f1:this.f0}}
 // muscles pull toward a named pose; walking, planted feet, breathing and looking around are layered on top
 muscles(tg,rate,dt,limp=0){const p=this.pose,v=this.v,w=rate*1.6,n=Math.max(1,Math.ceil(dt*w*1.25/.4)),h=dt/n;for(let k=0;k<n;k++)for(let i=0;i<36;i++){let a=w*GAIN[i],z=ZETA[i];if(limp>0&&i>8&&i<12){a*=1-.55*limp;z*=1-.45*limp}v[i]+=(a*a*(tg[i]-p[i])-2*z*a*v[i])*h;p[i]+=v[i]*h}}
 animate(dt,o){this.t+=dt;const tg=this.tg,base=POSE[o.pose||'stand'],sd=this.o.seed||0;for(let i=0;i<36;i++)tg[i]=base[i];
  if(this.act){if(this.actPose!==(o.pose||'stand')||(o.speed||0)>.4&&this.act.name!=='reload'){this.act=null;this.clip(false)}else{const e=this.act.step(dt,tg),m=this.act.mag;if(m)this.clip(this.act.t>m[0]&&this.act.t<m[1]);if(e){this.act=null;this.clip(false)}}}
  if(this.hurt_){const q=this.hq||(this.hq=new Array(36));if(this.hurt_.step(dt,q))this.hurt_=null;for(let i=0;i<36;i++)tg[i]+=q[i]}
  if(this.mv){const m=this.mv;if(m.step(dt,this.pose)){if(m.wrap)for(const i of m.wrap)this.pose[i]-=TAU;this.mv=null}this.v.fill(0)}else this.muscles(tg,this.act?Math.max(9,o.rate||7):this.hurt_?Math.max(12,o.rate||7):o.rate||7,dt);const p=this.pose,c=this.cur||(this.cur=p.slice());for(let i=0;i<36;i++)c[i]=p[i];c[28]=clamp(c[28]);c[32]=clamp(c[32]);
  const s0=this.speed;this.speed=damp(this.speed,o.speed||0,9,dt);const s=o.crawl?0:this.speed;this.acc=damp(this.acc||0,clamp((s-s0)/Math.max(dt,1e-3),-8,8),7,dt);this.puffed=clamp(this.puffed+dt*(s>3?.16:-.07));const bf=1.7+this.puffed*2.4;this.bp=(this.bp||sd)+dt*bf;const br=Math.sin(this.bp)*(.012+.022*this.puffed);this.bleed(dt);
  const R=o.root,ry=R?R.ry:0;let yr=0;if(R){yr=clamp(wrapPi(ry-(this.ry0??ry))/Math.max(dt,1e-3),-6,6);this.ry0=ry;this.yr=damp(this.yr||0,yr,8,dt)}
  // nobody stands perfectly still: weight shifts, small turns of the head, blinking
  if(s<.1&&c[1]>.7){const k=1-clamp(s*10),e=this.t*.31+sd*5;c[0]+=Math.sin(e)*.022*k;c[5]+=Math.sin(e)*-.028*k;c[8]+=Math.sin(e)*.030*k;c[4]+=Math.sin(e*.7+1)*.05*k;c[7]+=Math.sin(e*1.3)*.035*k;c[9]+=Math.sin(e*2.1+2)*.035*k;c[10]+=Math.sin(e*1.7)*.07*k;c[11]+=Math.sin(e*1.1+.5)*.03*k;c[13]+=Math.sin(e*1.9)*.006*k}
  this.blT-=dt;if(this.blT<-.14)this.blT=1.4+Math.random()*4;this.blink.value=this.blT<0?Math.sin(-this.blT/.14*Math.PI):0;if(this.real)Soldier.R.face(this,dt);
  if(o.crawl){const a=(this.crT=(this.crT||0)+dt*2.6*Math.min(1,this.speed/.3)),q=Math.sin(a),r=Math.cos(a);c[4]+=.18*q;c[5]+=.08*r;c[7]-=.24*q;c[8]+=.14*q;c[9]+=.06*Math.abs(q);c[11]-=.12*q;c[20]+=.19*q;c[25]-=.12*q;c[18]+=.09*Math.max(0,q);c[19]+=.03*Math.max(0,r);c[30]+=.17*q;c[34]-=.17*q;c[31]+=.05*r;c[35]-=.05*r;c[1]+=.022*Math.abs(q)}
  c[1]+=br*.25;c[6]+=br*.6;c[13]+=br*.3;const w=clamp(s/.5);
  if(R&&!o.crawl&&!o.still&&!this.mv&&c[3]<.9)this.plant(c,R,dt,w,o.rate>9?1.3:1);else this.ft=null;
  if(w>.01){const run=smooth(2.2,4,s),cyc=lerp(1.02,.68,run)/(.75+.25*clamp(s/1.35,.4,1.5))*(1+(sd%1-.5)*.07),stance=lerp(.62,.36,run),str=s*cyc;this.phase=(this.phase+dt/cyc)%1;const low=clamp((.93-c[1])/.4);
   // heel strikes, foot rolls flat, pushes off the toes, knee drives through
   const foot=ph=>{ph=((ph%1)+1)%1;if(ph<stance){const u=ph/stance,z=(.5-u)*str*stance,hl=smooth(.52,1,u)*(.82+run*.35),st=(1-smooth(0,.16,u))*(1-run*.8);return[z,.09+Math.sin(hl)*.13+st*.012,hl-st*.36]}
    const u=(ph-stance)/(1-stance),e=u*u*(3-2*u),bk=Math.sin(Math.min(1,u*1.55)*Math.PI);return[(-.5+e)*str*stance+run*.05*Math.sin(u*Math.PI),.09+Math.sin(u*Math.PI)*lerp(.075,.17,run)+bk*lerp(.03,.20,run)+.10*(1-u)*(1-u),lerp(.92+run*.3,-.34,smooth(0,.8,u))+run*.35*(1-u)]};
   const L=foot(this.phase),Q=foot(this.phase+.5);const dir=o.back?-1:1;c[20]=lerp(c[20],L[0]*dir,w);c[19]=lerp(c[19],L[1],w);c[21]=lerp(c[21],L[2],w);c[18]=lerp(c[18],.085-run*.025,w);c[22]=lerp(c[22],.06,w);c[25]=lerp(c[25],Q[0]*dir,w);c[24]=lerp(c[24],Q[1],w);c[26]=lerp(c[26],Q[2],w);c[23]=lerp(c[23],-.085+run*.025,w);c[27]=lerp(c[27],-.06,w);
   const a=this.phase*TAU,dn=-Math.cos(a*2+.5);c[1]+=(dn*lerp(.020,.040,run)-.025-run*.055)*w;c[0]+=-Math.sin(a+.4)*.026*w*(1-run*.5);c[4]=lerp(c[4],Math.cos(a)*.14*(1+run*.7),w);c[5]+=Math.sin(a+.4)*.05*w;c[7]=lerp(c[7],-Math.cos(a)*.21*(1+run*.5),w);c[8]-=Math.sin(a+.4)*.035*w;c[3]=lerp(c[3],.05+run*.20+low*.25,w);c[6]+=(run*.10+dn*.025*(1+run))*w;
   // the rifle lags half a beat behind the shoulders
   c[12]+=Math.cos(a-.5)*(.012+run*.030)*w;c[13]+=Math.sin(a*2-.6)*(.012+run*.018)*w;c[15]+=Math.sin(a*2-.3)*(.03+run*.05)*w;c[17]+=Math.cos(a-.4)*(.03+run*.07)*w;c[9]-=(.05+run*.2+low*.2+dn*.02)*w;c[10]+=Math.cos(a)*.07*w;c[31]+=Math.cos(a)*.22*w;c[35]-=Math.cos(a)*.22*w;c[30]+=.03*w;c[34]+=.03*w;
   c[3]+=clamp(this.acc*.030,-.16,.18)*w;c[6]+=clamp(this.acc*.014,-.06,.08)*w;c[5]+=clamp((this.yr||0)*s*.020,-.16,.16)*w;c[8]+=clamp((this.yr||0)*s*.010,-.08,.08)*w;c[10]+=clamp((this.yr||0)*.12,-.35,.35)*w;if(this.ft&&w>.6)this.keep(c,R)}
  else if(this.yr)c[10]+=clamp(this.yr*.16,-.4,.4),c[7]+=clamp(this.yr*.06,-.15,.15);
  // legs walk one way while the chest and the gun point another
  if(o.st){const q=o.st*w,cs=Math.cos(q),sn=Math.sin(q);for(const i of[18,23]){const x=c[i],z=c[i+2];c[i]=x*cs+z*sn;c[i+2]=-x*sn+z*cs;c[i+4]+=q}c[4]+=q*.55;c[7]-=q*.55}
  if(o.limp&&w>.01){const a=Math.sin(this.phase*TAU);c[1]-=.065*Math.max(0,a)*w;c[5]+=.13*Math.max(0,a)*w;c[8]-=.13*Math.max(0,a)*w;c[3]+=.08*w;c[9]+=.10*Math.max(0,a)*w}
  this.lookYaw=damp(this.lookYaw,o.look||0,5,dt);this.lookPitch=damp(this.lookPitch,o.lookP||0,5,dt);c[10]+=this.lookYaw*.65;c[7]+=this.lookYaw*.3;c[4]+=this.lookYaw*.10*(1-w);c[9]+=this.lookPitch*.7;c[6]+=this.lookPitch*.3;
  if(o.aimP)c[6]+=o.aimP;{const l=this.ln=damp(this.ln||0,this.mv?0:o.lean||0,6,dt);if(Math.abs(l)>.01){c[0]+=.17*l;c[1]-=.03*Math.abs(l);c[5]-=.10*l;c[8]-=.24*l;c[11]+=.22*l}}
  this.solve(c,o.ground)}
 // where a foot stands in the world
 toW(R,x,z){const k=this.scale,c=Math.cos(R.ry),s=Math.sin(R.ry);return[R.x+(x*c+z*s)*k,R.z+(-x*s+z*c)*k]}
 toL(R,x,z){const k=this.scale,c=Math.cos(R.ry),s=Math.sin(R.ry),a=x-R.x,b=z-R.z;return[(a*c-b*s)/k,(a*s+b*c)/k]}
 keep(c,R){const f=this.ft;for(const[q,i]of[[f[0],18],[f[1],23]]){[q.x,q.z]=this.toW(R,c[i],c[i+2]);q.a=R.ry+c[i+4]+c[4]*.5;q.u=-1}}
 // feet stay where they are until the body has turned or moved too far, then one of them takes a step
 plant(c,R,dt,w,q=1){const D=[18,23].map(i=>{const[x,z]=this.toW(R,c[i],c[i+2]);return{x,z,a:R.ry+c[i+4]+c[4]*.5}});let f=this.ft;if(!f||Math.hypot(f[0].x-D[0].x,f[0].z-D[0].z)>1.5)f=this.ft=D.map(d=>({...d,u:-1}));
  if(w<.35&&f[0].u<0&&f[1].u<0){const er=f.map((a,i)=>Math.hypot(a.x-D[i].x,a.z-D[i].z)+.34*Math.abs(wrapPi(a.a-D[i].a))),i=er[0]>er[1]?0:1;if(er[i]>(this.last===i?.13:.10)){const a=f[i];a.u=0;a.fx=a.x;a.fz=a.z;a.fa=a.a;a.d=clamp((.24+er[i]*.16)/q,.18,.42);a.h=.035+Math.min(.09,er[i]*.16);this.last=i}}
  for(let i=0;i<2;i++){const a=f[i],k=18+i*5;let y=0,pt=0;if(a.u>=0){a.u+=dt/a.d;const u=clamp(a.u),e=u*u*(3-2*u);a.x=lerp(a.fx,D[i].x,e);a.z=lerp(a.fz,D[i].z,e);a.a=a.fa+wrapPi(D[i].a-a.fa)*e;y=Math.sin(u*Math.PI)*a.h;pt=Math.sin(u*Math.PI*2)*.28;const sg=i?1:-1;c[0]+=-sg*-.0*y+Math.sin(u*Math.PI)*.028*sg;c[1]-=Math.sin(u*Math.PI)*.012;c[5]+=Math.sin(u*Math.PI)*.03*-sg;if(a.u>=1)a.u=-1}
   const[x,z]=this.toL(R,a.x,a.z);c[k]=x;c[k+2]=z;c[k+1]+=y;c[k+3]+=pt;c[k+4]=clamp(wrapPi(a.a-R.ry)-c[4]*.5,-1.5,1.5)}}
 // a spare magazine in the left hand while reloading
 clip(on){if(!on){if(this.mg)this.mg.visible=false;return}if(!this.mg){const g=MAG||(MAG=new THREE.BoxGeometry(.026,.16,.058));this.mg=new THREE.Mesh(g,Soldier._mm||(Soldier._mm=new THREE.MeshStandardMaterial({color:'#17181a',roughness:.55,metalness:.4})));this.mg.matrixAutoUpdate=false;this.group.add(this.mg)}this.mg.visible=true}
 solve(c=this.pose,ground){const p=this.pos,q=this.q,B=BI,Y=_v1;
  p[0].set(c[0],c[1],c[2]);q[0].setFromEuler(_e.set(c[3],c[4],c[5],'YXZ'));_q1.setFromEuler(_e.set(c[6]*.5,c[7]*.5,c[8]*.5,'YXZ'));
  const fk=(n,par)=>{p[B[n]].copy(HOFF[n]).applyQuaternion(q[B[par]]).add(p[B[par]])};
  fk('spine','hips');q[1].copy(q[0]).multiply(_q1);fk('chest','spine');q[2].copy(q[1]).multiply(_q1);fk('neck','chest');_q2.setFromEuler(_e.set(c[9]*.4,c[10]*.4,c[11]*.4,'YXZ'));q[3].copy(q[2]).multiply(_q2);fk('head','neck');_q2.setFromEuler(_e.set(c[9]*.6,c[10]*.6,c[11]*.6,'YXZ'));q[4].copy(q[3]).multiply(_q2);
  for(const s of['L','R']){const sg=s==='L'?1:-1,i=s==='L'?18:23;fk('th'+s,'hips');let gy=0;if(ground)gy=ground(c[i],c[i+2]);const T=_v2.set(c[i],c[i+1]+gy,c[i+2]);
   const pole=_v3.set(.22*sg,.15,1).applyQuaternion(q[0]);if(this.dp){const sd=smooth(.4,1.1,Math.abs(c[5])),f=smooth(.8,1.3,c[3]);pole.set(.22*sg*(1-sd),.10,1).applyQuaternion(q[0]);if(f>0)pole.lerp(_h4.set(1.2*sg,.05,.1).applyQuaternion(_q3.setFromEuler(_e.set(0,c[4],0))),f)}else if(c[3]>1&&!this.mv)pole.set(.6*sg,-1,.2);this.ik(p[B['th'+s]],T,LEN.th,LEN.sh,pole,B['th'+s],B['sh'+s],B['fo'+s],'th'+s,'sh'+s);
   q[B['fo'+s]].setFromEuler(_e.set(c[i+3],c[i+4]+c[4]*.5,0,'YXZ'))}
  // weapon in chest space, then hands reach for it
  _q3.setFromEuler(_e.set(c[15],c[16],c[17],'YXZ'));const gq=_q4.copy(q[2]).multiply(_q3),gp=_v4.set(c[12],c[13],c[14]).applyQuaternion(q[2]).add(p[2]).addScaledVector(_v5.set(0,.17,0).applyQuaternion(q[2]),1);
  this.gunQ=(this.gunQ||new THREE.Quaternion()).copy(gq);this.gunP=(this.gunP||V3()).copy(gp);
  fk('uaL','chest');fk('uaR','chest');const g=GRIP[this.weapon]??.28;
  const arm=(s,on,free)=>{const sg=s==='L'?1:-1;let d,id;if(s==='R'){d=_h1.set(.10,-.30,1).normalize();id=_h2.set(0,1,.25)}else{d=_h1.set(-.45,.25,.85).normalize();id=_h2.set(1,.2,.1)}
   d.applyQuaternion(gq);id.applyQuaternion(gq);const w=s==='R'?_h3.set(-.028,-.028,-.062):_h3.set(.030,-.012,g-.055);w.applyQuaternion(gq).add(gp);
   if(on<.99){const f=_h4.set(free[0],free[1],free[2]).applyQuaternion(q[2]).add(p[2]);f.addScaledVector(_v5.set(0,.17,0).applyQuaternion(q[2]),1);w.lerp(f,1-on)}
   const hw=this.hw?.[s];if(hw&&hw.w>0)w.lerp(hw.p,hw.w);const pole=_v3.set(.55*sg,-1,-.35).applyQuaternion(q[2]);if(c[3]>1)pole.set(1.2*sg,-.35,0);if(hw&&hw.w>0)pole.lerp(_h4.set(.5*sg,0,-.4).applyQuaternion(q[2]).add(_v5.set(0,-.7,0)),hw.w);this.ik(p[B['ua'+s]],w,LEN.ua,LEN.fa,pole,B['ua'+s],B['fa'+s],B['ha'+s],'ua'+s,'fa'+s,true);
   if(on>.5){basisQ(d,id,q[B['ha'+s]]).multiply(BQ['ha'+s])}else{q[B['ha'+s]].copy(q[B['fa'+s]]);if(this.real)Soldier.R.twist(this,s,q[B['ha'+s]])}};
  arm('L',c[28],[c[29],c[30],c[31]]);arm('R',c[32],[c[33],c[34],c[35]]);if(this.real)Soldier.R.hands(this,c,q);
  this.write();if(this.gun){const fr=this.dp||this.weapon==='pistol'?0:smooth(.05,.95,1-Math.max(c[32],c[28])); // hands busy: it hangs on its sling across the chest
   if(fr>0){_q3.setFromEuler(_e.set(1.02,.62,.35,'YXZ')).premultiply(q[2]);_h4.set(-.05,.02,.175).applyQuaternion(q[2]).add(p[2]);const sw=this.v[7]*.02;_h4.x+=sw;this.gunM.compose(_v5.lerpVectors(gp,_h4,fr),_q4.copy(gq).slerp(_q3,fr),_one)}else this.gunM.compose(gp,gq,_one);if(this.mg?.visible){const h=p[B.haL];_h4.set(-.02,.055,.03).applyQuaternion(gq);this.mg.matrix.compose(_h4.add(h),gq,_one);this.mg.matrixWorldNeedsUpdate=true}this.gun.matrix.copy(this.gunM);this.gun.matrixWorldNeedsUpdate=true}}
 ik(a,t,l1,l2,pole,i,j,k,n1,n2,arm){const d=_i1.subVectors(t,a);let L=d.length();const mx=(l1+l2)*.998;if(L>mx){d.multiplyScalar(mx/L);L=mx}if(L<.12){d.set(0,-.12,.02);L=d.length()}d.divideScalar(L);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));const pl=_i2.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
  this.pos[j].copy(a).addScaledVector(d,x).addScaledVector(pl,h);this.pos[k].copy(a).addScaledVector(d,L);const hint=arm?_i3.copy(pl).negate():_i3.copy(pl);
  basisQ(_i4.subVectors(this.pos[j],a),hint,this.q[i]).multiply(BQ[n1]);basisQ(_i4.subVectors(this.pos[k],this.pos[j]),hint,this.q[j]).multiply(BQ[n2])}
 write(){for(let i=0;i<BN.length;i++){this.bonesM[i].matrixWorld.compose(this.pos[i],this.q[i],_one)}for(const a of this.att){a.me.matrix.copy(this.bonesM[a.b].matrixWorld);if(a.m)a.me.matrix.multiply(a.m);a.me.matrixWorldNeedsUpdate=true}this.skel.boneTexture&&(this.skel.boneTexture.needsUpdate=true)}
 toWorld(v){return v.applyMatrix4(this.group.matrixWorld)}
 joint(n,out=V3()){return this.toWorld(out.copy(this.pos[BI[n]]))}
 muzzle(out=V3()){return this.toWorld(out.set(0,.056,{rifle:.56,ak:.66,sniper:.84,mg:.88,pistol:.15}[this.weapon]||.5).applyMatrix4(this.gunM))}
 // hit volumes in world space: [name, a, b, radius]
 capsules(){this.group.updateWorldMatrix(true,false);const j=n=>this.joint(n,V3());const hd=V3(0,.10,.005).applyQuaternion(this.q[4]).add(this.pos[4]);this.toWorld(hd);const ch=V3(0,.15,0).applyQuaternion(this.q[2]).add(this.pos[2]);this.toWorld(ch);
  return[['head',hd,hd,.125],['torso',j('hips'),j('chest'),.17],['torso',j('chest'),ch,.18],['arm',j('uaL'),j('faL'),.065],['arm',j('faL'),j('haL'),.055],['arm',j('uaR'),j('faR'),.065],['arm',j('faR'),j('haR'),.055],['leg',j('thL'),j('shL'),.095],['leg',j('shL'),j('foL'),.07],['leg',j('thR'),j('shR'),.095],['leg',j('shR'),j('foR'),.07]]}
 // a wound: find the body part, remember the spot on the uniform and let the stain spread
 wound(pt,dir,k){const C=this.capsules(),B=[4,1,2,5,6,8,9,11,12,14,15];let bi=0,bd=9;C.forEach(([n,a,b,r],i)=>{const ab=V3().subVectors(b,a),l=ab.lengthSq(),t=l?clamp(V3().subVectors(pt,a).dot(ab)/l):0,d=a.clone().addScaledVector(ab,t).distanceTo(pt)-r;if(d<bd){bd=d;bi=i}});const b=B[bi],inv=this.group.matrixWorld.clone().invert(),bm=this.bonesM[b].matrixWorld.clone().invert(),j=J[BN[b]];const small=bi>2,put=(p,r,tau)=>{const q=p.clone().applyMatrix4(inv).applyMatrix4(bm);const i=(this.wi=(this.wi||0)+1)%4;this.wounds[i].set(q.x+j[0],q.y+j[1],q.z+j[2],.02);this.wt[i]={r,tau,t:0}};const e=small?.05:bi?.165:.09;put(pt.clone().addScaledVector(dir,-e),(small?.10:.15)*(.8+.25*k),3);put(pt.clone().addScaledVector(dir,e),(small?.12:.21)*(.8+.3*k),2.5)}
 // where a round struck, on a body standing at ease: x across (his left is +), y up, and whether it came from behind
 spot(pt,v,part){const d=v.clone().normalize(),C=this.capsules(),B=[4,1,2,5,6,8,9,11,12,14,15],p=V3();let bi=-1,bd=1e9;for(let k=0;k<=45&&bd>0;k++){p.copy(pt).addScaledVector(d,k*.02-.04);C.forEach(([n,a,b,r],i)=>{if(part&&n!==part)return;const ab=_g1.subVectors(b,a),l=ab.lengthSq(),t=l?clamp(_g2.subVectors(p,a).dot(ab)/l):0,q=_g2.copy(a).addScaledVector(ab,t).distanceTo(p)-r;if(q<bd){bd=q;bi=i;this.sq=(this.sq||V3()).copy(p)}})}if(bi<0)return null;
  {const[,A,Z,r]=C[bi],ab=_g1.subVectors(Z,A),l=ab.lengthSq(),t=l?clamp(_g2.subVectors(this.sq,A).dot(ab)/l):0,o=_g2.copy(A).addScaledVector(ab,t),q=o.distanceTo(this.sq);const lim=bi>2?r*.6:r;if(q>lim)this.sq.sub(o).multiplyScalar(lim/q).add(o)}
  const b=B[bi],j=J[BN[b]],m=this.group.matrixWorld.clone().multiply(this.bonesM[b].matrixWorld).invert(),q=this.sq.clone().applyMatrix4(m),e=d.transformDirection(this.group.matrixWorld.clone().multiply(this.bonesM[2].matrixWorld).invert()),k=bi===0?.66:bi<3?.82:1;const x=q.x*k+j[0],y=q.y+j[1],back=e.z>0,ax=Math.abs(x);
  const n=part==='head'||bi===0?y<1.50?'Neck':'Head':bi<=2?y>1.13?(!back&&Math.abs(x-.03)<.055&&y>1.20&&y<1.36?'Heart':back?'Back':'Chest'):y>.99?(back?'Lower back':'Stomach'):'Hip':bi<=6?(ax>.50?'Hand':'Arm'):y>.60?'Thigh':y>.42?'Knee':y>.13?'Shin':'Foot';return{x,y,back,n}}
 bleed(dt){for(let i=0;i<4;i++){const w=this.wt[i];if(w&&w.t<30){w.t+=dt;this.wounds[i].w=w.r*(.62+.38*(1-Math.exp(-w.t/w.tau)))}}if(this.loose)this.fall(this.loose,dt)}
 dropGun(v,support){if(!this.gun)return;const g=this.gun;this.gun=null;this.support=this.support||support;this.group.updateWorldMatrix(true,false);const m=new THREE.Matrix4().multiplyMatrices(this.group.matrixWorld,this.gunM);g.removeFromParent();m.decompose(g.position,g.quaternion,g.scale);g.matrixAutoUpdate=true;this.group.parent.add(g);this.loose={g,support,rod:this.rod(g,v,this.weapon)}}
 // a dropped weapon is two weights joined by its own length: one end lands first, it bounces, slides and falls on its side
 rod(g,v,kind){const z=V3(0,0,1).applyQuaternion(g.quaternion),L=kind==='pistol'?[.03,.12]:kind==='sniper'||kind==='mg'?[.28,.72]:[.24,.52];const a=g.position.clone().addScaledVector(z,-L[0]),b=g.position.clone().addScaledVector(z,L[1]),r=()=>(Math.random()-.5);return{a,b,l:L[0]+L[1],o:L[0]/(L[0]+L[1]),va:v.clone().add(V3(r()*.9,.2+r()*.6,r()*.9)),vb:v.clone().add(V3(r()*.9,r()*.8,r()*.9)),w:r()*5,z}}
 arm(kind){this.weapon=kind;this.gun=new THREE.Mesh(weaponGeo(kind),Soldier.gunMat());this.gun.matrixAutoUpdate=false;this.gun.castShadow=true;this.group.add(this.gun)}
 fall(l,dt){this.toss(l.g,l.rod,l.support,dt)}
 toss(g,r,support,dt){if(r.rest)return;const n=2,h=Math.min(dt,.04)/n;let on=0;for(let i=0;i<n;i++){on=0;for(const[p,v]of[[r.a,r.va],[r.b,r.vb]]){v.y-=9.81*h;_g1.copy(p);p.addScaledVector(v,h);const y=support(p.x,p.z,_g1.y+.15)+.035;if(p.y<y){p.y=y;on++}}
   const d=_g2.subVectors(r.b,r.a),L=d.length()||1e-4;d.multiplyScalar((L-r.l)/L*.5);r.a.add(d);r.b.sub(d);for(const[p,v]of[[r.a,r.va],[r.b,r.vb]]){const y=support(p.x,p.z,p.y+.15)+.036,ct=p.y<=y;if(ct&&v.y<0){v.y*=v.y<-1?-.28:0;v.x*=.72;v.z*=.72}}const rel=_g3.subVectors(r.vb,r.va).dot(_g4.copy(d).normalize());if(Math.abs(rel)>1e-3&&d.lengthSq()>1e-12){r.va.addScaledVector(_g4,rel*.5);r.vb.addScaledVector(_g4,-rel*.5)}}
  const z=_g1.subVectors(r.b,r.a).normalize();_q1.setFromUnitVectors(r.z,z);g.quaternion.premultiply(_q1);r.z.copy(z);if(on){const x=_g2.set(1,0,0).applyQuaternion(g.quaternion),y=_g3.set(0,1,0).applyQuaternion(g.quaternion);r.w=lerp(r.w,-y.y*(x.y>0?1:-1)*-11,.35);r.gt=(r.gt||0)+dt;if(r.gt>.5){r.va.multiplyScalar(.8);r.vb.multiplyScalar(.8)}if(r.gt>2.2&&r.va.length()+r.vb.length()<.25&&Math.abs(y.y)<.08)r.rest=1}
  _q1.setFromAxisAngle(_g4.set(0,0,1),r.w*dt);g.quaternion.multiply(_q1).normalize();g.position.lerpVectors(r.a,r.b,r.o)}
 // ---- dying: an acted fall first, then the body settles on whatever it landed on ----
 // the fifteen points the physics works with, in the world
 points(out){this.group.updateWorldMatrix(true,false);const P=out||Array.from({length:15},()=>V3()),n=['hips',0,0,'uaL','uaR','faL','faR','haL','haR','thL','thR','shL','shR','foL','foR'];n.forEach((k,i)=>{if(k)P[i].copy(this.pos[BI[k]]);else if(i===1)P[1].set(0,.17,0).applyQuaternion(this.q[2]).add(this.pos[2]);else P[2].set(0,.11,0).applyQuaternion(this.q[4]).add(this.pos[4]);P[i].applyMatrix4(this.group.matrixWorld)});return P}
 die(vel,hit,support,vmove=V3(),o={}){if(this.dead)return;this.dead=true;this.act=null;this.hurt_=null;if(this.mv){for(const i of this.mv.wrap||[]){this.pose[i]%=TAU;if(this.cur)this.cur[i]%=TAU}this.mv=null}this.clip(false);this.support=support;this.aside=o.aside||null;this.rtime=0;this.downT=0;this.rsleep=false;this.group.updateWorldMatrix(true,false);this.rp=this.points();this.rl=this.rp.map(p=>p.clone());this.rv=this.rp.map(()=>vmove.clone());
  const g=this.group,ry=g.rotation.y,c=Math.cos(ry),s=Math.sin(ry),d=vel.clone().setY(0);if(d.lengthSq()>1e-6)d.normalize();const lx=d.x*c-d.z*s,lz=d.x*s+d.z*c;let side=0,low=false,high=false;if(hit){const a=hit.x-g.position.x,b=hit.z-g.position.z;side=a*c-b*s;low=hit.y<this.rp[0].y+.20;high=hit.y>this.rp[1].y+.13}
  const p=this.cur||this.pose,sp=Math.hypot(vmove.x,vmove.z),posture=o.posture||(p[3]>1?'prone':p[1]<.30?'fallen':p[1]<.70?'crouch':'stand');
  if(!o.blast){const W=(x,z)=>this.toW({x:g.position.x,z:g.position.z,ry},x,z),y0=g.position.y,room=o.room?(x,z)=>{const[a,b]=W(x,z);return o.room(V3(g.position.x,y0+.55,g.position.z),V3(a,y0+.55,b))&&Math.abs(support(a,b,y0+.5)-y0)<.75}:()=>true;// is there a wall just behind to be thrown against?
   let wd=0;if(o.wall&&posture==='stand'){const A=h=>{const[a,b]=W(0,0),[a2,b2]=W(0,-1.25);return o.wall(V3(a,y0+h,b),V3(a2,y0+h,b2))},p1=A(.55),p2=A(1.25);if(p1&&p2&&Math.abs(p1-p2)<.12&&p1>.24)wd=Math.max(.05,Math.min(p1,p2)-.21)}
   const q=chooseDeath({posture,speed:sp,part:o.part||'torso',lx,lz,side,low,high,big:o.big,wall:wd,hard:!!o.push},room,Soldier.lastD);if(o.clip){q.clip=o.clip;q.mirror=!!o.mirror}
   if(q.clip){Soldier.lastD=q.clip.name;this.dn=q.clip.name;const f=(o.k||1)*(.94+Math.random()*.14);for(let i=0;i<36;i++)this.pose[i]=p[i];this.dp=new Player(q.clip,p,{mirror:q.mirror,rate:f});this.ds={x:g.position.x,z:g.position.z,y:g.position.y,ry,vx:vmove.x,vz:vmove.z,tau:q.clip.slide||(sp>2?.40:.22)};this.gd=q.clip.gun/f;this.react(o.part==='head'?'head':o.part||'torso',lx,lz,side,(o.big?1.05:.80)*(o.push?1.35:1));if(o.push)this.knocked(o.push,o.wall,q.clip.wall,side,lz,y0);this.hw={};this.wc=!!q.clip.wall;if(o.part==='head'&&this.o.gear==='helmet'&&(o.hat??Math.random()<.45))this.popHat(vel);return}}
  // no acting: thrown by a blast, or nowhere to fall
  const R=()=>Math.random()-.5;if(o.blast){const t=V3(R(),R()*.4,R()).multiplyScalar(5);this.rv.forEach((v,i)=>{v.addScaledVector(vel,.85+R()*.5).add(_g1.subVectors(this.rp[i],this.rp[0]).cross(t));v.x+=R()*1.6;v.y+=R()*1.2;v.z+=R()*1.6})}else if(hit)this.rv.forEach((v,i)=>v.addScaledVector(vel,Math.exp(-this.rp[i].distanceToSquared(hit)/.09)*.85+.10));this.release(vmove.clone().addScaledVector(vel,o.blast?.8:.12));this.loosen(o.blast?0:.010)}
 // a rifle round arrives all at once: he is thrown along its path, chest driven in, chin down, gun flung forward, heels dragging
 knocked(d,wall,held,side,z,y0){const D=this.ds;let k=held?0:1;if(k&&wall){const l=Math.hypot(d.x,d.z)||1,far=.4+l*.95,h=wall(V3(D.x,y0+.7,D.z),V3(D.x+d.x/l*far,y0+.7,D.z+d.z/l*far));if(h)k=clamp((h-.45)/far)}D.vx+=d.x*3.3*k;D.vz+=d.z*3.3*k;D.tau=Math.max(D.tau,.24);this.shove({2:z*4.2,3:z*15,6:z*5+2,9:9*Math.abs(z),1:-.7,20:-z*5.5,25:-z*3.2,19:1.2,12:1.5*(side<0?-1:1),13:3.4,14:3,16:7*(side<0?-1:1)})}
 // the helmet comes off and goes its own way
 popHat(vel){const m=this.gearMesh;if(!m||this.hat||this.hs)return;this.group.updateMatrixWorld(true);const w=new THREE.Matrix4().multiplyMatrices(this.group.matrixWorld,m.matrix);this.att=this.att.filter(a=>a.me!==m);m.removeFromParent();w.decompose(m.position,m.quaternion,m.scale);const c=V3(0,.125,-.01);m.position.add(_g1.copy(c).applyQuaternion(m.quaternion).multiplyScalar(m.scale.x));const g=this.hat=new THREE.Group();g.position.copy(m.position);g.quaternion.copy(m.quaternion);g.scale.copy(m.scale);m.matrixAutoUpdate=true;m.position.copy(c).negate();m.quaternion.identity();m.scale.setScalar(1);g.add(m);this.group.parent.add(g);{const hm=new THREE.Mesh(gearGeo('hair'),soldierMaterial({...(typeof this.o.pal==='string'?PAL[this.o.pal]:this.o.pal),hard:this.o.hairCol||'#2a1d14'},{origin:J.head,dirt:0}));hm.matrixAutoUpdate=false;hm.castShadow=true;this.group.add(hm);this.att.push({me:hm,b:4})}
  const r=()=>Math.random()-.5,d=vel.clone().setY(0);if(d.lengthSq()>1e-6)d.normalize();this.hv=d.multiplyScalar(1.2+Math.random()*1.1).add(V3(r()*.9,1.9+Math.random()*1.1,r()*.9));this.hwv=V3(r()*14,r()*8,r()*14);this.hatT=0}
 hatStep(dt){const g=this.hat,v=this.hv,w=this.hwv;if(!g||this.hatT<0)return;const n=2,h=Math.min(dt,.04)/n;for(let i=0;i<n;i++){v.y-=9.81*h;g.position.addScaledVector(v,h);const f=this.support(g.position.x,g.position.z,g.position.y+.1)+.095;if(g.position.y<f){g.position.y=f;if(v.y<-.7){if(!this.hatHit){this.hatHit=1;this.onLand?.('hat',g.position,-v.y)}v.y*=-.32}else v.y=0;v.x*=.80;v.z*=.80;w.x=lerp(w.x,v.z*9,.35);w.z=lerp(w.z,-v.x*9,.35);w.y*=.86}}const L=w.length();if(L>1e-3)g.quaternion.premultiply(_q1.setFromAxisAngle(_g1.copy(w).divideScalar(L),L*dt));this.hatT+=dt;if(this.hatT>1&&v.lengthSq()<.004&&L<.4)this.hatT=-1}
 // what has just met the ground, how hard, and where. The body gives a little as it lands
 landed(dt){const p=this.rp,l=this.rl,ud=this.support,sp=i=>(l[i].y-p[i].y)/Math.max(dt,.004),hi=i=>p[i].y-ud(p[i].x,p[i].z,p[i].y+.1)-RD.r[i];this.ld=this.ld||{};const D=this.ld;
  if(!D.fall){let m=9,k=0;for(const i of[1,0,2]){const q=hi(i);if(q<m){m=q;k=i}}if(m<.055){D.fall=1;const v=clamp(Math.max(sp(0),sp(1),sp(2)),0,6);this.onLand?.('fall',p[k],v);if(this.dp){const up=this.cur[3]>0?1:-1;this.shove({1:.24*v,3:-up*.34*v,6:-up*.45*v,9:up*.8*v,20:.05*v,25:-.05*v,19:.20*v,24:.26*v})}else D.jolt=1}else if(!D.knees&&this.dp&&hi(1)>.25){const a=p[11],b=p[12],q=Math.min(hi(11),hi(12));if(q<.05&&Math.max(sp(11),sp(12),sp(0))>.5){D.knees=1;this.onLand?.('knees',hi(11)<hi(12)?a:b,Math.max(sp(0),1))}}}
  else if(!D.head&&hi(2)<.05&&this.rtime>.2){D.head=1;const v=sp(2);if(v>1.2)this.onLand?.('head',p[2],v)}}
 release(v){if(!this.gun||this.gunWorld)return;const g=this.gun,m=new THREE.Matrix4().multiplyMatrices(this.group.matrixWorld,this.gunM);g.removeFromParent();m.decompose(g.position,g.quaternion,g.scale);g.matrixAutoUpdate=true;this.group.parent.add(g);this.gunWorld=this.rod(g,v,this.weapon)}
 // whatever he died on is moving: take the body along
 carry(x,y,z){const f=v=>{v.x+=x;v.y+=y;v.z+=z};if(this.dp){f(this.ds);for(const k in this.hw)if(this.hw[k].x)f(this.hw[k].x)}this.rp.forEach(f);this.rl.forEach(f);if(this.gunWorld){f(this.gunWorld.a);f(this.gunWorld.b);if(this.gun)f(this.gun.position)}if(!this.dp&&this.rsleep){this.fit();this.group.updateMatrixWorld(true)}}
 // one frame of being dead
 dying(dt){if(this.gunWorld&&this.gun){const r=this.gunWorld,y=r.va.y+r.vb.y;this.toss(this.gun,r,this.support,dt);if(!r.hit&&y<-1.2&&r.va.y+r.vb.y>y+.5){r.hit=1;this.onLand?.('gun',this.gun.position,-y*.5)}}if(this.hat)this.hatStep(dt);this.rtime+=dt;if(!this.dp){this.downT+=dt;if(!this.rsleep){this.twitch(dt);for(let i=0;i<15;i++)(this.rl[i]||(this.rl[i]=V3())).copy(this.rp[i]);this.ragdoll(dt);if(dt>0)this.landed(dt)}return}if(dt<=0)return;
  const D=this.dp,S=this.ds,tg=this.tg,done=D.step(dt,tg),lp=D.limp||0;this.muscles(tg,13.5,dt,lp);const p=this.pose,c=this.cur;for(let i=0;i<36;i++)c[i]=p[i];c[28]=clamp(c[28]);c[32]=clamp(c[32]);
  const e=Math.exp(-dt/S.tau);S.x+=S.vx*dt;S.z+=S.vz*dt;S.vx*=e;S.vz*=e;const g=this.group,ud=this.support;const fy=ud(S.x,S.z,S.y+.35),off=fy<S.y-.6;if(!off)S.y=damp(S.y,fy,14,dt);g.position.set(S.x,S.y,S.z);g.rotation.y=S.ry;g.updateMatrixWorld(true);
  if(this.gun&&!this.gunWorld&&this.gd>=0&&(D.t/D.rate>this.gd||c[32]<.72)){const a=this.rp[8],b=this.rl[8];this.release(V3().subVectors(a,b).divideScalar(Math.max(dt,.008)).clampLength(0,2.2))}
  // the ground under the body, not just under the feet
  const G=(x,z)=>{const[a,b]=this.toW(S,x,z);return ud(a,b,S.y+.6)-S.y},down=clamp((.86-c[1])/.6),gh=S.gh=damp(S.gh??0,clamp(G(c[0],c[2]),-.6,.6),13,dt);c[1]+=gh*down;_q3.setFromEuler(_e.set(c[3],c[4],c[5],'YXZ'));const up=_g1.set(0,1,0).applyQuaternion(_q3),L=Math.hypot(up.x,up.z);if(L>.35){const sl=Math.atan((clamp(G(c[0]+up.x/L*.62,c[2]+up.z/L*.62),-.8,.8)-gh)/.62)*clamp(L*1.4-.4);if(Math.abs(c[5])>.9)c[5]-=sl*Math.sign(c[5]);else c[3]-=sl*Math.sign(c[3])}
  // arms swing by their own weight once they let go
  for(const[k,sh,ha]of[['L',3,7],['R',4,8]]){const h=this.hw[k]||(this.hw[k]={p:V3(),w:0});if(lp>.01){if(!h.x){h.x=this.rp[ha].clone();h.v=V3().subVectors(this.rp[ha],this.rl[ha]).divideScalar(Math.max(dt,.008)).clampLength(0,4)}const o=_g2.copy(h.x);h.v.y-=9.81*dt;h.v.multiplyScalar(Math.exp(-1.6*dt));h.x.addScaledVector(h.v,dt);const A=this.rp[sh],R=(LEN.ua+LEN.fa)*.985*this.scale,q=_g3.subVectors(h.x,A),l=q.length();if(l>R)h.x.copy(A).addScaledVector(q,R/l);for(const[b,r]of[[0,.21],[1,.23],[2,.17]]){const u=_g3.subVectors(h.x,this.rp[b]),m=u.length();if(m<r&&m>1e-3){u.divideScalar(m).add(_g4.set(0,-.25,.5).applyQuaternion(this.q[2]).applyAxisAngle(UPV,S.ry)).normalize();h.x.addScaledVector(u,(r-m)*.6)}}const y=ud(h.x.x,h.x.z,h.x.y+.2)+.045;let gr=1;if(h.x.y<y){h.x.y=y;gr=Math.exp(-9*dt)}h.v.subVectors(h.x,o).divideScalar(dt).clampLength(0,6);h.v.x*=gr;h.v.z*=gr;h.w=damp(h.w,lp,16,dt);h.p.copy(h.x).sub(g.position);const cs=Math.cos(S.ry),sn=Math.sin(S.ry);h.p.set((h.p.x*cs-h.p.z*sn)/this.scale,h.p.y/this.scale,(h.p.x*sn+h.p.z*cs)/this.scale)}}
  this.solve(c,(x,z)=>clamp(G(x,z),-.5,.5));const old=this.rl;this.rl=this.rp;this.rp=this.points(old);
  // nothing sinks into the ground
  let pen=0;for(const i of[0,1,2,3,4]){const q=this.rp[i];pen=Math.max(pen,ud(q.x,q.z,q.y+.10)+RD.r[i]*.86-q.y)}if(pen>0){pen=Math.min(pen,.05+dt*2);c[1]+=pen/this.scale;this.pose[1]+=pen/this.scale*.5;if(this.v[1]<0)this.v[1]*=.3;this.solve(c,(x,z)=>clamp(G(x,z),-.5,.5));this.points(this.rp)}
  this.landed(dt);
  // a wall, or no floor: stop acting and let him fall
  let hitW=false;if(this.aside&&!this.wc)for(const i of[1,2,0]){_g4.copy(this.rp[i]);if(this.aside(_g4,.05,this.rl[i].y,.03)){hitW=true;break}}const hole=off||G(c[0],c[2])<-.55;
  if(done||hitW||hole){const k=1/Math.max(dt,.008);this.rv=this.rp.map((q,i)=>V3().subVectors(q,this.rl[i]).multiplyScalar(k).clampLength(0,hitW||hole?3:1.6));if(!this.gunWorld&&this.gun&&this.gd>=0)this.release(V3());this.loosen(done?.022:.012)}}
 // the last nerves: a foot, a hand or a breath, once or twice, then nothing
 twitch(dt){if(!this.tw){this.tw=[];if(!this.o.still&&Math.random()<.62){let t=.55+Math.random()*.9;for(let i=0;i<1+(Math.random()<.45);i++){this.tw.push([t,Math.random()*4|0]);t+=.5+Math.random()*.9}}}for(const w of this.tw){if(w[2]||this.downT<w[0])continue;w[2]=1;const v=this.rv,k=.75+Math.random()*.5;if(w[1]===0){v[13].y+=.9*k;v[11].y+=.55*k}else if(w[1]===1){v[14].y+=.8*k;v[12].y+=.6*k}else if(w[1]===2){const h=Math.random()<.5?7:8;v[h].y+=1.1*k;v[h-2].y+=.5*k}else{v[1].y+=.55*k;v[2].y+=.35*k}}}
 // hand the body over to physics. hold: how strongly it keeps the shape it fell in
 loosen(hold){this.dp=null;this.hw=null;const pts=this.rp,D=(a,b,s=1)=>({a,b,l:pts[a].distanceTo(pts[b]),s});this.hold=hold;this.rT=0;this.keepGun=this.gun&&!this.gunWorld;
  this.rc=[D(0,1),D(1,2),D(0,3),D(0,4),D(1,3),D(1,4),D(3,4),D(9,10),D(0,9),D(0,10),D(3,9),D(4,10),D(3,10),D(4,9),D(2,3,.6),D(2,4,.6),D(3,5),D(5,7),D(4,6),D(6,8),D(9,11),D(11,13),D(10,12),D(12,14),D(1,9),D(1,10)];
  this.rmin=[[0,2,.55],[9,13,.30],[10,14,.30],[3,7,.24],[4,8,.24],[11,12,.13],[13,14,.12],[1,11,.42],[1,12,.42],[5,0,.18],[6,0,.18],[7,8,.1],[2,11,.35],[2,12,.35],[13,1,.6],[14,1,.6]].map(([a,b,l])=>[a,b,Math.min(l*this.scale,pts[a].distanceTo(pts[b]))]);
  this.rsoft=[[0,2],[0,11],[0,12],[0,13],[0,14],[1,11],[1,12],[1,13],[1,14],[11,12],[13,14],[11,14],[12,13],[0,5],[0,6],[0,7],[0,8],[1,5],[1,6],[1,7],[1,8],[2,7],[2,8]].map(([a,b])=>D(a,b));
  if(this.keepGun){const g=this.gun;g.updateWorldMatrix?.(true,false);const m=new THREE.Matrix4().multiplyMatrices(this.group.matrixWorld,this.gunM);g.removeFromParent();m.decompose(g.position,g.quaternion,g.scale);g.matrixAutoUpdate=true;this.group.parent.add(g)}
  // bones now live in the world; remember how each was turned so nothing jumps
  const G=this.group,Q=G.quaternion.clone();this.qk=this.q.map(q=>q.clone().premultiply(Q));G.position.set(0,0,0);G.rotation.set(0,0,0);G.scale.setScalar(1);this.lods.forEach(l=>{l.frustumCulled=false});this.origin=V3(Math.round(pts[0].x),0,Math.round(pts[0].z));G.position.copy(this.origin);G.updateMatrixWorld(true);this.dq=this.q.map(()=>new THREE.Quaternion());this.fit(true);G.updateMatrixWorld(true)}
 // Contacts never add speed: whatever the ground or a wall pushes back is left out of the velocity, and the body as a whole can only lose height once it is falling.
 ragdoll(dt){if(this.rsleep)return;const n=3,h=Math.min(dt,.033)/n,p=this.rp,v=this.rv,N=p.length;this.rT+=dt;const held=this.hold>.015,stiff=this.hold*lerp(1,.35,smooth(0,1.2,this.rT)),late=held?smooth(.15,.9,this.rT):smooth(.9,2.2,this.rT);const vm=_f2.set(0,0,0);const old=this.ro||(this.ro=p.map(a=>a.clone())),cy=this.rcy||(this.rcy=new Float32Array(N)),cx=this.rcx||(this.rcx=new Float32Array(N)),cz=this.rcz||(this.rcz=new Float32Array(N)),ct=this.rct||(this.rct=new Uint8Array(N));let low=1e9;
  for(let s=0;s<n;s++){vm.set(0,0,0);for(const a of v)vm.addScaledVector(a,1/N);const vy0=vm.y-9.81*h;const jf=1-Math.exp(-(5.5+9*late)*h);for(let i=0;i<N;i++){v[i].lerp(vm,jf);v[i].y-=9.81*h;v[i].x*=1-.5*h;v[i].z*=1-.5*h;old[i].copy(p[i]);p[i].addScaledVector(v[i],h);cy[i]=cx[i]=cz[i]=0;ct[i]=0}
   for(let it=0;it<10;it++){for(const c of this.rc)this.con(p[c.a],p[c.b],c.l,c.s);for(const c of this.rsoft)this.con(p[c.a],p[c.b],c.l,stiff);if(!held)this.hinge(p);for(const[a,b,l]of this.rmin){const d=_r1.subVectors(p[b],p[a]),L=d.length();if(L<l&&L>1e-4){d.multiplyScalar((l-L)/L*.5);p[a].sub(d);p[b].add(d)}}
    for(let i=0;i<N;i++){if(this.aside&&it%3===0){const x=p[i].x,z=p[i].z;if(this.aside(p[i],.05,old[i].y,.03)){cx[i]+=p[i].x-x;cz[i]+=p[i].z-z;ct[i]|=2}}const g=this.support(p[i].x,p[i].z,old[i].y)+RD.r[i];if(p[i].y<g){cy[i]+=g-p[i].y;p[i].y=g;ct[i]|=1}}}
   const fr=Math.exp(-(13+12*late)*h);for(let i=0;i<N;i++){v[i].subVectors(p[i],old[i]);v[i].x-=cx[i];v[i].y-=cy[i];v[i].z-=cz[i];v[i].divideScalar(h);if(ct[i]&1){v[i].x*=fr;v[i].z*=fr;if(v[i].y<0)v[i].y=0;else v[i].y*=.6}if(ct[i]&2){v[i].x*=.5;v[i].z*=.5}const sp=v[i].length();if(sp>9)v[i].multiplyScalar(9/sp)}
   vm.set(0,0,0);for(const a of v)vm.addScaledVector(a,1/N);const ex=vm.y-Math.max(vy0,0);if(ex>0)for(const a of v)a.y-=ex;if(late>0){const k=Math.exp(-3*late*h);for(const a of v)a.multiplyScalar(k)}}
  let e=0;for(let i=0;i<N;i++){e+=v[i].lengthSq();low=Math.min(low,p[i].y-this.support(p[i].x,p[i].z,p[i].y)-RD.r[i])}if(low<.04&&(this.rT>(held?.9:1.8)&&e<.06&&!this.tw?.some(w=>!w[2])||this.rT>4)||this.rT>12)this.rsleep=true;
  this.fit()}
 // knees only bend forward, elbows only bend back
 hinge(p){const up=_g1.subVectors(p[1],p[0]).normalize(),lx=_g2.subVectors(p[9],p[10]).normalize(),f=_g3.crossVectors(lx,up).normalize();for(const[a,b,c,s]of HG){const m=_g4.addVectors(p[a],p[c]).multiplyScalar(.5),d=_g5.subVectors(p[b],m).dot(f)*s;if(d<.012){const k=(.012-d)*.35*s;p[b].addScaledVector(f,k);p[a].addScaledVector(f,-k*.5);p[c].addScaledVector(f,-k*.5)}}}
 con(a,b,l,s){const d=_r1.subVectors(b,a),L=d.length()||1e-4;d.multiplyScalar((L-l)/L*.5*s);a.add(d);b.sub(d)}
 fit(cap){ // orient bones to the simulated points
  const r=this.rp,o=this.origin,L=i=>_f[i].copy(r[i]).sub(o).divideScalar(this.scale),p=this.pos,q=this.q,B=BI;for(let i=0;i<15;i++)L(i);const f=_f;const ad=i=>{if(!this.dq)return;if(cap)this.dq[i].copy(q[i]).invert().multiply(this.qk[i]);q[i].multiply(this.dq[i])};
  const up=_r1.subVectors(f[1],f[0]).normalize(),lx=_r2.subVectors(f[9],f[10]).normalize(),sx=_r3.subVectors(f[3],f[4]).normalize();const hz=_r4.crossVectors(lx,up).normalize(),cz=_r5.crossVectors(sx,up).normalize();
  const bind=basisQ(V3(0,1,0),FWD).invert();basisQ(up,hz,q[0]).multiply(bind);basisQ(up,cz,q[2]).multiply(bind);q[1].slerpQuaternions(q[0],q[2],.5);ad(0);ad(1);ad(2);p[0].copy(f[0]);const fk=(n,par)=>{p[B[n]].copy(HOFF[n]).applyQuaternion(q[B[par]]).add(p[B[par]])};fk('spine','hips');fk('chest','spine');fk('neck','chest');
  const hu=_v1.subVectors(f[2],p[3]).normalize();basisQ(hu,_v2.copy(cz).addScaledVector(hu,-.3),q[4]).multiply(bind);q[3].slerpQuaternions(q[2],q[4],.5);ad(3);ad(4);fk('head','neck');
  for(const[s,a,b,c]of[['L',3,5,7],['R',4,6,8]]){p[B['ua'+s]].copy(f[a]);p[B['fa'+s]].copy(f[b]);p[B['ha'+s]].copy(f[c]);basisQ(_v1.subVectors(f[b],f[a]),cz,q[B['ua'+s]]).multiply(BQ['ua'+s]);basisQ(_v1.subVectors(f[c],f[b]),cz,q[B['fa'+s]]).multiply(BQ['fa'+s]);q[B['ha'+s]].copy(q[B['fa'+s]]);ad(B['ha'+s]);ad(B['ua'+s]);ad(B['fa'+s])}
  for(const[s,a,b,c]of[['L',9,11,13],['R',10,12,14]]){p[B['th'+s]].copy(f[a]);p[B['sh'+s]].copy(f[b]);p[B['fo'+s]].copy(f[c]);basisQ(_v1.subVectors(f[b],f[a]),hz,q[B['th'+s]]).multiply(BQ['th'+s]);basisQ(_v1.subVectors(f[c],f[b]),hz,q[B['sh'+s]]).multiply(BQ['sh'+s]);q[B['fo'+s]].copy(q[B['sh'+s]]).multiply(_q1.setFromEuler(_e.set(.45,0,0)));ad(B['fo'+s]);ad(B['th'+s]);ad(B['sh'+s])}
  if(this.scale!==1)this.group.scale.setScalar(this.scale);this.write()}
 dispose(){this.loose?.g.removeFromParent();this.hat?.removeFromParent();this.skel.dispose();this.group.removeFromParent();this.gun?.removeFromParent()}
}
let MAG=null;const UPV=V3(0,1,0);
// how quickly each part of a pose follows, and how much it overshoots: hips lead, the head and rifle trail
const GAIN=[1,1,1,1,1,1,.92,.92,.92,1.1,1.1,1.1,.95,.95,.95,.95,.95,.95,1.1,1.1,1.1,1.1,1.1,1.1,1.1,1.1,1.1,1.1,1.1,1,1,1,1.1,1,1,1],ZETA=[.86,.86,.86,.84,.84,.84,.74,.74,.74,.78,.78,.78,.72,.72,.72,.70,.70,.70,1,1,1,1,1,1,1,1,1,1,1,.8,.8,.8,1,.8,.8,.8];
const HG=[[9,11,13,1],[10,12,14,1],[3,5,7,-1],[4,6,8,-1]],_g1=V3(),_g2=V3(),_g3=V3(),_g4=V3(),_g5=V3(),_f2=V3();
const _v1=V3(),_v2=V3(),_v3=V3(),_v4=V3(),_v5=V3(),_h1=V3(),_h2=V3(),_h3=V3(),_h4=V3(),_i1=V3(),_i2=V3(),_i3=V3(),_i4=V3(),_r1=V3(),_r2=V3(),_r3=V3(),_r4=V3(),_r5=V3(),_one=V3(1,1,1),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_q4=new THREE.Quaternion(),_e=new THREE.Euler(),_f=Array.from({length:15},()=>V3());
