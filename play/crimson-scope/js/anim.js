// Acted movements: keyframed clips laid over a pose. Used for deaths, reloads and idle habits.
// A pose is the flat list described in soldier.js. A key names only what changes; the rest carries on from the key before.
import {clamp,lerp} from './util.js';
export const CH={hip:[0,3],hr:[3,3],ch:[6,3],hd:[9,3],gp:[12,3],gr:[15,3],fl:[18,5],fr:[23,5],lg:[28,1],lh:[29,3],rg:[32,1],rh:[33,3]};
const EASE={s:u=>u*u*(3-2*u),g:u=>u*u,o:u=>1-(1-u)*(1-u),l:u=>u,h:u=>Math.pow(u,1.45)};
// swap left and right
export function mirror(k){const o={...k};const m=(a,i)=>{const b=a.slice();for(const j of i)b[j]=-b[j];return b};
 if(k.hip)o.hip=m(k.hip,[0]);for(const n of['hr','ch','hd'])if(k[n])o[n]=m(k[n],[1,2]);
 delete o.fl;delete o.fr;delete o.lh;delete o.rh;if(k.fl)o.fr=m(k.fl,[0,4]);if(k.fr)o.fl=m(k.fr,[0,4]);if(k.lh)o.rh=m(k.lh,[0]);if(k.rh)o.lh=m(k.rh,[0]);
 if(k.lg!==undefined||k.rg!==undefined){delete o.lg;delete o.rg;if(k.lg!==undefined)o.rg=k.lg;if(k.rg!==undefined)o.lg=k.rg}return o}
