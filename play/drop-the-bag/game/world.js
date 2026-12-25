/* world.js: the shape of the city. River, bridges, highway, curved roads, big sites, and the road network cars drive on */
const N=14,PITCH=60,ROAD=16,HALF=N*PITCH/2,EDGE=HALF+26;
const LINE=k=>k*PITCH-HALF,lineOf=v=>clamp(Math.round((v+HALF)/PITCH),0,N),blockOf=v=>Math.floor((v+HALF)/PITCH);
// highway: the outer ring. HWC centre line, HWW half width
const HWC=HALF+5,HWW=13,NX=k=>k===0?-HWC:k===N?HWC:LINE(k);
// river: RVW half width, a street on both banks RVD from the middle, RDH half width
const RVW=17,RVD=29,RDH=6.5,BAND=68,rvX=z=>24*Math.sin(z/118+.9)+5*Math.sin(z/47);
const BRIDGE=new Set([0,3,7,10,N]),HWJ=new Set([2,4,7,9,12]),HWI=new Set([2,4,6,8,10,12]);
// sites that take up several blocks (first and last block, both included)
const SUP=[{i0:1,j0:1,i1:3,j1:2,k:'hills',n:'Glass Hills'},{i0:9,j0:5,i1:10,j1:6,k:'park',n:'Union Park'},{i0:11,j0:8,i1:12,j1:9,k:'stadium',n:'Falcon Stadium'},{i0:1,j0:6,i1:2,j1:7,k:'old',n:'Old Town'},{i0:11,j0:1,i1:12,j1:2,k:'prison',n:'Ironwood Prison'},{i0:8,j0:0,i1:10,j1:1,k:'hills',n:'Northgate Heights',c:1},{i0:1,j0:0,i1:5,j1:0,k:'hills',n:'Skyline Drive',c:1},{i0:0,j0:4,i1:2,j1:4,k:'old',n:'Lower Old Town',c:1},{i0:8,j0:12,i1:9,j1:13,k:'hills',n:'Sunset Curve',c:1},{i0:13,j0:7,i1:13,j1:10,k:'hills',n:'Bayview',c:1},{i0:10,j0:8,i1:10,j1:9,k:'school',n:'Franklin School'},{i0:0,j0:10,i1:2,j1:11,k:'mall',n:'Westgate Mall'}];
for(const s of SUP){s.x0=LINE(s.i0)+8;s.z0=LINE(s.j0)+8;s.x1=LINE(s.i1+1)-8;s.z1=LINE(s.j1+1)-8}
const supAt=(i,j)=>SUP.find(s=>i>=s.i0&&i<=s.i1&&j>=s.j0&&j<=s.j1);
const corner=(i,j)=>(i===0||i===N-1)&&(j===0||j===N-1),stdBlock=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&i!==6&&i!==7&&!supAt(i,j)&&!corner(i,j);
const DIST={down:{n:'Downtown',c:[0xaaa69e,0xb8ac98,0x8c9296,0xb4907a,0xa08270],g:0x6e6c68},old:{n:'Old Town',c:[0xb06650,0xbc7e60,0xa05c4a,0xc09c74,0x9a7660],g:0x716a60},strip:{n:'The Strip',c:[0xb89a72,0xa86a4c,0x8a8270,0xc0a888,0x6f7f82],g:0x787064},harbor:{n:'Harbor',c:[0x6f7a7c,0x7a6a58,0x5c6c70,0x8a5c44],g:0x5e605e},hill:{n:'Glass Hills',c:[0xc8b898,0xb8a890,0xa8907c,0xc4bca8],g:0x5f7a48},north:{n:'Northgate',c:[0xa87a5c,0x9a8c78,0x7c8a90,0xb49a80,0x8c5e4c],g:0x747068},mid:{n:'Midtown',c:[0x9a9690,0xb08a6c,0x7f8a8c,0xa46a54,0xc0b098],g:0x706c66},beach:{n:'Sunset Beach',c:[0xe0b8a0,0xb8d0c0,0xe4d4a8,0xa8c4d0,0xe0c8c0],g:0x8c8474}};
const distOf=(i,j)=>i<7?(j<=3?'hill':j>=11?'harbor':i>=3&&j<=8?'down':'old'):(j<=3?'north':j>=11?'beach':j<=7?(i<=10?'down':'strip'):'mid');
const PLACES=[['Glass Hills',-240,-300],['Old Town',-330,0],['Downtown',-150,-20],['Harbor',-250,320],['Northgate',180,-270],['The Strip',330,-60],['Midtown',150,150],['Sunset Beach',240,340],['Miller Farm',-600,215],['Pine Forest',-640,-120],['Mount Harlow',-745,-620],['Airport',270,-720]],SPLACES=[['School',210,176],['Mall',-270,230],['Church',-390,56],['Fire station',150,58],['Farm',-602,150],['Forest cabin',-722,-78],['Mountain top',-742,-700],['Airport',180,-636]];

