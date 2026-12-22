import * as T from './vendor/three.module.min.js';
import {materials,buildCar,stance,clearance,disposeCar,silhouette} from './car.js';
import {CARS} from './cars.js';
import {garage,garageEnv,lot,lotEnv,LOT,cone,blob,radial} from './world.js';
import {DEF,factory,TABS,PRESETS,engine,ps,specs} from './options.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{PI,sin,cos,min,max,abs,hypot,atan2,sign}=Math,lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>max(a,min(b,x));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('bb-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('bb-'+k,JSON.stringify(v))}catch{}}};
const hot=window.claude?.hot;
const fonts=document.fonts?Promise.race([Promise.all(['900 40px "Sofia Sans Extra Condensed"','700 40px "Sofia Sans"'].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]):Promise.resolve();
fonts.then(main).catch(e=>{$('#lmsg').textContent='The game could not start on this browser. '+(e&&e.message||'')});
async function main(){

/* ---------- state ---------- */
const ok=c=>{c={...DEF,...c};if(!CARS[c.car])c.car=DEF.car;return c};let D;
let cfg=ok(store.get('car',null)||factory(DEF.car)),undo=[],mode='garage',tab='cars',photo=false,lights=true,muted=store.get('mute',false),best=store.get('best',0);
let quality=store.get('q',null)??((navigator.hardwareConcurrency||4)<6?'low':'high');
hot?.snapshot(()=>({cfg,tab}));
hot?.ready?.(d=>{if(d?.cfg){cfg=ok(d.cfg);tab=d.tab||tab;rebuild();ui()}});

/* ---------- renderer ---------- */
const canvas=$('#c'),R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
R.toneMapping=T.NeutralToneMapping;R.shadowMap.type=T.PCFSoftShadowMap;
const cam=new T.PerspectiveCamera(40,1,.1,400),scene=new T.Scene();
const envG=garageEnv(R),envL=lotEnv(R);let G=garage(),Lt=null,dirty=10;scene.add(G);
const sides={xp:[],xn:[],zp:[],zn:[]};for(const o of G.children){if(!o.isMesh&&!o.isGroup||o===G.userData.dyno)continue;const p=o.position;if(o.isMesh&&o.geometry.type=='PlaneGeometry'&&o.geometry.parameters.height==4.6)continue;if(p.z>4.8)sides.zp.push(o);else if(p.z<-4.8)sides.zn.push(o);else if(p.x>6)sides.xp.push(o);else if(p.x<-6)sides.xn.push(o)}
const M=materials(),rig=new T.Group();scene.add(rig);let car=null,S=specs(cfg);
const shadow=new T.Mesh(new T.PlaneGeometry(2.7,5.5),new T.MeshBasicMaterial({map:blob,transparent:true,opacity:.95,depthWrite:false}));shadow.rotation.set(-PI/2,0,PI/2);shadow.position.y=.012;shadow.renderOrder=1;rig.add(shadow);
const glowM=new T.Mesh(new T.PlaneGeometry(4.6,7.4),new T.MeshBasicMaterial({map:radial,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glowM.rotation.copy(shadow.rotation);glowM.position.y=.02;glowM.renderOrder=2;rig.add(glowM);
const spot=new T.SpotLight('#fff',0,45,.55,.7,1.3);spot.position.set(1.9,.8,0);spot.target.position.set(12,-.2,0);rig.add(spot,spot.target);
const flares=[1,-1].map(s=>{const f=new T.Sprite(new T.SpriteMaterial({map:radial,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.5}));f.scale.set(.8,.8,1);f.position.set(2.05,.7,s*.62);rig.add(f);return f});

function plateTex(t){const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.fillStyle='#f5f5f1';x.fillRect(0,0,512,160);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(8,8,496,144);x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';x.font='700 116px "Sofia Sans Extra Condensed",Impact,sans-serif';x.fillText(t.toUpperCase(),256,86,460);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
let plateNow='';
function skin(){ // colours and light states; no geometry
  const f=cfg.finish,mt=m=>Object.assign(m,{metalness:{gloss:.0,metal:.55,pearl:.25,matte:.15,chrome:1}[f],roughness:{gloss:.35,metal:.38,pearl:.32,matte:.62,chrome:.06}[f],clearcoat:f=='matte'?0:1,iridescence:f=='pearl'?1:0,iridescenceIOR:1.7,iridescenceThicknessRange:[180,420]});
  mt(M.body);mt(M.roof);mt(M.cap);M.body.needsUpdate=M.roof.needsUpdate=M.cap.needsUpdate=true;M.body.color.set(cfg.paint);M.roof.color.set(cfg.roof=='body'?cfg.paint:cfg.roof=='c2'?cfg.c2:cfg.roof);M.cap.color.copy(M.roof.color);M.U.c2.value.set(cfg.c2);M.U.liv.value=+cfg.livery;
  M.glass.color.set({light:'#5d706d',dark:'#131918',limo:'#030404',blue:'#2a66b8'}[cfg.tint]);M.glass.metalness=cfg.tint=='blue'?.9:.3;M.glass.opacity={light:.42,dark:.8,limo:.965,blue:.9}[cfg.tint];
  M.rim.color.set(cfg.rimCol);const dark=M.rim.color.getHSL({}).l<.25||cfg.rimCol=='#f2f2ee';M.rim.metalness=dark?.25:.85;M.rim.roughness=dark?.3:.22;
  if(cfg.lipCol=='same'){M.lip.color.copy(M.rim.color);M.lip.metalness=M.rim.metalness;M.lip.roughness=M.rim.roughness}else{M.lip.color.set('#e6e9ec');M.lip.metalness=1;M.lip.roughness=.08}
  M.cal.color.set(cfg.cal);const on=lights?1:0;M.beam.color.set(cfg.headCol);M.beam.emissive.set(cfg.headCol);M.beam.emissiveIntensity=on*(mode=='drive'?5:1.6);M.drl.emissiveIntensity=on*2;M.tailLed.emissiveIntensity=on*2.4+.1;M.tail.emissiveIntensity=on*.45;
  spot.color.set(cfg.headCol);spot.intensity=mode=='drive'&&on?170:0;flares.forEach(f=>{f.material.color.set(cfg.headCol);f.visible=mode=='drive'&&!!on});
  glowM.visible=cfg.glow!='off'&&!!on;if(glowM.visible)glowM.material.color.set(cfg.glow).multiplyScalar(mode=='drive'?1.3:1.1);
  if(plateNow!=cfg.plate){plateNow=cfg.plate;M.plate.map?.dispose();M.plate.map=plateTex(cfg.plate||' ');M.plate.needsUpdate=true}dirty=3}
function rebuild(){if(car){rig.remove(car);disposeCar(car)}D=CARS[cfg.car];car=buildCar(cfg,M);rig.add(car);const l=D.lamp;spot.position.set(l[0]-.2,l[1]+.1,0);flares.forEach((f,i)=>f.position.set(l[0]+.03,l[1],l[2]*(i?-1:1)));glowM.position.x=shadow.position.x=(l[0]+D.tailX)/2;const ln=(l[0]-D.tailX)/4.25;shadow.scale.set(D.track/.85,ln,1);glowM.scale.set(D.track/.85,ln,1);G.userData.dyno.position.x=D.axr+1.37;pose()}
function pose(){stance(car,cfg);S=specs(cfg);skin();stats()}
function stats(){$('#stats').innerHTML=[[Math.round(S.P),'PS'],[Math.round(S.Q),'Nm'],[Math.round(S.m),'kg'],[max(0,clearance(cfg)),'mm ground']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('')}
const LIVE=new Set(['ride','camber','offset','paint','c2','roof','livery','tint','rimCol','lipCol','cal','headCol','glow','plate','compound','engine','turbo','ecu','susp','finish']);
let uT=0,uK='',runs=[];
function change(o,k=''){const now=performance.now();if(!(k&&k==uK&&now-uT<900)){undo.push({...cfg});if(undo.length>60)undo.shift()}uT=now;uK=k;Object.assign(cfg,o);store.set('car',cfg);Object.keys(o).every(k=>LIVE.has(k))?pose():rebuild();$('#undo').disabled=false}

/* ---------- workshop UI ---------- */
const FOCUS={cars:[.75,.2,1,0,.75],pre:[.75,.25,1,0,.75],wheels:[1.0,.12,.72,1.05,.42],stance:[1.25,.08,1.12,0,.6],body:[.62,.28,1,0,.75],lights:[.28,.16,.8,.8,.65],paint:[.9,.3,1,0,.75],power:[2.45,.2,.95,-.3,.6],dyno:[2.3,.2,1.1,-.2,.7]};
function rimIcon(id){const n={steel:12,five:5,six:6,star:5,mesh:12,fan:20,dish:8}[id],r=id=='dish'?12:17;let s='';for(let i=0;i<n;i++){const a=i/n*2*PI,q=(b,l)=>`${20+cos(b)*l} ${20+sin(b)*l}`;if(id=='steel')s+=`<circle cx="${20+cos(a)*12.5}" cy="${20+sin(a)*12.5}" r="1.6" fill="currentColor"/>`;else if(id=='star'||id=='mesh'){const d=id=='star'?.3:.26;s+=`<path d="M${q(a,4)}L${q(a-d,r)}M${q(a,4)}L${q(a+d,r)}"/>`}else s+=`<path d="M${q(a,3)}L${q(a+(id=='fan'?.2:0),r)}"/>`}
  return`<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${{five:4.5,six:3.2,star:2,mesh:1.1,fan:1.4,dish:2.6}[id]||1.5}"><circle cx="20" cy="20" r="18" stroke-width="2"/>${id=='dish'?'<circle cx="20" cy="20" r="12.5" stroke-width="1"/>':''}${s}<circle cx="20" cy="20" r="3" fill="currentColor" stroke="none"/></svg>`}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function grp(g){if(g.if&&!g.if(cfg))return'';const nm=g.names?.(cfg),v=cfg[g.k],p=(x)=>`data-k="${g.k}" data-v="${x}" aria-pressed="${String(v)==String(x)}"`;
  if(g.o)return`<div class="g"><h3>${g.n}</h3><div class="row">${g.o.map(([a,b])=>`<button ${p(a)} ${g.rim?`class="rim"`:''}>${g.rim?rimIcon(a):''}${nm?.[a]||b}</button>`).join('')}</div>${g.hint?`<p class="h">${g.hint[v]}</p>`:''}</div>`;
  if(g.col)return`<div class="g"><h3>${g.n}</h3><div class="row">${g.col.map(c=>c=='off'?`<button ${p(c)}>Off</button>`:`<button class="sw" ${p(c)} style="background:${c}" aria-label="${g.n} ${c}"></button>`).join('')}${g.pick?`<label class="sw"><input type="color" data-c="${g.k}" value="${esc(v)}" aria-label="Custom ${g.n}"></label>`:''}</div></div>`;
  if(g.r)return`<div class="g"><h3><label for="r-${g.k}">${g.n}</label><output>${g.pre&&v?g.pre:''}${v}${g.u}</output></h3><input type="range" id="r-${g.k}" data-r="${g.k}" min="${g.r[0]}" max="${g.r[1]}" step="${g.r[2]}" value="${v}">${g.h?`<p class="h">${g.h}</p>`:''}</div>`;
  return`<div class="g"><h3><label for="plate">${g.n}</label></h3><input type="text" id="plate" maxlength="11" value="${esc(v)}" autocomplete="off" spellcheck="false"></div>`}
const icons={},garageCars=store.get('cars',{});let slots=store.get('slots',[null,null,null]);
function ui(){const dy=mode=='dyno';$('#dy').hidden=!dy;$('#tabs').hidden=dy;const T0=dy?TABS.at(-1):TABS.find(t=>t.id==tab)||TABS[0];
  $('#tabs').innerHTML=TABS.map(t=>`<button role="tab" data-t="${t.id}" aria-selected="${t.id==tab}">${t.n}</button>`).join('');
  $('#opts').innerHTML=T0.id=='cars'?`<div class="cars">${Object.values(CARS).map(c=>`<button data-car="${c.id}" aria-pressed="${c.id==cfg.car}">${icons[c.id]??=silhouette(c.id)}<b>${c.n}</b><span>${c.d}</span><em>${c.era}</em></button>`).join('')}</div>`:T0.id=='pre'?`<div class="g"><h3>Start from a style, then make it yours</h3><div class="pre">${PRESETS.map((p,i)=>`<button data-p="${i}" style="--k:${p.c.paint}"><b>${p.n}</b><span>${p.d}</span></button>`).join('')}<button data-p="-1" style="--k:${factory(cfg.car).paint}"><b>Factory Stock</b><span>As it left the factory</span></button><button data-p="r" style="--k:conic-gradient(#cf3a26,#f0b323,#0f7f83,#cf3a26)"><b>Surprise me</b><span>Random mix of parts</span></button></div></div><div class="g"><h3>Your saved cars</h3>${slots.map((s,i)=>`<div class="row" style="margin-bottom:7px;align-items:center"><span style="flex:1"><i style="display:inline-block;width:18px;height:18px;border-radius:50%;vertical-align:-4px;margin-right:8px;background:${s?esc(s.paint):'#0002'}"></i>${s?esc((CARS[s.car]||CARS.diesel).n+', '+(s.plate||'no plate')):'Empty slot '+(i+1)}</span>${s?`<button data-l="${i}">Load</button>`:''}<button data-sv="${i}">${s?'Replace':'Save here'}</button></div>`).join('')}<p class="h">Saved in this browser on this device.</p></div>`:T0.g.map(grp).join('');
  $('#undo').disabled=!undo.length;if(dy)chart()}
function setTab(t){tab=t;ui();$('#opts').scrollTop=0;$(`#tabs [data-t=${t}]`)?.scrollIntoView({block:'nearest',inline:'center'});focus(FOCUS[t])}
const keepUI=()=>{const o=$('#opts'),s=o.scrollTop;ui();o.scrollTop=s};
$('#tabs').onclick=e=>{const t=e.target.closest('[data-t]');t&&setTab(t.dataset.t)};
$('#opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.car){if(d.car!=cfg.car){runs=[];garageCars[cfg.car]={...cfg};store.set('cars',garageCars);change(ok(garageCars[d.car]||factory(d.car)))}}
  else if(d.k){const v=typeof DEF[d.k]=='number'?+d.v:d.v;change({[d.k]:v})}
  else if(d.p=='r'){const pick=a=>a[Math.random()*a.length|0],o={};for(const t of TABS)for(const g of t.g||[]){if(g.o)o[g.k]=pick(g.o)[0];else if(g.col)o[g.k]=pick(g.col)}o.rimSize=pick([16,17,18,19]);o.width=pick([195,205,215,235]);o.camber=pick([1,2,3,5]);o.ride=pick([-100,-80,-60,-40,0]);o.offset=o.flare=='wide'?30:5;change(o)}
  else if(d.p)change({...(d.p=='-1'?factory(cfg.car):{...DEF,car:cfg.car}),plate:cfg.plate,...(PRESETS[+d.p]?.c||{})});
  else if(d.l){runs=[];change(ok(slots[+d.l]))}else if(d.sv){slots[+d.sv]={...cfg};store.set('slots',slots);toast('Car saved')}
  keepUI()};
$('#opts').oninput=e=>{const t=e.target,d=t.dataset;if(d.r){change({[d.r]:+t.value},d.r);const g=TABS.flatMap(t=>t.g||[]).find(g=>g.k==d.r);t.closest('.g').querySelector('output').textContent=(g.pre&&+t.value?g.pre:'')+t.value+g.u}else if(d.c)change({[d.c]:t.value},d.c);else if(t.id=='plate')change({plate:t.value.toUpperCase()},'plate')};
$('#undo').onclick=()=>{const u=undo.pop();if(u){if(u.car!=cfg.car)runs=[];cfg=u;uK='';store.set('car',cfg);rebuild();keepUI()}};
let tt;function toast(s,ms=1700){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
$('#gear').onclick=()=>{$('#set').hidden=false;sets()};$('#setx').onclick=()=>$('#set').hidden=true;
const sets=()=>{$$('#ql button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q==quality));$$('#snd button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.s=='0')==muted))};
$('#ql').onclick=e=>{const q=e.target.dataset.q;if(q){quality=q;store.set('q',q);qual();sets()}};$('#snd').onclick=e=>{const s=e.target.dataset.s;if(s){muted=s=='0';store.set('mute',muted);sets()}};
function qual(){R.setPixelRatio(quality=='low'?min(devicePixelRatio,1.25):min(devicePixelRatio,2));R.shadowMap.enabled=quality=='high';scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});size()}

/* ---------- camera ---------- */
const view={az:.75,el:.25,d:1,tx:0,ty:.75},want={...view},orb={az:PI,el:.0};let camMode=0,shift=[0,0],idle=0;
function focus(f){let a=f[0];const n=Math.round((view.az-a)/(2*PI));want.az=a+n*2*PI;want.el=f[1];want.d=f[2];want.tx=f[3];want.ty=f[4];dirty=3}
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;let vx=w,vy=h;if(mode!='drive'&&!photo){const r=$('#sheet').getBoundingClientRect();if(r.left>40)vx=r.left;else vy=r.top}
  shift=[(w-vx)/2,(h-vy)/2-(vy<h?26:0)];cam.fov=mode=='drive'&&!photo?(w<h?66:52):w<h?46:36;view.vis=Math.tan(cam.fov*PI/360)*min(vx/h,(vy/h)*1.75);
  if(shift[0]||shift[1])cam.setViewOffset(w,h,shift[0],shift[1],w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();dirty=3;if(mode=='dyno')chart()}
addEventListener('resize',size);
const pts=new Map();let pinch=0,moved=0;
canvas.addEventListener('pointerdown',e=>{try{canvas.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;pinch=0;document.activeElement?.blur()});
canvas.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=abs(dx)+abs(dy);idle=0;
  if(pts.size==2){const[a,b]=[...pts.values()],q=hypot(a[0]-b[0],a[1]-b[1]);if(pinch)want.d=clamp(want.d*pinch/q,.4,1.7);pinch=q}else if(mode=='drive'&&!photo){orb.az-=dx*.008;orb.t=performance.now()}else{want.az-=dx*.009;want.el=clamp(want.el+dy*.006,.02,1.25)}dirty=3});
const up=e=>{if(pts.delete(e.pointerId)&&e.type=='pointerup'&&moved<7&&mode=='garage'&&!photo)pickPart(e);pinch=0};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
canvas.addEventListener('wheel',e=>{e.preventDefault();want.d=clamp(want.d*(1+e.deltaY*.001),.4,1.7);dirty=3},{passive:false});
const ray=new T.Raycaster();function pickPart(e){ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=ray.intersectObject(car,true)[0];if(h?.object.userData.tag)setTab(h.object.userData.tag)}
function orbit(dt){const k=1-Math.exp(-dt*7);let m=0;for(const i of['az','el','d','tx','ty']){const d=want[i]-view[i];view[i]+=d*k;m+=abs(d)}if(m>.002)dirty=2;
  const D=2.55/view.vis*view.d,t=new T.Vector3(view.tx,view.ty,0).applyMatrix4(rig.matrixWorld);const a=-rig.rotation.y+view.az;cam.position.set(t.x+cos(a)*cos(view.el)*D,max(.16,t.y+sin(view.el)*D),t.z+sin(a)*cos(view.el)*D);cam.lookAt(t);
  if(G.visible){const p=cam.position;G.children.forEach(o=>o.userData.h&&0);const s=(l,v)=>l.forEach(o=>o.visible=v);s(sides.xp,p.x<6);s(sides.xn,p.x>-6);s(sides.zp,p.z<4.6);s(sides.zn,p.z>-4.6);if(D*sin(view.el)+t.y>4)want.el=min(want.el,Math.asin(clamp(3.2/D,0,1)))}}

/* ---------- sound ---------- */
let ac,snd;function audio(){if(ac){ac.resume?.();return}try{ac=new(window.AudioContext||webkitAudioContext)()}catch{return}
  const g=ac.createGain(),f=ac.createBiquadFilter(),sh=ac.createWaveShaper();g.gain.value=0;f.type='lowpass';f.Q.value=1.2;const cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.tanh((i/128-1)*2.4);sh.curve=cv;
  const o=[['sawtooth',1,.42],['square',.5,.28],['sawtooth',2.01,.14]].map(([t,m,v])=>{const o=ac.createOscillator(),k=ac.createGain();o.type=t;k.gain.value=v;o.connect(k).connect(sh);o.start();return{o,m}});sh.connect(f).connect(g).connect(ac.destination);
  const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=(fr,q)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=fr;f.Q.value=q;g.gain.value=0;s.connect(f).connect(g).connect(ac.destination);s.start();return{f,g}};snd={g,f,o,sk:ns(950,5),tb:ns(5200,9),sc:ns(420,1)}}
function sing(rpm,load,boost=0,skid=0,scrape=0){if(!snd)return;const t=ac.currentTime,v=(muted?0:1)*(D.ev?.4:1),ex={stock:.5,sport:.8,full:1}[cfg.exhaust];snd.o.forEach(o=>o.o.frequency.setTargetAtTime(rpm/(D.ev?16:30)*o.m,t,.03));snd.f.frequency.setTargetAtTime(260+rpm*.16+load*1300*ex,t,.05);snd.g.gain.setTargetAtTime(v*(rpm?(.035+.075*load)*ex+.01:0),t,.05);snd.tb.g.gain.setTargetAtTime(v*boost*.035,t,.08);snd.tb.f.frequency.setTargetAtTime(3000+boost*4200,t,.1);snd.sk.g.gain.setTargetAtTime(v*skid*.13,t,.05);snd.sc.g.gain.setTargetAtTime(v*scrape*.3,t,.02)}
const hush=()=>sing(0,0);document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();ac?.suspend?.()}else ac?.resume?.()});

/* ---------- dyno ---------- */
let dyn=null;
const stockOf=()=>{const e=engine(factory(cfg.car)),p=[];for(let r=1500;r<=e.red;r+=50)p.push([r,e.tq(r)]);return p};
$('#run').onclick=()=>{audio();if(dyn)return;dyn={r:1200,t:0,pts:[],e:S.e,ph:0};$('#run').disabled=true;$('#dres').textContent='Pulling…'};
const peak=p=>p.reduce((a,[r,t])=>{const h=ps(t,r);if(h>a.p)a.p=h,a.pr=r;if(t>a.t)a.t=t,a.tr=r;return a},{p:0,t:0});
function chart(){const c=$('#chart'),stockRun=stockOf(),w=c.clientWidth,h=c.clientHeight;if(!w)return;const k=min(2,devicePixelRatio);c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.scale(k,k);x.font='600 12px "Sofia Sans",sans-serif';
  const cur=dyn?.pts??runs.at(-1)?.pts??[],prev=dyn?runs.at(-1)?.pts:runs.at(-2)?.pts;const all=[...cur,...(prev||stockRun)],top=Math.ceil(max(160,S.P,S.Q,...all.map(([r,t])=>max(t,ps(t,r))))*1.12/50)*50,rm=S.e.red>9500?12500:S.e.red>5600?8800:5600,X=r=>34+(r-1500)/(rm-1500)*(w-40),Y=v=>h-18-v/top*(h-26);
  x.strokeStyle='#13302e22';x.fillStyle='#4c5f55';x.lineWidth=1;for(let v=0;v<=top;v+=top>250?100:50){x.beginPath();x.moveTo(34,Y(v));x.lineTo(w-4,Y(v));x.stroke();x.fillText(v,4,Y(v)+4)}for(let r=2000;r<=rm-400;r+=rm>9500?2000:1000)x.fillText(r/1000+'k',X(r)-6,h-4);
  const ln=(p,f,c,lw,d=[])=>{if(p.length<2)return;x.strokeStyle=c;x.lineWidth=lw;x.setLineDash(d);x.beginPath();p.forEach(([r,t],i)=>i?x.lineTo(X(r),Y(f(t,r))):x.moveTo(X(r),Y(f(t,r))));x.stroke();x.setLineDash([])};
  const P=(t,r)=>ps(t,r),Q=t=>t,o=prev||stockRun;ln(o,P,'#cf3a2677',1.5,[4,4]);ln(o,Q,'#0f7f8377',1.5,[4,4]);ln(cur,P,'#cf3a26',3);ln(cur,Q,'#0f7f83',3);
  x.fillStyle='#cf3a26';x.fillText('Power (PS)',40,13);x.fillStyle='#0f7f83';x.fillText('Torque (Nm)',112,13);x.fillStyle='#4c5f55';x.fillText(prev?'dashed: last run':'dashed: stock',190,13)}
function stepDyno(dt){const D=dyn;D.t+=dt;if(!D.ph){const k=D.e.tq(D.r)/150;D.r+=dt*(700+520*k)*D.e.red/6300;const t=D.e.tq(D.r)*(1+(Math.random()-.5)*.008);if(D.r>=1500)D.pts.push([D.r,t]);sing(D.r,1,D.e.mul(D.r));if(D.r>=D.e.red){D.ph=1;const a=peak(D.pts);const b=runs.length?peak(runs.at(-1).pts):null;runs.push({pts:D.pts});$('#dres').textContent=`${Math.round(a.p)} PS at ${Math.round(a.pr/50)*50} rpm, ${Math.round(a.t)} Nm.`+(b?` ${a.p>=b.p?'+':'−'}${Math.abs(Math.round(a.p)-Math.round(b.p))} PS vs last run.`:'')}chart()}
  else{D.r-=dt*2600;sing(max(900,D.r),.05);if(D.r<1000){dyn=null;hush();$('#run').disabled=false;chart()}}
  const v=D.r/900*dt*6;car.userData.wheels.forEach((w,i)=>{if(i>1)w.spin.rotation.z-=v*w.s});G.userData.rollers.forEach(r=>r.rotation.y+=v*3);G.userData.fan.rotation.x+=dt*18;car.userData.shell.position.y+=0;car.userData.shell.rotation.x=(Math.random()-.5)*.0022*D.r/3000;car.userData.shell.rotation.z=D.ph?0:.006;dirty=2}

/* ---------- driving ---------- */
const V={x:-4,z:-19.5,yaw:0,vx:0,vy:0,w:0,rpm:900,g:1,boost:0,steer:0,roll:0,pitch:0,h:0,vh:0,ax:0,ay:0,shift:0,drift:0,chain:0,scr:0},inp={s:0,gas:0,brk:0,hb:0},key={};
const GEAR=[3.7,2.15,1.45,1.06,.82],EVG=[1.21];let cones=[],obst=[],parked=[],puffs=[],pi=0,skid,si=0,hits=0;
function buildLot(){Lt=lot();scene.add(Lt);
  const sm=new T.SpriteMaterial({map:radial,color:'#cfc8bd',transparent:true,depthWrite:false,opacity:0});for(let i=0;i<46;i++){const s=new T.Sprite(sm.clone());s.visible=false;Lt.add(s);puffs.push({s,l:0})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(700*18),3).setUsage(T.DynamicDrawUsage));skid=new T.Mesh(g,new T.MeshBasicMaterial({color:'#08080a',transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));skid.frustumCulled=false;Lt.add(skid);
  const put=(x,z)=>{const m=cone();m.position.set(x,0,z);Lt.add(m);cones.push({m,x,z,x0:x,z0:z,vx:0,vz:0,vy:0,y:0,hit:0})};for(let i=0;i<8;i++)put(-16+i*5.2,15.5);for(let i=0;i<8;i++){const a=i/8*2*PI;put(cos(a)*3.2,1+sin(a)*3.2)}
  // parked cars share this car's builder
  const P=[[-24.5,27.4,-1,1],[-13.3,27.4,1,4],[-7.7,27.4,1,null],[9.1,27.4,-1,0],[20.3,27.4,1,3],[25.9,27.4,-1,null],[-19,-27.4,1,null],[24,-27.4,-1,3]];
  P.forEach(([x,z,d,p],i)=>{const m=materials(),c={...DEF,lite:true,car:['mpv','diesel','city','suv','pick','jip','hot','ev'][i],...(p==null?0:PRESETS[p].c)};if(p==null)Object.assign(c,CARS[c.car].def);m.body.color.set(c.paint);m.roof.color.set(c.roof=='body'?c.paint:c.roof=='c2'?c.c2:c.roof);m.cap.color.copy(m.roof.color);m.glass.transparent=false;m.glass.depthWrite=true;m.U.c2.value.set(c.c2);m.U.liv.value=c.livery;m.rim.color.set(c.rimCol);m.glass.color.set('#0a0d0d');m.beam.emissiveIntensity=m.drl.emissiveIntensity=0;m.beam.color.set('#9aa');m.tailLed.emissiveIntensity=.1;m.tail.emissiveIntensity=.12;m.plate.color.set('#ddd');
    const k=buildCar(c,m);stance(k,c);k.position.set(x,0,z);k.rotation.y=d*PI/2;const sh=new T.Mesh(shadow.geometry,shadow.material);sh.rotation.copy(shadow.rotation);sh.position.y=.012;k.add(sh);Lt.add(k);for(const o of[-1.35,0,1.35])obst.push([x,z+o,.92])});
  for(const[x,z]of LOT.poles)obst.push([x,z,.35]);for(const x of[6,12])obst.push([x,-24.4,.3]);for(const x of[7.2,9,10.8])obst.push([x,-23.8,.3]);for(let x=-39;x<=-29;x+=2)obst.push([x,-25.2,.9])}
function reset(){Object.assign(V,{x:-4,z:-19.5,yaw:0,vx:0,vy:0,w:0,g:1,rpm:900,boost:0,h:0,vh:0,chain:0});cones.forEach(c=>{Object.assign(c,{x:c.x0,z:c.z0,vx:0,vz:0,vy:0,y:0,hit:0});c.m.rotation.set(0,0,0);c.m.position.set(c.x,0,c.z)});hits=0;orb.az=PI}
function puff(x,z,col,sz=.6,life=1){const p=puffs[pi++%puffs.length];p.l=p.L=life;p.sz=sz;p.s.visible=true;p.s.material.color.set(col);p.s.position.set(x+(Math.random()-.5)*.3,.2,z+(Math.random()-.5)*.3)}
let lastS=null;function mark(a){ // skid segments behind the rear wheels
  const A=skid.geometry.attributes.position;if(lastS)for(let i=0;i<2;i++){const p=lastS[i],q=a[i],n=(si++%1400);if(n>=2100)continue;const dx=q[0]-p[0],dz=q[1]-p[1],l=hypot(dx,dz)||1,ox=-dz/l*.09,oz=dx/l*.09,o=(n%2100)*9*2;if(o+18>A.array.length){si=0;continue}A.array.set([p[0]+ox,.018,p[1]+oz,q[0]+ox,.018,q[1]+oz,p[0]-ox,.018,p[1]-oz,q[0]+ox,.018,q[1]+oz,q[0]-ox,.018,q[1]-oz,p[0]-ox,.018,p[1]-oz],o)}A.needsUpdate=true;lastS=a}
function stepCar(dt){ // forward = +vx, right = +vy, w = right-turn rate
  const s0=(key.ArrowRight||key.KeyD?1:0)-(key.ArrowLeft||key.KeyA?1:0),st=s0||inp.s,gas=inp.gas||key.ArrowUp||key.KeyW?1:0,brk=inp.brk||key.ArrowDown||key.KeyS?1:0,hb=inp.hb||key.Space?1:0;
  const sp=hypot(V.vx,V.vy),slip=abs(V.vx)>2?atan2(V.vy,abs(V.vx)):0;const lim=.6/(1+sp*.028);V.steer+=clamp(clamp(st*lim+clamp(slip*.75,-.45,.45)*(V.vx>0?1:0),-.68,.68)-V.steer,-dt*4.2,dt*4.2);
  const m=S.m,e=S.e,FD=4.2*e.red/6500,gs=D.ev?EVG:GEAR,Rw=car.userData.wheels[2].R,rev=V.vx<.6&&brk&&!gas;const gr=rev?(D.ev?-1.21:-3.6):gs[min(V.g,gs.length)-1],wr=abs(V.vx)/Rw*abs(gr)*FD*9.55;
  V.shift=max(0,V.shift-dt);let thr=rev?.45:gas;const tr=max(wr,thr?e.red*(cfg.turbo=='big'?.62:.42):900);V.rpm=lerp(V.rpm,min(tr,e.red),min(1,dt*12));
  if(!rev&&!V.shift){if(wr>e.red*.97&&V.g<gs.length)V.g++,V.shift=.16;else if(V.g>1&&wr<e.red*.42*(thr?1:.8))V.g--,V.shift=.08}
  V.boost+=((thr?e.mul(V.rpm):0)-V.boost)*min(1,dt/(thr?e.lag*.6:.15));
  let F=V.shift||V.rpm>=e.red*.999&&wr>e.red?0:thr*e.na(V.rpm)*(1+V.boost)*gr*FD*.86/Rw;const Bk={stock:.82,sport:1,big:1.15}[cfg.brake];
  const mu=S.mu,g=9.81,wb=D.axf-D.axr,a=wb*.48,b=wb*.52,Nf=m*g*.52,Nr=m*g*.48;let mr=mu*Nr,brake=(brk&&!rev?mu*m*g*Bk*.85:0)+(thr?0:m*.35);
  const spinR=abs(F)>mr*1.02;F=clamp(F,-mr,mr);if(hb)brake+=mr*.55;
  let Fx=F-sign(V.vx)*min(brake,abs(V.vx)*m/dt)-V.vx*abs(V.vx)*.62-V.vx*14;
  const cs=4.6+({stock:0,sport:.8,coil:1.4}[cfg.susp]),sat=x=>sin(1.45*Math.atan(x*cs));const vv=max(2,abs(V.vx));
  const af=atan2(V.vy+a*V.w,vv)-V.steer*sign(V.vx||1),ar=atan2(V.vy-b*V.w,vv);
  const latR=mr*(hb?.38:Math.sqrt(max(.16,1-(F/mr)**2*(spinR?.8:.5))));const Ff=-mu*Nf*sat(af),Fr=-latR*sat(ar);
  V.ax=Fx/m;V.ay=(Ff*cos(V.steer)+Fr)/m;V.vx+=(V.ax+V.vy*V.w)*dt;V.vy+=(V.ay-V.vx*V.w)*dt;V.w+=(a*Ff*cos(V.steer)-b*Fr)/(m*1.95)*dt;V.w*=1-dt*.35;
  const lo=clamp(1-(abs(V.vx)-1)/3,0,1)*min(1,dt*14);V.w=lerp(V.w,V.vx*Math.tan(V.steer)/wb,lo);V.vy*=1-lo;if(!thr&&abs(V.vx)<.05)V.vx=0;
  const c=cos(V.yaw),s=sin(V.yaw);V.x+=(V.vx*c+V.vy*s)*dt;V.z+=(-V.vx*s+V.vy*c)*dt;V.yaw-=V.w*dt;
  // walls, poles, parked cars
  const hit=(nx,nz,d,ox)=>{V.x+=nx*d;V.z+=nz*d;const wx=V.vx*c+V.vy*s,wz=-V.vx*s+V.vy*c,vn=wx*nx+wz*nz;if(vn<0){const k=-1.35*vn,ax=wx+nx*k,az=wz+nz*k;V.vx=(ax*c-az*s)*.96;V.vy=ax*s+az*c;V.w+=clamp((nx*s+nz*c)*sign(ox)*-vn*.18,-1.4,1.4);if(vn<-2.5){V.vh+=.4;bump(vn)}}};
  for(const ox of[D.lamp[0]-.72,D.tailX+.85]){const x=V.x+c*ox,z=V.z-s*ox,r=.88;if(x>LOT.x-r)hit(-1,0,x-LOT.x+r,ox);if(x<-LOT.x+r)hit(1,0,-LOT.x+r-x,ox);if(z>LOT.z-r)hit(0,-1,z-LOT.z+r,ox);if(z<-LOT.z+r)hit(0,1,-LOT.z+r-z,ox);
    for(const[X,Z,q]of obst){const dx=x-X,dz=z-Z,d=hypot(dx,dz),n=r+q-d;if(n>0&&d>.01)hit(dx/d,dz/d,n,ox)}
    for(const k of cones){const dx=k.x-x,dz=k.z-z,d=hypot(dx,dz);if(d<1.05&&k.y<.6){const wx=V.vx*c+V.vy*s,wz=-V.vx*s+V.vy*c,v=hypot(wx,wz);if(v>.4){k.vx=wx*.9+dx/d*v*.4;k.vz=wz*.9+dz/d*v*.4;k.vy=1.2+v*.16;if(!k.hit){k.hit=1;hits++}}}}}
  // bumps
  V.scr=max(0,V.scr-dt*3);for(const[bx,bz,l]of LOT.bumps)for(const ox of[D.axf,D.axr]){const x=V.x+c*ox,z=V.z-s*ox;const on=abs(x-bx)<.42&&abs(z-bz)<l/2+.6;if(on)V.vh+=dt*min(sp,9)*({stock:1.5,sport:2.1,coil:2.8}[cfg.susp]);
    if(abs(V.x-bx)<1.2&&abs(V.z-bz)<l/2&&sp>.5&&clearance(cfg)<80&&ox>0){V.vx*=1-dt*1.4;if(!V.scr)toast('Gasruk! Too low for speed bumps');V.scr=1;if(Math.random()<.6)puff(V.x,V.z,'#ffb545',.12,.25)}}
  const ks={stock:60,sport:110,coil:190}[cfg.susp];V.vh+=(-ks*V.h-({stock:6,sport:11,coil:15}[cfg.susp])*V.vh)*dt;V.h=clamp(V.h+V.vh*dt,-.05,.12);
  const soft={stock:.011,sport:.006,coil:.003}[cfg.susp];V.roll=lerp(V.roll,V.ay*soft,dt*7);V.pitch=lerp(V.pitch,V.ax*soft*.7,dt*7);
  const sl=max(abs(ar)>.16&&sp>3?min(1,abs(ar)*2):0,spinR&&gas&&sp<14?.6:0,hb&&sp>2?.7:0);V.sk=sl;V.thr=gas;V.brk=brk;V.spinR=spinR&&gas;
  // drift score
  const dg=abs(slip)*57.3;if(dg>11&&sp>4.5&&V.vx>0){V.chain+=dg*sp*dt*1.2;V.grace=.7}else if(V.chain){V.grace-=dt;if(V.grace<0){const c=Math.round(V.chain);V.chain=0;if(c>60){if(c>best){best=c;store.set('best',best);toast('New best drift: '+c)}else toast('Drift '+c)}}}
  return sl}
let bT=0;function bump(v){const n=performance.now();if(n-bT>250&&snd&&!muted){bT=n;const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(110,ac.currentTime);o.frequency.exponentialRampToValueAtTime(38,ac.currentTime+.16);g.gain.setValueAtTime(min(.5,abs(v)*.06),ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.2);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.22)}V.chain=0}
let hudT=0;const cp=new T.Vector3(),ct=new T.Vector3();
function drive(dt){const n=Math.ceil(dt/.006);let sl=0;for(let i=0;i<n;i++)sl=stepCar(dt/n);
  const c=cos(V.yaw),s=sin(V.yaw);rig.position.set(V.x,0,V.z);rig.rotation.y=V.yaw;
  const sh=car.userData.shell;stance(car,cfg);sh.position.y+=V.h;sh.rotation.set(-V.roll,0,V.pitch);car.userData.wheels.forEach((w,i)=>{w.spin.rotation.z-=w.s*dt*(i>1&&inp.hb?0:V.vx/w.R*(i>1&&V.spinR?2.2:1));if(i<2)w.steer.rotation.y=-V.steer});
  const rp=[1,-1].map(q=>[V.x+c*D.axr+s*q*.72,V.z-s*D.axr+c*q*.72]);if(sl>.3){mark(rp);if(sl>.42&&Math.random()<dt*50*sl)puff(...rp[Math.random()*2|0],'#d8d0c4',.6+sl*.5,1.1)}else lastS=null;
  if(D.sooty&&V.thr&&V.rpm<S.e.red*.8&&Math.random()<dt*(cfg.turbo=='none'?7:16)){puff(V.x+c*(D.tailX-.15)-s*.5,V.z-s*(D.tailX-.15)-c*.5,'#17161a',.4,1)}
  for(const p of puffs)if(p.l>0){p.l-=dt;const k=1-p.l/p.L;p.s.scale.setScalar(p.sz*(1+k*3.4));p.s.position.y+=dt*.5;p.s.material.opacity=p.sz<.2?p.l/p.L:.24*(1-k);if(p.l<=0)p.s.visible=false}
  for(const k of cones)if(k.hit&&(k.y>0||hypot(k.vx,k.vz)>.1)){k.vy-=9.8*dt;k.y=max(0,k.y+k.vy*dt);if(k.y==0){k.vx*=1-dt*5;k.vz*=1-dt*5;k.vy=abs(k.vy)>1?-k.vy*.3:0}k.x+=k.vx*dt;k.z+=k.vz*dt;k.m.position.set(k.x,k.y+.14,k.z);const q=min(1,(k.r=(k.r||0)+dt*4));k.m.rotation.set(0,-atan2(k.vz,k.vx),-q*PI/2)}
  M.tailLed.emissiveIntensity=(lights?2:.1)+(V.brk?5:0);M.tail.emissiveIntensity=(lights?.45:0)+(V.brk?1.5:0);
  sing(V.rpm,V.thr?1:.12,V.boost,sl,V.scr);
  // chase camera
  if(!pts.size&&performance.now()-(orb.t||0)>1500)orb.az=lerp(orb.az,PI,min(1,dt*2.5));const sp=hypot(V.vx,V.vy);
  if(camMode==2){const h=1.12;cam.position.set(V.x+c*.75,h+sh.position.y+.02,V.z-s*.75);ct.set(V.x+c*10,.7,V.z-s*10);cam.position.set(V.x+c*(D.lamp[0]+.3),.62,V.z-s*(D.lamp[0]+.3));cam.lookAt(ct)}
  else{const D=(camMode?9:innerWidth<innerHeight?6.9:6)+sp*.05,H=camMode?3.3:2.15,va=V.vx>3?clamp(atan2(V.vy,V.vx),-.7,.7)*.45:0,a=V.yaw-va+orb.az;ct.set(V.x+cos(a)*D,H,V.z-sin(a)*D);if(V.snap){cp.copy(ct);V.snap=0}cp.lerp(ct,1-Math.exp(-dt*9));cam.position.copy(cp);cam.lookAt(V.x+c*1.1*-cos(orb.az),.95,V.z+s*1.1*cos(orb.az))}
  if((hudT-=dt)<0){hudT=.07;$('#kmh').textContent=Math.round(sp*3.6);$('#gr').textContent=V.vx<-.3?'R':D.ev?'electric':'gear '+V.g;$('#rev i').style.transform=`scaleX(${clamp(V.rpm/S.e.red,0,1)})`;$('#rev i').style.background=V.rpm>S.e.red*.9?'var(--red)':'';$('#ds').textContent=Math.round(V.chain);$('#db').textContent='Best '+best;
    const q=LOT.spots.find(q=>abs(V.x-q.x)<3&&abs(V.z-q.z)<2.2);$('#here').hidden=!(q&&sp<1)}}
// controls
const pad=$('#pad'),knob=$('#knob');let padId=null;const padMove=e=>{const r=pad.getBoundingClientRect(),h=r.width/2-46;let x=clamp((e.clientX-r.left-r.width/2)/h,-1,1);knob.style.transform=`translateX(${x*h}px)`;inp.s=sign(x)*abs(x)**1.35};
pad.onpointerdown=e=>{padId=e.pointerId;try{pad.setPointerCapture(padId)}catch{}padMove(e)};pad.onpointermove=e=>e.pointerId==padId&&padMove(e);pad.onpointerup=pad.onpointercancel=()=>{padId=null;inp.s=0;knob.style.transform=''};
for(const[id,k]of[['#gas','gas'],['#brk','brk'],['#hb','hb']]){const b=$(id);b.onpointerdown=e=>{audio();try{b.setPointerCapture(e.pointerId)}catch{}inp[k]=1;b.classList.add('on')};b.onpointerup=b.onpointercancel=()=>{inp[k]=0;b.classList.remove('on')}}
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName))return;if(mode=='drive'&&!photo&&/Arrow|Space|Key[WASD]/.test(e.code)){key[e.code]=1;audio();e.preventDefault()}});addEventListener('keyup',e=>key[e.code]=0);addEventListener('blur',()=>{for(const k in key)key[k]=0;inp.gas=inp.brk=inp.hb=inp.s=0});
$('#cam').onclick=()=>{camMode=(camMode+1)%3;V.snap=1};$('#rst').onclick=()=>{reset();V.snap=1};

