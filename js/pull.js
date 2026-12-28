// One lantern hangs by the path, already lit, and throws the moving shadows of a city you haven't been to on the front of the house.
// It stops just before the ending and starts again. Let it go and it floats up and away, and you follow it there.
import * as T from '../lib/three.module.min.js';
import { U, dynMat } from './world.js';
import { Kit, tube } from './person.js';
import { paper, lampBody, round } from './lantern.js';
import { carriage, reunion, start } from './puppets.js';
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// what each city's shadow shows, how long it runs, and the real thing it was
export const SHOWS = { ny: { draw: carriage, T: 13, still: .5, to: 'bridge', at: [2.6, -97.2] }, munich: { draw: reunion, T: 7.5, still: .52 } };
const POLE = [-8.9, -11.4], TURN = .4189, WALL = [-21.15, 2.05, -16.53];
const V = (x, y, z) => new T.Vector3(x, y, z);
// a lantern on an iron crook, planted in the grass
function hang(Z, x, z, turn) { const g = new T.Group(), y = Z.height(x, z), iron = dynMat('#23262b', { gloss: .7 }), k = new Kit(); k.add(tube([V(0, -.2, 0), V(0, 1.6, 0), V(0, 2.55, 0), V(.10, 2.86, 0), V(.34, 2.96, 0), V(.56, 2.84, 0), V(.60, 2.70, 0)], .019, 40, 8), iron); k.add(tube([V(0, 2.2, 0), V(.10, 2.42, 0), V(.12, 2.62, 0), V(.03, 2.74, 0)], .010, 18, 6), iron); g.add(k.build());
  const b = new T.Group(), m = dynMat('#ffffff', { map: paper(''), gloss: .05, steps: .1, fill: .5, ink: .5, glow: .3 }), halo = new T.Sprite(new T.SpriteMaterial({ map: round(), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .3, fog: false })); lampBody(b, m); halo.position.y = -.42; halo.scale.setScalar(2.5); halo.renderOrder = 7; b.add(halo); b.position.set(.60, 2.72, 0); g.add(b); g.position.set(x, y, z); g.rotation.y = turn; Z.g.add(g); g.updateMatrixWorld(true); return { g, b, m, halo, c: b.localToWorld(V(0, -.42, 0)) }; }
