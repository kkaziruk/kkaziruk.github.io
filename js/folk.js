// A few strangers, each with something to do. They look up when you come close.
import * as T from '../lib/three.module.min.js';
import { dynMat } from './world.js';
import { Kit, box, person } from './person.js';
const cyl = (a, b, h, n = 18) => new T.CylinderGeometry(a, b, h, n), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, turn = (u, v, k) => u + Math.atan2(Math.sin(v - u), Math.cos(v - u)) * k;
const look = o => ({ skin: 4, body: 'medium', height: 'mid', hair: 'fade', hairC: 0, head: 'none', headC: 1, face: 'none', glasses: 'none', top: 'jacket', topC: 4, bottom: 'trousers', bottomC: 9, shoeC: 8, extra: 'none', extraC: 1, emblem: 'none', ...o });
let disc = null; export const shadow = () => { disc ??= new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; void main(){ gl_FragColor = vec4(vec3(.05, .05, .09), .42 * pow(max(1. - length(u), 0.), 1.3)); }' }); const m = new T.Mesh(new T.PlaneGeometry(1.15, .95).rotateX(-Math.PI / 2), disc); m.renderOrder = 1; return m; };
const PROP = {
  read(p) { const k = new Kit(), a = dynMat('#7c2f38'), b = dynMat('#f3ead2'); for (const s of [-1, 1]) k.at(box(.13, .012, .19), a, s * .064, 0, 0, 0, 0, s * .16).at(box(.12, .016, .175), b, s * .061, .013, 0, 0, 0, s * .16); const g = k.build(); g.position.set(0, .06, .33); g.rotation.x = .75; p.bones.chest.add(g); },
  photo(p) { const k = new Kit(), a = dynMat('#23252b', { gloss: .5 }), b = dynMat('#b9bcc2', { gloss: .8 }); k.at(box(.15, .09, .055), a).at(box(.05, .025, .04), a, 0, .055, 0).at(cyl(.034, .038, .07, 18), b, 0, 0, .06, Math.PI / 2); const g = k.build(); g.position.set(0, .185, .265); p.head.add(g); },
  shovel(p) { const k = new Kit(), a = dynMat('#9a6a3f'), b = dynMat('#3f6ea0', { gloss: .5 }); k.at(cyl(.015, .015, 1.15, 10), a).at(cyl(.014, .014, .15, 8), a, 0, .58, 0, 0, 0, Math.PI / 2).at(box(.40, .32, .02), b, 0, -.70, .03, -.22); const g = k.build(); g.position.set(0, .06, .36); g.rotation.x = -.92; p.bones.chest.add(g); return g; },
  paint(p, G, o) { const k = new Kit(), a = dynMat('#8f9298', { gloss: .7 }), b = dynMat(o.paint ?? '#8396ad'), w = dynMat('#a5764a'); k.at(cyl(.012, .012, .34, 8), w, 0, -.40, 0).at(cyl(.036, .036, .24, 18), b, 0, -.60, .02, 0, 0, Math.PI / 2); p.bones.arms[0].lo.add(k.build()); const t = new Kit(); t.at(cyl(.12, .11, .24, 22), a, 0, .12, 0).at(cyl(.112, .112, .01, 22), b, 0, .236, 0).at(box(1.7, .012, 1.0), dynMat('#e3dccb'), .35, .012, .05, 0, .12, 0); const g = t.build(); g.position.set(o.at[0] + .55, o.y, o.at[1] + .25); G.add(g); },
};
const i0 = a => a.q.at[0] > -4 ? Math.PI : 0; // half of them start on the other foot
export async function folk(Z, L, o) {
  const G = new T.Group(), all = [], list = o.lite ? L.slice(0, 2) : L; for (let i = 0; i < list.length; i++) { const q = list[i]; await o.rest?.(); all.push((() => {
    const p = person(look(q.look)), s = shadow(), h = q.h ?? 0, sit = q.do === 'read' || q.do === 'sit', y = q.y ?? Z.height(...q.at) + (q.dy ?? 0); q.y = y; G.add(p.root, s); PROP[q.do]?.(p, G, q); p.root.position.set(q.at[0], y, q.at[1]); p.root.rotation.y = h; s.position.set(q.at[0], (sit ? y - (q.drop ?? .46) : y) + .03, q.at[1]); if (sit && q.drop === 0) s.visible = false;
    return { q, p, s, h, sit, t: i * 7.3, ph: 0, k: 0, v: 0, d: 1, met: 0, wave: 0, nod: 0, seen: 0, ek: 0, lag: .15 + ((i * 37 + 11) % 10) * .09, greet: q.greet ?? ['wave', 'nod', 'wave', 'tilt'][(i * 3 + L.length) % 4], u: q.to ? .5 : 0 }; })()); } Z.g.add(G);
  return { G, name: null, tick(dt, me, near) { const kin = near && all.find(a => a.q.say && a.met && Math.hypot(me.x - a.p.root.position.x, me.z - a.p.root.position.z) < 3.8); this.name = kin ? kin.q.say : near ? all.filter(a => a.q.name && a.met && Math.hypot(me.x - a.p.root.position.x, me.z - a.p.root.position.z) < 3.6).map(a => a.q.name).sort((a, b) => a === 'Donald' ? -1 : 0).join(' and ') || null : null; for (const a of all) {
    const { q, p } = a, r = p.root, dx = me.x - r.position.x, dz = me.z - r.position.z, D = Math.hypot(dx, dz), on = D < 70; r.visible = on; if (!a.sit || q.drop !== 0) a.s.visible = on; if (!on) continue; a.t += dt; const B = p.bones, t = a.t, see = D < 4.2 && Math.abs(me.y - q.y) < 2.5 && !q.shy ? 1 : 0; a.k = mix(a.k, see, 1 - Math.exp(-dt * 3.5));
    a.seen = see ? a.seen + dt : 0; a.ek = mix(a.ek, see, 1 - Math.exp(-dt * 11)); if (a.seen > a.lag && !a.met) { a.met = 1; if (a.greet === 'wave') a.wave = 1.9; else a.nod = 1.3; } if (D > 16) a.met = 0; a.wave = Math.max(0, a.wave - dt); a.nod = Math.max(0, a.nod - dt); // each notices in their own time; some wave, some nod or tip the head
    if (q.to) { // there and back, stopping rather than running into you
      const X = q.to[0] - q.at[0], W = q.to[1] - q.at[1], len = Math.hypot(X, W), h = Math.atan2(X * a.d, W * a.d), ahead = D < 1.7 && Math.sin(h) * dx + Math.cos(h) * dz > 0; a.v = mix(a.v, ahead ? 0 : q.v ?? 1.35, 1 - Math.exp(-dt * 3)); a.u += a.v * a.d * dt / len; if (a.u > 1 || a.u < 0) { a.u = cl(a.u); a.d = -a.d; } r.position.set(q.at[0] + X * a.u, 0, q.at[1] + W * a.u); q.y = r.position.y = Z.height(r.position.x, r.position.z); r.rotation.y = turn(r.rotation.y, h, 1 - Math.exp(-dt * 5)); a.s.position.set(r.position.x, q.y + .03, r.position.z); a.ph += a.v * dt * 2.35; p.animate(t, a.ph, Math.min(1.7, a.v / (q.v > 2 ? 2 : 1.35))); }
    else p.animate(t, 0, 0);
    if (q.dance && Z.beat) { const b = Z.beat, w = Z.phase, s = Math.sin(w / 2 + i0(a)), u = Math.abs(Math.sin(w)); r.rotation.y = a.h + Math.atan2(Math.sin(Math.atan2(-2.4 - q.at[0], -98.4 - q.at[1]) - a.h), Math.cos(Math.atan2(-2.4 - q.at[0], -98.4 - q.at[1]) - a.h)) * b + .35 * s * b; r.position.y = q.y + .035 * u * b; r.position.x = q.at[0] + .13 * s * b; B.chest.rotation.z = -.12 * s * b; B.legs.forEach(({ thigh, shin }, i) => { const h = Math.max(0, i ? s : -s) * b; thigh.rotation.x = -.42 * h; shin.rotation.x = .62 * h; }); B.arms.forEach(({ up, lo }, i) => { up.rotation.set(-.55 * b - .35 * u * b, 0, (i ? 1 : -1) * (.18 + .20 * u) * b); lo.rotation.x = -1.35 * b; }); p.head.rotation.z = .08 * s * b; } else if (q.dance) { r.position.x = q.at[0]; r.rotation.y = a.h; }
    if (a.sit) { let K = null; if (q.up) { a.go = D < 3.7 ? a.seen > .55 ? 1 : a.go : D > 5.6 ? 0 : a.go; a.up = cl((a.up ?? 0) + (a.go ? dt / 1.35 : -dt / 1.5)); a.e = a.up * a.up * (3 - 2 * a.up); if (a.e > 0) K = [...B.legs.flatMap(l => [l.thigh, l.shin]), ...B.arms.flatMap(w => [w.up, w.lo])].map(b => [b, b.rotation.x, b.rotation.z]); }
      p.sit(); r.position.y = q.y; if (q.up) { const e = a.e, y = B.rig.position.y; if (e > .55) p.stand(); B.rig.position.y = mix(y, 0, e); if (K) for (const [b, x, z] of K) { b.rotation.x = mix(b.rotation.x, x, e); b.rotation.z = mix(b.rotation.z, z, e); } r.position.set(mix(q.at[0], q.up[0], e), mix(q.y, q.y - q.drop, e), mix(q.at[1], q.up[1], e)); a.s.position.set(r.position.x, q.y - q.drop + .03, r.position.z); r.rotation.y = e > 0 ? turn(a.h, Math.atan2(me.x - r.position.x, me.z - r.position.z), e * .85) : a.h; } } const face = Math.atan2(Math.sin(Math.atan2(dx, dz) - r.rotation.y), Math.cos(Math.atan2(dx, dz) - r.rotation.y)), [R, S] = B.arms;
    if (q.do === 'read') { for (const [i, w] of [R, S].entries()) { w.up.rotation.set(-.62, 0, (i ? 1 : -1) * .04); w.lo.rotation.x = -1.12; } B.chest.rotation.x = .10; p.head.rotation.x = .34 * (1 - a.k); p.head.rotation.y *= .3; }
    if (q.do === 'sit') { p.head.rotation.y = (q.toward ?? 0) * (.55 + .2 * Math.sin(t * .6)) * (1 - a.k); p.head.rotation.x = .05 + .05 * Math.sin(t * 2.1) * (Math.sin(t * .37) > .1 ? 1 : 0); B.chest.rotation.x = .12 * (1 - (a.e ?? 0)) + .34 * Math.sin(Math.PI * (a.e ?? 0)); }
    if (q.do === 'photo') { const l = .5 + .5 * Math.sin(t * .5); for (const [i, w] of [R, S].entries()) { w.up.rotation.set(-1.60 - .22 * l, 0, (i ? 1 : -1) * .02); w.lo.rotation.x = -1.46; w.lo.rotation.z = (i ? -1 : 1) * .30; } p.head.rotation.set(-.20 - .22 * l, .15 * Math.sin(t * .31), 0); B.chest.rotation.x = -.06; r.rotation.y = a.h + .25 * Math.sin(t * .23); }
    if (q.do === 'shovel') { const c = (t * .42) % 1, push = c < .5 ? Math.sin(c * 2 * Math.PI * .5) : 1 - cl((c - .5) * 2.4), lift = c > .5 ? Math.sin(cl((c - .5) * 2) * Math.PI) : 0; B.chest.rotation.set(.30 + .16 * push - .20 * lift, .5 * lift, 0); for (const [i, w] of [R, S].entries()) { w.up.rotation.set(-.72 - .2 * push - .15 * lift, 0, (i ? 1 : -1) * .02); w.lo.rotation.x = (i ? -1.0 : -.42) - .2 * lift; w.lo.rotation.z = (i ? -1 : 1) * .62; } B.legs[0].thigh.rotation.x = -.28; B.legs[1].thigh.rotation.x = .24; B.legs[0].shin.rotation.x = .25; p.head.rotation.x = .12 * (1 - a.k); }
    if (q.do === 'stir') { const c = t * 2.3; R.up.rotation.set(-.98 + .10 * Math.sin(c), 0, .10 + .10 * Math.cos(c)); R.lo.rotation.x = -.42 - .12 * Math.sin(c); S.up.rotation.set(-.55, 0, -.05); S.lo.rotation.x = -1.0; p.head.rotation.x = .30 * (1 - a.k); B.chest.rotation.x = .10; }
    if (q.do === 'paint') { const s = Math.sin(t * 1.9); R.up.rotation.set(-1.95 - .42 * s, 0, -.12); R.lo.rotation.x = -.62 + .34 * s; p.head.rotation.set(-.16 - .10 * s, 0, 0); B.chest.rotation.y = .10 * s; }
    if (a.k > .01 && Math.abs(face) < 2.1 && q.do !== 'photo') { const f = cl(face, -1.15, 1.15), n = a.nod > 0 ? Math.sin(cl(a.nod / 1.3) * Math.PI) : 0; p.head.rotation.y = mix(p.head.rotation.y, f * .8, a.k); if (!q.do || q.do === 'sit') B.chest.rotation.y += f * .2 * a.k * a.k; if (a.greet === 'tilt') { p.head.rotation.z += .16 * n * Math.sign(f || 1); p.head.rotation.x -= .05 * n; } else p.head.rotation.x += .2 * n * (.6 + .4 * Math.sin(a.nod * 9)); p.eye(f - p.head.rotation.y, a.ek); } else p.eye(0, a.ek * 0); // a look, and a wave if they have a hand free
    if (a.wave > 0 && !['photo', 'shovel', 'paint', 'read'].includes(q.do)) p.wave(Math.sin(cl(a.wave / 1.9) * Math.PI) ** .6, t); else B.arms[1].lo.rotation.z = q.do === 'photo' ? -.30 : q.do === 'shovel' ? -.62 : 0;
    if (near && D < .62 && D > .01 && Math.abs(me.y - q.y) < 1.2) { const n = (.62 - D) / D; me.x += dx * n; me.z += dz * n; } } } }; }
// who is where: [x, z], which way they face, what they are doing
const PI = Math.PI;
// people who really worked on these with Zack, standing by what they made
const SOLBEE = { skin: 8, body: 'slim', hair: 'long', hairC: 0, head: 'cap', dyeHat: '#8798a6', word: 'AMOUR', top: 'hoodie', dye: '#ece3d0', bottomC: 9, shoeC: 7, extra: 'hoops', studs: 1, vest: 1 };
// Jane, who made FoundFolio with Zack
const JANE = { skin: 4, body: 'slim', hair: 'curls', hairC: 0, glasses: 'round', frame: '#b06a3c', top: 'tee', dye: '#6d6a45', bottom: 'maxi', dye2: '#ece2cf', shoeC: 8, extra: 'hoops', studs: 1 };
const KEVIN = { skin: 8, hair: 'bob', hairC: 0, glasses: 'square', thin: 1, top: 'hoodie', dye: '#26304f', hoops: 1, collar: 1, chest: 'IRELAND', bottomC: 9, shoeC: 7 };
const MANSY = { skin: 6, hair: 'waves', hairC: 0, glasses: 'square', thin: 1, top: 'jacket', dye: '#3b2b26', dye2: '#b0936a', extra: 'scarf', dyeX: '#73859a', shoeC: 8 };
// Zack's brother and sister, at home: she has the armchair, he has the arm of it
const DANIELLA = { skin: 2, body: 'slim', size: .975, hair: 'curls', mane: 1, fine_: 1, hairC: 0, top: 'dress', dye: '#f1ebdd', bottom: 'maxi', dye2: '#f1ebdd', dyeShoe: '#b98a5e', shoeC: 8, pendant: 1, bangles: 1 };
const DONALD = { skin: 2, body: 'slim', size: 1.165, hair: 'fade', hairC: 0, head: 'cap', dyeHat: '#1c1a1c', top: 'jacket', dye: '#dccd9f', trim: '#33261f', zip: '#4a3a30', bottom: 'trousers', dye2: '#2a221f', dyeShoe: '#efebe0', shoeC: 7 };
export const FOLK = {
  home: [
    { do: 'sit', at: [-2.29, -3.27], y: .52, drop: .5, h: 1.05, toward: .8, greet: 'wave', up: [-1.72, -2.56], say: 'My siblings, Donald and Daniella!', name: 'Daniella', look: DANIELLA },
    { do: 'sit', at: [-1.983, -3.678], y: .665, drop: .66, h: .95, toward: -.8, greet: 'wave', up: [-1.42, -3.42], say: 'My siblings, Donald and Daniella!', name: 'Donald', look: DONALD }],
  joburg: [
    { at: [-4.75, -52.5], h: -1.75, greet: 'wave', name: 'Solbee Kang', look: SOLBEE },
    { at: [-4.6, -54.0], h: -1.45, greet: 'nod', name: 'Kevin Vuong', look: KEVIN },
    { at: [-1.35, -99.2], h: -.45, greet: 'wave', name: 'Mansy', look: MANSY }],
  ny: [
    { do: 'shovel', at: [-4.9, -25.4], h: 1.1, look: { skin: 3, body: 'broad', head: 'beanie', headC: 1, face: 'full', top: 'jacket', topC: 6, bottomC: 9, shoeC: 8 } },
    { at: [-.95, -128], to: [-.95, -163], v: 1.05, look: { skin: 6, hair: 'long', hairC: 2, head: 'beanie', headC: 7, top: 'jacket', topC: 2, extra: 'scarf', extraC: 0, bottomC: 9 } },
    { do: 'photo', at: [1.35, -138.6], h: 1.9, look: { skin: 5, hair: 'curls', glasses: 'round', top: 'jacket', topC: 8, extra: 'scarf', extraC: 5 } },
    { do: 'stir', at: [4.0, -54.66], h: 0, look: { skin: 4, body: 'broad', hair: 'fade', head: 'cap', headC: 9, face: 'full', top: 'jacket', topC: 9, extra: 'scarf', extraC: 1, bottomC: 8 } }],
  sf: [
    { do: 'paint', at: [-16.25, -338.95], shy: 1, h: PI, look: { skin: 2, hair: 'locs', top: 'tee', topC: 7, bottom: 'trousers', bottomC: 4, shoeC: 8 }, paint: '#4f86bd' },
    { at: [-.95, -178], to: [-.95, -227], v: 3.1, look: { skin: 7, body: 'slim', hair: 'pony', hairC: 3, top: 'tee', topC: 5, bottom: 'shorts', bottomC: 9, shoeC: 1 } },
    { do: 'photo', at: [-2.6, -268.2], h: -2.6, look: { skin: 6, hair: 'waves', head: 'bucket', headC: 5, top: 'hoodie', topC: 4, bottomC: 9 } }],
  dc: [
    { do: 'read', at: [-47.1, -3.96], y: .47, h: .119, look: { skin: 1, hair: 'braids', glasses: 'round', top: 'dress', topC: 0, bottom: 'trousers', bottomC: 9, shoeC: 7 } },
    { do: 'photo', at: [-66.6, 2.5], shy: 1, h: 2.5, look: { skin: 6, hair: 'bob', top: 'jacket', topC: 5, bottom: 'skirt', bottomC: 7, shoeC: 7 } },
    { do: 'sit', at: [-18.55, -103.4], y: 1.92, drop: 0, h: PI / 2 - .45, toward: -.6, look: { skin: 3, hair: 'fade', face: 'short', top: 'hoodie', topC: 6, bottomC: 9, shoeC: 7 } },
    { do: 'sit', at: [-18.55, -102.5], y: 1.92, drop: 0, h: PI / 2 + .45, toward: .6, look: { skin: 7, hair: 'long', hairC: 4, top: 'print', topC: 2, bottomC: 4, shoeC: 7 } }],
  cape: [
    { do: 'photo', at: [2.6, -23.5], h: -2.6, look: { skin: 7, hair: 'waves', hairC: 3, head: 'straw', top: 'tee', topC: 4, bottom: 'shorts', bottomC: 8, shoeC: 7 } },
    { at: [2.2, -58], to: [2.2, -96], v: 1.5, shy: 1, look: { skin: 3, hair: 'puffs', top: 'print', topC: 5, bottom: 'skirt', bottomC: 1, shoeC: 7 } },
    { do: 'paint', at: [-4.75, -79.5], dy: .87, h: -PI / 2, look: { skin: 2, body: 'broad', hair: 'fade', head: 'cap', headC: 1, face: 'short', top: 'tee', topC: 7, bottom: 'trousers', bottomC: 9, shoeC: 8 }, paint: '#e0a02a' }],
  mumbai: [
    { do: 'sit', at: [-8.44, -151.61], y: .69, drop: .69, h: -1.96, toward: -.7, look: { skin: 4, body: 'curvy', hair: 'bun', hairC: 0, top: 'print', topC: 1, bottom: 'trousers', bottomC: 7, shoeC: 8 } },
    { do: 'sit', at: [-8.11, -152.36], y: .69, drop: .69, h: -2.0, toward: .7, look: { skin: 5, hair: 'waves', hairC: 0, face: 'short', top: 'tee', topC: 6, bottomC: 9, shoeC: 8 } },
    { do: 'sit', at: [-10.77, -143.75], y: .69, drop: .69, h: -1.8, toward: .15, look: { skin: 5, body: 'broad', hair: 'fade', hairC: 6, face: 'tache', glasses: 'round', top: 'tee', topC: 7, bottomC: 8, shoeC: 8 } },
    { do: 'sit', at: [-1.76, -163.51], y: .69, drop: .69, h: -2.03, toward: -.6, look: { skin: 3, hair: 'long', hairC: 0, top: 'tee', topC: 3, bottomC: 4, shoeC: 7 } },
    { do: 'sit', at: [-1.42, -164.21], y: .69, drop: .69, h: -2.01, toward: .6, look: { skin: 5, hair: 'pony', hairC: 0, top: 'hoodie', topC: 2, bottomC: 9, shoeC: 7 } },
    { do: 'sit', at: [4.95, -181.5], y: .69, drop: .69, h: -1.54, toward: -.5, look: { skin: 4, height: 'short', hair: 'waves', hairC: 0, top: 'tee', topC: 5, bottom: 'shorts', bottomC: 9, shoeC: 7 } },
    { do: 'sit', at: [4.92, -182.3], y: .69, drop: .69, h: -1.52, toward: .5, look: { skin: 6, hair: 'fade', top: 'tee', topC: 1, bottomC: 9, shoeC: 8 } },
    { at: [-5.8, -143.5], to: [-4.4, -151.0], v: .9, look: { skin: 5, hair: 'braids', hairC: 0, top: 'print', topC: 4, bottomC: 8, shoeC: 8 } }],
  panama: [
    { dance: 1, at: [-4.35, -101.0], h: 2.35, look: { skin: 5, body: 'curvy', hair: 'puffs', top: 'print', topC: 1, bottom: 'skirt', bottomC: 7, shoeC: 8 } },
    { dance: 1, at: [-3.45, -101.95], h: -.78, look: { skin: 6, hair: 'fade', face: 'short', head: 'straw', top: 'tee', topC: 7, bottom: 'shorts', bottomC: 4, shoeC: 8 } },
    { dance: 1, at: [-.55, -101.6], h: -.4, look: { skin: 4, height: 'short', hair: 'pony', hairC: 1, top: 'tee', topC: 5, bottom: 'shorts', bottomC: 9, shoeC: 7 } },
    { do: 'sit', at: [-2.67, -104.86], y: .47, h: 2.07, toward: .6, look: { skin: 3, body: 'broad', hair: 'fade', hairC: 6, face: 'tache', top: 'print', topC: 5, bottomC: 8, shoeC: 8 } },
    { do: 'sit', at: [-2.33, -104.24], y: .47, h: 2.07, toward: -.6, look: { skin: 5, hair: 'bob', hairC: 6, glasses: 'round', top: 'tee', topC: 1, bottom: 'skirt', bottomC: 4, shoeC: 8 } },
    { at: [3.2, -90.5], to: [10.5, -99.5], v: 1.05, look: { skin: 6, hair: 'braids', top: 'tee', topC: 3, bottomC: 9, shoeC: 7 } },
    { do: 'read', at: [-4.52, -30.6], y: .47, h: PI / 2, look: { skin: 3, body: 'broad', hair: 'fade', hairC: 6, face: 'tache', glasses: 'round', top: 'print', topC: 5, bottomC: 7, shoeC: 8 } },
    { at: [-1.1, -34], to: [-1.1, -78], v: .85, look: { skin: 4, hair: 'long', hairC: 1, top: 'tee', topC: 1, bottom: 'skirt', bottomC: 7, shoeC: 8 } },
    { do: 'photo', at: [20, -101.8], h: PI / 2, look: { skin: 5, hair: 'fade', head: 'straw', top: 'print', topC: 4, bottom: 'shorts', bottomC: 8, shoeC: 7 } }],
  dome: [
    { do: 'read', at: [-10.2, -53.17], y: 1.73, h: -.08, look: { skin: 8, hair: 'bob', hairC: 3, top: 'hoodie', topC: 6, bottomC: 4, shoeC: 7 } },
    { at: [1.0, -50], to: [1.0, -66], v: 1.75, look: { skin: 6, hair: 'curls', hairC: 1, top: 'hoodie', topC: 9, bottomC: 4, shoeC: 7, extra: 'pack', extraC: 3 } },
    { at: [5.15, -43.4], h: -.9, greet: 'wave', name: 'Jane', look: JANE },
    { do: 'photo', at: [-3.6, -62], h: 2.9, look: { skin: 3, hair: 'bun', glasses: 'round', top: 'jacket', topC: 2, bottomC: 9, shoeC: 8 } }],
};
