// small helpers every Full Auto mission uses
export const G1=v=>[v,v,v],K=(t,tag,done)=>({t,type:'kill',tag,done}),U=(t,tag,done)=>({t,type:'use',tag,done}),GO=(t,x,z,r=4)=>({t,type:'reach',x,z,r}),F=(t,flag,n)=>({t,type:'flag',flag,num:n});
export const base=o=>({run:1,wind:{speed:2,dir:70,gust:.4},far:{h:60,s:.002},...o});
// a wire fence round the edge, so you can see where the mission ends
export const ring=(k,r,o={})=>{const[a,b,c,d]=r;k.fence([[a,d],[a,b],[c,b],[c,d],[a,d]],{h:2.6,...o})};
export const wallRing=(k,r,mat='concrete',h=3.2,col)=>{const[a,b,c,d]=r,y=k.gy((a+c)/2,(b+d)/2)-.4;for(const[x,z,w,l]of[[a,(b+d)/2,.4,d-b],[c,(b+d)/2,.4,d-b],[(a+c)/2,b,c-a,.4],[(a+c)/2,d,c-a,.4]]){k.b(mat,x,y,z,w,h+.4,l,0,col,{cover:0,noStand:1});k.b('concrete',x,y+h+.4,z,w+.16,.12,l+.16,0,G1(.7),{nc:1})}};
