// The player's rifle and gloved hands, seen in first person.
import * as THREE from 'three';
import {GB,M,V3,clamp,lerp,smooth,damp,hex} from './util.js';
import {basisQ,BQ,gearGeo,soldierMaterial,PAL} from './soldier.js';
import {playerGun,gunMaterial,decalTex} from './guns.js';
const ease=x=>x*x*(3-2*x);
export class Rifle{
 constructor(T){this.T=T;this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(46,1.7,.02,10);this.sun=new THREE.DirectionalLight('#fff',2);this.rim=new THREE.DirectionalLight('#cfe0ff',.35);this.rim.position.set(-2,3,-3);this.scene.add(this.sun,this.sun.target,this.rim);this.root=new THREE.Group();this.scene.add(this.root);this.g=new THREE.Group();this.g.rotation.y=Math.PI;this.root.add(this.g);this.kick=0;this.kv=0;this.ads=0;this.sx=0;this.sy=0;this.bt=-1;this.rl=-1;this.bob=0;this.equip=0}
 build(kind,pal='ranger',sup){this.g.clear();const D=playerGun(kind,sup);const met=this.met||(this.met=gunMaterial({env:1.25,wear:.42})),add=(g,m=met,p=this.g)=>{const me=new THREE.Mesh(g,m);p.add(me);return me};add(D.body);
  const dm=this.dm||(this.dm=new THREE.MeshStandardMaterial({map:decalTex(),transparent:true,color:'#b9b9b2',roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));add(D.decals,dm);this.mag=add(D.mag);
  this.bolt=new THREE.Group();this.bolt.position.set(0,.055,0);this.g.add(this.bolt);add(D.bolt,met,this.bolt);this.bi=new THREE.Group();this.bi.position.set(0,.006,.43);this.g.add(this.bi);add(D.bipod,met,this.bi);
  // coated glass: the front lens mirrors the sky with a violet-green tint, the rear one stays dark
  const lens=(r,z,back)=>{const g=new THREE.SphereGeometry(r*2.6,40,10,0,Math.PI*2,0,Math.asin(1/2.6));g.rotateX(back?-Math.PI/2:Math.PI/2);g.translate(0,0,back?r*2.6*Math.cos(Math.asin(1/2.6)):-r*2.6*Math.cos(Math.asin(1/2.6)));const m=new THREE.MeshPhysicalMaterial({color:back?'#05060a':'#0a0614',roughness:.02,metalness:0,envMapIntensity:back?1.1:2.4,specularColor:new THREE.Color(back?'#9fb4ff':'#b48cff'),specularIntensity:1,ior:2.0,iridescence:back?.5:1,iridescenceIOR:1.6,iridescenceThicknessRange:[180,420]});const l=new THREE.Mesh(g,m);l.position.set(0,.122,z);this.g.add(l)};const ob=kind==='r308'?.0268:.0302;lens(ob,.075+.288,false);lens(.0184,.075-.146,true);
  // hands: wrist anchor + orientation in rifle space
  const pl=PAL[pal];const hm=n=>{const m=soldierMaterial(pl,{origin:[0,1.2,0],seed:3,dirt:0});const me=new THREE.Mesh(gearGeo('arm'+n),m);me.matrixAutoUpdate=true;this.g.add(me);return me};
  this.hR=hm('R');this.hL=hm('L');const Q=(s,d,i)=>basisQ(V3(...d),V3(...i)).multiply(BQ['ha'+s]);this.rest={R:{p:V3(-.030,-.040,-.072),q:Q('R',[.28,.12,.95],[-.1,1,.1])},L:{p:V3(.036,-.016,.300),q:Q('L',[-.42,.42,.80],[1,.45,.1])}};this.boltQ=Q('R',[.55,.45,.75],[-.2,.9,-.35]);this.magQ=Q('L',[-.35,.85,.35],[.9,.3,.3]);this.muzzleZ=D.muzzle;this.sup=sup}
 cycle(t){this.bt=0;this.bT=t}
 reload(t){this.rl=0;this.rT=t}
 fire(k){this.kv+=5.2*k}
 // returns bolt sound cues
 update(dt,o){const R=this.root;this.ads=damp(this.ads,o.scoped?1:0,o.scoped?13:11,dt);this.kv-=this.kick*190*dt+this.kv*17*dt;this.kick+=this.kv*dt;this.sx=damp(this.sx,clamp(o.dx*.9,-.05,.05),9,dt);this.sy=damp(this.sy,clamp(o.dy*.9,-.05,.05),9,dt);this.bob+=dt*(o.speed||0)*5.2;const w=clamp((o.speed||0)/2),a=ease(clamp(this.ads));this.equip=damp(this.equip,o.lower?1:0,8,dt);const br=Math.sin(o.time*1.5)*.0016;
  const hx=.115,hy=-.190,hz=-.36;const x=lerp(hx,0,a)+Math.sin(this.bob)*.010*w*(1-a)+this.sx*.5,y=lerp(hy,-.122,a)+br-Math.abs(Math.cos(this.bob))*.012*w*(1-a)-this.sy*.4-this.equip*.25,z=lerp(hz,-.165,a)+this.kick*.55;let bx=0,bz=0,bs=0;const cue=[];
  // bolt cycle: lift, pull, push, close
  let Hp=this.rest.R.p,hq=this.rest.R.q,hk=0;if(this.bt>=0){const pt=this.bt;this.bt+=dt/this.bT;const t=this.bt;const lift=smooth(.12,.26,t)*(1-smooth(.74,.86,t)),pull=smooth(.26,.42,t)*(1-smooth(.52,.72,t));for(const[k,n]of[[.18,'lift'],[.36,'pull'],[.60,'push'],[.80,'close']])if(pt<k&&t>=k)cue.push(n);this.bolt.rotation.z=lift*1.15;this.bolt.position.z=-pull*.092;hk=smooth(0,.13,t)*(1-smooth(.86,1,t));bs=Math.sin(clamp(t)*Math.PI);if(t>=1){this.bt=-1;this.bolt.rotation.z=0;this.bolt.position.z=0;cue.push('done')}}
  if(hk>0){const an=this.bolt.rotation.z,kx=-.057,ky=-.026,cx=kx*Math.cos(an)-ky*Math.sin(an),cy=kx*Math.sin(an)+ky*Math.cos(an);_p.set(cx-.045,this.bolt.position.y+cy-.040,-.013+this.bolt.position.z-.075);this.hR.position.lerpVectors(Hp,_p,hk);this.hR.quaternion.slerpQuaternions(hq,this.boltQ,hk)}else{this.hR.position.copy(Hp);this.hR.quaternion.copy(hq)}
  let mk=0;if(this.rl>=0){const pt=this.rl;this.rl+=dt/this.rT;const t=this.rl;for(const[k,n]of[[.22,'magout'],[.62,'magin']])if(pt<k&&t>=k)cue.push(n);const out=smooth(.18,.34,t)*(1-smooth(.46,.62,t));this.mag.position.y=-out*.28;this.mag.position.x=out*.05;mk=smooth(.0,.16,t)*(1-smooth(.70,.9,t));bs=Math.max(bs,Math.sin(clamp(t)*Math.PI)*.9);if(t>=1){this.rl=-1;this.mag.position.set(0,0,0);cue.push('loaded')}}
  if(mk>0){_p.set(.03,-.125+this.mag.position.y*.9,.095);this.hL.position.lerpVectors(this.rest.L.p,_p,mk);this.hL.quaternion.slerpQuaternions(this.rest.L.q,this.magQ,mk)}else{this.hL.position.copy(this.rest.L.p);this.hL.quaternion.copy(this.rest.L.q)}
  bs*=1-a*.7;R.position.set(x-bs*.012,y-bs*.018,z);R.rotation.set(this.kick*.9*(1-a*.6)-this.sy*1.2+bs*.05,-this.sx*1.4+lerp(.045,0,a)+bs*.07,lerp(-.03,0,a)-bs*.20-this.sx*1.2,'YXZ');this.bi.rotation.x=damp(this.bi.rotation.x,o.bipod?0:1.45,7,dt);return cue}
 light(world,cam,shade){const e=world.e;this.scene.environment=world.scene.environment;this.scene.environmentIntensity=(e.amb??1)*(shade?.75:1);this.scene.environmentRotation.setFromQuaternion(_q.copy(cam.quaternion).invert());this.sun.color.copy(world.sun.color);this.rim.intensity=world.L.night?.06:.30;this.sun.intensity=damp(this.sun.intensity,shade?0:world.sun.intensity,6,.016);this.sun.position.copy(world.sunDir).applyQuaternion(_q).multiplyScalar(5)}
}
const _p=V3(),_q=new THREE.Quaternion();
