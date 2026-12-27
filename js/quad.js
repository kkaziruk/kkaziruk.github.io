// The quad in October: two piles of leaves, and a door that has been left open on somebody else's evening.
import { leaves } from './leaves.js';
const DOOR = [1.15, -78.6];
export function quad(Z, o) {
  const pile = leaves(Z, o, [[3.05, -53.1, 1.4, .66], [-2.9, -60.6, 1.25, .58]]); let heard = false;
  return { here: null, look: null, lift: 0, goal: null, swayZ: 0, say: null, leave() { }, off() { }, lock: me => me, pose() { },
    tick(dt, me) { pile.tick(dt, me); const d = Math.hypot(me.x - DOOR[0], me.z - DOOR[1]); if (!heard && d < 5.2) { heard = true; o.sound?.hall?.(); } if (d > 30) heard = false; } }; }
