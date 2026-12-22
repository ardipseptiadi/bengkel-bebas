// Builds the MPV. Car space: +x forward, +y up, +z right side. Every body detail is a "panel" laid on a surface function.
import * as T from './vendor/three.module.min.js';
const {PI,sin,cos,min,max,abs,hypot}=Math, lerp=(a,b,k)=>a+(b-a)*k;
export const AXF=1.38, AXR=-1.37, ARCHY=.33, ARCHR=.375;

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
const belt=crv([[-2.2,1.06],[-.5,1.035],[.8,1.01],[1.25,.985],[1.8,.875],[2.2,.77]]);
export const LOW=surface({xf:crv([[0,2.08],[.12,2.15],[.4,2.18],[.55,2.13],[.8,2.07],[.93,2.0],[1,1.92]]),
  xr:crv([[0,-2.07],[.13,-2.17],[.42,-2.19],[.52,-2.13],[.9,-2.11],[1,-2.05]]),
  w:crv([[0,.79],[.1,.835],[.35,.852],[.6,.848],[.73,.864],[.79,.85],[.92,.835],[1,.785]]),
  y0:()=>.2,y1:belt,yt:crv([[0,0],[.9,.93],[1,1]]),bf:.13,br:.05,fx:.42,fz:.3,rx:.16,rz:.15,cap:[-1.7,1.5],crown:.055});
const roofY=crv([[-2.05,1.6],[-1.6,1.665],[-.5,1.7],[.2,1.665],[.6,1.6]]);
export const TOP=surface({xf:crv([[0,1.36],[.88,.52],[1,.36]]),xr:crv([[0,-2.12],[.8,-1.99],[1,-1.86]]),
  w:crv([[0,.81],[.86,.665],[1,.57]]),y0:x=>belt(x)-.03,y1:roofY,yt:crv([[0,0],[.86,.92],[1,1]]),
  bf:.15,br:.05,fx:.13,fz:.08,rx:.13,rz:.12,cap:[-1.6,.2],crown:.03});
export function uAt(S,x,t){let a=.2,b=.8;for(let i=0;i<18;i++){const m=(a+b)/2;S(m,t).x>x?a=m:b=m}return(a+b)/2}
function sideZ(x,y){const t=max(0,min(1,(y-.2)/(belt(x)-.2)));return LOW(uAt(LOW,x,t),t).z}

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
  const g=grid(us.length-1,ts.length-1,(i,j)=>{const p=S(us[Math.round(i*(us.length-1))],ts[Math.round(j*(ts.length-1))]);p.a=p.x*4;p.b=(p.y+p.z)*4;return p});
  // weld the seam normals at u=0
  const n=g.attributes.normal,m=ts.length,L=(us.length-1)*m;for(let j=0;j<m;j++){const x=n.getX(j)+n.getX(L+j),y=n.getY(j)+n.getY(L+j),k=hypot(x,y)||1;n.setXYZ(j,x/k,y/k,0);n.setXYZ(L+j,x/k,y/k,0)}
  return g}
