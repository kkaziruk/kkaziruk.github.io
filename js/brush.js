// The painted houses. They start out the colour of old plaster. Take the brush and one of them goes blue, and then the neighbours copy you.
import * as T from '../lib/three.module.min.js';
import { U, dynMat } from './world.js';
import { Kit } from './person.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), SPOT = [-14.9, -337.5];
export function brush(Z, { sound, calm, touch } = {}) {
  let t = U.row.value > 0 ? U.row.value : -1, mine = 0, walk = 0, arm = 0, lap = 0, wide = 0, done = t > 20; const tool = new Kit();
  tool.at(new T.CylinderGeometry(.013, .013, .30, 8), dynMat('#a5764a'), 0, -.40, 0).at(new T.BoxGeometry(.15, .11, .035), dynMat('#4f86bd'), 0, -.59, 0).at(new T.BoxGeometry(.155, .04, .04), dynMat('#b9bcc2', { gloss: .7 }), 0, -.53, 0); const b = tool.build(); let held = null;
  const api = { here: null, look: null, lift: 0, goal: null, swayZ: 0, say: null, press: 0, get hold() { return walk > 0 || arm > 0; }, off() { if (t > 1) { arm = 0; } },
    act: q => q.toy === 'brush' && t >= 0 ? 'Look at the row' : null,
    play(k, me) { if (k !== 'brush' || t >= 0) return; walk = 4; me.up = 0; return 0; },
    tick(dt, me) {
      if (walk > 0) { walk -= dt; const dx = SPOT[0] - me.x, dz = SPOT[1] - me.z, D = Math.hypot(dx, dz); if (D < .25 || walk <= 0) { walk = 0; me.v = 0; arm = 4.4; t = 0; mine = 1; } else { const v = Math.min(5, 1.2 + D * 1.6); me.v = v; me.x += dx / D * Math.min(D, v * dt); me.z += dz / D * Math.min(D, v * dt); me.y = Z.height(me.x, me.z); me.h += wrap(Math.atan2(dx, dz) - me.h) * (1 - Math.exp(-dt * 9)); me.ph += v * dt * 2.35; } }
      if (arm > 0) { arm -= dt; me.v = 0; me.h += wrap(Math.PI - .12 - me.h) * (1 - Math.exp(-dt * 7)); lap -= dt; if (lap < 0) { lap = .52; sound?.brush?.(); } }
      if (t < 0 && api.here === 'row') t = 4.4; // the card is about the neighbours, so the first house is already blue
      if (t < 0 && me.x < -27 && me.z < -318) t = 0; // walk on by and the painter gets on with it alone
      if (t >= 0 && t < 40) { t += dt * (calm ? 3 : 1); if (!done && t > 5.4) { done = true; } } U.row.value = t;
      wide += ((arm > 0 && t > .3 || mine && t > 0 && t < 13 && me.v < .5 ? 1 : 0) - wide) * (1 - Math.exp(-dt * 1.4)); me.wide = wide > .002 ? wide : 0;
      api.look = arm > 0 ? { yaw: 0, k: 2.5 } : null; api.say = mine && t > 5 && t < 17 ? 'In 1963 an artist called Butch Kardum did this to his house. The neighbours complained at first. Later they painted theirs too.' : null; },
    pose(m, me) { const on = arm > 0 && walk <= 0; if (on && !held) { held = m.bones.arms[0].lo; held.add(b); } else if (!on && held) { held.remove(b); held = null; } if (!on) return;
      const s = Math.sin((4.4 - arm) * 6.1), { arms, chest } = m.bones; arms[0].up.rotation.set(-2.0 - .45 * s, 0, -.10); arms[0].lo.rotation.x = -.55 + .32 * s; m.head.rotation.set(-.30 - .10 * s, 0, 0); chest.rotation.y = .10 * s; },
    lock(me) { return me; } };
  return api;
}
