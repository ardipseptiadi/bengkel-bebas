// Builds the cars (original designs, see cars.js). Car space: +x forward, +y up, +z right side. Every body detail is a "panel" laid on a surface function.
import * as T from './vendor/three.module.min.js';
import {CARS} from './cars.js';
const {PI,sin,cos,min,max,abs,hypot}=Math, lerp=(a,b,k)=>a+(b-a)*k;
// current car: set by use() before building
let D,LOW,TOP,belt,roofY,AXF,AXR,ARCHY,ARCHR;

function crv(p){ // smooth curve through sorted [x,y] points
  const n=p.length,m=p.map((q,i)=>{const a=p[max(0,i-1)],b=p[min(n-1,i+1)];return (b[1]-a[1])/(b[0]-a[0])});
  return x=>{ if(x<=p[0][0])return p[0][1]; if(x>=p[n-1][0])return p[n-1][1];
    let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],s=(x-p[i][0])/h,s2=s*s,s3=s2*s;
    return (2*s3-3*s2+1)*p[i][1]+(s3-2*s2+s)*h*m[i]+(3*s2-2*s3)*p[i+1][1]+(s3-s2)*h*m[i+1]}}
function ring(u,o){ let k,a;
  if(u<.2){k=u/.2;return[o.xf-o.bf*k*k,k*(o.w-o.fz)]}
  if(u<.3){a=(u-.2)*10*PI/2;return[o.xf-o.bf-o.fx*(1-cos(a)),o.w-o.fz+o.fz*sin(a)]}
  if(u<.7){k=(u-.3)/.4;return[lerp(o.xf-o.bf-o.fx,o.xr+o.br+o.rx,k),o.w]}
  if(u<.8){a=(u-.7)*10*PI/2;return[o.xr+o.br+o.rx*(1-sin(a)),o.w-o.rz+o.rz*cos(a)]}
  k=(1-u)/.2;return[o.xr+o.br*k*k,k*(o.w-o.rz)]}
function surface(d){ // t 0..1 = wall, 1..2 = closing cap
  return (u,t)=>{ let s=1; if(u<0){u=-u;s=-1} if(u>1){u=2-u;s=-s}
    const w=min(t,1),r=ring(u,{xf:d.xf(w),xr:d.xr(w),w:d.w(w),bf:d.bf,br:d.br,fx:d.fx,fz:d.fz,rx:d.rx,rz:d.rz});
    let x=r[0],z=r[1],y=lerp(d.y0(x),d.y1(x),d.yt(w));
    if(t>1){const k=t-1,cx=max(d.cap[0],min(d.cap[1],x));x=lerp(x,cx,k);z=lerp(z,0,k);y=d.y1(x)+d.crown*(1-(1-k)*(1-k))}
    return new T.Vector3(x,y,z*s)}}
const cache={};
function use(id){ const d=CARS[id]||CARS.diesel;
  const c=cache[d.id]??=(()=>{const b=crv(d.belt),ry=crv(d.roof),S=(o,y0,y1)=>surface({...o,xf:crv(o.xf),xr:crv(o.xr),w:crv(o.w),yt:crv(o.yt),y0,y1});
    return{b,ry,low:S(d.low,()=>d.y0,b),top:S(d.top,x=>b(x)-.03,ry)}})();
  D=d;LOW=c.low;TOP=c.top;belt=c.b;roofY=c.ry;AXF=d.axf;AXR=d.axr;ARCHY=d.ay;ARCHR=d.ar;return d}
export function uAt(S,x,t){let a=.2,b=.8;for(let i=0;i<18;i++){const m=(a+b)/2;S(m,t).x>x?a=m:b=m}return(a+b)/2}
function sideZ(x,y){const t=max(0,min(1,(y-D.y0)/(belt(x)-D.y0)));return LOW(uAt(LOW,x,t),t).z}

function geo(pos,uv,idx){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
function grid(nu,nv,f,flip){const p=[],uv=[],ix=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv);p.push(q.x,q.y,q.z);uv.push(q.a??i/nu,q.b??j/nv);
    if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;flip?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}}
  return geo(p,uv,ix)}
function hull(S,cap=8){ const us=[];const seg=(a,b,n)=>{for(let i=0;i<n;i++)us.push(lerp(a,b,i/n))};
  seg(0,.2,8);seg(.2,.3,10);seg(.3,.7,30);seg(.7,.8,8);seg(.8,1,6);
  const half=us.slice();us.push(1);for(let i=half.length-1;i>=0;i--)us.push(2-half[i]);
  const nt=26,ts=[];for(let i=0;i<=nt;i++)ts.push(i/nt);for(let i=1;i<=cap;i++)ts.push(1+i/cap);
  const g=grid(us.length-1,ts.length-1,(i,j)=>{const p=S(us[Math.round(i*(us.length-1))],ts[Math.round(j*(ts.length-1))]);p.a=us[Math.round(i*(us.length-1))]/2;p.b=ts[Math.round(j*(ts.length-1))]/2;return p});
  // weld the seam normals at u=0
  const n=g.attributes.normal,m=ts.length,L=(us.length-1)*m;for(let j=0;j<m;j++){const x=n.getX(j)+n.getX(L+j),y=n.getY(j)+n.getY(L+j),k=hypot(x,y)||1;n.setXYZ(j,x/k,y/k,0);n.setXYZ(L+j,x/k,y/k,0)}
  return g}
function nrm(S,u,t){const e=.004,a=S(u+e,t).sub(S(u-e,t)),b=S(u,min(t+e,2)).sub(S(u,max(0,t-e)));return b.cross(a).normalize()}
// q = [bottomStart, bottomEnd, topEnd, topStart] as [u,t]; r = corner rounding 0..0.5
export function panel(S,q,off=.004,r=.1,nu=20,nv=10){
  return grid(nu,nv,(a,b)=>{ let e=min(b,1-b)/max(r,1e-4);e=e<1?(1-Math.sqrt(1-(1-e)*(1-e)))*r*.45:0;
    const k=lerp(e,1-e,a),u=lerp(lerp(q[0][0],q[1][0],k),lerp(q[3][0],q[2][0],k),b),t=lerp(lerp(q[0][1],q[1][1],k),lerp(q[3][1],q[2][1],k),b);
    const p=S(u,t).addScaledVector(nrm(S,u,t),off);p.a=u/2;p.b=t/2;return p})}
