// The hoop in Guna Yala. Take a shot: hold, watch where the ball will go, and let go. The chalk board keeps count.
import * as T from '../lib/three.module.min.js';
import { dynMat, U } from './world.js';
import { Kit } from './person.js';
import { shadow } from './folk.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), G = 9.8, R = .12, AN = .62, N = [Math.sin(AN), Math.cos(AN)], UP = 58 * Math.PI / 180, WIND = 1.5;
export function hoop(Z, { sound, touch } = {}) {
  const b = Z.meta.spots.hoop[0], z0 = b[1] - 1.9, rim = new T.Vector3(b[0] + N[0] * .27, z0 + 2.82, b[2] + N[1] * .27), spot = [b[0] + N[0] * 4.45, b[2] + N[1] * 4.45], S = new T.Group(); Z.g.add(S); const l = { value: new T.Vector4(.5, .5, .5, 1) }; Z.lightAt(...spot, l.value);
  // the ball
  const ball = new T.Group(); { const k = new Kit(), dark = dynMat('#2a1a12', { light: l }); k.add(new T.SphereGeometry(R, 28, 20), dynMat('#c8642a', { light: l, gloss: .25 })); for (const [x, y] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) k.at(new T.TorusGeometry(R * 1.004, .0035, 5, 40), dark, 0, 0, 0, x, y, 0); ball.add(k.build()); } const sh = shadow(); sh.scale.setScalar(.36); ball.visible = sh.visible = false; S.add(ball, sh);
  // the chalk board
  const cv = Object.assign(document.createElement('canvas'), { width: 760, height: 448 }), x = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; let you = 58, them = 61;
  const chalk = () => { x.fillStyle = '#2b3a34'; x.fillRect(0, 0, 760, 448); x.fillStyle = '#ffffff0a'; for (let i = 0; i < 26; i++) { x.save(); x.translate(Math.random() * 760, Math.random() * 448); x.rotate(-.3); x.fillRect(-140, -9, 280, 18); x.restore(); } x.fillStyle = '#e9e2cf'; x.textAlign = 'center'; x.font = '62px "Faculty Glyphic", serif'; x.fillText('you', 200, 92); x.fillText('them', 560, 92); x.font = '250px "Faculty Glyphic", serif'; x.fillText(you, 200, 330); x.fillText(them, 560, 330); x.fillRect(377, 60, 6, 320); tx.needsUpdate = true; }; chalk(); document.fonts?.load('250px "Faculty Glyphic"').then(chalk, () => { });
  const bd = new T.Mesh(new T.PlaneGeometry(.95, .56), dynMat('#ffffff', { map: tx, light: l })); bd.position.set(b[0] - N[0] * .212, z0 + 1.52, b[2] - N[1] * .212); bd.rotation.y = AN; S.add(bd);
  // where it would go
  const dots = new T.InstancedMesh(new T.SphereGeometry(.036, 10, 8), new T.MeshBasicMaterial({ color: '#d2401c' }), 15), O = new T.Object3D(); dots.frustumCulled = false; dots.visible = false; S.add(dots);
  const p = new T.Vector3(), v = new T.Vector3(), from = new T.Vector3(), ax = new T.Vector3(), last = new T.Vector3(); let on = false, walk = 0, wind = 0, was = 0, fly = false, rest = 0, shots = 0, scored = 0, say = '', sayT = 0, grace = 0, won = 0, near = 0;
  const speed = w => 5.7 + 3.3 * (1 - Math.abs(1 - w / WIND)), D = Math.hypot(spot[0] - rim.x, spot[1] - rim.z);
  const hand = me => { const k = ss(0, .35, wind); from.set(me.x - N[0] * .20 + N[1] * .10, me.y + 1.02 + .56 * k, me.z - N[1] * .20 - N[0] * .10); return from; };
  const exact = () => { const c = Math.cos(UP), d = D - .20, h = rim.y - from.y; return Math.sqrt(G * d * d / (2 * c * c * (d * Math.tan(UP) - h))); };
  const aim = (s, o) => o.set(-N[0] * Math.cos(UP) * s, Math.sin(UP) * s, -N[1] * Math.cos(UP) * s), sayIt = (t, d = 4.5) => { say = t; sayT = d; };
  const throwIt = me => { hand(me); let s = speed(wind); const e = exact(); if (Math.abs(s - e) < .30) s = e + (s - e) * .12; p.copy(from); aim(s, v); { const dx = rim.x - from.x, dz = rim.z - from.z, L = Math.hypot(dx, dz), h = Math.cos(UP) * s; v.x = dx / L * h; v.z = dz / L * h; } fly = true; scored = 0; rest = 0; wind = 0; shots++; sound?.throw?.(); };
  const api = { here: null, look: null, lift: 0, goal: null, swayZ: 0, say: null, press: 0, away: 0, space: 0, get hold() { return on; }, get hush() { return won > 0 && won < 6; }, off() { },
    aim(d) { this.space = d; }, leave() { on = false; wind = 0; },
    play(k, me) { if (k !== 'hoop') return; on = true; walk = 3; grace = 1; wind = 0; was = 0; say = ''; fly = false; ball.visible = sh.visible = true; me.up = 0; return AN; },
    tick(dt, me) { dt = Math.min(dt, .05); if (won > 0 && won < 9) won += dt;
      if (on) { if (this.away && walk <= 0) this.leave(); me.v = 0; me.vx = me.vz = 0; const press = this.space || this.press;
        if (walk > 0) { walk -= dt; const dx = spot[0] - me.x, dz = spot[1] - me.z, L = Math.hypot(dx, dz); if (L < .15 || walk <= 0) { walk = 0; } else { const s = Math.min(4.6, .9 + L * 1.8), d = Math.min(L, s * dt); me.v = s; me.x += dx / L * d; me.z += dz / L * d; me.y = Z.height(me.x, me.z); me.h += wrap(Math.atan2(dx, dz) - me.h) * (1 - Math.exp(-dt * 9)); me.ph += s * dt * 2.35; } }
        else { me.h += wrap(AN + Math.PI - me.h) * (1 - Math.exp(-dt * 9)); if (!press) grace = 0; if (!fly && !grace) { if (press) { wind += dt; if (wind > WIND * 2) wind = 0; } else if (was) throwIt(me); } was = press && !grace && !fly; } }
      if (fly) { last.copy(p); const n = 4, h = dt / n; for (let i = 0; i < n; i++) { v.y -= G * h; const y1 = p.y; p.addScaledVector(v, h); const dx = p.x - rim.x, dz = p.z - rim.z, q = Math.hypot(dx, dz);
          if (!scored && v.y < 0 && y1 >= rim.y && p.y < rim.y) { if (q < .155) { scored = 1; v.set(-dx * 3, -1.5, -dz * 3); sound?.net?.(); you += 3; chalk(); if (you === them) sayIt(them === 61 ? 'Sixty-one all.' : 'Level.'); else if (you > them && !won) { won = .01; sayIt('That’s the game.', 5); sound?.cheer?.(); } else sayIt(you > them ? 'Showing off now.' : 'Two more.'); } else if (q < .36) { const u = q || 1; v.x = dx / u * 1.7; v.z = dz / u * 1.7; v.y = 1.8; sound?.rim?.(); } }
          if (scored && p.y > rim.y - .5) { p.x += (rim.x - p.x) * .15; p.z += (rim.z - p.z) * .15; }
          const f = (p.x - b[0]) * N[0] + (p.z - b[2]) * N[1], s = (p.x - b[0]) * N[1] - (p.z - b[2]) * N[0]; if (f < R + .03 && f > -.1 && Math.abs(s) < .8 && p.y > z0 + 2.6 && p.y < z0 + 3.72 && v.x * N[0] + v.z * N[1] < 0) { const k = 1.6 * (v.x * N[0] + v.z * N[1]); v.x -= k * N[0]; v.z -= k * N[1]; sound?.board?.(); }
          const g = Z.height(p.x, p.z) + R; if (p.y < g) { p.y = g; if (v.y < -.8) sound?.boot?.(-v.y); v.y = Math.abs(v.y) < .7 ? 0 : -v.y * .5; v.x *= .72; v.z *= .72; rest += .3; } } if (p.y < rim.y - 1.4) rest += dt; if (v.lengthSq() > .02) { ax.set(v.z, 0, -v.x).normalize(); ball.rotateOnWorldAxis(ax, -Math.hypot(v.x, v.z) * dt / R * .7); }
        if (rest > 1.7) { if (on) { fly = false; rest = 0; if (!scored && shots === 1) sayIt('Off the mark. The dots show where it goes.', 5); } else if (v.lengthSq() < .01) rest = 1.71; } }
      else if (on) p.copy(hand(me)); ball.position.copy(p); if (ball.visible) { const g = Z.height(p.x, p.z); sh.position.set(p.x, g + .02, p.z); }
      if (!on && !fly && ball.visible) { fly = true; v.set(0, 0, 0); scored = 1; rest = 0; }
      const show = on && !fly && wind > .05; dots.visible = show; if (show) { hand(me); const s = speed(wind), e = exact(); aim(Math.abs(s - e) < .30 ? e : s, v); for (let i = 0; i < 15; i++) { const t = .10 + i * .085; O.position.copy(from).addScaledVector(v, t); O.position.y -= G / 2 * t * t; O.scale.setScalar(1.15 - i * .035); O.updateMatrix(); dots.setMatrixAt(i, O.matrix); } dots.instanceMatrix.needsUpdate = true; }
      near += ((on ? 1 : 0) - near) * (1 - Math.exp(-dt * 2.2)); me.wide = near > .002 ? near : 0; sayT -= dt; if (won > 3 && on) { this.leave(); this.show = 'scoreboard'; } api.look = on ? { yaw: AN + .16, k: 3 } : null; api.say = sayT > 0 ? say : on && walk <= 0 && shots < 2 && !fly ? touch ? 'Hold, then let go. Swipe to walk off.' : 'Hold Space, then let go.' : null; },
    pose(m, me) { if (!on || walk > 0) return; const { arms, chest } = m.bones, k = fly ? ss(1.2, 0, rest) : ss(0, .35, wind), t = fly ? 1 : 0; arms.forEach(({ up, lo }, i) => { up.rotation.set(-.75 - 1.35 * k - .25 * t * k, 0, (i ? 1 : -1) * -.10); lo.rotation.x = -1.15 + .25 * k + .8 * t * k; }); chest.rotation.x = -.06 * k; m.head.rotation.x = -.16; if (!fly) m.root.position.y -= .03 * k; },
    lock(me) { return me; } };
  return api;
}
