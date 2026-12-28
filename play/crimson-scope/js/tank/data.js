// Tank mode: every machine in it, yours and theirs. Lengths in metres, speeds in m/s, angles in radians.
const up=(c,k)=>c.map(v=>v*k);
// L half length, W half width of the hull, H deck height, wr road wheel radius, n road wheels each side
export const TANKS={
 badger:{name:'Badger',kind:'All-rounder',line:'Quick enough, tough enough, and the gun does the rest.',hp:100,sp:12.5,acc:7,turn:1.15,tur:1.9,rl:2.2,dmg:100,spl:3.2,v:185,mass:1,
  L:3.35,W:1.72,H:1.45,wr:.36,n:6,tw:.56,shape:'cast',bl:4.2,br:.085,skirt:1,col:[.115,.125,.070],c2:[.055,.062,.040],c3:[.19,.165,.10],need:0},
 lynx:{name:'Lynx',kind:'Light and fast',line:'Hit them from behind and be gone before the turret turns.',hp:72,sp:18.5,acc:12,turn:1.6,tur:2.9,rl:1.25,dmg:62,spl:2.4,v:210,mass:.6,
  L:2.75,W:1.46,H:1.22,wr:.33,n:5,tw:.44,shape:'wedge',bl:3.5,br:.062,skirt:0,col:[.20,.17,.105],c2:[.095,.085,.055],c3:[.30,.27,.185],need:3},
 bastion:{name:'Bastion',kind:'Slow heavy',line:'Nothing gets out of its way in time, and nothing has to.',hp:190,sp:8.4,acc:4.2,turn:.85,tur:1.25,rl:3.5,dmg:230,spl:4.6,v:170,mass:2,
  L:3.95,W:2.02,H:1.68,wr:.39,n:7,tw:.72,shape:'block',bl:4.9,br:.125,skirt:2,col:[.085,.095,.105],c2:[.040,.046,.052],c3:[.15,.155,.155],need:7},
 hornet:{name:'Hornet',kind:'Rocket tank',line:'Eight rockets in two seconds. Then you had better be moving.',hp:88,sp:13,acc:8,turn:1.25,tur:1.7,rl:5.2,dmg:58,spl:3.8,v:92,mass:.9,rack:8,gap:.20,
  L:3.2,W:1.66,H:1.36,wr:.35,n:6,tw:.52,shape:'rack',bl:0,br:0,skirt:1,col:[.145,.10,.062],c2:[.060,.046,.034],c3:[.235,.20,.13],need:11},
 crown:{name:'Twin Crown',kind:'Double barrel',line:'Two guns, one gunner, no apologies.',hp:215,sp:10,acc:5.5,turn:1,tur:1.6,rl:1.3,dmg:135,spl:3.8,v:190,mass:2,twin:1,
  L:4.1,W:2.05,H:1.62,wr:.39,n:7,tw:.72,shape:'crown',bl:4.8,br:.095,skirt:2,col:[.115,.030,.034],c2:[.045,.020,.022],c3:[.19,.155,.10],need:20}};
export const ORDER=['badger','lynx','bastion','hornet','crown'];
// ---- the other side. see: how far they notice you, near and far: the distance they like to fight at
export const FOES={
 light:{name:'Scout tank',hp:130,sp:9.5,acc:6,turn:1.3,tur:1.2,rl:3.6,dmg:9,spl:2,v:85,see:95,near:18,far:46,mass:.6,L:2.75,W:1.46,H:1.22,wr:.33,n:5,tw:.44,shape:'wedge',bl:3.2,br:.06,skirt:0,pts:100},
 medium:{name:'Battle tank',hp:270,sp:6.5,acc:4,turn:1,tur:.85,rl:4.6,dmg:15,spl:2.6,v:95,see:110,near:26,far:62,mass:1,L:3.35,W:1.72,H:1.45,wr:.36,n:6,tw:.56,shape:'dome',bl:4.1,br:.085,skirt:1,pts:200},
 heavy:{name:'Heavy tank',hp:600,sp:4.2,acc:2.4,turn:.6,tur:.55,rl:6.2,dmg:26,spl:3.6,v:100,see:115,near:30,far:70,mass:2,L:3.95,W:2.02,H:1.68,wr:.39,n:7,tw:.72,shape:'block',bl:4.9,br:.12,skirt:2,pts:400},
 hunter:{name:'Tank hunter',hp:230,sp:6,acc:4,turn:.75,tur:.5,rl:5.4,dmg:24,spl:2.8,v:150,see:130,near:40,far:90,mass:1,L:3.4,W:1.7,H:1.30,wr:.36,n:6,tw:.52,shape:'casemate',bl:4.8,br:.10,skirt:1,arc:.22,pts:300},
 rocket:{name:'Rocket launcher',hp:170,sp:5.5,acc:4,turn:.9,tur:.7,rl:10,dmg:15,spl:3.4,v:0,see:170,near:55,far:125,mass:.9,rack:4,gap:.55,arty:1,L:3.2,W:1.66,H:1.36,wr:.35,n:6,tw:.52,shape:'rack',bl:0,br:0,skirt:1,pts:300},
 truck:{name:'Supply truck',hp:34,sp:10,acc:4,turn:.8,soft:1,see:0,mass:.4,L:3.2,W:1.15,H:1.6,car:'truck',pts:50},
 fuel:{name:'Fuel truck',hp:28,sp:9,acc:4,turn:.8,soft:1,see:0,mass:.4,L:3.2,W:1.15,H:1.6,car:'fuel',boom:1,pts:80},
 gun:{name:'Field gun',hp:80,sp:0,acc:0,turn:.5,tur:.5,rl:4.4,dmg:15,spl:2.4,v:125,see:115,mass:.3,L:1.6,W:1.3,H:1.0,cannon:1,arc:.9,pts:120},
 heli:{name:'Gunship',hp:3800,sp:17,fly:1,see:400,mass:0,L:4.6,W:2,H:2.6,rl:6,dmg:9,spl:2.8,v:75,pts:2000,boss:1},
 giant:{name:'Colossus',hp:9000,sp:2.6,acc:1.2,turn:.28,tur:.42,rl:6.4,dmg:28,spl:5.5,v:85,see:400,near:34,far:80,mass:9,L:8.6,W:4.3,H:3.5,wr:.80,n:9,tw:1.5,shape:'giant',bl:9,br:.25,skirt:2,boss:1,pts:5000}};
