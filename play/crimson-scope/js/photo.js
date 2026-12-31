// Photographed surfaces (Poly Haven and ambientCG, public domain), shared with Silent Section. Each one is baked into the same shape the drawn textures use:
// colour with roughness in alpha, and bumps with height in alpha. If a picture cannot be loaded the drawn texture stays.
import * as THREE from 'three';
export const PHOTO=['concrete','plaster','brick','planks','corr','paint','roof','asphalt','gravel','dirt','grass','sand','snow','rock','bark','cloth','cont','floorwood','tile','iplaster','forest','mud'];
// drawn by GPT and prepared by tools/nature.py: these files instead of the photograph
const FILE={grass:'grass2',snow:'snow2'};
// made from another drawn texture until its picture arrives
export const ALIAS={cont:'corr',floorwood:'planks',tile:'concrete',iplaster:'plaster',forest:'dirt',mud:'dirt'};
// the game's own drawn surfaces, kept beside the photographs so both kinds stand in every mission
export const DRAWN={concreteO:'concrete',brickO:'brick',plasterO:'plaster',planksO:'planks',barkO:'bark',rockO:'rock'};
const img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
const CARDS={fir:'gfir',pine:'gpine',firS:'gfirsnow',birch:'gbirch',oak:'goak',bare:'gbare',leaf:'leafcard',bush:'bushcard'};
let P;export function fetchPhotos(tick){if(P)return P;let n=0;const N=PHOTO.length*2+Object.keys(CARDS).length*2+1,one=u=>img(u).then(i=>{n++;tick?.(n/N);return i});return P=(async()=>{const o={},c={};await Promise.all([...PHOTO.map(async k=>{const[a,b]=await Promise.all([one(`tex/${FILE[k]||k}_c.webp`),one(`tex/${FILE[k]||k}_n.webp`)]);if(a&&b)o[k]=[a,b]}),...Object.keys(CARDS).map(async k=>{const[a,b]=await Promise.all([one(`tex/${CARDS[k]}_c.webp`),one(`tex/${CARDS[k]}_n.webp`)]);if(a&&b)c[k]=[a,b]}),one('tex/grassatlas.webp').then(a=>{if(a)c.grass=a})]);return{tex:o,cards:c}})()}
// how strongly the bumps show, how much of the drawn texture's brightness is kept, extra brightness
const TW={paint:[1,1,1,1],cloth:[1,1,1,1],cont:[1.2,1,1,1],corr:[1.1,.9,.8,.4],plaster:[1,.9,1,.5],iplaster:[1,.9,1.15,.5],grass:[1.1,.7,1.15,0],snow:[.8,1,1.02,.6,.62],bark:[1,.6,1,0],roof:[1,.7,1,0],brick:[1,.6,1.05,0],tile:[1,.8,1,.4],floorwood:[1,.7,1,0]};
export function bakePhotos(r,T,tex,size){const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),geo=new THREE.PlaneGeometry(2,2),vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const old=r.getRenderTarget();for(const k in tex){if(!T[k])continue;const ts=tex[k].map((im,i)=>{const t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;if(!i)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}),[ns,keep,br,grey,flat=0]=TW[k]||[1,.75,1,0],rt=T[k].rt;
  // the mean of the drawn texture is read before it is painted over
  const px=new Uint8Array(4*16*16);const small=new THREE.WebGLRenderTarget(16,16,{depthBuffer:false});const run=(fs,u,to)=>{const m=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 vUv;uniform sampler2D a,b;uniform vec4 k;uniform float f;'+fs,uniforms:u,depthTest:false,depthWrite:false}),me=new THREE.Mesh(geo,m);r.setRenderTarget(to);r.render(me,cam);m.dispose()};
  const mean=t=>{run('void main(){gl_FragColor=vec4(sqrt(textureLod(a,vUv,6.).rgb),1.);}',{a:{value:t}},small);r.readRenderTargetPixels(small,0,0,16,16,px);const s=[0,0,0];for(let i=0;i<256;i++)for(let q=0;q<3;q++)s[q]+=(px[i*4+q]/255)**2/256;return s};
  const lum=c=>c[0]*.25+c[1]*.6+c[2]*.15,A=mean(T[k].src||T[k].map),B=mean(ts[0]),g=Math.pow(lum(A)/Math.max(.002,lum(B)),keep)*br;small.dispose();
  const u={a:{value:ts[0]},b:{value:ts[1]},k:{value:new THREE.Vector4(g,lum(B),ns,grey)},f:{value:flat}};
  run('void main(){vec3 c=texture2D(a,vUv).rgb;float l=dot(c,vec3(.25,.6,.15));c=mix(mix(c,vec3(l),k.w),vec3(k.y),f)*k.x;gl_FragColor=vec4(c,clamp(texture2D(b,vUv).b,.05,1.));}',u,rt[0]);
  run('void main(){vec2 n=(texture2D(b,vUv).rg*2.-1.)*k.z;vec3 q=normalize(vec3(n,sqrt(max(.05,1.-dot(n,n)))));float l=dot(texture2D(a,vUv).rgb,vec3(.25,.6,.15));gl_FragColor=vec4(q*.5+.5,clamp(.5+.42*(l/k.y-1.),0.,1.));}',u,rt[1]);
  ts.forEach(t=>t.dispose());T[k].photo=1}
 r.setRenderTarget(old)}