export function pull(Z, { been, keep, sound, calm, lanterns, follow }) {
  const L = hang(Z, ...POLE, -.35), c = document.createElement('canvas'), g = (c.width = 1000, c.height = 560, c.getContext('2d')), s = document.createElement('canvas'), h = (s.width = 1000, s.height = 560, s.getContext('2d')), tex = new T.CanvasTexture(c); tex.generateMipmaps = false; tex.minFilter = T.LinearFilter; U.pu.value = tex;
  U.ps.value.set(Math.cos(TURN), -Math.sin(TURN), 9.6, 5.38);
  let clock = 0, p = 0, amt = 0, dark = 0, close = 0, fly = 0, frame = 9, drawn = '', said = 0; const home = L.b.position.clone(), home0 = L.c;
  const paint = (q, u) => { h.clearRect(0, 0, 1000, 560); h.save(); start(h); h.fillStyle = h.strokeStyle = '#000'; q.draw(h, u); h.restore(); // the wall lit through paper, brighter in the middle and gone at the edges
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 1000, 560); const out = u > .955 ? 1 - ss(.955, 1, u) : ss(0, .05, u); if (out <= 0) { tex.needsUpdate = true; return; } g.save(); g.translate(500, 270); g.scale(1, .56); const r = g.createRadialGradient(0, 0, 60, 0, 0, 480); r.addColorStop(0, `rgba(255,255,255,${out})`); r.addColorStop(.72, `rgba(232,232,232,${out * .9})`); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(-500, -500, 1000, 1000); g.restore(); g.globalAlpha = .93; g.filter = `blur(${(3.2 - 1.9 * close).toFixed(1)}px)`; g.drawImage(s, 0, 0); g.filter = 'none'; g.globalAlpha = 1; tex.needsUpdate = true; };
  const P = { get to() { return fly ? null : next(); }, c: [L.c.x, L.c.y, L.c.z], say: null, get flying() { return fly > 0; }, look: null, close: () => close,
    off() { U.pr.value.w = 0; amt = 0; lanterns.dim(0); dark = 0; },
    // it comes off its hook, and you go after it
    go() { const z = next(); if (!z || fly) return; const leave = () => { if (!(been.lit ??= []).includes(z)) been.lit.push(z); been.let = z; delete been.pull; keep(); follow(z, SHOWS[z]); }; sound?.lantern?.(3); if (calm()) return leave(); fly = .001; P.done = leave; },
    tick(dt, me, busy) { const z = next(), q = SHOWS[z]; L.b.visible = !!z || fly > 0; if (!q && !fly) { if (U.pr.value.w) P.off(); P.look = null; return; } const d = Math.hypot(me.x - L.c.x, me.z - L.c.z), away = Math.hypot(me.x + 8, me.z + 11); clock += calm() ? 0 : dt;
      close = ease(close, d < 5.5 ? 1 : 0, 1.6, dt); amt = ease(amt, fly || busy ? 0 : away < 40 ? .66 + .30 * close : 0, 2, dt); dark = ease(dark, busy ? 0 : fly ? .80 : .80 * ss(9, 4.8, d), 1.3, dt); lanterns.dim(dark < .004 ? 0 : dark); U.pr.value.set(...WALL, amt < .004 ? 0 : amt);
      if (d < 5.5 && !fly) { said += dt; if (been.pull !== z && said > 3) { been.pull = z; keep(); } } P.say = said > .6 && said < 6.5 && close > .3 && !fly ? 'It’s showing somewhere else.' : null;
      if (q && !fly && amt > .01) { if (calm()) { if (drawn !== z) { paint(q, q.still); drawn = z; } } else { p = (p + dt / q.T) % 1.12; frame += dt; if (frame > 1 / 32) { frame = 0; paint(q, Math.min(1, p)); } } }
      const f = 1 + .06 * Math.sin(clock * 7.1) * Math.sin(clock * 2.9); L.m.uniforms.glow.value = (.20 + .16 * dark) * f; L.halo.material.opacity = (.16 + .36 * dark) * f;
      if (!fly) { L.b.position.copy(home); L.b.rotation.z = Math.sin(clock * .8) * .03; L.b.rotation.x = Math.sin(clock * .63 + 1) * .022; P.look = null; }
      else { fly += dt / 4.6; const e = fly * fly; L.b.position.set(home.x + Math.sin(fly * 6) * .22 * fly + 1.6 * e, home.y + 6.6 * fly * (.30 + .70 * fly), home.z - 5.5 * e); L.b.rotation.z = Math.sin(fly * 8) * .07; const w = L.b.getWorldPosition(V(0, 0, 0)); w.y -= .4; const dx = me.x - home0.x, dz = me.z - home0.z, D = Math.hypot(dx, dz) || 1, X = me.x + dx / D * 2.4 + dz / D * .7, Z_ = me.z + dz / D * 2.4 - dx / D * .7, Y = me.y + 1.55; P.look = { x: X, y: Y, z: Z_, yaw: Math.atan2(X - w.x, Z_ - w.z), pitch: Math.min(.78, Math.atan2(w.y - Y, Math.hypot(X - w.x, Z_ - w.z)) * .86), f: innerWidth < innerHeight ? 62 : 48 }; if (fly >= 1) { fly = 0; L.b.position.copy(home); drawn = ''; p = 0; const go = P.done; P.done = null; go(); } } } };
  const next = () => Object.keys(SHOWS).find(z => !been.order.includes(z) && z !== been.let);
  return P; }
// where you land, the same lantern is hanging beside the real thing
export function landed(Z, z) { const a = SHOWS[z]?.at; if (a && !Z.lamp) Z.lamp = hang(Z, ...a, .4); }
