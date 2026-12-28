// Full Auto: the missions on foot. You start near z=0 and the mission lies toward -z. One letter in a plan is 1.5 m.
import {fbm,noise2,ridge,smooth,lerp,clamp,hex,V3} from '../util.js';
import {COL} from '../props.js';
import {E,env,scatter,clearOf,DAY,SNOW,DES,URB,BLK,MER} from '../levels.js';
import {plan,cover} from './plan.js';
import {G1,K,U,GO,F,base,ring,wallRing} from './kit.js';
import {BIG} from './big.js';
import {NEW} from './more.js';
const ALL=[
// ---------------------------------------------------------------- 1
base({id:'fa_barn',name:'Red Barn',place:'Tamsin farmlands',task:'Clear the farm',light:'Morning',brief:'A squad has moved into a farm on the valley floor. Run in, clear the house, then the barn. Nobody is expecting you.',seed:301,par:150,heads:3,
 env:env.morning({az:200,cov:.4}),uniform:MER,ground:{base:'grass',alt:'dirt',road:'dirt',altAmt:.5},player:{x:-2,z:4,yaw:0},rect:[-34,-78,34,9],guns:['kr5','vz9'],
 height:(x,z)=>fbm(x*.012,z*.012,3,3)*.5+smooth(60,260,Math.abs(x))*26+smooth(-110,-340,z)*30,pads:[[-13,-29,14,8],[12,-58,17,8]],roads:[{p:[[-2,30],[-2,-6],[2,-30],[-6,-60],[-8,-120]],w:3}],
 build(k,S,R,w){const HS=plan(k,S,R,-23,-37,`
#WW#D##WW##
#....#....#
W.E..#..f.W
#....D....#
#t...#.E..#
##D###D####
#..l......#
W.....T.l.W
#.........#
##WW#D#WW##`,{wall:'plaster',col:[1,.93,.80],floor:'floorwood',ceil:G1(.75),roofM:'roof',band:[.42,.30,.2],gable:3.2});
  const BN=plan(k,S,R,3,-70,`
####DD####D#
#..........#
#.c......c.#
#..l....l..#
W....E.....W
#.C........#
#.......p..#
#..l..E.l..#
W.c......C.W
#..........#
#p........c#
####DDD#####`,{wall:'planks',col:[1.0,.34,.26],h:5,floor:'dirt',ceilM:'planks',ceil:G1(.55),roofM:'corr',roofC:[.62,.62,.62],beams:3,skirt:0,gable:4.2,edgeC:[1.2,1.15,1.05]});
  for(let i=0;i<9;i++)k.hay(R.range(-16,14),R.range(-24,-7),R()*3);k.hay(24,-40);k.hay(26,-37.6,1);k.hay(25,-38.8,.4);k.truck(-26,-50,.4,{col:COL.drab,bed:'open'});k.jeep(20,-28,1.2,{col:COL.sand});k.silo(27,-66,2.4,11);k.rail([[-30,-12],[-9,-12]]);k.rail([[5,-12],[30,-12]]);k.crate(-6,-44);k.crate(-5,-43,.4,.8);k.logs(-27,-20,.3);k.logs(-14,-52,1.3);k.barrel(1,-39);S.boomer(1.7,-38.4);S.boomer(17,-46);k.pole(-20,-6,7);k.pole(18,-6,7);
  S.ammo(-1.5,-1.5);S.stash(HS,'armor','med');S.stash(BN,'nade');S.find('intel',-10.6,-34.6);k.hay(-14,22);k.hay(10,14,1);k.hay(16,30,.4);k.logs(-20,8,.4);k.rail([[-30,2],[-10,2]]);k.rail([[6,2],[30,2]]);S.troop('guard',5,-3,{ry:-2.4,pose:'smoke'});S.walk(4,-24);S.walk(-8,-46);S.troop('guard',20,-31,{ry:.4,pose:'smoke'});S.troop('guard',-24,-46,{ry:.6});S.troop('guard',9,-52,{ry:0});ring(k,this.rect,{wire:[1,.6,.3]});
  S.trees(scatter(R,270,[-300,-420,300,80],(x,z)=>(Math.abs(x)>42||z<-90||z>48)&&noise2(x*.02,z*.02,3)>-.35,['oak','oak','fir'],[.8,1.3]));S.grass({h:.55})},
 goals:[K('Clear the farm')],tips:['Hold left-click for full auto. Right-click to aim. Shift to sprint.','G throws a grenade. Red barrels explode.','Walk over the fallen to take their ammo.']}),
// ---------------------------------------------------------------- 2
base({id:'fa_alley',name:'Back Alley',place:'Old Veren',task:'Clear the block',light:'Overcast',brief:'Shops, stairwells and blind corners. They hold one city block, and more are coming down the street when they hear you.',seed:302,par:200,heads:4,
 env:env.overcast({fog:.002}),uniform:URB,ground:{base:'asphalt',alt:'gravel',road:'asphalt',altAmt:.2},player:{x:0,z:3,yaw:0},rect:[-27,-84,27,8],guns:['vz9','as12'],
 height:(x,z)=>0,splat:()=>[0,0,0,0],
 build(k,S,R,w){const B={floors:4,wall:'brick',roof:'flat',lit:.2,litK:2,broken:.1};for(const[z,d]of[[20,22],[-4,22],[-28,22],[-52,22],[-76,22]])for(const s of[-1,1])k.building(s*34,z,s*-Math.PI/2,{...B,w:d,d:13,wall:R.pick(['brick','plaster','concrete']),col:R.pick([[1,.9,.8],[.85,.86,.9],[1,.96,.9]])});k.building(0,-92,0,{...B,w:52,d:14,floors:5});k.building(0,44,Math.PI,{...B,w:52,d:14});
  const A1=plan(k,S,R,-25,-26,`
#WWWD##WW##D##
#....#.......#
#.t..#..l..E.W
W....D.......#
#..l.#s......W
#.E..#s....t.#
##D###########`,{wall:'brick',floor:'planks',col:[1,.8,.7]});
  const A2=plan(k,S,R,6,-30,`
##D##WWW####
#..#.......#
#..D..l..E.#
W..#.......W
#.l#..tt...W
#..#.......#
##D##WWWDD##`,{wall:'plaster',col:[.80,.88,.84],band:[.1,.22,.2]});
  plan(k,S,R,-13,-62,`
###WW#DD#WW####
#......#......#
W..l.c.D..l...W
#.E....#....E.#
#...c..#.f....#
###D######DD###
#..........l..#
W..l..s.s.....W
#....E..s..c..#
#.............#
##WW##DD##WW###`,{wall:'concrete',col:[.95,.92,.86],floor:'concrete'});
  for(const[x,z,w1,d,f]of[[-20.5,-39,10,10,3],[17,-42,11,9,4],[-21,-72,9,12,3],[19,-70,10,13,3],[-1,-34.5,5,4,1]])k.building(x,z,0,{floors:f,w:w1,d,wall:R.pick(['brick','plaster']),roof:'flat',lit:.2,litK:2,col:R.pick([[1,.88,.78],[.86,.86,.88]])});k.b('brick',-9,0,-42,.3,2.4,6,0,[1,.85,.75],{cover:0,noStand:1});k.b('brick',11.6,0,-34,.3,2.4,5,0,[1,.85,.75],{cover:0,noStand:1});
  cover(k,S,R,[-24,-80,24,-3],17,['j','j','c','b','C','p','r'],[[0,3,6]],4.4);k.jeep(-11,-37,.4,{col:COL.blue});k.truck(3,-41,1.5,{col:COL.drab});k.jeep(9,-10,1.3,{col:COL.grey});for(const[x,z]of[[-25.5,-12],[25.5,-34],[-25.5,-56],[25.5,-72]])k.street(x,z,x<0?Math.PI/2:-Math.PI/2,{i:40});S.ammo(3,1);S.ammo(-14,-46);S.stash(A1,'armor','nade');S.stash(A2,'med','ammo');k.jeep(-10,25,.2,{col:COL.blue});k.truck(9,17,-.3,{col:COL.drab});k.jeep(-13,8,1.5,{col:COL.rust});cover(k,S,R,[-24,2,24,30],9,['c','p','b','C'],[[0,33,6],[0,20,3]],5);for(const[x,z]of[[-25.5,26],[25.5,10]])k.street(x,z,x<0?Math.PI/2:-Math.PI/2,{i:40});S.troop('guard',-3,8,{ry:-.4,pose:'smoke'});S.walk(10,3);
  S.walk(-1,-20);S.walk(8,-38);S.walk(16,-54);S.troop('mg',-6,-76,{ry:0,hold:1});for(const[x,z]of[[-12,-81],[-8,-81],[8,-81],[12,-81],[0,-81]])S.troop('guard',x,z,{w:1})},
 waves:[{id:1,z:-48,say:'More of them, coming in from the far end of the street!'}],goals:[K('Clear the city block')],tips:['Your second gun is a shotgun. Scroll or press Q to switch.']}),
// ---------------------------------------------------------------- 3
base({id:'fa_shift',name:'Night Shift',place:'Warehouse 12',task:'Steal the papers',light:'Night, lamps on',brief:'Somewhere in this warehouse is the list of every weapon they have sold. Find both computers, then get out the way you came.',seed:303,par:210,heads:4,night:1,vis:.75,
 env:env.night({cov:.5}),uniform:BLK,ground:{base:'asphalt',alt:'gravel',road:'asphalt'},player:{x:0,z:5,yaw:0},rect:[-32,-72,32,9],guns:['kr5','as12'],height:()=>0,splat:()=>[0,0,0,0],
 build(k,S,R,w){const P=plan(k,S,R,-30,-66,`
########################################
#......s..s..s..s....#.......#........W#
#..l...s..s..s..s..l.#..t..E.#..l..E..#
#......s..s..s..s....D.......D........#
#..E...............E.#...l...#.t......#
#....................#.......#........#
#..C...s..s..s..s..p.####D########DD###
#......s..s..s..s....#................#
#..l...s..s..s..s..l.#...l........l...#
#......s..s..s..s....D......c....C....#
#....................D..........p.....#
#..p...E....l....C...#..c.............W
#....................####DD####..l....#
#......s..s..s..s....#........#.......#
#..l...s..s..s..s..l.#..l...m.D...E...#
#......s..s..s..s....#........#.......#
#.................E..D..m.....#..C....#
#..C..c.....p........#......E.#.......#
#..........l.........#........#..l....#
#########DDD############WW########DD###`,{wall:'concrete',h:4.6,beams:4,col:[.82,.84,.86],band:[.5,.38,.04],roofM:'corr'});
  S.use(P.X(24),P.Z(2)+.9,{tag:'pc',label:'Copy the files',time:2.2,h:.8,say:'First list copied.'});S.use(P.X(31),P.Z(4)+.9,{tag:'pc',label:'Copy the files',time:2.2,h:.8});
  cover(k,S,R,[-28,-33,28,-2],18,['v','p','j','C','b','r'],[[0,5,7],[-13,-35,5],[24,-35,5]],5);for(const x of[-22,-7,22])k.street(x,-1,Math.PI,{i:60,r:26});S.ammo(4,3);S.stash(P,'armor','med','nade');S.find('intel',P.X(22),P.Z(3));k.truck(-9,20,.1,{col:COL.drab});k.container(9,23,0,COL.rust);k.container(9.2,14,.0,COL.blue);k.container(-20,12,1.57,COL.teal);k.crate(5,26,.2);k.crate(5.3,24.9,.6,.8);k.street(-14,28,Math.PI*.9,{i:50,r:22});k.street(16,8,-1.57,{i:50,r:22});S.troop('guard',3,11,{ry:2.2,pose:'smoke'});S.walk(-12,6);S.ammo(P.X(28),P.Z(10));S.walk(-12,-20);S.walk(14,-18);S.troop('guard',-14,-33,{ry:.2});wallRing(k,this.rect,'concrete',3.4);
  for(const[x,z]of[[-29,-3],[-27,-6],[28,-4],[29,-8],[26,-12],[-26,-12]])S.troop('guard',x,z,{w:1})},
 waves:[{id:1,goal:0,say:'They know. Fight your way back to the gate.'}],seq:1,goals:[U('Copy both shipping lists','pc'),GO('Get back to the gate',0,5,5)],tips:['Hold E at a computer to copy its files.']}),
// ---------------------------------------------------------------- 4
base({id:'fa_port',dress:{guard:['work','casual',0]},name:'Dead Weight',place:'Port of Lund',task:'Clear the dock',light:'Rain',brief:'A container yard in the rain. Every gap is a firing lane, for you and for them. Keep moving and do not stand in the long rows.',seed:304,par:220,heads:4,
 env:env.storm({rain:.7,fog:.004,exp:1.7}),uniform:URB,ground:{base:'concrete',alt:'asphalt',road:'asphalt',altAmt:.4},player:{x:-24,z:4,yaw:-.3},rect:[-34,-88,34,8],guns:['sk7','vz9'],height:()=>0,splat:()=>[0,0,0,0],
 build(k,S,R,w){const C=[COL.blue,COL.rust,COL.teal,COL.orange,COL.grey,COL.red];for(let r=0;r<6;r++){const z=-13-r*13;for(let i=0;i<6;i++){const x=-27+i*10.6+(r%2)*2.4;if((r*7+i*3)%5===0)continue;const ry=(r+i)%3===0?0:Math.PI/2;k.container(x,z,ry,R.pick(C));if(R()<.55)k.container(x+(R()-.5)*.3,z+(R()-.5)*.3,ry,R.pick(C),{y:k.gy(x,z)+2.5})}}
  cover(k,S,R,[-31,-84,31,-3],24,['c','C','p','b','r','r','k'],[[-24,4,6]],4);k.crane(8,-46,0,{y:0,h:20});k.truck(-3,-20,1.4,{col:COL.drab});k.truck(24,-60,.2,{col:COL.olive,bed:'open'});for(const[x,z,q]of[[-32,-20,1.57],[32,-34,-1.57],[-32,-58,1.57],[32,-76,-1.57]])k.street(x,z,q,{i:120,r:34,h:8});
  plan(k,S,R,-31,-85,`
#WWWWD##
#..t...W
D..l..E#
#.O....#
##WWWD##`,{wall:'corr',floor:'planks',col:[.8,.85,.9]});
  S.ammo(-27,1);S.ammo(3,-52);for(const[x,z]of[[-10,-20],[14,-26],[-22,-40],[4,-58],[24,-46],[-6,-72]])S.walk(x,z);S.troop('mg',20,-82,{ry:0,hold:1});S.troop('mg',-14,-60,{ry:.3,hold:1});for(const[x,z]of[[30,-85],[26,-85],[10,-85],[4,-85],[-10,-85],[-14,-85]])S.troop('guard',x,z,{w:1});wallRing(k,this.rect,'concrete',3)},
 waves:[{id:1,clear:4,say:'A second crew is coming off the ship!'}],goals:[K('Clear the container yard')]}),
// ---------------------------------------------------------------- 5
base({id:'fa_trench',name:'Mud Line',place:'The Karsk front',task:'Blow up three guns',light:'Grey dawn',brief:'Three howitzers sit behind a trench line. Go through the trenches, not over them, and put a charge on every gun.',seed:305,par:260,heads:5,
 env:env.overcast({fog:.0055,exp:1.15,sat:.8}),uniform:DAY,ground:{base:'dirt',alt:'dirt',road:'dirt',tint:'#b7a894',altAmt:.6},player:{x:0,z:5,yaw:0},rect:[-40,-108,40,9],guns:['lm6','as12'],
 height:(x,z)=>{const T=(d,w=1.35)=>smooth(w+.9,w,Math.abs(d));let t=0;const m=Math.sin(x*.16)*2.6;t=Math.max(t,T(z+24-m),T(z+58+Math.sin(x*.13+2)*3));for(const[q,s]of[[-24,1],[2,-1],[26,1]])t=Math.max(t,z<-22&&z>-60?T(x-q-Math.sin(z*.22*s)*2.2):0);t=Math.max(t,z>-26&&z<31?T(x-Math.sin(z*.25)*2):0);if(Math.abs(x)>36)t*=smooth(39,36,Math.abs(x));const c=fbm(x*.09,z*.09,3,5)*.8;return c*(1-t)-1.75*t+smooth(60,200,Math.abs(x))*14+smooth(-130,-300,z)*20},
 pads:[[-24,-88,8,5,.2],[2,-94,8,5,.2],[27,-86,8,5,.2]],
 build(k,S,R,w){const gun=(x,z,i)=>{const y=k.gy(x,z);k.b('paint',x,y+.35,z,1.5,.5,2.2,0,COL.olive,{ch:.05,cover:1});for(const s of[-1,1]){k.g('plain').cyl(.55,.55,.22,20,w.THREE?new w.THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(x+s*.95,y+.55,z):null,[.05,.05,.05]);k.b('paint',x+s*.72,y+.85,z+.7,1.0,1.1,.07,s*-.15,COL.olive,{nc:1});k.rod('paint',V3(x+s*.3,y+.4,z-.8),V3(x+s*1.3,y+.1,z-3.6),.09,COL.olive,8)}k.rod('paint',V3(x,y+1.1,z-1.2),V3(x,y+2.6,z+3.4),.13,COL.olive,14);k.rod('paint',V3(x,y+1.0,z-1),V3(x,y+1.7,z+1.1),.2,COL.olive,14);k.nest(x,z,0,4.6,5);S.use(x,z-1.2,{tag:'gun',label:'Plant the charge',time:1.8,h:.9,bomb:1,by:.9,bz:.3,fn:it=>{const G=S.G;G.after(9,()=>{G.run.bang(V3(x,y+1,z),1.5,1);G.fx.smoke({x,y:y+.8,z,s:1.2,a:.7});G.fx.smoke({x,y:y+.4,z,s:.9,fire:1,rate:14})});G.run.radio('Charge set. Nine seconds. Get clear!')}})};gun(-24,-88,0);gun(2,-94,1);gun(27,-86,2);
  for(const z of[-24,-58])for(let x=-34;x<=34;x+=6.5){const m=z===-24?Math.sin(x*.16)*2.6:-Math.sin(x*.13+2)*3;if(R()<.75)k.bags(x,z+m+2.7,-(z===-24?.2:.1),4,3)}
  for(let i=0;i<14;i++){const x=R.range(-36,36),z=R.pick([-12,-14,-40,-44,-70,-72])+R.range(-2,2);k.fence([[x-4,z],[x+4,z+R.range(-1,1)]],{h:1.0,wire:[1,.7,.4,.15]})}for(let i=0;i<12;i++)k.b('bark',R.range(-38,38),-.3,R.range(-100,-4),.3,R.range(1.2,3.4),.3,0,G1(.4),{cover:0,ch:.05});
  cover(k,S,R,[-36,-104,36,-6],20,['k','x','L','c','b'],[[0,5,6],[-24,-88,6],[2,-94,6],[27,-86,6]],5);S.ammo(.5,27);S.ammo(-8,-57);S.find('armor',-.6,17);S.find('nade',Math.sin(-1.5)*2,-7.5);S.find('med',12,-21.4);k.bags(-5,24,.2,4,3);k.bags(6,13,-.1,4,3);k.bags(-6,3,0,4,3);for(const[x,z]of[[-9,30],[8,22],[-12,12],[14,4]])k.fence([[x-4,z],[x+4,z+1]],{h:1.0,wire:[1,.7,.4,.15]});S.troop('guard',1.6,-14,{ry:.4,pose:'smoke'});S.ammo(16,-24.5);
  for(const[x,z]of[[-20,-23],[14,-23],[30,-26],[-30,-57],[-6,-58],[20,-60],[-24,-42],[26,-42]])S.troop('guard',x,z,{ry:0,sweep:1});for(const[x,z]of[[-24,-82],[6,-88],[24,-80]])S.troop('mg',x,z,{ry:0,hold:1});for(const[x,z]of[[-30,-94],[-18,-94],[-4,-100],[10,-100],[22,-94],[34,-92]])S.troop('guard',x,z,{w:1});S.trees(scatter(R,120,[-200,-300,200,60],(x,z)=>Math.abs(x)>48||z<-116,['dead','dead','pine'],[.7,1.1]))},
 waves:[{id:1,z:-66,say:'Gun crews coming at you!'}],seq:0,goals:[U('Put a charge on each howitzer','gun')],tips:['The trenches keep you out of their fire. Drop in and work your way forward.']}),
// ---------------------------------------------------------------- 6
base({id:'fa_cold',name:'Cold Storage',place:'Station Ulven',task:'Clear the station',light:'Snowfall',brief:'The station from Whiteout, but this time from the inside. Three buildings, one yard between them, and snow in your eyes.',seed:306,par:220,heads:5,vis:.8,
 env:env.snow({fog:.010,snow:.8,cov:.95}),uniform:SNOW,ground:{base:'snow',alt:'snow',slope:'rock',road:'dirt',rockTint:'#aab0b8'},player:{x:0,z:5,yaw:0},rect:[-34,-82,34,9],guns:['kr5','hr8'],
 height:(x,z)=>fbm(x*.02,z*.02,3,8)*.6+smooth(50,170,Math.abs(x))*24+smooth(-100,-260,z)*30,pads:[[0,-40,48,10,0]],
 build(k,S,R,w){const C1=plan(k,S,R,-32,-34,`
###WW##D###WW##
#......#......#
W..e.e.#..B.B.W
#......D......#
#..l...#...l..#
#.E....#..E...#
#####D######DD#`,{wall:'corr',col:[.75,.82,.88],floor:'concrete',lampC:'#dfeaff'});
  const C2=plan(k,S,R,6,-44,`
###D####WW####WW#
#...#...........#
W.B.#..l...m....W
#...D........E..#
#.l.#...m....l..#
#B..#.......C...#
#...D..E........#
####D###WW##DD###`,{wall:'concrete',col:[.84,.88,.9],lampC:'#dfeaff'});
  const C3=plan(k,S,R,-26,-78,`
####WW###DD###WW####
#.......#....#.....#
#.t..l..D..l.D.B.B.#
W.......#.E..#.....W
#..E....#....#..l..#
####D####.######D###
#..................#
W..l...C....p...l..W
#......E...........#
#...p........C...E.#
###WW####DDD###WW###`,{wall:'corr',col:[.95,.55,.30],h:3.6,floor:'concrete',lampC:'#dfeaff'});
  cover(k,S,R,[-30,-54,30,-4],15,['v','c','C','b','r','p'],[[0,5,6]],5);k.tank(28,-60,3,6);k.tank(28,-67.4,3,6);k.mast(20,-74,26);k.apc(-6,-46,.6,{col:COL.white});k.heli(24,-14,.7,{col:COL.orange});for(const[x,z,q]of[[-10,-20,0],[10,-24,0],[-12,-52,.5],[14,-54,2]])k.street(x,z,q,{i:200,r:30,col:'#ffcf96'});
  S.ammo(2,1);S.ammo(-2,-50);S.stash(C1,'armor');S.stash(C2,'med','nade');S.stash(C3,'ammo');k.hut(-13,17,.8,{lit:.9,litK:3});k.apc(12,20,2.4,{col:COL.white});k.logs(-8,24,.3);cover(k,S,R,[-26,0,26,28],10,['R','R','c','R'],[[0,33,6],[-13,17,6],[12,20,6]],6);S.troop('guard',-8.5,14,{ry:1.2,pose:'smoke'});S.walk(6,6);S.walk(-4,-30);S.walk(8,-16);S.walk(4,-56);S.troop('mg',2,-54,{ry:0,hold:1});for(const[x,z]of[[30,-80],[26,-80],[-30,-46],[-31,-42],[31,-48]])S.troop('guard',x,z,{w:1});ring(k,this.rect);S.trees(scatter(R,200,[-240,-300,240,70],(x,z)=>Math.abs(x)>46||z<-94||z>44,['fir'],[.7,1.2]))},
 waves:[{id:1,clear:5,say:'Patrol coming back in from the snow!'}],goals:[K('Clear Station Ulven')]}),
// ---------------------------------------------------------------- 7
base({id:'fa_bazaar',dress:{guard:['casual','suit','casual','work'],officer:'boss'},name:'Black Market',place:'Al Sahra',task:'Get the dealer',light:'Noon, desert',brief:'The arms dealer eats lunch in the back of the market with four bodyguards. Get to him through the stalls. He will not wait for you.',seed:307,par:200,heads:4,
 env:env.desert({az:150}),uniform:DES,ground:{base:'sand',alt:'dirt',road:'sand'},player:{x:-4,z:4,yaw:0},rect:[-32,-84,32,8],guns:['sk7','as12'],height:(x,z)=>0,splat:()=>[0,0,0,.2],
 build(k,S,R,w){const M={wall:'plaster',roof:'flat',lit:0,frame:[.2,.3,.34],ww:.9,wh:1.1,parapet:.7,clutter:1};for(const s of[-1,1])for(let z=39;z>-84;z-=15)k.building(s*39,z-2,s*-Math.PI/2,{...M,w:14.4,d:12,floors:R.int(2,3),col:R.pick([[1,.86,.66],[1,.9,.74],[.95,.80,.62]])});k.building(0,-92,0,{...M,w:64,d:12,floors:3,col:[1,.88,.7]});k.building(0,47,Math.PI,{...M,w:64,d:12,floors:2,col:[1,.88,.7]});
  const awn=[[.60,.09,.06],[.08,.26,.34],[.62,.42,.08],[.12,.32,.14],[.5,.5,.46]];const stall=(x,z,ry)=>{const c=R.pick(awn),y=0,s=Math.sin(ry),q=Math.cos(ry),p=(a,b)=>[x+a*q+b*s,z-a*s+b*q];for(const a of[-1.5,1.5])for(const b of[-1,1]){const[u,v]=p(a,b);k.rod('planks',V3(u,y,v),V3(u,y+2.3+(b<0?.35:0),v),.045,G1(.8),6)}k.g('cloth').box(3.4,.04,2.5,w.THREE?new w.THREE.Matrix4().makeRotationFromEuler(new w.THREE.Euler(.16,ry,0,'YXZ')).setPosition(x,y+2.5,z):null,c.map(v=>v*1.6));const[u,v]=p(0,.7);k.b('planks',u,y,v,3.0,.85,.7,ry,[.75,.6,.45],{cover:1});for(let i=0;i<6;i++){const[a,b]=p(-1.2+i*.48,.7);k.b('cloth',a,y+.85,b,.36,.12+R()*.2,.44,ry,R.pick([[.9,.5,.08],[.6,.12,.05],[.25,.4,.08],[.8,.7,.4]]),{nc:1,ch:.03})}};
  for(let z=26;z>-54;z-=8.4)for(const x of[-20,-9,4,16])if(R()<.8)stall(x+R.range(-1.4,1.4),z+R.range(-1,1),R.pick([0,Math.PI,Math.PI/2]));
  const BZ=plan(k,S,R,-15,-82,`
###D####WWWW####D###
#...#..........#...#
W.B.#..l..O.l..#.p.W
#...D......T...D...#
#.l.#..S....S..#.l.#
#...#..........#.C.#
#.####D######D####.#
#..................#
W..l...S..l..S..l..W
#..................#
####DD###LLLL###DD##`,{wall:'plaster',col:[1,.86,.64],floor:'planks',fcol:[.9,.7,.55],band:[.10,.34,.36],h:3.4,offTag:'dealer'});
  cover(k,S,R,[-28,-60,28,-4],24,['c','p','b','r','C','k'],[[-4,4,6]],4);k.truck(24,-20,.2,{col:COL.sand});k.jeep(-26,-34,2,{col:COL.rust});S.ammo(-1,1);S.ammo(12,-58);S.stash(BZ,'med','nade');S.find('armor',-24,14);S.find('intel',21,-6);S.troop('guard',2,12,{ry:.4,pose:'smoke'});S.walk(-14,4);for(const[x,z]of[[-14,-16],[10,-14],[0,-30],[-20,-36],[22,-40],[8,-50],[-10,-54]])S.walk(x,z);for(const[x,z]of[[-30,-66],[-29,-70],[30,-66],[29,-70]])S.troop('guard',x,z,{w:1})},
 waves:[{id:1,z:-52,say:'His bodyguards are cutting you off on both sides!'}],goals:[K('Take down the arms dealer','dealer'),GO('Leave by the front of the market',-4,4,6)],seq:1}),
// ---------------------------------------------------------------- 8
base({id:'fa_blackout',name:'Blackout',place:'Veren power station',task:'Cut the power',light:'Night',brief:'Three generators keep their radar alive. Put a charge on each, then get out before the garrison closes the gate.',seed:308,par:240,heads:5,night:1,vis:.7,blink:1,
 env:env.night({cov:.7,az:20}),uniform:BLK,ground:{base:'gravel',alt:'asphalt',road:'asphalt',altAmt:.6},player:{x:-22,z:5,yaw:-.2},rect:[-34,-86,34,9],guns:['kr5','vz9'],height:()=>0,
 build(k,S,R,w){const P=plan(k,S,R,-12,-78,`
#####WW#####DD####WW####
#.........#...........m#
#..g......#...l....g...#
W.........D............W
#..l......#....E.......#
#.....E...#........C...#
####D####D#####DD#######
#....#........#........#
#.e..#..l..E..#..l..e.e#
#.e..D........D........#
W....#...t....#....E...W
#.l..#........#........#
####DD###D########D#####
#......................#
#..C....l...g...l....m.#
W...............E......W
#..E.........p.........#
####WW###DDD####WW######`,{wall:'concrete',col:[.8,.8,.76],h:4,beams:4,band:[.55,.42,.03],lampI:26});
  for(const[x,z]of P.at.g){S.use(x,z,{tag:'gen',label:'Plant the charge',time:1.7,h:.8,bomb:1,by:.9,bz:.56,say:'Charge set.'})}
  for(let i=0;i<5;i++){const x=-27,z=-26-i*9;k.b('paint',x,0,z,3.2,2.3,2.4,0,[.22,.25,.24],{ch:.06});for(let q=0;q<3;q++)k.g('steel').cyl(.10,.16,.9,10,w.THREE?new w.THREE.Matrix4().setPosition(x-1+q,2.75,z):null,[.35,.2,.12])}k.mast(24,-24,24);k.mast(-20,-80,24);cover(k,S,R,[-18,-46,30,-4],24,['v','j','k','C','b','r'],[[-22,5,6]],5);
  for(const[x,z,q]of[[-20,-14,0],[6,-14,0],[28,-30,-1.57],[-20,-46,1.57]])k.street(x,z,q,{i:90,r:30});S.ammo(-25,2);S.stash(P,'armor','med','nade','intel');k.container(-28,20,0,COL.grey);k.container(-15,16,.2,COL.rust);k.truck(-4,24,1.4,{col:COL.drab});k.crate(-20,27);k.crate(-17,9,.3,1.1);cover(k,S,R,[-14,0,30,32],10,['v','c','p','b','C'],[[-22,33,7]],6);S.troop('guard',-23,8,{ry:.5,pose:'smoke'});S.walk(-12,4);S.ammo(P.X(15),P.Z(8));S.walk(-6,-18);S.walk(16,-36);S.walk(-18,-38);S.troop('mg',2,-46,{ry:0,hold:1});for(const[x,z]of[[30,-4],[26,-7],[31,-10],[10,-5],[14,-8],[-30,-14],[-31,-18]])S.troop('guard',x,z,{w:1});ring(k,this.rect,{h:3});
  S.hook=()=>{}},
 waves:[{id:1,goal:0,say:'The garrison is awake. Back to the gate, now!'}],seq:1,goals:[U('Put a charge on three generators','gen'),GO('Reach the gate',-22,5,5)]}),
// ---------------------------------------------------------------- 9
base({id:'fa_cells',name:'Cell Block',place:'Fort Aldern prison',task:'Free three prisoners',quiet:24,light:'Indoors',brief:'Three of our pilots are behind these doors. Open the cells and keep your shots off the men inside.',seed:309,par:230,heads:5,dim:1,
 env:env.overcast({exp:1.05}),uniform:URB,ground:{base:'concrete',alt:'asphalt',road:'asphalt'},player:{x:0,z:4,yaw:0},rect:[-31,-76,31,8],guns:['vz9','as12'],height:()=>0,splat:()=>[0,0,0,0],
 build(k,S,R,w){const P=plan(k,S,R,-30,-74,`
#########################################
#...#...#...#...#...#...#...#...#...#...#
#.B.#.B.#.B.#.B.#.B.#.B.#.B.#.B.#.B.#.B.#
##D###D###D###D###D###D###D###D###D###D##
#...........E...........................#
#..l.....l.......l......l.....l....E.l..#
#...................T...................#
#.....E...........................C.....#
##D###D###D###D###DDD###D###D###D###D####
#...#...#...#...##...##...#...#...#...#.#
#.B.#.B.#.B.#.B.#..l..#.B.#.B.#.B.#.B.#.#
#...#...#...#...#.....#...#...#...#...#.#
#################.....###################
#......#........#.....#.........#.......#
#.l..t.D...l....D.....D....l....D..e.e..#
#......#.....E..#..k..#..E......#.......#
#..O...#..s.s...#.....#.....tt..#..l..E.#
#......#........##DDD##.........#.......#
####D####D##WW#........###WW##D###D######
#.................l.....................#
W...C.....E.................E....C......W
#..l...........k...k.............l......#
#.......................................#
##WWW#####WWW####DDDD####WWW#####WWW#####`,{wall:'concrete',col:[.70,.76,.74],h:3.3,floor:'concrete',band:[.10,.20,.18],lampC:'#e8f2ff',lampI:28});
  for(const[i,j]of[[6,2],[30,2],[10,10]]){const x=P.X(i)-1,z=P.Z(j);const a=S.hostage(x,z,{ry:0});S.use(P.X(i),P.Z(j===2?3:8),{tag:'cell',label:'Free the pilot',time:1.4,h:1,fn:()=>{a.join()},say:'Pilot freed. Stay down until we clear the block!'})}
  cover(k,S,R,[-27,-38,27,-4],24,['j','k','c','C','p','j','v'],[[0,4,6]],5);k.jeep(-20,-10,1,{col:COL.olive});k.truck(20,-14,.3,{col:COL.drab});for(const x of[-20,20])k.tower(x,-30,0,{h:6,metal:1});S.ammo(4,2);S.ammo(P.X(19),P.Z(13));S.walk(-8,-22);S.walk(12,-26);S.troop('guard',4,-33,{ry:0});wallRing(k,this.rect,'concrete',4.4);for(const[x,z]of[[-28,-4],[-28,-8],[28,-4],[28,-8]])S.troop('guard',x,z,{w:1})},
 waves:[{id:1,goal:0,say:'Reinforcements in the yard. Finish them.'}],seq:1,goals:[U('Open the three cells','cell'),K('Clear the prison')]}),
// ---------------------------------------------------------------- 10
base({id:'fa_bridge',name:'Hold the Bridge',place:'River Selk',task:'Hold 2:30',light:'Dusk',brief:'Our convoy crosses in two and a half minutes. Until then the bridge is yours alone, and they want it back.',seed:310,par:200,heads:8,ammo:1.5,nades:5,noNade:0,
 env:env.dusk({az:200,el:9}),uniform:DAY,ground:{base:'grass',alt:'dirt',road:'asphalt'},player:{x:0,z:-6,yaw:0},rect:[-22,-96,22,16],guns:['lm6','kr5'],navY:.2,
 height:(x,z)=>{const r=smooth(20,34,z)*0;return -7.5*smooth(-14,-20,z)*smooth(-56,-50,z)*(1)+smooth(60,220,Math.abs(x))*20*(z<-60||z>0?1:.3)+fbm(x*.03,z*.03,3,4)*.4*(z<-60?1:.2)},roads:[{p:[[0,70],[0,14]],w:5},{p:[[0,-88],[0,-180]],w:5}],
 build(k,S,R,w){w.addWater(-4.6);k.b('concrete',0,-.93,-35.5,11,.96,61,0,G1(.9),{cover:0});k.b('asphalt' in k.w.T?'asphalt':'concrete',0,.0,-35.5,7.6,.05,61,0,G1(.55),{nc:1});for(const s of[-1,1]){k.b('concrete',s*5.3,0,-35.5,.35,.85,59,0,G1(.95),{cover:1});for(let z=-8;z>-64;z-=6)k.b('steel',s*5.3,.85,z,.12,.5,.12,0,G1(.2),{nc:1});for(const z of[-24,-46])k.b('concrete',s*3.6,-9,z,1.8,8.2,2.4,0,G1(.75),{cover:0})}
  k.bags(-3.2,-12,0,3.2,5,{y:.05});k.bags(3.2,-12,0,3.2,5,{y:.05});k.nest(-10,-10,.2,2.2,5);k.nest(10,-10,-.2,2.2,5);k.hesco(-15,-9,0,3);k.hesco(15,-9,0,3);k.jeep(6,2,.4,{col:COL.olive});k.truck(-7,4,1.2,{col:COL.olive});k.crate(-1.6,-2);k.crate(1.8,-1.4,.3);S.ammo(0,1.5);S.ammo(-12,-6);S.find('armor',6.2,-3.4);S.find('nade',-4.2,-1.6);S.find('med',11,-7);for(const[x,z]of[[0,-22],[-2.2,-31],[2.2,-39]])S.mine(x,z,.03);k.jersey(-2.6,-28,.2);k.jersey(2.4,-34,0);k.jeep(1.8,-44,.5,{col:COL.rust});k.jersey(-2.4,-50,-.2);S.boomer(-3.6,-40);S.boomer(3.8,-52);
  cover(k,S,R,[-20,-92,20,-62],12,['L','k','c','x','R'],[],4.5);const sp=[-16,-10,-4,4,10,16];for(let v=1;v<=6;v++){const n=[4,5,5,6,6,6][v-1];for(let i=0;i<n;i++)S.troop(v>=3&&i===0?'mg':'guard',sp[i%6]+(i>5?2:0),-90-(i%2)*3,{w:v,role:i%3===0?'push':'mid'})}S.troop('heavy',0,-92,{w:6,tag:'boss',scale:1.13,gear:'helmet',pack:1});
  S.trees(scatter(R,360,[-260,-330,260,90],(x,z)=>(z<-104||z>24||Math.abs(x)>30&&(z<-62||z>-8)),['fir','oak','fir'],[.8,1.3]));S.grass({h:.5})},
 waves:[{id:1,t:4,say:'Here they come, across the bridge!'},{id:2,t:28,say:'Second squad on the bridge.'},{id:3,t:55,say:'Machine gun coming up behind them.'},{id:4,t:82,say:'Halfway. Hold them.'},{id:5,t:108,say:'Do not let them across!'},{id:6,t:130,say:'Heavy armour! Aim for the head.'}],goals:[{t:'Hold the bridge',type:'hold',sec:150}],tips:['Ammo is in the green boxes behind you.']}),
// ---------------------------------------------------------------- 11
base({id:'fa_mill',name:'Sawmill',place:'Orrin forest',task:'Clear the mill',light:'Thick fog',brief:'You will hear them before you see them. Fog, timber stacks and a mill full of men who know the ground.',seed:311,par:230,heads:5,vis:.5,
 env:env.overcast({fog:.026,exp:1.05,fogCol:'#a9b0b0'}),uniform:DAY,ground:{base:'grass',alt:'dirt',road:'dirt',altAmt:.7},player:{x:0,z:5,yaw:0},rect:[-36,-88,36,9],guns:['hr8','as12'],
 height:(x,z)=>fbm(x*.02,z*.02,3,9)*1.0+smooth(60,220,Math.abs(x))*22,pads:[[0,-62,26,8,0]],roads:[{p:[[0,20],[2,-20],[-6,-48],[-30,-70],[-90,-80]],w:3}],
 build(k,S,R,w){const ML=plan(k,S,R,-19,-78,`
#####DD####WWW####WW#####
#...........#..........#.
W..l....c...D....l.....W.
#......E....#......E...#.
#..m...m....#...s.s....#.
#...........####D#######.
#..l....l......l....l..D.
D.......................#
#..m...m..E..p.....C....#
#...................E...#
#..l....l......l....l...W
#.p.......C.......p.....#
#####DDD#####LL###DDD####`,{wall:'planks',h:4.6,floor:'planks',ceilM:'planks',ceil:G1(.55),roofM:'corr',beams:3,skirt:0,col:[.9,.8,.7],gable:4.5});
  for(let i=0;i<15;i++){const x=R.range(-32,32),z=R.range(-50,-8);if(Math.hypot(x,z-5)<9||w.clash(x,z,2.4))continue;k.logs(x,z,R.pick([0,.3,1.57,1.2]),R.int(3,5))}cover(k,S,R,[-32,-52,32,-6],10,['p','R','c','b'],[[0,5,7]],4);k.truck(-24,-46,.8,{col:COL.drab,bed:'open'});k.hut(28,-30,-1.2);k.hut(-29,-24,1.4);S.ammo(3,2);S.ammo(-22,-54);S.stash(ML,'armor','med','nade');S.find('ammo',26.4,-28.6);k.logs(-4.6,22,.3,4);k.logs(5,13,1.3,4);S.troop('guard',-2,6,{ry:.6,pose:'smoke'});
  for(const[x,z]of[[-14,-18],[12,-22],[-24,-34],[22,-40],[2,-40]])S.walk(x,z);S.troop('mg',0,-54,{ry:0,hold:1});for(const[x,z]of[[-33,-80],[-33,-76],[32,-80],[32,-70],[33,-60]])S.troop('guard',x,z,{w:1});
  S.trees(scatter(R,620,[-240,-330,240,90],(x,z)=>(Math.abs(x)>38||z<-92||z>44)||(noise2(x*.05,z*.05,2)>.25&&z>-48&&Math.hypot(x,z-5)>9&&Math.abs(x)>8),['fir','fir','pine'],[.8,1.3]));S.grass({h:.5});ring(k,this.rect,{h:1.3,wire:[1,.55]})},
 waves:[{id:1,clear:5,say:'More, out of the tree line!'}],goals:[K('Clear the sawmill')]}),
// ---------------------------------------------------------------- 12
base({id:'fa_consul',dress:{guard:['suit',0,'suit'],officer:0},name:'The Consulate',place:'Old Veren',task:'Files, then the colonel',light:'Late evening',brief:'A grand house with a colonel upstairs in his mind and a safe in his study. Take the files, then take him.',seed:312,par:230,heads:6,dim:1,
 env:env.dusk({az:330,el:5}),uniform:BLK,ground:{base:'grass',alt:'gravel',road:'gravel',altAmt:.3},player:{x:0,z:5,yaw:0},rect:[-33,-80,33,9],guns:['vz9','kr5'],height:()=>0,roads:[{p:[[0,60],[0,-26]],w:4}],
 build(k,S,R,w){const P=plan(k,S,R,-30,-72,`
###WW###WW####WWWW####WW###WW###########
#......#......#.......#......#.........#
W.s..l.#..T...#...l...#..l.t.#...l...O.W
#......D......D.......D......D......S..#
#.f....#..l.E.#.S...S.#......#..t......W
#...E..#......#.......#...E..#.........#
###D######D######DDD#####D######DD######
#......................................#
#..l......l......l......l......l.....l.#
#........E.............E...............#
###D#####D###...........###D######D#####
#......#.....#...#...#..#......#.......#
W..T...D..l..#.........#.l..f..D...B...W
#...l..#.....#....l....#.......#..l....#
W......#.E...D.........D.....E.#.......W
#..f...#.....#...#...#.#.......#.E..s..#
#......#.....#.........#..f....#.......#
##WWW####WWW###DDDDDDDD###WW#####WWW####`,{wall:'iplaster',col:[.80,.74,.62],floor:'floorwood',fcol:[.9,.8,.7],h:3.7,band:[.34,.17,.07],skirtC:[.22,.11,.05],frame:[.20,.10,.045],gable:5.5,roofM:'roof',sofa:'#6b1f22',lampC:'#ffd9a0',pcol:[1.3,1.25,1.15],pillar:'plaster',pband:[.5,.3,.12],offTag:'colonel'});
  const[tx,tz]=P.at.t[0];S.use(tx,tz+.8,{tag:'safe',label:'Take the files',time:2.4,h:.8,say:'Files secured. Now the colonel.'});
  for(const s of[-1,1]){for(let z=-6;z>-34;z-=7){k.b('grass' in k.gb?'cloth':'cloth',s*7,0,z,1.1,1.0,3.6,0,hex('#2f4a26',1.6),{ch:.12,cover:1,m:'grass'})}k.b('concrete',s*16,0,-22,4.4,.5,4.4,0,G1(.9),{cover:1});k.b('concrete',s*16,.5,-22,.7,2.2,.7,0,G1(1),{ch:.05});for(const z of[-10,-30])k.street(s*11,z,s>0?-1.57:1.57,{i:50,r:20,h:3.4})}k.jeep(22,-10,.6,{col:COL.black});k.jeep(-24,-12,2.2,{col:COL.black});
  cover(k,S,R,[-29,-40,29,-6],9,['c','R','k','j'],[[0,5,8]],6);S.ammo(3,2);S.ammo(P.X(16),P.Z(8));S.stash(P,'armor','med','nade');S.find('intel',P.X(10),P.Z(4));for(const s of[-1,1])for(let z=27;z>0;z-=7)k.b('cloth',s*7,0,z,1.1,1.0,3.6,0,hex('#2f4a26',1.6),{ch:.12,cover:1,m:'grass'});S.trees([[-14,24],[13,20],[-20,10],[21,5],[-13,2],[14,31],[-24,28],[26,16]].map(([x,z])=>({x,z,kind:'oak',s:R.range(.7,.95),ry:R()*6})));k.jeep(4.4,12,.1,{col:COL.black});S.troop('guard',2.4,9,{ry:-.8,pose:'smoke'});S.walk(-12,14);S.walk(-14,-14);S.walk(14,-30);S.walk(0,-24);S.troop('guard',-4,-42,{ry:0,pose:'smoke'});S.troop('guard',4,-42,{ry:.2});for(const[x,z]of[[-30,-40],[-31,-36],[30,-40],[31,-36],[0,-36]])S.troop('guard',x,z,{w:1});wallRing(k,this.rect,'brick',2.8);S.grass({h:.22})},
 waves:[{id:1,goal:0,say:'Guards from the garden!'}],seq:1,goals:[U('Take the files from the study','safe'),K('Take down the colonel','colonel')]}),
// ---------------------------------------------------------------- 13
base({id:'fa_fuel',name:'Fuel Line',place:'Karsk refinery',task:'Burn five tanks',light:'Dusk',brief:'Five red tanks hold their fuel for the winter. A few rounds each will do it. Try not to stand next to them.',seed:313,par:200,heads:4,nades:4,
 env:env.dusk({az:20,el:5,fog:.002}),uniform:DAY,ground:{base:'gravel',alt:'asphalt',road:'asphalt',altAmt:.5},player:{x:0,z:5,yaw:0},rect:[-38,-94,38,9],guns:['lm6','sk7'],height:()=>0,
 build(k,S,R,w){for(const[x,z]of[[-26,-30],[24,-34],[-6,-52],[26,-74],[-24,-78]])S.fuel(x,z);for(const[x,z,r,h]of[[-14,-40,3.4,8],[12,-24,3,7],[14,-62,3.6,9],[-32,-58,3,8],[34,-56,3,8],[2,-82,3.4,9]])k.tank(x,z,r,h,[1.25,1.22,1.12]);
  const pipe=(x0,z0,x1,z1,y)=>{for(const o of[0,.45,.9])k.rod('paint',V3(x0+(z0===z1?0:o),y,z0+(z0===z1?o:0)),V3(x1+(z0===z1?0:o),y,z1+(z0===z1?o:0)),.15,[[.5,.47,.4],[.42,.12,.08],[.2,.3,.34]][Math.round(o/.45)],12);const L=Math.hypot(x1-x0,z1-z0);for(let t=0;t<=L;t+=7){const q=t/L;k.b('steel',lerp(x0,x1,q)+(z0===z1?0:.45),0,lerp(z0,z1,q)+(z0===z1?.45:0),.16,y,.16,0,G1(.16),{cover:0})}};pipe(-36,-18,36,-18,3.4);pipe(4,-20,4,-90,3.2);pipe(-36,-66,36,-66,3.6);pipe(-20,-20,-20,-64,3.0);
  const FP=plan(k,S,R,14,-52,`
#WW#DD##WW#
#....#....#
W.l..D..e.W
#..E.#..e.#
#..t.#.l..#
#WW#DD#D###`,{wall:'concrete',col:[.9,.85,.75]});for(const[x,z]of[[-34,-90],[30,-90]])k.mast(x,z,30);
  cover(k,S,R,[-34,-90,34,-6],22,['j','k','C','p','b','c','x'],[[0,-3,11],[-26,-30,4],[24,-34,4],[-6,-52,4],[26,-74,4],[-24,-78,4]],4.6);S.ammo(3,2);S.ammo(-8,-64);S.stash(FP,'armor','med');S.find('nade',-34,-61.8);for(const[x,z]of[[-10,-22],[18,-14],[-30,-44],[30,-44],[-14,-60],[8,-72],[-10,-86]])S.walk(x,z);for(const[x,z]of[[-24,-34],[22,-78]])S.troop('mg',x,z,{ry:.2,hold:1});for(const[x,z]of[[-36,-92],[-33,-92],[33,-92],[36,-92],[0,-92],[6,-92]])S.troop('guard',x,z,{w:1});ring(k,this.rect,{h:2.8});S.trees(scatter(R,420,[-260,-330,260,240],(x,z)=>(Math.abs(x)>48||z<-104||z>22)&&noise2(x*.018,z*.018,3)>-.1&&Math.abs(z-68)>7&&(z<8||Math.abs(x)>7),['fir','pine','dead','fir'],[.7,1.2]));S.rocks(scatter(R,20,[-120,-180,120,120],(x,z)=>Math.abs(x)>52,['r'],[.8,2.4]))},
 waves:[{id:1,z:-46,say:'Fire crew with rifles, coming from the back!'}],goals:[{t:'Blow up the red fuel tanks',type:'blast',tag:'tank'}],tips:['Shoot the red tanks from a distance.']}),
// ---------------------------------------------------------------- 14
base({id:'fa_metro',name:'Last Stop',place:'Veren metro',task:'Fight to the exit',light:'Underground',brief:'The surface is lost. Go down one entrance, through the station and up the other. The lights mostly work.',seed:314,par:210,heads:5,dim:1,night:1,vis:.9,
 env:env.night({cov:.9,exp:2.1,amb:.8}),uniform:BLK,ground:{base:'concrete',alt:'asphalt',road:'asphalt'},player:{x:-24,z:4,yaw:0},rect:[-31,-88,31,8],guns:['kr5','as12'],height:()=>0,splat:()=>[0,0,0,0],
 build(k,S,R,w){const P=plan(k,S,R,-30,-85,`
#########################################
#.......D...........#.........#.........#
#..l....#....l......#...l..E..D....l....#
#.......#.E.........D.........#.........#
#.......#...........#.........#....S....#
###DD########DDD##########DD#####DDD#####
#.......................................#
#.l...#...l...#...l...#...l...#...l...#.#
#..f..............E..............f......#
#.....................k.................#
#...E.........................S.........#
#.....#.......#.......#.......#.......#.#
#..........C.........................E..#
#.......................................#
#..l......l.......l.......l.......l.....#
#.......................................#
#.......................................#
#.....#.......#.......#.......#.......#.#
#.E..............k..........c...........#
#...........f..............E............#
#.....................C.................#
#.l...#...l...#...l...#...l...#...l...#.#
#.......................................#
###DD###########D######DDD########D######
#......#...........#.........#..........#
#......#..l........D...l.....D....l..e..#
W..l...D......E....#.........#..e....E..#
#......#...t.......#....E....#..........#
#......####D########DD#####DDD###########
#......#.................#..............#
#..l...D......l.....p....D......l....C..#
#......#..k.........E....#......S.......#
#......#.................#..............#
#......#######WWW####################WW##
#......................#................#
W..l........c....l.....D......l....k....#
#......................#................#
#...........k....E.....#..E.....p.......#
#......................#................#
#......#################################
#......#
#......#
###....#`,{wall:'concrete',col:[.86,.88,.84],h:3.8,floor:'concrete',band:[.08,.22,.38],ceil:G1(.5),lampI:30,lampR:15,lampC:'#eaf2ff',pcol:[.8,.86,.86],pband:[.10,.26,.46]});
  // two trains standing at the platforms
  for(const[x0,z]of[[-22,P.Z(15.5)]]){for(let i=0;i<3;i++){const x=x0+i*15.5,y=.03;k.b('paint',x,y+.5,z,14.8,.55,2.5,0,[.30,.06,.05],{ch:.05,cover:1});k.b('paint',x,y+2.3,z,14.8,.5,2.5,0,[.72,.72,.68],{ch:.05,cover:0,noStand:1});k.b('steel',x,y+.1,z,14,.4,2.1,0,G1(.06),{nc:1});for(let q=-6.6;q<=6.7;q+=2.2)for(const s of[-1,1])k.b('paint',x+q,y+1.05,z+s*1.2,.16,1.3,.08,0,[.72,.72,.68],{nc:1});for(const s of[-1,1])k.b('steel',x+s*7.35,y+1.05,z,.08,1.3,2.4,0,[.5,.5,.48],{cover:0})}}
  for(const[x,z,w1,d,f]of[[6,-2,20,11,3],[25,-6,12,16,4],[-42,-4,16,22,4],[-6,42,60,12,4],[-44,18,20,14,3],[8,22,18,14,3],[-34,31,10,8,2]])k.building(x,z,x<-40?Math.PI/2:x>20?-Math.PI/2:0,{w:w1,d,floors:f,wall:R.pick(['brick','plaster','concrete']),roof:'flat',ruin:1,broken:.7,lit:.08,litK:2});k.rubble(-14,-6,2.6,18);k.rubble(-12,-16,2.4,16,'brick');k.jeep(-13,-1,.5,{col:COL.rust});k.street(-20,-9,Math.PI,{i:80,r:26});k.b('paint',-24,3.95,P.Z(40)+1.0,6.4,.95,.2,0,[.06,.16,.34],{nc:1});k.b('lit',-24,4.25,P.Z(40)+1.12,5.4,.3,.02,0,[1.6,1.8,2.2],{nc:1});
  S.ammo(-26,-3);S.stash(P,'armor','med','nade');k.jeep(-19,24,.9,{col:COL.rust});k.truck(-28,14,.2,{col:COL.drab});k.rubble(-22,19,2.4,16);k.rubble(-29,26,2.2,14,'brick');k.bags(-22,7,.2,4,4);k.street(-30,20,1.57,{i:50,r:22});S.troop('guard',-23,9,{ry:.3,pose:'smoke'});S.walk(-20,2);S.ammo(P.X(20),P.Z(25));S.ammo(P.X(10),P.Z(7));for(const[i,j]of[[36,2],[38,3],[33,2],[36,6],[30,6]])S.troop('guard',P.X(i),P.Z(j),{w:1})},
 waves:[{id:1,z:-56,say:'They are coming down the far stairs!'}],goals:[GO('Reach the far exit',24.5,-81,4)],tips:['The exit is on the far side of the platforms.']}),
// ---------------------------------------------------------------- 15
base({id:'fa_fang',name:'White Fang',place:'Arctic radar base',task:'Kill the radar',light:'Blizzard',brief:'A blizzard hides you, and it hides them. Shut down the radar at the top of the base, then cut your way back out.',seed:315,par:270,heads:6,vis:.55,
 env:env.snow({fog:.022,snow:1,fogGust:.4,exp:.9}),wind:{speed:9,dir:-70,gust:.5},uniform:SNOW,ground:{base:'snow',alt:'snow',slope:'rock',road:'dirt',rockTint:'#aab0b8'},player:{x:-6,z:5,yaw:0},rect:[-34,-104,34,9],guns:['hr8','vz9'],
 height:(x,z)=>fbm(x*.02,z*.02,3,8)*.7+smooth(-8,-96,z)*7+smooth(50,170,Math.abs(x))*26,pads:[[0,-90,24,8]],
 build(k,S,R,w){const P=plan(k,S,R,-15,-100,`
####WWW####WWW######
#.......#..........#
#..e.e..#...l....g.#
W.......D..........W
#...l...#....E.....#
#.E.....#..........#
###DD#######DD######
#..................#
W..l...C.....l...E.W
#..................#
####DD####LLL##DD###`,{wall:'corr',col:[.85,.9,.95],h:3.6,floor:'concrete',lampC:'#dfeaff'});
  const[gx,gz]=P.at.g[0];S.use(gx,gz,{tag:'radar',label:'Shut down the radar',time:2.4,h:.8,bomb:1,by:.9,bz:.56});{const x=20,z=-86,y=k.gy(x,z);k.b('concrete',x,y,z,4,3.2,4,.3,G1(.85));k.rod('steel',V3(x,y+3.2,z),V3(x,y+6.4,z),.3,G1(.3),12);k.g('paint').cyl(3.0,3.0,.25,28,new w.THREE.Matrix4().makeRotationFromEuler(new w.THREE.Euler(1.1,.5,0,'YXZ')).setPosition(x,y+7.4,z),[1.3,1.3,1.3])}
  for(const[x,z,r]of[[-20,-34,.3],[18,-46,-.4],[-22,-64,.2]])k.hut(x,z,r,{lit:.8,litK:3});cover(k,S,R,[-30,-84,30,-6],30,['R','R','R','c','C','k','v','b'],[[-6,24,7]],5);for(const[x,z,q]of[[-10,-24,0],[8,-44,1],[-8,-66,2],[10,-80,0]])k.street(x,z,q,{i:240,r:30,col:'#ffcf96'});k.apc(10,-34,.5,{col:COL.white});
  S.ammo(-3,2);S.stash(P,'armor','nade');S.find('med',-17.4,-31.4);S.find('ammo',15,-43);S.walk(-2,4);S.ammo(-14,-58);for(const[x,z]of[[-12,-26],[10,-24],[22,-54],[-20,-48],[2,-56],[-10,-74],[16,-72]])S.walk(x,z);S.troop('mg',0,-78,{ry:0,hold:1});S.troop('mg',-18,-60,{ry:.3,hold:1});for(const[x,z]of[[-30,-40],[-31,-36],[30,-40],[31,-36],[-12,-8],[8,-8],[28,-12]])S.troop('guard',x,z,{w:1});ring(k,this.rect);S.trees(scatter(R,220,[-240,-330,240,70],(x,z)=>Math.abs(x)>44||z<-114||z>42,['fir'],[.7,1.2]))},
 waves:[{id:1,goal:0,say:'Radar is down. They are between you and the way out.'}],seq:1,goals:[U('Shut down the radar','radar'),GO('Get back to the wire',-6,5,5)]}),
// ---------------------------------------------------------------- 16
base({id:'fa_quarry',name:'Dry Gulch',place:'Salt Cross canyon',task:'Break the ambush',light:'Hot noon',brief:'The canyon narrows, and they are waiting on both sides of it. There is only one way: forward, fast, with the big gun.',seed:316,par:230,heads:6,ammo:1.3,
 env:env.desert({az:190,el:52}),uniform:DES,ground:{base:'sand',alt:'dirt',slope:'rock',road:'sand',rockTint:'#c89a6c'},player:{x:0,z:5,yaw:0},rect:[-30,-122,30,9],guns:['lm6','hr8'],
 height:(x,z)=>{const c=Math.sin(z*.045)*9,w=15+Math.sin(z*.09+1)*4+smooth(-90,-104,z)*10,d=Math.abs(x-c);return ridge(x*.02,z*.02,4,4)*22*smooth(w,w+12,d)+smooth(w-1,w+7,d)*13+fbm(x*.05,z*.05,3,2)*.7},
 build(k,S,R,w){const c=z=>Math.sin(z*.045)*9;const rk=[];for(let i=0;i<46;i++){const z=R.range(-116,-6),x=c(z)+R.range(-12,12);if(Math.hypot(x,z-5)<9||rk.some(q=>Math.hypot(q.x-x,q.z-z)<4.2))continue;rk.push({x,z,s:R.range(.9,2.1)})}S.rocks(rk);
  k.truck(c(-30)-2,-30,1.3,{col:COL.rust,bed:'open'});k.jeep(c(-64)+4,-64,.5,{col:COL.sand});k.tent(c(-104)-8,-106,.3,{col:hex('#9a8258',2)});k.tent(c(-104)+8,-108,-.3,{col:hex('#9a8258',2)});k.camp(c(-104),-104);k.net(c(-104)+2,-114,.1);for(const z of[-44,-72,-92])k.bags(c(z)+R.range(-5,5),z,R.range(-.2,.2),4,4);S.boomer(c(-52)+3,-52);S.boomer(c(-86)-4,-86);S.boomer(c(-104)+4,-100);
  S.ammo(2,2);S.ammo(c(-60),-60);S.ammo(c(-98)-3,-98);for(const z of[-22,-34,-46,-48,-60,-74,-76])S.troop('guard',c(z)+R.range(-8,8),z,{ry:0,sweep:1});for(const z of[-56,-90])S.troop('mg',c(z)+2,z,{ry:0,hold:1});for(const z of[-100,-104,-108,-110])S.walk(c(z)+R.range(-7,7),z);for(let i=0;i<5;i++)S.troop('guard',c(-80)+i*2.4-5,-82,{w:1});for(let i=0;i<5;i++)S.troop('guard',c(-114)+i*2.4-5,-116,{w:2})},
 waves:[{id:1,z:-36,say:'Ambush! They are coming down on you.'},{id:2,z:-84,say:'The whole camp is awake.'}],goals:[K('Wipe out the ambush')]}),
// ---------------------------------------------------------------- 17
base({id:'fa_yard',name:'Night Train',place:'Greywater railyard',task:'Switch the track',light:'Night, floodlights',brief:'Throw three switches so the ammunition train rolls into the dead end. The yard is floodlit and there is a lot of open ground between wagons.',seed:317,par:230,heads:6,night:1,vis:.85,
 env:env.night({cov:.4,az:200}),uniform:URB,ground:{base:'gravel',alt:'gravel',road:'gravel'},player:{x:-28,z:4,yaw:-.4},rect:[-38,-86,38,8],guns:['vz9','as12'],height:()=>0,
 build(k,S,R,w){const T=[-14,-28,-42,-56,-70];for(const z of T)k.track([[-60,z],[60,z]]);const C=[COL.rust,COL.olive,COL.grey,COL.blue,COL.teal];T.forEach((z,i)=>{let x=-34+(i%2)*8;while(x<34){if(R()<.72)k.wagon(x+5.5,z,Math.PI/2,{col:R.pick(C),type:R()<.6?'box':'flat'});x+=11.6+R()*4.5}});
  const sw=(x,z)=>{const y=0;k.b('paint',x,y,z,.5,.8,.4,0,[.6,.45,.04],{ch:.03});k.rod('steel',V3(x,y+.8,z),V3(x+.35,y+1.5,z),.035,G1(.35),8);k.g('lit').box(.1,.1,.1,new w.THREE.Matrix4().setPosition(x+.36,1.55,z),[2.4,.2,.1]);S.use(x,z,{tag:'sw',label:'Throw the switch',time:1.3,h:.8,say:'Switch thrown.'})};sw(26,-21);sw(-26,-49);sw(20,-77);
  plan(k,S,R,-37,-84,`
#WW#DD##
#......W
W..l.t.#
#.E....D
###WWW##`,{wall:'brick',floor:'planks',lampC:'#ffe0b0'});for(const[x,z,q]of[[-34,-20,1.57],[34,-34,-1.57],[-34,-48,1.57],[34,-62,-1.57],[0,-7,3.1],[0,-79,0]])k.street(x,z,q,{i:240,r:42,h:9});
  cover(k,S,R,[-34,-82,34,-4],24,['c','b','p','r','C','j'],[[-28,4,6],[26,-21,3],[-26,-49,3],[20,-77,3]],5);S.ammo(-24,2);S.ammo(6,-49);for(const[x,z]of[[-8,-21],[14,-21],[28,-35],[-20,-35],[4,-35],[-10,-63],[24,-63],[0,-77]])S.walk(x,z);S.troop('mg',-6,-49,{ry:0,hold:1});S.troop('mg',30,-77,{ry:.3,hold:1});for(const[x,z]of[[36,-5],[33,-5],[36,-9],[-36,-60],[-36,-64],[36,-70]])S.troop('guard',x,z,{w:1});ring(k,this.rect,{h:2.8})},
 waves:[{id:1,z:-44,say:'Guards on both sides of the yard!'}],goals:[U('Throw the three yellow switches','sw')]}),
// ---------------------------------------------------------------- 18
base({id:'fa_abbey',name:'The Abbey',place:'Saint Orrin',task:'Clear the abbey',light:'Low sun',brief:'Stone walls, a cloister and one gate. They have turned an abbey into a barracks. Ring the changes.',seed:318,par:230,heads:6,
 env:env.morning({az:120,el:13,sun:'#ffd2a0',cov:.5,exp:.98}),uniform:MER,ground:{base:'grass',alt:'gravel',road:'gravel',altAmt:.4},player:{x:0,z:5,yaw:0},rect:[-30,-86,34,9],guns:['sk7','hr8'],
 height:(x,z)=>-smooth(46,170,Math.hypot(x,z+44))*26,roads:[{p:[[0,80],[0,-22]],w:3.4}],far:{h:140,s:.0018},
 build(k,S,R,w){const AB=plan(k,S,R,-30,-82,`
#####WW####WWWW####WW####WWW####WW######
#.......#..............#...............#
W..T....D.....T..T.....D....B..B..B....W
#..l....#..l........l..#..l.......l....#
#.....E.#......E.......#.........E.....#
#####D#####DDD####DDD######DD###########
#...oooooooooooooooooooooooooooooo.....#
#.#.oooooooooooooooooooooooooooooo.#...#
W...oooooooooooooooooooooooooooooo.....W
#...oooooooooooooooooooooooooooooo..l..#
#.#.oooooooooooooooooooooooooooooo.#...#
D...oooooooooooooooooooooooooooooo.....D
#.E.oooooooooooooooooooooooooooooo..E..#
#.#.oooooooooooooooooooooooooooooo.#...#
#...oooooooooooooooooooooooooooooo.....#
W...oooooooooooooooooooooooooooooo.....W
#.#.oooooooooooooooooooooooooooooo.#...#
#...oooooooooooooooooooooooooooooo.....#
#####DD####LLLL#DDDDD#LLLL####DD########
#........#............#................#
W..l.....#.....l......#....l......l....W
#......C.D............D......E.........#
#........#............#.p...........c..#
#..E.....#....E.......#................#
###WWW#######DDDDDDDD#######WWW#########`,{wall:'concrete',t:.5,h:4.4,col:[1.12,1.0,.80],floor:'concrete',fcol:[.9,.85,.76],ceilM:'planks',ceil:G1(.5),roofM:'roof',skirtC:[.3,.28,.25],pillar:'brick',pcol:[1,.95,.85],pband:[.5,.45,.38],frame:[.22,.13,.07],lampC:'#ffcf8a',lampI:26});
  {const tx=-33.4,tz=-76;k.b('concrete',tx,-.4,tz,6,17,6,0,[1.12,1.0,.80],{cover:0,noStand:1});for(const q of[5.5,11,16.4])k.b('concrete',tx,q,tz,6.4,.35,6.4,0,[.9,.82,.68],{nc:1});for(const s of[-1,1]){k.b('hole',tx+s*3.01,12.4,tz,.05,2.8,1.5,0,[1,1,1],{nc:1});k.b('hole',tx,12.4,tz+s*3.01,1.5,2.8,.05,0,[1,1,1],{nc:1})}k.g('roof').cyl(4.9,.05,5.2,4,new w.THREE.Matrix4().makeRotationY(Math.PI/4).setPosition(tx,19.3,tz),[1,1,1])}
  const y=k.gy(0,-54);k.b('concrete',0,y,-54,3.4,.7,3.4,0,G1(.95),{cover:1});k.b('concrete',0,y+.7,-54,.8,1.3,.8,.78,G1(1));for(const[x,z]of[[-12,-48],[12,-48],[-12,-62],[12,-62]])k.b('cloth',x,y,z,5,1.0,1.1,0,hex('#34502a',1.6),{ch:.12,cover:1,m:'grass'});k.crate(-6,-58);k.crate(7,-50,.4);S.boomer(-18,-56);S.boomer(18,-52);S.ammo(3,2);S.ammo(0,-68);S.stash(AB,'armor','med','nade','intel');k.b('concrete',-9,k.gy(-9,20),20,3.4,2.4,.5,.2,[1.1,1,.8],{cover:1});k.b('concrete',8,k.gy(8,10)-.2,10,4.2,1.5,.5,-.1,[1.1,1,.8],{cover:1});k.logs(-14,30,.4);S.troop('guard',2,8,{ry:.3,pose:'smoke'});S.walk(-10,2);
  cover(k,S,R,[-30,-40,30,-5],11,['R','k','L','c'],[[0,5,7]],5);S.walk(-10,-18);S.walk(12,-22);S.walk(-8,-55);S.walk(9,-58);S.troop('mg',0,-60,{ry:0,hold:1});for(const[x,z]of[[-26,-79],[-22,-79],[22,-79],[26,-79],[0,-78],[4,-78]])S.troop('guard',x,z,{w:1});ring(k,this.rect,{h:1.2,wire:[1,.5]});S.trees(scatter(R,300,[-260,-330,260,90],(x,z)=>Math.hypot(x,z+44)>62&&(z<16||z>44||Math.abs(x)>9),['oak','pine','oak'],[.8,1.2]));S.grass({h:.4})},
 waves:[{id:1,z:-46,say:'The barracks is emptying into the cloister!'}],goals:[K('Clear the abbey')]}),
// ---------------------------------------------------------------- 19
base({id:'fa_siege',name:'Last Light',place:'Outpost Nine',task:'Survive six waves',light:'Night, moon',brief:'Outpost Nine is ours now, and they want it back before sunrise. Six waves, from every side. Ammo is in the hut.',seed:319,par:300,heads:12,night:1,vis:1.2,ammo:1.6,nades:6,
 env:env.night({cov:.25,sunI:1.5}),uniform:DAY,ground:{base:'grass',alt:'dirt',road:'dirt',altAmt:.5},player:{x:0,z:-36,yaw:0},rect:[-46,-88,46,14],guns:['lm6','as12'],
 height:(x,z)=>fbm(x*.02,z*.02,3,4)*1.2*smooth(16,34,Math.hypot(x,z+36))+smooth(70,240,Math.abs(x))*24,pads:[[0,-36,20,14,0]],
 build(k,S,R,w){plan(k,S,R,-6.5,-42,`
#WDWW#WW#
W.......W
#A..l...D
D......T#
W.......W
#WW#WDWW#`,{wall:'planks',floor:'planks',ceilM:'planks',roofM:'corr',skirt:0,h:2.8,lampC:'#ffd49a',gable:1.8});for(let i=0;i<14;i++){const a=i/14*6.283,x=Math.sin(a)*15,z=-36+Math.cos(a)*15;if(i%7===0||i===3||i===10)continue;k.bags(x,z,a,4.6,5)}for(const[x,z]of[[-12,-26],[13,-46]])k.tower(x,z,.2,{h:5});for(const[x,z,q]of[[-9,-50,0],[10,-24,3.1]])k.street(x,z,q,{i:120,r:34,h:6});S.ammo(6,-30);S.ammo(-8,-47);S.find('armor',-5,-37.4);S.find('nade',4.4,-37.4);S.find('med',4.4,-41);for(const[x,z]of[[0,-60],[-4,-57],[-24,-36],[24,-36]])S.mine(x,z);k.jeep(9,-40,.4);k.crate(-8,-31);k.crate(4,-48,.3);k.camp(-3,-29);
  cover(k,S,R,[-42,-84,42,10],34,['R','L','c','R','k'],[[0,-36,19]],5);for(const[x,z]of[[-24,-20],[24,-52],[-20,-60],[22,-14],[0,-8],[0,-64]])S.boomer(x,z);
  const dir=[[0,-86],[-44,-36],[44,-36],[0,12]];for(let v=1;v<=6;v++){const n=[4,5,6,6,7,6][v-1];for(let i=0;i<n;i++){const d=dir[(i+v)%(v<2?1:v<3?2:4)],q=(i%5-2)*2.2;S.troop(v>2&&i===1?'mg':'guard',d[0]+(d[0]?0:q),d[1]+(d[0]?q:0),{w:v,role:i%2?'push':'mid'})}}S.troop('heavy',0,-86,{w:6,tag:'boss',scale:1.13,gear:'helmet',pack:1});S.troop('heavy',44,-34,{w:4,tag:'boss',scale:1.13,gear:'helmet',pack:1});
  S.trees(scatter(R,420,[-260,-330,260,110],(x,z)=>Math.abs(x)>50||z<-92||z>18,['fir','fir','pine'],[.8,1.35]));S.grass({h:.45})},
 waves:[{id:1,t:5,say:'First wave, from the north.'},...[2,3,4,5,6].map(i=>({id:i,after:i-1,clear:0,wait:7,say:['','','Second wave. North and west.','Third wave. They are all around you.','Fourth wave, with a heavy. Aim for his head.','Fifth wave.','Last wave. Everything they have left.'][i]}))],goals:[K('Survive all six waves')],tips:['Green boxes refill your ammo and grenades.']}),
// ---------------------------------------------------------------- 20
base({id:'fa_gate',name:'Iron Gate',place:'The citadel',task:'Finish the general',light:'Storm',brief:'Everything has led here. Through the gate, across the yard, into the hall. The general wears plate and carries a machine gun. Finish it.',seed:320,par:330,heads:8,ammo:1.4,nades:5,
 env:env.storm({rain:.8,exp:1.8,fog:.003}),thunder:0,uniform:BLK,ground:{base:'concrete',alt:'asphalt',road:'asphalt',altAmt:.4},player:{x:0,z:5,yaw:0},rect:[-40,-128,40,9],guns:['kr5','lm6'],height:()=>0,splat:()=>[0,0,0,0],
 build(k,S,R,w){k.b('concrete',-22,0,-28,36,7,1.6,0,G1(.8),{cover:0,noStand:1});k.b('concrete',22,0,-28,36,7,1.6,0,G1(.8),{cover:0,noStand:1});k.b('concrete',0,5,-28,8,2,1.6,0,G1(.75),{cover:0,noStand:1});for(const s of[-1,1]){k.b('concrete',s*5.6,0,-28,3.2,9,3.2,0,G1(.85),{cover:0,noStand:1});k.b('paint',s*3.1,.1,-29.6,1.7,4.6,.2,s*.9,[.12,.13,.14],{cover:0});k.street(s*9,-24,0,{i:200,r:34,h:6})}
  plan(k,S,R,-34,-62,`
###DD###WW##
#..........#
W..l....l..W
#....E.....#
#.C......t.#
###WW##DD###`,{wall:'concrete',col:[.8,.8,.8]});plan(k,S,R,16,-66,`
##WW###D####
#....#.....#
D..l.D..l..W
#.E..#...E.#
#....#.B.B.#
##WW###DD###`,{wall:'concrete',col:[.8,.8,.8]});
  const P=plan(k,S,R,-27,-124,`
####################################
#..........#..........#............#
#..l..S....#..........#....S...l...#
#..........D....X.....D............#
#....l.....#..........#.....l......#
####DD######..........########DD####
#...................................#
#..#......#............#......#...#.#
#.....l........l..l........l........#
#...................................#
#..#..C...#....k..k....#...C..#...#.#
#...................................#
#..E..l........l..l........l......E.#
#..#......#............#......#...#.#
#..............k..k.................#
#...E.........................E.....#
#.....l........l..l........l........#
#...................................#
####DD####WWW###DDDD###WWW#####DD####`,{wall:'concrete',t:.4,h:5.2,col:[.72,.72,.74],floor:'concrete',fcol:[.6,.55,.5],beams:3,band:[.45,.05,.05],pcol:[.75,.75,.78],pband:[.45,.05,.05],lampC:'#ffdcb0',lampI:44,lampR:18,bossW:3});
  cover(k,S,R,[-36,-92,36,-34],24,['v','j','j','k','x','C','r','b'],[],4.6);cover(k,S,R,[-34,-24,34,-3],9,['j','k','C','r'],[[0,-1,11]],5);k.apc(-12,-46,.7,{col:COL.grey});k.truck(10,-80,1.8,{col:COL.drab});k.heli(28,-84,.6,{col:COL.dark});for(const[x,z,q]of[[-36,-50,1.57],[36,-46,-1.57],[-36,-84,1.57],[14,-90,0],[-14,-90,0]])k.street(x,z,q,{i:200,r:38,h:8});
  S.ammo(9,3);S.stash(P,'med','nade');S.find('armor',-14,-22.4);S.ammo(-4,-34);S.ammo(0,-94);S.ammo(P.X(6),P.Z(9));for(const[x,z]of[[-10,-16],[12,-14],[0,-22]])S.walk(x,z);for(const[x,z]of[[-8,-31],[8,-31]])S.troop('mg',x,z,{ry:0,hold:1});for(const[x,z]of[[-6,-52],[12,-54],[-20,-74],[4,-70],[24,-76]])S.walk(x,z);S.troop('mg',0,-88,{ry:0,hold:1});for(const[x,z]of[[-36,-88],[-32,-88],[32,-90],[36,-90],[-36,-36],[36,-36]])S.troop('guard',x,z,{w:1});for(const[i,j]of[[2,2],[5,2],[27,2],[31,2]])S.troop('guard',P.X(i),P.Z(j),{w:3});wallRing(k,this.rect,'concrete',6)},
 waves:[{id:1,z:-44,say:'They are closing the yard. Push through!'},{id:3,z:-100,say:'The general is in the hall. Aim for his head.'}],seq:1,goals:[GO('Get into the hall',0,-101,7),K('Finish the general','boss')]})
];
// the quiet part before the first shot, the talk on the radio, and room to breathe between the fights
const S1=(x,z=34,yaw=0)=>({x,z,yaw}),MORE={
fa_alley:{brief:'Shops, stairwells and blind corners. Walk in from the south, look for supplies, and clear the block before more of them arrive.',par:260,player:S1(0,33),rect:[-27,-84,27,38],
 talk:[[1.2,'Street is empty for the first block. Stay close to the parked cars.'],[7,'Two of them on this side of the crossing. They have not seen you.']],
 waves:[{id:'a',z:-6,lull:3,say:'Shops on both sides. There may be something useful on the shelves.'},{id:1,z:-48,lull:5,say:'More of them, coming in from the far end of the street!'}]},
fa_shift:{lines:['First list copied.'],sup:1,brief:'Somewhere in this warehouse is the list of every weapon they have sold. Your guns have silencers. Slip in, copy both computers, and leave.',par:280,player:S1(0,31),rect:[-32,-72,32,36],goals:[U('Copy both shipping lists','pc'),GO('Get back to the gate',0,30,5)],
 talk:[[1.2,'The night shift is two men short. Good for us.'],[6.5,'Your guns are silenced. If you are careful, nobody has to know you were here.'],[13,'Stay out of the lamplight. They can only see you well when you are in it.']],
 waves:[{id:'a',z:-4,lull:3,say:'One computer is in the small office, the other one is next to it.'},{id:1,goal:0,say:'That tripped something. They know. Fight your way back to the gate.'}]},
fa_cold:{brief:'The station from Whiteout, but this time from the inside. Walk in through the snow, then clear three buildings around one yard.',par:300,player:S1(0,34),rect:[-34,-82,34,40],
 talk:[[1.2,'It is minus thirty out here. At least you are not standing guard.'],[7,'There is a warm hut on the left. Somebody will be next to it.']],
 waves:[{id:'a',z:-8,lull:4,say:'Three buildings, one yard in the middle. Pick a door.'},{id:1,clear:5,lull:6,say:'Patrol coming back in from the snow!'}]},
fa_trench:{lines:['Charge set. Nine seconds. Get clear!'],brief:'Three howitzers sit behind a trench line. Follow our own trench up to theirs, then put a charge on every gun.',par:340,player:S1(0,33),rect:[-40,-108,40,38],
 talk:[[1.2,'Keep your head below the edge. This trench runs all the way to their line.'],[8,'Hear that? Their guns. Eight seconds between shots, day and night.'],[15,'Not after today.']],
 waves:[{id:'a',z:-4,lull:3,say:'Their first line is just ahead. One man on watch.'},{id:1,z:-66,lull:3,say:'Gun crews coming at you!'}]},
fa_bridge:{brief:'Our convoy crosses here tonight. You have a little time before they come. Set your mines on the bridge, then hold it.',par:330,
 talk:[[1.2,'You have about a minute before they come. Use it.'],[6,'Three mines are packed for the bridge. Walk out and set them where they will run.'],[14,'There is armour and a medical bag behind the sandbags.']],
 waves:[{id:1,t:48,say:'Here they come, across the bridge!'},{id:2,after:1,clear:0,wait:12,say:'Second squad on the bridge.'},{id:3,after:2,clear:0,wait:12,say:'Machine gun coming up behind them.'},{id:4,after:3,clear:1,wait:10,say:'Two squads left. Hold them.'},{id:5,after:4,clear:0,wait:15,say:'Fill up your ammo. Do not let them across!'},{id:6,after:5,clear:0,wait:10,say:'Heavy armour! Aim for the head.'}],goals:[K('Hold the bridge against six squads')]},
fa_mill:{brief:'You will hear them before you see them. Follow the forest road through the fog to a mill full of men who know the ground.',par:320,player:S1(0,34),rect:[-36,-88,36,40],
 talk:[[1.2,'You can barely see your own hands. Neither can they.'],[7.5,'Follow the road. Stop now and then, and listen.']],
 waves:[{id:'a',z:0,lull:4,say:'Voices ahead, near the timber.'},{id:1,clear:5,lull:6,say:'More, out of the tree line!'}]},
fa_bazaar:{ease:.85,brief:'The arms dealer eats lunch in the back of the market with four bodyguards. Stroll in through the stalls, then get to him.',par:290,player:S1(-4,35),rect:[-32,-84,32,40],goals:[K('Take down the arms dealer','dealer'),GO('Leave by the front of the market',-4,33,6)],
 talk:[[1.2,'Market is closed for his lunch. Everyone still in there works for him.'],[7,'Go slowly. Look through the stalls on the way, they sell all kinds of things.']],
 waves:[{id:'a',z:6,lull:4,say:'He is in the long building at the far end.'},{id:1,z:-52,say:'His bodyguards are cutting you off on both sides!'}]},
fa_blackout:{lines:['Charge set.'],sup:'kr5',par:320,player:S1(-22,34,-.1),rect:[-34,-86,34,40],goals:[U('Put a charge on three generators','gen'),GO('Reach the gate',-22,34,5)],
 talk:[[1.2,'Three generators keep their radar alive. When they stop, our planes can fly.'],[8,'The lights fail every few minutes. When it goes dark, you move.']],
 waves:[{id:'a',z:-6,lull:4,say:'Main building is ahead. The generators are on the west side.'},{id:1,goal:0,say:'The garrison is awake. Back to the gate, now!'}]},
fa_consul:{lines:['Files secured. Now the colonel.'],sup:'vz9',brief:'A grand house, a colonel, and a safe in his study. Come up through the garden, take the files, then take him.',par:310,player:S1(0,32),rect:[-33,-80,33,36],
 talk:[[1.2,'The colonel is having a quiet evening. Let him have a few more minutes of it.'],[8,'Garden first. Hedges on both sides of the drive, use them.']],
 waves:[{id:'a',z:-34,lull:4,say:'You are at the front door. The study is upstairs in the plans, but they moved it. Follow the marker.'},{id:1,goal:0,say:'Guards from the garden!'}],goals:[U('Take the files from the study','safe'),K('Take down the colonel','colonel')]},
fa_metro:{brief:'The surface is lost. Cross the ruined street, go down one entrance, through the station and up the other.',par:290,player:S1(-24,29),rect:[-31,-88,31,34],
 talk:[[1.2,'This used to be the busiest street in Veren.'],[7,'The stairs are straight ahead. Take whatever you can find up here first.']],
 waves:[{id:'a',z:-28,lull:4,say:'Listen. Somebody is walking on the platform.'},{id:1,z:-56,lull:3,say:'They are coming down the far stairs!'}]},
fa_abbey:{brief:'Stone walls, a cloister and one gate. They have turned an abbey into a barracks. Walk up the hill at first light and clear it.',par:310,player:S1(0,33),rect:[-30,-86,34,38],
 talk:[[1.2,'Eight hundred years of monks, and now this.'],[7,'They change the guard at sunrise. You have a few minutes while they are sleepy.']],
 waves:[{id:'a',z:-8,lull:4,say:'Gate house is ahead. Look for another way in as well.'},{id:1,z:-46,lull:4,say:'The barracks is emptying into the cloister!'}]},
fa_siege:{ease:.8,brief:'Outpost Nine is ours now, and they want it back before sunrise. You have a minute to set mines. Then six waves, from every side.',par:480,
 talk:[[1.2,'They will be here in about a minute. Mines are packed, set them where you like.'],[9,'Ammunition is in the hut, and there is a vest on the floor. Put it on.'],[30,'Lights on the road. Get ready.']],
 waves:[{id:1,t:48,say:'First wave, from the north.'},...[2,3,4,5,6].map(i=>({id:i,after:i-1,clear:0,wait:14,say:['','','Second wave. North and west.','Third wave. They are all around you.','Fourth wave, with a heavy. Aim for his head.','Fifth wave.','Last wave. Everything they have left.'][i]}))]}};
// easiest first, measured: a slow player walked through every level three times at the same strength and the damage was counted. The first one teaches, the last one is the finale
const ORDER='barn alley fuel sled shift cells port plane quarry tank beach yard trench sink temple cold metro blackout bazaar mill bridge vault fang abbey tower consul siege gate'.split(' ');
const EASE={fa_barn:.55,fa_sink:.44,fa_cold:.85,fa_mill:.68,fa_bridge:.74,fa_consul:.8,fa_tower:.62,fa_siege:.68,fa_gate:.6};
export const RUNS=ORDER.map(n=>{const id='fa_'+n;return{...[...ALL,...NEW].find(l=>l.id===id),...MORE[id],...BIG[id],id,...(EASE[id]?{ease:EASE[id]}:{})}});
