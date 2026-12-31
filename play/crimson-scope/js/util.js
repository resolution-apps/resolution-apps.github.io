// Small maths helpers, seeded randomness, noise, and a geometry builder used by every prop.
import * as THREE from 'three';
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)), TAU=Math.PI*2, DEG=Math.PI/180;
export const wrapPi=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI};
export function rng(seed){let s=seed>>>0;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 r.range=(a,b)=>a+(b-a)*r();r.int=(a,b)=>Math.floor(r.range(a,b+1));r.pick=a=>a[Math.floor(r()*a.length)];r.sign=()=>r()<.5?-1:1;return r}
const h2=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
export function noise2(x,y,s=0){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);
 return lerp(lerp(h2(i,j,s),h2(i+1,j,s),u),lerp(h2(i,j+1,s),h2(i+1,j+1,s),u),v)*2-1}
export function fbm(x,y,o=5,s=0){let a=.5,t=0;for(let i=0;i<o;i++){t+=a*noise2(x,y,s+i);const nx=x*1.6-y*1.2;y=x*1.2+y*1.6;x=nx;a*=.5}return t}
export function ridge(x,y,o=5,s=0){{const u=x,v=y;x+=.7*fbm(u*.9+3.1,v*.9,3,s+20);y+=.7*fbm(u*.9,v*.9+7.7,3,s+30)}let a=.5,t=0,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(noise2(x,y,s+i));n*=n;t+=a*n*w;w=clamp(n*1.6);const nx=x*1.6-y*1.2;y=x*1.2+y*1.6;x=nx;a*=.5}return t}