const mirQ=q=>q.map(([u,t])=>[-u,t]);
function line(S,pts,w=.007,off=.0025){ // seam along [u,t] points
  const P=pts.map(([u,t])=>S(u,t).addScaledVector(nrm(S,u,t),off)),N=pts.map(([u,t])=>nrm(S,u,t)),n=P.length;
  return grid(n-1,1,(a,b)=>{const i=Math.round(a*(n-1)),d=P[min(n-1,i+1)].clone().sub(P[max(0,i-1)]).cross(N[i]).normalize();return P[i].clone().addScaledVector(d,(b-.5)*w)})}
function sweep(S,u0,u1,t,prof,n=40){ // prof: [[out,dy]...] cross-section swept along the body edge
  const m=prof.length;return grid(n,m,(a,b)=>{const u=lerp(u0,u1,a),j=Math.round(b*m)%m,p=S(u,t),q=S(u+.002,t).sub(S(u-.002,t));
    const o=new T.Vector3(q.z,0,-q.x).normalize();const taper=min(1,min(a,1-a)*14+.25);
    p.x-=o.x*-prof[j][0]*taper;p.z-=o.z*-prof[j][0]*taper;p.y+=prof[j][1];p.a=a*n*.5;p.b=j/m*2;return p})}
function arch(cx,side,r0,r1,out0,out1,a0=-.24,a1=PI+.24,n=36){ // fender band
  const rows=[[r0,-.05],[r0,out1],[lerp(r0,r1,.45),out1*.98],[r1,out0]];
  return grid(n,3,(a,b)=>{const[r,o]=rows[Math.round(b*3)],g=lerp(a0,a1,a),x=cx+cos(g)*r,y=max(D.y0,ARCHY+sin(g)*r);
    const p=new T.Vector3(x,y,(sideZ(x,y)+o)*side);p.a=a*12;p.b=b*2;return p})}
const box=(x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{const g=new T.BoxGeometry(w,h,d);g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));return g};
const cyl=(x,y,z,r0,r1,h,ax='y',open=false,s=24)=>{const g=new T.CylinderGeometry(r0,r1,h,s,1,open);if(ax=='x')g.rotateZ(PI/2);if(ax=='z')g.rotateX(PI/2);g.translate(x,y,z);return g};
const rbox=(x,y,z,w,h,d,r)=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,PI/2);s.absarc(-a,b,r,PI/2,PI);s.absarc(-a,-b,r,PI,1.5*PI);s.absarc(a,-b,r,1.5*PI,2*PI);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r*.6,bevelEnabled:true,bevelSize:r*.6,bevelThickness:r*.6,bevelSegments:4,curveSegments:6,bevelOffset:-r*.6});g.translate(x,y,z-d/2+r*.6);return g};