// a picture of a real branch. Smaller copies keep the same share of leaf to gap, so crowns do not thin out with distance
export function cardPhoto(im){const S=im.width,lv=[],c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.translate(0,S);g.scale(1,-1);g.drawImage(im,0,0);let a=g.getImageData(0,0,S,S).data,n=S;const cut=.36*255;let F=0;for(let i=3;i<a.length;i+=4)if(a[i]>cut)F++;F/=S*S;lv.push({data:new Uint8Array(a.buffer.slice(0)),width:S,height:S});
 while(n>1){const m=n>>1,b=new Uint8ClampedArray(m*m*4);for(let y=0;y<m;y++)for(let x=0;x<m;x++){let r=0,q=0,l=0,w=0;for(const k of[0,1,n,n+1]){const o=((y*2)*n+x*2+k)*4,al=a[o+3]+2;r+=a[o]*al;q+=a[o+1]*al;l+=a[o+2]*al;w+=al}const o=(y*m+x)*4;b[o]=r/w;b[o+1]=q/w;b[o+2]=l/w;b[o+3]=(w-8)/4}let lo=.5,hi=6;for(let k=0;k<9;k++){const s=(lo+hi)/2;let f=0;for(let i=3;i<b.length;i+=4)if(b[i]*s>cut)f++;f/(m*m)>F?hi=s:lo=s}const u=new Uint8Array(b);for(let i=3;i<u.length;i+=4)u[i]=Math.min(255,b[i]*hi);lv.push({data:u,width:m,height:m});a=b;n=m}
 const t=new THREE.DataTexture(lv[0].data,S,S);t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.generateMipmaps=false;t.mipmaps=lv;t.needsUpdate=true;return t}
// eight tufts of grass side by side, drawn from the side. Thin blades would vanish in the small copies, so each tuft keeps its own share
export function atlasPhoto(im,n=8){const W=im.width,H=im.height,Q=W/n,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.translate(0,H);g.scale(1,-1);g.drawImage(im,0,0);const d=g.getImageData(0,0,W,H).data,cut=.30*255,F=[];
 // colour under the see-through part, so the edges stay clean
 for(let q=0;q<n;q++){let r=0,e=0,b=0,k=0,f=0;for(let y=0;y<H;y++)for(let x=q*Q;x<(q+1)*Q;x++){const i=(y*W+x)*4;if(d[i+3]>cut)f++;if(d[i+3]>200){r+=d[i];e+=d[i+1];b+=d[i+2];k++}}r/=k;e/=k;b/=k;F.push(f/(Q*H));for(let y=0;y<H;y++)for(let x=q*Q;x<(q+1)*Q;x++){const i=(y*W+x)*4;if(d[i+3]<24){d[i]=r;d[i+1]=e;d[i+2]=b}}}
 const lv=[{data:new Uint8Array(d.buffer.slice(0)),width:W,height:H}];let a=d,w=W,h=H;
 while(w>1||h>1){const mw=Math.max(1,w>>1),mh=Math.max(1,h>>1),b=new Uint8ClampedArray(mw*mh*4);for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){let r=0,q=0,l=0,s=0;const x1=Math.min(w-1,x*2+1),y1=Math.min(h-1,y*2+1);for(const k of[y*2*w+x*2,y*2*w+x1,y1*w+x*2,y1*w+x1]){const o=k*4,al=a[o+3]+2;r+=a[o]*al;q+=a[o+1]*al;l+=a[o+2]*al;s+=al}const o=(y*mw+x)*4;b[o]=r/s;b[o+1]=q/s;b[o+2]=l/s;b[o+3]=(s-8)/4}
  const u=new Uint8Array(b),t=mw/n;if(t>=2)for(let q=0;q<n;q++){let lo=.5,hi=6;for(let k=0;k<8;k++){const s=(lo+hi)/2;let f=0;for(let y=0;y<mh;y++)for(let x=q*t;x<(q+1)*t;x++)if(b[(y*mw+x)*4+3]*s>cut)f++;f/(t*mh)>F[q]?hi=s:lo=s}for(let y=0;y<mh;y++)for(let x=q*t;x<(q+1)*t;x++){const i=(y*mw+x)*4+3;u[i]=Math.min(255,b[i]*hi)}}lv.push({data:u,width:mw,height:mh});a=b;w=mw;h=mh}
 const t=new THREE.DataTexture(lv[0].data,W,H);t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.generateMipmaps=false;t.mipmaps=lv;t.needsUpdate=true;return t}
export function normalPic(im){const t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
