import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RES,RAR,WORLDS,UP,cost,QUESTS,ACH} from './config.js';
import {World,W,C,worldAt} from './world.js';
import {Effects} from './effectsManager.js';
import {Sound} from './audioManager.js';
import {load,save} from './saveSystem.js';
import {CG} from './crazygames.js';
import {createHub} from './hub.js';

const mobile=matchMedia('(pointer:coarse)').matches,$=id=>document.getElementById(id),S=load();
const fmt=n=>n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?(n/1e3).toFixed(1)+'k':Math.floor(n)+'';
const hex=c=>c.toString(16).padStart(6,'0'),today=()=>new Date().toISOString().slice(0,10);
const lvl=()=>Math.floor(Math.sqrt(S.xp/40)),gain=()=>1+.005*Object.keys(S.disc).length+.01*lvl();
const capOf=()=>12+S.lv.cap*8,D=y=>Math.max(0,1-y),bagCount=()=>Object.values(bag).reduce((a,b)=>a+b,0);
let bag={},paused=false,busy=false,ad=false,curW=-1,shake=0,t=0,lastBreak=-9,hudT=0,achT=0,tab='shop';
const buffs={air:0,res:0,heat:0,over:0,x2:0};

// rendu
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:!mobile,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,80);
scene.background=new THREE.Color(0x6fb7ff);scene.fog=new THREE.Fog(0x6fb7ff,11,30);
const hemi=new THREE.HemisphereLight(0xffffff,0x334455,1.3),sun=new THREE.DirectionalLight(0xffffff,1.6),lamp=new THREE.PointLight(0xffe2a0,14,12,1.6);
sun.castShadow=!mobile;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:40});sun.shadow.bias=-.0005;
scene.add(hemi,sun,sun.target,lamp);
let composer=null;
if(!mobile){composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,cam));composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.4,.4,.95));composer.addPass(new OutputPass())}
const fx=new Effects(scene);
if(!S.seed)S.seed=(Math.random()*1e9)|0;
const world=new World(scene,S.seed,!mobile);
const tgt={bg:new THREE.Color(0x6fb7ff),l:new THREE.Color(0xffffff)};
const hub=createHub(scene);hub.g.visible=false;let mode='mine',hubT=0,pcool=0;

// foreuse
const drill=new THREE.Group(),bodyM=new THREE.MeshStandardMaterial({color:0xffb020,roughness:.4,metalness:.5}),bitM=new THREE.MeshStandardMaterial({color:0xcccccc,metalness:.9,roughness:.25});
const body=new THREE.Mesh(new THREE.BoxGeometry(.6,.4,.7),bodyM),tank=new THREE.Mesh(new THREE.BoxGeometry(.4,.3,.4),bodyM),tracks=new THREE.Mesh(new THREE.BoxGeometry(.8,.15,.75),new THREE.MeshStandardMaterial({color:0x222831}));
tank.position.y=.3;tracks.position.y=-.22;body.castShadow=tank.castShadow=true;
const pivot=new THREE.Group(),spinG=new THREE.Group(),bit=new THREE.Mesh(new THREE.ConeGeometry(.2,.55,5),bitM);bit.rotation.x=Math.PI/2;bit.position.z=.5;spinG.add(bit);pivot.add(spinG);
const aura=new THREE.Mesh(new THREE.SphereGeometry(.8,16,12),new THREE.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:0,depthWrite:false}));
drill.add(body,tank,tracks,pivot,aura);drill.scale.setScalar(1.25);scene.add(drill);const arrow=new THREE.Mesh(new THREE.ConeGeometry(.3,.6,4),new THREE.MeshBasicMaterial({color:0xffd84a}));arrow.rotation.x=Math.PI;scene.add(arrow);
function skin(){const p=S.lv.power;bodyM.color.setHex([0xffb020,0x7ad0ff,0xff6a3a,0xb06bff,0x5dffb0,0xffffff][Math.min(5,Math.floor(p/8))]);
bitM.color.setHex([0xcccccc,0xffd24a,0x7affb0,0x6cf5ff,0xff7ae6,0xffffff][Math.min(5,Math.floor(p/6))]);
tank.scale.setScalar(.7+Math.min(1.2,S.lv.cap*.05));tracks.scale.z=1+Math.min(.6,S.lv.speed*.03);aura.visible=S.lv.mult>0;aura.material.opacity=Math.min(.3,S.lv.mult*.02)}

