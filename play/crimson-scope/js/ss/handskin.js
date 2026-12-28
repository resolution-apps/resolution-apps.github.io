// What hands are made of: bare skin with nails, creases and veins, or a working glove with leather palms, stitched seams and padded knuckles.
import * as THREE from 'three';
import {roomGLSL,shared} from './tx.js';import {skinLights,NOISE} from './face.js';
export function handMaterial(o={}){const g=!!o.glove,m=new THREE.MeshStandardMaterial({roughness:.6,metalness:0,envMapIntensity:o.env??1}),C=c=>({value:new THREE.Color(c)});
 const U={uA:C(o.cloth||'#34363a'),uB:C(o.leather||'#1e1c1a'),uC:C(o.pad||'#141516'),uS:C(o.skin||'#b98468'),uSeed:{value:o.seed||0},uFq:o.bend||{value:new THREE.Vector4(0,0,0,1)},uW:{value:o.wounds||[0,0,0,0].map(()=>new THREE.Vector4())},uHead:{value:new THREE.Vector3(...(o.origin||[0,0,0]))}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,shared,o.shared||{});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aRs;attribute vec4 aE;attribute float aAO;varying vec3 vP,vRP;varying vec4 vE;varying float vAo;uniform vec4 uFq;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec4 fq=normalize(mix(vec4(0.,0.,0.,1.),uFq,smoothstep(.016,-.020,aRs.y)*.96));objectNormal=qr(fq,objectNormal);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=qr(fq,transformed);vP=aRs;vE=vec4(aE.x*3.1875,(aE.yz*255.-128.)/5000.,aE.w);vAo=aAO;').replace('#include <project_vertex>','#include <project_vertex>\nvRP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${g?'#define GLOVE':''}
varying vec3 vP,vRP;varying vec4 vE;varying float vAo;uniform vec3 uA,uB,uC,uS,uBnc;uniform float uSeed,uWet,uTime;float gH,gR,gSs,gSp;vec3 gNs;${roomGLSL}
${NOISE}
float ln(float d,float w){return exp(-d*d/(w*w));}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}`).replace('#include <lights_physical_pars_fragment>',skinLights()).replace('#include <color_fragment>',`
 vec3 p=vP;float S=vE.x,la=vE.y,de=vE.z,mk=smoothstep(.35,.65,vE.w),px=length(fwidth(p)),fine=1.-smoothstep(.0003,.0009,px),mid=1.-smoothstep(.0012,.004,px);float dors=smoothstep(-.001,-.0045,mix(p.x+.004,de,mk));gH=0.;gSs=0.;gSp=.6;vec3 al;float big=n3(p*70.+uSeed);
