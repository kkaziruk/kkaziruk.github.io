// The quad in October: two piles of leaves, and a door that has been left open on somebody else's evening.
import { leaves } from './leaves.js';
const DOOR = [1.15, -78.6];
const LINE = [[0, 'After three years beside that lake, I too have been transformed.'], [4.9, 'Allow me to reintroduce myself. My name is Zack.']]; // sound/steps.mp3, from Zack's own speech
export function quad(Z, o) {
  const pile = leaves(Z, o, [[3.05, -53.1, 1.4, .66], [-2.9, -60.6, 1.25, .58]]); let heard = false, voice = null, asked = false, t = -1, clap = false;
  const api = { here: null, look: null, lift: 0, goal: null, swayZ: 0, say: null, leave() { }, off() { }, lock: me => me, pose() { },
    tick(dt, me) { pile.tick(dt, me); const d = Math.hypot(me.x - DOOR[0], me.z - DOOR[1]); 
      if (!asked && d < 26) { asked = true; o.sound?.voice?.('sound/steps.mp3', { from: [DOOR[0], 3, DOOR[1]], near: 5 }).then(v => { voice = v; }); }
      if (!heard && voice && d < 9) { heard = true; t = 0; clap = false; voice.play(); }
      if (t >= 0) { t += dt; api.say = t < 8.3 ? LINE.findLast(([a]) => t >= a)[1] : null; if (t > 8.3 && !clap) { clap = true; o.sound?.hall?.(); } if (t > 14) t = -1; }
      if (d > 30) { heard = false; if (t >= 0) { voice?.stop(); t = -1; api.say = null; } } },
    away() { voice?.stop(); t = -1; api.say = null; } }; return api; }
