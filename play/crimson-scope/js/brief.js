// The mission briefing: what to do, what you carry, what to expect. Shown before every level, and again while Tab is held.
import {GUNS} from './ballistics.js';
import {AG} from './run/autoguns.js';
import {TANKS,SHELLS,SPECIAL} from './tank/data.js';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const NAME={r308:['CB-4 Precision','.308 bolt-action rifle'],r338:['CB-8 Long Action','.338 long-range rifle'],r50:['CB-12 Heavy','.50 rifle, goes through engines'],kr5:['KR-5 Carbine','Good at any distance'],vz9:['Viper 9 SMG','Very fast, best up close'],sk7:['SK-7 Rifle','Hits hard, kicks hard'],hr8:['HR-8 Battle Rifle','Strong and accurate, slower fire'],lm6:['LM-6 Machine Gun','100-round belt, slow to aim'],as12:['AS-12 Auto Shotgun','Best inside rooms'],p9:['P-9 Pistol','Light, quick to aim, 16 rounds'],px4:['PX-4 Wasp','Tiny and very fast'],mk9:['MK-9 Whisper','Always silent, hits hard'],gx7:['GX-7 Titan','Long barrel, 60-round drum'],rv6:['RV-44 Revolver','6 very strong shots, one for each click'],pg8:['PG-8 Pump Shotgun','Very strong close up, slow'],br3:['BR-3 Burst Rifle','3 bullets with each click'],mr4:['MR-4 Marksman','Scope, one strong shot for each click'],gl6:['GL-5 Thumper','Throws grenades far, behind cover'],rl7:['RL-7 Rocket Launcher','One rocket at a time, for tanks and groups'],swift:['CB-6 Swift','Fast, flat 6.5 mm rifle'],ghost:['CB-9 Ghost','Silenced .338 rifle']};
// n: enemies, x: the dangerous ones, f: ways to fail, tip
const B={
range:{goal:['Follow the messages at the top of the screen','Hit the steel targets'],tip:'Each message teaches one thing. Take your time, nothing shoots back here.'},
outpost:{n:3,tip:'The man in the tower sees the most. Shoot him when the other two are looking away.'},
crosswind:{n:5,tip:'Aim toward the side the wind comes from, and ahead of anyone who is walking.'},
harrow:{n:6,x:'2 snipers',tip:'Your scope faces the sun. Shoot from the gap under the billboard on your left so they do not see it flash.'},
whiteout:{n:5,tip:'Wait for a gap in the snow, then shoot. Aim well into the wind.'},
duel:{n:1,x:'1 sniper',tip:'Look for a flash of light in a window. That is her scope. Move after every shot.'},
quarry:{n:6,f:['Colonel Draeger reaches his car'],tip:'Look for the white beret. Shoot him before you shoot anyone else.'},
railyard:{n:7,tip:'Shoot out the lamps. The guards cannot see you in the dark.'},
longwater:{n:6,x:'1 machine gunner',tip:'Shoot at the boat when it is coming toward you or going away. It is hardest to hit from the side.'},
convoy:{n:5,f:['Even one truck gets past the bend'],tip:'Aim ahead of the truck. Hit the engine, the driver or the fuel tank.'},
overwatch:{n:10,x:'1 sniper, 2 machine gunners',f:['Fewer than two of the squad are left','You shoot one of the squad'],tip:'Shoot the machine gunners first. They hurt the squad the most.'},
highline:{n:4,f:['The field marshal gets away'],tip:'Press T to measure the range, then dial it in with the Up arrow. You only have three bullets.'},
thunder:{n:5,f:['Anyone raises the alarm'],tip:'Wait for the lightning flash, then fire while the thunder is rolling.'},
silence:{n:6,f:['Anyone raises the alarm'],tip:'Shoot the man nobody else is looking at. A body in the open gets found.'},
sirocco:{n:7,x:'1 sniper',tip:'Watch the wind number. Fire when it drops between gusts.'},
glasshouse:{n:5,f:['An engineer is hurt','A captor drags the engineers inside'],tip:'Line up both captors before your first shot. You only get a few seconds for the second one.'},
harbour:{n:8,x:'1 sniper',tip:'Look for the enemy sniper first. He is the biggest danger to you.'},
fogbound:{n:6,tip:'Follow the lanterns in the fog. As it clears you can see them better, but they can see you too.'},
longfield:{n:18,w:'3 waves',f:['They reach the wall'],tip:'Shoot whoever is closest first. Reload between waves.'},
three:{n:3,x:'3 snipers',tip:'Fire once, then move. The other two will be looking for you.'},
coldbore:{n:4,x:'1 sniper',f:['General Vane gets away'],tip:'Press T on the terrace to measure the range, dial it in with the Up arrow, then aim into the wind.'},
st_end:{n:1,x:'Vesper',f:[],tip:'Two of the glints are dolls. After each hit she drops smoke and changes windows. Keep moving too.'},
longshot:{n:4,tip:'Measure with T and dial with the Up arrow. Watch where each bullet lands, then correct.'},
lasttrain:{n:4,x:'1 machine gunner',f:['The train gets away'],tip:'Aim ahead of the engine by about three of its own windows.'},
blackrig:{n:6,x:'1 machine gunner',tip:'The wind is very strong. Check the flags and aim far to the side it comes from.'},
ropebridge:{n:5,f:['Anyone raises the alarm'],tip:'Start with whoever nobody is looking at.'},
frostline:{n:21,x:'2 snipers in the last wave',w:'4 waves',f:['They reach the wire'],tip:'Two marksmen come with the last wave. Shoot them first.'},
fa_barn:{by:'Parachute',tip:'Steer to the yellow mark. On the ground, press V behind a guard to take him down without a sound.'},
fa_alley:{by:'On foot',tip:'Press Q to switch to the shotgun before you go inside.'},
fa_shift:{by:'On foot',tip:'Your guns are silenced. Crouch with C and stay out of the lamplight, and you may never have to fight.'},
fa_port:{by:'Rubber boat',ch:2,tip:'Your guns are silenced. Go between the containers and take them one at a time.'},
fa_trench:{by:'On foot',ch:3,tip:'Stay down in the trenches. Hold E at a howitzer to plant the charge.'},
fa_cold:{tip:'Use the KR-5 inside and the HR-8 across the yard.'},
fa_bazaar:{tip:'Throw a grenade into the back room before you go in for the dealer.'},
fa_blackout:{ch:3,tip:'Hold E at a generator to plant a charge. Run for the gate once the last one is set.'},
fa_cells:{by:'Locked in a cell',tip:'Wait until the guard looks away, walk up behind him and press V. You get his gun.'},
fa_bridge:{by:'Already there',w:'6 squads',tip:'Hold E on the marks to set your mines, then stay behind the sandbags.'},
fa_mill:{tip:'You will not see them until they are close. Keep the shotgun ready.'},
fa_consul:{tip:'Follow the yellow marker to the study, then hold E to take the files.'},
fa_fuel:{by:'Helicopter',tip:'Aim a little ahead, because the helicopter moves. Burn the tanks first, then the men.'},
fa_metro:{tip:'The exit is on the far side of the platforms. Follow the yellow marker.'},
fa_fang:{by:'Parachute',ch:1,tip:'Watch the height on your screen. The parachute opens by itself if you forget.'},
fa_quarry:{by:'On foot, out by truck',also:'8 cars chase you',tip:'Shoot the gunners first. A burst into the front of a car stops it for good.'},
fa_yard:{by:'Truck, then a jump',tip:'Stay in the middle of the wagons. If you fall off you lose health.'},
fa_abbey:{tip:'Use the HR-8 across the courtyard and the SK-7 inside.'},
fa_siege:{by:'Already there',w:'6 waves',tip:'Set the mines before the first wave. Go back to the green boxes between waves.'},
fa_sled:{by:'On foot, out by snowmobile',also:'7 riders chase you, then an avalanche',tip:'Look with the mouse and steer with A and D. The snowmobile keeps going where you steer, even while you look back.'},
fa_tank:{by:'Battle tank',also:'4 enemy tanks',tip:'Left click is the machine gun, right click is the big gun. Two hits from the big gun destroy a tank.'},
fa_plane:{by:'Hidden in a crate',tip:'Your SMG is silenced. When the side door breaks, stay behind the crates until the wind stops.'},
fa_sink:{by:'Already there',tip:'The water slows you down. Keep going up, and only stop when you have to fight.'},
fa_tower:{by:'On foot',tip:'After you copy the files, more guards come. Leave through the north door and take the stairs to the roof.'},
fa_vault:{by:'On foot',tip:'Your guns are silenced. Crouch behind the tables and take the guards one at a time.'},
fa_beach:{by:'Landing craft, with 4 men',ch:2,tip:'Run from cross to cross. The door of each bunker is at the back.'},
fa_temple:{by:'On foot',tip:'After you take the golden sun, sprint. Do not stop in the wide passage.'},
fa_gate:{by:'Helicopter',tip:'The general wears armour. Aim for his head.'}};
// from which level a hit makes you bleed. Easy never does, Realistic always does
export const injuries=(L,i,d)=>!L.tutorial&&d!=='easy'&&(d==='real'||typeof i==='string'||i>=(L.run?8:8));
let HURT=false;
const ST=['Finish 5 waves','Finish 10 waves','Finish 15 waves'];
const clock=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
export const windText=L=>{const s=L.wind.speed;return s<1.5?'Almost none':s<4?`Light, ${s} m/s`:s<7?`Steady, ${s} m/s`:`Strong, ${s} m/s`};
const ic=(i,t)=>`<li><svg><use href="#${i}"/></svg><span>${t}</span></li>`;
const goals=L=>(B[L.id]?.goal||(L.goals||[]).map(g=>g.t));
const fails=L=>{if(L.endless)return L.tk?['Your tank is destroyed']:L.run?[L.co?'You are both down':'You run out of health']:['You run out of health','Anyone reaches the wall'];if(L.tk)return['Your tank is destroyed',...({tk_road:['The bridge blows up'],tk_convoy:['Two trucks are destroyed'],tk_race:['The clock runs out'],tk_toll:['More than three trucks get away'],tk_cross:['The radio post is destroyed'],tk_wreck:['You run out of time'],tk_field:['The bombers take off'],tk_line:['The power station is destroyed'],tk_tide:['The bridge is destroyed']}[L.id]||[])];const f=[...(B[L.id]?.f||[])];if(!L.run&&!L.tutorial){const n=L.gun.mag+L.gun.res;f.push(`You use up all ${n} bullets`)}return f};
// live: the guns as they are right now, for the Tab view
function gear(L,G){if(L.tk){const W=window.G,k=G?G.run.tk.me.kind:W.garage(),s=TANKS[k],kit=G?G.run.tk.kit:{smoke:2,strike:1,missile:2,fix:1,...L.kit};return`<div class="gn n1 tkg"><div><img src="img/tk/${k}-s.webp" alt=""><h4>${s.name}</h4><p>${s.kind}. ${s.line}</p></div></div><ul class="ge shl">${SHELLS.map(q=>`<li><svg class="${q.k}" viewBox="0 0 34 15"><use href="#s-${q.k}"/></svg><span><b>${q.name}</b> ${s.rack?'rockets':'shells'}. ${q.line}.</span></li>`).join('')}</ul><ul class="ge">${[['Q']].map(()=>`<li><span>Change shell, key <b>Q</b></span></li>`).join('')}${SPECIAL.map((q,i)=>ic('w-'+q.k,`<b>${kit[q.k]}</b> ${q.name.toLowerCase()}, key <b>${i+1}</b>`)).join('')}</ul>`}const b=B[L.id]||{};let h='',x='';if(L.run){const W=G?G.run.wp.map((w,i)=>i===G.run.wi?{k:w.k,sup:w.sup,mag:G.pl.mag,res:G.pl.res}:w):L.guns.map(k=>({k,mag:AG[k].mag,res:Math.round(AG[k].res*(L.ammo??1))}));h=(G?G.run.bare:L.bare)?'<div><h4>No weapons</h4><p>They took everything when they caught you.</p><p>Take a gun from a guard, or find one.</p></div>':W.map(w=>card(w.k,w.k,`<b>${w.mag}</b> loaded, <b>${w.res}</b> spare`+((G?w.sup:L.sup===1||L.sup===w.k||AG[w.k].can)?', silenced':''))).join('');const n=G?G.run.nade:L.nades??3;x=(HURT?ic('i-aid',`<b>${G?G.pl.bag:5}</b> bandages, press <b>H</b>`):'')+(n||!L.bare?ic('i-nade',`<b>${n}</b> grenade${n===1?'':'s'}`):'')+ic('i-knife',`<b>${G?G.run.kn:3}</b> throwing knives, press <b>X</b>`)+ic('i-trap',`<b>${G?G.run.tm:2}</b> mines, press <b>T</b>`)+(L.run?ic('i-hidden','Press <b>V</b> behind a guard for a quiet takedown'):'')+(b.ch?ic('i-bomb',`<b>${b.ch}</b> explosive charges`):'')}
 else{const g=L.gun,p=G?G.pl:g;h=card(g.v||g.id,g.v||g.id+(g.sup?'s':''),`<b>${p.mag}</b> loaded, <b>${p.res}</b> spare`);x=(HURT?ic('i-aid',`<b>${G?G.pl.bag:3}</b> bandages, press <b>H</b>`):'')+ic('i-dial',`Scope, <b>5x to ${Math.round((g.id==='r308'?20:28)*(window.G?.arm?.pick('scope').zoom||1))}x</b>`)+ic('i-range','Range finder, press <b>T</b>')+(g.sup?ic('i-hidden','Silencer, they hear you <b>much less</b>'):ic('i-alarm','No silencer, <b>shots are loud</b>'))}
 return`<div class="gn n${L.run?2:1}">${h}</div><ul class="ge">${x}</ul>`}