export function merge(list){const p=[],n=[],u=[];for(let g of list){const h=g.index?g.toNonIndexed():g;const a=h.attributes;
    for(const v of a.position.array)p.push(v);for(const v of a.normal.array)n.push(v);if(a.uv)for(const v of a.uv.array)u.push(v);else for(let i=0;i<a.position.count;i++)u.push(0,0);g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}

/* ---------- materials ---------- */
function carbonTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){const on=((i+j)%4)<2;const g=x.createLinearGradient(i*8,j*8,i*8+(on?8:0),j*8+(on?0:8));g.addColorStop(0,on?'#3a3c40':'#121316');g.addColorStop(.5,on?'#54575c':'#1d1f22');g.addColorStop(1,on?'#303236':'#0d0e10');x.fillStyle=g;x.fillRect(i*8,j*8,8,8)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
let CARBON;
export function materials(){ CARBON??=carbonTex();
  const S=(o)=>new T.MeshStandardMaterial({side:T.DoubleSide,...o});
  const U={c2:{value:new T.Color('#111')},liv:{value:0},arc:{value:new T.Vector4(1.4,-1.3,.33,.375)},mid:{value:.74}};
  const paint=(isTop)=>{const m=new T.MeshPhysicalMaterial({color:'#fff',clearcoat:1,clearcoatRoughness:.03,roughness:.4,metalness:.1});
    m.onBeforeCompile=s=>{s.uniforms.c2=U.c2;s.uniforms.liv=U.liv;s.uniforms.arc=U.arc;s.uniforms.mid=U.mid;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform vec3 c2;uniform float liv,mid;uniform vec4 arc;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        ${isTop?'':`if(abs(vO.z)>.4){vec2 q=vO.xy-vec2(vO.x>0.?arc.x:arc.y,arc.z);if(dot(q,q)<arc.w*arc.w)discard;}`}
        float k=0.,w=fwidth(vO.y)+.0005;
        if(liv>.5&&liv<1.5)k=1.-smoothstep(-w,w,vO.y-(mid-.2+.02*vO.x));
        else if(liv>1.5&&liv<2.5){float a=abs(vO.z+.0);k=(smoothstep(.07,.07+w,a)-smoothstep(.24,.24+w,a))*step(.55,vO.y);}
        else if(liv>2.5&&liv<3.5){float d=vO.x*.62+vO.y+.74-mid;float e=fwidth(d)+.0005;k=smoothstep(-.55-e,-.55+e,-d);float f=abs(d-.72);k=max(k,1.-smoothstep(.035-e,.035+e,f));float g=abs(d-.86);k=max(k,1.-smoothstep(.02-e,.02+e,g));}
        else if(liv>3.5){float f=abs(vO.y-(mid+.02*vO.x));k=(1.-smoothstep(.035-w,.035+w,f))*step(.5,abs(vO.z));k=max(k,(1.-smoothstep(.007-w,.007+w,abs(vO.y-(mid-.07+.02*vO.x))))*step(.5,abs(vO.z)));}
        diffuseColor.rgb=mix(diffuseColor.rgb,c2,k);`)};
    m.customProgramCacheKey=()=>'q'+isTop;return m};
  const cap=paint(true);cap.alphaTest=.5;return {U,body:paint(false),roof:paint(true),cap,frame:S({color:'#050607',roughness:.12,metalness:.2,alphaTest:.5}),liner:new T.MeshStandardMaterial({color:'#35332f',roughness:.95,side:T.BackSide,alphaTest:.5}),seat:S({color:'#26272a',roughness:.9}),dash:S({color:'#151618',roughness:.8}),
    trim:S({color:'#17181a',roughness:.62}),gloss:S({color:'#050607',roughness:.12,metalness:.2}),seam:S({color:'#050505',roughness:.9}),
    glass:new T.MeshPhysicalMaterial({color:'#1b2526',roughness:.03,metalness:.35,clearcoat:1,transparent:true,depthWrite:false}),
    chrome:S({color:'#dfe3e6',metalness:1,roughness:.09}),carbon:new T.MeshPhysicalMaterial({map:CARBON,color:'#cfcfcf',roughness:.4,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide}),
    well:S({color:'#060606',roughness:1,envMapIntensity:.15}),tire:S({color:'#151516',roughness:.88}),rim:S({color:'#c9ccd0',metalness:.85,roughness:.22}),lip:S({color:'#e6e9ec',metalness:1,roughness:.08}),
    disc:S({color:'#8d9195',metalness:.9,roughness:.35}),cal:S({color:'#c1121f',roughness:.35}),
    lens:S({color:'#cdd6da',metalness:.55,roughness:.06}),beam:new T.MeshStandardMaterial({color:'#fff',emissive:'#fff',emissiveIntensity:3}),
    drl:new T.MeshStandardMaterial({color:'#fff',emissive:'#fff',emissiveIntensity:2,side:T.DoubleSide}),
    tail:S({color:'#8c0d12',roughness:.12,emissive:'#ff1a1a',emissiveIntensity:.5}),tailLed:S({color:'#500',emissive:'#ff1414',emissiveIntensity:2.6}),amber:S({color:'#d9730a',roughness:.2,emissive:'#ff7a00',emissiveIntensity:.25}),
    plate:S({color:'#fff',roughness:.5}),rack:S({color:'#22252a',roughness:.45,metalness:.5})}}

/* ---------- wheels ---------- */
const RIM={
  steel:{r:0,l:.02},five:{r:.02,l:.03},six:{r:.035,l:.04},mesh:{r:.03,l:.045},fan:{r:.045,l:.06},dish:{r:.085,l:.1},star:{r:.06,l:.075}};
export function tireR(c){return (CARS[c.car]?.ta||0)+c.rimSize*.0127+.012+({tall:.1,sport:.075,low:.055,slim:.04})[c.profile]}
function spoke(R,w0,w1,th,face,hubZ,ang,fork=0){const s=new T.Shape(),r0=.03,r1=R-.008;
  s.moveTo(r0,-w0);s.quadraticCurveTo((r0+r1)*.45,-w1*.75,r1,-w1);s.lineTo(r1,w1);s.quadraticCurveTo((r0+r1)*.45,w1*.75,r0,w0);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:.003,bevelThickness:.004,bevelSegments:2,curveSegments:5});
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=(x-r0)/(r1-r0);p.setZ(i,p.getZ(i)-th+lerp(hubZ,face,k*k*.55+k*.45));if(fork){p.setY(i,p.getY(i)+fork*k)}}
  g.computeVertexNormals();g.rotateZ(ang);return g}
function wheelGeo(c){const R=c.rimSize*.0127,W=c.width/1000,TR=tireR(c),d=RIM[c.rim],zo=W/2,G={tire:[],rim:[],lip:[],disc:[],trim:[],seam:[]};
  const lathe=(pts,n=48)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n);g.rotateX(PI/2);return g}; // axis y -> z
  const tw=c.profile=='slim'?W*.8:W*.98,sh=min(.03,(TR-R)*.5);
  G.tire.push(lathe([[R-.004,-W/2],[lerp(R,TR,.5),-W/2-.006],[TR-sh*.6,-tw/2],[TR,-tw/2+sh],[TR,-.022],[TR-.007,-.02],[TR-.007,-.012],[TR,-.01],[TR,.01],[TR-.007,.012],[TR-.007,.02],[TR,.022],[TR,tw/2-sh],[TR-sh*.6,tw/2],[lerp(R,TR,.5),W/2+.006],[R-.004,W/2]],56));
  G.rim.push(lathe([[R,-zo],[R-.012,-zo+.02],[R-.03,-zo+.05],[R-.03,zo-d.l-.02],[R-.012,zo-d.l]]));
  G.lip.push(lathe([[R-.014,zo-d.l],[R-.008,zo-.012],[R+.003,zo],[R+.006,zo-.006]]));
  const f=zo-d.l+.004,h=f-d.r*.9,Ri=R-.012,add=(...a)=>G.rim.push(spoke(...a));
  if(c.rim=='steel'){ G.rim.push(lathe([[0,f+.016],[.05,f+.016],[.075,f+.004],[R*.55,f+.012],[R*.9,f],[Ri,f-.006]]));
    for(let i=0;i<14;i++){const a=i/14*2*PI,g=new T.CircleGeometry(.013,12);g.scale(1.6,.8,1);g.translate(R*.76,0,f+.0085);g.rotateZ(a);G.seam.push(g)}}
  if(c.rim=='five')for(let i=0;i<5;i++)add(Ri,.022,.026,.022,f,h,i/5*2*PI);
  if(c.rim=='six')for(let i=0;i<6;i++)add(Ri,.017,.02,.028,f,h,i/6*2*PI);
  if(c.rim=='star')for(let i=0;i<5;i++){add(Ri,.012,.008,.022,f,h,i/5*2*PI,.034);add(Ri,.012,.008,.022,f,h,i/5*2*PI,-.034)}
  if(c.rim=='mesh')for(let i=0;i<12;i++){add(Ri,.005,.005,.016,f,h,i/12*2*PI,.05);add(Ri,.005,.005,.016,f,h,i/12*2*PI,-.05)}
  if(c.rim=='fan')for(let i=0;i<20;i++)add(Ri,.0035,.0085,.016,f,h,i/20*2*PI,.012);
  if(c.rim=='dish')for(let i=0;i<8;i++)add(Ri,.012,.014,.02,f,h,i/8*2*PI);
  if(c.rim!='steel'){G.rim.push(cyl(0,0,h-.012,.05,.055,.026,'z'));G.trim.push(cyl(0,0,h+.004,.024,.026,.012,'z'));
    for(let i=0;i<5;i++){const a=i/5*2*PI+.3;G.seam.push(cyl(cos(a)*.038,sin(a)*.038,h+.002,.005,.005,.004,'z',false,8))}}
  G.disc.push(cyl(0,0,zo-d.l-d.r-.055,min(R-.04,c.brake=='big'?.17:.125),min(R-.04,c.brake=='big'?.17:.125),.018,'z',false,40));
  return G}

/* ---------- whole car ---------- */
const holes={};
function holeTex(id,qs){return holes[id]??=(()=>{const W=2048,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle=x.strokeStyle='#000';x.lineJoin='round';x.lineWidth=7;
  for(const q0 of qs)for(const o of[0,2]){const q=sub(q0,.03,.97,.06,.94);x.beginPath();q.forEach(([u,t],i)=>x[i?'lineTo':'moveTo']((u+o)/2*W,(1-t/2)*H));x.closePath();x.fill();x.stroke()}
  const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t})()}
const at=(q,a,b)=>[lerp(lerp(q[0][0],q[1][0],a),lerp(q[3][0],q[2][0],a),b),lerp(lerp(q[0][1],q[1][1],a),lerp(q[3][1],q[2][1],a),b)];
const sub=(q,a0,a1,b0,b1)=>[at(q,a0,b0),at(q,a1,b0),at(q,a1,b1),at(q,a0,b1)];
export function buildCar(c,M){const d=use(c.car),root=new T.Group(),shell=new T.Group();root.add(shell);root.userData={shell,wheels:[],d};
  M.U.arc.value.set(AXF,AXR,ARCHY,ARCHR);M.U.mid.value=d.mid;
  const L=(x,t)=>uAt(LOW,x,t),X=(x,t)=>uAt(TOP,x,t);
  const parts={};const put=(tag,mat,g)=>{((parts[tag]??={})[mat]??=[]).push(g)};
  const both=(tag,mat,S,q,...r)=>{put(tag,mat,panel(S,q,...r));put(tag,mat,panel(S,mirQ(q),...r))};
  const lines=(pts,w,o,S=LOW)=>{put('paint','seam',line(S,pts,w,o));put('paint','seam',line(S,mirQ(pts),w,o))};
  const run=(n,f)=>[...Array(n)].map((_,i)=>f(i/(n-1)));
  const Y=(x,t)=>LOW(L(x,t),t).y, fr=(t)=>LOW(0,t), bk=t=>LOW(1,t);
  const cuts=[],cut=(q,m)=>{cuts.push(q);if(m)cuts.push(mirQ(q))},lite=c.lite;put('paint','body',hull(LOW));put('paint','cap',hull(TOP));if(!lite)put('paint','liner',hull(TOP));
  // underside + wheel wells
  const y0=d.y0,fx=d.lamp[0],rx=d.tailX;
  put('body','well',box((AXF+AXR)/2,y0+.1,0,AXF-AXR-.85,.18,1.5));put('body','well',box((AXF+AXR)/2,y0+.18,0,AXF-AXR+.9,.34,.8));
  for(const x of[AXF,AXR])for(const s of[1,-1]){const w=new T.CylinderGeometry(ARCHR+.004,ARCHR+.004,.42,40,1,true);w.rotateX(PI/2);w.translate(x,ARCHY,s*.62);const e=new T.CircleGeometry(ARCHR+.004,32);e.translate(x,ARCHY,s*.42);
    for(const q of[w,e]){const a=q.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,max(y0+.01,a.getY(i)));put('body','well',q)}}
  // glasshouse
  const cq=(a,t0,t1,k=.97)=>[[-a,t0],[a,t0],[a*k,t1],[-a*k,t1]],rq=(a,t0,t1)=>[[1-a,t0],[1+a,t0],[1+a*.98,t1],[1-a*.98,t1]];
  cut(cq(.2,...d.ws));cut(rq(.19,...d.rw));put('paint','frame',panel(TOP,cq(.212,d.ws[0]-.03,d.ws[1]+.03),.007,.03,40,12));put('paint','glass',panel(TOP,cq(.2,...d.ws),.01,.05,40,12));
  put('paint','frame',panel(TOP,rq(.205,d.rw[0]-.03,d.rw[1]+.03),.007,.05,34,10));put('paint','glass',panel(TOP,rq(.19,...d.rw),.01,.07,34,10));
  const[t0,t1]=d.win,F=t=>TOP(.3,t).x,B=t=>TOP(.7,t).x,sg=(a,b,e,f,p,q)=>[[X(a,p),p],[X(b,p),p],[X(e,q),q],[X(f,q),q]];
  both('paint','frame',TOP,sg(F(t0-.05)-.02,B(t0-.05)+.05,B(t1+.05)+.03,F(t1+.05)-.01,t0-.05,t1+.05),.007,.05,46,14);
  if(d.floatD)both('paint','gloss',TOP,[[.68,t0-.02],[.79,t0+.02],[.79,t1+.04],[.69,t1+.02]],.009,.05,14,8);
  {const px=[null,...d.pillars,null];for(let i=0;i<px.length-1;i++){const a=px[i],b=px[i+1],lo0=B(t0)+.1,lo1=B(t1)+.07,hi0=F(t0)-.09,hi1=F(t1)-.05;
    const f0=a==null?hi0:a-.03,f1=a==null?hi1:min(hi1,a-.03),r0=b==null?lo0:b+.03,r1=b==null?lo1:max(lo1,b+.03);if(f0-r0>.08){const q=sg(f0,r0,min(r1,f1-.02),f1,t0,t1);both('paint','glass',TOP,q,.01,.05,18,14);cut(q,1)}}}
  {const h=lite?null:holeTex(d.id,cuts);for(const m of['cap','frame','liner']){M[m].alphaMap=h;M[m].needsUpdate=true}}
  if(!lite){ // cabin: shelf, dashboard, right-hand-drive wheel, seats
    const xa=TOP(0,.06).x-.06,xb=TOP(1,.06).x+.08,zw=TOP(.5,.02).z-.05,by=x=>belt(x)+D.low.crown;
    put('paint','dash',grid(16,6,(a,b)=>{const x=lerp(xa,xb,a);return new T.Vector3(x,by(x)+.012,lerp(-zw,zw,b))},true));
    const dx=TOP(.3,.1).x-.12;put('paint','dash',rbox(dx,by(dx)+.03,0,.34,.13,zw*1.9,.05));put('paint','dash',rbox(dx-.12,by(dx)+.1,zw*.45,.12,.07,.3,.03));
    const sw=new T.TorusGeometry(.155,.013,8,28);sw.rotateY(PI/2);sw.rotateZ(.38);sw.translate(dx-.25,by(dx)+.05,zw*.47);put('paint','dash',sw);
    d.seats.forEach((x,i)=>{const y=by(x),rh=roofY(x)-y;for(const z of i==0?[-.46,.46]:[-.52,0,.52]){const g=rbox(0,0,0,.13,min(.5,rh*.85),i?.42:.46,.05);g.rotateZ(.16);g.translate(x,y+min(.25,rh*.42)-.12,z*zw);put('paint','seat',g);const k=rbox(0,0,0,.09,.13,.24,.04);k.rotateZ(.12);k.translate(x-.05,y+min(.42,rh*.72),z*zw);put('paint','seat',k)}});
    const m=TOP(0,.8);put('paint','dash',rbox(m.x-.12,m.y-.02,0,.03,.06,.2,.012))}
  const trimM=c.finish=='matte'||c.grille!='chrome'?'gloss':'chrome';
  both('paint',trimM,TOP,sg(F(t0-.05)-.03,B(t0-.05)+.05,B(t0-.02)+.05,F(t0-.02)-.03,t0-.055,t0-.03),.013,.02,40,2);
  // seams: doors, sill, bonnet, boot
  const[dA,dB,dC]=d.doors,ts=t=>lerp(.1,.98,t),rA=AXR+ARCHR+.05;
  lines(run(12,k=>[L(dA,ts(k)),ts(k)]));lines(run(12,k=>[L(dB,ts(k)),ts(k)]));lines(run(16,k=>[L(lerp(dA,rA+.02,k),.1),.1]));
  if(dC!=null)lines(run(14,k=>{const t=ts(k),y=lerp(y0,belt(dC),t),q=y-ARCHY,w=ARCHR+.05,ax=abs(q)<w?AXR+Math.sqrt(w*w-q*q):-9;return[L(max(dC,ax),t),t]}));
  lines(run(14,k=>[.215*k,.93]),.008);lines(run(8,k=>[lerp(.215,L(dA+.12,1),k),lerp(.93,1.05,k*k)]),.008);
  if(d.hatch<.95)lines(run(12,k=>[lerp(.8,1,k),d.hatch]),.008);lines(run(8,k=>[.8,lerp(d.hatch,.99,k)]),.008);
  if(!d.sedan&&!d.bed)lines(run(12,k=>[.755,lerp(.1,.85,k)]),.008,.009,TOP);
  if(d.strip){both('body','trim',LOW,[[L(AXF-ARCHR-.03,.4),d.strip[0]],[L(rA+.0,.4),d.strip[0]],[L(rA+.0,.4),d.strip[1]],[L(AXF-ARCHR-.03,.4),d.strip[1]]],.012,.001,40,2)}
  for(const s of[1,-1]){const h=x=>{const y=Y(x,.86),z=sideZ(x,y);put('paint',c.grille=='chrome'&&!(d.id=='jdm')?'chrome':'body',rbox(x,y,s*(z+.018),.18,.026,.022,.011));put('paint','seam',box(x,y-.002,s*z,.12,.042,.008))};h(dB+.17);if(dC!=null)h(dC+.14);
    const sq=['diesel','pick','jip'].includes(d.id),mx=F(.1)-.06,my=belt(mx)+.09,mz=TOP(X(mx,.1),.1).z,m=sq?rbox(0,0,0,.09,.16,.2,.025):new T.SphereGeometry(1,20,14);if(!sq)m.scale(.07,.062,.105);m.translate(mx,my+.02,s*(mz+.15));put('paint',sq?'trim':'roof',m);put('paint','trim',box(mx+.02,my-.035,s*(mz+.045),.06,.03,.14));
    const g=new T.CircleGeometry(1,20);g.scale(.085,sq?.065:.048,1);g.rotateY(-PI/2);g.translate(mx-(sq?.047:.068),my+.02,s*(mz+.155));put('paint','chrome',g);
    for(const x of[AXF,AXR])put('body','trim',arch(x,s,ARCHR-.012,ARCHR+(d.clad?.055:.012),.001,d.clad?.016:.006))}
  if(d.clad)both('body','trim',LOW,[[L(AXF-ARCHR-.04,.02),.01],[L(AXR+ARCHR+.04,.02),.01],[L(AXR+ARCHR+.05,.17),.17],[L(AXF-ARCHR-.05,.17),.17]],.01,.05,40,4);
  {const p=TOP(0,d.ws[0]);for(const z of[-.15,.42]){const g=new T.BoxGeometry(.014,.012,.52);g.rotateY(.08);g.translate(p.x-.005,p.y+.012,z);put('paint','trim',g)}}
  /* front */
  const race=c.front=='race',gq=d.grille,iq=d.intake,gm=c.grille=='chrome'?'chrome':'gloss';
  if(d.bumper&&!race){put('body',d.bumper,panel(LOW,[[-.3,.03],[.3,.03],[.3,d.bt||.36],[-.3,d.bt||.36]],.006,.04,60,6));put('body',d.bumper,panel(LOW,[[.71,.03],[1.29,.03],[1.29,d.bt||.35],[.71,d.bt||.35]],.006,.04,60,6))}
  if(gq){put('body',gm,panel(LOW,gq,.005,.08,30,8));put('body',c.grille=='body'?'body':'gloss',panel(LOW,sub(gq,.03,.97,.07,.93),.008,.08,30,8));
   if(c.grille!='body')for(let i=0;i<d.bars;i++){const b=(i+1)/(d.bars+1);put('body',gm,panel(LOW,sub(gq,.03,.97,b-.035,b+.035),.013,.3,30,2))}}
  if(d.bar)put('lights','drl',panel(LOW,[[-d.head[0][0],d.bar-.012],[d.head[0][0],d.bar-.012],[d.head[0][0],d.bar+.012],[-d.head[0][0],d.bar+.012]],.008,.2,40,2));
  const iR=race?[[-.17,.06],[.17,.06],[.19,.46],[-.19,.46]]:iq;put('body','gloss',panel(LOW,iR,.009,.14,34,8));
  for(let i=1;i<(race?5:3);i++)put('body','trim',panel(LOW,sub(iR,.04,.96,i/(race?5:3)-.03,i/(race?5:3)+.03),.014,.3,30,2));
  const fq=race?[[.21,.12],[.27,.12],[.275,.46],[.225,.42]]:[[.18,.17],[.245,.17],[.255,.34],[.185,.32]];both('body','gloss',LOW,fq,.01,.15,10,8);
  const sp=(m,o,th=.018,a=.31,y=-.012)=>put('body',m,sweep(LOW,-a,a,.04,[[-.06,y],[o,y],[o,y-th*.7],[o-.02,y-th],[-.06,y-th]],60));
  if(c.front=='lip')sp('trim',.05,.035);
  if(race){sp('carbon',.1,.02);for(const s of[1,-1]){for(const t of[.36,.52]){const p=LOW(.25,t),g=new T.BoxGeometry(.2,.008,.1);g.rotateZ(.25);g.rotateY(s*.5);g.translate(p.x-.03,p.y,s*(p.z+.02));put('body','carbon',g)}put('body','chrome',cyl(fr(.05).x-.02,y0+.03,s*.35,.006,.006,.12,'y'))}}
  if(c.front=='touring'){sp('chrome',.045,.03);both('body','chrome',LOW,[[.18,.13],[.265,.13],[.275,.16],[.18,.16]],.013,.3,10,2)}
  /* head + tail lights */
  const hq=c.head=='thin'?sub(d.head,0,1,.42,.95):d.head;
  both('lights',!d.modern&&c.head=='stock'?'chrome':'gloss',LOW,hq,.006,.12,24,10);both('lights','lens',LOW,sub(hq,.05,.95,.08,.92),.009,.14,22,8);
  if(d.turn)both('lights','amber',LOW,c.head=='thin'?sub(d.turn,0,1,.42,.95):d.turn,.008,.12,12,6);
  const bulb=(a,r)=>{const[u,t]=at(hq,a,.5);for(const s of[1,-1]){const p=LOW(u*s,t),n=nrm(LOW,u*s,t);const g=new T.SphereGeometry(r,18,12);g.scale(.5,1,1);g.translate(p.x+n.x*.004,p.y+n.y*.004,p.z+n.z*.004);put('lights','beam',g);const k=new T.TorusGeometry(r+.006,.006,8,28);k.lookAt(n);k.translate(p.x+n.x*.014,p.y+n.y*.014,p.z+n.z*.014);put('lights','chrome',k)}};
  const lr=d.lampR;if(c.head=='stock'&&d.modern){bulb(.24,lr);bulb(.58,lr)}else if(c.head=='stock')bulb(.45,lr);else if(c.head=='thin'){bulb(.3,lr*.5);bulb(.66,lr*.5)}else{bulb(.27,lr*.74);bulb(.7,lr*.74)}
  if(c.head!='stock'||d.modern)both('lights','drl',LOW,sub(hq,.05,.95,.06,.17),.014,.3,22,2);
  if(c.fog)for(const s of[1,-1]){const[u,t]=at(fq,.45,.5),p=LOW(u*s,t),n=nrm(LOW,u*s,t),g=cyl(0,0,0,.036,.036,.02,'z');g.lookAt(n);g.translate(p.x+n.x*.014,p.y,p.z+n.z*.014);put('lights','beam',g)}
  const tq=d.tail,led='tailLed';both('lights',c.tail=='smoke'?'gloss':'tail',LOW,tq,.007,.1,18,8);
  if(c.tail=='bar'){const m=at(tq,0,.56),k=.03;put('lights',led,panel(LOW,[[m[0]+.008,m[1]-k],[2-m[0]-.008,m[1]-k],[2-m[0]-.008,m[1]+k],[m[0]+.008,m[1]+k]],.013,.3,50,2))}
  else{both('lights',led,LOW,sub(tq,.07,.93,.14,.32),.012,.3,14,2);if(c.tail=='smoke')both('lights',led,LOW,sub(tq,.07,.93,.66,.84),.012,.3,14,2);else both('lights','amber',LOW,sub(tq,.07,.93,.62,.88),.011,.2,14,2);
    if(d.garnish){const[a,p,q]=d.garnish;put('body',gm,panel(LOW,[[a,p],[2-a,p],[2-a,q],[a,q]],.012,.3,24,2))}}
  both('lights','tail',LOW,[[.8,.24],[.85,.24],[.85,.28],[.8,.28]],.011,.3,8,2);
  /* rear */
  put('body','trim',panel(LOW,[[.83,.03],[1.17,.03],[1.15,.17],[.85,.17]],.01,.2,30,5));
  if(c.rear!='stock'){const m=c.rear=='race'?'carbon':'trim',o=c.rear=='race'?.09:.045;put('body',m,sweep(LOW,.71,1.29,.05,[[-.06,.02],[o,0],[o,-.02],[-.06,-.035]],60));
    for(let i=-2;i<=2;i++){const g=new T.BoxGeometry(.22,c.rear=='race'?.13:.09,.01);g.translate(rx+.03,y0+.035,i*.13);put('body',m,g)}}
  const ex=d.ev?'':c.exhaust,ey=y0+.015,tip=(z,r)=>{put('body','chrome',cyl(rx-.03,ey,z,r,r,.17,'x',true));put('body','well',cyl(rx+.02,ey,z,r-.004,r-.004,.02,'x'))};
  if(ex=='stock')tip(-.5,.024);if(ex=='sport')tip(-.5,.05);if(ex=='full')for(const z of[-.52,-.41,.41,.52])tip(z,.043);
  /* skirts, flares */
  if(c.side!='stock'){const cb=c.side=='carbon',o=cb?.075:.035;for(const s of[1,-1]){const a=L(AXF-ARCHR-.06,.06),b=L(rA+.01,.06);put('body',cb?'carbon':'body',sweep(LOW,s*(s>0?a:b),s*(s>0?b:a),.1,cb?[[-.05,-.06],[o,-.08],[o,-.094],[-.05,-.1]]:[[-.006,.05],[o,-.02],[o,-.09],[-.05,-.1]],30))}}
  if(c.flare!='none'){const w=c.flare=='wide',m=w&&c.flareMat=='body'?'body':'trim';for(const s of[1,-1])for(const x of[AXF,AXR]){put('body',m,arch(x,s,ARCHR+.001,ARCHR+(w?.12:.06),.002,w?.075:.028));
      if(w)for(let i=0;i<7;i++){const a=lerp(.15,PI-.15,i/6),r=ARCHR+.095,px=x+cos(a)*r,py=ARCHY+sin(a)*r;put('body','chrome',cyl(px,py,s*(sideZ(px,py)+.022),.008,.008,.008,'z',false,8))}}}
  const hA=TOP(0,.02).x+.05,hB=LOW(0,1).x-.03;
  if(c.hood=='carbon')put('body','carbon',grid(16,22,(a,b)=>{const x=lerp(hA,hB,a),W=lerp(.68,.55,a*a),z=lerp(-W,W,b),p=new T.Vector3(x,hoodY(x,z)+.005,z);p.a=x*8;p.b=z*8;return p},true));
  if(c.hood=='scoop'){const a0=lerp(hA,hB,.12),a1=lerp(hA,hB,.62),q=b=>Math.pow(max(0,sin(b*PI)),.35);put('body','body',grid(12,14,(a,b)=>{const x=lerp(a0,a1,a),z=lerp(-.2,.2,b);return new T.Vector3(x,hoodY(x,z)-.004+.06*q(b)*Math.pow(a,.6),z)},true));put('body','seam',grid(1,14,(a,b)=>{const z=lerp(-.2,.2,b);return new T.Vector3(a1+.001,hoodY(a1,z)-.006+a*.058*q(b),z)}))}
  if(d.bed){const{x0,x1,h}=d.bed,y=belt(-1.5)+.035,zz=d.track-.0,len=x0-x1,mx=(x0+x1)/2;put('body','trim',box(mx,y+.004,0,len,.012,zz*2));
    for(const s of[1,-1]){put('body','body',rbox(mx,y+h/2-.05,s*zz,len,h+.1,.045,.012));put('body','body',rbox(mx,y+h,s*zz,len,.035,.065,.012));for(let i=0;i<5;i++)put('body','body',rbox(lerp(x0-.08,x1+.08,i/4),y+h/2,s*(zz+.028),.05,h-.03,.02,.008));for(const x of[x0-.5,x1+.45])put('body','chrome',rbox(x,y+.05,s*(zz+.03),.035,.09,.02,.008))}
    put('body','body',box(x1+.02,y+h/2-.04,0,.045,h+.08,zz*2));put('body','body',rbox(x1+.02,y+h,0,.065,.035,zz*2,.012));put('body','body',box(x0-.02,y+h/2,0,.04,h,zz*2));
    for(const z of[-.62,-.31,0,.31,.62])put('body','rack',cyl(x0-.01,y+h+.24,z,.013,.013,.5,'y',false,8));put('body','rack',cyl(x0-.01,y+h+.49,0,.018,.018,1.4,'z',false,8))}
  if(d.spare){const R=tireR(c)*.96,x=rx-.12,y=y0+.62,g=new T.TorusGeometry(R-.1,.1,12,36);g.scale(1,1,.95);g.rotateY(PI/2);g.translate(x,y,0);put('body','tire',g);put('body','rim',cyl(x-.02,y,0,R-.17,R-.17,.09,'x',false,32));put('body','trim',cyl(x-.07,y,0,.05,.05,.03,'x'));put('body','trim',box(x+.06,y,0,.14,.12,.12))}
  /* roof gear: ry = roof height at any x */
  const ry=(x,z=0)=>roofY(x)+D.top.crown*(1-(z/.6)**2),rr=TOP(1,1),wz=TOP(.75,1).z+.02;
  if(c.wing=='roof'&&d.bed){const b=d.bed;put('body','body',rbox(b.x1-.05,belt(-1.5)+b.h+.075,0,.2,.03,d.track*2,.012))}else if(c.wing=='roof'){ if(d.sedan){const x0=bk(1).x+.17,W=.7;put('body','body',grid(8,24,(a,b)=>{const z=lerp(-W,W,b),e=1-Math.pow(abs(b*2-1),6)*.5;return new T.Vector3(lerp(x0,x0-.21*e,a),belt(-2.1)+.025+.075*a*a*e,z)}));put('body','trim',grid(1,24,(a,b)=>{const z=lerp(-W,W,b),e=1-Math.pow(abs(b*2-1),6)*.5;return new T.Vector3(x0-.21*e+a*.05,belt(-2.1)+.025+.075*e*(1-a)-.01*a,z)}))}
    else{const e=b=>1-Math.pow(abs(b*2-1),6)*.35,y=z=>ry(rr.x,z);put('body','roof',grid(8,24,(a,b)=>{const z=lerp(-wz,wz,b);return new T.Vector3(lerp(rr.x+.12,rr.x-.27*e(b),a),y(z)-.012+.01*a,z)}));put('body','trim',grid(2,24,(a,b)=>{const z=lerp(-wz,wz,b);return new T.Vector3(lerp(rr.x-.27*e(b),rr.x-.08,a),y(z)-.002-.06*a,z)}))}}
  if(c.wing=='gt'){const low=d.sedan||d.bed,base=d.bed?belt(-1.5)+d.bed.h+.05:d.sedan?belt(-1.95)+.02:ry(rr.x),wy=base+(low?.3:.17),wx=low?bk(1).x+.1:rr.x-.08,g=new T.Shape();g.moveTo(.13,0);g.quadraticCurveTo(.08,.035,-.13,.045);g.quadraticCurveTo(.04,0,.13,0);const e=new T.ExtrudeGeometry(g,{depth:1.5,bevelEnabled:false,curveSegments:10});e.translate(wx,wy,-.75);put('body','carbon',e);
    for(const s of[1,-1]){put('body','carbon',box(wx,wy+.01,s*.755,.32,.15,.008));put('body','rack',box(wx+.04,(wy+base)/2,s*.42,.12,wy-base+.06,.012,0,0,.15))}}
  if(c.top!='none'){const[a,b]=d.rack,len=a-b,mx=(a+b)/2,zz=TOP(.5,1).z-.02,top=ry(mx)+.055;for(const s of[1,-1]){put('body','rack',rbox(mx,top,s*zz,len,.03,.035,.012));for(const x of[a-.08,b+.08])put('body','rack',box(x,(top+roofY(x))/2-.005,s*zz,.07,top-roofY(x)+.02,.03))}
    const n=c.top=='box'?2:d.sedan?4:6;for(let i=0;i<n;i++)put('body','rack',rbox(lerp(a-.12,b+.12,n>1?i/(n-1):0),top+.02,0,.05,.025,zz*2+.1,.01));
    if(c.top=='box')put('body','gloss',grid(28,24,(p,b2)=>{const g=b2*PI*2,k=Math.pow(sin(max(.0001,min(.9999,p))*PI),.22),q=v=>Math.sign(v)*Math.pow(abs(v),.45);return new T.Vector3(mx+lerp(.45,-.45,p)*min(1.75,len+.35),top+.17+.13*k*q(sin(g)),.34*k*q(cos(g)))}));
    else{for(const x of[a-.05,b+.05])put('body','rack',rbox(x,top+.075,0,.025,.025,zz*2+.06,.01));put('lights','trim',box(a-.01,top+.065,0,.04,.06,.8));for(let i=-3;i<=3;i++)put('lights','lens',cyl(a+.015,top+.065,i*.11,.024,.024,.01,'x'))}}
  // plates
  for(const[S,u,t,s]of[[LOW,0,d.plateF,1],[LOW,1,d.plateR,-1]]){const p=S(u,t),g=new T.PlaneGeometry(.43,.135);g.rotateY(s*PI/2);g.translate(p.x+s*.032,p.y,0);put('body','plate',g);put('body','trim',box(p.x+s*.02,p.y,0,.02,.15,.45))}
  for(const tag in parts)for(const m in parts[tag]){const mesh=new T.Mesh(merge(parts[tag][m]),M[m]);mesh.userData.tag=tag;mesh.castShadow=m=='body'||m=='roof'||m=='trim'||m=='carbon';mesh.receiveShadow=false;shell.add(mesh)}
  /* wheels */
  const W=wheelGeo(c),geos={};for(const m in W)if(W[m].length)geos[m]=merge(W[m]);
  const cg=c.brake!='stock'?merge([rbox(-.105-(c.brake=='big'?.03:0),.03,0,.07,.15,.07,.02)]):null;
  for(const[x,s]of[[AXF,1],[AXF,-1],[AXR,1],[AXR,-1]]){const steer=new T.Group(),cam=new T.Group(),spin=new T.Group();steer.add(cam);cam.add(spin);
    for(const m in geos){const k=new T.Mesh(geos[m],M[m]);k.userData.tag='wheels';k.castShadow=m=='tire';spin.add(k)}
    if(cg){const k=new T.Mesh(cg,M.cal);k.position.z=c.width/2000-RIM[c.rim].l-RIM[c.rim].r-.055;k.userData.tag='power';cam.add(k)}
    if(s<0)cam.rotation.y=PI;root.add(steer);root.userData.wheels.push({steer,cam,spin,x,s})}
  stance(root,c);return root}
function hoodY(x,z){ // height of the bonnet cap under (x,z)
  z=abs(z);let k;const cx=D.low.cap[1];if(x<=cx){k=1-z/LOW(uAt(LOW,x,1),1).z}else{const g=Math.atan2(z,x-cx);let a=0,b=.45;for(let i=0;i<16;i++){const m=(a+b)/2,p=LOW(m,1);Math.atan2(p.z,p.x-cx)<g?a=m:b=m}const p=LOW(a,1);k=1-hypot(z,x-cx)/hypot(p.z,p.x-cx)}
  k=max(0,min(1,k));return belt(x)+D.low.crown*(1-(1-k)*(1-k))}
export function stance(root,c,comp=[0,0,0,0]){const d=root.userData.d,R=tireR(c),W=c.width/1000,cam=c.camber*PI/180;
  root.userData.shell.position.y=c.ride/1000+(R-.3-(d.ta||0));
  root.userData.wheels.forEach((w,i)=>{const zo=root.userData.d.track+(c.flare=='wide'?.055:0)+c.offset/1000;w.steer.position.set(w.x,R+comp[i],w.s*(zo-W/2));w.cam.rotation.x=-w.s*cam;w.R=R});}
export function clearance(c){return Math.round(((CARS[c.car]||CARS.diesel).y0-.065+c.ride/1000+(tireR(c)-.3-(CARS[c.car]?.ta||0))-(c.front=='race'?.03:c.front=='stock'?0:.02)+.03)*1000)}
export function disposeCar(r){r.traverse(o=>o.geometry?.dispose())}

export function silhouette(id){const keep=D;use(id);const p=[],P=v=>p.push([v.x,v.y]);for(let t=0;t<=1;t+=.1)P(LOW(1,t));if(D.bed){p.push([D.bed.x1,belt(-1.5)+D.bed.h],[D.bed.x0,belt(-1.5)+D.bed.h])}
  for(let t=.05;t<=1;t+=.1)P(TOP(1,t));for(let k=0;k<=8;k++){const x=lerp(TOP(1,1).x,TOP(0,1).x,k/8);p.push([x,roofY(x)+.02])}for(let t=.95;t>0;t-=.1)P(TOP(0,t));{const a=TOP(0,.05).x,b=LOW(0,1).x;for(let k=0;k<=4;k++){const x=lerp(a,b,k/4);p.push([x,belt(x)+.03])}}for(let t=1;t>=-.01;t-=.1)P(LOW(0,max(0,t)));
  const X=x=>(50+x*19.5).toFixed(1),Y=y=>(39-y*19.5).toFixed(1),r=(.3+(D.ta||0))*19.5;const o=`<path d="M${p.map(([x,y])=>X(x)+' '+Y(y)).join('L')}Z"/>`+[D.axf,D.axr].map(x=>`<circle cx="${X(x)}" cy="${(39-r).toFixed(1)}" r="${r.toFixed(1)}"/>`).join('');if(keep)use(keep.id);return`<svg viewBox="0 0 100 41">${o}</svg>`}