/* ---------- modes ---------- */
async function setMode(m){if(m==mode&&!photo)return;if(photo)closePhoto();if(dyn){dyn=null;$('#run').disabled=false}
  if(m=='drive'&&!Lt){$('#lmsg').textContent='Driving to the test lot…';$('#load').hidden=false;$('#load').style.opacity=1;await new Promise(r=>setTimeout(r,60));buildLot();qual();$('#load').hidden=true}
  mode=m;hush();const d=m=='drive';G.visible=!d;if(Lt)Lt.visible=d;scene.environment=d?envL:envG;scene.environmentIntensity=d?1.25:1;scene.background=new T.Color(d?'#0c1322':'#1d2a28');scene.fog=d?new T.Fog('#1a1c2a',45,190):null;R.toneMappingExposure=d?1.15:1.18;
  G.userData.dyno.visible=m=='dyno';$('#hud').hidden=!d;$('#sheet').hidden=d;$('#undo').hidden=d;$$('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==m));
  car.userData.shell.rotation.set(0,0,0);car.userData.wheels.forEach(w=>w.steer.rotation.y=0);
  if(d){reset();V.snap=1;toast('Hold Gas, slide Steer. Handbrake starts a drift.',3200)}else{rig.position.set(0,0,0);rig.rotation.y=0;focus(FOCUS[m=='dyno'?'dyno':tab]);if(m=='garage')wheelTurn()}
  rig.updateMatrixWorld(true);pose();ui();size()}
const wheelTurn=()=>car.userData.wheels.forEach((w,i)=>i<2&&(w.steer.rotation.y=.0));
$('#modes').onclick=e=>{const m=e.target.dataset.m;if(m){audio();setMode(m)}};

/* ---------- photo ---------- */
let dl=null;if(!window.claude)dl={save:async({filename,data})=>{const f=new File([data],filename,{type:'image/jpeg'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}};
window.claude?.use?.('downloads').then(d=>{dl=d;$('#save').hidden=!d}).catch(()=>{});
function openPhoto(){photo=true;hush();for(const k in inp)inp[k]=0;$('#top').hidden=$('#sheet').hidden=$('#hud').hidden=true;$('#pm').hidden=false;$('#save').hidden=!dl;want.az=.7;want.el=.14;want.d=innerWidth>innerHeight?1.35:1.05;want.tx=0;want.ty=.7;Object.assign(view,want);size();toast(dl?'Drag to frame your shot':'Drag to frame, then take a screenshot')}
function closePhoto(){photo=false;$('#pm').hidden=true;$('#top').hidden=false;$('#sheet').hidden=mode=='drive';$('#hud').hidden=mode!='drive';V.snap=1;focus(FOCUS[mode=='dyno'?'dyno':tab]);size()}
$('#snap').onclick=openPhoto;$('#here').onclick=openPhoto;$('#pback').onclick=closePhoto;$('#phead').onclick=()=>{lights=!lights;skin()};
$('#save').onclick=()=>{R.render(scene,cam);canvas.toBlob(async b=>{try{await dl.save({filename:'bengkel-bebas.jpg',data:b});toast('Photo saved')}catch{toast('Photo not saved')}},'image/jpeg',.93)};

/* ---------- loop ---------- */
let last=0,slow=0,fr=0;
function step(dt){if(mode=='drive'&&!photo)drive(dt);else{if(dyn&&!photo)stepDyno(dt);idle+=dt;if((tab=='pre'||tab=='cars')&&mode=='garage'&&!photo&&idle>5&&!matchMedia('(prefers-reduced-motion:reduce)').matches)want.az+=dt*.12;rig.updateMatrixWorld();orbit(dt)}}
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(document.hidden||window.__hold)return;const dt=min(.05,max(.001,raw));step(dt);if(mode=='drive'&&!photo||dirty>0){dirty--;R.render(scene,cam);
  if(mode=='drive'&&quality=='high'&&store.get('q',null)==null){fr++;if(raw>.036)slow++;if(fr>150){if(slow>90){quality='low';qual();toast('Graphics lowered to keep it smooth')}fr=slow=0}}}}
$('#sheet').addEventListener('pointerdown',()=>{idle=0});
rebuild();mode='';await setMode('garage');Object.assign(view,want,{vis:view.vis});qual();step(.016);R.render(scene,cam);window.__ok=1;$('#load').style.opacity=0;setTimeout(()=>$('#load').hidden=true,400);
if(location.hash=='#debug')window.__g={V,inp,key,setMode,setTab,change,step,render:()=>R.render(scene,cam),view,want,cfg:()=>cfg,info:R.info,PRESETS,DEF,CARS,factory};
requestAnimationFrame(loop);
}
