// The small faces next to spoken words. Someone without a picture (Rook, a pilot) only gets a name.
const F=['Kade','Vesper','Mara','Wren'],P={},url=w=>`img/story/face-${w.toLowerCase()}.webp`;
// fetched before the first line is spoken, so that no face comes late
export const faces=()=>{for(const w of F)if(!P[w]){P[w]=new Image();P[w].src=url(w)}};
// write a line into e: the face (if there is one and it is wanted), the name, the words
export function line(e,who,text,face=true){e.innerHTML='';if(face&&P[who]?.naturalWidth){const i=document.createElement('img');i.src=P[who].src;i.alt='';e.append(i)}const b=document.createElement('b'),s=document.createElement('span');b.textContent=who;s.textContent=text;e.append(b,s)}
