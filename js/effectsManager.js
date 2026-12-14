import * as THREE from 'three';
export class Effects{
constructor(scene){this.N=900;this.i=0;this.t=0;const g=new THREE.BufferGeometry(),N=this.N;
const mk=n=>new THREE.BufferAttribute(new Float32Array(N*n),n).setUsage(THREE.DynamicDrawUsage);
this.a={position:mk(3),vel:mk(3),color:mk(3),birth:mk(1),life:mk(1),size:mk(1)};
for(const k in this.a)g.setAttribute(k,this.a[k]);this.a.birth.array.fill(-999);this.a.life.array.fill(1);
this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uPx:{value:400}},
vertexShader:`attribute vec3 vel;attribute vec3 color;attribute float birth,life,size;uniform float uT,uPx;varying vec3 vC;varying float vA;
void main(){float e=uT-birth;float a=e/life;vA=clamp(1.-a,0.,1.)*step(a,1.);vC=color;vec3 p=position+vel*e+vec3(0.,-3.*e*e,0.);
vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=size*uPx/max(.1,-mv.z)*vA;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC*1.6,vA*(1.-d*2.));}`});
this.p=new THREE.Points(g,this.m);this.p.frustumCulled=false;scene.add(this.p)}
burst(pos,col,n,spd=3,size=.25,life=.8){const c=new THREE.Color(col),a=this.a;
for(let k=0;k<n;k++){const i=this.i=(this.i+1)%this.N,j=i*3,th=Math.random()*6.283,ph=Math.acos(2*Math.random()-1),s=spd*(.4+Math.random());
a.position.array.set([pos.x,pos.y,pos.z],j);a.vel.array.set([Math.sin(ph)*Math.cos(th)*s,Math.abs(Math.cos(ph))*s+1,Math.sin(ph)*Math.sin(th)*s],j);
a.color.array.set([c.r,c.g,c.b],j);a.birth.array[i]=this.t;a.life.array[i]=life*(.6+Math.random()*.6);a.size.array[i]=size*(.5+Math.random())}
for(const k in a)a[k].needsUpdate=true}
update(dt){this.t+=dt;this.m.uniforms.uT.value=this.t}
text(p,cam,s,col){const v=p.clone().project(cam);if(v.z>1)return;const e=document.createElement('div');e.className='ft';e.textContent=s;
e.style.cssText=`left:${(v.x+1)/2*innerWidth}px;top:${(1-v.y)/2*innerHeight}px;color:#${new THREE.Color(col).getHexString()}`;document.body.appendChild(e);setTimeout(()=>e.remove(),900)}
flash(col){const e=document.getElementById('flash');e.style.background='#'+new THREE.Color(col).getHexString();e.style.opacity=.5;setTimeout(()=>e.style.opacity=0,90)}}
