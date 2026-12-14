import * as THREE from 'three';
import {RES,WORLDS} from './config.js';
export const W=15,C=7;
const h=(x,y,z,s)=>{let n=Math.imul(x+101,374761393)^Math.imul(y+7919,668265263)^Math.imul(z+313,1274126177)^Math.imul(s+17,2246822519);n=Math.imul(n^(n>>>15),2246822519);n=Math.imul(n^(n>>>13),3266489917);return((n^(n>>>16))>>>0)/4294967296};
export const worldAt=d=>{let w=0;for(let i=0;i<WORLDS.length;i++)if(d>=WORLDS[i].d)w=i;return w};
const RC=RES.map(r=>new THREE.Color(r.c)),CA=new THREE.Color(0x66e0ff),CR=new THREE.Color(0xffe08a);
export class World{
constructor(scene,seed,shadows){this.seed=seed;this.broken=new Set();const cap=W*W*12;
this.mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.75,metalness:.05}),cap);
this.gem=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.68),new THREE.MeshBasicMaterial({toneMapped:false}),cap);
this.mesh.castShadow=this.mesh.receiveShadow=shadows;this.mesh.frustumCulled=this.gem.frustumCulled=false;scene.add(this.mesh,this.gem)}
key(x,y,z){return x+','+y+','+z}
inb(x,z){return x>=0&&z>=0&&x<W&&z<W}
solid(x,y,z){if(!this.inb(x,z))return true;return y<=0&&!this.broken.has(this.key(x,y,z))}
breakAt(x,y,z){this.broken.add(this.key(x,y,z))}
get(x,y,z){if(!this.inb(x,z)||y>0||this.broken.has(this.key(x,y,z)))return null;
const D=Math.max(0,1-y),w=worldAt(D),s=this.seed;let t=0,sp=0;
if(w===1&&h(x,y,z,s+7)<.04)sp=1;else if(w===4&&h(x,y,z,s+7)<.03)sp=2;
if(!sp&&y<0&&h(x,y,z,s)<.34){const ws=[];let tot=0;for(let i=1;i<RES.length;i++){const q=RES[i],e=q.d<=D?q.w*Math.max(.15,1-(D-q.d)/120):0;ws.push(e);tot+=e}
let u=h(x,y,z,s+3)*tot;for(let i=0;i<ws.length;i++){if((u-=ws[i])<0){t=i+1;break}}}
if(x===C&&z===C&&(y===-1||y===-3))t=y===-1?1:2;return{t,sp}}
rebuild(cy){const top=Math.min(cy,0),bot=top-11,M=new THREE.Matrix4(),c=new THREE.Color();let n=0,k=0;
for(let y=top;y>=bot;y--){const wd=WORLDS[worldAt(Math.max(0,1-y))];
for(let x=0;x<W;x++)for(let z=0;z<W;z++){if(!this.solid(x,y,z))continue;
if(y!==top&&this.solid(x,y+1,z)&&this.solid(x+1,y,z)&&this.solid(x-1,y,z)&&this.solid(x,y,z+1)&&this.solid(x,y,z-1)&&this.solid(x,y-1,z))continue;
const b=this.get(x,y,z);c.setHex(y===0?(wd.top||wd.base):wd.base).offsetHSL(0,0,(h(x,y,z,9)-.5)*.08);if(b.t)c.lerp(RC[b.t],.55);
M.makeTranslation(x-C,y,z-C);this.mesh.setMatrixAt(n,M);this.mesh.setColorAt(n,c);n++;
if(b.t||b.sp){M.makeRotationY(h(x,y,z,5)*6.28);M.setPosition(x-C,y,z-C);this.gem.setMatrixAt(k,M);this.gem.setColorAt(k,c.copy(b.sp===1?CA:b.sp===2?CR:RC[b.t]).multiplyScalar(1.6));k++}}}
this.mesh.count=n;this.gem.count=k;this.mesh.instanceMatrix.needsUpdate=true;if(this.mesh.instanceColor)this.mesh.instanceColor.needsUpdate=true;
this.gem.instanceMatrix.needsUpdate=true;if(this.gem.instanceColor)this.gem.instanceColor.needsUpdate=true}}
