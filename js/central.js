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
  fragmentShader: `varying vec2 u; uniform float s, v; float h(float n){ return fract(sin(n * 91.7) * 4375.5); } float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h(i), h(i + 1.), f); }
  void main(){ float x = u.x, y = u.y; vec3 c = mix(vec3(.80, .90, .97), vec3(.47, .72, .95), smoothstep(-.4, 1.3, y)); float cl = n1((x + s * .02) * .7 + 3.) * .6 + n1((x + s * .02) * 1.9) * .4; c = mix(c, vec3(1.), smoothstep(.52, .66, cl - abs(y - .62) * .55));
    float a = -.02 + .09 * n1((x + s * .07) * .8) + .07 * n1((x + s * .07) * 4.3); c = mix(c, vec3(.46, .64, .52), smoothstep(.02, -.02, y - a));
    float X = x + s * .30, b = -.16 + .24 * n1(X * .6 + 7.) + .13 * n1(X * 3.1); float k = n1(X * 5.) * .5 + n1(X * 2.3 + y * 6.) * .5; c = mix(c, mix(vec3(.14, .30, .10), vec3(.36, .54, .16), k), smoothstep(.02, -.02, y - b));
    float Y = x + s; float g = -.46 + .10 * n1(Y * .5); float r = mix(n1(Y * 3.), .5, clamp(v, 0., 1.) * .7); c = mix(c, mix(vec3(.24, .40, .12), vec3(.52, .60, .26), r), smoothstep(.03, -.03, y - g));
    float w = .05 + .10 * v, p = abs(fract(Y / 11.) * 11. - 5.5); c = mix(c, vec3(.27, .27, .28), smoothstep(w, w * .2, p) * mix(1., .55, v)); gl_FragColor = vec4(c * .92, 1.);
    #include <colorspace_fragment>
  }` };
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
        nT.animate(t, 0, 0); nT.sit(); const { arms, chest } = nT.bones; arms[0].up.rotation.set(-.50, 0, -.02); arms[0].lo.rotation.x = -1.05; arms[1].up.rotation.set(-.50, 0, .02); arms[1].lo.rotation.x = -1.05; arms[0].lo.rotation.z = .42; arms[1].lo.rotation.z = -.42; nT.bones.legs.forEach(({ thigh, shin }, i) => { thigh.rotation.z = i ? .015 : .075; thigh.rotation.y = .10; shin.rotation.x = 1.36 + (i ? .10 : -.06); });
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
      if (k > .5) { m.sit(); const e = ss(.5, 1, k), { arms, legs, chest } = m.bones; if (api.train) { arms[0].lo.rotation.z = .35 * e; arms[1].lo.rotation.z = -.35 * e; m.head.rotation.z = mix(m.head.rotation.z, .10, e); m.head.rotation.y = mix(m.head.rotation.y, -.10, e); } else { legs.forEach(({ thigh, shin }, i) => { thigh.rotation.set(i ? -1.95 : -1.50, 0, (i ? 1 : -1) * .10); shin.rotation.x = i ? 1.15 : .12; }); chest.rotation.x = -.10; arms[0].up.rotation.set(.62, 0, -.30); arms[0].lo.rotation.x = -.1; arms[1].up.rotation.set(-.75, 0, .05); arms[1].lo.rotation.x = -.5; m.head.rotation.y = mix(m.head.rotation.y, -.5, e); m.head.rotation.x = .16 * e; } } },
    lock(me) { if (me.z > 30) { me.x = cl(me.x, -.34, .34); me.z = cl(me.z, Z0 + .8, 57.6); } return me; } };
  return api;
}
