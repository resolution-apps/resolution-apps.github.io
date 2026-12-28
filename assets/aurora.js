/* Northern lights behind the page header. Drawn small and scaled up, paused
   off screen, still for people who prefer reduced motion. The light dims
   softly behind the heading text so that it always stays readable. Without WebGL the
   header keeps the plain CSS sky from site.css. */
(function(){
 var top=document.querySelector('.top');if(!top) return;
 var c=document.createElement('canvas');c.className='aurora';c.setAttribute('aria-hidden','true');
 var gl=c.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl) return;
 var VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 var FS=['precision mediump float;uniform vec2 r;uniform float t;uniform vec4 b;',
 'float h(float n){return fract(sin(n)*4375.5453);}',
 'float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}',
 'float fb(float x){return n1(x)*.55+n1(x*2.1+7.)*.3+n1(x*4.3+3.)*.15;}',
 'void main(){',
 ' vec2 u=gl_FragCoord.xy/r;float a=r.x/r.y;float x=u.x*a;vec3 col=vec3(0.);float al=0.;',
 ' for(int i=0;i<3;i++){float k=float(i);',
 '  float s=t*(.05+.018*k);',
 '  float base=.34+.17*k+.42*(fb(x*(1.05-.15*k)+s+k*11.)-.5)+.07*sin(x*2.1-s*2.+k*2.);',
 '  float d=u.y-base;',
 '  float ray=.30+.55*n1(x*(22.+8.*k)+s*9.+k*31.)+.45*n1(x*(7.+2.*k)-s*4.+k*9.);',
 '  float len=.07+.17*fb(x*2.2-s*1.3+k*5.);',
 '  float g=smoothstep(-.022,.012,d)*exp(-max(d,0.)/len)*ray;',
 '  g*=.15+1.25*smoothstep(.15,.85,n1(x*1.3+s*2.+k*17.));',
 '  float m=clamp(d/(len*2.4),0.,1.);',
 '  vec3 q=mix(vec3(.36,.98,.70),vec3(.12,.66,.78),smoothstep(0.,.42,m));',
 '  q=mix(q,vec3(.95,.34,.70),smoothstep(.30,.85,m));',
 '  col+=q*g*(1.-.2*k);al+=g*.5;}',
 ' float side=mix(.55,1.,smoothstep(.1,.6,u.x));float up=1.-smoothstep(.72,1.,u.y)*.8;',
 ' col*=side*up;',
 ' vec2 q=max(b.xy-u,u-b.zw)*vec2(a,1.);float near=1.-smoothstep(0.,.17,length(max(q,0.)));',
 ' float mx=max(col.r,max(col.g,col.b));col*=mix(1.,.44/(.44+mx),near);',
 ' gl_FragColor=vec4(col,clamp(al*side*up,0.,.75));}'].join('\n');
 function sh(k,s){var o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null;}
 var v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,FS);if(!v||!f) return;
 var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return;
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 var ur=gl.getUniformLocation(pr,'r'),ut=gl.getUniformLocation(pr,'t'),ub=gl.getUniformLocation(pr,'b');
 var still=matchMedia('(prefers-reduced-motion:reduce)'),seen=true,raf=0,last=0,time=40;
 function size(){var w=top.clientWidth,hh=top.clientHeight,k=Math.min(1,560/w);c.width=Math.max(2,Math.round(w*k));c.height=Math.max(2,Math.round(hh*k));gl.viewport(0,0,c.width,c.height);
  var o=top.getBoundingClientRect(),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  top.querySelectorAll('h1,h1~p').forEach(function(el){var g=document.createRange();g.selectNodeContents(el);var b=g.getBoundingClientRect();x0=Math.min(x0,b.left);y0=Math.min(y0,b.top);x1=Math.max(x1,b.right);y1=Math.max(y1,b.bottom);});
  if(x1>x0) gl.uniform4f(ub,(x0-o.left)/o.width,1-(y1-o.top)/o.height,(x1-o.left)/o.width,1-(y0-o.top)/o.height);else gl.uniform4f(ub,-9,-9,-8,-8);}
 function draw(){gl.uniform2f(ur,c.width,c.height);gl.uniform1f(ut,time);gl.drawArrays(gl.TRIANGLES,0,3);}
 function tick(now){raf=0;var dt=now-last;if(dt>=32){time+=Math.min(dt,100)/1000;last=now;draw();}go();}
 function go(){if(!raf&&seen&&!still.matches&&!document.hidden) raf=requestAnimationFrame(tick);}
 c.addEventListener('webglcontextlost',function(){c.remove();seen=false;});
 top.insertBefore(c,top.firstChild);size();draw();c.classList.add('on');go();
 if('ResizeObserver' in window) new ResizeObserver(function(){size();draw();}).observe(top);
 if('IntersectionObserver' in window) new IntersectionObserver(function(e){seen=e[0].isIntersecting;go();}).observe(top);
 if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){size();draw();});
 document.addEventListener('visibilitychange',go);if(still.addEventListener) still.addEventListener('change',go);
})();
