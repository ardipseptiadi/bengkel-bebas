// Renderer, camera, garage, and the rig that carries the vehicle with its shadow, underglow and light beam.
import * as T from '../../vendor/three.module.min.js';
import { $ } from '../lib/util.js';
import { materials } from '../vehicles/car/index.js';
import { blob, radial } from '../world/props.js';
import { garage, garageEnv } from '../world/garage.js';
import { lotEnv } from '../world/lot.js';
const { PI } = Math;

export const canvas = $('#c');
export const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = T.NeutralToneMapping;
renderer.shadowMap.type = T.PCFSoftShadowMap;
export const camera = new T.PerspectiveCamera(40, 1, 0.1, 400);
export const scene = new T.Scene();
export const render = () => renderer.render(scene, camera);

const garageLight = garageEnv(renderer),
  lotLight = lotEnv(renderer);
export const garageScene = garage();
scene.add(garageScene);
export const carMaterials = materials();
export const rig = new T.Group();
scene.add(rig);

export const shadow = new T.Mesh(
  new T.PlaneGeometry(2.7, 5.5),
  new T.MeshBasicMaterial({ map: blob, transparent: true, opacity: 0.95, depthWrite: false }),
);
shadow.rotation.set(-PI / 2, 0, PI / 2);
shadow.position.y = 0.012;
shadow.renderOrder = 1;
rig.add(shadow);
export const glow = new T.Mesh(
  new T.PlaneGeometry(4.6, 7.4),
  new T.MeshBasicMaterial({
    map: radial,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  }),
);
glow.rotation.copy(shadow.rotation);
glow.position.y = 0.02;
glow.renderOrder = 2;
rig.add(glow);
export const spot = new T.SpotLight('#fff', 0, 45, 0.55, 0.7, 1.3);
spot.position.set(1.9, 0.8, 0);
spot.target.position.set(12, -0.2, 0);
rig.add(spot, spot.target);
export const flares = [1, -1].map((s) => {
  const f = new T.Sprite(
    new T.SpriteMaterial({
      map: radial,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.5,
    }),
  );
  f.scale.set(0.8, 0.8, 1);
  f.position.set(2.05, 0.7, s * 0.62);
  rig.add(f);
  return f;
});

// Switches the surroundings between the garage and the parking lot.
export function setSurroundings(outside) {
  scene.environment = outside ? lotLight : garageLight;
  scene.environmentIntensity = outside ? 1.25 : 1;
  scene.background = new T.Color(outside ? '#0c1322' : '#1d2a28');
  scene.fog = outside ? new T.Fog('#1a1c2a', 45, 190) : null;
  renderer.toneMappingExposure = outside ? 1.15 : 1.18;
  garageScene.visible = !outside;
}