// Plays a clip from whatever pose the body was in. limp: how far the arms and neck have let go, 0 to 1
export class Player{
 constructor(clip,from,o={}){this.c=clip;this.k=o.mirror?clip.k.map(mirror):clip.k;this.base=from.slice();this.t=0;this.rate=o.rate||1;this.full=[];let p=from.slice(),l=0;
  for(const k of this.k){p=p.slice();for(const n in CH)if(k[n]!==undefined){const[i,c]=CH[n];const v=k[n];if(c===1)p[i]=v;else for(let j=0;j<c;j++)if(v[j]!==null&&v[j]!==undefined)p[i+j]=(k.add?this.base[i+j]:0)+v[j]}if(k.limp!==undefined)l=k.limp;this.full.push({t:k.t,e:EASE[k.e||'s'],p,l})}
  this.T=this.full[this.full.length-1].t;this.back=o.back?from.slice():null}
 step(dt,out){this.t+=dt*this.rate;const F=this.full,t=this.t;let i=0;while(i<F.length&&F[i].t<=t)i++;if(i>=F.length){const q=F[F.length-1];for(let j=0;j<out.length;j++)out[j]=q.p[j];this.limp=q.l;return true}
  const A=i?F[i-1]:{t:0,p:this.base,l:0},B=F[i],u=clamp((t-A.t)/(B.t-A.t)),e=B.e(u);for(let j=0;j<out.length;j++)out[j]=lerp(A.p[j],B.p[j],e);this.limp=lerp(A.l,B.l,u);return false}
}
// ---------------------------------------------------------------- deaths
// Written for someone facing +z, left hand on +x. gun: when the rifle leaves the hands. to: where the body ends up, for checking there is room.
const D={
 // the lights go out: legs fold, the body sinks straight down and tips over
 drop:{gun:.10,to:[-.6,-.4],k:[
  {t:.06,e:'o',hd:[-.22,.18,.10],ch:[-.05,.04,0],limp:.1},
  {t:.24,e:'g',hip:[.03,.72,-.05],hr:[.06,.10,.05],ch:[.26,.08,.08],hd:[.50,.05,.22],lg:0,rg:0,lh:[.20,-.42,.14],rh:[-.20,-.42,.12],limp:.8},
  {t:.47,e:'l',hip:[.06,.30,-.15],hr:[-.10,.30,.20],ch:[.40,.12,.16],hd:[.62,.05,.30],fl:[.15,.12,.10,.35,.35],fr:[-.13,.13,-.02,.45,-.1],limp:1},
  {t:.74,e:'l',hip:[.09,.16,-.22],hr:[-.45,.45,.72],ch:[.22,.16,.18],hd:[.36,.15,.30],fl:[.26,.11,.20,.2,.6],fr:[-.02,.10,.18,.1,.2]},
  {t:.92,e:'l',hip:[.10,.155,-.24],hr:[-.72,.55,1.22],ch:[.08,.22,.12],hd:[.08,.30,.16],fl:[.36,.13,.24,-.1,.7],fr:[.18,.08,.38,-.3,.4]}]},
 // same, but the weight is over the toes: knees first, then the face
 fold:{gun:.09,to:[.1,1.1],k:[
  {t:.06,e:'o',hd:[.30,-.10,.06],ch:[.06,0,0],limp:.1},
  {t:.24,e:'g',hip:[0,.72,.05],hr:[.14,.05,0],ch:[.24,.05,.03],hd:[.62,0,.05],lg:0,rg:0,lh:[.20,-.42,.14],rh:[-.20,-.42,.14],limp:.85},
  {t:.45,e:'l',hip:[.01,.45,.11],hr:[.10,.08,-.03],ch:[.34,.05,-.04],hd:[.72,0,-.08],fl:[.13,.13,-.24,1.0,.1],fr:[-.12,.13,-.29,1.1,-.1],limp:1},
  {t:.80,e:'g',hip:[.02,.24,.28],hr:[1.12,.16,-.10],ch:[.12,.10,-.06],hd:[.10,.45,0],fl:[.15,.10,-.36,1.35,.2],fr:[-.14,.10,-.42,1.35,-.2]},
  {t:.92,e:'l',hip:[.02,.15,.34],hr:[1.47,.20,-.08],ch:[-.02,.08,0],hd:[-.16,.95,.05],fl:[.20,.08,-.49,1.4,.45],fr:[-.17,.08,-.52,1.4,-.4]}]},
 // knocked off balance: one step back that does not hold, then flat on the back
 back:{gun:.34,to:[0,-1.7],k:[
  {t:.09,e:'o',hip:[0,.91,-.05],hr:[-.05,.04,0],ch:[-.12,.10,.03],hd:[.20,.05,0],limp:0},
  {t:.32,e:'s',hip:[-.02,.87,-.24],hr:[-.14,.10,.02],ch:[-.06,.08,-.03],hd:[.30,-.05,0],fr:[-.17,.09,-.46,.15,-.35],lg:0,lh:[.36,-.12,.28],rg:0,rh:[-.38,-.06,.24]},
  {t:.55,e:'g',hip:[-.01,.64,-.52],hr:[-.40,.10,.04],ch:[.12,.04,-.02],hd:[.45,0,0],fl:[.12,.12,.10,-.35,.2],lh:[.40,.02,.34],rh:[-.42,.05,.26],limp:.25},
  {t:.76,e:'l',hip:[0,.19,-.72],hr:[-.86,.08,.06],ch:[.28,.02,0],hd:[.46,0,.05],fl:[.15,.20,.12,-.7,.3],fr:[-.18,.10,-.36,-.1,-.35],limp:.7},
  {t:.94,e:'l',hip:[0,.135,-.78],hr:[-1.47,.06,.08],ch:[.02,.03,.02],hd:[-.14,.18,.05],fl:[.18,.17,.04,-1.0,.45],fr:[-.24,.11,-.30,-.25,-.5],limp:1},
  {t:1.16,e:'s',hd:[.02,.55,.08],fl:[.22,.08,.00,-1.25,.6],fr:[-.40,.10,-.22,-.6,-.9]}]},
 // hit in the stomach: folds around it, two small steps, knees, a moment upright, then over onto the side
 gut:{gun:.30,to:[-1.0,.2],k:[
  {t:.10,e:'o',hip:[0,.88,-.10],hr:[.16,.05,0],ch:[.34,.05,0],hd:[.10,0,0],limp:0},
  {t:.34,e:'s',hip:[.02,.82,-.06],hr:[.24,.10,.04],ch:[.52,.10,.05],hd:[.40,.05,0],lg:0,rg:0,lh:[.03,-.30,.15],rh:[-.05,-.33,.14],fl:[.13,.09,.20,0,.2]},
  {t:.66,e:'s',hip:[-.03,.78,.05],hr:[.26,-.06,-.04],ch:[.55,-.04,-.04],hd:[.45,.10,.05],fr:[-.13,.09,.14,0,-.3]},
  {t:1.02,e:'g',hip:[.00,.46,.10],hr:[.12,.02,.02],ch:[.52,0,.02],hd:[.52,0,0],fl:[.14,.13,-.24,1.1,.15],fr:[-.13,.13,-.27,1.15,-.1]},
  {t:1.44,e:'s',hip:[-.03,.44,.07],hr:[.16,.02,.10],ch:[.58,0,.12],hd:[.66,0,.12],limp:.15},
  {t:1.86,e:'g',hip:[-.17,.21,.10],hr:[.36,.06,1.12],ch:[.46,.02,.12],hd:[.44,0,.10],fl:[.22,.18,-.26,1.0,.2],limp:.4},
  {t:2.00,e:'l',hip:[-.20,.165,.10],hr:[.26,.06,1.47],ch:[.42,.04,.04],hd:[.30,.05,.14],fl:[.30,.14,-.20,.9,.3],fr:[.22,.08,-.26,.9,.1]}]},
 // hit in the chest: a hand goes to it, staggers back, sits down hard and lies back
 chest:{gun:.42,to:[0,-1.7],k:[
  {t:.08,e:'o',hip:[0,.91,-.05],ch:[-.08,-.10,0],hd:[.14,0,0],limp:0},
  {t:.32,e:'s',hip:[-.03,.89,-.20],hr:[-.02,-.08,.02],ch:[.16,-.12,.05],hd:[.34,.05,0],fr:[-.15,.09,-.36,.1,-.3],rg:0,rh:[.03,-.07,.17]},
  {t:.66,e:'s',hip:[.04,.85,-.42],hr:[.02,.12,-.04],ch:[.26,.10,-.06],hd:[.42,-.10,-.05],fl:[.15,.09,-.60,.1,.3],lg:0,lh:[.24,-.40,.16],limp:.05},
  {t:.96,e:'g',hip:[.01,.50,-.72],hr:[-.12,.08,.02],ch:[.34,.05,.02],hd:[.46,0,0],limp:.2},
  {t:1.12,e:'l',hip:[0,.17,-.86],hr:[-.28,.06,.04],ch:[.38,.03,.03],hd:[.55,0,.05],fl:[.18,.09,-.44,-.1,.3],fr:[-.17,.09,-.32,-.15,-.3]},
  {t:1.38,e:'s',hip:[0,.15,-.88],hr:[-.36,.06,.05],ch:[.44,.03,.05],hd:[.62,0,.08],limp:.45},
  {t:1.86,e:'g',hip:[0,.135,-.90],hr:[-1.30,.05,.08],ch:[.08,.02,.04],hd:[.26,.10,.08],fl:[.20,.10,-.30,-.3,.4],fr:[-.22,.10,-.22,-.35,-.5],limp:.8},
  {t:1.96,e:'l',hr:[-1.47,.05,.08],ch:[.0,.03,.02],hd:[-.08,.40,.05]},
  {t:2.20,e:'s',hd:[.02,.62,.06],fl:[.26,.08,-.14,-1.1,.7],fr:[-.40,.10,-.20,-.6,-.9],limp:1}]},
 // caught in the shoulder: spun round, feet cross, down on the front
 spin:{gun:.26,to:[-1.2,-.1],k:[
  {t:.10,e:'o',hip:[-.01,.91,-.04],hr:[0,-.22,0],ch:[-.04,-.52,-.08],hd:[.05,.30,0],lg:0,lh:[.40,-.02,.10],limp:0},
  {t:.36,e:'s',hip:[-.05,.86,-.06],hr:[.06,-.92,.05],ch:[.10,-.34,-.05],hd:[.25,.10,0],fl:[-.02,.10,.28,.2,-.5],rg:0,rh:[-.34,-.18,.24]},
  {t:.64,e:'h',hip:[-.18,.62,-.08],hr:[.36,-1.42,.02],ch:[.20,-.12,0],hd:[.35,0,0],fr:[-.06,.12,-.22,.6,-.6],lh:[.24,.02,.38],rh:[-.24,-.04,.40],limp:.2},
  {t:.90,e:'g',hip:[-.36,.22,-.08],hr:[1.18,-1.56,.02],ch:[.02,0,0],hd:[.0,-.30,0],fl:[.36,.14,.08,1.2,-.6],fr:[.34,.11,-.20,1.2,-.9],limp:.7},
  {t:1.02,e:'l',hip:[-.40,.15,-.08],hr:[1.48,-1.60,.05],ch:[-.02,.04,0],hd:[-.14,-.95,0],fl:[.44,.08,.12,1.4,-.5],fr:[.42,.08,-.26,1.4,-1.1],limp:1}]},
 // shot from behind: arches, one step after his own weight, face down
 arch:{gun:.38,to:[0,1.7],k:[
  {t:.10,e:'o',hip:[0,.92,.08],hr:[-.02,0,0],ch:[-.26,.05,.03],hd:[-.34,.05,0],limp:0},
  {t:.34,e:'s',hip:[.02,.86,.30],hr:[.12,.06,0],ch:[-.10,.04,0],hd:[-.10,0,0],fr:[-.13,.09,.42,-.1,-.1],lg:0,lh:[.38,-.10,.20],rg:0,rh:[-.38,-.14,.22]},
  {t:.62,e:'g',hip:[.01,.62,.62],hr:[.46,.08,-.02],ch:[.10,.02,0],hd:[.10,0,0],fl:[.12,.14,-.02,.9,.1],lh:[.24,.06,.44],rh:[-.24,.02,.44],limp:.2},
  {t:.88,e:'l',hip:[.0,.24,.92],hr:[1.20,.10,-.04],ch:[.02,.02,0],hd:[-.20,.30,0],fl:[.14,.22,.18,1.5,.2],fr:[-.15,.11,.16,1.2,-.2],limp:.7},
  {t:1.00,e:'l',hip:[.0,.15,.98],hr:[1.48,.10,-.04],ch:[-.04,.02,0],hd:[-.16,.90,0],fl:[.16,.13,.14,1.5,.3],fr:[-.17,.08,.13,1.4,-.4],limp:1},
  {t:1.18,e:'s',fl:[.20,.08,.13,1.4,.4]}]},
 // a leg goes: one knee, a hand to the ground, then he tips forward
 knee:{gun:.36,to:[-.7,.9],k:[
  {t:.10,e:'o',hip:[-.07,.80,.0],hr:[.10,-.06,.20],ch:[.10,.05,-.16],hd:[.15,0,-.05],limp:0},
  {t:.38,e:'g',hip:[-.05,.50,.04],hr:[.16,-.08,.08],ch:[.30,-.04,.02],hd:[.30,0,0],fr:[-.15,.13,-.32,1.1,-.2],fl:[.13,.09,.22,0,.2],rg:0,rh:[-.20,-.40,.34],lg:0,lh:[.16,-.36,.22]},
  {t:.86,e:'s',hip:[-.06,.47,.05],hr:[.26,-.08,.12],ch:[.46,-.04,.06],hd:[.58,0,.05],limp:.1},
  {t:1.26,e:'g',hip:[-.10,.25,.20],hr:[1.00,-.30,.24],ch:[.22,-.04,.08],hd:[.30,-.10,.05],fl:[.18,.12,-.12,.9,.2],limp:.6},
  {t:1.42,e:'l',hip:[-.10,.155,.26],hr:[1.42,-.36,.20],ch:[.02,-.02,.04],hd:[-.10,-.80,0],fl:[.20,.08,-.52,1.4,.3],fr:[.06,.08,-.54,1.4,-.2],limp:1}]},
 // running: legs stop, the body does not
 trip:{gun:.20,to:[0,1.4],slide:.42,k:[
  {t:.10,e:'o',hip:[0,.84,.10],hr:[.28,.05,0],ch:[.26,.05,0],hd:[.25,0,0],limp:0},
  {t:.28,e:'g',hip:[0,.58,.26],hr:[.70,.08,.04],ch:[.16,.04,0],hd:[.10,0,0],fl:[.11,.26,-.22,1.0,.1],fr:[-.12,.13,-.30,1.0,-.1],lg:0,lh:[.24,.10,.46],rg:0,rh:[-.26,.04,.46],limp:.1},
  {t:.45,e:'l',hip:[0,.27,.40],hr:[1.22,.12,.06],ch:[-.02,.03,0],hd:[-.18,.10,0],fl:[.12,.42,-.24,1.7,.1],fr:[-.13,.24,-.36,1.4,-.1],limp:.6},
  {t:.56,e:'l',hip:[0,.15,.46],hr:[1.50,.14,.06],ch:[-.06,.02,0],hd:[-.20,.55,0],fl:[.14,.40,-.16,1.9,.2],fr:[-.16,.26,-.30,1.6,-.2],limp:.9},
  {t:.82,e:'g',hr:[1.47,.18,.10],ch:[-.02,.03,.04],hd:[-.14,.95,.05],fl:[.20,.08,-.37,1.4,.4],fr:[-.19,.08,-.38,1.4,-.5],limp:1}]},
 // ---- from a crouch or one knee
 cBack:{gun:.16,to:[0,-1.3],k:[
  {t:.07,e:'o',hd:[-.22,.10,.05],ch:[-.10,.05,0],limp:.1},
  {t:.34,e:'g',hip:[-.01,.23,-.28],hr:[-.36,.08,.05],ch:[.24,.04,.03],hd:[.40,0,.05],lg:0,rg:0,lh:[.30,-.20,.26],rh:[-.30,-.22,.24],fr:[-.18,.10,-.06,.1,-.4],limp:.6},
  {t:.58,e:'l',hip:[0,.14,-.36],hr:[-1.20,.10,.08],ch:[.06,.02,.02],hd:[.22,.05,.05],fl:[.16,.10,.26,-.1,.3],fr:[-.22,.10,.08,-.1,-.5],limp:1},
  {t:.68,e:'l',hr:[-1.47,.10,.08],ch:[0,.02,.02],hd:[-.12,.30,.05]},
  {t:.96,e:'g',hd:[.02,.60,.05],fl:[.40,.10,.30,-.5,.9],fr:[-.30,.08,.34,-1.0,-.6]}]},
 cFold:{gun:.16,to:[0,.9],k:[
  {t:.07,e:'o',hd:[.32,0,.05],limp:.1},
  {t:.34,e:'g',hip:[.01,.42,.02],hr:[.50,.06,.03],ch:[.42,.03,.02],hd:[.66,0,0],lg:0,rg:0,lh:[.18,-.34,.26],rh:[-.18,-.34,.26],limp:.7},
  {t:.58,e:'l',hip:[.02,.27,.08],hr:[1.12,.14,.08],ch:[.16,.04,.03],hd:[.10,.40,0],fl:[.17,.12,.02,.6,.3],fr:[-.15,.11,-.34,1.3,-.2],limp:1},
  {t:.70,e:'l',hip:[.02,.23,.12],hr:[1.32,.18,.08],ch:[.06,.05,.03],hd:[-.12,.85,0]},
  {t:1.08,e:'s',hip:[.02,.155,.18],hr:[1.46,.22,.12],ch:[0,.05,.03],fl:[.26,.09,-.36,1.35,.5],fr:[-.15,.08,-.58,1.4,-.3]}]},
 cSide:{gun:.18,to:[-1.0,0],k:[
  {t:.08,e:'o',hd:[.05,.10,.28],ch:[.05,0,.12],limp:.1},
  {t:.32,e:'g',hip:[-.09,.36,-.06],hr:[.12,.04,.46],ch:[.26,.04,.26],hd:[.44,0,.26],lg:0,rg:0,lh:[.10,-.36,.24],rh:[-.24,-.36,.18],limp:.7},
  {t:.56,e:'l',hip:[-.20,.18,-.06],hr:[.06,.06,1.24],ch:[.24,.05,.14],hd:[.24,.05,.20],fl:[.24,.20,.16,.2,.2],fr:[.10,.09,-.12,.7,0],limp:1},
  {t:.66,e:'l',hip:[-.22,.165,-.05],hr:[-.02,.06,1.46],ch:[.16,.08,.06],hd:[.06,.08,.12]},
  {t:.96,e:'g',hr:[-.24,.06,1.50],fl:[.34,.14,.24,.1,.4],fr:[.30,.08,-.02,.4,.1]}]},
 // ---- lying behind the rifle: the head just goes down
 lie:{gun:-1,to:[0,.4],k:[
  {t:.07,e:'o',hd:[-1.18,.10,.05],limp:0},
  {t:.32,e:'g',hip:[null,.14,null],hr:[1.48,.02,.03],ch:[-.04,.02,.02],hd:[-.30,.42,.16],gp:[-.07,.10,.21],gr:[-1.40,.05,.30],limp:0},
  {t:.60,e:'s',hd:[-.22,.78,.20],hr:[1.48,.04,.10],fl:[.28,.08,-1.14,1.4,.7]}]},
 // ---- propped up on the ground, already wounded: the arms give out
 sag:{gun:.12,to:[0,-.8],k:[
  {t:.10,e:'o',hd:[.30,0,.10],limp:.1},
  {t:.55,e:'s',hip:[0,.15,-.08],hr:[-.62,.08,.10],ch:[.42,.04,.06],hd:[.62,0,.12],lg:0,rg:0,limp:.6},
  {t:.98,e:'g',hip:[0,.135,-.10],hr:[-1.45,.10,.10],ch:[.02,.02,.02],hd:[-.08,.30,.05],limp:1},
  {t:1.2,e:'s',hd:[.03,.60,.05],fl:[.30,.08,.66,-1.1,.8],fr:[-.26,.08,.58,-1.1,-.8]}]},
 // ---- sitting or kneeling with hands busy
 slip:{gun:.10,to:[-.8,.2],k:[
  {t:.08,e:'o',hd:[.25,.10,.10],limp:.1},
  {t:.50,e:'s',ch:[.52,0,.20],hd:[.62,0,.20],lg:0,rg:0,limp:.7},
  {t:.92,e:'g',hip:[-.18,.20,null],hr:[.20,.05,1.15],ch:[.34,.04,.16],hd:[.30,0,.16],limp:1},
  {t:1.02,e:'l',hip:[-.20,.17,null],hr:[.08,.05,1.44],ch:[.26,.05,.06],hd:[.12,.05,.12]}]}
};
for(const n in D)D[n].name=n;
export const DEATHS=D;
// which ones suit this body, this wound and this shot. l: bullet direction seen from him, side: which side of him was struck
const pick=a=>{let s=0;for(const[,w]of a)s+=w;let r=Math.random()*s;for(const[n,w]of a){r-=w;if(r<=0)return n}return a[0][0]};
export function chooseDeath(o,room,last){let L;const front=o.lz<.35,rear=o.lz>.55;
 if(o.posture==='prone')L=[['lie',1]];else if(o.posture==='fallen')L=[['sag',1]];else if(o.posture==='seat')L=[['slip',1]];
 else if(o.posture==='crouch')L=rear?[['cFold',4],['cSide',2]]:[['cBack',3],['cFold',2],['cSide',2.4]];
 else if(o.speed>2.1)L=[['trip',5],['fold',o.part==='head'?2:.4]];
 else if(o.part==='head')L=rear?[['fold',4],['drop',3]]:[['drop',5],['fold',2.6],['back',1.5]];
 else if(o.part==='leg'||o.part==='arm')L=[['knee',4],['gut',2],['chest',1]];
 else if(o.low)L=rear?[['arch',2],['knee',2],['gut',2]]:[['gut',6],['fold',1],['knee',1]];
 else L=rear?[['arch',5],['fold',2],['drop',1]]:[['chest',3],['back',3],['spin',Math.abs(o.side)>.09?5:.6],['drop',1.6],['gut',.8]];
 const tried=[];for(let i=0;i<9;i++){let n=pick(L);if(n===last&&L.length>1&&i<2)n=pick(L);const m=n==='spin'?o.side<0:Math.abs(o.side)>.1&&n!=='gut'?o.side>0:Math.random()<.5;for(const q of[m,!m]){const t=D[n].to,x=q?-t[0]:t[0];if(room(x,t[1]))return{clip:D[n],mirror:q}}tried.push(n)}
 return{clip:null}}
