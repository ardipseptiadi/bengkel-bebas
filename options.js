import {CARS} from './cars.js';
// Everything the player can change. Groups: opts = chips, col = colours, range = slider.
export const DEF={car:'diesel',rim:'steel',rimSize:15,width:185,profile:'tall',offset:-10,camber:.5,ride:0,compound:'eco',rimCol:'#c9ccd0',lipCol:'silver',front:'stock',rear:'stock',side:'stock',flare:'none',flareMat:'black',hood:'stock',wing:'none',wingMat:'carbon',top:'none',grille:'chrome',head:'stock',headCol:'#ffe3b0',tail:'stock',fog:0,glow:'off',paint:'#d5d8da',finish:'metal',livery:0,c2:'#17191b',roof:'body',tint:'light',plate:'B 3 BAS',cal:'#c1121f',engine:'stock',turbo:'none',ecu:'stock',exhaust:'stock',susp:'stock',brake:'stock'};
const C=['#f4f4f0','#d5d8da','#6e7479','#111315','#b3121d','#e8591a','#f0b323','#1f6f4a','#0f7f83','#1b4fa0','#101f4a','#6b2c74','#6d4a2f','#d9c7a3'];
export const TABS=[
{id:'cars',n:'Cars'},
{id:'pre',n:'Styles'},
{id:'wheels',n:'Wheels',g:[
 {k:'rim',n:'Rim design',rim:1,o:[['steel','Steel'],['five','Five'],['six','Six'],['star','Star'],['mesh','Mesh'],['fan','Fan'],['dish','Deep dish']]},
 {k:'rimCol',n:'Rim color',col:['#c9ccd0','#f2f2ee','#1a1b1d','#8a6a3a','#d2a441','#c1121f','#23514f','#4b5058']},
 {k:'lipCol',n:'Rim lip',o:[['silver','Polished'],['same','Same as rim']]},
 {k:'rimSize',n:'Rim size',r:[14,20,1],u:' inch'},{k:'width',n:'Tire width',r:[165,275,10],u:' mm',h:'Wider tires grip more but weigh more.'},
 {k:'profile',n:'Tire sidewall',o:[['tall','Tall'],['sport','Sport'],['low','Low'],['slim','Stretched']],hint:{tall:'Soft over bumps.',sport:'Good all-round choice.',low:'Sharper look, rides lower.',slim:'Narrow tread on a wide rim. Looks sharp, grips less.'}},
 {k:'compound',n:'Tire type',o:[['eco','Eco'],['sport','Sport'],['semi','Semi-slick']],hint:{eco:'Low grip, easy to slide.',sport:'Balanced.',semi:'Sticks to the road, harder to drift.'}}]},
{id:'stance',n:'Stance',g:[
 {k:'ride',n:'Ride height',r:[-125,60,5],u:' mm',h:'Very low looks great but scrapes on speed bumps.'},
 {k:'camber',n:'Camber',r:[0,12,.5],u:'°',pre:'-',h:'A little camber helps cornering. A lot of it loses grip.'},
 {k:'offset',n:'Wheel position',r:[-40,60,5],u:' mm',h:'Pushes the wheels in or out of the fenders.'},
 {k:'susp',n:'Suspension',o:[['stock','Comfort'],['sport','Sport'],['coil','Coilover']],hint:{stock:'Soft, leans in corners.',sport:'Firmer and flatter.',coil:'Stiff, quick to respond, bouncy on bumps.'}}]},
{id:'body',n:'Body',g:[
 {k:'front',n:'Front bumper',o:[['stock','Stock'],['lip','Lip'],['touring','Chrome lip'],['race','Racing']]},
 {k:'side',n:'Side skirts',o:[['stock','Stock'],['skirt','Painted'],['carbon','Carbon blade']]},
 {k:'rear',n:'Rear bumper',o:[['stock','Stock'],['diff','Diffuser'],['race','Carbon racing']]},
 {k:'flare',n:'Fenders',o:[['none','Stock'],['slim','Slim flares'],['wide','Widebody']]},
 {k:'flareMat',n:'Widebody finish',o:[['black','Black'],['body','Painted']],if:c=>c.flare=='wide'},
 {k:'hood',n:'Hood',o:[['stock','Stock'],['carbon','Carbon'],['scoop','Scoop']]},
 {k:'wing',n:'Spoiler',o:[['none','None'],['roof','Roof spoiler'],['gt','GT wing']]},
 {k:'top',n:'On the roof',o:[['none','Nothing'],['rack','Roof rack'],['box','Cargo box']]},
 {k:'grille',n:'Grille',o:[['chrome','Chrome'],['black','Black'],['body','Smooth']]},
 {k:'plate',n:'License plate',text:1}]},
{id:'lights',n:'Lights',g:[
 {k:'head',n:'Headlights',o:[['stock','Single'],['twin','Twin projector'],['thin','Slim LED']]},
 {k:'headCol',n:'Light color',col:['#ffe3b0','#ffffff','#cfe4ff','#ffd230','#7fb2ff']},
 {k:'fog',n:'Fog lights',o:[[0,'Off'],[1,'On']]},
 {k:'tail',n:'Tail lights',o:[['stock','Stock'],['smoke','Smoked'],['bar','LED bar']]},
 {k:'glow',n:'Underglow',col:['off','#19b7ff','#ff2f6d','#37e07a','#ffb020','#9a5bff','#ffffff']}]},
{id:'paint',n:'Paint',g:[
 {k:'paint',n:'Body color',col:C,pick:1},
 {k:'finish',n:'Finish',o:[['gloss','Gloss'],['metal','Metallic'],['pearl','Pearl'],['matte','Matte'],['chrome','Chrome']]},
 {k:'roof',n:'Roof',o:[['body','Body color'],['#0b0c0d','Black'],['#f1efe8','White'],['c2','Second color']]},
 {k:'livery',n:'Graphics',o:[[0,'None'],[1,'Two-tone'],[2,'Racing stripes'],[3,'Slash'],[4,'Side line']]},
 {k:'c2',n:'Second color',col:C,pick:1},
 {k:'tint',n:'Window tint',o:[['light','Light'],['dark','Dark'],['limo','Black'],['blue','Blue mirror']]}]},
{id:'power',n:'Engine',g:[
 {k:'engine',n:'Engine',o:[['stock','Stock'],['bore','Bore-up'],['swap','Engine swap']],names:c=>CARS[c.car].eng.names,hint:{stock:'Factory engine for this car.',bore:'More torque everywhere.',swap:'Strongest without a turbo, adds 45 kg in front.'}},
 {k:'turbo',n:'Turbo',if:c=>!CARS[c.car].ev,o:[['none','None'],['small','Small'],['big','Big']],hint:{none:'Instant response.',small:'Early boost, fades a little at high revs.',big:'Lag below 4,000 rpm, then a big hit.'}},
 {k:'ecu',n:'ECU tune',o:[['stock','Stock'],['map','Remap'],['race','Race map']],hint:{stock:'Factory limits.',map:'More power, same manners.',race:'Raises the rev limit but gives up low-end torque.'}},
 {k:'exhaust',n:'Exhaust',if:c=>!CARS[c.car].ev,o:[['stock','Stock'],['sport','Sport'],['full','Quad system']],hint:{stock:'Quiet.',sport:'Louder with more top end.',full:'Loudest. Trades low-end torque for top end.'}},
 {k:'brake',n:'Brakes',o:[['stock','Stock'],['sport','Sport'],['big','Big brake kit']],hint:{stock:'Fine for daily use.',sport:'Stops harder.',big:'Strongest. Looks best behind 17 inch rims or larger.'}},
 {k:'cal',n:'Caliper color',col:['#c1121f','#f0b323','#1b4fa0','#1f6f4a','#eeeeea','#17191b'],if:c=>c.brake!='stock'}]}];
