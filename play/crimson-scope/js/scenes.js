// The scenes of the story: who says what, where they stand, and where the camera is. story.js plays them.
import * as THREE from 'three';
import {V3} from './util.js';
import {takeOff,smoke} from './vesper.js';
export const WORDS={
 a1:["Wren","Take your time, Kade. Nobody knows you are there."],
 a2:["Vesper","I know."],
 a3:["Vesper","Three years. And he still picks the same kind of hill."],
 a4:["Wren","Clean work. Kade, wait. There are boot prints behind your hill."],
 a5:["Kade","Mine?"],
 a6:["Wren","No. Somebody lay there and watched you the whole time. And did not shoot."],
 b1:["Wren","They call her Vesper. She wears a mask, and nobody has ever seen her face."],
 b2:["Kade","How good is she?"],
 b3:["Wren","Nobody who shot at her got to shoot twice."],
 b4:["Vesper","Let us see what you remember."],
 b5:["Wren","Is she down?"],
 b6:["Kade","No. She is gone. She left something behind."],
 b7:["Wren","What is it?"],
 b8:["Kade","A piece of a red scarf."],
 c1:["Vesper","He will come up the street from the south. He never liked back doors."],
 c2:["Wren","Eyes up, Kade. If you see a red light on you, get behind a wall."],
 c3:["Kade","She had me in the open. More than once."],
 c4:["Wren","And she missed?"],
 c5:["Kade","Wren, she does not miss."],
 d1:["Vesper","A tank. He really does not want to walk."],
 d2:["Vesper","Hello, Kade."],
 d3:["Kade","Who is this? How do you know my name?"],
 d4:["Vesper","Ask General Vane. He told me all about you."],
 d5:["Vesper","You are breaking a lot of houses down there."],
 d6:["Vesper","I had a partner once. He liked loud things too."],
 d7:["Kade","She knows my name."],
 d8:["Wren","Then somebody gave it to her. I am going to find out who."],
 e1:["Vesper","Two of you shoot. I will watch how he moves."],
 e2:["Vesper","And nobody aims for his head. Is that clear?"],
 e3:["Wren","I found a file. A spotter who was lost at Isenfell, three years ago."],
 e4:["Kade","Do not say it."],
 e5:["Wren","Her name was Mara Voss. She was your partner."],
 e6:["Kade","Mara is dead, Wren. I looked for her for nine days."],
 f1:["Wren","Vane kept his prisoners in this abbey. If there is a record of her, it is in there."],
 f2:["Kade","Then I am going in."],
 f3:["Vesper","Do not go in there, Kade. You will not like what you read."],
 f4:["Kade","Prisoner eleven. Mara Voss. Alive."],
 f5:["Kade","They told her I left her behind. They told her every day for a year."],
 f6:["Wren","And in the end she believed it."],
 g1:["Wren","Vane is on the terrace. And she is down there, guarding him."],
 g2:["Kade","Vane first. Then I talk to her."],
 g3:["Vesper","One bullet, General. That is all he ever needs."],
 g4:["Kade","Mara! I know it is you!"],
 g5:["Vesper","Mara died at the bridge. You left her there."],
 g6:["Kade","I came back for you."],
 g7:["Vesper","Then come back once more. Where the bridge fell. Bring my scope."],
 h1:["Wren","Kade, you do not have to do this alone."],
 h2:["Kade","Yes, I do."],
 h3:["Vesper","This is where it fell. You were on that side. I was on this one."],
 h4:["Vesper","Show me that you still remember how this works."],
 h5:["Vesper","Wrong window, Kade. That one was a doll."],
 h6:["Vesper","Good. You still read the wind."],
 h7:["Vesper","My people would like a word with you."],
 h8:["Vesper","No more tricks. Only you and me now."],
 h9:["Vesper","You are still pulling a little to the left."],
 i1:["Vesper","Enough. You win."],
 i2:["Vesper","You still breathe out before you shoot."],
 i3:["Kade","You taught me that."],
 i4:["Mara","Vane showed me your report. It said that you saw me die."],
 i5:["Kade","He wrote that. I never stopped looking for you."],
 i6:["Kade","This is your scope, Mara. I painted it red, like your scarf."],
 i7:["Mara","I know. I saw it on the first hill. That is why I could not shoot."],
 j1:["Kade","Come home."],
 j2:["Mara","Only if I get my scope back."],
 j3:["Wren","I will put the kettle on. For three."],
 k1:["Kade","Go. I never found you."],
 k2:["Mara","You were always a terrible liar."],
 k3:["Mara","Watch the hills, Kade. I will be up there, watching you."],
};
// A shot. w: who it is about, c: camera beside their head [right, up, forward], l: where it looks, from their head, to: a place to look at instead,
// mv: how far the camera drifts, fov, d: shortest length, v: lines, glass: seen through a scope, do: before it starts, run: every frame
const face=(w,r=.42,f=.95,o={})=>({w,c:[r,.0,f],l:[-.05,.02,0],fov:26,mv:[-.05,0,-.03],...o});
const wide=(w,r,u,f,o={})=>({w,c:[r,u,f],fov:44,...o});
const chest=f=>V3(f.m.x,f.m.y+(f.m.pose==='prone'?.3:/crouch/.test(f.m.pose)?.85:1.25),f.m.z);
// you, where the mission starts or where it ended
const me=(T,o={})=>{const p=T.G.pl,z=p.p;return T.put(T.K,{x:z.x,y:z.y,z:z.z,ry:p.yaw+Math.PI,pose:'ready',...o})};
const ry2=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
// her window, or the one the level gives her
const hides=G=>G.actors.find(a=>a.ves&&a.o.hides)?.o.hides||[];
const inWin=(T,h,o={})=>T.put(T.V,{x:h.x,y:h.y,z:h.z,ry:ry2([h.x,h.z],[T.G.pl.p.x,T.G.pl.p.z]),pose:'aim',...o});
// what she sees: him, in her glass
const glass=(T,o={})=>{const a=T.head(T.V),b=chest(T.K),d=a.distanceTo(b);return{p:a.addScaledVector(b.clone().sub(a).normalize(),1.2),to:b.setY(b.y+.12),glass:1,fov:Math.min(24,2*Math.atan(1.35/d)*57.3),d:2.4,...o}};
// boot prints that lead away from a place
const prints=(G,x,z,an,n=14)=>{for(let i=0;i<n;i++){const s=i%2?1:-1,px=x+Math.sin(an)*i*.62+Math.cos(an)*s*.11,pz=z+Math.cos(an)*i*.62-Math.sin(an)*s*.11;G.field.put?.('print',px,G.world.height(px,pz)+.035,pz,an,.12,.21,[.020,.014,.009])}G.field.put?.('smear',x-.2,G.world.height(x-.2,z-1.1)+.03,z-1.1,an,.42,1.05,[.055,.042,.024])};
// a torn piece of red scarf
export const rag=(x,y,z,ry=0,s=1)=>{const g=new THREE.PlaneGeometry(.34*s,.20*s,22,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/s,b=p.getY(i)/s,e=Math.max(0,Math.abs(a)-.13);p.setXYZ(i,(a+Math.sin(b*31)*.009)*s,(b+Math.sin(a*47)*.012*(e*18+.4))*s,Math.max(.004,.024+.014*Math.sin(a*26+b*14)+.010*Math.sin(b*40-a*9)+e*.05*Math.sin(b*60))*s)}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#8a1024',roughness:.82,side:THREE.DoubleSide}));m.rotation.set(-Math.PI/2,0,ry);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m};
// the page from the abbey
const paper=()=>{const c=document.createElement('canvas');c.width=512;c.height=720;const g=c.getContext('2d');g.fillStyle='#d9cfb4';g.fillRect(0,0,512,720);for(let i=0;i<900;i++){g.fillStyle=`rgba(90,66,30,${Math.random()*.07})`;g.fillRect(Math.random()*512,Math.random()*720,Math.random()*30,Math.random()*3)}g.fillStyle='#2a2520';g.font='700 34px "Courier New",monospace';g.fillText('SAINT ORRIN',40,70);g.font='22px "Courier New",monospace';g.fillText('Record of prisoners',40,104);g.fillRect(40,122,432,3);const T=[['09','(moved)'],['10','(moved)'],['11','VOSS, MARA'],['12','(empty)']];T.forEach(([a,b],i)=>{const y=190+i*92;g.font=i===2?'700 38px "Courier New",monospace':'26px "Courier New",monospace';g.fillText(a,44,y);g.fillText(b,120,y);g.fillStyle='rgba(42,37,32,.35)';g.fillRect(40,y+26,432,1.5);g.fillStyle='#2a2520'});g.font='22px "Courier New",monospace';g.fillText('Spotter. Taken at Isenfell.',120,404);g.strokeStyle='#8e1022';g.lineWidth=6;g.save();g.translate(345,505);g.rotate(-.16);g.strokeRect(-110,-38,220,76);g.fillStyle='#8e1022';g.font='700 46px "Courier New",monospace';g.textAlign='center';g.fillText('ALIVE',0,15);g.restore();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(.21,.295,8,8),new THREE.MeshStandardMaterial({map:t,roughness:.9,side:THREE.DoubleSide}));const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*Math.cos(p.getX(i)*16));m.geometry.computeVertexNormals();return m};
// roofs for the red light. y is left out where the roof itself gives it
export const ROOFS={fa_alley:{first:16,max:3,at:[[-28.6,-36.5],[28.6,-39],[28.6,-65]]},
 fa_abbey:{first:18,max:2,at:[[-33.4,-72,11.05]],build(G){const k=G.kit;k.b('planks',-33.4,10.9,-72,3.2,.16,3.2,0,[.8,.72,.6]);for(const[x,z,w,d]of[[-33.4,-70.5,3.2,.1],[-33.4,-73.5,3.2,.1],[-31.9,-72,.1,3.2]])k.b('planks',x,11.35,z,w,.1,d,0,[.7,.62,.5],{see:1,cover:0,noStand:1});k.finish()}}};