// ---------------------------------------------------------------- everyday movements, added on top of the current pose
export const ACTS={
 // both hands stay on the job: magazine out, new one from the pouch, in, a slap, bolt
 reload:{T:2.5,mag:[.62,1.52],k:[
  {t:.30,e:'s',gp:[-.07,.0,.26],gr:[-.12,.55,.55],ch:[.16,null,null],hd:[.34,.10,.05],lg:.0,lh:[.02,-.08,.30]},
  {t:.50,e:'s',lh:[.03,-.20,.28]},
  {t:.86,e:'s',lh:[.12,-.38,.13],hd:[.30,.10,0]},
  {t:1.02,e:'s',lh:[.10,-.40,.12]},
  {t:1.42,e:'s',lh:[.03,-.20,.28],hd:[.36,-.18,.05]},
  {t:1.54,e:'g',lh:[.02,-.11,.30],gp:[-.07,.03,.26]},
  {t:1.74,e:'s',lh:[.05,.02,.24],gr:[-.05,.55,-.20]},
  {t:1.86,e:'o',lh:[.09,.0,.10],gp:[-.07,-.02,.24]},
  {t:2.5,e:'s',back:1}]},
 watch:{k:[{t:.6,e:'s',lg:0,lh:[.05,.05,.27],hd:[.30,.12,0],ch:[.06,.05,0],gp:[-.12,-.28,.20],gr:[.95,.70,.1]},{t:2.0,e:'s',lh:[.05,.06,.28],hd:[.33,.12,0]},{t:2.7,e:'s',back:1}]},
 neck:{k:[{t:.55,e:'s',lg:0,gp:[-.12,-.28,.20],gr:[.95,.70,.1],lh:[.10,.17,.08],hd:[.20,-.20,-.16]},{t:.85,e:'s',lh:[.12,.13,.09]},{t:1.1,e:'s',lh:[.10,.18,.07]},{t:1.35,e:'s',lh:[.12,.13,.09],hd:[.12,-.10,-.08]},{t:1.6,e:'s',lh:[.10,.17,.08]},{t:2.3,e:'s',back:1}]},
 shift:{k:[{t:.5,e:'s',gp:[-.12,-.16,.25],gr:[.35,.75,.05],ch:[-.05,-.06,.03]},{t:1.0,e:'s',gp:[-.08,-.20,.24],gr:[.62,.66,0]},{t:1.7,e:'s',back:1}]},
 stretch:{k:[{t:.8,e:'s',ch:[-.16,.02,.05],hd:[-.14,.10,.10],gp:[-.10,-.26,.28],hip:[0,.945,.02]},{t:1.7,e:'s',ch:[-.13,-.10,-.06],hd:[-.08,-.20,-.14]},{t:2.6,e:'s',back:1}]},
 warm:{k:[{t:.6,e:'s',lg:0,rg:0,lh:[.03,.03,.20],rh:[-.03,.02,.20],hd:[.30,0,0],ch:[.10,0,0]},{t:.95,e:'s',lh:[.03,.05,.19]},{t:1.25,e:'s',rh:[-.03,.05,.19],lh:[.03,.01,.21]},{t:1.55,e:'s',lh:[.03,.05,.19],rh:[-.03,.01,.21]},{t:1.85,e:'s',rh:[-.03,.05,.19],lh:[.03,.01,.21]},{t:2.6,e:'s',back:1}]},
 scuff:{k:[{t:.3,e:'s',fr:[-.12,.14,.02,-.2,-.2],hd:[.36,-.1,0]},{t:.5,e:'g',fr:[-.12,.10,.16,.1,-.2]},{t:.8,e:'s',fr:[-.12,.12,.04,-.1,-.2]},{t:1.0,e:'g',fr:[-.11,.10,.18,.1,-.2]},{t:1.6,e:'s',back:1}]},
 puff:{k:[{t:.55,e:'s',rh:[-.02,.20,.17],hd:[.08,-.02,0]},{t:1.25,e:'s',rh:[-.02,.20,.165],ch:[-.03,0,.03]},{t:1.9,e:'s',rh:[-.20,-.26,.24],hd:[-.12,.05,0]},{t:2.6,e:'s',rh:[-.21,-.30,.20]},{t:3.1,e:'s',back:1}]},
 orders:{k:[{t:.35,e:'s',lg:0,rg:0,rh:[-.16,.06,.44],hd:[-.04,-.1,0],ch:[0,-.10,0]},{t:.7,e:'s',rh:[-.18,.02,.46]},{t:.95,e:'s',rh:[-.15,.09,.44]},{t:1.5,e:'s',rh:[-.30,-.04,.36],hd:[0,.2,0]},{t:2.2,e:'s',back:1}]},
 bolt:{k:[{t:.16,e:'s',rg:0,rh:[-.12,.07,.15],gr:[-.13,.65,-.10]},{t:.30,e:'s',rh:[-.13,.09,.15]},{t:.46,e:'s',rh:[-.14,.09,.05]},{t:.64,e:'s',rh:[-.13,.09,.15]},{t:.76,e:'s',rh:[-.12,.05,.15]},{t:1.0,e:'s',back:1}]},
 mic:{k:[{t:.35,e:'s',lg:0,lh:[.13,-.02,.13],hd:[.10,.42,.22]},{t:1.5,e:'s',hd:[.06,.50,.26]},{t:2.2,e:'s',back:1}]}
};
export const actPlayer=(n,from)=>{const c=ACTS[n];const k=c.k.map(q=>q.back?{t:q.t,e:q.e}:q);const p=new Player({k},from);if(c.k[c.k.length-1].back)p.full[p.full.length-1].p=from.slice();p.name=n;p.mag=c.mag;return p};
