// Materials for one car. Body parts refer to them by name, e.g. put('body', 'chrome', ...).
// skin.js recolours them when the player changes something.
import * as T from '../../../vendor/three.module.min.js';

function carbonTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      const on = (i + j) % 4 < 2;
      const g = x.createLinearGradient(i * 8, j * 8, i * 8 + (on ? 8 : 0), j * 8 + (on ? 0 : 8));
      g.addColorStop(0, on ? '#3a3c40' : '#121316');
      g.addColorStop(0.5, on ? '#54575c' : '#1d1f22');
      g.addColorStop(1, on ? '#303236' : '#0d0e10');
      x.fillStyle = g;
      x.fillRect(i * 8, j * 8, 8, 8);
    }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(3, 3);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
let CARBON;
// U holds the paint shader inputs: c2 = second colour, liv = graphics, arc = wheel arches, mid = middle of the door.
export function materials() {
  CARBON ??= carbonTex();
  const S = (o) => new T.MeshStandardMaterial({ side: T.DoubleSide, ...o });
  const U = {
    c2: { value: new T.Color('#111') },
    liv: { value: 0 },
    arc: { value: new T.Vector4(1.4, -1.3, 0.33, 0.375) },
    mid: { value: 0.74 },
  };
  const paint = (isTop) => {
    const m = new T.MeshPhysicalMaterial({
      color: '#fff',
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      roughness: 0.4,
      metalness: 0.1,
    });
    m.onBeforeCompile = (s) => {
      s.uniforms.c2 = U.c2;
      s.uniforms.liv = U.liv;
      s.uniforms.arc = U.arc;
      s.uniforms.mid = U.mid;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vO;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vO;uniform vec3 c2;uniform float liv,mid;uniform vec4 arc;',
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        ${isTop ? '' : `if(abs(vO.z)>.4){vec2 q=vO.xy-vec2(vO.x>0.?arc.x:arc.y,arc.z);if(dot(q,q)<arc.w*arc.w)discard;}`}
        float k=0.,w=fwidth(vO.y)+.0005;
        if(liv>.5&&liv<1.5)k=1.-smoothstep(-w,w,vO.y-(mid-.2+.02*vO.x));
        else if(liv>1.5&&liv<2.5){float a=abs(vO.z+.0);k=(smoothstep(.07,.07+w,a)-smoothstep(.24,.24+w,a))*step(.55,vO.y);}
        else if(liv>2.5&&liv<3.5){float d=vO.x*.62+vO.y+.74-mid;float e=fwidth(d)+.0005;k=smoothstep(-.55-e,-.55+e,-d);float f=abs(d-.72);k=max(k,1.-smoothstep(.035-e,.035+e,f));float g=abs(d-.86);k=max(k,1.-smoothstep(.02-e,.02+e,g));}
        else if(liv>3.5){float f=abs(vO.y-(mid+.02*vO.x));k=(1.-smoothstep(.035-w,.035+w,f))*step(.5,abs(vO.z));k=max(k,(1.-smoothstep(.007-w,.007+w,abs(vO.y-(mid-.07+.02*vO.x))))*step(.5,abs(vO.z)));}
        diffuseColor.rgb=mix(diffuseColor.rgb,c2,k);`,
        );
    };
    m.customProgramCacheKey = () => 'q' + isTop;
    return m;
  };
  const cap = paint(true);
  cap.alphaTest = 0.5;
  return {
    U,
    body: paint(false),
    roof: paint(true),
    cap,
    frame: S({ color: '#050607', roughness: 0.12, metalness: 0.2, alphaTest: 0.5 }),
    liner: new T.MeshStandardMaterial({
      color: '#35332f',
      roughness: 0.95,
      side: T.BackSide,
      alphaTest: 0.5,
    }),
    seat: S({ color: '#26272a', roughness: 0.9 }),
    dash: S({ color: '#151618', roughness: 0.8 }),
    trim: S({ color: '#17181a', roughness: 0.62 }),
    gloss: S({ color: '#050607', roughness: 0.12, metalness: 0.2 }),
    seam: S({ color: '#050505', roughness: 0.9 }),
    glass: new T.MeshPhysicalMaterial({
      color: '#1b2526',
      roughness: 0.03,
      metalness: 0.35,
      clearcoat: 1,
      transparent: true,
      depthWrite: false,
    }),
    chrome: S({ color: '#dfe3e6', metalness: 1, roughness: 0.09 }),
    carbon: new T.MeshPhysicalMaterial({
      map: CARBON,
      color: '#cfcfcf',
      roughness: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      side: T.DoubleSide,
    }),
    well: S({ color: '#060606', roughness: 1, envMapIntensity: 0.15 }),
    tire: S({ color: '#151516', roughness: 0.88 }),
    rim: S({ color: '#c9ccd0', metalness: 0.85, roughness: 0.22 }),
    lip: S({ color: '#e6e9ec', metalness: 1, roughness: 0.08 }),
    disc: S({ color: '#8d9195', metalness: 0.9, roughness: 0.35 }),
    cal: S({ color: '#c1121f', roughness: 0.35 }),
    lens: S({ color: '#cdd6da', metalness: 0.55, roughness: 0.06 }),
    beam: new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: 3 }),
    drl: new T.MeshStandardMaterial({
      color: '#fff',
      emissive: '#fff',
      emissiveIntensity: 2,
      side: T.DoubleSide,
    }),
    tail: S({ color: '#8c0d12', roughness: 0.12, emissive: '#ff1a1a', emissiveIntensity: 0.5 }),
    tailLed: S({ color: '#500', emissive: '#ff1414', emissiveIntensity: 2.6 }),
    amber: S({ color: '#d9730a', roughness: 0.2, emissive: '#ff7a00', emissiveIntensity: 0.25 }),
    plate: S({ color: '#fff', roughness: 0.5 }),
    rack: S({ color: '#22252a', roughness: 0.45, metalness: 0.5 }),
  };
}
