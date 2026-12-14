import * as THREE from 'three';
import {UP,cost} from './config.js';
const mkSign=(w,h,px,py)=>{const c=document.createElement('canvas');c.width=px;c.height=py;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));
m.draw=(lines,bg,fg='#fff')=>{const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,px,py);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(4,4,px-8,py-8);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
lines.forEach((l,i)=>{x.font=(i?'bold ':'900 ')+Math.round(py/(lines.length+.8)*(i?.68:.95))+'px system-ui';x.fillText(l,px/2,py*(i+1)/(lines.length+1))});t.needsUpdate=true};return m};
export function createHub(scene){
const g=new THREE.Group(),std=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(44,34),std(0x9c6b3e));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.5,-2);ground.receiveShadow=true;g.add(ground);
const lawn=new THREE.Mesh(new THREE.PlaneGeometry(44,14),std(0x4caf50));lawn.rotation.x=-Math.PI/2;lawn.position.set(0,-.49,-16);g.add(lawn);
const stalls=[];
for(const [k,x,name,col] of [['sell',-9,'VENDRE',0x1fa95b],['speed',-4.5,'VITESSE',0x2f6bff],['power',0,'PUISSANCE',0xff8a1f],['cap',4.5,'CAPACITÉ',0xb45cff],['mult',9,'MULTIPLICATEUR',0xd9a000]]){
const st=new THREE.Group();st.position.set(x,0,-8);
const cn=new THREE.Mesh(new THREE.BoxGeometry(3.4,1.1,1.4),std(col));cn.position.y=.05;cn.castShadow=true;
const aw=new THREE.Mesh(new THREE.BoxGeometry(3.8,.18,2.2),std(0xffffff));aw.position.set(0,2.1,.2);aw.rotation.x=.18;aw.castShadow=true;st.add(cn,aw);
for(const px of[-1.7,1.7]){const p=new THREE.Mesh(new THREE.BoxGeometry(.15,2.6,.15),std(0x5a3a1a));p.position.set(px,.8,-.5);st.add(p)}
const title=mkSign(3.4,1,512,150);title.position.set(0,2.9,.4);title.draw([name],'#'+col.toString(16).padStart(6,'0'));
const board=mkSign(2.6,1.3,384,196);board.position.set(0,.45,.72);
const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.08,24),new THREE.MeshStandardMaterial({color:0x666666}));pad.position.set(0,-.46,3.2);
st.add(title,board,pad);g.add(st);stalls.push({k,x,z:-4.8,board,pad})}
const hole=new THREE.Mesh(new THREE.CircleGeometry(1.4,24),new THREE.MeshBasicMaterial({color:0x050508}));hole.rotation.x=-Math.PI/2;hole.position.set(0,-.47,5);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.12,8,24),new THREE.MeshStandardMaterial({color:0xffd84a,emissive:0x664400}));ring.rotation.x=Math.PI/2;ring.position.set(0,-.4,5);
const ms=mkSign(2.6,.9,384,130);ms.position.set(0,1.1,6.6);g.add(hole,ring,ms);
const cv=document.createElement('canvas');cv.width=cv.height=64;const cx=cv.getContext('2d');cx.fillStyle='#ffd84a';cx.strokeStyle='#8a5a00';cx.lineWidth=4;cx.beginPath();
cx.moveTo(32,6);cx.lineTo(58,40);cx.lineTo(58,58);cx.lineTo(32,26);cx.lineTo(6,58);cx.lineTo(6,40);cx.closePath();cx.fill();cx.stroke();
const ct=new THREE.CanvasTexture(cv),chev=[];
for(let i=0;i<9;i++){const gr=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({map:ct,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=-.43;gr.add(m);g.add(gr);chev.push(gr)}
const arr=new THREE.Mesh(new THREE.ConeGeometry(.45,1,4),new THREE.MeshBasicMaterial({color:0xffd84a}));arr.rotation.x=Math.PI;g.add(arr);
const pts={mine:{x:0,z:5}};for(const s of stalls)pts[s.k]={x:s.x,z:s.z};scene.add(g);
return{g,pts,
refresh(S,sale,depth){for(const s of stalls){if(s.k==='sell'){s.board.draw(['Tout vendre','+$'+sale],'#0d4d2a');s.pad.material.color.setHex(0x33dd66)}
else{const u=UP.find(u=>u.k===s.k),l=S.lv[s.k],c=cost(u,l),ok=S.money>=c;s.board.draw([`Niv ${l} → ${l+1}`,u.e(l+1),'$'+c],ok?'#1d6b36':'#5a1d1d');s.pad.material.color.setHex(ok?0x33dd66:0x666666)}}
ms.draw(['MINE ▼',depth+' m'],'#222a44')},
step(t,pos,tk){const p=pts[tk];if(!p){chev.forEach(c=>c.visible=false);arr.visible=false;return}
const dx=p.x-pos.x,dz=p.z-pos.z,L=Math.max(.01,Math.hypot(dx,dz)),a=Math.atan2(-dx,-dz);
chev.forEach((c,i)=>{const d=1.6+i*1.4+((t*2)%1.4);c.visible=d<L-1.2;c.position.set(pos.x+dx/L*d,0,pos.z+dz/L*d);c.rotation.y=a});
arr.visible=true;arr.position.set(p.x,2.4+Math.sin(t*5)*.25,p.z)}}}