const _m=new THREE.Matrix4(),_n=new THREE.Matrix3(),_v=new THREE.Vector3();
export const M=(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?new THREE.Vector3(s,s,s):s);
// Accumulates shapes into one buffer. UVs are in metres so textures keep a constant real-world size.
export class GB{
 constructor(gun){this.gun=gun;this.q=[];this.cl=0;this.ed=0;this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.count=0}
 vert(x,y,z,nx,ny,nz,u,v,c){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.c.push(c[0],c[1],c[2]);if(this.gun)this.q.push(this.cl,this.ed);return this.count++}
 quad(a,b,c,d,col=[1,1,1],uv){ // a,b,c,d counter-clockwise (THREE.Vector3)
  const e1=b.clone().sub(a),e2=d.clone().sub(a),n=e1.clone().cross(e2).normalize(),w=e1.length(),h=e2.length();
  let U;if(uv)U=uv;else{const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);const f=p=>ay>ax&&ay>az?[p.x,p.z]:ax>az?[p.z,p.y]:[p.x,p.y];U=[f(a),f(b),f(c),f(d)]}
  const cs=Array.isArray(col[0])?col:[col,col,col,col];const k=[a,b,c,d].map((p,i)=>this.vert(p.x,p.y,p.z,n.x,n.y,n.z,U[i][0],U[i][1],cs[i]));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}
 geo(g,m,col=[1,1,1],uvs=1){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,b=this.count;_n.getNormalMatrix(m);
  for(let i=0;i<p.count;i++){if(this.gun&&this.bev){const z=Math.abs(n.getZ(i));this.ed=z>.12&&z<.96?1:0}_v.fromBufferAttribute(p,i).applyMatrix4(m);const x=_v.x,y=_v.y,z=_v.z;_v.fromBufferAttribute(n,i).applyMatrix3(_n).normalize();this.vert(x,y,z,_v.x,_v.y,_v.z,u?u.getX(i)*uvs:x,u?u.getY(i)*uvs:y,col)}
  if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(b+g.index.getX(i));else for(let i=0;i<p.count;i++)this.i.push(b+i);
  if(m.determinant()<0)for(let i=this.i.length-(g.index?g.index.count:p.count);i<this.i.length;i+=3){const t=this.i[i];this.i[i]=this.i[i+1];this.i[i+1]=t}return this}
 // box centred on m; ao darkens the bottom edge so props sit on the ground
 box(w,h,d,m,col=[1,1,1],o={}){const c=o.ch||0,x=w/2,y=h/2,z=d/2,ao=o.ao??1,uv=o.uv||1;const off=o.ux!==undefined?[o.ux,o.uy||0]:o.uo||0;
  const face=(ax,s)=>{const hs=[x,y,z],a=(ax+1)%3,b=(ax+2)%3;const mk=(i,j)=>{const v=[0,0,0];v[ax]=s*hs[ax];v[a]=i*(hs[a]-c);v[b]=j*(hs[b]-c);return v};const q=s>0?[mk(-1,-1),mk(1,-1),mk(1,1),mk(-1,1)]:[mk(-1,-1),mk(-1,1),mk(1,1),mk(1,-1)];const n=[0,0,0];n[ax]=s;this._f(q,n,m,col,uv,ao,y,off)};
  for(let a=0;a<3;a++){face(a,1);face(a,-1)}
  if(c>0){const hs=[x,y,z];for(let ax=0;ax<3;ax++){const a=(ax+1)%3,b=(ax+2)%3;for(const s of[-1,1])for(const t of[-1,1]){const mk=(l,out)=>{const v=[0,0,0];v[ax]=l*(hs[ax]-c);v[a]=s*(out?hs[a]:hs[a]-c);v[b]=t*(out?hs[b]-c:hs[b]);return v};const n=[0,0,0];n[a]=s*.7071;n[b]=t*.7071;const q=[mk(-1,1),mk(1,1),mk(1,0),mk(-1,0)];this._f(s*t<0?q:[q[0],q[3],q[2],q[1]],n,m,col,uv,ao,y,off)}}
   for(const s of[-1,1])for(const t of[-1,1])for(const r of[-1,1]){const n=[s*.577,t*.577,r*.577];const q=[[s*x,t*(y-c),r*(z-c)],[s*(x-c),t*y,r*(z-c)],[s*(x-c),t*(y-c),r*z]];this._f(s*t*r>0?q:[q[0],q[2],q[1]],n,m,col,uv,ao,y,off)}}
  return this}
 _f(q,n,m,col,uv,ao,hy,off){this.ed=(n[0]?1:0)+(n[1]?1:0)+(n[2]?1:0)>1?1:0;_n.setFromMatrix4(m);_v.set(...n).applyMatrix3(_n).normalize();const N=[_v.x,_v.y,_v.z],ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);
  const k=q.map(p=>{_v.set(...p).applyMatrix4(m);const U=ay>=ax&&ay>=az?[p[0],p[2]]:ax>=az?[p[2],p[1]]:[p[0],p[1]];const s=ao<1&&p[1]<0?ao:1;return this.vert(_v.x,_v.y,_v.z,...N,U[0]*uv+(off.length?off[0]:off),U[1]*uv+(off.length?off[1]:off),[col[0]*s,col[1]*s,col[2]*s])});
  this.i.push(k[0],k[1],k[2]);if(k[3]!==undefined)this.i.push(k[0],k[2],k[3]);this.ed=0}
 cyl(r0,r1,h,seg,m,col=[1,1,1],o={}){const caps=o.caps!==false,uv=o.uv||1,sl=Math.atan2(r0-r1,h),cy=Math.sin(sl),cr=Math.cos(sl);_n.setFromMatrix4(m);let prev;
  const V=(x,y,z,nx,ny,nz,u,v)=>{_v.set(x,y,z).applyMatrix4(m);const a=_v.x,b=_v.y,c=_v.z;_v.set(nx,ny,nz).applyMatrix3(_n).normalize();return this.vert(a,b,c,_v.x,_v.y,_v.z,u,v,o.ao&&y<0?col.map(q=>q*o.ao):col)};
  for(let i=0;i<=seg;i++){const a=i/seg*TAU,s=Math.sin(a),c=Math.cos(a),u=a*Math.max(r0,r1)*uv;const k=[V(s*r0,-h/2,c*r0,s*cr,cy,c*cr,u,-h/2*uv),V(s*r1,h/2,c*r1,s*cr,cy,c*cr,u,h/2*uv)];if(prev)this.i.push(prev[0],k[0],k[1],prev[0],k[1],prev[1]);prev=k}
  if(caps)for(const t of[-1,1]){const r=t<0?r0:r1;if(r<1e-4)continue;const ce=V(0,t*h/2,0,0,t,0,0,0);let pv;for(let i=0;i<=seg;i++){const a=i/seg*TAU;const k=V(Math.sin(a)*r,t*h/2,Math.cos(a)*r,0,t,0,Math.sin(a)*r*uv,Math.cos(a)*r*uv);if(i)t>0?this.i.push(ce,pv,k):this.i.push(ce,k,pv);pv=k}}
  return this}
 // tube along +z in local space: profile [[z,r],...]
 lathe(prof,seg,m,col=[1,1,1]){const g=new THREE.LatheGeometry(prof.map(([z,r])=>new THREE.Vector2(Math.max(r,1e-5),z)),seg);g.applyMatrix4(_m.makeRotationX(Math.PI/2));return this.geo(g,m,col)}
 extrude(pts,depth,m,col=[1,1,1],bevel=0,holes){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));if(holes)for(const h of holes)s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],p[1]))));
  const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:this.gun?2:1,curveSegments:6});g.translate(0,0,-depth/2);this.bev=bevel>0;this.geo(g,m,col);this.bev=false;this.ed=0;return this}
 rod(a,b,r,seg,col,o){const d=b.clone().sub(a),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.divideScalar(l||1));return this.cyl(r,o?.r1??r,l,seg,new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)),col,o)}
 // parametric surface with smooth normals: fn(u,v)->[x,y,z], u runs around, v runs along
 surf(nu,nv,fn,m,col=[1,1,1],o={}){const us=Array.isArray(nu)?nu:Array.from({length:nu+1},(_,i)=>i/nu),vs=Array.isArray(nv)?nv:Array.from({length:nv+1},(_,i)=>i/nv),b=this.count,e=1e-3;_n.getNormalMatrix(m);const A=new THREE.Vector3(),B=new THREE.Vector3();
  for(const v of vs)for(const u of us){const p=fn(u,v),u0=fn(u-e,v),u1=fn(u+e,v),v0=fn(u,Math.max(0,v-e)),v1=fn(u,Math.min(1,v+e));A.set(v1[0]-v0[0],v1[1]-v0[1],v1[2]-v0[2]);B.set(u1[0]-u0[0],u1[1]-u0[1],u1[2]-u0[2]);A.cross(B);if(A.lengthSq()<1e-22)A.set(0,1,0);A.normalize();if(o.flip)A.negate();A.applyMatrix3(_n).normalize();_v.set(p[0],p[1],p[2]).applyMatrix4(m);this.ed=o.edge?o.edge(u,v):0;const c=typeof col==='function'?col(u,v):col;this.vert(_v.x,_v.y,_v.z,A.x,A.y,A.z,o.uv?o.uv(u,v)[0]:u,o.uv?o.uv(u,v)[1]:v,c)}this.ed=0;
  const N=us.length;for(let j=0;j<vs.length-1;j++)for(let i=0;i<N-1;i++){const a=b+j*N+i,q=a+1,r=a+N+1,d=a+N;if(o.flip)this.i.push(a,r,d,a,q,r);else this.i.push(a,d,r,a,r,q)}return this}
 // smooth body through superellipse sections: {c:[x,y,z],a:half-width,b:half-height,n:squareness}
 loft(S,seg,m,col=[1,1,1],o={}){const k=S.length-1,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);const at=v=>{const f=clamp(v)*k,i=Math.min(k-1,Math.floor(f)),t=f-i,g=j=>S[clamp(j,0,k)];const mix=h=>o.lin?lerp(h(g(i)),h(g(i+1)),t):cr(h(g(i-1)),h(g(i)),h(g(i+1)),h(g(i+2)),t);return{c:[0,1,2].map(q=>mix(s=>s.c[q])),a:Math.max(1e-5,mix(s=>s.a)),b:Math.max(1e-5,mix(s=>s.b)),n:mix(s=>s.n||2)}};const rf=new THREE.Vector3(...(o.ref||[1,0,0]));const T=new THREE.Vector3(),X=new THREE.Vector3(),B=new THREE.Vector3();
  const pt=(u,v)=>{const s=at(v),p=at(v-.002),q=at(v+.002);T.set(q.c[0]-p.c[0],q.c[1]-p.c[1],q.c[2]-p.c[2]).normalize();X.copy(rf).addScaledVector(T,-rf.dot(T)).normalize();B.crossVectors(X,T);const a=u*TAU,ca=Math.cos(a),sa=Math.sin(a),x=s.a*Math.sign(ca)*Math.pow(Math.abs(ca),2/s.n),y=s.b*Math.sign(sa)*Math.pow(Math.abs(sa),2/s.n);return[s.c[0]+X.x*x+B.x*y,s.c[1]+X.y*x+B.y*y,s.c[2]+X.z*x+B.z*y]};
  const nv=o.nv||k*(o.lin?1:4);this.surf(seg,nv,pt,m,col,{edge:o.edge});if(o.caps!==false)for(const v of[0,1]){const s=at(v),c=new THREE.Vector3(...s.c).applyMatrix4(m),q=[];for(let i=0;i<=seg;i++)q.push(new THREE.Vector3(...pt(i/seg,v)).applyMatrix4(m));const n=new THREE.Vector3().crossVectors(q[1].clone().sub(c),q[Math.floor(seg/3)].clone().sub(c)).normalize();const iv=v?1:-1;n.multiplyScalar(-iv);const cc=this.vert(c.x,c.y,c.z,n.x,n.y,n.z,0,0,col);const k0=q.map(p=>this.vert(p.x,p.y,p.z,n.x,n.y,n.z,0,0,col));for(let i=0;i<seg;i++)v?this.i.push(cc,k0[i+1],k0[i]):this.i.push(cc,k0[i],k0[i+1])}return this}
 build(){const g=new THREE.BufferGeometry();if(this.gun)g.setAttribute('aG',new THREE.Float32BufferAttribute(this.q,2));g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.count>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));return g}
}
export const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const hex=(h,k=1)=>{const c=new THREE.Color(h);return[c.r*k,c.g*k,c.b*k]};

// cut one big static mesh into square tiles that share its vertices, so tiles out of view are skipped
export function tiles(me,cell,parent){const g=me.geometry,I=g.index.array,P=g.attributes.position.array,by=new Map();for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;const k=Math.floor((P[a]+P[b]+P[c])/3/cell)*4096+Math.floor((P[a+2]+P[b+2]+P[c+2])/3/cell);let l=by.get(k);if(!l)by.set(k,l=[]);l.push(I[i],I[i+1],I[i+2])}
 for(const l of by.values()){const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(I instanceof Uint32Array?new THREE.Uint32BufferAttribute(l,1):new THREE.Uint16BufferAttribute(l,1));let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(const v of l){const j=v*3,x=P[j],y=P[j+1],z=P[j+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}q.boundingBox=new THREE.Box3(new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,y1,z1));q.boundingSphere=q.boundingBox.getBoundingSphere(new THREE.Sphere());const m=new THREE.Mesh(q,me.material);m.castShadow=me.castShadow;m.receiveShadow=me.receiveShadow;m.renderOrder=me.renderOrder;parent.add(m)}}
// a mission can be a changed copy of another one: this is the one it started from
export const root=L=>{while(L.src)L=L.src;return L};
