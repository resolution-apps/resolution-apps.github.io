// The people you meet: real bodies under real clothes, in different builds, with their own faces, hair, hats and scarves.
import * as THREE from 'three';
import {MEN} from './mendata.js';import {ENV} from '../world.js';import {roomGLSL,shared} from './tx.js';import {PAL} from '../soldier.js';
const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},BA=(a,n,z)=>new THREE.BufferAttribute(a,n,z);
function geo(d){const g=new THREE.BufferGeometry(),p=dec(d.p,Int16Array),n=dec(d.nr,Int8Array),P=new Float32Array(d.n*3),N=new Int8Array(d.n*4),A=new Uint8Array(d.n);
 for(let i=0;i<d.n;i++){for(let a=0;a<3;a++){P[i*3+a]=p[i*3+a]/16000;N[i*4+a]=n[i*4+a]}A[i]=n[i*4+3]*2}
 g.setAttribute('position',BA(P,3));g.setAttribute('normal',BA(N,4,true));g.setAttribute('aAO',BA(A,1,true));g.setAttribute('aMat',BA(dec(d.m,Uint8Array),4,true));
 if(d.bi){g.setAttribute('aFat',BA(dec(d.g,Int8Array),4,true));g.setAttribute('aFem',BA(dec(d.e,Int8Array),4,true));g.setAttribute('skinIndex',BA(dec(d.bi,Uint8Array),4));g.setAttribute('skinWeight',BA(dec(d.bw,Uint8Array),4,true))}
 g.setIndex(BA(dec(d.i,Uint16Array),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,d.bi?.9:0,0),d.bi?1.6:.6);return g}
