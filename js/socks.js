// Inside the house: polished boards, so a run ends in a slide. One of them creaks.
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const CREAK = [[1.05, -2.35], [-1.35, -5.6], [-1.2, -11.3]];
export function socks(Z, { sound } = {}) {
  let k = 0, top = 0, sliding = 0, on = -1, rest = 0;
  return { here: null, look: null, lift: 0, goal: null, swayZ: 0, say: null, leave() { }, off() { }, lock: me => me,
    tick(dt, me) { top = Math.max(me.v, top - dt * 9); const go = me.easy && me.v > 1.2 && !me.up; if (go && !sliding && top > 3.2) { sliding = 1; sound?.slide?.(); } if (!me.easy || me.v < .35) sliding = 0; k += ((sliding ? 1 : 0) - k) * (1 - Math.exp(-dt * 9)); rest -= dt;
      const i = CREAK.findIndex(([x, z]) => Math.hypot(me.x - x, me.z - z) < .5); if (i >= 0 && i !== on && rest <= 0 && !me.up) { sound?.creak?.(i); rest = .5; } on = i; },
    pose(m, me) { if (k < .02) return; const { arms, legs, chest } = m.bones, w = Math.sin(me.t * 13) * .10; arms.forEach(({ up, lo }, i) => { const q = i ? 1 : -1; up.rotation.x += (-.30 + w * q - up.rotation.x) * k; up.rotation.z += (q * 1.10 - up.rotation.z) * k; lo.rotation.x += (-.25 - lo.rotation.x) * k; }); legs?.forEach(({ thigh, shin }, i) => { thigh.rotation.x += ((i ? -.42 : .10) - thigh.rotation.x) * k; shin.rotation.x += ((i ? .22 : .38) - shin.rotation.x) * k; }); chest.rotation.x += (-.14 - chest.rotation.x) * k; m.root.position.y -= .035 * k; } }; }