// joueur
const cpos=c=>new THREE.Vector3(c[0]-C,c[1],c[2]-C),P={c:[C,1-S.maxDepth,C],mv:null,dig:null,face:new THREE.Vector3(0,-1,0),spin:0};
P.pos=cpos(P.c);world.breakAt(...P.c);
const keys=new Set();let joy=null;const has=(...c)=>c.some(k=>keys.has(k));
function dir(){if(joy)return joy;const dx=(has('KeyD','ArrowRight')?1:0)-(has('KeyA','KeyQ','ArrowLeft')?1:0),dz=(has('KeyS','ArrowDown')?1:0)-(has('KeyW','KeyZ','ArrowUp')?1:0);return dx?[dx,0]:dz?[0,dz]:null}
const spd=()=>(1+S.lv.speed*.12)*(buffs.air>0?1.3:1);
function power(){let p=1+S.lv.power*.18;if(buffs.air>0)p*=1.8;if(curW===2)p*=1+buffs.res;if(curW===5)p*=1+.5*Math.sin(t*1.4);return p}

function toast(m,col){const e=document.createElement('div');e.className='t';e.textContent=m;if(col)e.style.color='#'+hex(col);$('toast').appendChild(e);if($('toast').children.length>2)$('toast').firstChild.remove();setTimeout(()=>e.remove(),1800)}
function addMoney(v){S.money+=v;S.stats.earned+=v;quest('earn',v)}
function quest(k,v,max){for(const q of S.q.list)if(q.k===k&&!q.done){q.p=max?Math.max(q.p,v):q.p+v;if(q.p>=q.n){q.done=1;addMoney(q.r);toast(`Quête accomplie : +${q.r} $`,0x5dffb0);Sound.sell()}}}
function enterWorld(w){curW=w;tgt.bg.setHex(WORLDS[w].fog);tgt.l.setHex(WORLDS[w].light);if(w>0&&!S.seen?.[w]){(S.seen=S.seen||{})[w]=1;toast('Nouveau monde : '+WORLDS[w].n,0xffd84a);Sound.pick(3);fx.flash(WORLDS[w].light);CG.happy()}}
function arrive(){const d=D(P.c[1]);if(d>S.maxDepth){S.maxDepth=d;quest('depth',d,true);if(d%10===0&&d>=20){const v=15+d;addMoney(v);toast(`⭐ ${d} m ! +${v} $`,0xffd84a);fx.burst(P.pos,0xffd84a,30,4);Sound.pick(1)}}world.rebuild(P.c[1]);const w=worldAt(d);if(w!==curW)enterWorld(w)}