/* ---- road network ---- */
const NODES=[],EDGES=[],NK=new Map;
function node(i,j){const k=i*100+j;let n=NK.get(k);if(n)return n;const z=NX(j),c=corner(i===0?0:i===N?N-1:3,j===0?0:j===N?N-1:3),R=60,d=R*(1-Math.SQRT1_2);n=c?{x:NX(i)-Math.sign(NX(i))*d,z:z-Math.sign(z)*d}:{x:i===6?rvX(z)-RVD:i===8?rvX(z)+RVD:NX(i),z};n.i=i;n.j=j;n.e=[];n.id=NODES.length;NODES.push(n);NK.set(k,n);return n}
const freeNode=(x,z)=>{const n={x,z,e:[],id:NODES.length};NODES.push(n);return n};
function road(a,b,p,o){const L=[0];for(let k=1;k<p.length;k++)L.push(L[k-1]+hyp(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));const e={a,b,p,L,len:L.at(-1),hw:8,ln:1,lim:12,k:'st',id:EDGES.length,...o};e.bb=[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];EDGES.push(e);a.e.push(e);b.e.push(e);return e}
// smooth line through points
const smoothLine=(q,st=4)=>{const o=[];for(let k=0;k<q.length-1;k++){const a=q[k-1]||q[k],b=q[k],c=q[k+1],d=q[k+2]||c,n=Math.max(2,Math.ceil(hyp(c[0]-b[0],c[1]-b[1])/st));for(let i=0;i<n;i++){const t=i/n,t2=t*t,t3=t2*t,f=m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t2+(3*b[m]-a[m]-3*c[m]+d[m])*t3);o.push([f(0),f(1)])}}o.push(q.at(-1));return o};
const HW={k:'hw',hw:HWW,ln:2,lim:21};
function segH(i,j){if(i===7)return false;if(j===0||j===N)return true;if(i===6)return BRIDGE.has(j);if(i===0||i===N-1)return HWJ.has(j)&&!SUP.some(s=>j>s.j0&&j<=s.j1&&i>=s.i0&&i<=s.i1);return!SUP.some(s=>j>s.j0&&j<=s.j1&&i>=s.i0&&i<=s.i1)}
function segV(i,j){if(i===7)return false;if(i===0||i===N)return true;if(j===0||j===N-1)return HWI.has(i)&&!SUP.some(s=>i>s.i0&&i<=s.i1&&j>=s.j0&&j<=s.j1);return!SUP.some(s=>i>s.i0&&i<=s.i1&&j>=s.j0&&j<=s.j1)}
{const arc=(x,z)=>{const sx=Math.sign(x),sz=Math.sign(z),cx=x-sx*60,cz=z-sz*60,p=[];for(let k=0;k<=8;k++){const a=k/8*Math.PI/4;p.push([cx+sx*60*Math.cos(Math.PI/4-a+0),cz+sz*60*Math.sin(Math.PI/4-a)])}return p};// from the middle of the corner to the side that runs along z
 for(let j=0;j<=N;j++)for(let i=0;i<N;i++)if(segH(i,j)){const a=node(i,j),b=node(i===6?8:i+1,j),h=j===0||j===N;let p=[[a.x,a.z],[b.x,b.z]];if(h&&(i===0||i===N-1)){const c=arc(i?HWC:-HWC,j?HWC:-HWC).map(([x,z])=>{const X=i?HWC:-HWC,Z=j?HWC:-HWC;return[X-Math.sign(X)*Math.abs(Z-z),Z-Math.sign(Z)*Math.abs(X-x)]});p=i?[[a.x,a.z],...c.reverse()]:[...c,[b.x,b.z]]}road(a,b,p,h?{...HW,br:i===6}:{br:i===6,lim:i===6?14:12})}
 for(let i=0;i<=N;i++)for(let j=0;j<N;j++)if(segV(i,j)){const a=node(i,j),b=node(i,j+1),h=i===0||i===N;let p=[[a.x,a.z],[b.x,b.z]];if(h&&(j===0||j===N-1)){const c=arc(i?HWC:-HWC,j?HWC:-HWC);p=j?[[a.x,a.z],...c.reverse()]:[...c,[b.x,b.z]]}else if(i===6||i===8){p=[];const s=i===6?-RVD:RVD,n=12;for(let k=0;k<=n;k++){const z=lerp(a.z,b.z,k/n);p.push([rvX(z)+s,z])}}road(a,b,p,h?HW:i===6||i===8?{k:'rv',hw:RDH,lim:13}:{})}
 const cv={k:'cv',hw:5.5,lim:10},H=(a,b,mid)=>road(a,b,smoothLine([[a.x,a.z],...mid,[b.x,b.z]]),cv);
 // the winding road in the hills
 {const h1=freeNode(-302,-318),h2=freeNode(-228,-286);H(node(1,2),h1,[[-344,-300],[-324,-318]]);H(h1,h2,[[-284,-300],[-262,-272]]);H(h2,node(4,2),[[-212,-306],[-194,-312],[-182,-302]]);H(node(3,1),h2,[[-240,-346],[-226,-322]]);H(node(2,3),h1,[[-300,-256],[-318,-278]])}
 // two bending streets that cross in the middle of Old Town
 {const c=freeNode(-298,6);H(node(1,7),c,[[-346,0],[-326,14]]);H(c,node(3,7),[[-274,-8],[-256,-2]]);H(node(2,6),c,[[-300,-46],[-286,-22]]);H(c,node(2,8),[[-310,28],[-298,46]])}
 // more neighbourhoods with bending roads
 {const a=freeNode(116,-374),b=freeNode(178,-350);H(node(8,1),a,[[88,-352],[102,-362]]);H(a,b,[[132,-392],[158,-384],[166,-362]]);H(node(10,0),b,[[184,-404],[200,-384],[196,-362]]);H(node(9,2),a,[[124,-318],[138,-336],[130,-356]]);H(b,node(11,1),[[204,-340],[222,-348]])}
 {const a=freeNode(-300,-393),b=freeNode(-178,-389);H(node(2,0),a,[[-302,-408]]);H(a,node(1,1),[[-322,-384],[-346,-388],[-358,-376]]);H(a,b,[[-276,-380],[-250,-398],[-222,-376],[-200,-394]]);H(node(4,0),b,[[-182,-408]]);H(b,node(5,1),[[-156,-378],[-136,-386],[-124,-376]])}
 {const a=freeNode(-352,-146),b=freeNode(-298,-154);H(node(1,4),a,[[-364,-166]]);H(node(1,5),a,[[-366,-136]]);H(a,b,[[-336,-136],[-314,-164]]);H(node(2,4),b,[[-294,-168]]);H(node(2,5),b,[[-306,-138]])}
 {const a=freeNode(116,364);H(node(8,13),a,[[84,366],[100,376]]);H(node(9,12),a,[[126,318],[134,336],[118,348]]);H(a,node(10,13),[[134,378],[152,356],[166,364]])}
 {const a=freeNode(390,72),b=freeNode(392,172);H(node(13,8),a,[[374,54]]);H(a,node(14,9),[[404,90],[410,112]]);H(node(13,9),a,[[376,108],[392,96]]);H(node(14,9),b,[[402,134],[386,150]]);H(b,node(13,10),[[388,190],[374,186]])}
 // country roads outside the ring: winding, one lane each way, cut into the hills
 {const ct={k:'cv',ct:1,hw:5.5,lim:14},C=(a,b,mid)=>road(a,b,smoothLine([[a.x,a.z],...mid,[b.x,b.z]]),ct),F=freeNode,pine=F(-705,-330),fork=F(-640,-565),north=F(-205,-602),farm=F(-600,138),lake=F(-770,20),air1=F(120,-600),air2=F(255,-602),top=F(-745,-704);
  C(node(0,4),pine,[[-470,-178],[-520,-205],[-560,-190],[-600,-235],[-600,-285],[-650,-300]]);C(pine,fork,[[-740,-380],[-700,-430],[-655,-450],[-680,-500]]);C(fork,north,[[-590,-590],[-530,-560],[-480,-600],[-420,-650],[-350,-625],[-300,-570],[-250,-585]]);C(north,node(4,0),[[-190,-560],[-215,-520],[-180,-475]]);
  C(node(0,9),farm,[[-470,122],[-520,100],[-560,118]]);{const cab=F(-706,-78);C(pine,cab,[[-690,-280],[-712,-225],[-684,-165],[-690,-115]]);C(cab,farm,[[-712,-35],[-680,15],[-690,60],[-640,95],[-622,125]])}C(farm,lake,[[-650,150],[-700,110],[-730,60]]);C(lake,pine,[[-800,-20],[-835,-90],[-820,-180],[-770,-230],[-760,-290]]);
  C(north,air1,[[-150,-622],[-95,-603],[-40,-600],[60,-600]]);C(air1,node(10,0),[[150,-575],[165,-530],[200,-490],[180,-455]]);C(air1,air2,[[160,-604],[210,-604]]);C(air1,air2,[[128,-630],[150,-641],[225,-641],[247,-628]]);C(air2,node(12,0),[[300,-600],[335,-565],[310,-520],[300,-470]]);
  C(fork,top,[[-590,-625],[-600,-690],[-650,-770],[-735,-805],[-815,-770],[-828,-690],[-790,-640],[-735,-650],[-715,-685]])}
 for(const n of NODES){n.sig=n.e.length>2&&n.i!==undefined&&!(n.e.some(e=>e.k==='cv')&&n.e.length<4);n.hw=n.e.some(e=>e.k==='hw')}}
