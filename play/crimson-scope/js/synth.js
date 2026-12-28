// Builds every sound in the game from scratch, as plain sample arrays. No recordings.
// Metal is rung as a set of decaying tones, air is shaped noise, weight is a falling low tone. Highs are kept soft on purpose.
export const SR=44100;
const TAU=Math.PI*2,N=s=>Math.max(1,Math.round(s*SR)),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,st=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let R=Math.random;const seed=s=>{let a=s>>>0;R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const r=(a,b)=>a+(b-a)*R(),B=s=>new Float32Array(N(s));
const f=(v,t)=>typeof v==='function'?v(t):v;
// noise through a sweeping filter. o: v level, t start, d length, a attack, k decay (seconds to fall to a third), lo/hi/bp cut-offs (number or function of time), q, env function, brown
function air(o_,o){const s=N(o.t||0),n=N(o.d),a=(o.a??.001)*SR,k=1/((o.k||o.d*.3)*SR);let l1=0,l2=0,b1=0,b2=0,h1=0,h2=0,br=0;const fade=N(Math.min(.012,o.d*.2));
 let gl=0,gb=0,gh=0,q=o.q||.7,w=1;const v=o.v; // w: a narrow filter lets less through, so make up for it
 for(let i=0;i<n;i++){const j=s+i;if(j>=o_.length)break;const t=i/SR,u=i/n;if((i&15)===0){if(o.lo)gl=Math.tan(Math.PI*cl(f(o.lo,u),20,18000)/SR);if(o.bp)gb=Math.tan(Math.PI*cl(f(o.bp,u),20,18000)/SR);if(o.hi)gh=Math.tan(Math.PI*cl(f(o.hi,u),10,18000)/SR);let bw=20000;if(o.lo)bw=Math.min(bw,f(o.lo,u)*1.1);if(o.bp)bw=Math.min(bw,f(o.bp,u)*1.57/q);w=Math.pow(20000/Math.max(bw,60),.40)*.62}
  let x=R()*2-1;if(o.brown){br=(br+.03*x)/1.03;x=br*5}
  if(o.lo){const g=gl,k2=1.414,a1=1/(1+g*(g+k2)),v3=x-l2,v1=a1*l1+g*a1*v3,v2=l2+g*(a1*l1+g*a1*v3);l1=2*v1-l1;l2=2*v2-l2;x=v2}
  if(o.bp){const g=gb,k2=1/q,a1=1/(1+g*(g+k2)),v3=x-b2,v1=a1*b1+g*a1*v3,v2=b2+g*(a1*b1+g*a1*v3);b1=2*v1-b1;b2=2*v2-b2;x=v1*k2}
  if(o.hi){const g=gh,k2=1.414,a1=1/(1+g*(g+k2)),v3=x-h2,v1=a1*h1+g*a1*v3,v2=h2+g*(a1*h1+g*a1*v3);h1=2*v1-h1;h2=2*v2-h2;x=x-k2*v1-v2}
  let e=o.env?o.env(u,t):(i<a?.5-.5*Math.cos(Math.PI*i/a):Math.exp(-(i-a)*k));if(n-i<fade)e*=(n-i)/fade;o_[j]+=x*e*v*w}return o_}
// a falling tone with a soft start: the weight in a sound
function low(o_,o){const s=N(o.t||0),n=N(o.d),a=(o.a??.003)*SR,k=1/((o.k||o.d*.3)*SR),fade=N(.01);let p=o.ph||0;for(let i=0;i<n;i++){const j=s+i;if(j>=o_.length)break;const u=i/n,fr=o.f1?o.f1+(o.f0-o.f1)*Math.exp(-i/SR/(o.g||o.d*.18)):o.f0;p+=TAU*fr/SR;let e=(i<a?.5-.5*Math.cos(Math.PI*i/a):Math.exp(-(i-a)*k));if(n-i<fade)e*=(n-i)/fade;let x=Math.sin(p);if(o.dr)x=Math.tanh(x*o.dr)/Math.tanh(o.dr);o_[j]+=x*e*o.v}return o_}
// struck object: list of [frequency, level, seconds to fade]
function ring(o_,t,v,m,o={}){const s=N(t),sc=o.f||1,dk=o.k||1,at=(o.a??.0004)*SR;for(const[fr,lv,d]of m){const w=TAU*fr*sc*(1+r(-.004,.004))/SR;if(w>2.6)continue;const c=2*Math.cos(w),de=Math.exp(-1/(d*dk*SR));let ph=r(0,TAU),y1=Math.sin(ph-w),y2=Math.sin(ph-2*w),e=1;const n=N(Math.min(d*dk*7,(o_.length-s)/SR));for(let i=0;i<n&&s+i<o_.length;i++){const y=c*y1-y2;y2=y1;y1=y;const g=i<at*3?1-Math.exp(-i/at):1;o_[s+i]+=y*e*g*lv*v;e*=de}}return o_}
const tame=(b,fc,p=2)=>{const a=1-Math.exp(-TAU*fc/SR);for(let q=0;q<p;q++){let y=0;for(let i=0;i<b.length;i++){y+=(b[i]-y)*a;b[i]=y}}return b};
const thin=(b,fc)=>{const a=Math.exp(-TAU*fc/SR);let y=0,x0=0;for(let i=0;i<b.length;i++){const x=b[i];y=a*(y+x-x0);x0=x;b[i]=y}return b};
const warm=(b,g)=>{const k=1/Math.tanh(g);for(let i=0;i<b.length;i++)b[i]=Math.tanh(b[i]*g)*k;return b};
const norm=(b,p=.9)=>{let m=0;const L=Array.isArray(b)?b:[b];for(const c of L)for(const x of c)m=Math.max(m,Math.abs(x));if(m>0)for(const c of L)for(let i=0;i<c.length;i++)c[i]*=p/m;for(const c of L){const n=Math.min(c.length>>2,400);for(let i=0;i<n;i++)c[c.length-1-i]*=i/n}return b};
const add=(a,b,t=0,v=1)=>{const s=N(t)-(t?0:1);for(let i=0;i<b.length&&s+i<a.length;i++)if(s+i>=0)a[s+i]+=b[i]*v;return a};
// ---- things made of metal ----
const STEEL=[[1240,.9,.020],[2130,1,.016],[3370,.75,.012],[4720,.45,.009],[6480,.22,.006]],BODY=[[212,1,.030],[388,.8,.024],[640,.55,.018]],SPRING=[[2870,.5,.09],[3920,.35,.07],[5210,.2,.05]],MAGM=[[430,.9,.028],[790,1,.026],[1330,.7,.020],[2240,.4,.014],[3480,.2,.010]],BRASS=[[4180,1,.17],[6830,.6,.12],[9350,.3,.08],[11900,.12,.05]];
// one machined click: a tick of air, the steel, the body of the gun behind it
const click=(b,t,v,o={})=>{air(b,{t,d:.012,k:.0016,a:.0003,bp:o.n||3600,q:.8,v:v*.55});ring(b,t,v*.30*(o.s??1),STEEL,{f:o.f||1,k:o.k||1});ring(b,t+.0008,v*.20*(o.b??1),BODY,{f:o.bf||1,k:o.bk||1})};
// a dry clack: a tight cluster of tiny impacts and dead-short metal. Nothing in it rings or holds a note. c brightness, w weight
const clack=(b,t,v,o={})=>{const c=o.c||1,w=o.w??1;for(const[dt,l]of[[0,1],[r(.0035,.0055),.62],[r(.010,.014),.34]]){air(b,{t:t+dt,d:.012,k:.0018,a:.0002,bp:3300*c*r(.9,1.1),q:.55,v:v*.85*l});air(b,{t:t+dt,d:.020,k:.0036,a:.0004,bp:1350*c*r(.9,1.1),q:.55,v:v*.75*l})}air(b,{t:t+.001,d:.045,k:.0085,a:.0008,bp:430,q:.45,hi:170,v:v*.80*w});const m=[];for(let i=0;i<11;i++)m.push([r(1500,7200)*c,r(.3,1),r(.0025,.0060)]);ring(b,t,v*.085,m)};
// weight without a note: only a very short puff of low air
const thud=(b,t,v,lo=520,d=.05)=>{air(b,{t,d,k:d*.20,a:.0008,lo:u=>mix(lo*2.2,lo*.6,u),hi:110,v});air(b,{t,d:d*.6,k:d*.10,a:.0005,bp:lo*2.4,q:.45,v:v*.55})};
// metal sliding on oiled metal
const slide=(b,t,d,v,f0,f1,o={})=>{const ph=r(0,9);air(b,{t,d,bp:u=>mix(f0,f1,u),q:.9,v,env:(u,s)=>Math.pow(Math.sin(Math.PI*cl(u*.96+.02)),o.p||.8)*(.72+.28*Math.sin(s*TAU*(o.g||74)+ph)*Math.sin(s*TAU*31+ph))});air(b,{t,d,bp:u=>mix(f0*.38,f1*.42,u),q:.8,v:v*.7,env:u=>Math.sin(Math.PI*u)})};
const cloth=(b,t,d,v,o={})=>{const p=[r(0,6),r(0,6),r(0,6)];air(b,{t,d,bp:u=>(o.f||900)*(1+.35*Math.sin(u*7+p[0])),q:.55,hi:220,lo:o.lo||3800,v,env:u=>Math.pow(Math.sin(Math.PI*u),1.2)*(.55+.45*Math.sin(u*11+p[1])*Math.sin(u*5+p[2]))})};
const thump=(b,t,v,f0=150,f1=58,d=.16)=>{low(b,{t,d,f0,f1,k:d*.26,g:.022,v:v*.80,a:.002});low(b,{t,d:d*.6,f0:f0*2.1,f1:f1*2.4,k:d*.12,g:.016,v:v*.34,a:.0015});air(b,{t,d:d*.7,lo:u=>mix(1500,320,u),k:d*.15,v:v*.50})};
// ---------------------------------------------------------------- the list
const S={
 // a pane giving way: one bright crash, then small dry pieces landing. Nothing in it rings
 shatter(){const b=B(1.1);air(b,{d:.09,k:.018,a:.0004,bp:4700,q:.5,v:1});air(b,{d:.05,k:.010,bp:2100,q:.5,v:.7});for(let i=0;i<34;i++){const t=.02+Math.pow(R(),1.7)*.85;air(b,{t,d:.016,k:r(.0016,.0042),a:.0003,bp:r(2900,7600),q:.9,v:r(.12,.62)*(1-t*.75)})}return norm(tame(b,8200,1),.8)},
 splinter(){const b=B(.8);for(let i=0;i<9;i++){const t=i?Math.pow(R(),1.5)*.34:0;air(b,{t,d:.05,k:r(.004,.012),a:.0004,bp:r(620,2300),q:.7,v:i?r(.25,.8):1});}thud(b,.01,.8,430,.10);for(let i=0;i<9;i++){const t=.28+R()*.42;air(b,{t,d:.04,k:.006,bp:r(500,1300),q:.7,v:r(.10,.26)})}return norm(tame(b,5600,1),.85)},
 crumble(){const b=B(1.5);thud(b,0,1.1,360,.20);air(b,{d:.16,k:.035,a:.001,lo:1500,v:.8});air(b,{t:.03,d:1.2,a:.05,lo:u=>mix(1100,320,u),hi:90,v:.62,env:u=>Math.sin(Math.PI*Math.min(1,u*5))*Math.exp(-u*3.6)});for(let i=0;i<30;i++){const t=.05+Math.pow(R(),1.4)*1.1;air(b,{t,d:.04,k:r(.004,.011),a:.0006,bp:r(420,1700),q:.7,v:r(.12,.5)*(1-t*.5)})}return norm(tame(b,4600,1),.9)},
 // tearing and winding a dressing
 bandage(){const b=B(2.1);air(b,{t:.05,d:.32,bp:u=>mix(1500,3600,u),q:.7,v:.7,env:(u,s)=>Math.sin(Math.PI*u)*(.55+.45*(R()))});for(const t of[.55,.92,1.27])cloth(b,t,.30,.55,{f:1100});cloth(b,1.66,.26,.7,{f:700});return norm(tame(b,4800,1),.6)},
 // your own rifle. A sharp edge, a punch in the chest, then air rolling away. One buffer per ear.
 shot(k,o){const c={r308:[1,1],r338:[1.22,.86],r50:[1.6,.70]}[o]||[1,1],[w,p]=c,T=1.5+w*.35,L=B(T),Q=B(T),pf=r(.96,1.04)*p;const C=B(T);
  air(C,{d:.010,k:.0011,a:.0002,hi:900,lo:9500,v:1.5});air(C,{d:.09,k:.015,a:.0006,bp:u=>mix(2600,700,Math.sqrt(u)),q:.45,v:2.2});low(C,{d:.20,f0:215*pf,f1:58*pf,g:.020,k:.050,v:1.15*w,dr:2.6,a:.0012});low(C,{t:.004,d:.62,f0:78*pf,f1:36*pf,g:.09,k:.12*w,v:.55*w,a:.006});warm(C,1.35);
  for(const E of[L,Q]){air(E,{d:.42,k:.075*w,a:.0012,lo:u=>mix(5200,320,Math.pow(u,.45)),v:1.15*w});air(E,{t:.02,d:T-.03,k:.30*w,a:.05,brown:1,lo:u=>mix(1100,170,Math.pow(u,.5)),v:.34*w});air(E,{t:.05,d:T-.06,k:.24,a:.09,bp:u=>mix(1500,420,u),q:.4,v:.13})}
  const m=B(T);clack(m,.030,.06,{c:.9});for(const E of[L,Q]){add(E,C);add(E,m);warm(E,.55);tame(E,10500,1);thin(E,22)}return norm([L,Q],.95)},
 // automatic fire: short and hard, so a burst stays a string of separate punches. o: which gun
 shotA(k,o){const c={kr5:[.80,1.22,1.05,.50],vz9:[.55,1.42,.80,.38],sk7:[1.02,1.0,.92,.56],hr8:[1.22,.90,1.0,.66],lm6:[.92,1.10,.98,.52],as12:[1.75,.70,.72,.80],rf:[.85,1.12,.85,.55],mg:[1.0,1.0,.85,.55],sn:[1.35,.84,.95,.9]}[o]||[1,1,1,.5],[w,p,h,T]=c,L=B(T),Q=B(T),C=B(T),pf=r(.95,1.05)*p;
  air(C,{d:.008,k:.0009,a:.0002,hi:1100,lo:9000*h,v:1.3*h});air(C,{d:.07,k:.011+.004*w,a:.0005,bp:u=>mix(2900*h,760,Math.sqrt(u)),q:.45,v:2.1});low(C,{d:.13,f0:205*pf,f1:62*pf,g:.014,k:.026+.012*w,v:1.05*w,dr:2.4,a:.001});low(C,{t:.003,d:Math.min(.3,T-.02),f0:84*pf,f1:42*pf,g:.05,k:.05*w,v:.38*w,a:.004});warm(C,1.4);
  for(const E of[L,Q]){air(E,{d:Math.min(.26,T-.02),k:.038+.022*w,a:.001,lo:u=>mix(5000*h,380,Math.pow(u,.45)),v:.95*w});air(E,{t:.012,d:T-.03,k:.10+.05*w,a:.02,lo:u=>mix(1500,240,Math.pow(u,.5)),v:.26})}
  const m=B(T);clack(m,.018,.13,{c:1.05});for(const E of[L,Q]){add(E,C);add(E,m);warm(E,.6);tame(E,10000,1);thin(E,26)}return norm([L,Q],.95)},
 shotS(k){const T=.75,L=B(T),Q=B(T),C=B(T);low(C,{d:.16,f0:170,f1:52,g:.02,k:.040,v:1.1,a:.0015,dr:1.3});air(C,{d:.05,k:.008,a:.0008,bp:u=>mix(1500,600,u),q:.6,v:1.0});clack(C,.004,.30,{c:.9});for(const E of[L,Q]){air(E,{d:.36,k:.055,a:.004,lo:u=>mix(2600,300,Math.sqrt(u)),v:.75});air(E,{t:.012,d:.6,k:.12,a:.03,bp:u=>mix(1100,480,u),q:.5,v:.12});add(E,C);tame(E,6200,1);thin(E,25)}return norm([L,Q],.9)},
 // someone else's rifle: snap is added separately by distance
 far(){const T=1.5,b=B(T);air(b,{d:.16,k:.030,a:.0015,lo:u=>mix(4200,500,Math.sqrt(u)),v:1.3});low(b,{d:.36,f0:150,f1:50,g:.03,k:.085,v:1.0,a:.003,dr:1.3});air(b,{t:.01,d:1.4,k:.28,a:.03,brown:1,lo:u=>mix(700,150,Math.sqrt(u)),v:.7});return norm(tame(b,6000,1),.9)},
 // ---- working the action ----
 lift(){const b=B(.16);slide(b,0,.040,.12,2300,2900);clack(b,.026,.70,{c:1.15,w:.6});clack(b,.052,.34,{c:1.4,w:.2});return norm(tame(b,8800,1),.74)},
 pull(){const b=B(.30);slide(b,0,.150,.46,1500,2600,{g:96});clack(b,.142,1.0,{c:.92,w:1.1});clack(b,.166,.30,{c:1.25,w:.3});return norm(tame(b,8400,1),.88)},
 push(){const b=B(.30);slide(b,0,.155,.44,2500,1500,{g:90});clack(b,.078,.16,{c:1.35,w:.2});clack(b,.156,1.15,{c:1.0,w:.9});return norm(tame(b,8400,1),.84)},
 close(){const b=B(.20);slide(b,0,.040,.12,2500,2000);clack(b,.022,.46,{c:1.2,w:.4});clack(b,.046,1.0,{c:.84,w:1.35});return norm(tame(b,8000,1),.92)},
 dry(){const b=B(.10);clack(b,.003,.8,{c:1.25,w:.3});return norm(tame(b,8800,1),.55)},
 // ---- magazine ----
 release(){const b=B(.10);clack(b,.001,.40,{c:1.3,w:.2});clack(b,.028,.75,{c:1.0,w:.5});return norm(tame(b,8600,1),.6)},
 magout(){const b=B(.32);clack(b,.001,.42,{c:1.1,w:.4});slide(b,.010,.13,.42,1000,2000,{g:64});clack(b,.134,.62,{c:.86,w:.8});cloth(b,.10,.20,.14);return norm(tame(b,8000,1),.82)},
 magin(){const b=B(.26);clack(b,.0,.30,{c:1.15,w:.4});slide(b,.010,.092,.40,1800,1050,{g:70});clack(b,.108,1.0,{c:.88,w:1.3});clack(b,.121,.42,{c:1.2,w:.3});thud(b,.108,.62,480,.055);return norm(tame(b,8200,1),.95)},
 slap(){const b=B(.20);thud(b,.0,1.0,620,.07);air(b,{d:.030,k:.0050,a:.0006,bp:1500,q:.5,v:.75});clack(b,.007,.55,{c:.92,w:.7});return norm(tame(b,7600,1),.92)},
 tug(){const b=B(.16);clack(b,.0,.42,{c:.95,w:.6});cloth(b,0,.14,.14);return norm(tame(b,7800,1),.45)},
 rounds(){const b=B(.22);for(let i=0;i<5;i++)clack(b,.006+i*.026+r(0,.014),.30*r(.5,1),{c:r(1.35,1.7),w:.12});return norm(tame(b,8800,1),.32)},
 pouch(){const b=B(.50);cloth(b,0,.38,.5,{f:760});for(let i=0;i<26;i++)air(b,{t:.05+i*.0062+r(0,.003),d:.012,k:.002,bp:r(1800,3400),q:1,v:.16*Math.sin(i/26*Math.PI)});cloth(b,.22,.26,.38,{f:1100});clack(b,.30,.16,{c:.9,w:.4});return norm(tame(b,6200,1),.52)},
 spin(){const b=B(.50);for(let i=0;i<3;i++)air(b,{t:.03+i*.13,d:.19,bp:u=>mix(700,1300-i*90,Math.sin(Math.PI*u)),q:.6,v:.42-.08*i,env:u=>Math.pow(Math.sin(Math.PI*u),2)});return norm(tame(b,5200,1),.40)},
 grab(){const b=B(.20);thud(b,0,.75,640,.05);air(b,{d:.025,k:.0045,a:.0006,bp:1500,q:.55,v:.5});clack(b,.005,.42,{c:1.0,w:.5});cloth(b,0,.16,.12);return norm(tame(b,7400,1),.66)},
 // an empty magazine on the ground
 magdrop(k,o){const h=o==='hard',b=B(.62);let t=0,v=1;for(let i=0;i<(h?4:2);i++){clack(b,t,(h?.62:.24)*v,{c:r(.75,1),w:1});thud(b,t,(h?.40:.70)*v,h?700:380,.06);if(!h)air(b,{t,d:.09,k:.016,bp:1500,q:.45,v:.28*v});t+=(h?.15:.12)*Math.pow(.66,i)+r(0,.02);v*=.46}return norm(tame(b,h?7600:4000,1),.5)},
 // a spent case
 casing(k,o){const[g,z]=o.split('.'),h=g==='hard',fk={r308:1,r338:.88,r50:.74}[z]||1,b=B(h?.55:.26);let t=0,v=1;for(let i=0;i<(h?5:2);i++){clack(b,t,.55*v*(h?1:.5),{c:1.55*fk*r(.94,1.06),w:.12});ring(b,t,.10*v*(h?1:.25),BRASS,{f:fk*r(.94,1.06),k:h?.20:.07});if(!h)thud(b,t,.22*v,420,.04);t+=(h?.16:.10)*Math.pow(.62,i)*r(.9,1.1);v*=.58}return norm(tame(b,h?8600:5200,1),h?.34:.18)},
 // ---- handling ----
 scopein(){const b=B(.34);cloth(b,0,.30,.55,{f:820});clack(b,.17,.10,{c:.9,w:.6});return norm(tame(b,4600,1),.40)},
 scopeout(){const b=B(.32);cloth(b,0,.28,.5,{f:640});return norm(tame(b,3800,1),.32)},
 raise(){const b=B(.62);cloth(b,0,.42,.5,{f:760});clack(b,.12,.12,{c:1.1,w:.4});cloth(b,.24,.34,.38,{f:980});thud(b,.40,.26,420,.06);clack(b,.40,.12,{c:.85,w:.5});return norm(tame(b,5200,1),.48)},
 stance(){const b=B(.62);cloth(b,0,.5,.55,{f:620});cloth(b,.12,.42,.32,{f:1200});thud(b,.34,.45,300,.10);return norm(tame(b,4200,1),.46)},
 dial(){const b=B(.09);click(b,.001,.6,{f:1.5,b:.25,n:4600});click(b,.013,.22,{f:1.9,b:.1});return norm(tame(b,10000,1),.42)},
 zoom(){const b=B(.10);air(b,{d:.06,bp:1500,q:.8,v:.10,env:u=>Math.sin(Math.PI*u)});click(b,.012,.35,{f:1.2,b:.5});return norm(tame(b,7000,1),.30)},
 beep(){const b=B(.20);for(const[t,g]of[[0,1],[.075,.8]])low(b,{t,d:.055,f0:1760,k:.05,a:.004,v:g});return norm(tame(b,3600,1),.22)},
 // ---- the world being hit ----
 dirt(){const b=B(.5);thump(b,0,1,135,52,.15);air(b,{d:.22,k:.038,a:.001,lo:u=>mix(2600,420,u),v:.65});for(let i=0;i<14;i++)air(b,{t:.05+R()*.32,d:.022,k:.005,bp:r(700,1900),q:1,v:.13*r(.3,1)});return norm(b,.85)},
 grass(){const b=S.dirt();cloth(b,.01,.20,.25,{f:1700,lo:4200});return norm(b,.8)},
 sand(){const b=B(.55);thump(b,0,.8,110,48,.15);air(b,{d:.42,k:.085,a:.004,bp:u=>mix(2300,1200,u),q:.45,v:.6});return norm(tame(b,5200,1),.75)},
 snow(){const b=B(.5);thump(b,0,.95,105,46,.17);air(b,{d:.30,k:.055,a:.004,lo:u=>mix(1900,480,u),v:.6});return norm(tame(b,3000,1),.7)},
 wood(){const b=B(.36);ring(b,0,.9,[[196,1,.045],[342,.9,.034],[617,.7,.022],[1090,.45,.013],[1870,.2,.008]],{f:r(.9,1.15)});air(b,{d:.05,k:.007,bp:1600,q:.5,v:.7});for(let i=0;i<6;i++)air(b,{t:.015+R()*.12,d:.010,k:.002,bp:r(1400,3200),q:1.2,v:.22});thump(b,0,.4,170,80,.1);return norm(b,.85)},
 concrete(){const b=B(.55);air(b,{d:.05,k:.006,a:.0004,bp:2700,q:.5,v:1.1});thump(b,0,.62,220,85,.10);ring(b,0,.20,[[910,1,.012],[1730,.8,.009],[2950,.5,.007]]);for(let i=0;i<16;i++)air(b,{t:.05+R()*.38,d:.012,k:.0025,bp:r(1700,4200),q:1.4,v:.13*r(.3,1)});air(b,{t:.01,d:.35,k:.07,lo:1600,v:.12});return norm(tame(b,8500,1),.85)},
 metal(){const b=B(.95),g=r(.86,1.2);ring(b,0,.6,[[412,.7,.16],[873,1,.20],[1391,.75,.15],[2107,.55,.11],[3260,.35,.07],[4890,.16,.04]],{f:g});air(b,{d:.02,k:.003,bp:3300,q:.6,v:.8});thump(b,0,.45,190,90,.09);return norm(tame(b,8200,1),.85)},
 // a hanging steel plate: rings like a bell and beats slowly
 plate(){const b=B(2.2),g=r(.97,1.03);const m=[[523,.8,.62],[526.5,.5,.58],[1208,1,.55],[1212,.6,.50],[2187,.6,.34],[3391,.32,.20],[4830,.14,.12]];ring(b,0,.5,m,{f:g});air(b,{d:.018,k:.0025,bp:3000,q:.6,v:.55});thump(b,0,.42,210,95,.10);return norm(tame(b,7600,1),.85)},
 glass(){const b=B(.95);air(b,{d:.03,k:.005,bp:4200,q:.6,v:.7});for(let i=0;i<26;i++){const t=Math.pow(R(),1.8)*.6;ring(b,t,.20*r(.3,1)*(1-t),[[r(2400,5200),1,r(.03,.09)],[r(5200,8200),.5,r(.02,.05)]])}return norm(tame(b,8200,1),.7)},
 water(){const b=B(.75);low(b,{d:.10,f0:420,f1:130,k:.03,g:.02,v:.7,a:.002});air(b,{d:.6,k:.13,a:.006,bp:u=>mix(1500,620,u),q:.5,v:.55});for(let i=0;i<9;i++){const f0=r(420,1100);low(b,{t:.10+R()*.45,d:.05,f0,f1:f0*1.5,g:.03,k:.014,v:.16*r(.4,1),a:.002})}return norm(tame(b,5600,1),.7)},
 // a round striking someone in kit: a dull, heavy slap
 body(){const b=B(.26);thud(b,0,1.0,600,.075);air(b,{d:.034,k:.0060,a:.0005,bp:1550,q:.5,v:.95});air(b,{t:.004,d:.07,k:.014,a:.003,bp:u=>mix(1000,520,u),q:.6,v:.55});for(let i=0;i<9;i++)air(b,{t:.014+Math.pow(R(),1.4)*.085,d:.018,k:.0042,bp:r(650,1900),q:1.1,v:.30*r(.3,1)});cloth(b,.01,.12,.14);return norm(tame(b,5200,1),.92)},
 // bone: a hard, dry crack with a wet scatter behind it
 skull(){const b=B(.32);clack(b,0,1.0,{c:.86,w:1.5});air(b,{d:.026,k:.0046,a:.0003,bp:2700,q:.5,v:.9});thud(b,.002,.85,700,.065);for(let i=0;i<16;i++)air(b,{t:.016+Math.pow(R(),1.5)*.16,d:.014,k:.0032,bp:r(900,3000),q:1.2,v:.30*r(.3,1)});return norm(tame(b,7200,1),.92)},
 helmet(){const b=B(.16);clack(b,0,.8,{c:.62,w:1.3});clack(b,.022,.30,{c:.8,w:.6});thud(b,0,.4,520,.05);return norm(tame(b,5600,1),.7)},
 // a body going down, with everything he carries
 fall(k,o){const h=o==='hard',s=o==='snow',b=B(.85);thump(b,.0,.62,120,52,.17);thump(b,.075+r(0,.03),1.0,98,40,.26);cloth(b,0,.42,.45,{f:h?800:620});air(b,{t:.07,d:.40,k:.075,a:.006,lo:u=>mix(h?1500:s?1300:1900,260,u),v:s?.6:.42});for(let i=0;i<5;i++)ring(b,.06+R()*.26,.07*r(.4,1)*(s?.6:1),MAGM,{f:r(1.1,1.9),k:.6});thump(b,.30+r(0,.05),.28,120,64,.10);return norm(tame(b,h?4600:3400,1),.9)},
 knees(k,o){const b=B(.42);thump(b,0,.8,130,60,.13);thump(b,.055,.55,120,58,.12);cloth(b,0,.3,.32);air(b,{d:.12,k:.022,lo:1600,v:.3});return norm(tame(b,3600,1),.6)},
 gunfall(k,o){const h=o==='hard',b=B(.75);let t=0,v=1;for(let i=0;i<(h?4:3);i++){clack(b,t,(h?.70:.34)*v,{c:r(.7,.95),w:1.2});thud(b,t,.60*v,h?600:360,.07);t+=(h?.16:.13)*Math.pow(.7,i)+r(0,.03);v*=.52}return norm(tame(b,h?6800:3800,1),.62)},
 // ---- bullets close by ----
 crack(){const b=B(.30);air(b,{d:.010,k:.0012,a:.0002,hi:1100,lo:9000,v:1.5});air(b,{t:.0015,d:.07,k:.011,bp:u=>mix(3200,1000,u),q:.6,v:.8});air(b,{t:.004,d:.24,k:.05,bp:u=>mix(1500,500,u),q:.6,v:.16});return norm(tame(b,9000,1),.9)},
 whiz(){const b=B(.42);air(b,{d:.40,bp:u=>mix(2500,620,st(.2,.8,u)),q:4.5,v:.8,env:u=>Math.exp(-Math.pow((u-.42)/.17,2))});return norm(tame(b,5000,1),.5)},
 ric(){const b=B(.95),f0=r(1500,2300),wb=r(17,26);let p=0,y=0;const n=N(.9);for(let i=0;i<n;i++){const u=i/n,t=i/SR,fr=f0*(1.25-.72*st(0,1,u))*(1+.030*Math.sin(t*TAU*wb));p+=TAU*fr/SR;y+=((R()*2-1)-y)*.25;b[i]+=(Math.sin(p)*.42+Math.sin(p*2.01)*.10+y*Math.sin(p)*.5)*Math.min(1,t/.006)*Math.exp(-t*4.4)}click(b,0,.5,{f:1.2,b:.3});return norm(tame(b,5200,1),.6)},
 // ---- your own body ----
 step(k,o){const b=B(.34),h=.032;if(o==='snow'){for(let i=0;i<34;i++)air(b,{t:Math.pow(R(),1.3)*.17,d:.016,k:.004,bp:r(1100,3000),q:1.2,v:.34*r(.3,1)});thump(b,0,.5,95,50,.10)}else if(o==='hard'){thump(b,0,.7,155,80,.06);air(b,{d:.025,k:.004,bp:1500,q:.6,v:.6});air(b,{t:.055,d:.05,k:.010,bp:1900,q:.6,v:.22});cloth(b,0,.2,.10)}else if(o==='sand'){thump(b,0,.4,92,50,.10);air(b,{d:.24,bp:u=>mix(2100,1200,u),q:.5,v:.42,env:u=>Math.pow(Math.sin(Math.PI*Math.sqrt(u)),1.4)})}else if(o==='gravel'){thump(b,0,.5,115,60,.08);for(let i=0;i<24;i++)air(b,{t:Math.pow(R(),1.4)*.16,d:.012,k:.0028,bp:r(1500,4200),q:1.6,v:.34*r(.25,1)})}else{thump(b,0,.7,105,55,.09);air(b,{d:.22,bp:u=>mix(2500,1500,u),q:.5,v:.30,env:u=>Math.pow(Math.sin(Math.PI*Math.sqrt(u)),1.6)});cloth(b,.02,.2,.10)}return norm(tame(b,o==='gravel'?6500:5000,1),.6)},
 heart(){const b=B(.55);low(b,{d:.17,f0:78,f1:42,g:.03,k:.045,v:1,a:.010});low(b,{t:.19,d:.15,f0:70,f1:40,g:.03,k:.036,v:.68,a:.010});return norm(b,.9)},
 inhale(){const b=B(1.0);for(const[g,q,v]of[[620,2.2,.5],[1350,2.6,.42],[2600,1.6,.22]])air(b,{d:.95,bp:u=>g*(1+.22*u),q,v,env:u=>Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),1.6)});return norm(tame(b,4200,1),.5)},
 exhale(){const b=B(1.35);for(const[g,q,v]of[[480,1.8,.6],[1050,2.4,.34],[2100,1.4,.14]])air(b,{d:1.3,bp:u=>g*(1.12-.30*u),q,v,env:u=>Math.pow(Math.sin(Math.PI*Math.pow(u,.45)),1.7)});return norm(tame(b,3400,1),.5)},
 hurt(){const b=B(.9);thump(b,0,1,170,44,.30);air(b,{d:.09,k:.016,bp:u=>mix(900,380,u),q:.5,v:.8});low(b,{t:.01,d:.8,f0:58,f1:34,k:.20,v:.6});return norm(tame(b,2800,1),.95)},
 tinnitus(){const b=B(3.2);for(const[g,v]of[[3620,1],[3655,.6]])low(b,{d:3.15,f0:g,k:.85,a:.12,v});return norm(b,.5)},
 collapse(){const b=B(1.7);cloth(b,0,.6,.42,{f:620});thump(b,.50,.8,120,48,.22);ring(b,.42,.22,MAGM,{f:.9,k:1.2});click(b,.42,.34,{f:.8});thump(b,.74,1,92,36,.34);cloth(b,.66,.5,.4,{f:520});ring(b,.95,.10,MAGM,{f:1.1});return norm(tame(b,3600,1),.95)},
 // ---- big things ----
 boom(){const T=3.4,L=B(T),Q=B(T),C=B(T);low(C,{d:.9,f0:120,f1:28,g:.09,k:.24,v:1.6,a:.003,dr:2});air(C,{d:.08,k:.014,bp:1300,q:.4,v:1.3});warm(C,1.2);for(const E of[L,Q]){air(E,{d:1.2,k:.20,a:.002,lo:u=>mix(3600,180,Math.pow(u,.4)),v:1.2});air(E,{t:.02,d:3.3,k:.75,a:.08,brown:1,lo:u=>mix(620,90,Math.sqrt(u)),v:1.15});for(let i=0;i<22;i++)air(E,{t:.35+R()*1.6,d:.03,k:.007,bp:r(500,1900),q:1,v:.10*r(.2,1)});add(E,C);warm(E,.7)}return norm([L,Q],.95)},
 thunder(){const T=6,L=B(T),Q=B(T);const hits=[...Array(8)].map(()=>[Math.pow(R(),1.3)*2.6,r(.4,1),r(220,620)]);for(const E of[L,Q]){for(const[t,v,g]of hits)air(E,{t:t+r(0,.03),d:Math.min(2.6,T-t-.1),k:.55,a:.05,brown:1,lo:u=>mix(g,60,Math.sqrt(u)),v});air(E,{d:5.9,brown:1,lo:120,v:.7,env:u=>Math.pow(1-u,1.6)*st(0,.08,u)})}return norm([L,Q],.95)},
 // ---- slow motion ----
 slowin(){const T=1.1,L=B(T),Q=B(T);for(const E of[L,Q])air(E,{d:1.05,bp:u=>mix(1900,240,Math.pow(u,.5)),q:.7,v:.7,env:u=>st(0,.10,u)*Math.pow(1-u,1.8)});return norm([L,Q],.55)},
 slowhit(){const T=.7,L=B(T),Q=B(T),C=B(T);air(C,{d:.20,k:.045,a:.003,lo:200,hi:45,v:1.4});thud(C,0,.8,460,.09);air(C,{d:.10,k:.018,bp:u=>mix(1000,420,u),q:.5,v:1.0});for(const E of[L,Q]){air(E,{d:.6,k:.10,a:.006,lo:u=>mix(1500,260,Math.sqrt(u)),v:.6});add(E,C)}return norm([L,Q],.85)},
 slowout(){const T=.8,L=B(T),Q=B(T);for(const E of[L,Q])air(E,{d:.78,bp:u=>mix(260,1700,u*u),q:.8,v:.6,env:u=>Math.pow(u,1.6)*st(1,.86,u)});return norm([L,Q],.4)},
 // the round in flight, a loop: spinning air
 flight(){const T=2,n=N(T),L=B(T),Q=B(T);const m=N(.25);for(const E of[L,Q]){const x=B(T+.25);air(x,{d:T+.25,bp:760,q:.9,v:.7,env:()=>1});air(x,{d:T+.25,bp:2100,q:1.6,v:.22,env:()=>1});for(let i=0;i<n;i++){const k=i<m?i/m:1;E[i]=x[i]*Math.sqrt(k)+(i<m?x[n+i]*Math.sqrt(1-k):0)}}for(let i=0;i<n;i++){const a=i/SR*TAU*16;L[i]*=.72+.28*Math.sin(a);Q[i]*=.72+.28*Math.sin(a+1.4)}return[L,Q]},
 // your shot landed: two small dry ticks, no note
 // your kill, felt more than heard: weight, a crisp double snap, a breath of air. A head shot snaps harder and scatters
 kill(k,o){const h=o==='head',b=B(.44);air(b,{d:.13,k:.030,a:.002,lo:210,hi:45,v:1.3});thud(b,0,1.0,h?620:520,.085);clack(b,.001,.95,{c:h?1.2:1.0,w:1.0});if(h)clack(b,.016,.70,{c:1.5,w:.4});clack(b,.060,h?.90:.66,{c:h?1.5:1.3,w:.5});air(b,{t:.062,d:.30,k:.060,a:.006,bp:u=>mix(4300,2300,u),q:.5,v:h?.20:.13});if(h)for(let i=0;i<12;i++)air(b,{t:.075+Math.pow(R(),1.3)*.17,d:.009,k:.0020,bp:r(3400,6400),q:1.2,v:.24*r(.3,1)});return norm(tame(b,8200,1),.85)},
 // a hit that did not finish him: one light tick
 hitm(){const b=B(.07);clack(b,.001,.6,{c:1.25,w:.35});return norm(tame(b,7600,1),.45)},
 // ---- soft tones ----
 bell(k,o){const F={ok:[523.25,783.99],kill:[392,587.33],head:[587.33,880],no:[233.08,174.61]}[o],T=1.3,b=B(T);F.forEach((g,i)=>{const t=i*.075;low(b,{t,d:1.15-t,f0:g,k:.24,a:.005,v:.6-i*.1});low(b,{t,d:.6,f0:g*2,k:.10,a:.004,v:.16});low(b,{t,d:.3,f0:g*4.02,k:.035,a:.002,v:.06})});if(o==='kill'||o==='head')thump(b,0,.55,130,62,.14);if(o==='head')ring(b,.004,.10,[[2350,1,.05],[3520,.5,.04]]);return norm(tame(b,4200,1),.4)},
 tap(){const b=B(.12);low(b,{d:.10,f0:240,f1:150,k:.020,v:.8,a:.002});air(b,{d:.02,k:.003,bp:1500,q:.7,v:.3});return norm(tame(b,3800,1),.4)},
 ui(k,o){const b=B(.22);if(o==='over'){low(b,{d:.06,f0:620,f1:700,k:.014,v:1,a:.004});return norm(b,.10)}low(b,{d:.16,f0:330,f1:220,g:.02,k:.030,v:.9,a:.002});low(b,{d:.14,f0:880,k:.022,v:.22,a:.002});air(b,{d:.02,k:.0025,bp:2200,q:.7,v:.35});return norm(tame(b,4600,1),.34)},
 go(){const T=1.8,L=B(T),Q=B(T),C=B(T);low(C,{t:.30,d:1.4,f0:110,f1:41,g:.10,k:.36,v:1.1,a:.006});click(C,.30,.35,{f:.8,bk:1.6});for(const E of[L,Q]){air(E,{d:.34,bp:u=>mix(300,1500,u),q:.7,v:.34,env:u=>u*u*st(1,.92,u)});air(E,{t:.30,d:1.4,k:.30,lo:u=>mix(1500,160,Math.sqrt(u)),v:.34});add(E,C)}return norm([L,Q],.6)},
 // mission won: a slow warm chord. Lost: it sinks.
 win(){const T=5,L=B(T),Q=B(T);[[130.81,0,1],[196,.05,.8],[261.63,.16,.75],[329.63,.30,.62],[392,.46,.55],[587.33,.66,.36]].forEach(([g,t,v],i)=>{for(const[E,dt,p]of[[L,-.6,i%2?.7:1],[Q,.6,i%2?1:.7]]){low(E,{t,d:T-t-.05,f0:g+dt*.5,k:1.15,a:.10+.03*i,v:v*p});low(E,{t,d:T-t-.05,f0:g*2+dt,k:.6,a:.06,v:v*p*.22});low(E,{t,d:2,f0:g*3,k:.28,a:.03,v:v*p*.08})}});return norm([L,Q],.5)},
 lose(){const T=4,L=B(T),Q=B(T);[[110,0,1],[130.81,.04,.7],[164.81,.10,.5]].forEach(([g,t,v])=>{for(const[E,dt]of[[L,-.5],[Q,.5]]){low(E,{t,d:T-t-.05,f0:(g+dt)*1.0,f1:(g+dt)*.89,g:1.1,k:1.0,a:.14,v});low(E,{t,d:T-t-.05,f0:g*2+dt,f1:g*1.78+dt,g:1.1,k:.5,a:.10,v:v*.2})}});return norm([L,Q],.45)},
 whoosh(){const T=.7,L=B(T),Q=B(T);for(const[E,s]of[[L,0],[Q,.10]])air(E,{t:s*.4,d:.6,bp:u=>mix(420,1500,Math.sin(Math.PI*u)),q:.8,v:.6,env:u=>Math.pow(Math.sin(Math.PI*u),1.8)});return norm([L,Q],.4)},
 radio(){const b=B(.95);click(b,0,.3,{f:1.6,b:.2});air(b,{t:.02,d:.85,bp:1700,q:1.4,v:.10,env:u=>st(0,.04,u)*st(1,.95,u)});let p=0;for(let i=0;i<5;i++){const t0=.10+i*.135,g=r(120,175),n=N(.10);for(let j=0;j<n;j++){const e=Math.sin(Math.PI*j/n);p+=TAU*g/SR;let x=0;for(let h=3;h<14;h++)x+=Math.sin(p*h)/h*Math.exp(-Math.pow((g*h-(700+i*170))/420,2));b[N(t0)+j]+=x*e*.8}}click(b,.88,.3,{f:1.5,b:.2});thin(b,500);return norm(tame(b,3200,1),.32)},
 // ---- wildlife ----
 bird(k){const b=B(1.5);const ty=k%6;let p=0;const note=(t,d,f0,f1,v,tr=0)=>{const s=N(t),n=N(d);for(let i=0;i<n&&s+i<b.length;i++){const u=i/n,fr=mix(f0,f1,u)*(1+tr*Math.sin(i/SR*TAU*34));p+=TAU*fr/SR;b[s+i]+=Math.sin(p)*Math.pow(Math.sin(Math.PI*u),1.3)*v}};const g=r(.9,1.12);if(ty===0)for(let i=0;i<4;i++)note(i*.17,.10,3300*g,2700*g,.6);else if(ty===1){note(0,.28,2500*g,2650*g,.6);note(.36,.34,2050*g,2010*g,.5)}else if(ty===2)for(let i=0;i<9;i++)note(i*.075,.05,(3600+i*70)*g,(3000+i*50)*g,.4);else if(ty===3){note(0,.16,2900*g,3700*g,.5);note(.20,.12,3400*g,2600*g,.5);note(.36,.30,2800*g,2900*g,.45,.05)}else if(ty===4)for(let i=0;i<3;i++){note(i*.30,.09,2200*g,2900*g,.5);note(i*.30+.11,.12,2900*g,2400*g,.45)}else note(0,.7,3100*g,2800*g,.4,.07);return norm(tame(b,6500,1),.4)},
 crow(){const b=B(1.4);let y=0;for(let c=0;c<3;c++){let p=0;const s=N(c*.42),n=N(.24);for(let i=0;i<n;i++){const u=i/n;p+=TAU*mix(560,470,u)/SR;let x=0;for(let h=1;h<9;h++)x+=Math.sin(p*h+Math.sin(p*.5)*.8)/Math.sqrt(h)*Math.exp(-Math.pow((h*520-1500)/1100,2));y+=((R()*2-1)-y)*.4;b[s+i]+=(x*.4+y*.18)*Math.pow(Math.sin(Math.PI*u),.7)}}return norm(tame(b,3000,1),.35)},
 owl(){const b=B(2.4);for(const[t,d,v]of[[0,.35,.8],[.62,.18,.5],[.88,.18,.5],[1.20,.75,1]])low(b,{t,d,f0:392,f1:372,g:d*.5,k:d*.8,a:.07,v});return norm(tame(b,1200,1),.35)},
 // ---- loops: two slightly different ears, joined end to end without a seam ----
 loop(k,o){const T=o==='cricket'?4:6,n=N(T),m=N(.6);const one=()=>{const x=B(T+.6);const D=T+.6;if(o==='wind'){air(x,{d:D,brown:1,bp:310,q:.6,v:1,env:()=>1});air(x,{d:D,bp:560,q:.7,v:.10,env:()=>1})}else if(o==='leaves')air(x,{d:D,bp:2400,q:.45,lo:5200,v:.5,env:(u,t)=>.6+.4*Math.sin(t*1.9+1)*Math.sin(t*.7)});else if(o==='whistle'){air(x,{d:D,bp:900,q:11,v:1.2,env:()=>1});air(x,{d:D,bp:1340,q:14,v:.5,env:()=>1})}else if(o==='rain'){air(x,{d:D,bp:3300,q:.35,lo:7500,v:.30,env:()=>1});air(x,{d:D,brown:1,lo:700,v:.55,env:()=>1});for(let i=0;i<420;i++)air(x,{t:R()*(D-.02),d:.012,k:.0025,bp:r(1400,4200),q:1.4,v:.16*r(.2,1)})}else if(o==='water'){air(x,{d:D,brown:1,bp:420,q:.5,v:.8,env:(u,t)=>.55+.45*Math.sin(t*TAU/3.0)});air(x,{d:D,bp:1500,q:.5,lo:3600,v:.14,env:(u,t)=>Math.pow(.5+.5*Math.sin(t*TAU/3.0-.9),2)});for(let i=0;i<22;i++){const g=r(380,900);low(x,{t:R()*(D-.1),d:.05,f0:g,f1:g*1.4,g:.03,k:.014,v:.05,a:.003})}}else if(o==='cricket'){for(const[g,q,s]of[[4150,2.1,0],[4420,1.7,.3],[3900,1.35,.12]]){let p=0;const am=r(.5,1);for(let i=0;i<x.length;i++){const t=i/SR,c=(t*q+s)%1,ch=c<.34?Math.pow(Math.sin(c/.34*Math.PI),.6)*Math.pow(.5+.5*Math.sin(t*TAU*62),2):0;p+=TAU*g/SR;if(ch)x[i]+=Math.sin(p)*ch*.22*am}}}else if(o==='train'){air(x,{d:D,brown:1,lo:260,v:.9,env:()=>1});air(x,{d:D,bp:900,q:.4,lo:2600,v:.16,env:(u,t)=>.7+.3*Math.sin(t*TAU*1.5)});for(let t=0;t<D-.3;t+=1.0)for(const[q,g]of[[0,1],[.13,.8],[.50,.55],[.62,.45]]){air(x,{t:t+q,d:.09,k:.018,bp:620,q:.7,lo:2400,v:.75*g});air(x,{t:t+q,d:.16,k:.05,brown:1,lo:320,v:1.3*g})}}
 else if(o==='rotor'){air(x,{d:D,brown:1,lo:420,v:.55,env:()=>1});air(x,{d:D,bp:1700,q:.4,lo:4200,v:.10,env:()=>1});for(let t=0;t<D-.1;t+=1/11){air(x,{t,d:.075,k:.026,brown:1,lo:520,v:1.25});air(x,{t:t+.004,d:.05,k:.012,bp:1200,q:.5,v:.18})}}
 else if(o==='motor'){air(x,{d:D,brown:1,lo:520,v:.8,env:()=>1});for(let t=0;t<D-.06;t+=1/27)air(x,{t:t+r(-.002,.002),d:.034,k:.011,brown:1,lo:900,v:r(.7,1)});air(x,{d:D,bp:1500,q:.4,lo:3600,v:.10,env:()=>1})}
 else if(o==='room')air(x,{d:D,brown:1,lo:170,v:1,env:()=>1});const y=B(T);for(let i=0;i<n;i++){const c=i<m?i/m:1;y[i]=x[i]*Math.sqrt(c)+(i<m?x[n+i]*Math.sqrt(1-c):0)}return y};return norm([one(),one()],.8)},
 // ---- the space you are in. Early echoes off hillsides or walls, then a smooth dark tail ----
 space(k,o){const Y={open:[3.6,.85,2600,[[.19,.20],[.31,.15],[.47,.12],[.72,.09],[1.05,.05]],.045],street:[2.0,.42,4200,[[.032,.30],[.061,.26],[.094,.22],[.150,.18],[.235,.14],[.36,.09]],.010],snow:[2.0,.40,1500,[[.24,.09],[.50,.06]],.05],desert:[3.0,.70,1900,[[.36,.09],[.80,.07]],.09],water:[4.2,1.05,2300,[[.42,.10],[.95,.07]],.06]}[o],[T,k3,fc,E,pre]=Y;const mk=()=>{const b=B(T);air(b,{t:pre,d:T-pre-.01,a:.06,k:k3,lo:u=>mix(fc,fc*.22,Math.pow(u,.6)),v:.5});for(const[t,v]of E){const tt=t*r(.94,1.06);air(b,{t:tt,d:.12,a:.010,k:.030,lo:fc*.9,v:v*2.2})}return thin(b,60)};return norm([mk(),mk()],.5)}
};
// ease the deepest lows down and let the middle speak, so it carries on small speakers too: [cut, drive, peak]
const TILT={shot:[.62,2.4,.95],shotA:[.58,2.1,.92],shotS:[.55,1.5,.85],far:[.5,1.6],body:[.45,1.7,.92],dirt:[.62,1.8,.85],grass:[.62,1.8,.8],sand:[.6,1.6,.75],snow:[.55,1.6,.7],fall:[.62,2.0,.9],knees:[.6,1.6,.6],step:[.66,1.4,.6],boom:[.45,1.9,.95],collapse:[.5,1.6],hurt:[.5,1.8],go:[.45,1.4,.6],slowhit:[.45,1.5,.85],thunder:[.35,1.5],gunfall:[.3,1.3,.62]};
const shelf=(b,k)=>{const a=1-Math.exp(-TAU*230/SR);let y=0,z=0;for(let i=0;i<b.length;i++){y+=(b[i]-y)*a;z+=(y-z)*a;b[i]-=z*k}return b};
export function make(name,v=0,o){seed(name.length*7919+name.charCodeAt(0)*131+(name.charCodeAt(name.length-1)||0)*17+v*104729+(o?[...String(o)].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7):0));const b=S[name](v,o),L=Array.isArray(b)?b:[b],t=TILT[name];if(t){for(const c of L){shelf(c,t[0]);warm(c,t[1])}norm(L,t[2]||.9)}return L}
export const names=Object.keys(S);
