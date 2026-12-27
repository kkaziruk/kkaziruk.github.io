// A drum somebody has left by the bandstand. Keep a beat going and the plaza joins in, in time with you.
import * as T from '../lib/three.module.min.js';
import { dynMat } from './world.js';
import { Kit } from './person.js';
import { shadow } from './folk.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), AT = [-2.45, -98.75], STAND = [-2.28, -98.06], FACE = Math.PI + .24, YAW = 1.02;
export function drum(Z, { sound, touch } = {}) {
  const l = { value: new T.Vector4(.6, .6, .6, 1) }, o = { light: l }, k = new Kit(), wood = dynMat('#b4472c', { ...o, gloss: .5 }), band = dynMat('#d9a441', { ...o, gloss: .8 }), skin = dynMat('#ead9b6', { ...o, gloss: .2 }), rope = dynMat('#f0e6cd', o); Z.lightAt(...AT, l.value);
  const prof = [[.15, 0], [.17, .02], [.205, .22], [.215, .40], [.20, .58], [.185, .70]].map(p => new T.Vector2(...p)); k.add(new T.LatheGeometry(prof, 32), wood); for (const [y, r] of [[.05, .178], [.66, .192]]) k.at(new T.TorusGeometry(r, .011, 8, 40), band, 0, y, 0, Math.PI / 2); k.at(new T.TorusGeometry(.186, .013, 8, 40), rope, 0, .705, 0, Math.PI / 2);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = i % 2 ? .10 : -.10, p = new T.Vector3(Math.sin(a) * .197, .66, Math.cos(a) * .197), q = new T.Vector3(Math.sin(a + s * 3) * .209, .22, Math.cos(a + s * 3) * .209), g = new T.CylinderGeometry(.005, .005, p.distanceTo(q), 5); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), p.clone().sub(q).normalize())); k.at(g, rope, ...p.clone().add(q).multiplyScalar(.5).toArray()); }
  const root = k.build(), y0 = Z.height(...AT), top = new T.Mesh(new T.CylinderGeometry(.184, .184, .012, 36), skin), sh = shadow(); top.position.y = .708; root.add(top); root.position.set(AT[0], y0, AT[1]); sh.scale.setScalar(.62); sh.position.set(AT[0], y0 + .02, AT[1]); Z.g.add(root, sh);
  let on = false, walk = 0, was = 0, t = 0, last = -9, run = 0, side = 0, n = 0, wide = 0, grace = 0; const hit = [9, 9]; Z.beat = 0; Z.phase = 0;
  const strike = () => { const gap = t - last; if (gap < .09) return; run = gap > .16 && gap < 1.15 ? run + 1 : 1; last = t; n++; side = 1 - side; hit[side] = 0; sound?.drum?.(side, cl(run / 8)); };
  return { here: null, look: null, lift: 0, goal: null, swayZ: 0, say: null, press: 0, away: 0, get hold() { return on; }, off() { }, leave() { on = false; }, aim(d) { if (d && !this.space && on && walk <= 0) strike(); this.space = d; },
    play(q, me) { if (q !== 'drum' || on) return; on = true; walk = 3; grace = 1; me.up = 0; return YAW; },
    tick(dt, me) { t += dt; hit[0] += dt; hit[1] += dt; top.position.y = .708 - .010 * Math.exp(-Math.min(...hit) * 14); if (t - last > 1.4) run = 0; Z.beat += ((run >= 4 ? 1 : 0) - Z.beat) * (1 - Math.exp(-dt * 2)); if (Z.beat < .01) Z.beat = 0; Z.phase += (n * Math.PI - Z.phase) * (1 - Math.exp(-dt * 11));
      if (on) { me.v = 0; if (this.away && walk <= 0) this.leave(); if (walk > 0) { walk -= dt; const dx = STAND[0] - me.x, dz = STAND[1] - me.z, L = Math.hypot(dx, dz); if (L < .1 || walk <= 0) { walk = 0; } else { const s = Math.min(4.6, .8 + L * 1.8), d = Math.min(L, s * dt); me.v = s; me.x += dx / L * d; me.z += dz / L * d; me.y = Z.height(me.x, me.z); me.h += wrap(Math.atan2(dx, dz) - me.h) * (1 - Math.exp(-dt * 9)); me.ph += s * dt * 2.35; } }
        else { me.h += wrap(FACE - me.h) * (1 - Math.exp(-dt * 8)); if (!this.press) grace = 0; else if (!was && !grace) strike(); was = this.press; } }
      const near = Math.hypot(me.x - AT[0], me.z - AT[1]); if (!on && near < .42 && near > .01) { const u = (.42 - near) / near; me.x += (me.x - AT[0]) * u; me.z += (me.z - AT[1]) * u; }
      wide += ((on && walk <= 0 ? 1 : 0) - wide) * (1 - Math.exp(-dt * 1.6)); me.wide = wide > .002 ? wide : 0; this.look = on && walk <= 0 ? { yaw: YAW, k: 2 } : null; this.say = on && walk <= 0 && n < 4 ? touch ? 'Tap a beat. Swipe to walk off.' : 'Tap Space. Keep it going.' : null; },
    pose(m, me) { if (!on || walk > 0) return; const { arms, chest } = m.bones; chest.rotation.x = .20; chest.rotation.y = .06 * Math.sin(Z.phase); arms.forEach(({ up, lo }, i) => { const e = Math.exp(-hit[i] * 13), r = 1 - Math.exp(-hit[i] * 9); up.rotation.set(-.50 - .28 * r + .10 * e, 0, (i ? 1 : -1) * -.12); lo.rotation.x = -.62 - .42 * r + .34 * e; }); m.head.rotation.x = .16 + .07 * Math.abs(Math.sin(Z.phase)); m.root.position.y -= .02 * Z.beat * Math.abs(Math.sin(Z.phase)); },
    lock(me) { return me; } };
}
