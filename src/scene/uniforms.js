/* Values shared by many shaders */
import * as THREE from 'three';
import { v3 } from '../utils/three.js';

export const uTime = { value: 0 },
  uPx = { value: 800 },
  uLit = { value: 0 },
  uAll = { value: 1 };
export const NF = 5,
  uF = { value: Array.from({ length: NF }, () => new THREE.Vector4(0, 1, 0, 0)) },
  uFc = {
    value: Array.from({ length: NF }, () => v3(0, 0, 0)),
  }; /* where the last few bursts are, and their colours */
export const ADD = {
  blending: THREE.CustomBlending,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
  transparent: true,
  depthWrite: false,
};
