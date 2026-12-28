// makes the sounds off to one side so the menu never stutters
import {make} from './synth.js';
onmessage=e=>{const[k,n,v,o]=e.data;const c=make(n,v,o);postMessage([k,c],c.map(x=>x.buffer))};