export const PRE=[
 // 1: she is on your hill
 T=>{const G=T.G,p=G.pl.p;me(T,{pose:'crouchAim'});const x=p.x+4.2,z=p.z+10.5;T.put(T.V,{x,z,to:[p.x,p.z],pose:'prone'});return[wide(T.K,.95,.45,-2.6,{to:V3(0,G.world.height(0,-200)+3,-200),fov:46,mv:[-.25,.05,.2],v:'a1',lead:1.7,title:1}),face(T.V,.30,.85,{l:[0,-.02,0],fov:20,mv:[-.05,.01,-.05],v:'a2',lead:.9}),wide(T.V,.55,.42,-2.1,{to:chest(T.K).add(V3(0,-.55,0)),fov:34,mv:[-.2,.03,.2],v:'a3'}),glass(T,{d:1.8})]},
 // 2: the mask
 T=>{const H=hides(T.G),h=H[3]||H[0];me(T,{pose:'crouchAim'});if(h)inWin(T,h);return[wide(T.K,-.9,1.0,-3.4,{to:V3(0,12,-290),fov:36,mv:[.3,.08,.3],v:'b1',lead:1.7,title:1}),face(T.K,.5,1.0,{v:['b2','b3']}),h&&face(T.V,.55,.75,{fov:26,v:'b4',mv:[-.10,0,.04]}),h&&glass(T)]},
 // 3: from the roof
 T=>{const s=T.roofs?.[1]||[17,-39,14];me(T,{pose:'ready'});T.put(T.V,{x:s[0],z:s[1],y:s[2],to:[0,3],pose:'look'});return[wide(T.V,.9,.35,-2.0,{to:V3(0,1,-4),fov:42,mv:[-.3,.05,.2],v:'c1',lead:1.7,title:1}),face(T.V,.45,.8,{d:1.6}),wide(T.K,.55,.05,1.35,{fov:30,l:[-.1,-.1,0],v:'c2'}),glass(T,{do:t=>t.put(t.V,{pose:'aim'}),d:1.9})]},
 // 4: a tank
 T=>{const G=T.G,p=G.pl.p,w=G.world;const o=V3(p.x,w.height(p.x,p.z)+2.2,p.z);let x=-84,z=-6,y;for(const q of[[-46,-8],[46,-8],[-60,-14],[60,-14],[-84,-6],[84,-6]]){[x,z]=q;y=w.height(x,z);if(w.clear2(V3(x,y+1.1,z),o))break}T.put(T.V,{x,z,y,to:[p.x,p.z],pose:'crouch'});const t=V3(p.x,w.height(p.x,p.z)+1.6,p.z);return[{p:t.clone().add(V3(5.5,.6,-8.5)),to:t,fov:40,mv:[-1.2,.1,-.4],d:3.2,title:1},wide(T.V,.8,.45,-2.6,{to:t,fov:26,mv:[-.25,.04,.2],d:2}),face(T.V,.45,.85,{v:'d1',d:3})]},
 // 5: three of them
 T=>{const G=T.G,H=hides(G),h=H[1]||H[0];me(T,{pose:'crouchAim'});if(h)inWin(T,h,{pose:'look'});return[wide(T.K,.9,.5,-2.4,{to:V3(0,6,-250),fov:42,mv:[-.3,.05,.2],d:3,title:1}),h&&face(T.V,.6,.8,{fov:28,v:'e1'}),h&&face(T.V,-.28,.72,{fov:19,l:[0,0,0],v:'e2'}),h&&glass(T,{do:t=>t.put(t.V,{pose:'aim'}),d:2})]},
 // 6: the abbey
 T=>{const s=T.roofs?.[0]||[-33.4,-72,11.05];me(T,{pose:'ready'});T.put(T.V,{x:s[0],y:s[2],z:s[1],to:[0,5],pose:'relaxed'});return[wide(T.K,.95,.35,-2.3,{to:V3(-6,5,-60),fov:46,mv:[-.3,.06,.2],v:'f1',lead:1.7,title:1}),face(T.K,-.45,.95,{v:'f2'}),wide(T.V,.8,.2,1.2,{fov:32,v:'f3',mv:[-.2,0,-.1]}),glass(T,{do:t=>t.put(t.V,{pose:'aim'}),d:2})]},
 // 7: the General
 T=>{const G=T.G,v=G.actors.find(a=>a.tag==='target'),p=v?v.p:V3(3,81,-1026);me(T,{pose:'crouchAim'});T.put(T.V,{x:p.x+.35,z:p.z+1.9,y:p.y,ry:.05,pose:'look'});return[wide(T.K,.85,.4,-2.3,{to:V3(0,100,-1026),fov:28,fov2:14,mv:[-.1,.03,.1],v:'g1',lead:1.7,title:1}),face(T.K,.5,.95,{v:'g2'}),wide(T.V,.6,.05,1.5,{fov:34,l:[.25,-.05,-.4],v:'g3',mv:[-.1,0,-.08]})]},
 // 8: where the bridge fell
 T=>{const G=T.G,H=hides(G),h=H[0],at={x:-7.4,z:4.6,y:undefined,ry:Math.PI};me(T,{pose:'relaxed',...at});if(h)inWin(T,h,{pose:'look'});return[wide(T.K,.9,1.0,-4.2,{to:V3(2,53,-190),fov:46,fov2:38,mv:[-.4,.1,.6],v:'h1',lead:2.2,title:1}),face(T.K,.42,.9,{v:'h2'}),h&&face(T.V,.6,.8,{fov:28,v:'h3',mv:[-.16,0,0]}),h&&glass(T,{do:t=>{t.put(t.V,{pose:'aim'});t.put(t.K,{pose:'crouchAim'})},v:'h4'})]}
];
export const POST=[
 T=>{const G=T.G,p=G.pl.p,w=G.world,x=4.2,z=16.5,an=.5;prints(G,x,z+.4,an);me(T,{x:x-.9,z:z-.9,y:undefined,to:[x+.5,z+1.2],pose:'look',lookP:.35});T.put(T.V,{x:x+16,z:z+30,to:[x,z],pose:'relaxed'});return[wide(T.K,1.3,.1,1.9,{fov:36,v:'a4',mv:[-.25,0,0]}),face(T.K,.45,.85,{v:'a5'}),{p:V3(x-1.1,w.height(x-1.1,z-1.4)+1.15,z-1.4),to:V3(x+.35,w.height(x+.35,z+.8),z+.8),fov:44,mv:[.3,-.12,.5],v:'a6',do:t=>t.put(t.K,{x:x-3,z:z-3,y:undefined})},wide(T.V,.5,.05,1.9,{fov:28,mv:[-.15,.0,.15],d:2.6})]},
 T=>{const G=T.G,a=G.actors.find(q=>q.ves),H=hides(G),h=a?{x:a.p.x,y:a.p.y,z:a.p.z,ry:a.ry}:H[0];me(T,{pose:'ready'});let r;return[face(T.K,.5,1.0,{v:['b5','b6']}),{...face(T.K,-.42,.9),v:'b7'},{w:T.K,do:t=>{const a=h.ry||0;t.put(t.K,{x:h.x-Math.sin(a)*.9,y:h.y,z:h.z-Math.cos(a)*.9,ry:a,pose:'crouch',lookP:.4});if(t.K.s.gun)t.K.s.gun.visible=false;const x=h.x-Math.sin(a)*.25,z=h.z-Math.cos(a)*.25;t.prop(rag(x,h.y+.035,z,.5,1.25));const q=t.sc.list[t.sc.i];q.w=null;q.to=V3(x-Math.sin(a)*.12,h.y+.10,z-Math.cos(a)*.12);q.p=V3(x+Math.sin(a)*.42+Math.cos(a)*.3,h.y+.52,z+Math.cos(a)*.42-Math.sin(a)*.3)},fov:44,mv:[0,-.08,0],v:'b8',d:3.4}]},
 T=>{const s=T.roofs?.[0]||[-17,-36.5,14];me(T,{pose:'ready'});T.put(T.V,{x:s[0],y:s[2],z:s[1],to:[0,-30],pose:'relaxed'});return[face(T.K,.5,.95,{v:'c3'}),wide(T.K,-.9,.15,1.2,{v:'c4',fov:32}),face(T.K,.34,.72,{fov:22,v:'c5'}),wide(T.V,.65,.1,1.5,{fov:32,mv:[-.2,0,-.1],d:2.4})]},
 T=>{if(!T.K)return[];const g=T.K.hat;for(let i=0;i<30;i++)g.update(.1,true);return[wide(T.K,1.1,.15,2.0,{fov:32,v:'d7',mv:[-.2,0,-.1]}),wide(T.K,3.8,1.2,6.2,{fov:38,v:'d8',mv:[-.8,.2,-.4]})]},
 T=>{const p=T.G.pl.p;me(T,{pose:'relaxed'});return[wide(T.K,.8,.05,1.5,{fov:32,v:'e3',mv:[-.2,0,-.1]}),face(T.K,.45,.85,{fov:23,v:'e4'}),wide(T.K,.55,.3,-1.5,{to:V3(0,14,-250),fov:40,v:'e5'}),face(T.K,-.38,.8,{fov:22,v:'e6',mv:[.08,0,-.06]})]},
 T=>{me(T,{pose:'look',lookP:.3});let q;return[{w:T.K,do:t=>{q=t.prop(paper());const c=t.at(t.K,[-.05,-.42,.46]),h=t.at(t.K,[.18,.12,-.22]);q.position.copy(c);q.lookAt(h);if(t.K.s.gun)t.K.s.gun.visible=false;const S=t.sc.list[t.sc.i];S.to=c.clone().setY(c.y-.035)},c:[.16,.10,.06],fix:1,fov:40,mv:[-.05,-.06,.10],v:'f4',d:3.6},face(T.K,.42,.85,{fov:23,v:'f5'}),wide(T.K,1.1,.25,1.7,{fov:36,v:'f6',mv:[-.25,.05,.15],d:3})]},
 T=>{const G=T.G,H=hides(G),h=H[0]||{x:-34,y:20,z:-690};me(T,{pose:'stand'});inWin(T,h,{pose:'relaxed'});return[wide(T.K,.8,.05,1.4,{fov:32,v:'g4'}),face(T.V,.55,.8,{fov:27,v:'g5'}),face(T.K,-.42,.85,{fov:23,v:'g6'}),face(T.V,-.32,.72,{fov:20,l:[0,0,0],v:'g7',mv:[.08,0,-.05]}),wide(T.K,.9,.4,-2.6,{to:V3(0,90,-900),fov:34,d:2})]},
 // 8: the mask comes off
 T=>{const G=T.G,a=G.actors.find(q=>q.ves&&!q.doll),v=a?.down?a.p:V3(0,G.world.height(0,-232),-232);const E=T.G.L.meet,z=E.z,x=E.x;const y=G.world.support(x,z);takeOff(T.V.s,true);T.put(T.V,{x,z,y,ry:0,pose:'kneel',lookP:.15});T.put(T.K,{x:x+.35,z:z+2.3,ry:Math.PI,pose:'relaxed'});let mk;
  return[wide(T.V,1.7,.7,3.6,{to:V3(x,y+1.0,z+.6),fov:36,mv:[-.3,-.15,-.3],v:'i1',lead:1.2}),face(T.V,.42,.85,{fov:25,v:'i2'}),face(T.K,.5,.85,{fov:26,v:'i3'}),
   {...face(T.V,.30,.74,{fov:21,mv:[-.06,0,-.03]}),l:[0,-.02,0],v:'i4',lead:1.9,do:t=>{t.fell=0},run:(t,dt,s)=>{t.V.m.lookP=s<.8?.35:-.04;if(s>.75&&!t.fell){t.fell=1;takeOff(t.V.s,false);mk=t.prop(new THREE.Mesh(t.V.s.vm[0].geometry,t.V.s.vm[0].material));const h=t.V.s.joint('head');mk.position.copy(h);mk.vy=0}if(mk&&mk.position.y>y+.05){mk.vy-=9.8*dt;mk.position.y=Math.max(y+.05,mk.position.y+mk.vy*dt);mk.position.z+=.35*dt;mk.rotation.x+=5*dt}}},
   face(T.K,-.42,.8,{fov:23,v:['i5','i6'],do:t=>takeOff(t.V.s,false)}),{...face(T.V,-.34,.72,{fov:20,mv:[.05,0,-.04]}),l:[0,-.02,0],v:'i7'},wide(T.V,1.5,.45,3.3,{to:V3(x+.1,y+1.15,z+1.0),fov:36,mv:[-.15,0,-.1],d:4,ask:1,do:t=>takeOff(t.V.s,false)})]}
];
// what you choose. 0: take her home, 1: let her go
export const END=[
 T=>{const{x,z}=T.G.L.meet;T.put(T.V,{x,z,ry:0,pose:'relaxed'});T.put(T.K,{x:x+.3,z:z+1.7,ry:Math.PI,pose:'relaxed'});takeOff(T.V.s,false);return[face(T.K,.42,.85,{fov:25,v:'j1'}),{...face(T.V,.34,.76,{fov:22}),v:'j2',l:[0,-.02,0]},{...wide(T.V,.2,.5,-4.4,{to:undefined,fov:40,mv:[0,.6,-1.4]}),do:t=>{t.put(t.V,{x:x-.5,z:z-1,ry:.05,pose:'stand',speed:1.15});t.put(t.K,{x:x+.45,z:z-1.1,ry:.05,pose:'stand',speed:1.15})},l:[-.3,-.35,3],v:'j3',d:5.5}]},
 T=>{const{x,z}=T.G.L.meet;T.put(T.V,{x,z,ry:0,pose:'relaxed'});T.put(T.K,{x:x+.3,z:z+1.7,ry:Math.PI,pose:'relaxed'});takeOff(T.V.s,false);return[face(T.K,.42,.85,{fov:25,v:'k1'}),{...face(T.V,.34,.76,{fov:22}),v:'k2',l:[0,-.02,0]},{...face(T.V,-.32,.72,{fov:20}),v:'k3',l:[0,-.02,0]},{...wide(T.K,.7,.35,-2.3,{fov:40,mv:[-.2,.1,-.5]}),do:t=>{t.put(t.V,{x:x-.4,z:z-1.2,ry:Math.PI-.08,pose:'stand',speed:1.25})},l:[-.3,-.1,4],d:5.5,run:(t,dt,s)=>{if(s>3.1&&!t.gn){t.gn=1;smoke(t.G,V3(t.V.m.x,t.V.m.y,t.V.m.z),1.2)}if(s>3.8&&t.V.s.group.visible)t.show(t.V,false)}}]}
];