const cache={};export const manGeo=(k,l=0)=>cache[k+l]||(cache[k+l]=geo((MEN.body[k]||MEN.gear[k])[l]));
// Uniforms. pat: 0 blobs, 1 pixels, 2 plain, 3 tiger stripes. knit: wool hats. body: the figure itself, not a hat
export function manMaterial(pal,o={}){const m=new THREE.MeshStandardMaterial({roughness:.9,metalness:0,envMapIntensity:1}),p=typeof pal==='string'?PAL[pal]:pal,C=h=>new THREE.Color(h);
 const U={uC:{value:p.c.map(C)},uG:{value:C(o.gear||p.gear)},uH:{value:C(p.hard)},uS:{value:C(o.skin||p.skin)},uBt:{value:C(o.boot||'#1a1512')},uSeed:{value:o.seed||0},uHead:{value:new THREE.Vector3(...(o.origin||[0,0,0]))},uDirt:{value:o.dirt??.35},uW:{value:o.wounds||Array.from({length:4},()=>new THREE.Vector4(0,0,0,0))},uFt:{value:o.fat||0},uFm:{value:o.fem||0},uCut:{value:9},uK:{value:new THREE.Vector4(o.pat||0,o.knit?1:0,o.body?1:0,o.flag??1)}};
 const KT=o.kit;if(KT){U.uKt={value:KT};U.uKr={value:o.recolor||0};U.uKg={value:o.kitGain||1.40};U.uKb={value:new THREE.Vector3(...(o.kitBoot||[.50,.44,.38]))}}
 m.userData.cut=U.uCut;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,shared,{uWet:ENV.wet,uTime:ENV.time});
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvRP=(modelMatrix*vec4(transformed,1.)).xyz;').replace('#include <common>',`#include <common>
varying vec3 vRP,vB;attribute vec4 aMat;attribute float aAO;varying vec4 vMt;varying float vAo;uniform vec3 uHead;uniform float uFt,uFm,uCut;
#ifdef USE_SKINNING
attribute vec4 aFat,aFem;
#endif${KT?'\nattribute vec2 aUv;varying vec2 vKt;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>
vMt=aMat;vAo=aAO;vB=position+uHead;${KT?'vKt=aUv;':''}
#ifdef USE_SKINNING
transformed+=aFat.xyz*.03*uFt+aFem.xyz*.06*uFm;
if(uCut<8.){float hi=max(0.,position.y-uCut);transformed.y=min(transformed.y,uCut+.045*(1.-exp(-hi*9.)));transformed.x*=mix(1.,.80,smoothstep(0.,.25,hi));if(hi>.14)vMt=vec4(0.,1.,0.,0.);}
#endif`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vMt;varying float vAo;varying vec3 vB,vRP;uniform vec3 uC[4],uG,uH,uS,uBt,uHead;uniform float uSeed,uDirt,uWet,uTime,uCut;${KT?'varying vec2 vKt;uniform sampler2D uKt;uniform float uKr;uniform vec3 uKb;uniform float uKg;float gKt;':''}uniform vec4 uW[4],uK;uniform vec3 uBnc;float gB,gC,gR,gH,gSk;${roomGLSL}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float crs(float t){float f=abs(fract(t)*2.-1.);return f*f*(3.-2.*f);}`).replace('#include <color_fragment>',`
 vec4 mt=vMt/max(1e-3,dot(vMt,vec4(1.)));vec3 q=vB+uSeed;float px=length(fwidth(vB)),fine=1.-smoothstep(.0004,.0016,px),midF=1.-smoothstep(.0015,.006,px),far=1.-smoothstep(.006,.02,px);bool bd=uK.z>.5;if(uCut<8.&&(abs(vB.x)>.215+max(0.,1.32-vB.y)*.10))discard;
 // printed cloth
 vec3 qq=uK.x>.5&&uK.x<1.5?(floor(q/.0085)+.5)*.0085:q;vec3 w=qq*(uK.x>2.5?vec3(4.,17.,5.):vec3(9.,6.5,9.))+1.0*n3(qq*17.);float a=n3(w),b=n3(w*1.35+31.),d=n3(w*1.9+77.);
 vec3 cam=uC[0];if(uK.x>1.5&&uK.x<2.5||uK.x>3.5)cam=mix(uC[0],uC[1],.45);else{cam=mix(cam,uC[2],smoothstep(.52,.545,a));cam=mix(cam,uC[1],smoothstep(.55,.575,b));cam=mix(cam,uC[3],smoothstep(.66,.68,d));}
 float mott=n3(q*38.),big=n3(q*5.5),th=mix(.5,n3(q*vec3(820.)),fine);
 bool arm=bd&&abs(vB.x)>.215+max(0.,1.32-vB.y)*.10;float al=arm?dot(vec2(abs(vB.x)-.19,vB.y-1.425),vec2(.643,-.766)):vB.y,rn=arm?atan(vB.z+.02,abs(vB.x)*.766+vB.y*.643-1.062)*.055:(vB.y<.93&&bd?atan(vB.z,abs(vB.x)-.108)*.085:atan(vB.x,vB.z+.0001)*.15);
 float tw=abs(fract((rn*1.0+al)*430.)-.5)*2.,felt=step(3.5,uK.x),rip=(1.-felt)*max(smoothstep(.44,.5,abs(fract(al/.0068)-.5)),smoothstep(.44,.5,abs(fract(rn/.0068)-.5)))*fine;
 // washed, sweated in, faded where it is bent and rubbed
 cam*=.84+.20*mott+.14*(th-.5)+.16*(big-.5);cam=mix(cam,vec3(dot(cam,vec3(.3,.6,.1)))*1.25+.012,.10+.22*smoothstep(.45,.8,big));cam*=1.-.045*rip-.05*tw*fine;
 float sm=0.;if(bd){sm=arm?smoothstep(.0026+px,.0008,abs(vB.z+.055+.004*sin(al*60.))):vB.y<.92?smoothstep(.0026+px,.0008,min(abs(rn-.012),abs(abs(vB.x)-.108-.085)+step(.02,abs(vB.z+.01)))):0.;cam*=1.-.30*sm*midF;
  float kn=exp(-pow(length(vec2(vB.y-.50,abs(vB.x)-.112))/.055,2.))*step(0.,vB.z),el=arm?exp(-pow((al-.285)/.035,2.))*smoothstep(-.02,-.07,vB.z):0.,seat=exp(-pow((vB.y-.88)/.05,2.))*step(vB.z,-.05);cam=mix(cam,cam*1.30+.018,clamp(kn+el+seat*.6,0.,1.)*.55);
  float sw=smoothstep(.10,.0,length(vec3(abs(vB.x)-.17,(vB.y-1.31)*.8,vB.z+.01)))+.5*smoothstep(.13,.02,length(vec2(vB.x,(vB.y-1.40)*.8)));cam*=1.-.20*clamp(sw,0.,1.)*n3(q*24.);
  if(uK.w>.5&&vB.x>.20&&vB.x<.33&&vB.y>1.30&&vB.y<1.385&&vB.z>-.06){vec2 pq=vec2((vB.z+.018)/.028,(vB.y-1.345)/.018);if(abs(pq.x)<1.&&abs(pq.y)<1.){vec3 pc=pq.y>.33?vec3(.17,.16,.14):pq.y>-.33?vec3(.13,.030,.026):vec3(.028,.032,.045);cam=mix(cam,pc*(.7+.6*th),midF);}}}
 float kh=0.;if(uK.y>.5){float rb=abs(fract(atan(vB.x,vB.z-uHead.z)*13.5)-.5)*2.;rb=mix(.5,rb,1.-smoothstep(.0007,.0026,px));cam=mix(uC[1],uG,.35)*(.62+.50*rb)*(.88+.24*th);kh=rb*.55*midF;}
 // webbing and pouches: coarse nylon with a bound edge
 float nw=abs(fract(vB.y*310.)-.5)*2.,nx=abs(fract((vB.x+vB.z)*310.)-.5)*2.;tw=mix(tw,.5,felt);{float f2=1.-smoothstep(.00015,.0005,px);nw=mix(.5,nw,f2);nx=mix(.5,nx,f2);}vec3 gear=uG*(.80+.22*mott+.22*(big-.5))*(.92+.16*th)*(1.-.10*nw*nx*fine);gear=mix(gear,gear*1.35+.01,smoothstep(.62,.95,vAo)*.35*n3(q*60.));
 // skin on neck and forearms
 vec3 skin=uS*(.90+.12*n3(q*55.)+.10*(n3(q*340.)-.5)*fine);skin*=1.+vec3(.06,-.02,-.05)*(n3(q*21.)-.5)*2.;skin=mix(skin,vec3(dot(skin,vec3(.33))),.06);if(arm){float hr=smoothstep(.70,.80,n3(vec3(al*90.,rn*900.,uSeed)))*smoothstep(-.03,.03,vB.z+.02+.0*al);skin*=1.-.30*hr*fine;float vn=smoothstep(.90,.99,1.-abs(2.*n3(vec3(al*9.,rn*42.,uSeed+4.))-1.));skin*=1.-.07*vn;}
 // hard things: leather boots below, plastic and metal above
 bool bt=bd&&vB.y<.285;vec3 hard=uH*(.75+.45*mott+.25*n3(q*420.)*fine);float hr2=uK.w<.5&&!bd?.82:.55;if(bt){float sole=smoothstep(.0265,.0245,vB.y);vec3 le=uBt*(.72+.38*mott+.18*th)*(1.-.18*smoothstep(.5,.8,n3(q*vec3(150.,260.,150.)))*fine);float sc=smoothstep(.14,.18,vB.z)+smoothstep(-.055,-.075,vB.z)*step(vB.y,.08);le=mix(le,le*1.7+.012,clamp(sc,0.,1.)*.4*n3(q*70.));hard=mix(le,vec3(.018,.017,.016)*(.8+.4*mott),sole);hr2=mix(.66+.2*mott,.9,sole);}
 float badge=0.;if(!bd&&uK.w>1.5&&vB.y-uHead.y>.1505&&vB.x>.021&&vB.x<.051&&vB.z>0.){badge=mt.w;vec2 e=vec2((vB.x-.036)/.0115,(vB.y-uHead.y-.163)/.0135);float cr=max(smoothstep(.17,.10,abs(e.x+.9*e.y)),smoothstep(.17,.10,abs(e.x-.9*e.y)))*step(length(e),.82),rg=smoothstep(.10,.05,abs(length(e)-.86));hard=mix(vec3(.10,.085,.060),vec3(.62,.54,.38),max(cr,rg));hr2=.30;}
