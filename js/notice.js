// How the world says a thing can be touched: as you come up to it the sun crosses it once, it stirs, and the runner looks over.
import { U } from './world.js';
const HERE = new Set(['joburg', 'mumbai', 'guna', 'panama', 'cape', 'dome', 'home', 'ny', 'central', 'sf', 'palace', 'dc']), LONG = 1.5, AGAIN = 11, REST = 25, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function makeNotice({ places, spot, man, still, stir, taught }) {
  let on = null, t = 9, look = 0, here = null; const seen = new Map(), g = U.glint.value, k = U.sweep.value;
  const start = (q, c) => { on = q; t = 0; seen.set(q.id, U.time.value); g.set(c[0], c[1], c[2], clamp((q.r ?? .5) * 1.25, .6, 4.6)); stir(q); taught(); };
  return { get on() { return on; }, tick(dt, zone, me, near, quiet) { const now = U.time.value; t += dt; if (zone !== here) { here = zone; on = null; t = 9; k.y = 0; }
      if (!HERE.has(zone.name) || quiet) { k.y = 0; look = 0; man.regard(null); if (!HERE.has(zone.name)) on = null; return; }
      // what is close, and ahead: the nearest thing that hasn't caught the light yet comes first
      let best = null, bd = 1e9, face = null, fd = 1e9; for (const q of places) { if (q.zone !== zone.name || q.menu) continue; const c = spot(q); if (!c) continue; const dx = c[0] - me.x, dz = c[2] - me.z, D = Math.hypot(dx, dz) - (q.r ?? .5), R = clamp((q.reach ?? 3) + 3, 7.5, 10.5); if (D > R) continue;
        const a = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - me.h), Math.cos(Math.atan2(dx, dz) - me.h))); if (a > 1.75) continue; if (D < fd) { fd = D; face = [dx, c[1] - me.y - 1.35, dz]; }
        const ago = now - (seen.get(q.id) ?? -1e9); if (ago > (q === near ? AGAIN : REST) && D < bd) { bd = D; best = [q, c]; } }
      if (best && t > LONG + .5) start(...best);
      if (still()) { k.x = .5; k.y = 0; } else { const u = clamp(t / LONG, 0, 1); k.x = u; k.y = Math.sin(Math.PI * u) ** .7; }
      look += ((face ? 1 : 0) - look) * (1 - Math.exp(-dt * 4)); if (face && me.v < 3.2) { const yaw = Math.atan2(Math.sin(Math.atan2(face[0], face[2]) - me.h), Math.cos(Math.atan2(face[0], face[2]) - me.h)); man.regard(clamp(yaw, -1.05, 1.05) * look, clamp(-Math.atan2(face[1], Math.max(.8, Math.hypot(face[0], face[2]))), -.45, .5) * look); } else man.regard(null); } };
}