// a point s metres along a road, and which way it runs there
function eAt(e,s,o=[]){const p=e.p,L=e.L;let k=1;if(p.length>2){let a=1,b=p.length-1;while(a<b){const m=a+b>>1;if(L[m]<s)a=m+1;else b=m}k=a}const a=p[k-1],b=p[k],l=L[k]-L[k-1]||1,t=(s-L[k-1])/l;o[2]=(b[0]-a[0])/l;o[3]=(b[1]-a[1])/l;o[0]=a[0]+(b[0]-a[0])*t;o[1]=a[1]+(b[1]-a[1])*t;return o}
// nearest place on one road: [distance along, distance from]
function eNear(e,x,z){let bs=0,bd=1e9;for(let k=1;k<e.p.length;k++){const a=e.p[k-1],b=e.p[k],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1),d=hyp(a[0]+dx*t-x,a[1]+dz*t-z);if(d<bd){bd=d;bs=e.L[k-1]+t*Math.sqrt(l2)}}return[bs,bd]}
function roadAt(x,z,ang){let q=null,bd=1e9;for(let r=40;r<1300&&!q;r*=4)for(const e of EDGES){if(x<e.bb[0]-r||x>e.bb[2]+r||z<e.bb[1]-r||z>e.bb[3]+r)continue;const[s,d]=eNear(e,x,z);let w=d;const t=eAt(e,s);if(ang!==undefined)w+=(1-Math.abs(Math.sin(ang)*t[2]+Math.cos(ang)*t[3]))*7;if(w<bd){bd=w;q={e,s,d,t}}}return q}
// driving distance from every crossing to a place
function roadField(x,z){const q=roadAt(x,z),D=new Float64Array(NODES.length).fill(1e9),H=[];const push=(n,d)=>{if(d<D[n.id]){D[n.id]=d;let i=H.length;H.push([d,n]);while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}}};push(q.e.a,q.s);push(q.e.b,q.e.len-q.s);while(H.length){const[d,n]=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[i],H[c]]=[H[c],H[i]];i=c}}if(d>D[n.id])continue;for(const e of n.e)push(e.a===n?e.b:e.a,d+e.len)}return{q,D,x,z}}
function roadRoute(x0,z0,x1,z1){const F=roadField(x1,z1),s=roadAt(x0,z0),o=[[x0,z0]],cut=(e,a,b)=>{const n=Math.max(1,Math.ceil(Math.abs(b-a)/(e.p.length>2?5:1e9)));for(let k=0;k<=n;k++){const q=eAt(e,lerp(a,b,k/n));o.push([q[0],q[1]])}};if(s.e===F.q.e){cut(s.e,s.s,F.q.s);o.push([x1,z1]);return o}let n=s.s+F.D[s.e.a.id]<s.e.len-s.s+F.D[s.e.b.id]?s.e.a:s.e.b;cut(s.e,s.s,n===s.e.a?0:s.e.len);const there=()=>n===F.q.e.a&&Math.abs(F.D[n.id]-F.q.s)<.6||n===F.q.e.b&&Math.abs(F.D[n.id]-F.q.e.len+F.q.s)<.6;for(let g=0;g<90&&!there();g++){let be=null,bd=1e9;for(const e of n.e){const m=e.a===n?e.b:e.a,d=e.len+F.D[m.id];if(d<bd){bd=d;be=e}}if(!be)break;const f=be.a===n;cut(be,f?0:be.len,f?be.len:0);n=f?be.b:be.a}cut(F.q.e,n===F.q.e.a?0:F.q.e.len,F.q.s);o.push([x1,z1]);return o}
// a random place on the roads between two distances from a point
let rpK='',rpL=null;function roadPick(x,z,r0,r1,o={}){let L=EDGES;if(x<-420||z<-420){const k=(x/20|0)+','+(z/20|0)+','+r1;if(k!==rpK){rpK=k;rpL=EDGES.filter(e=>!(x<e.bb[0]-r1||x>e.bb[2]+r1||z<e.bb[1]-r1||z>e.bb[3]+r1));rpL=rpL.flatMap(e=>Array(Math.ceil(e.len/90)).fill(e))}if(!rpL.length)return null;L=rpL}for(let t=0;t<(o.n||14);t++){const e=L[Math.random()*L.length|0];if(x<e.bb[0]-r1||x>e.bb[2]+r1||z<e.bb[1]-r1||z>e.bb[3]+r1){t-=.8;continue}const s=rnd(e.len),fw=Math.random()<.5?1:-1,q=eAt(e,s),off=fw*(e.ln>1?pick([4.6,8.8]):3.2),X=q[0]-q[3]*off,Z=q[1]+q[2]*off,d=hyp(X-x,Z-z);if(d<r0||d>r1)continue;return{x:X,z:Z,a:Math.atan2(q[2]*fw,q[3]*fw),e,s,fw}}return null}

