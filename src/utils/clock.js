/* Which year is being welcomed */

/* the year being welcomed. Add ?midnight to the address to see the last 40 seconds of the year */
let shift = 0;
export const now = () => new Date(Date.now() + shift);
export const newYear = () => {
  const n = now();
  return n.getMonth() === 0 ? n.getFullYear() : n.getFullYear() + 1;
};

if (/[?&]midnight/.test(location.search))
  shift = new Date(new Date().getFullYear() + 1, 0, 1) - Date.now() - 40000;
