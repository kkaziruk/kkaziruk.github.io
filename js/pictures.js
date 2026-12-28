// Two of Zack's own pictures, framed on the white wall beside the square in Cape Town. One of them moves.
import * as T from '../lib/three.module.min.js';
import { dynMat, fresh } from './world.js';
import { Kit, box, tube } from './person.js';
const X = -18.98, V = (x, y, z) => new T.Vector3(x, y, z);
export function pictures(Z) {
  const light = { value: new T.Vector4(.6, .58, .56, 1) }, flat = { value: new T.Vector4(.58, .58, .60, 0) }, wood = dynMat('#5b3a26', { light, gloss: .25 }), mat = dynMat('#efe7d6', { light, gloss: .02 }), iron = dynMat('#24262a', { light, gloss: .5 }), root = new T.Group();
  const frame = (z, w, h, src, play) => { const g = new T.Group(), k = new Kit(), m = .13, b = .11, W = w + m * 2, H = h + m * 2; k.at(box(W, H, .05), mat, 0, 0, .035); for (const s of [-1, 1]) k.at(box(b, H + b * 2, .13), wood, s * (W + b) / 2, 0, .065).at(box(W, b, .13), wood, 0, s * (H + b) / 2, .065);
    k.add(tube([V(0, H / 2 + .10, .02), V(0, H / 2 + .34, .10), V(0, H / 2 + .36, .34)], .018, 14, 8), iron).at(new T.CylinderGeometry(.035, .035, Math.min(1.3, w * .6), 14), iron, 0, H / 2 + .34, .37, 0, 0, Math.PI / 2); g.add(k.build());
    const t = new T.TextureLoader().load(fresh(src)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const p = new T.Mesh(new T.PlaneGeometry(w, h), dynMat('#ffffff', { map: t, light: flat, gloss: 0, sheen: 0 })); p.position.z = .068; g.add(p);
    if (play) { const tri = new T.Shape(); tri.moveTo(-.12, .16); tri.lineTo(.18, 0); tri.lineTo(-.12, -.16); const c = new T.Mesh(new T.CircleGeometry(.32, 40), new T.MeshBasicMaterial({ color: '#0b1116', transparent: true, opacity: .75 })), q = new T.Mesh(new T.ShapeGeometry(tri), new T.MeshBasicMaterial({ color: '#fff4dc' })); c.position.set(0, -h * .30, .075); q.position.set(0, -h * .30, .082); g.add(c, q); }
    g.position.set(X, 2.45, z); g.rotation.y = Math.PI / 2; root.add(g); };
  frame(-37.2, 4.35, 4.35 * 853 / 1280, 'img/p/sizwe.webp'); frame(-32.7, 1.72, 1.72 * 16 / 9, 'img/p/tafara.webp', true); Z.g.add(root); return root; }