function collect(b,wp){const r=RES[b.t],R=RAR[r.r];bag[b.t]=(bag[b.t]||0)+1;S.stats.blocks++;quest('items',1);lastBreak=t;
if(!S.disc[b.t]){S.disc[b.t]=1;S.xp+=[10,30,80,200,500][r.r];toast(`Codex : ${r.n} découvert !`,R.c);if(r.r>=3)fx.flash(R.c)}
fx.burst(wp,r.c,R.p,2.5+r.r,.25+r.r*.05);fx.text(wp,cam,'+1 '+r.n,r.r?R.c:0xcccccc);Sound.pick(r.r);if(r.r>=2)shake=.25+r.r*.05;
if(curW===2)buffs.res=Math.min(1,buffs.res+.12);
if(curW===3){buffs.heat+=14;if(buffs.heat>=100){buffs.heat=100;buffs.over=2.5;toast('🔥 Surchauffe !',0xff6a3a)}}
if(b.sp===1){buffs.air=8;toast('💨 Poche d\'air : boost !',0x66e0ff)}
if(b.sp===2){const v=Math.round(200+S.maxDepth*3);addMoney(v);S.stats.relics++;toast(`🏺 Relique : +${v} $`,0xffe08a)}}
function setFace(tc){P.face.set(tc[0]-P.c[0],tc[1]-P.c[1],tc[2]-P.c[2]).normalize()}
function move(dt){
if(P.mv){P.mv.t+=dt;const k=Math.min(1,P.mv.t/P.mv.d);P.pos.lerpVectors(P.mv.a,P.mv.b,k);if(k>=1){P.c=P.mv.c;P.mv=null;arrive()}return}
const d=dir(),tc=d?[P.c[0]+d[0],P.c[1],P.c[2]+d[1]]:[P.c[0],P.c[1]-1,P.c[2]];
if(!world.inb(tc[0],tc[2])){P.dig=null;return}setFace(tc);
if(!world.solid(...tc)){P.dig=null;P.mv={a:P.pos.clone(),b:cpos(tc),c:tc,t:0,d:(d?.2:.1)/spd()};if(d&&Math.random()<.5)fx.burst(P.pos,0x998877,2,1,.2,.5);return}
if(bagCount()>=capOf()){P.dig=null;return}
if(buffs.over>0)return;
const key=tc.join();if(!P.dig||P.dig.k!==key){const b=world.get(...tc);P.dig={k:key,b,t:0,h:0,n:(.4+.011*D(tc[1]))*(1+RES[b.t].r*.15)}}
const g=P.dig;g.t+=dt*power();g.h-=dt;
if(g.h<=0){g.h=.13;const m=P.pos.clone().add(cpos(tc)).multiplyScalar(.5);fx.burst(m,RES[g.b.t].c,2+Math.floor(S.lv.power/5),2,.18,.5);Sound.hit()}
if(g.t>=g.n){const wp=cpos(tc);world.breakAt(...tc);collect(g.b,wp);P.dig=null;world.rebuild(P.c[1])}}

function sell(){if(busy||paused||!bagCount())return;busy=true;$('fade').style.opacity=1;Sound.tone(300,.3,'sine',.2,2);
setTimeout(()=>{let v=0;for(const i in bag)v+=RES[i].v*bag[i];v=Math.round(v*(1+.15*S.lv.mult)*gain()*(buffs.x2>0?2:1));
S.stats.sold+=bagCount();S.stats.sells++;bag={};addMoney(v);Sound.sell();fx.burst(P.pos,0xffd84a,60,5,.3);fx.text(P.pos,cam,`+${fmt(v)} $`,0xffd84a);if(v>=500)fx.flash(0xffd84a);
$('fade').style.opacity=0;busy=false},420)}