function nrm(S,u,t){const e=.004,a=S(u+e,t).sub(S(u-e,t)),b=S(u,min(t+e,2)).sub(S(u,max(0,t-e)));return b.cross(a).normalize()}
// q = [bottomStart, bottomEnd, topEnd, topStart] as [u,t]; r = corner rounding 0..0.5
export function panel(S,q,off=.004,r=.1,nu=20,nv=10){
  return grid(nu,nv,(a,b)=>{ let e=min(b,1-b)/max(r,1e-4);e=e<1?(1-Math.sqrt(1-(1-e)*(1-e)))*r*.45:0;
    const k=lerp(e,1-e,a),u=lerp(lerp(q[0][0],q[1][0],k),lerp(q[3][0],q[2][0],k),b),t=lerp(lerp(q[0][1],q[1][1],k),lerp(q[3][1],q[2][1],k),b);
    const p=S(u,t).addScaledVector(nrm(S,u,t),off);return p})}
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
  return grid(n,3,(a,b)=>{const[r,o]=rows[Math.round(b*3)],g=lerp(a0,a1,a),x=cx+cos(g)*r,y=max(.2,ARCHY+sin(g)*r);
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
  const U={c2:{value:new T.Color('#111')},liv:{value:0}};
  const paint=(isTop)=>{const m=new T.MeshPhysicalMaterial({color:'#fff',clearcoat:1,clearcoatRoughness:.03,roughness:.4,metalness:.1});
    m.onBeforeCompile=s=>{s.uniforms.c2=U.c2;s.uniforms.liv=U.liv;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform vec3 c2;uniform float liv;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        ${isTop?'':`if(abs(vO.z)>.4){vec2 q=vO.xy-vec2(vO.x>0.?${AXF}:${AXR},${ARCHY});if(dot(q,q)<${(ARCHR*ARCHR).toFixed(4)})discard;}`}
        float k=0.,w=fwidth(vO.y)+.0005;
        if(liv>.5&&liv<1.5)k=1.-smoothstep(-w,w,vO.y-(.50+.03*vO.x));
        else if(liv>1.5&&liv<2.5){float a=abs(vO.z+.0);k=(smoothstep(.07,.07+w,a)-smoothstep(.24,.24+w,a))*step(.55,vO.y);}
        else if(liv>2.5&&liv<3.5){float d=vO.x*.62+vO.y;float e=fwidth(d)+.0005;k=smoothstep(-.55-e,-.55+e,-d);float f=abs(d-.72);k=max(k,1.-smoothstep(.035-e,.035+e,f));float g=abs(d-.86);k=max(k,1.-smoothstep(.02-e,.02+e,g));}
        else if(liv>3.5){float f=abs(vO.y-(.74+.035*sin(vO.x*1.3)));k=(1.-smoothstep(.035-w,.035+w,f))*step(.5,abs(vO.z));k=max(k,(1.-smoothstep(.007-w,.007+w,abs(vO.y-(.67+.035*sin(vO.x*1.3)))))*step(.5,abs(vO.z)));}
        diffuseColor.rgb=mix(diffuseColor.rgb,c2,k);`)};
    m.customProgramCacheKey=()=>'p'+isTop;return m};
  return {U,body:paint(false),roof:paint(true),
    trim:S({color:'#17181a',roughness:.62}),gloss:S({color:'#050607',roughness:.12,metalness:.2}),seam:S({color:'#050505',roughness:.9}),
    glass:new T.MeshPhysicalMaterial({color:'#1b2526',roughness:.03,metalness:.35,clearcoat:1,side:T.DoubleSide}),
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
export function tireR(c){return c.rimSize*.0127+.012+({tall:.1,sport:.075,low:.055,slim:.04})[c.profile]}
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
const headU={thin:[.115,.3,.68,.8],stock:[.115,.29,.6,.83],twin:[.12,.285,.6,.83]};
export function buildCar(c,M){const root=new T.Group(),shell=new T.Group();root.add(shell);root.userData={shell,wheels:[]};
  const L=(x,t)=>uAt(LOW,x,t),X=(x,t)=>uAt(TOP,x,t);
  const parts={};const put=(tag,mat,g)=>{((parts[tag]??={})[mat]??=[]).push(g)};
  const both=(tag,mat,S,q,...r)=>{put(tag,mat,panel(S,q,...r));put(tag,mat,panel(S,mirQ(q),...r))};
  const lines=(pts,w,o,S=LOW)=>{put('paint','seam',line(S,pts,w,o));put('paint','seam',line(S,mirQ(pts),w,o))};
  put('paint','body',hull(LOW));put('paint','roof',hull(TOP));
  // underside + wheel wells
  put('body','well',box(0,.31,0,1.9,.2,1.5));put('body','well',box(1.9,.31,0,.3,.2,1.2));put('body','well',box(-1.92,.32,0,.3,.2,1.3));put('body','well',box(-.2,.52,0,3.3,.6,.8));
  for(const x of[AXF,AXR])for(const s of[1,-1]){const g=new T.CylinderGeometry(ARCHR+.004,ARCHR+.004,.42,40,1,true);g.rotateX(PI/2);g.translate(x,ARCHY,s*.62);for(const q of[g]){const a=q.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,max(.21,a.getY(i)))}put('body','well',g);const d=new T.CircleGeometry(ARCHR+.004,32);d.translate(x,ARCHY,s*.42);{const a=d.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,max(.21,a.getY(i)))}put('body','well',d)}
  // glasshouse
  put('paint','gloss',panel(TOP,[[-.215,.05],[.215,.05],[.21,.87],[-.21,.87]],.003,.03,40,12));
  put('paint','glass',panel(TOP,[[-.203,.08],[.203,.08],[.197,.83],[-.197,.83]],.006,.06,40,12));
  put('paint','gloss',panel(TOP,[[.79,.2],[1.21,.2],[1.205,.86],[.795,.86]],.003,.06,34,10));
  put('paint','glass',panel(TOP,[[.805,.24],[1.195,.24],[1.19,.82],[.81,.82]],.006,.08,34,10));
  const sg=(a,b,cc,d,t0,t1)=>[[X(a,t0),t0],[X(b,t0),t0],[X(cc,t1),t1],[X(d,t1),t1]];
  both('paint','gloss',TOP,sg(1.02,-1.93,-1.8,.42,.055,.86),.003,.05,46,10);
  both('paint','glass',TOP,sg(.8,.09,.1,.36,.1,.81),.006,.09,18,10);
  both('paint','glass',TOP,sg(.02,-.93,-.9,.03,.1,.81),.006,.07,22,10);
  both('paint','glass',TOP,sg(-1.0,-1.83,-1.68,-.97,.13,.81),.006,.12,22,10);
  both('paint',c.finish=='matte'||c.grille=='black'?'gloss':'chrome',TOP,sg(.98,-1.92,-1.92,.97,.045,.066),.009,.02,40,2);
  // door seams
  const ts=[...Array(12)].map((_,i)=>lerp(.13,.97,i/11));
  lines(ts.map(t=>[L(.98-.02*(1-t),t),t]));lines(ts.map(t=>[L(.06,t),t]));
  lines([...Array(16)].map((_,i)=>[L(lerp(.96,-.86,i/15),.13),.13]));
  lines([[L(-.86,.13),.13],[L(-.9,.35),.35],[L(-.96,.52),.52],[L(-1.02,.66),.66],[L(-1.03,.8),.8],[L(-1.0,.97),.97]]);
  lines([...Array(14)].map((_,i)=>[lerp(.0,.24,i/13),.905]),.008);lines([[.24,.905],[.27,.93],[.31,.965],[.33,.99],[.34,1.02]],.008);
  lines([...Array(12)].map((_,i)=>[.745,lerp(.5,.97,i/11)]).slice(0,4));lines([...Array(12)].map((_,i)=>[lerp(.79,1,i/11),.5]),.008);
  lines([...Array(8)].map((_,i)=>[.8,lerp(.5,.98,i/7)]),.008);
  for(const s of[1,-1]){const h=(x)=>{const z=sideZ(x,.875);put('paint',c.grille=='chrome'?'chrome':'body',rbox(x,.875,s*(z+.018),.19,.026,.022,.011));put('paint','seam',box(x,.873,s*(z+.0),.12,.045,.008))};h(.24);h(-.76);
    // mirrors
    const m=new T.SphereGeometry(1,20,14);m.scale(.075,.075,.115);m.translate(.87,1.115,s*.96);put('paint','roof',m);put('paint','trim',box(.89,1.055,s*.86,.07,.035,.14));const mg=new T.CircleGeometry(1,20);mg.scale(.09,.058,1);mg.rotateY(-PI/2);mg.translate(.797,1.115,s*.965);put('paint','chrome',mg);
    put('body','trim',arch(AXF,s,ARCHR-.012,ARCHR+.012,.001,.006));put('body','trim',arch(AXR,s,ARCHR-.012,ARCHR+.012,.001,.006))}
  // wipers
  for(const z of[-.15,.42]){const g=new T.BoxGeometry(.014,.012,.52);g.rotateX(0);g.rotateY(.08);g.translate(1.33,1.03,z);put('paint','trim',g)}
  /* front */
  const race=c.front=='race',gm=c.grille=='chrome'?'chrome':'gloss';
  put('body','gloss',panel(LOW,[[-.12,.6],[.12,.6],[.118,.81],[-.118,.81]],.004,.12,30,8));
  if(c.grille=='body')put('body','body',panel(LOW,[[-.11,.69],[.11,.69],[.11,.8],[-.11,.8]],.007,.1,30,5));
  else for(let i=0;i<3;i++){const t=.645+i*.055;put('body',gm,panel(LOW,[[-.108,t],[.108,t],[.108,t+.022],[-.108,t+.022]],.012,.3,30,3))}
  put('body','gloss',panel(LOW,race?[[-.17,.06],[.17,.06],[.2,.47],[-.2,.47]]:[[-.12,.14],[.12,.14],[.15,.37],[-.15,.37]],.004,.14,34,8));
  for(let i=0;i<(race?5:3);i++){const t=(race?.11:.18)+i*.065;put('body','trim',panel(LOW,[[-.13,t],[.13,t],[.13,t+.016],[-.13,t+.016]],.01,.3,30,2))}
  if(race)both('body','gloss',LOW,[[.215,.12],[.27,.12],[.275,.5],[.225,.44]],.005,.12,10,8);
  else both('body','gloss',LOW,[[.185,.2],[.25,.2],[.262,.4],[.19,.36]],.004,.2,10,6);
  const sp=(m,o,th=.018,a=.31,y=-.012)=>put('body',m,sweep(LOW,-a,a,.04,[[-.06,y],[o,y],[o,y-th*.7],[o-.02,y-th],[-.06,y-th]],60));
  if(c.front=='lip')sp('trim',.05,.035);
  if(race){sp('carbon',.1,.02);for(const s of[1,-1])for(const y of[.42,.52]){const g=new T.BoxGeometry(.2,.008,.1);g.rotateZ(.25);g.rotateY(s*.5);g.translate(1.8,y,s*.84);put('body','carbon',g)}
    for(const s of[1,-1])put('body','chrome',cyl(2.12,.24,s*.35,.006,.006,.12,'y'))}
  if(c.front=='touring'){sp('chrome',.045,.03);both('body','chrome',LOW,[[.18,.17],[.265,.17],[.275,.2],[.18,.2]],.01,.3,10,2)}
  /* head + tail lights */
  const H=headU[c.head=='stock'?'stock':c.head=='thin'?'thin':'twin'];
  both('lights','gloss',LOW,[[H[0],H[2]],[H[1]-.02,H[2]+.05],[H[1]+.015,H[3]+.02],[H[0]-.004,H[3]-.01]],.005,.2,24,10);
  both('lights','lens',LOW,[[H[0]+.012,H[2]+.03],[H[1]-.035,H[2]+.075],[H[1]-.004,H[3]],[H[0]+.008,H[3]-.03]],.008,.22,22,8);
  const bulb=(u,t,r)=>{for(const s of[1,-1]){const p=LOW(u*s,t),n=nrm(LOW,u*s,t);const g=new T.SphereGeometry(r,18,12);g.scale(.5,1,1);g.lookAt(new T.Vector3(1,0,0));g.translate(p.x+n.x*.006,p.y+n.y*.006,p.z+n.z*.006);put('lights','beam',g);const k=new T.TorusGeometry(r+.007,.007,8,28);k.lookAt(n);k.translate(p.x+n.x*.014,p.y+n.y*.014,p.z+n.z*.014);put('lights','chrome',k)}};
  const mt=(H[2]+H[3])/2;if(c.head=='stock')bulb(.185,mt,.052);else if(c.head=='thin')bulb(.16,mt-.005,.027),bulb(.2,mt+.008,.027);else bulb(.158,mt-.005,.043),bulb(.215,mt+.01,.043);
  if(c.head!='stock')both('lights','drl',LOW,[[H[0]+.012,H[2]+.018],[H[1]-.03,H[2]+.066],[H[1]-.028,H[2]+.088],[H[0]+.012,H[2]+.04]],.012,.3,22,2);
  if(c.fog)for(const s of[1,-1]){const p=LOW(.225*s,.29),n=nrm(LOW,.225*s,.29);const g=cyl(0,0,0,.036,.036,.02,'z');g.lookAt(n);g.translate(p.x+n.x*.01,p.y,p.z+n.z*.01);put('lights','beam',g)}
  const tm=c.tail=='smoke'?'gloss':'tail';
  both('lights',tm,LOW,[[.715,.7],[.84,.7],[.835,.97],[.725,.97]],.005,.14,18,8);both('lights',tm,TOP,[[.735,.06],[.79,.06],[.785,.6],[.752,.6]],.005,.1,8,10);
  if(c.tail=='bar'){put('lights','tailLed',panel(LOW,[[.72,.84],[1.28,.84],[1.28,.885],[.72,.885]],.011,.3,50,2))}
  else {const m='tailLed';both('lights',m,LOW,[[.73,.76],[.825,.76],[.825,.8],[.73,.8]],.01,.3,14,2);if(c.tail=='smoke')both('lights',m,LOW,[[.73,.87],[.825,.87],[.825,.91],[.73,.91]],.01,.3,14,2);else both('lights','amber',LOW,[[.73,.87],[.825,.87],[.825,.94],[.73,.94]],.009,.2,14,2)}
  if(c.tail!='bar')put('body',c.grille=='chrome'?'chrome':'gloss',panel(LOW,[[.87,.83],[1.13,.83],[1.13,.87],[.87,.87]],.012,.3,24,2));
  both('lights','tail',LOW,[[.8,.3],[.85,.3],[.85,.335],[.8,.335]],.006,.3,8,2);
  /* rear */
  put('body','trim',panel(LOW,[[.83,.04],[1.17,.04],[1.15,.2],[.85,.2]],.005,.2,30,5));
  if(c.rear!='stock'){const m=c.rear=='race'?'carbon':'trim',o=c.rear=='race'?.09:.045;put('body',m,sweep(LOW,.71,1.29,.05,[[-.06,.02],[o,-.0],[o,-.02],[-.06,-.035]],60));
    for(let i=-2;i<=2;i++){const g=new T.BoxGeometry(.22,c.rear=='race'?.13:.09,.01);g.translate(-2.13,.235,i*.13);put('body',m,g)}}
  const ex=c.exhaust;if(ex=='stock')put('body','chrome',cyl(-2.17,.205,-.5,.022,.022,.14,'x',true));
  if(ex=='sport')for(const z of[-.5]){put('body','chrome',cyl(-2.2,.225,z,.05,.05,.16,'x',true));put('body','well',cyl(-2.15,.225,z,.045,.045,.02,'x'))}
  if(ex=='full')for(const z of[-.52,-.41,.41,.52]){put('body','chrome',cyl(-2.21,.225,z,.043,.043,.18,'x',true));put('body','well',cyl(-2.15,.225,z,.04,.04,.02,'x'))}
  /* skirts, flares */
  if(c.side!='stock'){const m=c.side=='carbon'?'carbon':'body',o=c.side=='carbon'?.075:.035,h=c.side=='carbon'?-.03:-.06;
    for(const s of[1,-1]){const a=L(.93,.06),b=L(-.93,.06);put('body',m,sweep(LOW,s*(s>0?a:b),s*(s>0?b:a),.1,c.side=='carbon'?[[-.05,-.06],[o,-.08],[o,-.094],[-.05,-.1]]:[[-.006,.05],[o,-.02],[o,h-.03],[-.05,h-.04]],30))}}
  if(c.flare!='none'){const w=c.flare=='wide',m=w?(c.flareMat=='body'?'body':'trim'):'trim';for(const s of[1,-1])for(const x of[AXF,AXR]){put('body',m,arch(x,s,ARCHR+.001,ARCHR+(w?.13:.065),.002,w?.075:.028));
      if(w)for(let i=0;i<7;i++){const a=lerp(.15,PI-.15,i/6),r=ARCHR+.1,px=x+cos(a)*r,py=ARCHY+sin(a)*r;put('body','chrome',cyl(px,py,s*(sideZ(px,py)+.022),.008,.008,.008,'z',false,8))}}}
  if(c.hood=='carbon'||c.hood=='scoop'){ // follows the real hood surface
    put('body',c.hood=='carbon'?'carbon':'trim',c.hood=='carbon'?grid(16,22,(a,b)=>{const x=lerp(1.12,1.93,a),W=lerp(.68,.52,a*a),z=lerp(-W,W,b),y=hoodY(x,z)+.006;const p=new T.Vector3(x,y,z);p.a=x*8;p.b=z*8;return p},true):box(0,-9,0,.01,.01,.01));
    if(c.hood=='scoop'){put('body','body',grid(12,14,(a,b)=>{const x=lerp(1.2,1.66,a),z=lerp(-.2,.2,b),k=Math.pow(sin(b*PI),.35);return new T.Vector3(x,hoodY(x,z)-.004+.062*k*Math.pow(a,.6),z)},true));put('body','seam',grid(1,14,(a,b)=>{const z=lerp(-.2,.2,b),k=Math.pow(sin(b*PI),.35);return new T.Vector3(1.661,hoodY(1.66,z)-.006+a*.06*k,z)}))}}
  /* roof gear */
  const wm=c.wingMat=='carbon'?'carbon':'body';
  if(c.wing=='roof'){put('body','roof',grid(10,24,(a,b)=>{const z=lerp(-.6,.6,b),e=1-Math.pow(abs(b*2-1),6)*.35;return new T.Vector3(lerp(-1.72,-2.13*e-.02,a),lerp(1.662-abs(z)*.045,1.655-abs(z)*.05,a)+.012,z)}));put('body','trim',grid(2,24,(a,b)=>{const z=lerp(-.6,.6,b),e=1-Math.pow(abs(b*2-1),6)*.35;return new T.Vector3(lerp(-2.13*e-.02,-1.95,a),lerp(1.667-abs(z)*.05,1.6-abs(z)*.05,a),z)}))}
  if(c.wing=='gt'){const g=new T.Shape();g.moveTo(.13,0);g.quadraticCurveTo(.08,.035,-.13,.045);g.quadraticCurveTo(.04,.0,.13,0);const e=new T.ExtrudeGeometry(g,{depth:1.5,bevelEnabled:false,curveSegments:10});e.translate(-2.02,1.86,-.75);put('body','carbon',e);
    for(const s of[1,-1]){put('body','carbon',box(-2.02,1.87,s*.755,.32,.15,.008));put('body','rack',box(-1.93,1.76,s*.42,.12,.24,.012,0,0,.25))}}
  const ry=z=>1.70-abs(z)*.05;
  if(c.top!='none'){for(const s of[1,-1]){put('body','rack',rbox(-.72,1.725,s*.56,2.0,.03,.035,.012));for(const x of[.18,-.72,-1.6])put('body','rack',box(x,1.69,s*.56,.07,.07,.03))}
    for(const x of c.top=='box'?[-.25,-1.2]:[.05,-.35,-.75,-1.15,-1.5])put('body','rack',rbox(x,1.745,0,.05,.025,1.2,.01));
    if(c.top=='box'){const n=28;put('body','gloss',grid(n,24,(a,b)=>{const g=b*PI*2,k=Math.pow(sin(max(.0001,min(.9999,a))*PI),.22),q=v=>Math.sign(v)*Math.pow(abs(v),.45);return new T.Vector3(-.72+lerp(.85,-.85,a),1.90+.14*k*q(sin(g)),.36*k*q(cos(g)))}))}
    else {put('body','rack',rbox(-1.62,1.80,0,.025,.025,1.16,.01));put('body','rack',rbox(.16,1.80,0,.025,.025,1.16,.01));put('lights','trim',box(.2,1.79,0,.04,.06,.9));for(let i=-3;i<=3;i++)put('lights','lens',cyl(.225,1.79,i*.12,.024,.024,.01,'x'))}}
  // plates
  {const f=new T.PlaneGeometry(.43,.135);f.rotateY(PI/2);f.translate(2.2,.47,0);const r=new T.PlaneGeometry(.43,.135);r.rotateY(-PI/2);r.translate(-2.165,.755,0);put('body','plate',f);put('body','plate',r);put('body','trim',box(2.19,.47,0,.012,.15,.45));put('body','trim',box(-2.15,.755,0,.02,.15,.45))}
  for(const tag in parts)for(const m in parts[tag]){const mesh=new T.Mesh(merge(parts[tag][m]),M[m]);mesh.userData.tag=tag;mesh.castShadow=m=='body'||m=='roof'||m=='trim'||m=='carbon';mesh.receiveShadow=false;shell.add(mesh)}
  /* wheels */
  const W=wheelGeo(c),geos={};for(const m in W)if(W[m].length)geos[m]=merge(W[m]);
  const cg=c.brake!='stock'?merge([rbox(-.105-(c.brake=='big'?.03:0),.03,0,.07,.15,.07,.02)]):null;
  for(const[x,s]of[[AXF,1],[AXF,-1],[AXR,1],[AXR,-1]]){const steer=new T.Group(),cam=new T.Group(),spin=new T.Group();steer.add(cam);cam.add(spin);
    for(const m in geos){const k=new T.Mesh(geos[m],M[m]);k.userData.tag='wheels';k.castShadow=m=='tire';spin.add(k)}
    if(cg){const k=new T.Mesh(cg,M.cal);k.position.z=c.width/2000-RIM[c.rim].l-RIM[c.rim].r-.055;k.userData.tag='power';cam.add(k)}
    if(s<0)cam.rotation.y=PI; root.add(steer);root.userData.wheels.push({steer,cam,spin,x,s})}
  stance(root,c);return root}
function hoodY(x,z){ // height of the bonnet cap under (x,z)
  z=abs(z);let k;if(x<=1.5){k=1-z/LOW(uAt(LOW,x,1),1).z}else{const g=Math.atan2(z,x-1.5);let a=0,b=.45;for(let i=0;i<16;i++){const m=(a+b)/2,p=LOW(m,1);Math.atan2(p.z,p.x-1.5)<g?a=m:b=m}const p=LOW(a,1);k=1-hypot(z,x-1.5)/hypot(p.z,p.x-1.5)}
  k=max(0,min(1,k));return belt(x)+.055*(1-(1-k)*(1-k))}
export function stance(root,c,comp=[0,0,0,0]){const R=tireR(c),W=c.width/1000,cam=c.camber*PI/180;
  root.userData.shell.position.y=c.ride/1000+(R-.3);
  root.userData.wheels.forEach((w,i)=>{const zo=(c.flare=='wide'?.905:.85)+c.offset/1000;w.steer.position.set(w.x,R+comp[i],w.s*(zo-W/2));w.cam.rotation.x=-w.s*cam;w.R=R});}
export function clearance(c){return Math.round((.135+c.ride/1000+(tireR(c)-.3)-(c.front=='race'?.03:c.front=='stock'?0:.02)+.03)*1000)}
export function disposeCar(r){r.traverse(o=>o.geometry?.dispose())}