const card=(k,f,a)=>`<div><img src="img/g/${f}.webp" alt=""><h4>${NAME[k][0]}</h4><p>${NAME[k][1]}</p><p>${a}</p></div>`;
const types=G=>{const c={};for(const a of G.actors)if(!a.T.civil&&!a.T.friend)c[a.type]=(c[a.type]||0)+1;return c};
const pl=(n,t)=>n?`${n} ${t}${n>1?'s':''}`:'';
export function facts(L,G){if(L.endless)return[['Enemies','No end','A shield, a medic or a drone now and then'],['Light',L.light],...(L.run?[]:[['Distance',L.dist],['Wind',windText(L)]])].map(([a,v,s])=>`<div><dt>${a}</dt><dd>${esc(v)}${s?`<small>${esc(s)}</small>`:''}</dd></div>`).join('');if(L.tk){const U=G?.run.tk?.units,c={};if(U)for(const u of U)if(u.team===1)c[u.name]=(c[u.name]||0)+1;const n=U?U.filter(u=>u.team===1).length:null,f=U?U.filter(u=>u.ally).map(u=>u.name):[],big=Object.entries(c).filter(([k])=>/Heavy|hunter|launcher|gun$/i.test(k)).map(([k,v])=>`${v} ${k.toLowerCase()}${v>1?'s':''}`).join(', ');return[['Enemies',n==null?'...':`${n} machines`,big],['With you',U?f.length?f.join(' and '):'Nobody':'...'],['Light',L.light]].map(([a,v,s])=>`<div><dt>${a}</dt><dd>${esc(v)}${s?`<small>${esc(s)}</small>`:''}</dd></div>`).join('')}const b=B[L.id]||{};let n=b.n,x=b.x;if(L.run&&G){const c=types(G);n=Object.values(c).reduce((a,v)=>a+v,0);x=[pl(c.mg,'machine gunner'),c.heavy?(c.heavy>1?c.heavy+' in armour':'1 in armour'):''].filter(Boolean).join(', ')}
 const R=[];if(!L.tutorial)R.push(['Enemies',n==null?'...':n+(b.w?` in ${b.w}`:''),[x,b.also].filter(Boolean).join(', ')]);if(L.run){R.push(['You arrive',b.by||'On foot'],['Light',L.light]);if(!b.w)R.push(['More arrive later',L.waves?.some(w=>typeof w.id==='number')?'Yes':'No'])}else R.push(['Distance',L.dist],['Wind',windText(L)],['Light',L.light]);return R.map(([a,v,s])=>`<div><dt>${a}</dt><dd>${esc(v)}${s?`<small>${esc(s)}</small>`:''}</dd></div>`).join('')}