export const RED={col:[.165,.075,.055],c2:[.060,.048,.044],c3:[.21,.175,.135]};
export const PAINT={ // what the other side paints its tanks in
 green:{col:[.105,.105,.085],c2:[.050,.050,.044],c3:[.165,.145,.10]},sand:{col:[.30,.235,.145],c2:[.165,.115,.070],c3:[.37,.315,.215]},snow:{col:[.52,.55,.58],c2:[.20,.215,.23],c3:[.66,.69,.72]},town:{col:[.13,.135,.14],c2:[.055,.058,.064],c3:[.205,.20,.19]},red:RED};
// what goes into the breech. dmg on what it strikes, spl how far the blast reaches, v how fast it flies
export const SHELLS=[
 {k:'ap',name:'Piercing',line:'Fast. Best against tanks, and goes through walls',dmg:1.12,spl:.62,v:1.15},
 {k:'he',name:'Explosive',line:'Big blast. Best against houses, trucks and men',dmg:.72,spl:1.75,v:.88},
 {k:'fire',name:'Fire',line:'Sets machines and the ground on fire',dmg:.50,spl:1.30,v:.82}];
PAINT.baron={col:[.060,.014,.016],c2:[.014,.012,.013],c3:[.30,.24,.15]};
Object.assign(FOES,{ace:{name:'The Baron',hp:2400,sp:10.5,acc:6.5,turn:1.2,tur:1.3,rl:3.9,dmg:12,spl:3,v:150,see:400,near:26,far:60,mass:1.5,L:3.95,W:2.0,H:1.62,wr:.39,n:7,tw:.70,shape:'crown',bl:5.3,br:.118,skirt:2,boss:1,pts:3000}});
export const SPECIAL=[
 {k:'smoke',name:'Smoke',line:'Nobody can aim at you inside it',cd:3},
 {k:'strike',name:'Air strike',line:'Bombs along the line you look at',cd:4},
 {k:'missile',name:'Missile',line:'Follows the enemy in your crosshair',cd:2},
 {k:'fix',name:'Repair',line:'Mends almost half of your armour',cd:3}];
export {up};
Object.assign(FOES,{
 loco:{name:'Armoured engine',hp:1500,rail:1,see:400,mass:9,L:6.2,W:1.6,H:3.4,wag:'loco',pts:800},
 wgun:{name:'Gun wagon',hp:850,rail:1,see:400,near:0,far:200,mass:9,L:5.8,W:1.6,H:2.3,wag:'gun',tur:.8,rl:4.8,dmg:15,spl:2.8,v:95,bl:4.1,br:.085,shape:'dome',pts:500},
 wrocket:{name:'Rocket wagon',hp:650,rail:1,see:400,near:0,far:200,mass:9,L:5.8,W:1.6,H:2.3,wag:'gun',tur:.7,rl:11,dmg:14,spl:3.4,v:0,rack:4,gap:.55,arty:1,bl:0,br:0,shape:'rack',pts:500},
 wammo:{name:'Ammo wagon',hp:500,rail:1,see:0,mass:9,L:5.8,W:1.6,H:3.0,wag:'ammo',boom:1,pts:300}});
