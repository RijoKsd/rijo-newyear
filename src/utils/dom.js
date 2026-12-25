/* Short helpers for the page */

export const $ = (id) => document.getElementById(id);
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const body = document.body;
export const phone = Math.min(innerWidth, innerHeight) < 560;
