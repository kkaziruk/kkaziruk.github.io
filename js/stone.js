// The carved chess set. Each piece was sculpted finely, then its bumps, hollows, thin places and worn edges were kept in one picture for a light shape to wear.
// Under the squares there is a chip, wire across wire. Come near and the squares lift to show it.
import * as T from '../lib/three.module.min.js';
import { HAZE, SHADE, U, unpack, tex, fresh } from './world.js';
const SQ = .98, A = .16, KINDS = 'prnbqk', smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const PLACE = `attribute vec3 ip; attribute vec4 iq, inf; vec3 rot(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }`;
const VS = `${PLACE} varying vec3 vW, vP; varying vec2 vU; varying vec4 vI, vQ; void main(){ vP = position; vU = uv; vI = inf; vQ = iq; vW = ip + rot(iq, position); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FS = `varying vec3 vW, vP; varying vec2 vU; varying vec4 vI, vQ; uniform sampler2D tN, tM, tC; uniform vec4 ember; uniform vec3 sunC, amb, shadeC; uniform float top; ${HAZE} ${SHADE}
  vec3 rot(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  vec3 env(vec3 r, float ro){ vec3 up = hazeCol(normalize(vec3(r.x, max(r.y, .02), r.z))), gd = vec3(.10, .13, .05) + hzS * .05; return mix(gd, up, smoothstep(-.25 - ro, .12 + ro, r.y)); }
  void main(){ vec3 n = texture2D(tN, vU).xyz * 2. - 1.; vec3 N = normalize(rot(vQ, vec3(n.x, n.z, -n.y))), V = normalize(cameraPosition - vW), m = texture2D(tM, vU).rgb, k = texture2D(tC, vU).rgb; float ao = m.r, thin = 1. - m.g, edge = m.b, dark = vI.x, up = max(vP.y, 0.), dim = 1. - .93 * gloom;
    vec3 al, sss; float ro, tr;
    #if SLAB
      al = (BRICK == 1 ? mix(vec3(.64, .47, .235), vec3(.066, .080, .102), dark) : mix(vec3(.62, .54, .42), vec3(.046, .082, .078), dark)) * vI.y * (.82 + .36 * k.b); al = mix(al, al * 1.5 + .02, edge * .55); al = mix(al, al * 1.25 + .015, k.g * .7); al *= 1. - .55 * k.r; ro = mix(.55, .34, dark); ao *= 1. - .62 * vI.w * smoothstep(.43, .27, length(vP.xz)) * step(0., vP.y); sss = vec3(0.); tr = 0.;
    #else
      vec3 wh = mix(vec3(.80, .715, .575), vec3(.70, .56, .38), smoothstep(.45, .8, k.b)); wh = mix(wh, vec3(.50, .30, .14), k.r * .55); vec3 bl = mix(vec3(.013, .030, .027), vec3(.030, .066, .054), smoothstep(.35, .8, k.b)); bl = mix(bl, vec3(.24, .34, .27), k.r * .50);
      if (BRICK == 1) { wh = mix(vec3(.80, .70, .53), vec3(.62, .48, .29), k.r * .6 + smoothstep(.45, .8, k.b) * .3); bl = mix(vec3(.036, .046, .060), vec3(.085, .105, .130), smoothstep(.35, .8, k.b) * .6 + k.r * .3); } al = mix(wh, bl, dark) * vI.y; if (BRICK == 1 && vI.w > .5) al = vec3(.86, .47, .085) * vI.y; al = mix(al, al * mix(1.12, 2.2, dark) + .01, k.g * .8); al = mix(al, al * mix(1.10, 1.9, dark), edge * .5); al *= mix(1., .72, smoothstep(.10, .0, up) * (1. - .5 * edge)); ro = mix(.30, .16, dark) + k.g * .3; sss = mix(vec3(1., .70, .34), vec3(.10, .55, .36) * .35, dark); tr = BRICK == 1 ? .35 : 1.; if (BRICK == 1) { ro += .22; if (vI.w > .5) { ro = .24; tr = 0.; sss = vec3(0.); } }
    #endif
    float nl = dot(N, sun), sh = shade(vW + N * .03, N, 1.) * dim;
    vec3 sN = normalize(vec3(sun.x, .25, sun.z)), sky = mix(vec3(.20, .27, .42), hzB * .9, .4) * (.50 + .50 * N.y) * .80 + hzA * .42 * pow(max(dot(N, sN) * .5 + .5, 0.), 3.) + vec3(.10, .11, .03) * max(-N.y, 0.); sky = mix(sky, sky * vec3(.82, .95, 1.22), .5 * (1. - max(dot(N, sN), 0.))) * mix(1., .55, gloom) + flash;
    float wrap = smoothstep(-.35 * tr, 1., nl); vec3 dif = mix(vec3(max(nl, 0.)), wrap * wrap * mix(vec3(1.), sss, .35 * (1. - smoothstep(0., .5, nl))), tr), col = al * (sky * (ao * .85 + .15 * ao * ao) + sunC * dif * sh);
    #if !SLAB
      float bk = pow(max(dot(-V, sun), 0.), 2.) * (.35 + .65 * thin) + .10 * thin; col += al * sss * sunC * bk * (.35 + .65 * sh) * dim * smoothstep(.5, -.6, nl) * .60; // the sun coming through the stone
    #endif
    vec3 R = reflect(-V, N), Hv = normalize(V + sun); float nv = max(dot(N, V), 0.), F = .04 + .96 * pow(1. - nv, 5.) * (1. - ro), a2 = pow(ro, 4.) + 1e-4, nh = max(dot(N, Hv), 0.), D = a2 / (3.1416 * pow(nh * nh * (a2 - 1.) + 1., 2.));
    #if SLAB
      F = min(F, mix(.20, .028, dark)); // worn stone: a low sky must not wash the dark squares out
    #endif
    vec3 Fc = vec3(F);
    #if !SLAB && BRICK
      if (vI.w > .5) { col *= .50; Fc = mix(vec3(1., .50, .10), vec3(1., .85, .6), pow(1. - nv, 5.)) * .80; }
    #endif
    col += env(R, ro) * Fc * ao * (1. - ro * .5) + sunC * min(D * .06, 6.) * max(nl, 0.) * sh;
    vec3 am = vec3(2.7, 1.28, .30); float g = vI.z; // the light from below
    #if SLAB
      vec3 e = vec3(ember.x, top - .30, ember.z) - vW; float dn = max(dot(N, normalize(vec3(e.x * .35, -1., e.z * .35))), 0.); col += (al + .05) * am * dn * g * 1.1 * ao; col += (al + .03) * am * g * .55 * smoothstep(.45, .485, max(abs(vP.x), abs(vP.z))) * smoothstep(.05, -.05, vP.y);
    #else
      col += al * vec3(1.55, .84, .30) * mix(1., .55, dark) * g * exp(-up * 3.6) * mix(.35, 1., thin) * (.30 + .70 * smoothstep(.45, -.75, N.y)) * ao; vec3 L2 = normalize(vec3(ember.x - vW.x, -.55, ember.z - vW.z)); vec2 q = ember.xz - vW.xz; col += al * vec3(2.4, 1.36, .44) * ember.w * max(dot(N, L2) * .7 + .3, 0.) * exp(-dot(q, q) / 4.5) * exp(-up * 1.5) * .20 * ao;
    #endif
    col += al * hot.w * .35 * vec3(1., .86, .6) * smoothstep(1.5, .3, distance(vW, hot.xyz));
    gl_FragColor = vec4(max(haze(col, cameraPosition, vW), 0.), .015); }`.replace('uniform float top;', 'uniform float top; uniform vec4 hot;');
// a chip as it is built: wires in layers, each running across the one below
const BED = `varying vec3 vW, vP; uniform float time, open; uniform vec4 ember; uniform vec3 sunC; ${HAZE} ${SHADE} float h(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
  void main(){ vec3 d = normalize(vW - cameraPosition); float c = cos(${A}), s = sin(${A}); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); vec3 col = vec3(0.); float seen = 1.; vec2 ed = vW.xz - ember.xz; float r2 = dot(ed, ed), glow = open * exp(-r2 / 9.);
    for (int i = 0; i < 4; i++) { float fi = float(i), dep = .02 + fi * .045, k = dep / max(-d.y, .12); vec2 p = vP.xz + d.xz * k; if (max(abs(p.x), abs(p.y)) > 4.0) { col += seen * vec3(.10, .035, .008); seen = 0.; break; }
      vec2 q = mod(fi, 2.) < .5 ? p.xy : p.yx; float pitch = mix(.235, .034, sqrt(fi / 3.)), w = q.x / pitch, id = floor(w), f = abs(fract(w) - .5), fw = fwidth(w), seg = q.y / (pitch * mix(9., 22., h(vec2(id, fi)))) + h(vec2(id, fi + 9.)) * 9., sid = floor(seg), on = step(mix(.66, .50, fi / 3.) + .34 * step(.5, h(floor(p * .9 + fi * 3.7))), h(vec2(id * 1.7 + fi, sid))), e = fract(seg);
      float wide = mix(.13, .27, fi / 3.), line = mix(smoothstep(wide + fw, wide - fw, f), wide * 1.6, smoothstep(.45, 1.1, fw)) * on * step(.03, e) * step(e, .97), bev = smoothstep(wide * .55, wide, f), sgn = sign(fract(w) - .5);
      vec3 met = mix(vec3(1.0, .42, .13), vec3(.85, .52, .22), h(vec2(id, fi + 3.))); if (i == 3) met = vec3(.06, .36, .33); if (i == 1) met = mix(met, vec3(.95, .70, .40), .4); vec3 lit = met * (.34 + .30 * (1. - bev) + .55 * bev * step(0., sgn)) * mix(1.15, .55, fi / 3.);
      float pk = fract(q.y * .22 * (h(vec2(id, 4.)) > .5 ? 1. : -1.) - time * (.25 + .4 * h(vec2(id, 7.))) + h(vec2(id, 5.)) * 7.); lit += (met + .30) * smoothstep(.055, .0, pk) * step(.62, h(vec2(id, fi + 13.))) * 5.5;
      float via = smoothstep(.05, .02, abs(e - .06)) * on * smoothstep(wide * .9, wide * .7, f); lit += vec3(1.3, .75, .3) * via * .7;
      col += seen * (line * lit * (.55 + 1.15 * glow) + vec3(.10, .040, .012) * (.3 + 1.3 * glow) * .20); seen *= 1. - line; seen *= .90; }
    { vec2 pb = vP.xz + d.xz * .2 / max(-d.y, .12), g = pb * 1.6 + .31, c2 = floor(g), e2 = abs(fract(g) - .5); float b2 = h(c2), fb = smoothstep(.9, .3, fwidth(pb.x) * 24.); vec3 blk = mix(vec3(.016, .105, .098), vec3(.045, .19, .160), b2) * (.6 + .5 * mix(.5, step(.5, fract((b2 > .5 ? pb.x : pb.y) * (16. + 14. * floor(b2 * 3.)))), fb)); col += seen * (step(max(e2.x, e2.y), .47) * blk + vec3(.20, .06, .01) * open * exp(-r2 / 6.)); }
    float sh = shade(vW, vec3(0., 1., 0.), 0.); col *= mix(.42, 1., open) * mix(.62, 1.15, sh); gl_FragColor = vec4(haze(col * .95, cameraPosition, vW), 0.); }`;
export async function makeStone(zone, { men, tiles, top, x, z, lite, brick = 0 }) {
  const M = await (await fetch(fresh('world/shared/set.json'))).json(), D = await unpack('world/shared/set.png', M), P = Float32Array.from(D.p, v => M.lo + v / 65535 * (M.hi - M.lo)), small = lite ? '-s' : '', pic = n => ({ value: tex(`world/shared/set-${n}${small}.webp`) });
  const pics = { tN: pic('n'), tM: pic('m'), tC: pic('c') }, u = { ...zone.E, ...pics, top: { value: top } }, open = { value: 0 }; for (const t of Object.values(pics)) t.value.wrapS = t.value.wrapT = T.ClampToEdgeWrapping;
  const mat = SLAB => new T.ShaderMaterial({ defines: { SLAB, BRICK: brick }, uniforms: u, vertexShader: VS, fragmentShader: FS }), carved = mat(0), laid = mat(1), dark = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: `${PLACE} void main(){ gl_Position = projectionMatrix * viewMatrix * vec4(ip + rot(iq, position), 1.); }`, fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }' });
  const G = [], group = (kind, list, m) => { if (!list.length) return; const [v, nv, f, nf] = M.part[kind], g = new T.InstancedBufferGeometry(), n = list.length, own = (k, s) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * s), s); g.setAttribute(k, a); return a; }; g.setAttribute('position', new T.BufferAttribute(P.slice(v * 3, (v + nv) * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(D.u.slice(v * 2, (v + nv) * 2), 2, true)); g.setIndex(new T.BufferAttribute(D.f.slice(f, f + nf), 1)); const q = { list, ip: own('ip', 3), iq: own('iq', 4), inf: own('inf', 4) }; g.instanceCount = n; g.boundingSphere = new T.Sphere(new T.Vector3(x, top, z), 40);
    const o = new T.Mesh(g, m), s = new T.Mesh(g, dark); o.name = s.name = 'set'; o.frustumCulled = s.frustumCulled = false; q.o = o; zone.g.add(o); zone.cast.add(s); G.push(q); };
  for (const k of KINDS) group(k, men.filter(m => m.k === k), carved); for (const k of [0, 1, 2]) group(String(k), tiles.filter((_, i) => (i * 7 + (i >> 3)) % 3 === k), laid);
  const bed = new T.Mesh(new T.PlaneGeometry(7.98, 7.98).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { ...zone.E, open }, vertexShader: 'varying vec3 vW, vP; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: BED })); bed.position.set(x, top - .115, z); bed.rotation.y = A; bed.renderOrder = -1; zone.g.add(bed);
  const old = new Set([...men, ...tiles].map(m => m.arr)); for (const s of [zone.g, zone.cast]) s.traverse(o => { if (old.has(o.geometry?.attributes?.ip?.array)) o.layers.disableAll(); }); // the plain ones step aside
  const ax = new T.Vector3(), q0 = new T.Quaternion(); let amt = 0, cx = x, cz = z, was = -1, wx = 0, wz = 0;
  const lift = (px, pz) => { const d = (px - cx) ** 2 + (pz - cz) ** 2; return amt * .74 * Math.exp(-d / 4.2) * (.62 + .38 * Math.sin(px * 5.1 + pz * 3.7)); };
  const S = { bed, get amt() { return amt; },
    // where the squares are lifting, and how far. Says whether anything moved.
    toward(want, tx, tz, dt) { const k = 1 - Math.exp(-dt * (want < amt ? 7 : 2.6)), g = 1 - Math.exp(-dt * 3.2); amt += (want - amt) * k; if (Math.abs(want - amt) < .004) amt = want; if (amt < .02) { cx = tx; cz = tz; } else { cx += (tx - cx) * g; cz += (tz - cz) * g; } const go = Math.abs(amt - was) > .001 || amt > 0 && Math.hypot(cx - wx, cz - wz) > .004; if (go) { was = amt; wx = cx; wz = cz; } U.ember.value.set(cx, top, cz, amt); open.value = amt; return go; },
    again() { was = -1; }, raise(m, home, y) { const l = lift(home.x, home.z); ax.set(Math.sin(home.x * 7), 0, Math.cos(home.z * 5)).normalize(); q0.setFromAxisAngle(ax, l * .26); m.set(home.x, y + l, home.z, q0.multiply(m.h.q)); m.l = l; }, lift,
    sync() { for (const { list, ip, iq, inf, o } of G) { list.forEach((m, i) => { const sl = o.material === laid, q = m.t ?? m.h.q; ip.setXYZ(i, m.x, m.y, m.z); iq.setXYZW(i, q.x, q.y, q.z, q.w); inf.setXYZW(i, sl ? (m.r0 + m.c0) % 2 : m.white ? 0 : 1, .93 + .14 * ((i * 37 % 11) / 11), Math.min(1.1, (m.l ?? 0) * 2.6), sl && men.some(n => !n.off && n.r === m.r0 && n.c === m.c0 && n.y < m.y + .3) || m.gold ? 1 : 0); }); ip.needsUpdate = iq.needsUpdate = inf.needsUpdate = true; } },
    fall(t) { const s = t <= 0 ? 0 : 10.5 * (t - 1 + Math.exp(-t)); bed.position.y = top - .115 - (s < 11 ? s : 11 + 3.6 * (1 - (1 - Math.min(1, (s - 11) / 7.2)) ** 2)); if (t > 0) open.value = Math.max(open.value, .25 + .75 * smooth(0, 1.6, t)); } }; // the chip goes down first and is waiting at the bottom
  S.sync(); return S; }