export const PRESETS=[
{n:'Daily Clean',d:'Neat, low, simple',c:{rim:'six',rimSize:16,width:205,profile:'sport',compound:'sport',offset:5,camber:1.5,ride:-45,front:'lip',side:'skirt',wing:'roof',grille:'black',head:'twin',headCol:'#ffffff',paint:'#f4f4f0',finish:'pearl',tint:'dark',rimCol:'#4b5058',lipCol:'same',exhaust:'sport',ecu:'map',susp:'sport'}},
{n:'VIP Ceper',d:'Slammed on deep fans',c:{rim:'fan',rimSize:19,width:215,profile:'slim',compound:'sport',offset:5,camber:6,ride:-115,front:'touring',side:'skirt',rear:'diff',wing:'roof',grille:'chrome',head:'thin',headCol:'#ffffff',tail:'bar',paint:'#111315',finish:'metal',tint:'limo',susp:'coil',brake:'sport',glow:'#ffffff'}},
{n:'Racing Look',d:'Widebody, wing, boost',c:{rim:'five',rimSize:18,width:255,profile:'low',compound:'semi',offset:30,camber:3,ride:-75,front:'race',side:'carbon',rear:'race',flare:'wide',hood:'carbon',wing:'gt',grille:'black',head:'twin',headCol:'#ffd230',tail:'smoke',paint:'#b3121d',finish:'gloss',livery:2,c2:'#f4f4f0',roof:'#0b0c0d',tint:'dark',rimCol:'#f2f2ee',lipCol:'same',engine:'bore',turbo:'big',ecu:'race',exhaust:'sport',brake:'big',cal:'#f0b323',susp:'coil'}},
{n:'Touring Mudik',d:'Racked up for the trip home',c:{rim:'mesh',rimSize:16,width:215,profile:'tall',compound:'sport',offset:0,camber:.5,ride:30,flare:'slim',top:'box',front:'lip',grille:'black',fog:1,head:'twin',headCol:'#ffd230',paint:'#1f6f4a',finish:'metal',livery:4,c2:'#d9c7a3',roof:'body',tint:'dark',rimCol:'#8a6a3a',engine:'bore',turbo:'small',brake:'sport'}},
{n:'Retro Two-tone',d:'Old-school family pride',c:{rim:'dish',rimSize:15,width:205,profile:'low',compound:'eco',offset:15,camber:3,ride:-70,front:'touring',side:'skirt',top:'rack',paint:'#d9c7a3',finish:'gloss',livery:1,c2:'#0f7f83',roof:'c2',rimCol:'#d2a441',tint:'light',fog:1,headCol:'#ffd230',exhaust:'sport'}},
{n:'Night Drift',d:'Slides easily, glows hard',c:{rim:'star',rimSize:17,width:195,profile:'low',compound:'eco',offset:35,camber:4,ride:-60,flare:'wide',flareMat:'body',front:'race',rear:'diff',side:'skirt',hood:'scoop',wing:'roof',grille:'body',head:'thin',headCol:'#cfe4ff',tail:'bar',glow:'#ff2f6d',paint:'#6b2c74',finish:'pearl',livery:3,c2:'#f0b323',tint:'limo',rimCol:'#f2f2ee',engine:'swap',turbo:'small',ecu:'race',exhaust:'full',brake:'sport',susp:'coil'}}];
export function engine(c){if(CARS[c.car].ev)c={...c,turbo:'none',exhaust:'stock',ev:true}; // na(rpm), boost(rpm) in Nm
  const G=CARS[c.car].eng,k0=6300/G.stock[2];let[T,pk,red]=G[c.engine],lo=1,hi=1;
  if(c.ecu=='map')T*=1.06,red+=200/k0;if(c.ecu=='race')T*=1.07,pk+=700/k0,red+=900/k0,lo=.88;if(c.exhaust=='sport')hi=1.05;if(c.exhaust=='full')hi=1.09,lo*=.95;
  const na=c.ev?r=>r<=pk?T:T*pk/r*(1-.12*Math.max(0,(r-pk)/(red-pk))):r=>{const a=r<pk?1-.2*((pk-r)*k0/2700)**2:1-.115*((r-pk)*k0/1800)**2,k=Math.min(1,Math.max(0,(r-1500)/(red-1500)));return Math.max(0,T*a*(lo+(hi-lo)*k))};
  const s=(x)=>1/(1+Math.exp(-x)),mul0=c.turbo=='small'?r=>.42*s((r-2300)/300)*(1-.22*Math.max(0,(r-4500)/2500)):c.turbo=='big'?r=>.95*s((r-4050)/330)-.05:()=>0;
  const mul=r=>mul0(r*k0);
  return{na,mul,red,tq:r=>na(r)*(1+mul(r)),lag:c.turbo=='big'?1.1:.35}}
