// The day's papers: a Times and a Journal somebody has left on a bench, one bench in each city. Picking them up opens js/news.js.
import * as T from '../lib/three.module.min.js';
import { dynMat, fresh } from './world.js';
import { Kit, box, tube } from './person.js';
import { shadow } from './folk.js';
import { BENCH } from './places.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
// a folded paper, w across the fold: a printed top that has relaxed a little, and the edges of its pages below. u0 is its half of the picture
function folded(w, d, u0, seed) {
  const nx = 14, nz = 10, g = new T.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w, z = p.getZ(i) / d; p.setY(i, .020 + .006 * Math.sin(x * 5 + seed) * (z + .5) + .010 * Math.max(0, x + z - .55) - .004 * Math.exp(-((x * 26) ** 2))); uv.setX(i, u0 + uv.getX(i) * .5); }
  g.computeVertexNormals(); return g; }
export function papers(Z, n) {
  const b = BENCH[n]; if (!b) return; const [x, z, turn, wood, iron] = b, l = { value: new T.Vector4(.5, .5, .5, 1) }, g = new T.Group(), k = new Kit(), w = dynMat(wood, { light: l, gloss: .25 }), m = dynMat(iron, { light: l, gloss: .5 }); Z.lightAt(x, z, l.value);
  for (const s of [-.21, -.105, 0, .105, .21]) k.at(box(1.56, .034, .088), w, 0, .452 - (s < -.1 ? .008 : 0), s);
  for (const [y, q] of [[.62, -.285], [.735, -.315], [.85, -.345]]) k.at(box(1.56, .092, .030), w, 0, y, q, -.24);
  for (const s of [-.62, .62]) { k.add(tube([V(s, 0, .25), V(s, .22, .20), V(s, .425, .23)], .019, 12, 8), m).add(tube([V(s, 0, -.34), V(s, .22, -.25), V(s, .425, -.24), V(s, .64, -.305), V(s, .91, -.38)], .019, 18, 8), m).at(box(.036, .022, .50), m, s, .424, 0)
    .add(tube([V(s, .425, .23), V(s, .60, .25), V(s, .665, .20), V(s, .67, -.05), V(s, .665, -.30)], .016, 18, 8), m); }
  g.add(k.build());
  const t = new T.TextureLoader().load(fresh(`img/n/${n}-f.webp`)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const ink = dynMat('#ffffff', { map: t, light: l, gloss: 0, sheen: 0 }), edge = dynMat('#d9d2c0', { light: l, gloss: 0 });
  [[-.13, .000, .02, .10, 0], [.20, .021, .035, -.24, .5]].forEach(([px, py, pz, a, u], i) => { const o = new T.Group(), e = new T.Mesh(box(.408, .018, .346), edge); e.position.y = .009; o.add(new T.Mesh(folded(.412, .350, u, i * 2 + 1), ink), e); o.position.set(px, .470 + py, pz); o.rotation.set(i ? .035 : 0, a, i ? -.05 : 0); g.add(o); });
  const s = shadow(); s.scale.set(1.35, 1, .8); s.position.y = .012; g.add(s); g.position.set(x, Z.height(x, z), z); g.rotation.y = turn; Z.g.add(g);
  const c = Math.cos(turn), q = -Math.sin(turn); (Z.stops ??= []).push(...[-.5, 0, .5].map(d => [x + c * d, z + q * d, .34])); }
