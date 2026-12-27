// Cape Town's moving parts: the cable cars passing each other on the mountain, and a clock that is right.
import * as T from '../lib/three.module.min.js';
import { dynMat } from './world.js';
import { Kit, box, tube } from './person.js';
const V = a => new T.Vector3(...a), cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);
export function cableway(Z) {
  const [a, b] = Z.meta.spots.cable.map(V), l = { value: new T.Vector4(.62, .60, .60, 1) }, o = { light: l, side: T.DoubleSide }, white = dynMat('#f0ebe0', o), red = dynMat('#c2412f', o), glass = dynMat('#48606c', { ...o, gloss: 1.4 }), iron = dynMat('#2b2d33', o);
  const side = new T.Vector3().subVectors(b, a).setY(0).normalize().cross(new T.Vector3(0, 1, 0)).multiplyScalar(5), sag = k => -10 * 4 * k * (1 - k), on = (k, s, v = new T.Vector3()) => v.lerpVectors(a, b, k).addScaledVector(side, s).setY(a.y + (b.y - a.y) * k + sag(k));
  const car = () => { const k = new Kit(); k.at(cyl(2.9, 2.7, 1.5), white, 0, -6.2, 0).at(cyl(2.8, 2.8, 1.5), glass, 0, -4.7, 0).at(cyl(2.5, 2.95, .8), red, 0, -3.55, 0).at(box(.3, 3.4, .3), iron, 0, -1.7, 0).at(box(.6, .5, 3), iron, 0, 0, 0); const g = k.build(); Z.g.add(g); return g; }, cars = [car(), car()];
  for (const s of [-1, 1]) { const k = new Kit(); k.add(tube(Array.from({ length: 13 }, (_, i) => on(i / 12, s)), .10, 40, 5), iron); Z.g.add(k.build()); }
  // the clock: four faces, all showing the hour it is there now
  const [x, , z] = Z.meta.spots.clock[0], hands = [[.42, .075], [.62, .05]].map(([L, w]) => [0, 1, 2, 3].map(i => { const k = new Kit(), g = new T.Group(); k.at(box(w, L, .02), iron, 0, L / 2 - .06, 0); const h = k.build(), r = 2.4 * Math.cos(Math.PI / 8) + .11; h.position.z = r; g.add(h); g.position.set(x, 10.15, z - 2.4); g.rotation.y = i * Math.PI / 2; Z.g.add(g); return h; }));
  const now = () => { const d = new Date(Date.now() + 72e5), m = d.getUTCMinutes() + d.getUTCSeconds() / 60, h = d.getUTCHours() % 12 + m / 60; for (const g of hands[0]) g.rotation.z = -h * Math.PI / 6; for (const g of hands[1]) g.rotation.z = -m * Math.PI / 30; }; now();
  let t = 20, n = 0; return dt => { t += dt; if ((n += dt) > 5) { n = 0; now(); } const c = (t / 75) % 2, e = c < 1 ? c : 2 - c, k = .02 + .96 * (e * e * (3 - 2 * e)); on(k, -1, cars[0].position); on(1 - k, 1, cars[1].position); };
}
