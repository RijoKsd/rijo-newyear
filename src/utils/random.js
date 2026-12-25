/* rnd and rr always give the same sequence, so the city looks the same on every visit. R is different every time */

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (a, b) => a + rnd() * (b - a);
export const R = (a, b) => a + Math.random() * (b - a);