function sellNow(){const v=saleValue();S.stats.sold+=bagCount();S.stats.sells++;bag={};addMoney(v);Sound.sell();fx.burst(P.pos,0xffd84a,60,5,.3);fx.text(P.pos,cam,`+${fmt(v)} $`,0xffd84a);if(v>=500)fx.flash(0xffd84a)}
function buyNow(k){const u=UP.find(u=>u.k===k),c=cost(u,S.lv[k]);if(S.money<c)return;S.money-=c;S.lv[k]++;skin();Sound.up();fx.burst(P.pos,0xffd84a,40,4);fx.flash(0xffd84a);toast(`⬆ ${u.n} niv ${S.lv[k]} : ${u.e(S.lv[k])}`,0xffd84a);hubT=0}
function goHub(){if(mode!=='mine'||busy||paused)return;busy=true;$('fade').style.opacity=1;Sound.tone(300,.3,'sine',.2,2);
setTimeout(()=>{mode='hub';world.mesh.visible=world.gem.visible=false;hub.g.visible=true;P.mv=null;P.dig=null;P.pos.set(0,0,1.5);P.face.set(0,0,-1);curW=-1;enterWorld(0);hubT=0;$('fade').style.opacity=0;busy=false},420)}
function goMine(){if(mode!=='hub'||busy)return;busy=true;$('fade').style.opacity=1;
setTimeout(()=>{mode='mine';hub.g.visible=false;world.mesh.visible=world.gem.visible=true;P.pos.copy(cpos(P.c));P.face.set(0,-1,0);curW=-1;arrive();$('fade').style.opacity=0;busy=false},420)}
function hubMove(dt){const dx=(has('KeyD','ArrowRight')?1:0)-(has('KeyA','KeyQ','ArrowLeft')?1:0),dz=(has('KeyS','ArrowDown')?1:0)-(has('KeyW','KeyZ','ArrowUp')?1:0),v=joy?{x:joy[0],z:joy[1]}:{x:dx,z:dz},m=Math.hypot(v.x,v.z);
if(m){P.pos.x=Math.max(-13,Math.min(13,P.pos.x+v.x/m*6*spd()*dt));P.pos.z=Math.max(-4.5,Math.min(7,P.pos.z+v.z/m*6*spd()*dt));P.face.set(v.x,0,v.z).normalize()}
hubT-=dt;pcool-=dt;if(hubT<=0){hubT=.3;hub.refresh(S,saleValue(),S.maxDepth)}
const bu=bestUp(),tk=bagCount()?'sell':S.money>=cost(bu,S.lv[bu.k])?bu.k:'mine';hub.step(t,P.pos,tk);
for(const k in hub.pts){const p=hub.pts[k];if(Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<1.3){if(k==='mine')goMine();else if(pcool<=0){pcool=.5;if(k==='sell'){if(bagCount())sellNow()}else buyNow(k)}}}}
let tutS=0;const TT=['Creuse un bloc','Remplis ton sac','Remonte vendre ton sac','Achète une amélioration','Descends à 10 m'];
function tutStep(){if(S.skip)return 5;const c=[S.stats.blocks>=1,S.stats.sells>=1||bagCount()>=capOf(),S.stats.sells>=1,S.lv.speed+S.lv.power+S.lv.cap+S.lv.mult>0,S.maxDepth>=10],i=c.indexOf(false);return i<0?5:i}
function objective(){const n=bagCount(),c=capOf();if(!S.stats.blocks)return '⛏️ CREUSE ! Reste immobile';
if(n>=c)return '💰 Sac plein : REMONTE vendre';if(!S.stats.sells)return `⛏️ Remplis ton sac ${n}/${c}`;
const u=bestUp();if(S.money>=cost(u,S.lv[u.k]))return `⬆️ Achète ${u.n} !`;
const r=RES.findIndex((r,i)=>!S.disc[i]);return r>=0?`💎 Atteins ${RES[r].d} m : ${RES[r].n}`:'⛏️ Descends toujours plus profond !'}
function bestUp(){return UP.reduce((a,b)=>cost(b,S.lv[b.k])<cost(a,S.lv[a.k])?b:a)}
function saleValue(){let v=0;for(const i in bag)v+=RES[i].v*bag[i];return Math.round(v*(1+.15*S.lv.mult)*gain()*(buffs.x2>0?2:1))}
function hud(dt){hudT-=dt;if(hudT>0)return;hudT=.1;const n=bagCount(),c=capOf();
$('money').textContent='$'+fmt(S.money);$('depth').textContent=`${D(P.c[1])} m · ${WORLDS[curW].n} · Niv ${lvl()}`;$('obj').textContent=objective();
$('bag').style.width=Math.min(100,n/c*100)+'%';$('bagt').textContent=`SAC ${n}/${c}`;
{const k=Math.min(c,24),f=Math.ceil(n/c*k),cols=[];for(const i in bag)for(let j=0;j<bag[i];j++)cols.push(hex(RES[i].c));
$('slots').innerHTML=Array.from({length:k},(_,i)=>i<f?`<b style="background:#${cols[Math.min(n-1,Math.floor(i*c/k))]}"></b>`:'<b></b>').join('')}
$('chips').innerHTML=Object.keys(bag).map(i=>`<span style="color:#${hex(RES[i].c)}">●${bag[i]}</span>`).join('');
$('sell').classList.toggle('pulse',n>=c);$('sell').hidden=mode!=='mine';$('sell').textContent=n?`⬆ Remonter vendre +${fmt(saleValue())} $`:'⬆ Remonter';
const u=bestUp(),uc=cost(u,S.lv[u.k]),ok=S.money>=uc;$('buy').innerHTML=`<b>⬆ ${u.n} · ${fmt(uc)} $</b><br><small>${u.e(S.lv[u.k])} → ${u.e(S.lv[u.k]+1)}</small>`;$('buy').classList.toggle('pulse',ok);$('buy').disabled=!ok;$('buy').hidden=$('up').hidden=true;$('cod').hidden=!S.stats.sells;
const ts=tutS=tutStep();$('tut').hidden=ts>=5;$('obj').hidden=ts<5;
if(ts<5){$('tstep').textContent=`ÉTAPE ${ts+1}/5`;$('tseg').innerHTML=[0,1,2,3,4].map(i=>`<i class="${i<ts?'d':''}"></i>`).join('');$('tmsg').textContent=mode==='hub'?(n?'Va sur la case VENDRE':S.money>=cost(bestUp(),S.lv[bestUp().k])?'Va sur la case ⬆ à acheter':'Entre dans la MINE'):ts===1?`Remplis ton sac ${n}/${c}`:TT[ts]}
$('keys').hidden=mobile||ts>1;for(const e of $('kk').children)e.classList.toggle('on',has(...e.dataset.k.split(',')));
const tg=mode==='mine'&&(ts===2||n>=c)?$('sell'):null;$('arr').hidden=!tg;if(tg){const r=tg.getBoundingClientRect();$('arr').style.left=r.left+r.width/2+'px';$('arr').style.top=r.top-40+'px'}
let b=[];if(buffs.x2>0)b.push(`📺 ×2 ${Math.ceil(buffs.x2)}s`);
if(curW===1&&buffs.air>0)b.push(`💨 Boost ${Math.ceil(buffs.air)}s`);if(curW===2)b.push(`⚡ Résonance ×${(1+buffs.res).toFixed(1)}`);
if(curW===3)b.push(buffs.over>0?'🔥 SURCHAUFFE':`🌡️ ${Math.floor(buffs.heat)}%`);if(curW===4)b.push(`🏺 Reliques ${S.stats.relics}`);if(curW===5)b.push(`🌀 Gravité ×${(1+.5*Math.sin(t*1.4)).toFixed(1)}`);
$('buff').textContent=b.join(' · ')}