export const ps=(t,r)=>t*r/7023;
export function specs(c){const e=engine(c);let P=0,Pr=0,Q=0,Qr=0;for(let r=1500;r<=e.red;r+=50){const t=e.tq(r),p=ps(t,r);if(p>P)P=p,Pr=r;if(t>Q)Q=t,Qr=r}
  let m=CARS[c.car].mass+(c.rimSize-15)*5+(c.width-185)*.16+{stock:0,bore:4,swap:45}[c.engine]+(CARS[c.car].ev?0:{none:0,small:16,big:24}[c.turbo]+{stock:0,sport:-3,full:6}[c.exhaust])+{stock:0,sport:4,big:11}[c.brake]+{none:0,rack:18,box:34}[c.top]+(c.hood=='carbon'?-7:0)+(c.flare=='wide'?14:0)+(c.wing=='gt'?6:0)+(c.front=='race'?4:0);
  let mu={eco:.8,sport:.95,semi:1.1}[c.compound]+(c.width-185)*.0007-.0045*Math.max(0,c.camber-2.5)**1.6-(c.profile=='slim'?.06:0)-c.ride*.0002;
  return{P,Pr,Q,Qr,m,mu,e}}

// a car as it left the factory
export const factory=id=>({...DEF,...CARS[id].def,car:id});
