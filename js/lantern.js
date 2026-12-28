// Ten paper lanterns under the jacarandas, one for every city. Each has its city written on it, and comes on once you have been there.
// Walk under them when all ten are lit and it gets dark.
import * as T from '../lib/three.module.min.js';
import { U, dynMat } from './world.js';
import { nightSky } from './journey.js';
const mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const NAMES = { joburg: 'Johannesburg', mumbai: 'Mumbai', guna: 'Guna Yala', panama: 'Panama City', dome: 'Notre Dame', cape: 'Cape Town', ny: 'New York', sf: 'San Francisco', dc: 'Washington, DC', munich: 'Munich' };
export const TEN = Object.keys(NAMES), FROM = -17, TO = -44;
const NIGHT = { sunC: [.10, .14, .25], amb: [.010, .015, .036], shadeC: [.62, .82, 1.25], hzA: [.026, .040, .092], hzB: [.010, .018, .052], hzS: [.050, .066, .120] };
const round = (() => { let t; return () => t ??= (() => { const c = document.createElement('canvas'), x = (c.width = c.height = 128, c.getContext('2d')), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const k = i / 12; g.addColorStop(k, `rgba(255,190,105,${(Math.exp(-k * k * 5.5) * (1 - k)).toFixed(3)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); const s = new T.CanvasTexture(c); s.colorSpace = T.SRGBColorSpace; return s; })(); })();
function paper(name) { // washi, a little uneven, with the bamboo showing and the name written twice so that you can read it from either side
  const c = document.createElement('canvas'), x = (c.width = 1024, c.height = 384, c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping;
  const draw = () => { let s = name.length * 7919; const r = () => (s = s * 16807 % 2147483647) / 2147483647, g = x.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, '#c9a678'); g.addColorStop(.3, '#ecd2a4'); g.addColorStop(.62, '#fbe9c4'); g.addColorStop(1, '#dcb684'); x.fillStyle = g; x.fillRect(0, 0, 1024, 384);
    for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${r() < .5 ? '255,246,222' : '150,104,58'},${.05 + .09 * r()})`; x.lineWidth = .6 + r() * 1.6; const a = r() * 1024, b = r() * 384, q = r() * 6.3, l = 10 + r() * 46; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(q) * l * .5 + 5, b + Math.sin(q) * l * .5 - 5, a + Math.cos(q) * l, b + Math.sin(q) * l); x.stroke(); }
    for (let i = 1; i < 11; i++) { const y = i * 384 / 11; x.fillStyle = 'rgba(112,72,36,.26)'; x.fillRect(0, y, 1024, 2); x.fillStyle = 'rgba(255,248,226,.22)'; x.fillRect(0, y + 2, 1024, 2); }
    x.fillStyle = '#140803'; x.strokeStyle = '#140803'; x.lineWidth = 2.2; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const u of [256, 768]) { let z = 92; do x.font = `${z -= 2}px Baskervville, Baskerville, Georgia, serif`; while (x.measureText(name).width > 285); x.fillText(name, u, 200); x.strokeText(name, u, 200); } t.needsUpdate = true; };
  draw(); document.fonts?.load?.('60px Baskervville').then(draw).catch(() => { }); return t; }
