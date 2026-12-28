// The garage: pick a tank, turn it round with the mouse, see what it is good at and how to get the next one.
import {clamp,damp} from '../util.js';
import {TANKS,ORDER} from './data.js';
import {OLD} from '../arms.js';
const $=i=>document.getElementById(i),N=24,FW=640,FH=360,C=6;
const BAR=[['Speed',s=>s.sp/18.5],['Armour',s=>s.hp/215],['Damage',s=>(s.rack?s.dmg*s.rack*.62:s.dmg)/290],['Rate of fire',s=>s.rack?.45:1.25/s.rl]];
export class Garage{
 constructor(G){this.G=G;this.im={};this.a=0;this.v=.25;this.on=0;const c=$('gaC');let d=null;c.addEventListener('pointerdown',e=>{d=e.clientX;c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(d===null)return;this.a-=(e.clientX-d)*.008;this.v=-(e.clientX-d)*.12;d=e.clientX});c.addEventListener('pointerup',()=>d=null);this.dr=()=>d!==null}
 done(){const G=this.G;let n=0;for(const L of G.lists.tank)if(G.save.done[L.id]||G.save.done[OLD[L.id]])n++;return n}
 open(k){return this.done()>=TANKS[k].need}
 pick(){const k=this.G.set.tank;return TANKS[k]&&this.open(k)?k:'badger'}
 show(){this.sel=this.pick();this.on=1;this.G.show('gar');this.fill();let t0=performance.now();const f=t=>{if(!this.on||document.body.dataset.s!=='gar'){this.on=0;return}requestAnimationFrame(f);const dt=Math.min(.05,(t-t0)/1000);t0=t;if(!this.dr()){this.v=damp(this.v,.25,1.5,dt);this.a+=this.v*dt}this.paint()};requestAnimationFrame(f)}
 fill(){const s=TANKS[this.sel],op=this.open(this.sel),n=this.done();$('gaL').innerHTML='';for(const k of ORDER){const t=TANKS[k],b=document.createElement('button');b.className=this.open(k)?'':'lk';b.setAttribute('aria-current',k===this.sel);b.innerHTML=`<span class="im" style="background-image:url(img/tk/${k}-s.webp)"></span><span class="nm">${t.name}<small>${this.open(k)?t.kind:`After ${t.need} levels`}</small></span>${this.open(k)?k===this.pick()?'<em>In use</em>':'':'<em><svg role="img" aria-label="Locked"><use href="#i-lock"/></svg></em>'}`;b.onclick=()=>{this.G.au.ui();this.sel=k;this.fill()};$('gaL').append(b)}
  $('gaN').textContent=s.name;$('gaK').textContent=s.kind;$('gaD').textContent=op?s.line:`Finish ${s.need} tank levels to drive this one. You have finished ${n}.`;$('gaB').innerHTML=BAR.map(([t,f])=>`<div><dt>${t}</dt><dd><i style="transform:scaleX(${clamp(f(s),.08,1).toFixed(2)})"></i></dd></div>`).join('');const u=$('gaU');u.disabled=!op;u.lastElementChild.textContent=!op?'Locked':this.sel===this.pick()?'Drive this tank':'Choose this tank';$('gaC').classList.toggle('lk',!op)}
 paint(){const k=this.sel;let q=this.im[k];if(!q){q=this.im[k]=new Image();q.src=`img/tk/${k}.webp`}const c=$('gaC');if(!q.complete||!q.naturalWidth)return;const g=c.getContext('2d');let f=((this.a/(Math.PI*2))%1+1)%1*N;const i=Math.floor(f)%N,j=(i+1)%N,u=f-Math.floor(f);if(c.width!==FW*1.5){c.width=FW*1.5;c.height=FH*1.5}g.clearRect(0,0,c.width,c.height);g.globalAlpha=1;const d=n=>g.drawImage(q,(n%C)*FW,(n/C|0)*FH,FW,FH,0,0,c.width,c.height);d(u>.5?j:i)}
 use(){if(!this.open(this.sel))return;this.G.set.tank=this.sel;this.G.keep();this.on=0;this.G.menu()}
}
export const stats=k=>{const s=TANKS[k];return{s,bars:BAR.map(([t,f])=>[t,clamp(f(s),.08,1)])}};
