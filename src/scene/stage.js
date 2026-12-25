/* The renderer, the scene and the camera */
import * as THREE from 'three';
import { $ } from '../utils/dom.js';

export const cv = $('c');
export const renderer = new THREE.WebGLRenderer({
  canvas: cv,
  antialias: false,
  powerPreference: 'high-performance',
});

renderer.autoClear = true;
renderer.setClearColor(0, 1);
const gl = renderer.getContext(),
  gl2 = renderer.capabilities.isWebGL2;
if (gl2)
  gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
export const scene = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(60, 1, 0.1, 1500);
export const SHORE = -128;
export const DIST = 150;

export { gl2 };