${KT?' mt.x+=mt.z;mt.z=0.;':''} if(!bd)skin=vec3(.010,.013,.018);vec3 al3=cam*mt.x+gear*mt.y+skin*mt.z+hard*mt.w;
 ${KT?`{vec4 k4=texture2D(uKt,vKt);vec3 k=k4.rgb;gKt=dot(k,vec3(.3,.6,.1));vec3 v=pow(k,vec3(.86))*uKg; // the drawing has its own shadows in it, so it is made lighter. The boots stay dark
  if(bt)v=mix(v,v*uKb,mt.w);
  // where the picture is stretched too far, or shows no cloth, the game's own cloth takes over
  vec2 tx=dFdx(vKt)*vec2(1536.,1024.),ty=dFdy(vKt)*vec2(1536.,1024.);float ds=abs(tx.x*ty.y-tx.y*ty.x)/max(1e-12,length(cross(dFdx(vB),dFdy(vB))))/302500.,tr=k4.a*smoothstep(.10,.22,ds);if(uCut<8.)tr*=1.-smoothstep(uCut-.03,uCut+.03,vB.y);
  // another outfit: the drawn folds and seams stay, the colours come from the outfit
  if(uKr>.5){float l=pow(gKt,.4545),t=l*1.0;vec3 cc=uC[3];cc=mix(cc,uC[1],smoothstep(.17,.21,t));cc=mix(cc,uC[0],smoothstep(.26,.30,t));cc=mix(cc,uC[2],smoothstep(.38,.43,t));if(uK.x>1.5&&uK.x<2.5)cc=mix(uC[0],uC[1],.45);float lb=pow(dot(texture2D(uKt,vKt,uKr>1.5?3.:4.5).rgb,vec3(.3,.6,.1)),.4545),de=clamp(l/max(.05,lb),.45,1.7);de*=de;if(uKr>1.5)cc=mix(cc,vec3(dot(cc,vec3(.3,.6,.1)))*1.15,.18+.18*smoothstep(.45,.8,big));v=cc*(.55+.5*de)*mt.x+uG*(.12+.95*de)*mt.y+hard*(.3+.8*de)*mt.w;}
  v*=(.92+.16*th)*(1.-.05*tw*fine*mt.x);al3=mix(al3*.90,v,tr);if(bd)al3*=1.-.62*(1.-.6*tr)*exp(-pow(vB.x/.055,2.))*smoothstep(.58,.66,vB.y)*smoothstep(.90,.85,vB.y);gKt=mix(.04,gKt,tr);}`:''}
 if(bd){float dust=smoothstep(.55,.0,vB.y)*(.35+.65*n3(q*14.))*uDirt*.85+smoothstep(.62,.85,n3(q*8.))*uDirt*.25;al3=mix(al3,vec3(.175,.140,.100)*(.8+.4*mott),clamp(dust,0.,.45)*(1.-mt.z)*(bt?.16+.4*smoothstep(.05,.0,vB.y):1.));}
 gC=clamp(mt.x+.6*mt.y,0.,1.);al3*=1.-.28*uWet*gC;
 gB=0.;for(int i=0;i<4;i++){float r=uW[i].w;if(r>0.){vec3 e2=vB-uW[i].xyz;if(e2.y<0.)e2.y*=.55;float dd=length(e2)+(n3(q*42.)-.5)*.045+(n3(q*13.)-.5)*.05;gB=max(gB,smoothstep(r,r*.5,dd));}}al3=mix(al3,vec3(.115,.006,.005)*(.65+.6*mott),gB*.93);
 if(uCut<8.&&!gl_FrontFacing)al3=mix(al3,uC[1],.5)*.45;diffuseColor.rgb=al3;
 // small creases that run with the big ones
 float wr=0.;if(bd){float n1=n3(q*15.);vec3 e=vec3(al*(arm?30.:24.)+n1*1.6,rn*13.+n1,uSeed);float r1=1.-abs(2.*n3(e)-1.),r2=1.-abs(2.*n3(e*vec3(2.3,2.1,1.)+5.)-1.);wr=(r1*r1*.75+r2*r2*.40)*(.25+.75*smoothstep(.3,.7,n3(q*7.+4.)));}else wr=.9*n3(q*30.)+.5*n3(q*70.);
 gH=(.34*wr*midF+.12*n3(q*vec3(66.,90.,66.))*far+.055*(th+tw*.4)*fine-.03*rip-.16*sm*midF+kh*.55)*mt.x+(.20*n3(q*vec3(30.,42.,30.))*far+.05*(nw+nx)*fine)*mt.y+(bd?1.:0.)*(.05*n3(q*160.)*fine+.10*n3(q*50.))*mt.z+(bt?.22*n3(q*vec3(95.,150.,95.))*midF:.04*th*(1.-badge))*mt.w;${KT?'gH+=.45*sqrt(gKt)*midF;':''}gR=.95*mt.x+.80*mt.y+(bd?.52:.06)*mt.z+hr2*mt.w;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(gR,.30,gB);roughnessFactor*=1.-uWet*mix(.24,.07,gC);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularColor*=mix(1.,.45,clamp(gC+(uK.z>.5&&vB.y<.29?1.:0.),0.,1.)*(1.-gB));')
  .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gH),dFdy(gH))*.009;if(uK.z>.5){float e=length(fwidth(vB))*1.6;if(min(min(abs(vB.y-.93),abs(vB.y-.92)),abs(abs(vB.x)-.215-max(0.,1.32-vB.y)*.10))<e)dh*=0.;}/* the weave starts anew here: no dotted line */vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*faceDirection;vec3 gr=sign(det)*(dh.x*R1+dh.y*R2);normal=normalize(abs(det)*normal-gr);}
 // light catches the fuzz at the edges of cloth
 `)
  .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vAo;reflectedLight.indirectSpecular*=vAo*vAo;reflectedLight.directDiffuse*=.5+.5*vAo;{float fz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*gC;reflectedLight.indirectDiffuse*=1.+.55*fz;float oc=mix(1.,.05,inRoom(vRP));reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc;}')};
 m.customProgramCacheKey=()=>KT?'manKt':'man';return m}
// how a woman's figure differs, carried over to clothes that were made for the men: each point takes it from the nearest points of the plain uniform
export function femOf(g){if(g.attributes.aFem)return g;const s=manGeo('officer',1),P=s.attributes.position.array,E=s.attributes.aFem.array,n=P.length/3,p=g.attributes.position.array,m=p.length/3,o=new Int8Array(m*4);for(let i=0;i<m;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];const D=[9,9,9,9],I=[0,0,0,0];for(let j=0;j<n;j++){const dy=P[j*3+1]-y;if(dy>.09||dy<-.09)continue;const dx=P[j*3]-x,dz=P[j*3+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<D[3]){let k=3;while(k>0&&D[k-1]>d){D[k]=D[k-1];I[k]=I[k-1];k--}D[k]=d;I[k]=j}}let w=0,a=0,b=0,c=0;for(let k=0;k<4;k++){if(D[k]>8)continue;const q=1/(D[k]+1e-4);w+=q;a+=E[I[k]*4]*q;b+=E[I[k]*4+1]*q;c+=E[I[k]*4+2]*q}if(w){o[i*4]=a/w;o[i*4+1]=b/w;o[i*4+2]=c/w}}g.setAttribute('aFem',BA(o,4,true));return g}
