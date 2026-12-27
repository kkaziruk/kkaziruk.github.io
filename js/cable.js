// Cape Town's moving parts: the cable cars passing each other on the mountain, and a clock that is right.
import * as T from '../lib/three.module.min.js';
import { dynMat, U } from './world.js';
import { Kit, box, tube } from './person.js';
const V = a => new T.Vector3(...a), cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);
// the tablecloth: one soft bank along the edge that keeps pouring over and thinning out as it falls
function cloth(E) {
  const L = E.length, prof = [[34, -2, 0], [22, 9, .10], [10, 13, .20], [0, 11, .30], [-12, 6, .40], [-21, -4, .52], [-28, -17, .66], [-33, -33, .82], [-38, -52, 1]], W = prof.length, p = [], u = [], ix = []; // back, up, how far along
  E.forEach(([x, y, z], i) => prof.forEach(([b, h, v]) => { p.push(x, y + h, z - b); u.push(i / (L - 1), v); })); for (let i = 0; i < L - 1; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j; ix.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { time: U.time }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float time; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); } float fb(vec2 p){ float a = 0., w = .5; for (int i = 0; i < 5; i++) { a += w * n(p); p = p * 2.03 + 7.1; w *= .5; } return a; }
    float thick(vec2 q){ float t = time * .035; vec2 p = vec2(q.x * 26. + .5 * n(vec2(q.x * 9., t)), q.y * 4.2 - t * 1.5); float tongue = smoothstep(.26, .72, n(vec2(q.x * 7. + 3., t * .25)) * .6 + fb(vec2(q.x * 24., q.y * 1.6 - t * .5)) * .4), reach = mix(.42, 1.05, tongue); return fb(p) + .42 - smoothstep(reach - .34, reach, q.y) * 1.1 - smoothstep(.16, .0, q.y) * .9; }
    void main(){ float ends = smoothstep(0., .07, u.x) * smoothstep(1., .93, u.x), d = thick(u) - (1. - ends), lit = clamp((d - thick(u + vec2(.006, -.035))) * 1.5 + .62, 0., 1.); float a = smoothstep(.34, .74, d); if (a < .01) discard; vec3 c = mix(vec3(.60, .69, .84), vec3(1.12, 1.04, .95), lit) * mix(.92, 1., 1. - u.y); gl_FragColor = vec4(c, a * mix(.97, .80, u.y)); }` })); m.frustumCulled = false; m.renderOrder = 3; return m; }
export function cableway(Z) {
  Z.g.add(cloth(Z.meta.spots.edge));
  const [a, b] = Z.meta.spots.cable.map(V), l = { value: new T.Vector4(.62, .60, .60, 1) }, o = { light: l, side: T.DoubleSide }, white = dynMat('#f0ebe0', o), red = dynMat('#c2412f', o), glass = dynMat('#48606c', { ...o, gloss: 1.4 }), iron = dynMat('#2b2d33', o);
  const side = new T.Vector3().subVectors(b, a).setY(0).normalize().cross(new T.Vector3(0, 1, 0)).multiplyScalar(5), sag = k => -10 * 4 * k * (1 - k), on = (k, s, v = new T.Vector3()) => v.lerpVectors(a, b, k).addScaledVector(side, s).setY(a.y + (b.y - a.y) * k + sag(k));
  const car = () => { const k = new Kit(); k.at(cyl(2.9, 2.7, 1.5), white, 0, -6.2, 0).at(cyl(2.8, 2.8, 1.5), glass, 0, -4.7, 0).at(cyl(2.5, 2.95, .8), red, 0, -3.55, 0).at(box(.3, 3.4, .3), iron, 0, -1.7, 0).at(box(.6, .5, 3), iron, 0, 0, 0); const g = k.build(); Z.g.add(g); return g; }, cars = [car(), car()];
  for (const s of [-1, 1]) { const k = new Kit(); k.add(tube(Array.from({ length: 13 }, (_, i) => on(i / 12, s)), .10, 40, 5), iron); Z.g.add(k.build()); }
  // the clock: four faces, all showing the hour it is there now
  const [x, , z] = Z.meta.spots.clock[0], hands = [[.42, .075], [.62, .05]].map(([L, w]) => [0, 1, 2, 3].map(i => { const k = new Kit(), g = new T.Group(); k.at(box(w, L, .02), iron, 0, L / 2 - .06, 0); const h = k.build(), r = 2.4 * Math.cos(Math.PI / 8) + .11; h.position.z = r; g.add(h); g.position.set(x, 10.15, z - 2.4); g.rotation.y = i * Math.PI / 2; Z.g.add(g); return h; }));
  const now = () => { const d = new Date(Date.now() + 72e5), m = d.getUTCMinutes() + d.getUTCSeconds() / 60, h = d.getUTCHours() % 12 + m / 60; for (const g of hands[0]) g.rotation.z = -h * Math.PI / 6; for (const g of hands[1]) g.rotation.z = -m * Math.PI / 30; }; now();
  let t = 20, n = 0; return dt => { t += dt; if ((n += dt) > 5) { n = 0; now(); } const c = (t / 75) % 2, e = c < 1 ? c : 2 - c, k = .02 + .96 * (e * e * (3 - 2 * e)); on(k, -1, cars[0].position); on(1 - k, 1, cars[1].position); };
}
