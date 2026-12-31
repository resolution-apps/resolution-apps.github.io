// Keeps the game smooth. Times how long the processor and the graphics card really work on a picture, so it knows when there is room to spare even if the screen shows only 60 a second.
export class Speed{
 constructor(G){this.G=G;this.cpu=6;this.gpu=0;this.q=[];this.n=0;this.fps=60}
 card(){if(this.name!==undefined)return this.name;let s='';try{const g=this.G.r?.getContext()||document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');s=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''}catch(e){}return this.name=String(s)}
 // the picture quality to begin with
 first(){const c=this.card(),k=this.G.set.aq;if(k)return k;if(/swiftshader|llvmpipe|software|basic render/i.test(c))return'low';if(/RTX|RX ?[67]\d{3}|RX ?9\d{3}|Arc\(?.*A7|M\d+ (Pro|Max|Ultra)|GTX 1080/i.test(c))return'high';return'med'}
 before(){this.t0=performance.now();const r=this.G.r;if(this.x===undefined){this.gl=r.getContext();this.x=this.gl.getExtension('EXT_disjoint_timer_query_webgl2')||null}if(this.x&&!this.on&&++this.n%12===0&&this.q.length<3){const o=this.gl.createQuery();this.gl.beginQuery(this.x.TIME_ELAPSED_EXT,o);this.on=o}}
 after(ms){const c=performance.now()-this.t0;this.cpu+=(c-this.cpu)*.05;const g=this.gl,x=this.x;if(this.on){g.endQuery(x.TIME_ELAPSED_EXT);this.q.push(this.on);this.on=null}
  while(this.q.length&&g.getQueryParameter(this.q[0],g.QUERY_RESULT_AVAILABLE)){const o=this.q.shift();if(!g.getParameter(x.GPU_DISJOINT_EXT)){const v=g.getQueryParameter(o,g.QUERY_RESULT)/1e6;if(v>0&&v<200)this.gpu+=(v-this.gpu)*(this.gpu?.2:1)}g.deleteQuery(o)}
  if(ms>0&&ms<500)this.fps+=(1000/ms-this.fps)*.06;if(this.G.set.fps&&(this.ft=(this.ft||0)-ms)<0){this.ft=300;const e=document.getElementById('fps');if(e){e.hidden=false;e.textContent=Math.round(this.fps)+' fps'}}}
 // the busier of the two, or nothing if the card will not tell
 get work(){return this.gpu?Math.max(this.cpu,this.gpu):0}
}
