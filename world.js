// Garage and parking-lot scenery, painted with canvas textures and simple geometry.
import * as T from './vendor/three.module.min.js';
const {PI,sin,cos}=Math;
export function tex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
const noise=(x,w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*a})`;const s=Math.random()*3+1;x.fillRect(Math.random()*w,Math.random()*h,s,s)}};
const M=(c,r=.8,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const glow=(c,i=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),toneMapped:true});
const B=(g,m,w,h,d,x,y,z,ry=0)=>{const k=new T.Mesh(new T.BoxGeometry(w,h,d),m);k.position.set(x,y,z);k.rotation.y=ry;g.add(k);return k};
const C=(g,m,r0,r1,h,x,y,z,s=20)=>{const k=new T.Mesh(new T.CylinderGeometry(r0,r1,h,s),m);k.position.set(x,y,z);g.add(k);return k};
export const blob=tex(128,256,(x,w,h)=>{x.filter='blur(13px)';x.fillStyle='#000';x.fillRect(26,26,w-52,h-52)});
export const radial=tex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
const sign=(w,h,bg,fg,txt,sub,font='900')=>tex(1024,Math.round(1024*h/w),(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.strokeStyle=fg;x.lineWidth=8;x.strokeRect(14,14,W-28,H-28);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let s=H*(sub?.55:.7);x.font=`${font} ${s}px "Sofia Sans Extra Condensed",Impact,sans-serif`;while(x.measureText(txt).width>W-90){s-=4;x.font=`${font} ${s}px "Sofia Sans Extra Condensed",Impact,sans-serif`}x.fillText(txt,W/2,H*(sub?.42:.53));if(sub){x.font=`700 ${H*.17}px "Sofia Sans",sans-serif`;x.fillText(sub,W/2,H*.8)}});

export function garageEnv(r){const s=new T.Scene(),g=new T.Mesh(new T.BoxGeometry(16,7,12),[0,1,2,3,4,5].map(i=>new T.MeshBasicMaterial({side:T.BackSide,color:['#4a4237','#2c4a46','#3a3833','#26241f','#40403a','#33504c'][i]})));g.position.y=3;s.add(g);
  const L=(w,d,x,y,z,k,c='#fff',rx=PI/2,ry=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);s.add(m)};
  for(const z of[-3.4,0,3.4])L(10,.5,0,5.6,z,z?13:9,'#fff6e6');L(5,2.4,-7.8,2,0,2.2,'#ffd9a0',0,PI/2);L(6,.5,7.8,3.4,0,7,'#eaf6ff',0,PI/2);L(9,.25,0,2.2,5.9,4,'#fff',0,0);L(9,.25,0,2.2,-5.9,4,'#fff',0,0);
  const p=new T.PMREMGenerator(r),t=p.fromScene(s,.012).texture;p.dispose();return t}
export function lotEnv(r){const s=new T.Scene();s.background=new T.Color('#0c1424');const gr=new T.Mesh(new T.CircleGeometry(60,24),new T.MeshBasicMaterial({color:'#1b1a1c'}));gr.rotation.x=-PI/2;gr.position.y=-1;s.add(gr);
  const h=new T.Mesh(new T.CylinderGeometry(50,50,9,24,1,true),new T.MeshBasicMaterial({color:'#4a3527',side:T.BackSide}));h.position.y=2;s.add(h);
  for(let i=0;i<10;i++){const a=i/10*2*PI,m=new T.Mesh(new T.BoxGeometry(5,1.4,2.4),new T.MeshBasicMaterial({color:new T.Color(i%3?'#ffd6a0':'#dfeeff').multiplyScalar(16)}));m.position.set(cos(a)*22,13+i%2*4,sin(a)*22);m.lookAt(0,0,0);s.add(m)}
  for(let i=0;i<14;i++){const a=i/14*2*PI+.2,m=new T.Mesh(new T.PlaneGeometry(6,2),new T.MeshBasicMaterial({color:new T.Color(['#ffb060','#ff5a4a','#8fd8ff','#ffe9c0'][i%4]).multiplyScalar(2.4)}));m.position.set(cos(a)*45,3+i%3,sin(a)*45);m.lookAt(0,2,0);s.add(m)}
  const p=new T.PMREMGenerator(r),t=p.fromScene(s,.01).texture;p.dispose();return t}

export function garage(){const g=new T.Group(),lamps=glow('#fff8ea',1.6);
  const floor=new T.Mesh(new T.PlaneGeometry(15,12),new T.MeshStandardMaterial({roughness:.34,metalness:.05,envMapIntensity:.55,map:tex(1024,820,(x,w,h)=>{x.fillStyle='#6d6e6b';x.fillRect(0,0,w,h);noise(x,w,h,9000,.05);x.strokeStyle='rgba(30,30,30,.45)';x.lineWidth=2;for(let i=1;i<5;i++){x.beginPath();x.moveTo(i*w/5,0);x.lineTo(i*w/5,h);x.stroke()}for(let i=1;i<4;i++){x.beginPath();x.moveTo(0,i*h/4);x.lineTo(w,i*h/4);x.stroke()}
    x.strokeStyle='#e9b21a';x.lineWidth=9;x.strokeRect(w*.27,h*.29,w*.46,h*.42);for(let i=0;i<9;i++){x.fillStyle='rgba(15,15,15,.1)';x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*40,14+Math.random()*20,0,0,7);x.fill()}})}));
  floor.rotation.x=-PI/2;floor.receiveShadow=true;g.add(floor);
  const wall=(w,rep)=>new T.MeshStandardMaterial({roughness:.85,map:tex(1024,512,(x,W,H)=>{x.fillStyle='#e8dfc8';x.fillRect(0,0,W,H);x.fillStyle='#12766e';x.fillRect(0,H*.66,W,H*.34);x.fillStyle='#d9432f';x.fillRect(0,H*.645,W,H*.02);noise(x,W,H,6000,.05);for(let i=0;i<24;i++){const a=Math.random()*W;const q=x.createLinearGradient(0,0,0,H*.4);q.addColorStop(0,'rgba(80,60,30,.16)');q.addColorStop(1,'rgba(80,60,30,0)');x.fillStyle=q;x.fillRect(a,0,5+Math.random()*26,H*.4)}})});
  const wm=wall();const W=(w,x,z,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,4.6),wm);m.position.set(x,2.3,z);m.rotation.y=ry;m.receiveShadow=true;g.add(m)};
  W(15,0,-6,0);W(15,0,6,PI);W(12,7.5,0,-PI/2);W(12,-7.5,0,PI/2);
  const ceil=new T.Mesh(new T.PlaneGeometry(15,12),M('#3b3a36',.95));ceil.rotation.x=PI/2;ceil.position.y=4.6;g.add(ceil);
  for(let i=-3;i<=3;i++)B(g,M('#54524b',.7,.3),.12,.22,12,i*2.2,4.45,0);for(const z of[-3.2,0,3.2])for(const x of[-3,0,3]){B(g,lamps,2.2,.05,.12,x,4.1,z);B(g,M('#ddd',.5),2.3,.05,.22,x,4.15,z)}
  // roller door behind the car
  const door=new T.Mesh(new T.PlaneGeometry(4.6,3.3),new T.MeshStandardMaterial({roughness:.5,metalness:.5,map:tex(256,512,(x,w,h)=>{for(let i=0;i<32;i++){const q=x.createLinearGradient(0,i*16,0,i*16+16);q.addColorStop(0,'#7b8287');q.addColorStop(.5,'#b9c0c4');q.addColorStop(1,'#555b60');x.fillStyle=q;x.fillRect(0,i*16,w,16)}})}));door.rotation.y=PI/2;door.position.set(-7.45,1.65,0);g.add(door);
  // sign, cabinets, tyres, compressor, posters
  const sg=new T.Mesh(new T.PlaneGeometry(4.4,1.05),new T.MeshStandardMaterial({map:sign(4.4,1.05,'#d9432f','#fff3d6','BENGKEL BEBAS','Modif sesukamu'),roughness:.5}));sg.position.set(0,3.35,-5.97);g.add(sg);const s2=sg.clone();s2.rotation.y=PI;s2.position.z=5.97;g.add(s2);
  const red=M('#c23a26',.32,.3),dk=M('#1f2122',.6),st=M('#a7acae',.3,.9);
  const cab=(x,z,ry)=>{const k=new T.Group();B(k,red,1.3,1.0,.55,0,.62,0);for(let i=0;i<5;i++){B(k,dk,1.2,.012,.02,0,.25+i*.18,.275);B(k,st,.9,.022,.03,0,.32+i*.18,.29)}B(k,dk,1.36,.05,.6,0,1.14,0);for(const a of[-.5,.5])C(k,dk,.07,.07,.05,a,.06,.1).rotation.x=PI/2;k.position.set(x,0,z);k.rotation.y=ry;g.add(k)};
  cab(-3,-5.6,0);cab(-1.6,-5.6,0);cab(3.4,5.6,PI);cab(7.1,-1.6,-PI/2);
  const tg=new T.TorusGeometry(.24,.09,10,28),tm=M('#19191a',.9),rm=M('#b9bdc0',.3,.9);const tyre=(x,y,z,flat,ry=0)=>{const t=new T.Mesh(tg,tm);t.position.set(x,y,z);const d=new T.Mesh(new T.CylinderGeometry(.17,.17,.05,18),rm);d.position.copy(t.position);if(flat){t.rotation.x=PI/2}else{t.rotation.y=ry;d.rotation.set(PI/2,0,0);if(ry)d.rotation.set(0,0,PI/2)}t.scale.z=1.25;g.add(t,d)};
  for(let i=0;i<4;i++){tyre(4.3,.12+i*.22,-5.4,true);tyre(5,.12+i*.22,-5.4,true);if(i<3)tyre(-4.8,.12+i*.22,5.3,true)}
  for(let j=0;j<2;j++){B(g,st,3.2,.04,.5,3.6,1.75+j*.75,-5.72);for(let i=0;i<5;i++)tyre(2.3+i*.64,2.1+j*.75,-5.7,false)}
  C(g,M('#e9a91a',.4,.2),.3,.3,1.1,6.7,.6,3.6).rotation.x=PI/2;B(g,dk,.4,.3,.4,6.7,1.05,3.6);
  B(g,M('#6b4a2d',.8),2.4,.08,.7,-1.6,.92,5.55);for(const x of[-2.7,-.5])B(g,dk,.08,.9,.6,x,.45,5.55);B(g,dk,.5,.35,.35,-2,1.14,5.6);B(g,M('#2a6fb0',.5),.35,.22,.3,-1,1.07,5.6);
  const post=(x,z,ry,a,b,t)=>{const m=new T.Mesh(new T.PlaneGeometry(.8,1.1),new T.MeshStandardMaterial({roughness:.6,map:tex(256,352,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;c.beginPath();c.arc(w/2,h*.46,82,0,7);c.fill();c.fillStyle=a;c.beginPath();c.arc(w/2,h*.46,50,0,7);c.fill();c.fillStyle=b;for(let i=0;i<5;i++){c.save();c.translate(w/2,h*.46);c.rotate(i*2*PI/5);c.fillRect(-7,0,14,56);c.restore()}c.textAlign='center';c.font='900 44px "Sofia Sans Extra Condensed",Impact';c.fillText(t,w/2,h*.92)})}));m.position.set(x,2.45,z);m.rotation.y=ry;g.add(m)};
  post(-4.4,-5.96,0,'#f0b323','#14312f','CEPER ITU SENI');post(-5.4,-5.96,0,'#14595a','#f4e6c4','OLI & KOPI');post(3.2,5.96,PI,'#d9432f','#fff3d6','RAPI WANGI');post(7.46,2,-PI/2,'#f0b323','#14312f','CEPER ITU SENI');
  // dyno rollers under the driven wheels
  const dy=new T.Group();B(dy,M('#2a2c2e',.5,.5),1.15,.015,2.5,-1.37,.009,0);const rl=[];for(const x of[-1.37-.2,-1.37+.2]){const r=new T.Mesh(new T.CylinderGeometry(.1,.1,2.2,28),new T.MeshStandardMaterial({metalness:.8,roughness:.4,map:tex(256,32,(c,w,h)=>{c.fillStyle='#8d9396';c.fillRect(0,0,w,h);c.fillStyle='#4b5053';for(let i=0;i<16;i++)c.fillRect(i*16,0,7,h)})}));r.rotation.x=PI/2;r.position.set(x,-.055,0);dy.add(r);rl.push(r)}
  for(const s of[1,-1]){const b=B(dy,M('#e9a91a',.6),1.5,.03,.05,-2.75,.2,s*.5);b.rotation.z=.22;C(dy,st,.05,.05,.06,-3.45,.03,s*.5)}
  const fan=new T.Group();B(fan,M('#22688f',.5,.2),.4,.9,1.2,0,.55,0);const bl=new T.Group();for(let i=0;i<5;i++){const m=B(bl,dk,.02,.36,.12,0,.0,0);m.geometry.translate(0,.2,0);m.rotation.x=i*2*PI/5}bl.position.set(-.21,.58,0);fan.add(bl);fan.position.set(3.4,0,0);dy.add(fan);g.add(dy);
  const sun=new T.DirectionalLight('#fff4e0',1.5);sun.position.set(1.5,6,2.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-3.2,right:3.2,top:3.2,bottom:-3.2,near:1,far:10});sun.shadow.radius=6;sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;g.add(sun,sun.target,new T.HemisphereLight('#fff6e4','#53564f',1.1));
  g.userData={dyno:dy,rollers:rl,fan:bl};return g}

/* ---------- parking lot ---------- */
export const LOT={x:46,z:31,bumps:[[-20,-12,12],[18,8,12]],poles:[[-30,-10],[0,-10],[30,-10],[-30,12],[0,12],[30,12]],spots:[{x:-34,z:-20.5,n:'Mural wall'},{x:9,z:-20.5,n:'Warung tent'},{x:36,z:21,n:'City view'}]};
export function lot(){const g=new T.Group(),{x:X,z:Z}=LOT;
  const S=2048,px=S/(2*X),H=Math.round(2*Z*px);
  const gt=tex(S,H,(c)=>{c.fillStyle='#34353a';c.fillRect(0,0,S,H);noise(c,S,H,52000,.09);for(let i=0;i<26;i++){c.fillStyle=`rgba(${i%2?'18,18,22':'74,74,80'},.16)`;c.beginPath();c.ellipse(Math.random()*S,Math.random()*H,40+Math.random()*170,20+Math.random()*80,Math.random()*3,0,7);c.fill()}
    c.strokeStyle='#d8d8d2';c.lineWidth=3.2;c.globalAlpha=.8;for(const[z0,z1]of[[-30,-25],[25,30]])for(let x=-42;x<=42;x+=2.8){c.beginPath();c.moveTo((x+X)*px,(z0+Z)*px);c.lineTo((x+X)*px,(z1+Z)*px);c.stroke()}
    c.fillStyle='#d8d8d2';const ar=(x,z,d)=>{c.save();c.translate((x+X)*px,(z+Z)*px);c.scale(d*px,px);c.fillRect(-1.6,-.09,2.2,.18);c.beginPath();c.moveTo(.5,-.45);c.lineTo(1.6,0);c.lineTo(.5,.45);c.fill();c.restore()};for(const x of[-34,-8,24])ar(x,-18,1),ar(x,18,-1);
    c.strokeStyle='#e9b21a';c.lineWidth=4;c.beginPath();c.arc((0+X)*px,(1+Z)*px,8.5*px,0,7);c.stroke();c.setLineDash([18,14]);c.beginPath();c.moveTo(0,(-22.6+Z)*px);c.lineTo(S,(-22.6+Z)*px);c.stroke();c.setLineDash([]);
    for(const s of LOT.spots){c.strokeStyle='#ff5a3c';c.lineWidth=5;c.strokeRect((s.x-3.2+X)*px,(s.z-1.7+Z)*px,6.4*px,3.4*px);c.fillStyle='#ff5a3c';c.font=`900 ${1.1*px}px "Sofia Sans Extra Condensed",Impact`;c.textAlign='center';c.fillText('FOTO DI SINI',(s.x+X)*px,(s.z+.4+Z)*px)}
    c.globalAlpha=1;for(const[x,z]of LOT.poles){const q=c.createRadialGradient((x+X)*px,(z+Z)*px,0,(x+X)*px,(z+Z)*px,15*px);q.addColorStop(0,'rgba(255,196,120,.5)');q.addColorStop(.4,'rgba(255,180,100,.2)');q.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=q;c.fillRect(0,0,S,H)}});
  const f=new T.Mesh(new T.PlaneGeometry(2*X,2*Z),new T.MeshStandardMaterial({map:gt,roughness:.62,envMapIntensity:.7}));f.rotation.x=-PI/2;g.add(f);
  const out=new T.Mesh(new T.PlaneGeometry(400,400),M('#101319',1));out.rotation.x=-PI/2;out.position.y=-.05;g.add(out);
  // sky + city
  const sky=new T.Mesh(new T.CylinderGeometry(150,150,90,40,1,true),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:tex(2048,512,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#060b18');q.addColorStop(.55,'#14213c');q.addColorStop(.85,'#4b3550');q.addColorStop(1,'#a8603c');c.fillStyle=q;c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle=`rgba(255,255,255,${Math.random()*.7})`;c.fillRect(Math.random()*w,Math.random()*h*.6,1.5,1.5)}
    for(let l=0;l<2;l++)for(let x=0;x<w;){const bw=18+Math.random()*46,bh=(l?30:60)+Math.random()*(l?60:120);c.fillStyle=l?'#0b0f1a':'#141a2b';c.fillRect(x,h-bh,bw,bh);for(let a=x+3;a<x+bw-4;a+=5)for(let b=h-bh+5;b<h-4;b+=7)if(Math.random()<.24){c.fillStyle=['#ffd58a','#ffbf6b','#cfe6ff'][Math.random()*3|0];c.globalAlpha=.35+Math.random()*.5;c.fillRect(a,b,2.4,3);c.globalAlpha=1}x+=bw+Math.random()*8}})}));sky.position.y=38;g.add(sky);
  // poles
  const pm=M('#5a5f63',.5,.6),hl=glow('#ffdca8',2.2),beam=new T.MeshBasicMaterial({map:radial,color:'#ffc47a',transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,fog:false});
  for(const[x,z]of LOT.poles){C(g,pm,.08,.12,8,x,4,z,10);C(g,M('#e9b21a',.7),.28,.32,.8,x,.4,z,12);B(g,pm,2.6,.08,.08,x,8,z);for(const s of[1,-1]){B(g,hl,.7,.06,.3,x+s*1.2,7.94,z);const p=new T.Sprite(beam);p.scale.set(3.4,3.4,1);p.position.set(x+s*1.2,7.9,z);g.add(p)}}
  // speed bumps
  const bt=tex(256,32,(c,w,h)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#e9b21a':'#1a1a1a';c.fillRect(i*16,0,16,h)}});for(const[x,z,l]of LOT.bumps){const k=new T.Group();const cg=new T.CylinderGeometry(.42,.42,l,24,1);cg.rotateX(PI/2);const mm=new T.Mesh(cg,new T.MeshStandardMaterial({map:bt,roughness:.7}));mm.scale.y=.18;k.add(mm);k.position.set(x,0,z);g.add(k);bt.wrapS=bt.wrapT=T.RepeatWrapping;bt.rotation=PI/2;bt.repeat.set(2,1)}
  // kerbs/walls
  const kb=M('#8a857a',.9);B(g,kb,2*X+1,.5,.4,0,.25,Z+.2);B(g,kb,.4,.5,2*Z,X+.2,.25,0);B(g,kb,.4,.5,2*Z,-X-.2,.25,0);B(g,kb,2*X+1,.35,.4,0,.17,-Z-.2);
  for(let x=-X;x<=X;x+=4)B(g,pm,.06,1.1,.06,x,1,Z+.2);for(const y of[1.05,1.5])B(g,pm,2*X,.05,.05,0,y,Z+.2);
  // shop-houses (ruko)
  const shops=[['TOKO MAJU','#1f7a72','#fff3d6'],['KOPI SENJA','#f0b323','#14312f'],['BENGKEL BEBAS','#d9432f','#fff3d6'],['FOTOKOPI 24 JAM','#2659a5','#fff'],['MARTABAK','#f3e4bd','#b32a1c'],['BAKSO URAT','#b32a1c','#ffe39a'],['CUCI MOBIL','#2a86a8','#fff']];
  shops.forEach(([n,a,b],i)=>{const x=-39+i*13;const ft=tex(512,460,(c,w,h)=>{c.fillStyle=['#8f8473','#7a8a88','#9b7f68'][i%3];c.fillRect(0,0,w,h);for(let r=0;r<2;r++)for(let k=0;k<4;k++){const on=Math.random()<.6;c.fillStyle='#3a332c';c.fillRect(24+k*122,24+r*110,98,76);c.fillStyle=on?'#ffcf87':'#1a2230';c.fillRect(30+k*122,30+r*110,86,64);c.fillStyle='#3a332c';c.fillRect(71+k*122,30+r*110,4,64)}
      c.fillStyle='#ffe6b8';c.fillRect(20,330,w-40,130);const q=c.createLinearGradient(0,330,0,460);q.addColorStop(0,'rgba(255,240,205,1)');q.addColorStop(1,'rgba(190,120,60,1)');c.fillStyle=q;c.fillRect(20,330,w-40,130);c.fillStyle='#4a3a2a';for(let k=0;k<5;k++)c.fillRect(20+k*117,330,8,130);for(let k=0;k<30;k++){c.fillStyle=['#7a3b28','#305a58','#9b7a2a','#443'][k%4];c.fillRect(34+Math.random()*430,400+Math.random()*30,14+Math.random()*24,30)}});
    const fr=new T.MeshStandardMaterial({map:ft,emissiveMap:ft,emissive:'#fff',emissiveIntensity:.42,roughness:.9}),sd=M('#2b2927',.9);const h=9+(i*7%3);const m=new T.Mesh(new T.BoxGeometry(12.6,h,8),[sd,sd,sd,sd,fr,sd]);m.position.set(x,h/2,-Z-9);g.add(m);
    const st=sign(9,1.5,a,b,n),s=new T.Mesh(new T.PlaneGeometry(10.5,1.6),new T.MeshBasicMaterial({map:st}));s.position.set(x,h*.31+.75,-Z-4.6);g.add(s);B(g,M(a,.8),12,.12,1.6,x,h*.29-.1,-Z-4.3)});
  // mural wall by the first photo spot
  const mu=new T.Mesh(new T.BoxGeometry(12,3.4,.3),M('#777'));mu.material=new T.MeshStandardMaterial({roughness:.8,emissive:'#fff',emissiveIntensity:.35,map:tex(1024,290,(c,w,h)=>{const cs=['#12766e','#f0b323','#d9432f','#f4e6c4'];c.fillStyle=cs[0];c.fillRect(0,0,w,h);for(let i=0;i<9;i++){c.fillStyle=cs[1+i%3];c.beginPath();c.arc(i*130,h,120-(i%3)*26,PI,0);c.fill();c.fillStyle=cs[(i+2)%4];c.beginPath();c.arc(i*130,h,66-(i%3)*14,PI,0);c.fill()}c.fillStyle='#0c2f2d';c.fillRect(0,h*.2,w,h*.4);c.fillStyle='#fff3d6';c.textAlign='center';c.textBaseline='middle';c.font=`900 ${h*.38}px "Sofia Sans Extra Condensed",Impact`;c.fillText('PULANG BAWA CERITA',w/2,h*.41)})});mu.material.emissiveMap=mu.material.map;mu.position.set(-34,1.7,-25.2);g.add(mu);
  // warung tent
  const tn=new T.Group();const bn=tex(1024,256,(c,w,h)=>{c.fillStyle='#fff3cf';c.fillRect(0,0,w,h);c.fillStyle='#c22d1d';c.fillRect(0,0,w,26);c.fillRect(0,h-26,w,26);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#c22d1d';c.font='900 130px "Sofia Sans Extra Condensed",Impact';c.fillText('PECEL LELE & AYAM',w/2,h*.45);c.fillStyle='#12766e';c.font='800 46px "Sofia Sans"';c.fillText('Nasi uduk • Es teh manis',w/2,h*.77)});
  const bm=new T.MeshBasicMaterial({map:bn,side:T.DoubleSide});const b1=new T.Mesh(new T.PlaneGeometry(6,1.5),bm);b1.position.set(0,1.5,1.6);tn.add(b1);const rf=B(tn,M('#2a5fb0',.8,0,{side:T.DoubleSide}),6.4,.06,4,0,2.7,0);rf.rotation.x=.1;for(const x of[-3,3])for(const z of[-1.6,1.6])C(tn,pm,.03,.03,2.7,x,1.35,z,8);const bb=new T.Sprite(new T.SpriteMaterial({map:radial,color:'#ffd489',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));bb.scale.set(5,4,1);bb.position.set(0,2,0);tn.add(bb);for(const x of[-1.8,0,1.8])C(tn,M('#c22d1d',.6),.16,.13,.42,x,.21,2.2,12);tn.position.set(9,0,-26);g.add(tn);
  // palms
  const tr=M('#4d3d2c',.95),lf=M('#1d3b22',.9,0,{side:T.DoubleSide});const leaf=new T.PlaneGeometry(.55,3,1,6);{const p=leaf.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+1.5;p.setXYZ(i,p.getX(i)*(1-y/3.3),.5*y-.24*y*y,y)}leaf.computeVertexNormals()}
  for(const[x,z]of[[-44,26],[-22,33],[2,33],[24,33],[44,28],[48,-8],[-48,4],[48,12],[-49,-16]]){C(g,tr,.12,.2,6.5,x,3.2,z,8);for(let i=0;i<9;i++){const l=new T.Mesh(leaf,lf);l.position.set(x,6.4,z);l.rotation.y=i/9*2*PI+x;g.add(l)}}
  const moon=new T.DirectionalLight('#ffdcae',1.5);moon.position.set(10,16,8);g.add(moon,new T.HemisphereLight('#8fa3cf','#4a3a2c',1.25));
  return g}
export function cone(){const g=new T.Group(),o=M('#f2541b',.55,0,{emissive:'#f2541b',emissiveIntensity:.18}),w=M('#fff',.5);C(g,o,.035,.17,.62,0,.34,0,16);const b=C(g,w,.088,.123,.16,0,.36,0,16);B(g,o,.42,.04,.42,0,.02,0);return g}