const cb=new THREE.Vector3(),tv=new THREE.Vector3(),q0=new THREE.Quaternion(),Z=new THREE.Vector3(0,0,1);
function update(dt){t+=dt;S.stats.time+=dt;buffs.air=Math.max(0,buffs.air-dt);buffs.x2=Math.max(0,buffs.x2-dt);
if(t-lastBreak>1.6)buffs.res=Math.max(0,buffs.res-dt*.8);buffs.heat=Math.max(0,buffs.heat-dt*18);
if(buffs.over>0){buffs.over-=dt;if(buffs.over<=0)buffs.heat=40}
if(!busy)(mode==='hub'?hubMove(dt):move(dt));
P.spin+=dt*(P.dig?30:4);spinG.rotation.z=P.spin;q0.setFromUnitVectors(Z,P.face);pivot.quaternion.slerp(q0,Math.min(1,dt*14));
drill.position.set(P.pos.x,P.pos.y+Math.sin(t*8)*.02,P.pos.z);aura.rotation.y=t;arrow.visible=tutS===0&&mode==='mine';arrow.position.set(P.pos.x,P.pos.y+1.5+Math.sin(t*6)*.2,P.pos.z);
mode==='hub'?tv.set(P.pos.x,5.5,P.pos.z+8.5):tv.set(P.pos.x,P.pos.y+9.5,P.pos.z+6.5);cb.lerp(tv,Math.min(1,dt*5));shake*=.9;cam.position.set(cb.x+(Math.random()-.5)*shake,cb.y+(Math.random()-.5)*shake,cb.z);cam.lookAt(P.pos.x,mode==='hub'?1.2:P.pos.y-1,P.pos.z-(mode==='hub'?3:0));
sun.position.set(P.pos.x+5,P.pos.y+11,P.pos.z+4);sun.target.position.copy(P.pos);lamp.position.set(P.pos.x,P.pos.y+2.2,P.pos.z);
const k=Math.min(1,dt*2);scene.background.lerp(tgt.bg,k);scene.fog.color.copy(scene.background);sun.color.lerp(tgt.l,k);hemi.color.lerp(tgt.l,k);
fx.update(dt);hud(dt);achT-=dt;if(achT<=0){achT=1;for(const a of ACH)if(!S.ach[a.id]&&a.f(S)){S.ach[a.id]=1;S.xp+=60;toast('🏆 Succès : '+a.t,0xffd84a);Sound.pick(2)}}}

