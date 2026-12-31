// Nancy's New York: the train with the window seat, and the blanket in Central Park.
import * as T from '../lib/three.module.min.js';
import { person, Kit } from './person.js';
import { dynMat } from './world.js';
const PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const NANCY = { skin: 3, body: 'slim', size: .975, hair: 'braids', fine: 1, fine_: 1, hairC: 0, head: 'none', face: 'none', pendant: 'heart', shoeC: 7, extra: 'hoops', chunk: 1, extraC: 0, emblem: 'none' };
const TRAIN = { ...NANCY, glasses: 'round', frame: '#b8955a', wire: 1, top: 'dress', straps: 1, bottom: 'skirt', dye: '#7f8a4c' }, PARK = { ...NANCY, drawn: 1, glasses: 'none', top: 'dress', straps: 1, long: 1, bottom: 'maxi', dye: '#34343c', dye2: '#34343c' };
const FLOOR = -30, Z0 = 46, Z1 = 62, SEAT = [-1.42, 53], MINE = [-.86, 53], AISLE = [-.10, 53.5], SIT = .50;
// what goes past the windows: sky, a far line of trees, a near one, and poles
const VIEW = { vertexShader: 'varying vec2 u; void main(){ u = vec2(position.x, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform float s, v; const float EYE = -.02, HI = 2.4;
  float h(float n){ return fract(sin(n * 91.7) * 4375.5); } float h2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h(i), h(i + 1.), f); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
  // a row of trees: each is a trunk and six clumps of leaves, lit from the upper left. x: light, y: cover, z: how much of it is trunk
  vec3 trees(vec2 p, float w, float g, float S, float seed, float px){ vec3 o = vec3(0.); float i0 = floor(p.x / w), lf = n2(p * 13. / S + seed) * .6 + n2(p * 31. / S) * .4;
    for (int k = -1; k <= 1; k++) { float i = i0 + float(k), r = h(i + seed), q = h(i * 1.7 + seed + 3.), t = S * (.55 + .6 * r), slim = q > .72 ? 1.7 : 1.; vec2 e = p - vec2((i + .5 + (q - .5) * .7) * w, g);
      float tr = smoothstep(px, -px, abs(e.x) - t * .035 * (1.4 - e.y / t)) * step(e.y, t * .75) * step(0., e.y); o = mix(o, vec3(.35 + .5 * step(e.x, 0.), 1., 1.), tr);
      for (int j = 0; j < 6; j++) { float J = float(j), a = h(i * 7. + J * 2.3 + seed), b = h(i * 5. + J * 3.1 + seed); vec2 c = t * vec2((a - .5) * .86, .50 + .16 * J * .8 + .12 * b), d = (e - c) * vec2(slim, 1.); float R = t * (.30 - .022 * J + .08 * b), l = length(d) / R, k2 = smoothstep(px / R, -px / R, l - 1. + (lf - .5) * .55); o = mix(o, vec3(clamp(.42 + .42 * dot(d / R, vec2(-.5, .85)) + (lf - .5) * .75, 0., 1.), 1., 0.), k2); } } return o; }
  void main(){ float x = u.x, y = u.y, px = fwidth(u.y) * 1.2, S = s * 1.6; vec3 sky = mix(vec3(.86, .92, .95), vec3(.36, .63, .90), smoothstep(-.2, 1.5, y)), c = sky;
    { vec2 q = vec2(x + S * .004, y * 2.6); float f = n2(q * .9) * .5 + n2(q * 2.1 + 4.) * .27 + n2(q * 4.7) * .15 + n2(q * 10.) * .08; float m = smoothstep(.50, .66, f - .10 * abs(y - .8)); c = mix(c, mix(vec3(.80, .85, .90), vec3(1., .985, .95), smoothstep(.48, .74, f + y * .1)), m * .92); }
    { float X = x + S * .010, a = .02 + .16 * n1(X * .55) + .05 * n1(X * 1.7), b = -.03 + .10 * n1(X * .9 + 8.) + .02 * n1(X * 6.); c = mix(c, vec3(.60, .73, .82), smoothstep(px, -px, y - a)); c = mix(c, vec3(.45, .61, .62), smoothstep(px, -px, y - b)); }
    if (y < EYE) { float Z = 3. * HI / max(.02, EYE - y), W = x * Z / 3. + S, aa = clamp(1. - Z / 90., 0., 1.); // the field, laid out on the ground so that it slides past as ground does
      float strip = floor(Z / 17. + .35 * n1(W * .012)), r = h(strip + floor(W / 160.) * 3.); vec3 A = mix(vec3(.30, .47, .15), vec3(.62, .60, .28), step(.55, r)); A = mix(A, vec3(.42, .55, .20), step(.82, r)); float rows = .5 + .5 * sin(Z * 5.2); A *= 1. - .20 * rows * smoothstep(34., 12., Z); A *= .82 + .36 * mix(.5, n2(vec2(W * .9, Z * 2.2)) * .6 + n2(vec2(W * 3.1, Z * 6.)) * .4, aa); c = mix(A, vec3(.55, .66, .60), smoothstep(20., 160., Z) * .7); }
    { vec3 t = trees(vec2(x + S * .043, y), .30, EYE - .10, .36, 11., px); c = mix(c, mix(mix(vec3(.17, .31, .20), vec3(.46, .60, .30), t.x), vec3(.52, .64, .62), .22), t.y); }
    { vec3 t = trees(vec2(x + S * .130, y), 1.75, EYE - .31, 1.02, 5., px); vec3 leaf = mix(vec3(.07, .17, .07), vec3(.50, .64, .20), t.x), bark = mix(vec3(.16, .11, .08), vec3(.50, .40, .29), t.x); float X = x + S * .130; c *= 1. - .35 * smoothstep(.05, 0., abs(y - EYE + .325)) * smoothstep(.35, .6, n1(X * 1.2)); c = mix(c, mix(leaf, bark, t.z), t.y); }
    { float X = x + S * .375, D = 17., f = fract(X / D), P = abs(f - .5) * D, w = .034 + .02 * v; float sag = .16 * (1. - pow(abs(f * 2. - 1.), 2.)); sag = .16 * (1. - 4. * pow(abs(fract(X / D + .5) - .5), 2.)); for (int k = 0; k < 2; k++) { float yy = 1.12 - .13 * float(k) - .16 + .16 - sag; c = mix(c, vec3(.16, .17, .19), .75 * smoothstep(.006 + px, .004, abs(y - yy))); }
      float hd = smoothstep(px + .008 * v, 0., y + .86 - .20 * n1(X * 1.4) - .09 * n2(vec2(X * 7., y * 9.))); c = mix(c, mix(vec3(.08, .17, .06), vec3(.40, .52, .17), n2(vec2(X * mix(16., 9., v), y * 22.)) * .65 + n2(vec2(X * 30., y * 40.)) * .25 + (y + .95) * .9), hd);
      c = mix(c, mix(vec3(.20, .15, .12), vec3(.46, .37, .29), smoothstep(.03, -.03, (f - .5) * D)), smoothstep(w, w * .55, P) * step(y, 1.22)); c = mix(c, vec3(.22, .17, .14), step(P, .36) * smoothstep(.02, .012, abs(y - 1.05))); }
    gl_FragColor = vec4(c * .95, 1.);
    #include <colorspace_fragment>
  }` };
const LAP = new T.Euler(), LQ = new T.Quaternion(); // hands down on the lap: palms turned under, one a little further along than the other
function inLap(p, k) { p.bones.arms.forEach(({ up, lo }, i) => { const q = i ? 1 : -1; up.quaternion.slerp(LQ.setFromEuler(LAP.set(.03 - .05 * i, 0, q * .03, 'XYZ')), k); lo.quaternion.slerp(LQ.setFromEuler(LAP.set(-1.50 + .05 * i, -q * 1.15, -q * (.46 - .06 * i), 'XZY')), k); }); }
export function central(Z, { calm } = {}) {
  const G = new T.Group(); Z.g.add(G); const uni = { s: { value: 0 }, v: { value: 1 } }, win = new T.ShaderMaterial({ ...VIEW, uniforms: uni, side: T.DoubleSide });
  for (const q of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(17.5, 3.6), win); m.position.set(q * 2.9, FLOOR + 1.45, (Z0 + Z1) / 2); m.rotation.y = -q * PI / 2; if (q < 0) m.scale.x = -1; G.add(m); }
  const spots = Z.meta.spots, B = spots.blanket[0], A = .42, U = [Math.cos(A), -Math.sin(A)], W = [-Math.sin(A), -Math.cos(A)], on = (u, v) => [B[0] + U[0] * u + W[0] * v, B[2] + U[1] * u + W[1] * v]; // along the blanket, and across it away from the path
  const phone = () => { const k = new Kit(), a = dynMat('#20232a', { gloss: .7 }), b = dynMat('#c9bfae', { gloss: .3 }); k.at(new T.BoxGeometry(.075, .15, .012), a).at(new T.BoxGeometry(.070, .145, .006), b, 0, 0, -.009); return k.build(); };
  const nT = person(TRAIN), nP = person(PARK); G.add(nT.root, nP.root); nT.root.position.set(SEAT[0], FLOOR + SIT, SEAT[1]);
  // lying on her back, head on the cushion: up the body is towards -U, her front is towards the sky
  { const up = new T.Vector3(-U[0], 0, -U[1]), fr = new T.Vector3(0, 1, 0), rt = new T.Vector3().crossVectors(up, fr), m = new T.Matrix4().makeBasis(rt, up, fr); nP.root.quaternion.setFromRotationMatrix(m); const p = on(.44, .10); nP.root.position.set(p[0], Z.height(p[0], p[1]) + .20, p[1]); }
  const ph = phone(); ph.position.set(0, .06, .37); nP.head.add(ph); const headP = new T.Vector3();
  let t = 0, kT = 0, kP = 0, sit = 0, was = null, hi = 0, hello = 0, spin = 0, v = 1;
  const look = (p, root, me, k, lim) => { const a = wrap(Math.atan2(me.x - root.position.x, me.z - root.position.z) - root.rotation.y); p.head.rotation.y = mix(p.head.rotation.y, cl(a, -lim, lim), k); p.eye(cl(a - p.head.rotation.y, -.5, .5), k); };
  const api = { G, here: null, look: null, lift: 0, swayZ: 0, train: false,
    tick(dt, me) { dt = Math.min(dt, .05); t += dt; const T_ = me.z > 30, seat = api.here === 'nancy' || api.here === 'blanket'; sit = ease(sit, seat ? 1 : 0, 3.2, dt); if (api.here !== was) { was = api.here; if (seat) sit = Math.max(sit, .02); }
      api.train = T_; nT.root.visible = T_; nP.root.visible = !T_;
      if (T_) { v = ease(v, me.z < 49.2 && !seat ? .12 : 1, .7, dt); uni.v.value = v; if (!calm) uni.s.value += dt * 13 * v; else uni.s.value += dt * 2 * v; api.swayZ = calm ? 0 : Math.sin(t * 1.7) * .0028 * v;
        const d = Math.hypot(me.x - SEAT[0], me.z - SEAT[1]), near = seat ? 1 : ss(5.2, 3.2, d) * (me.z > 52.4 ? 1 : .3); kT = ease(kT, near, 2.6, dt); if (!hi && d < 4.4) { hi = 1; hello = 1.8; } hello = Math.max(0, hello - dt);
        nT.animate(t, 0, 0); nT.sit(); const { arms, chest } = nT.bones; inLap(nT, 1); nT.bones.legs.forEach(({ thigh, shin }, i) => { thigh.rotation.z = i ? .015 : .075; thigh.rotation.y = .10; shin.rotation.x = 1.36 + (i ? .10 : -.06); });
        const out = 1 - kT; nT.head.rotation.y = mix(nT.head.rotation.y * .5, -1.05 + .12 * Math.sin(t * .5), out); nT.head.rotation.x += .03 * out; if (!seat) look(nT, nT.root, me, kT, 1.0); else nT.eye(0, 0);
        const L = seat || sit > .02 ? ss(.55, 1, sit) : 0; chest.rotation.z -= .10 * L; chest.rotation.x += .02 * L; nT.head.rotation.z = mix(nT.head.rotation.z, -.27, L); nT.head.rotation.y = mix(nT.head.rotation.y, .10 + .06 * Math.sin(t * .4), L); if (!calm) { const j = Math.sin(t * 5.1) * .004 * v; chest.rotation.z += j; nT.root.position.y = FLOOR + SIT + Math.abs(Math.sin(t * 4.3)) * .003 * v; }
        if (hello > 0 && L < .1) nT.wave(Math.sin(cl(hello / 1.8) * PI) ** .6 * .9, t);
      } else { api.swayZ = 0; const d = Math.hypot(me.x - B[0], me.z - B[2]); kP = ease(kP, seat ? 1 : ss(6.5, 4., d), 2.2, dt); if (d > 14) spin = 0; if (!spin && d < 5) { spin = 1; hello = 2.4; } hello = Math.max(0, hello - dt);
        nP.animate(t, 0, 0); const { arms, legs, chest } = nP.bones, low = ss(.35, 1, kP), l = .5 + .5 * Math.sin(t * .6); chest.rotation.set(.16 + .012 * Math.sin(t * 1.5), 0, 0); legs[0].thigh.rotation.set(-.13 - .02 * Math.sin(t * .7), 0, -.05); legs[0].shin.rotation.x = .12; legs[1].thigh.rotation.set(-.10, 0, .06); legs[1].shin.rotation.x = .10;
        for (const [i, w] of arms.entries()) { const q = i ? 1 : -1; w.up.rotation.set(mix(-1.46 - .06 * l, -.98, low * (i ? .9 : 1)), 0, q * mix(-.02, .02, low)); w.lo.rotation.x = mix(-1.18, -1.22, low); w.lo.rotation.z = -q * .34 * (1 - low); }
        ph.position.set(0, mix(.02, -.42, low), mix(.40, .27, low)); ph.rotation.x = mix(.10, -1.0, low);
        nP.root.updateWorldMatrix(true, false); headP.set(0, 1.4, 0).applyMatrix4(nP.root.matrixWorld); const q = new T.Vector3(me.x, me.y + (seat ? .8 : 1.35), me.z).sub(headP); nP.root.worldToLocal(q.add(nP.root.position)); // which way the visitor is, as she lies
        const a = cl(Math.atan2(q.x, q.z), -1.15, 1.15); nP.head.rotation.set(mix(.20, .30, low), a * low, 0); nP.eye(0, low);
        if (hello > 0) { const k = Math.sin(cl(hello / 2.4) * PI) ** .6 * low, { up, lo } = arms[1]; up.rotation.x = mix(up.rotation.x, -2.0, k); up.rotation.z = mix(up.rotation.z, .30, k); lo.rotation.x = mix(lo.rotation.x, -.4, k); lo.rotation.z = Math.sin(t * 8) * .3 * k; } } },
    pose(m, me) { if (sit < .02) { if (m.sat) { m.sat = false; m.stand(); } return; } const r = m.root, k = ss(0, .75, sit); m.sat = true; if (api.train) { r.position.set(mix(me.x, MINE[0], k), mix(me.y, FLOOR + SIT, k), mix(me.z, MINE[1], k)); r.rotation.y = me.h + wrap(0 - me.h) * k; }
      else { const p = on(-.30, .56); r.position.set(mix(me.x, p[0], k), mix(me.y, Z.height(p[0], p[1]) + .05, k), mix(me.z, p[1], k)); const h = Math.atan2(U[0] * .9 - W[0] * .42, U[1] * .9 - W[1] * .42); r.rotation.y = me.h + wrap(h - me.h) * k; }
      if (k > .5) { m.sit(); const e = ss(.5, 1, k), { arms, legs, chest } = m.bones; if (api.train) { inLap(m, e); m.head.rotation.z = mix(m.head.rotation.z, .10, e); m.head.rotation.y = mix(m.head.rotation.y, -.10, e); } else { legs.forEach(({ thigh, shin }, i) => { thigh.rotation.set(i ? -1.95 : -1.50, 0, (i ? 1 : -1) * .10); shin.rotation.x = i ? 1.15 : .12; }); chest.rotation.x = -.10; arms[0].up.rotation.set(.62, 0, -.30); arms[0].lo.rotation.x = -.1; arms[1].up.rotation.set(-.75, 0, .05); arms[1].lo.rotation.x = -.5; m.head.rotation.y = mix(m.head.rotation.y, -.5, e); m.head.rotation.x = .16 * e; } } },
    lock(me) { if (me.z > 30) { me.x = cl(me.x, -.34, .34); me.z = cl(me.z, Z0 + .8, 57.6); } return me; } };
  return api;
}
