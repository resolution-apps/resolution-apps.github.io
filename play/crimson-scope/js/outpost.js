// Outpost Nine as it is in Endless: the hut in the middle, and all around it things to hide behind and to fight from.
// North-west a farmhouse without a roof, north-east a yard with containers, south-east a barn, south-west a convoy that did not get away.
// The four ways in (north, west, east, south) stay open.
import {fbm,smooth} from './util.js';
import {COL} from './props.js';
import {scatter} from './levels.js';
import {plan,cover} from './run/plan.js';
import {G1} from './run/kit.js';
const PI=Math.PI;
export const LAND={height:(x,z)=>fbm(x*.02,z*.02,3,4)*1.2*smooth(16,34,Math.hypot(x,z+36))+smooth(70,240,Math.abs(x))*24,pads:[[0,-36,20,14,0],[-30.5,-66,11,6],[26.75,-9.75,10,6],[28,-66,11,6]]};
export function outpost(k,S,R,w){
 plan(k,S,R,-6.5,-42,`
#WDWW#WW#
W.......W
#A..l...D
D......T#
W.......W
#WW#WDWW#`,{wall:'planks',floor:'planks',ceilM:'planks',roofM:'corr',skirt:0,h:2.8,lampC:'#ffd49a',gable:1.8});
 for(let i=0;i<14;i++){const a=i/14*2*PI;if(i%7===0||i===3||i===10)continue;k.bags(Math.sin(a)*15,-36+Math.cos(a)*15,a,4.6,5)}
 for(const[x,z]of[[-12,-26],[13,-46]])k.tower(x,z,.2,{h:5});for(const[x,z,q]of[[-9,-50,0],[10,-24,3.1]])k.street(x,z,q,{i:120,r:34,h:6});
 S.ammo(6,-30);S.ammo(-8,-47);S.find('armor',-5,-37.4);S.find('nade',4.4,-37.4);S.find('med',4.4,-41);for(const[x,z]of[[0,-60],[-4,-57],[-24,-36],[24,-36]])S.mine(x,z);k.jeep(9,-40,.4);k.crate(-8,-31);k.crate(4,-48,.3);k.camp(-3,-29);
 // a wall that has been shot at: it steps down towards one end and stones lie in front of it. h over 1.7 hides you standing up
 const wall=(x,z,ry,n,h,c=[.92,.86,.76])=>{const s=Math.sin(ry),q=Math.cos(ry),L=1.25;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*L,H=Math.max(.8,h*(1-Math.max(0,i-n*.45)/n*1.1)+R.range(-.12,.12)),X=x+u*q,Z=z-u*s;k.b('concrete',X,k.gy(X,Z)-.25,Z,L+.02,H+.25,.36,ry,c.map(v=>v*R.range(.9,1.05)),{cover:1,ao:.6})}const u=(n/2+.2)*L;k.rubble(x+u*q,z-u*s,1.1,9)};
 // north-west: the farmhouse. No roof, low places in the walls to shoot over
 plan(k,S,R,-38,-72,`
##LL##W###
#....#...W
L.k..#.c.#
#....D...L
##D###..##
W....#.k.D
D.c..D...#
##WL###D##`,{wall:'plaster',col:[1.0,.93,.80],roof:0,h:2.5,skirt:0});k.rubble(-27,-73.6,1.6,14);k.rubble(-39.4,-62,1.4,12);S.boomer(-21,-68);
 // north-east: containers with lanes between them
 for(const[x,z,q,c]of[[21.5,-68,0,COL.rust],[28,-74,PI/2,COL.blue],[35.5,-69,.06,COL.teal],[29,-63.5,PI/2,COL.grey],[37.5,-59.5,PI/2+.1,COL.orange]])k.container(x,z,q,c||COL.blue);k.container(29.4,-63.6,PI/2+.07,COL.rust,{y:k.gy(29,-63.5)+2.52});
 k.crate(24.6,-65.4,.2);k.crate(24.7,-64.2,.5,.8);k.crate(32.4,-70.2,.1,1.15);k.crate(31.2,-70.4,.6,.85);S.boomer(25.2,-71.2);S.boomer(33,-61);k.bags(23.5,-59.6,.2,3.6,5);
 // south-east: the barn, open on three sides
 plan(k,S,R,20,-15,`
##WW#DD##
#.......#
W.c...k.#
D...l...D
D.......D
#.k...c.#
##DD#WW##`,{wall:'planks',floor:'planks',ceilM:'planks',roofM:'corr',skirt:0,h:3.0,gable:2.0,lampC:'#ffd49a'});for(const[x,z]of[[17.4,-3.4],[16.2,-4.6],[36,-12.6],[36.4,-10.9]])k.hay(x,z,R()*3);S.boomer(18,-14.6);
 // south-west: the convoy
 k.truck(-28,-5,.55,{col:COL.olive});k.jeep(-35.5,-14,2.3,{col:COL.olive});k.apc(-18.5,1.5,1.9,{col:COL.olive});k.jersey(-22.5,-10,.15);k.jersey(-25.8,-10.3,-.1);k.jersey(-33,2.5,1.2);k.bags(-14.5,-6.5,.5,4,5);k.crate(-24.2,-2.6,.4);k.crate(-23.2,-2.2,.1,.8);S.boomer(-31.6,-9.5);S.boomer(-24,-20);
 // the ways in: on each side something to stand behind and something to crouch behind
 wall(-8,-63,.05,5,2.3);wall(8.5,-66,-.08,5,2.2);wall(-13.5,-74,.1,4,1.3);wall(12.5,-77,-.12,4,1.35);k.logs(1.2,-73.5,PI/2+.1);
 wall(-8.5,-8,-.06,5,2.3);wall(8.5,-9.5,.1,5,2.2);wall(-9,4.5,.12,4,1.3);wall(10.5,3,-.1,4,1.3);k.logs(-1,-2.5,PI/2-.08);
 for(const s of[-1,1]){k.hesco(s*30.5,-29.5,PI/2,3,1.9);k.hesco(s*30.5,-43,PI/2,3,1.9);wall(s*22.5,-29,PI/2+s*.1,4,1.35);wall(s*22.5,-44,PI/2-s*.1,4,2.2);k.jersey(s*36,-36,PI/2);k.bags(s*39,-26,PI/2+.2*s,3.6,5);k.bags(s*39.5,-47,PI/2-.2*s,3.6,5)}
 // and loose things in between
 cover(k,S,R,[-43,-85,43,11],50,['R','L','c','R','k','h','j'],[[0,-36,18.5],[0,-86,7],[-45,-36,6],[45,-36,6],[0,12,6],[-17,-54,3.6],[17,-50,3.6],[-2,-16,3.6]],3.9);for(const[x,z]of[[23,-52.5],[-20,-58],[2.6,-66.5]])S.boomer(x,z);
 S.trees(scatter(R,420,[-260,-330,260,110],(x,z)=>Math.abs(x)>50||z<-92||z>18,['fir','fir','pine'],[.8,1.35]));S.grass({h:.45})}