// panneaux
function shopHTML(){return '<h2>Améliorations</h2>'+UP.map(u=>{const l=S.lv[u.k],c=cost(u,l);return `<div class="row"><span><b>${u.n}</b> niv ${l}<small>${u.e(l)} → ${u.e(l+1)}</small></span><button data-u="${u.k}" ${S.money>=c?'':'disabled'}>${fmt(c)} $</button></div>`}).join('')+'<p></p><button id="ad">📺 Pub : ventes ×2 pendant 2 min</button>'}
function codexHTML(){const n=Object.keys(S.disc).length,st=S.stats;
return `<h2>Codex</h2><p>Niv ${lvl()} · ${n}/${RES.length} découvertes · gains +${((gain()-1)*100).toFixed(1)}%</p><div class="g">`+
RES.map((r,i)=>S.disc[i]?`<div class="cell"><i style="background:#${hex(r.c)};box-shadow:0 0 10px #${hex(r.c)}"></i>${r.n}<br><small style="color:#${hex(RAR[r.r].c)}">${RAR[r.r].n} · ${r.v} $</small></div>`:`<div class="cell"><i style="background:#333"></i>???<br><small>${r.d} m</small></div>`).join('')+
'</div><h3>Quêtes du jour</h3>'+S.q.list.map(q=>`<p>${q.done?'✅':'⬜'} ${q.t.replace('%n',q.n)} (${fmt(Math.min(q.p,q.n))}/${q.n}) · +${q.r} $</p>`).join('')+
'<h3>Succès</h3>'+ACH.map(a=>`<p>${S.ach[a.id]?'✅':'⬜'} ${a.t}</p>`).join('')+
`<h3>Statistiques</h3><p>Blocs : ${st.blocks} · Ventes : ${st.sells} · Gagné : ${fmt(st.earned)} $</p><p>Profondeur max : ${S.maxDepth} m · Reliques : ${st.relics} · Temps : ${Math.floor(st.time/60)} min</p><p>Série de connexion : ${S.login.streak} jour(s)</p>`}
const panel=$('panel');
function render(tb){tab=tb;panel.innerHTML=`<div class="tabs"><button data-tab="shop">Améliorations</button><button data-tab="codex">Codex</button><button id="x">✕</button></div>`+(tb==='shop'?shopHTML():codexHTML())}
const calc=()=>{const p=document.hidden||!panel.hidden||ad;if(p!==paused){paused=p;p?CG.stop():CG.start()}};
const open=tb=>{Sound.init();panel.hidden=false;render(tb);calc()},close=()=>{panel.hidden=true;calc()};
panel.onclick=e=>{const b=e.target.closest('button');if(!b)return;
if(b.id==='x')close();else if(b.dataset.tab)render(b.dataset.tab);
else if(b.dataset.u){const u=UP.find(u=>u.k===b.dataset.u),c=cost(u,S.lv[u.k]);if(S.money>=c){S.money-=c;S.lv[u.k]++;skin();Sound.up();fx.burst(P.pos,0xffd84a,40,4);render(tab)}}
else if(b.id==='ad')CG.rewarded().then(ok=>{if(ok){buffs.x2=120;toast('📺 Ventes ×2 pendant 2 min',0x7fe9ff)}})};
$('buy').onclick=()=>{const u=bestUp(),c=cost(u,S.lv[u.k]);if(S.money>=c){S.money-=c;S.lv[u.k]++;skin();Sound.up();fx.burst(P.pos,0xffd84a,40,4);fx.flash(0xffd84a);toast(`⬆ ${u.n} niv ${S.lv[u.k]} : ${u.e(S.lv[u.k])}`,0xffd84a)}};$('skip').onclick=()=>{S.skip=1};$('sell').onclick=goHub;$('up').onclick=()=>open('shop');$('cod').onclick=()=>open('codex');
$('aud').onclick=()=>{S.audio=!S.audio;Sound.set(S.audio);$('aud').textContent=S.audio?'🔊':'🔇'};
CG.onAd=on=>{ad=on;Sound.set(!on&&S.audio);calc()};document.addEventListener('visibilitychange',()=>{calc();if(document.hidden)save(S)});