#ifdef GLOVE
 float pd=mix(p.x-.0035+.004*smoothstep(.02,.0,p.y),de-.0006,mk),along=mix(p.y,S*.030,mk);
 // stretch cloth on the back, soft leather on the palm and round the finger ends
 vec2 w=vec2(dot(p,vec3(.35,0.,1.)),p.y+p.x*.2)*950.;float wv=abs(sin(w.x))*.5+abs(sin(w.y+step(0.,sin(w.x))*1.57))*.5;vec3 cl=uA*(.80+.32*wv*fine+.16*(1.-fine)+.22*(big-.5));float hc=wv*.00010*fine;
 float gr=n3(p*900.),g2=n3(p*420.);vec3 le=uB*(.85+.30*big+.25*(gr-.5)*fine);float hl=-(smoothstep(.45,.75,gr)*.00005+smoothstep(.5,.8,g2)*.00007)*fine;
 float tip=mk*smoothstep(2.30,2.36,S),L=max(smoothstep(-.0003-px*.5,.0003+px*.5,pd),tip);al=mix(cl,le,L);gH+=mix(hc,hl,L);gR=mix(.93,.62,L);
 // welted seams with a row of stitches
 float sd=abs(pd);float sw=1.-smoothstep(.0009,.0019,sd);sw*=1.-tip;gH+=sw*.00042-ln(sd,.00030)*.00050*(1.-tip);al*=1.-.55*ln(sd,.00045+px*.4)*(1.-tip);
 float st=step(.36,fract(along/.0030))*(1.-smoothstep(.00020+px*.3,.00042+px*.6,abs(pd+.0030)))*(1.-tip)*mid;al=mix(al,uA*2.1+.03,st*.75);gH+=st*.00022-(1.-step(.36,fract(along/.0030)))*ln(pd+.0030,.0004)*.00012*mid;
 float ts=mk*ln((S-2.30)*.024,.00045);gH-=ts*.0004;al*=1.-.4*ts;
 // padded knuckles: four soft lobes in one moulded piece, and a small pad on each finger bone
 float ky=.0850-14.*(p.z-.004)*(p.z-.004),kb=rbox(vec2(p.y-ky,p.z-.0005),vec2(.0112,.0375),.007),onb=smoothstep(.0005,-.0035,p.x)*(1.-smoothstep(.55,.95,vE.w)*step(.35,S));float pad=smoothstep(.0008,-.0012,kb)*onb;float lobe=min(abs(p.z-.0198),min(abs(p.z+.0004),abs(p.z+.0198)));float pg=1.-ln(lobe,.0011);
 gH+=pad*(.0016+.0009*pg*(1.-smoothstep(.0,.010,abs(p.y-ky))));al=mix(al,uC*(.8+.35*big),pad);gR=mix(gR,.50+.10*gr,pad);al*=1.-.5*ln(kb,.0006+px*.4)*onb;
 float fp=max(rbox(vec2((S-.56)*.040,la),vec2(.0088,.0058),.0035)*1.,-(S-.1)),fq=rbox(vec2((S-1.50)*.026,la),vec2(.0058,.0050),.003);float f1=smoothstep(.0007,-.0009,min(fp,fq))*smoothstep(-.003,-.0055,de)*mk;gH+=f1*(.0011+.00035*sin(S*mix(26.,20.,step(1.,S))*3.14159));al=mix(al,uC*(.85+.3*big),f1);gR=mix(gR,.52,f1);
 // cloth gathers where the joints bend
 float fd=mk*dors*(1.-f1)*(ln((S-1.)*.038-.0022,.0008)+ln((S-1.)*.038+.0016,.0007)+ln((S-1.)*.038+.0050,.0009)+ln((S-2.)*.026-.0018,.0007)+ln((S-2.)*.026+.0018,.0007))+mk*(1.-dors)*(ln((S-1.)*.038,.0011)+ln((S-2.)*.026,.0009)+ln((S-.12)*.038,.0012));gH-=fd*.00060;al*=1.-.25*fd;
 float cr=n3(vec3(p.x*60.,p.y*190.+4.*big,p.z*55.)+uSeed);gH+=(cr-.5)*.00110*(1.-pad)*(1.-f1)*smoothstep(.075,.03,p.y)+(n3(p*vec3(160.,120.,200.))-.5)*.00045*(1.-pad);
 // wrist strap
 float sy=p.y-.0085+.10*p.z*step(p.x,0.),sb=smoothstep(.0098,.0090,abs(sy))*(1.-mk);gH+=sb*.0012;float vt=sb*smoothstep(.0,-.004,p.x)*smoothstep(-.012,-.0125,p.z);al=mix(al,uC*1.25*(.85+.3*abs(sin(p.z*1500.))*fine),sb);al=mix(al,uC*(.7+.6*n3(p*1700.)),vt*.6);gR=mix(gR,.88,sb);al*=1.-.55*ln(abs(sy)-.0095,.0006+px*.4)*(1.-mk);float s2=step(.4,fract(p.z/.0030+p.x/.0030))*ln(abs(sy)-.0076,.0003+px*.3)*(1.-mk)*mid;al=mix(al,uA*2.1+.03,s2*.6);
 // worn: pale on the edges, dusty in the hollows
 float wr=smoothstep(.55,.85,n3(p*230.+3.))*.5+smoothstep(.35,.9,big)*.5;al=mix(al,al*1.5+vec3(.012,.010,.008),wr*.35*(pad*.6+L*.5));al*=mix(.62,1.,smoothstep(.25,.75,vAo));gR=clamp(gR,.35,.97);
