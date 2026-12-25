/* Colours, vectors and textures drawn on a canvas */
import * as THREE from 'three';

export const C = (hex, k = 1) => new THREE.Color(hex).convertSRGBToLinear().multiplyScalar(k);
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const tex = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 8;
  return t;
};

export const TV = v3();
export const TV2 = v3();
