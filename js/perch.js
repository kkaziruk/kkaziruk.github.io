// The sea wall in Mumbai. Sit down with everybody else, and the lamps come on round the bay, one after another.
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const AT = [2.90, -172.51], H = -2.02, TOP = .69, STAND = [3.96, -172.0];
export function perch(Z, { sound, calm } = {}) {
  const sets = [Z.far, Z.near].map(s => { const a = s.P.geometry.attributes.l, n = a.count, full = Array.from({ length: n }, (_, i) => a.array[i * 4 + 3]); return { a, n, full }; }), total = 7.5; let t = -1, on = false, k = 0, walk = 0, wide = 0, free = 0, told = 0;
  const light = () => { sets.forEach(({ a, n, full }, s) => { for (let i = 0; i < n; i++) { const at = s ? 1.2 + i * .5 : 1.0 + (n - 1 - i) / n * total, f = t < 0 ? 0 : ss(at, at + .5, t) * (1 + .9 * ss(at + .7, at + .15, t) * ss(at, at + .15, t)); a.array[i * 4 + 3] = full[i] * f; } a.needsUpdate = true; }); }; light();
  return { here: null, look: null, lift: 0, goal: null, swayZ: 0, say: null, press: 0, away: 0, get hold() { return on; },
    act: q => null, off(me) { if (k > .8) this.leave(me); }, leave() { on = false; },
    play(q, me) { if (q !== 'perch' || on) return; on = true; walk = 3; free = 0; me.up = 0; me.v = me.vx = me.vz = 0; return H + Math.PI - .30; },
    tick(dt, me) {
      if (t < 0 && (me.z < -203 && me.z > -400 || this.here)) t = 0; if (t >= 0 && t < total + 4) { t += dt * (calm ? 4 : 1); light(); }
      if (on) { me.v = 0; if (walk > 0) { walk -= dt; const dx = STAND[0] - me.x, dz = STAND[1] - me.z, L = Math.hypot(dx, dz); if (L < .12 || walk <= 0) { walk = 0; if (t < 0) t = 0; if (!told) told = .01; } else { const s = Math.min(4.6, .8 + L * 1.8), d = Math.min(L, s * dt); me.v = s; me.x += dx / L * d; me.z += dz / L * d; me.y = Z.height(me.x, me.z); me.h += wrap(Math.atan2(dx, dz) - me.h) * (1 - Math.exp(-dt * 9)); me.ph += s * dt * 2.35; } }
        else { me.h += wrap(H - me.h) * (1 - Math.exp(-dt * 7)); if (!this.press) free = 1; if (this.away || this.press && free && k > .9) this.leave(); } }
      const to = on && walk <= 0 ? 1 : 0; k += Math.sign(to - k) * Math.min(Math.abs(to - k), dt / .8); wide += (to - wide) * (1 - Math.exp(-dt * 1.3)); me.wide = wide > .002 ? wide : 0; if (told > 0 && told < 30) told += dt; this.say = told > 6 && told < 12 && on ? 'The lamps along this bay are called the Queen’s Necklace.' : null; this.look = to ? { yaw: H + Math.PI - .30, k: 2 } : null; },
    pose(m, me) { if (k <= .01) { if (m.sat) { m.sat = false; m.stand(); } return; } const e = ss(0, 1, k), r = m.root; m.sat = true; r.position.set(mix(me.x, AT[0], e), mix(me.y, TOP, ss(0, .7, k)) + .18 * Math.sin(e * Math.PI), mix(me.z, AT[1], e)); r.rotation.y = me.h + wrap(H - me.h) * e; if (k < .45) return; m.sit(); const { arms, legs, chest } = m.bones, s = Math.sin(me.t * 1.1); chest.rotation.x = -.06; arms.forEach(({ up, lo }, i) => { up.rotation.set(.34, 0, (i ? 1 : -1) * .26); lo.rotation.x = -.18; }); legs.forEach(({ shin }, i) => { shin.rotation.x += .16 * Math.sin(me.t * 1.5 + i * 2.4); }); m.head.rotation.x = -.05 + .02 * s; m.head.rotation.y = .28 * Math.sin(me.t * .33); },
    lock(me) { return me; } };
}