export function lanterns(Z, { been, host, lit, keep, sound, calm }) {
  const W = Z.meta.way, G = new T.Group(), L = []; Z.g.add(G);
  const shape = []; for (let i = 0; i <= 22; i++) { const v = i / 22, a = (v - .5) * 2, rib = Math.abs((v * 11) % 1 - .5) * .010; shape.push(new T.Vector2(.245 * Math.pow(1 - Math.abs(a) ** 2.6 * .72, .62) - rib, (v - .5) * .56)); }
  const body = new T.LatheGeometry(shape, 40), ring = new T.CylinderGeometry(.128, .128, .035, 28), wood = dynMat('#3b2a20', { gloss: .3 }), cord = new T.CylinderGeometry(.0055, .0055, 1, 5); cord.translate(0, .5, 0);
  // the lantern of the place you are in comes first along the path, and the rest follow in the order of the walk
  TEN.forEach((id, i) => { const z = FROM - 1.4 - i * (FROM - TO - 3.2) / 9, k = W.findIndex(p => p[1] < z), a = W[k], b = W[k + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]), side = i % 2 ? 1 : -1, off = 1.25 + .5 * ((i * .618) % 1), x = a[0] - (b[1] - a[1]) / n * off * side, y = Z.height(x, z) + 2.75 + .85 * ((i * .381) % 1);
    const g = new T.Group(), m = dynMat('#ffffff', { map: paper(NAMES[id]), gloss: .05, steps: .1, fill: .5, ink: .5 }), p = new T.Mesh(body, m), h = new T.Sprite(new T.SpriteMaterial({ map: round(), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); const top = 4.6; g.position.set(x, y + top, z);
    p.position.y = -top; const r1 = new T.Mesh(ring, wood), r2 = new T.Mesh(ring, wood), c = new T.Mesh(cord, wood); r1.position.y = -top + .285; r2.position.y = -top - .285; c.position.y = -top + .30; c.scale.y = top; h.position.y = -top; h.scale.setScalar(2.3); h.renderOrder = 7; g.add(p, r1, r2, c, h); p.rotation.y = -Math.PI * .5 + (side > 0 ? -.12 : .12);
    G.add(g); L.push({ id, g, m, h, x, y, z, on: lit.includes(id) ? 1 : 0, go: lit.includes(id), w: i * 1.7 }); });
  const E = Z.E, day = {}; for (const k in NIGHT) day[k] = E[k].value.clone(); const glo = E.glo.value, low = E.lowv.value.x, V = L.map(() => new T.Vector4()); U.lan.value = V;
  const sky = nightSky(), S = sky.material; S.transparent = true; S.uniforms.al = { value: 0 }; S.fragmentShader = 'uniform float al;' + S.fragmentShader.replace(/\}\s*$/, 'gl_FragColor.a = al; }'); sky.userData.u.ahead.value.set(-.1, 0, -1).normalize(); sky.renderOrder = -5; sky.visible = false; Z.g.add(sky);
  let dusk = 0, falling = false, wait = 0, clock = 0, last = -1, said = 0;
  const set = k => { if (k === last) return; last = k; U.dusk.value = k; for (const q in NIGHT) { const a = day[q], b = NIGHT[q]; E[q].value.set(mix(a.x, b[0], k), mix(a.y, b[1], k), mix(a.z, b[2], k)); } E.glo.value = glo * (1 - k); E.lowv.value.x = low * (1 - .8 * k); sky.visible = k > .001; S.uniforms.al.value = ss(0, .55, k); sky.userData.u.dawn.value = 1 - ss(.25, 1, k); Z.dome.visible = k < .6; };
  return { L, get dusk() { return dusk; }, get full() { return L.every(l => l.go); }, say: null,
    leave() { if (dusk || falling) { dusk = 0; falling = false; wait = 0; said = 0; this.say = null; set(0); } },
    tick(dt, me) { clock += calm() ? 0 : dt; const near = me.z < FROM + 7 && me.z > TO - 5 && Math.abs(me.x) < 16;
      if (near && !L.some(l => l.go && l.on < .5)) { let best = null, bd = 6.5; for (const l of L) if (!l.go && been.order.includes(l.id)) { const d = Math.hypot(me.x - l.x, me.z - l.z); if (d < bd) { bd = d; best = l; } } if (best) { best.go = true; lit.push(best.id); keep(); sound?.lantern?.(lit.length); } }
      if (near && !falling && this.full && L.every(l => l.on > .97)) { wait += dt; if (wait > 1.1) falling = true; }
      if (falling && dusk < 1) { dusk = Math.min(1, dusk + dt / (calm() ? 1.2 : 9)); } said = dusk >= 1 ? said + dt : 0; this.say = said > 1.2 && said < 8.5 ? 'That’s all ten. You’ve walked the whole map.' : null; const k = ss(0, 1, dusk); set(k);
      L.forEach((l, i) => { l.on += ((l.go ? 1 : 0) - l.on) * (1 - Math.exp(-dt * 1.7)); const f = 1 + .05 * Math.sin(clock * 7.3 + l.w * 9) * Math.sin(clock * 3.1 + l.w * 5); l.m.uniforms.glow.value = l.on * f * mix(.26, .36, k); l.h.material.opacity = l.on * f * mix(.16, .50, k); l.h.visible = l.on > .01; l.g.rotation.z = Math.sin(clock * .8 + l.w) * .022 + Math.sin(clock * 1.9 + l.w * 3) * .007; l.g.rotation.x = Math.sin(clock * .67 + l.w * 2) * .018;
        V[i].set(l.x + l.g.rotation.z * 4.6, l.y, l.z - l.g.rotation.x * 4.6, l.on * f * k); }); } }; }
