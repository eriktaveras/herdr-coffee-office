import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function std(color, opts = {}) {
  const { rough = 0.7, metal = 0, ...rest } = opts;
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...rest });
}

const rbCache = new Map();
export function rboxGeo(w, h, d, r = 0.02) {
  const rad = Math.max(0.001, Math.min(r, Math.min(w, h, d) / 2 - 0.0005));
  const key = `${w}|${h}|${d}|${rad}`;
  if (!rbCache.has(key)) {
    // Three r178 uses unit-space segments for its normals. Construct at unit
    // size first to keep the faces on thin pieces from folding inward.
    const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.1);
    const {position, normal} = geo.attributes;
    const dims = [w, h, d];
    for (let i=0; i<position.array.length; i++) {
      position.array[i] = Math.sign(position.array[i]) * (dims[i%3]/2-rad) + normal.array[i]*rad;
    }
    position.needsUpdate=true;
    geo.computeBoundingSphere();
    rbCache.set(key, geo);
  }
  return rbCache.get(key);
}

export function rbox(w, h, d, r, material) {
  const m = new THREE.Mesh(rboxGeo(w, h, d, r), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function box(w, h, d, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function cyl(rTop, rBot, h, material, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export const MAT = {
  wall: std(0xb3aa9c, { rough: 0.95 }),
  wallBlue: std(0x1e3a9e, { rough: 0.9 }),
  ceilingWhite: std(0xf2ede4, { rough: 0.95 }),
  plaidLine: std(0x4b4b52, { rough: 0.8 }),
  cream: std(0xefe9dd, { rough: 0.55 }),
  black: std(0x1b1b1f, { rough: 0.6 }),
  blackMetal: std(0x232327, { rough: 0.45, metal: 0.6 }),
  charcoal: std(0x3a3a40, { rough: 0.9 }),
  graySofa: std(0x9aa0a4, { rough: 0.95 }),
  silver: std(0xc8ccd2, { rough: 0.35, metal: 0.8 }),
  white: std(0xf6f4ef, { rough: 0.6 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0xdfe9ea, roughness: 0.08, metalness: 0,
    transparent: true, opacity: 0.22, side: THREE.DoubleSide,
  }),
};