// entrées
addEventListener('keydown',e=>{keys.add(e.code);Sound.init();if(e.code==='Space'||e.code==='KeyE')goHub();if(e.code==='Escape')close()});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('pointerdown',()=>Sound.init());
const st=$('stick'),kn=$('knob');let tid=null,o=null;
addEventListener('touchstart',e=>{if(e.target.closest('button,#panel'))return;const p=e.changedTouches[0];if(p.clientX<innerWidth*.65&&tid===null){tid=p.identifier;o=[p.clientX,p.clientY];st.style.cssText=`display:block;left:${o[0]-50}px;top:${o[1]-50}px`}},{passive:true});
addEventListener('touchmove',e=>{for(const p of e.changedTouches)if(p.identifier===tid){const dx=p.clientX-o[0],dy=p.clientY-o[1],m=Math.hypot(dx,dy);kn.style.transform=`translate(${Math.max(-30,Math.min(30,dx))}px,${Math.max(-30,Math.min(30,dy))}px)`;
joy=m<18?null:Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]}},{passive:true});
const te=e=>{for(const p of e.changedTouches)if(p.identifier===tid){tid=null;joy=null;st.style.display='none';kn.style.transform=''}};addEventListener('touchend',te);addEventListener('touchcancel',te);
function rs(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();composer&&composer.setSize(w,h);fx.m.uniforms.uPx.value=h*renderer.getPixelRatio()/2}
addEventListener('resize',rs);rs();

// démarrage
function init(){const d=today(),y=new Date(Date.now()-864e5).toISOString().slice(0,10),m=1+lvl()*.3;
if(S.login.day!==d){S.login.streak=S.login.day===y?S.login.streak+1:1;S.login.day=d;const r=50*Math.min(S.login.streak,7)*(1+lvl());S.money+=r;setTimeout(()=>toast(`🎁 Connexion jour ${S.login.streak} : +${r} $`,0xffd84a),900)}
if(S.q.day!==d)S.q={day:d,list:QUESTS.map(q=>({t:q.t,k:q.k,n:Math.round(q.n*m),r:Math.round(q.r*m),p:0,done:0}))};
$('aud').textContent=S.audio?'🔊':'🔇';Sound.set(S.audio);skin();cb.set(P.pos.x,P.pos.y+9.5,P.pos.z+6.5);arrive();scene.background.copy(tgt.bg);sun.color.copy(tgt.l);hemi.color.copy(tgt.l)}
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;if(!paused)update(dt);composer?composer.render():renderer.render(scene,cam)}
Promise.race([CG.init(),new Promise(r=>setTimeout(r,2500))]).then(()=>{init();CG.start();setInterval(()=>save(S),30000);addEventListener('beforeunload',()=>save(S));requestAnimationFrame(loop)});