#else
 gSs=.9;al=uS*(1.+.16*(big-.5)+.10*(n3(p*260.)-.5));float lum=dot(uS,vec3(.3,.6,.1)),palm=1.-smoothstep(-.004,.003,-mix(p.x-.002,de+.001,mk));
 al=mix(al,mix(uS*vec3(1.12,.92,.88),vec3(.50,.30,.23),smoothstep(.22,.04,lum)*.55),palm*.7);
 float kn=mk*dors*(ln((S-1.)*.038,.0065)+ln((S-2.)*.026,.0050))+dors*(1.-mk*step(.3,S))*ln(length(vec2(p.y-.086,min(abs(p.z-.030),min(abs(p.z-.0098),min(abs(p.z+.0104),abs(p.z+.0296)))))),.0080);float tp=mk*smoothstep(2.25,2.8,S);al*=mix(vec3(1.),vec3(1.05,.80,.76),clamp(kn*.55+tp*.55,0.,1.));al*=1.-.10*kn;
 // creases over the joints and in the palm
 float wob=(n3(p*330.)-.5)*.0011;float cj=mk*dors*(ln((S-1.)*.038+wob,.0005)+ln((S-1.)*.038-.0021+wob,.0005)+ln((S-1.)*.038+.0021-wob,.0005)+.7*ln((S-2.)*.026+wob,.0004)+.7*ln((S-2.)*.026+.0015-wob,.0004))+mk*palm*(ln((S-1.)*.038+wob*.4,.0006)+ln((S-2.)*.026+wob*.4,.0006)+ln((S-.18)*.038+wob*.4,.0006))*1.2;
 float pc=(1.-mk)*palm*(ln(p.y-.066-.35*(p.z+.01)+18.*p.z*p.z+wob,.0007)+ln(p.y-.050+.55*p.z+wob,.0007)+ln(length(vec2(p.y-.018,p.z-.046))-.036+wob,.0008));cj+=pc;gH-=cj*.00030;al*=1.-cj*vec3(.16,.24,.26);
 // tendons and veins on the back
 float bk=(1.-mk)*dors;float tz=min(abs(p.z-.029*p.y/.086),min(abs(p.z-.0098*p.y/.086),min(abs(p.z+.0104*p.y/.086),abs(p.z+.0290*p.y/.086))));gH+=bk*ln(tz,.0022)*.0006*smoothstep(.02,.07,p.y);float vn=smoothstep(.80,.97,1.-abs(2.*n3(vec3(p.y*38.,p.z*62.,uSeed+p.x*9.))-1.))*bk*smoothstep(.005,.035,p.y);gH+=vn*.00016;al=mix(al,al*vec3(.86,.93,1.0),vn*.35);
 float po=n3(p*1500.),p2=n3(vec3(p.x*600.,p.y*1200.,p.z*700.));gH+=((po-.5)*.00005+(p2-.5)*.00007)*fine;
 // nails
 vec2 nq=vec2((S-2.62)/.27,la/.0066);float nd=pow(pow(abs(nq.x),3.2)+pow(abs(nq.y),3.2),1./3.2);float nl=smoothstep(1.02,.94,nd)*smoothstep(-.0022,-.0040,de)*mk;vec3 nc=mix(uS*vec3(1.18,.98,.95),vec3(.62,.40,.35),.45);nc=mix(nc,vec3(.62,.56,.48),smoothstep(.62,.74,nq.x));nc=mix(nc,vec3(.66,.52,.46),smoothstep(-.55,-.75,nq.x)*.5);al=mix(al,nc,nl);al*=1.-.35*ln(nd-1.03,.05)*smoothstep(-.0022,-.0040,de)*mk;gH+=nl*.00022;
 gR=mix(.56+.06*(po-.5),.27,nl);gR=mix(gR,.62,palm*.4);gSp=mix(.62,.8,nl);gSs*=1.-nl;al=mix(al,vec3(dot(al,vec3(.33))),.08);
#endif
 al*=1.-.30*uWet;diffuseColor.rgb=al;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR*(1.-uWet*.4);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularColor*=gSp;')
  .replace('#include <normal_fragment_maps>','{gNs=normal;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gH),dFdy(gH));vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*faceDirection;vec3 gr=sign(det)*(dh.x*R1+dh.y*R2);normal=normalize(abs(det)*normal-gr);}')
  .replace('#include <aomap_fragment>','{float ao=vAo;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=.4+.6*ao;reflectedLight.directSpecular*=smoothstep(.15,.6,ao);float oc=mix(1.,.05,inRoom(vRP));reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc;}')};
 m.customProgramCacheKey=()=>'hand'+(g?1:0)+(o.shared?'v':'');return m}