/* ---- ground ---- */
const RZ=new Map,cellKey=(i,j)=>(i+14)*64+j+14;
function raiseG(x0,z0,x1,z1){const r={x0,z0,x1,z1};for(let i=blockOf(x0);i<=blockOf(x1);i++)for(let j=blockOf(z0);j<=blockOf(z1);j++){const k=cellKey(i,j);(RZ.get(k)||RZ.set(k,[]).get(k)).push(r)}return r}
const PIER={x:242,w:7,z1:556},zMax=x=>Math.abs(x-PIER.x)<PIER.w-.4?PIER.z1:x>62?502:x<-446?437:x<rvX(438)-RVW-1?456:437;
const lineDist=z=>{const k=lineOf(z);return[k,Math.abs(z-NX(k))]};
let TRG=null;function groundY(x,z){if(TRG){const y=TRG(x,z);if(y)return y}const i=blockOf(x),j=blockOf(z);if(i>=0&&j>=0&&i<N&&j<N){const b=BLK[j*N+i];if(b&&!b.no)return x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1?.15:0}
 if(z>438){if(Math.abs(x-PIER.x)<PIER.w)return .2;return x>62?Math.max(-1.75,.1-(z-438)*.026):.15}
 if(Math.abs(x)<BAND&&Math.abs(z)<412){const d=Math.abs(x-rvX(z)),[k,g]=lineDist(z),w=k===0||k===N?HWW:8;if(d<RVW+5.5)return BRIDGE.has(k)&&g<w?0:.15;if(d<RVD+RDH)return 0;return g<8?0:.15}
 const l=RZ.get(cellKey(i,j));if(l)for(const r of l)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)return .15;return 0}
const blockAt=(x,z)=>{const i=blockOf(x),j=blockOf(z);if(i<0||j<0||i>=N||j>=N)return null;const b=BLK[j*N+i];return b&&!b.no&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1?b:null};
const placeName=(x,z)=>{if(x<-446||z<-446)return landName(x,z);if(z>438)return x>60?'Sunset Beach':'Harbor';const i=clamp(blockOf(x),0,N-1),j=clamp(blockOf(z),0,N-1),s=supAt(i,j);if(s&&x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)return s.n;if(Math.abs(x)<BAND)return'Riverside';if(Math.max(Math.abs(x),Math.abs(z))>412)return'Ring Highway';return DIST[distOf(i,j)].n};
