// Materials for one motorcycle. It shares the car's, apart from the paint, which has its own graphics.
import * as T from '../../../vendor/three.module.min.js';
import { materials as shared } from '../car/materials.js';
import { blankStickers } from './stickers.js';

export function materials() {
  const M = shared(),
    solid = (o) => new T.MeshStandardMaterial({ side: T.DoubleSide, ...o });
  M.U.arc = null;
  M.U.stickers = { value: blankStickers() };
  M.body = paint(M.U);
  return Object.assign(M, {
    engine: solid({ color: '#b4b8bb', metalness: 0.6, roughness: 0.4 }),
    dark: solid({ color: '#2b2d30', metalness: 0.55, roughness: 0.5 }),
    fork: solid({ color: '#dfe3e6', metalness: 1, roughness: 0.12 }),
    spring: solid({ color: '#17191b', roughness: 0.35, metalness: 0.2 }),
    saddle: solid({ color: '#1a1b1d', roughness: 0.75 }),
    dial: new T.MeshStandardMaterial({ color: '#dfe9e6', emissive: '#bfe8dc', emissiveIntensity: 0.35 }),
    jacket: solid({ color: '#23262b', roughness: 0.7 }),
    jeans: solid({ color: '#2f3b4d', roughness: 0.9 }),
    leather: solid({ color: '#141516', roughness: 0.6 }),
    helmet: new T.MeshPhysicalMaterial({ color: '#f2f2ee', roughness: 0.25, clearcoat: 1 }),
    visor: solid({ color: '#07090b', roughness: 0.08, metalness: 0.6 }),
  });
}

// U.c2 = second color, U.liv = graphics, U.mid = height of the side line.
function paint(U) {
  const m = new T.MeshPhysicalMaterial({
    color: '#fff',
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    side: T.DoubleSide,
  });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { c2: U.c2, liv: U.liv, mid: U.mid, stickers: U.stickers });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vO;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vO;uniform vec3 c2;uniform float liv,mid;uniform sampler2D stickers;',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float k=0.;
        if(liv>.5&&liv<1.5){float h=vO.y-mid;float w=fwidth(h)+.0004;k=1.-smoothstep(-w,w,h);}
        else if(liv>1.5&&liv<2.5){float a=abs(vO.z);float w=fwidth(a)+.0004;k=1.-smoothstep(.028-w,.028+w,a);}
        else if(liv>2.5&&liv<3.5){float h=vO.y-mid+vO.x*.7;float w=fwidth(h)+.0004;k=1.-smoothstep(-w,w,abs(h)-.05);k=max(k,1.-smoothstep(-w,w,abs(h-.09)-.014));}
        else if(liv>3.5&&liv<4.5){float h=vO.y-mid-vO.x*.12;float w=fwidth(h)+.0004;k=1.-smoothstep(-w,w,abs(h)-.022);k=max(k,1.-smoothstep(-w,w,abs(h+.042)-.006));}
        diffuseColor.rgb=mix(diffuseColor.rgb,c2,k);
        if(liv>4.5){vec2 q=vec2(vO.x*.5+.5,(vO.y-.1)*.5);vec4 t=textureGrad(stickers,q+vec2(0.,vO.z>0.?.5:0.),dFdx(q),dFdy(q));diffuseColor.rgb=diffuseColor.rgb*(1.-t.a)+t.rgb;}`,
      );
  };
  m.customProgramCacheKey = () => 'bike';
  return m;
}