export function fill(L,got,medal,i=0,d='normal'){HURT=injuries(L,i,d);$('brN').textContent=L.name;$('brP').textContent=L.place;$('ldBrief').classList.toggle('tw',!!L.daily);$('ldBrief').textContent=L.brief;$('brG').innerHTML=goals(L).map(t=>`<li>${esc(t)}</li>`).join('');const f=fails(L);$('brFs').hidden=!f.length;$('brF').innerHTML=f.map(t=>`<li>${esc(t)}</li>`).join('');$('brT').textContent=L.tip||B[L.id]?.tip||'';$('brE').innerHTML=gear(L);$('brX').innerHTML=facts(L);$('brSs').hidden=!!(L.tutorial||L.co);
 const st=L.endless?ST:L.run?['Finish the mission',`Finish in under ${clock(L.par||240)}`,L.tk?'Keep half of your armour':`Get ${L.heads||5} headshots`]:['Finish the mission','Hit with 70% of your shots','Do not get hit'];$('brS').innerHTML=st.map((t,i)=>`<li>${medal(got?.m?.[i])}${t}</li>`).join('')}
export const ready=(L,G)=>{$('brX').innerHTML=facts(L,G)};
export function peek(G){const L=G.L,g=L.run?(G.run.gs||G.run.goals()):L.tutorial?goals(L).map(t=>({t})):G.goals(),f=fails(L);$('peek').innerHTML=`<h2>${esc(L.name)}</h2><div><section><h3>Objective</h3><ol>${g.map(x=>`<li class="${x.d&&!x.soft?'d':''}"><span>${esc(x.t)}${x.n?` <b>${x.n}</b>`:''}</span></li>`).join('')}</ol>${f.length?`<h3>You fail if</h3><ul class="fl">${f.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}<h3>Tip</h3><p>${esc(L.tip||B[L.id]?.tip||'')}</p></section><section><h3>Your equipment</h3>${gear(L,G)}</section></div>`}
