// what the borrowed people need around them: pictures, and the light in a room (this game shades rooms in its own way)
import * as THREE from 'three';
export const pend=new Set();
export function picture(url,srgb,aniso=8,flip=true){const t=new THREE.Texture();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=aniso;t.flipY=flip;if(srgb)t.colorSpace=THREE.SRGBColorSpace;const p=new Promise(r=>{const i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true;r()};i.onerror=()=>r();i.src=url});pend.add(p);p.then(()=>pend.delete(p));return t}
export const shared={uWet:{value:0},uTime:{value:0},uBnc:{value:new THREE.Vector3()}};
export const roomGLSL='float inRoom(vec3 p){return 0.;}';
