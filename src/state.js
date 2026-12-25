/* Values that more than one file changes */
import { phone } from './utils/dom.js';

export const state = {
  /* the link */
  toName: '',
  byName: '',
  theirWish: '',
  onNames: () => {}, // runs when the names change
  onMidnight: () => {}, // runs when the new year begins

  /* the rocket */
  holding: false, // a finger is on the fuse
  fuse: 0, // how much has burned, 0 to 1
  ready: false, // burned down: let go now
  sinceLaunch: -1, // seconds since the launch, or -1 on the pier
  opened: false, // the first show is over

  /* the show */
  time: 0, // seconds since the page opened
  words: [], // waiting to be written in the sky
  show: [], // things to do later: [seconds, what]
  idle: 0, // above 0, the sky sends up a firework by itself
  quietFor: 0, // keeps the text hidden during the finale
  penWait: 0, // pause before a drawing breaks into sparks
  lanternAge: -1, // seconds since the wish lantern rose, or -1
  wishCount: 0,

  /* the camera and the picture */
  yaw: 0,
  cameraShake: 0,
  pixelRatio: Math.min(devicePixelRatio || 1, phone ? 2 : 1.75), // goes down on a slow phone
};
