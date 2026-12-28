// Munich: everything that moves. A mother let through a door, a table, a goodbye, and then seeing each other again.
import * as T from '../lib/three.module.min.js';
import { dynMat, U } from './world.js';
import { person, box } from './person.js';

// Zack's mother, as she was dressed that day (from Zack's own photo): a pale blue roll-neck, dark trousers, her hair in fine braids drawn back.
const LOOK = { skin: 2, body: 'medium', height: 'mid', hair: 'rows', hairC: 0, head: 'none', headC: 1, face: 'none', glasses: 'none', top: 'roll', topC: 4, bottom: 'trousers', bottomC: 9, shoeC: 9, extra: 'none', extraC: 1, emblem: 'none', fall: true, dye: '#a9cbe4' };
const PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turnTo = (a, b, k, dt) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * (1 - Math.exp(-k * dt)); };
// the brief's coordinates (three.js: z = -y)
const DOOR = [11, -12], BEHIND = [12.4, -12], SEAT = [4.2, -22.75], SEATH = 0, TABLE = [4.2, -22];
const GLASS = [4.25, -58.3], TR = { z0: -59.2, z1: -56.4, mine: [-5.5, 5.5], hers: [6.3, 17.3], dx: [0, 11.8] }, RIDE = 17;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const CHAIR = [4.95, -21.24, -2.89], ESC = { z0: -68, z1: -82, rise: 7, mine: -2.4, hers: 4.6, w: 1.1, flat: 1.2, v: .8 }, GATE = [12, -104];
const escH = z => ESC.rise * cl((-z + ESC.z0 - ESC.flat) / (ESC.z0 - ESC.z1 - 2 * ESC.flat)); // floor height on either escalator

export function munich(Z, { sound, cam, lite, calm } = {}) {
  const G = new T.Group(); Z.g.add(G);
  const light = { value: new T.Vector4(.78, .76, .72, 1) }, pane = (c, a, k = .5) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { c: { value: new T.Color(c) }, a: { value: a }, k: { value: k } }, vertexShader: 'varying vec3 w, n; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: 'varying vec3 w, n; uniform vec3 c; uniform float a, k; void main(){ vec3 v = normalize(cameraPosition - w); float f = pow(1. - abs(dot(normalize(n), v)), 3.); vec3 r = reflect(-v, normalize(n)); float s = smoothstep(.35, .5, fract((r.x + r.y * 1.4 + r.z) * 1.3)) * smoothstep(.75, .6, fract((r.x + r.y * 1.4 + r.z) * 1.3)); gl_FragColor = vec4(mix(c, vec3(1.02, 1.03, 1.06), min(1., f + s * .5)), clamp(a + k * f + .07 * s, 0., .96)); }' });
  const glass = pane('#e6eef0', .80, .2), clear = pane('#bcd2dc', .10), frame = dynMat('#8f9aa3', { gloss: .5, light }), dark = new T.MeshBasicMaterial({ color: '#0b0e14' }), lamp = new T.MeshBasicMaterial({ color: '#ffe2b0' });
  const tread = (c, line) => new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(c) }, line: { value: new T.Color(line) } }, vertexShader: 'varying vec3 p, n; void main(){ p = position; n = normal; gl_Position = projectionMatrix * modelViewMatrix *\n#ifdef USE_INSTANCING\n instanceMatrix *\n#endif\n vec4(position, 1.); }', fragmentShader: 'varying vec3 p, n; uniform vec3 c, line; void main(){ float w = fwidth(p.x) * 45., g = mix(smoothstep(.2, .5, abs(fract(p.x * 45.) - .5) * 2.), .5, clamp(w * 1.4 - .4, 0., 1.)); vec3 q = c * (n.y > .5 ? mix(.55, 1.15, g) : mix(.35, .75, g)); float e = max(smoothstep(.485, .492, abs(p.x)), n.y > .5 ? smoothstep(.140, .146, p.z) : 0.); gl_FragColor = vec4(mix(q, line, e), .5); }' }), stepM = tread('#6d747c', '#d9b23c');
  // glass: the long wall to the apron, the rails upstairs, the train's windows, the sides of the escalators
  { const P = (w, h, x, y, z, ry = 0, m = clear) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; q.renderOrder = 4; G.add(q); }; P(46, 8.2, -11.07, 4.5, -17, PI / 2); P(26, 4.5, 3, 9.4, -108); for (const [a, b] of [[-10, -4.1], [-.9, 3.1], [6.3, 16]]) P(b - a, .95, (a + b) / 2, 7.56, -82.03, 0, pane('#b7d3dc', .20)); P(18, .95, 1.1, 7.56, -91, PI / 2, pane('#b7d3dc', .20));
    for (const [a, b] of [[-5.5, -.8], [.8, 5.5], [6.3, 11], [12.6, 17.3]]) for (const z of [-56.42, -59.18]) P(b - a, 1.18, (a + b) / 2, 1.5, z); for (const x of [5.5, 6.3]) P(2.6, 1.4, x, 1.42, -57.8, PI / 2, pane('#a9c6d2', .015, .10)); for (const z of [-56.05, -59.55]) for (const [a, b] of [[-16, -.9], [.9, 10.9], [12.7, 22]]) P(b - a, 1.8, (a + b) / 2, 1.4, z);
    const side = pane('#b9cdf2', .13); for (const cx of [ESC.mine, ESC.hers]) for (const q of [-1, 1]) { const g = new T.BufferGeometry(), x = cx + q * .65, V = []; for (const [z, y] of [[-68.3, 0], [-69.2, 0], [-80.8, 7], [-81.7, 7]]) V.push(x, y + .30, z, x, y + 1.0, z); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6, 6, 5, 7]); g.computeVertexNormals(); const m = new T.Mesh(g, side); m.renderOrder = 4; G.add(m); } }
  // a sliding leaf: glass in a thin frame; `ax` is the axis it slides along
  const leaf = (w, h, m, ax) => { const g = new T.Group(), p = new T.Mesh(ax === 'x' ? box(w, h, .03) : box(.03, h, w), m), s = new T.Mesh(ax === 'x' ? box(w, .05, .05) : box(.05, .05, w), frame), s2 = s.clone(); p.position.y = h / 2; s.position.y = .03; s2.position.y = h; g.add(p, s, s2); G.add(g); return g; };
  // the frosted door she was let through: two leaves in the wall x=11, sliding along z
  const frost = [-1, 1].map(q => { const l = leaf(.9, 2.3, glass, 'z'); l.position.set(DOOR[0], 0, DOOR[1] + q * .45); l.userData.q = q; return l; }); let frostK = 0;
  // train and platform doors: [leafA, leafB, x, z], near side (platform y=56) and far side
  const doors = { near: [], far: [] }; for (const x of TR.dx) { for (const [z, m, side] of [[-56.0, clear, 'near'], [TR.z1, clear, 'near'], [TR.z0, clear, 'far'], [-59.6, clear, 'far']]) for (const q of [-1, 1]) { const l = leaf(.7, 2.15, m, 'x'); l.position.set(x + q * .35, 0, z); l.userData = { q, x }; doors[side].push(l); } } let nearK = 1, farK = 0;
  const slide = (L, k) => { for (const l of L) l.position.x = l.userData.x + l.userData.q * (.35 + .68 * k); };
  // the tunnel: darkness on both sides while it rides, and lamps sliding past
  const NL = calm ? 6 : 12, SP = 28 / NL, tun = new T.Group(); G.add(tun); for (const z of [-56.22, -59.38]) { const d = new T.Mesh(new T.PlaneGeometry(26, 3.4), dark); d.position.set(6, 1.7, z); if (z < -58) d.rotation.y = PI; d.material.side = T.DoubleSide; tun.add(d); }
  const lights = new T.InstancedMesh(box(.9, .07, .02), lamp, NL * 2); lights.frustumCulled = false; tun.add(lights); tun.visible = false; const O = new T.Object3D(); let run = 0;
  // escalators: instanced steps that sink flat into the landings, a black handrail and a soft light line
  const NS = 40, PITCH = 14 / NS * 1.0, steps = new T.InstancedMesh(box(1, .32, PITCH - .012), stepM, NS * 2), dummy = 0; steps.frustumCulled = false; G.add(steps); let roll = 0;
  const layStep = () => { for (let e = 0; e < 2; e++) for (let i = 0; i < NS; i++) { const d = ((i + roll) % NS) * PITCH, z = ESC.z0 - d, y = cl(Math.ceil((-z + ESC.z0 - ESC.flat - .001) / PITCH - .5) * 0 + escH(z), 0, ESC.rise), n = e * NS + i; O.position.set(e ? ESC.hers : ESC.mine, y - .152, z); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); O.updateMatrix(); steps.setMatrixAt(n, O.matrix); } steps.instanceMatrix.needsUpdate = true; }; layStep();

  // ---- her
  const p = person(LOOK), R = p.root, { arms, chest } = p.bones; G.add(R); R.position.set(BEHIND[0], 0, BEHIND[1]); R.rotation.y = -PI / 2;
  let st = 0, clock = 0, ph = 0, spd = 0, hug = 0, seenT = 0, open = 0, talk = 0, tS = 0, wav = 0, hand = 0, gaze = 0, ride = null, rideT = 0, inCab = 0, rode = false, eu = 0, turned = 0, gone = false, seen = 0, met = false, absent = false, sat = 0, wasHere = null;
  const walk = (tx, tz, v, dt, stopAt = .06) => { const dx = tx - R.position.x, dz = tz - R.position.z, d = Math.hypot(dx, dz); if (d <= stopAt + .03) { spd = ease(spd, 0, 10, dt); return true; } const s = Math.min(v, Math.max(.35, (d - stopAt) * 2.2)); spd = ease(spd, s, 5, dt); const m = Math.min(d - stopAt, spd * dt); R.position.x += dx / d * m; R.position.z += dz / d * m; R.rotation.y = turnTo(R.rotation.y, Math.atan2(dx, dz), 9, dt); ph += spd * dt * 2.35; return false; };
  let leg = 0; const route = (L, v, dt, stop = .08) => { const p = L[leg]; if (!p) return true; if (leg < L.length - 1) { if (Math.hypot(p[0] - R.position.x, p[1] - R.position.z) < .4) leg++; else walk(p[0], p[1], v, dt, -.6); return false; } if (walk(p[0], p[1], v, dt, stop)) { leg++; return true; } return false; };
  const IN = [[3.4, -17.6], [2.35, -20.9], [2.75, -22.5], SEAT], OUT = [[2.75, -22.5], [2.35, -20.9], [2.7, -19.5]]; // round the table, not through it
  const face = (x, z, dt, k = 6) => { R.rotation.y = turnTo(R.rotation.y, Math.atan2(x - R.position.x, z - R.position.z), k, dt); };
  const headTo = (me, k) => { let a = Math.atan2(me.x - R.position.x, me.z - R.position.z) - R.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); const dy = (me.y ?? 0) - R.position.y; p.head.rotation.y = mix(p.head.rotation.y, cl(a, -1.25, 1.25), k); p.head.rotation.x = mix(p.head.rotation.x, cl(-dy * .12, -.3, .3), k); chest.rotation.y += cl(a, -.5, .5) * .35 * k; };
  const inMine = me => me.x > TR.mine[0] && me.x < TR.mine[1] && me.z > TR.z0 && me.z < TR.z1;
  const toCabin = () => { R.position.set(8.4, 0, -57.8); R.rotation.y = 0; st = 6; spd = 0; frostK = 0; };

  const riding_ = () => ride !== null, lift_ = me => Math.abs(me.x - ESC.mine) < .7 && me.z < ESC.z0 + .3 && me.z > ESC.z1 - .2;
  function tick(dt, me) {
    dt = Math.min(dt, .05); clock += dt; if (film && api.here) api.leave(); const here = api.here === 'mama' || !!film?.sit; sat = ease(sat, here ? 1 : 0, 3.2, dt); if (here && wasHere !== here) sat = Math.max(sat, .02); wasHere = here; const t = clock, dx = me.x - R.position.x, dz = me.z - R.position.z, d = Math.hypot(dx, dz); let lift = 0, sitting = false, wantOpen = 0, wantWave = 0, wantHand = 0, wantGaze = 0, gest = 0;
    // forgiving: wherever she is in the story, if the visitor is already in the cabin she is in hers
    if (st < 6 && inMine(me)) { absent = !met; toCabin(); if (absent) R.visible = false; } // if you ran straight past her, she isn't in the next cabin either
    if (st === 0) { spd = 0; if (Math.hypot(me.x - DOOR[0], me.z - DOOR[1]) < (calm ? 11 : 14)) { frostK = ease(frostK, 1, 2.2, dt); if (frostK > .55) st = 1; } }
    else if (st === 1) { // through the door, a few quick steps, then all the way in
      frostK = ease(frostK, R.position.x < 9.5 ? 0 : 1, 2.5, dt); const v = calm ? 1.3 : api.dash || film && d > 2 && R.position.x < 10.6 ? 4.3 : d > 1.6 ? Math.max(d > 6 && (me.v ?? 0) < 1 ? 1.35 : 2.9, Math.min(6.4, (me.v ?? 0) + 1.3)) : 1.2; /* she isn't going to let you walk past */ const ahead = d > 1.6 ? Math.min(.7, d * .12) : 0, near = walk(me.x + (me.vx ?? 0) * ahead, me.z + (me.vz ?? 0) * ahead, v, dt, .44); wantOpen = ss(4.6, 1.8, d); wantGaze = 1;
      if (near || d < ((me.v ?? 0) > 1 ? 1.7 : .75)) { met = true; hug += dt; if (hug < 1.6) { const k = Math.exp(-dt * 16); me.vx = (me.vx ?? 0) * k; me.vz = (me.vz ?? 0) * k; } face(me.x, me.z, dt); } if (hug > (film ? 4 : 5) || (hug > 1.2 && d > 2.6)) { st = 2; leg = 0; }
      if (!met && R.position.x < 10.2) seenT += dt; // you see her, and you run too; the two of you meet in the middle
    } else if (st === 2) { wantOpen = 0; wantGaze = ss(2, 4, d) * .0 + .6; if (route(IN, film ? 1.45 : 1.15, dt)) { st = 3; tS = 0; } if (leg === 3) { sitting = true; R.rotation.y = turnTo(R.rotation.y, SEATH, 30, dt); } }
    else if (st === 3) { // at the table: small gestures while the visitor is near; she keeps her eyes on them
      sitting = true; tS += dt; R.rotation.y = turnTo(R.rotation.y, SEATH, 6, dt); const by = Math.hypot(me.x - TABLE[0], me.z - TABLE[1]); if (by < 3.2) talk += dt; gest = by < 3.2 ? 1 : 0; wantGaze = 1;
      if ((talk > 7 && by > 4.6) || me.z < -32 || (tS > 14 && by > 9) || (film && tS > 11)) { st = 4; tS = leg = 0; }
    } else if (st === 4 && !route(OUT, 1.1, dt, .1)) { wantGaze = .6; if (leg === 0) { sitting = true; R.rotation.y = turnTo(R.rotation.y, SEATH, 30, dt); } }
    else if (st === 4) { tS += dt; spd = ease(spd, 0, 8, dt); face(me.x, me.z, dt, 3); wantGaze = 1; wantWave = ss(.7, 1.3, tS) * ss(4.4, 3.6, tS); if (tS > 4.6) { st = 5; tS = 0; } }
    else if (st === 5) { // away to the right, not looking back
      tS += dt; const a = R.position.z < -14.5 ? walk(9.4, -12, 1.2, dt, .3) : walk(BEHIND[0] + 1, -12, 1.2, dt, .1); frostK = ease(frostK, R.position.x > 8 ? 1 : 0, 2.5, dt); if (R.position.z >= -14.5 && a) { toCabin(); } }
    else if (st === 6) { // in her cabin
      frostK = ease(frostK, 0, 2.5, dt); inCab = inMine(me) ? inCab + dt : 0; if (ride === null && !rode && inCab > 1.2) { ride = 0; rideT = 0; sound?.bell?.(); }
      if (ride !== null) { rideT += film ? dt * 1.15 : dt; ride = cl(rideT / RIDE); nearK = ease(nearK, 0, 3, dt);
        const notice = ss(.34, .44, ride); if (notice > 0) { walk(7.15, -57.35, .8, dt, .05) && face(me.x, me.z, dt, 4); wantGaze = notice; wantHand = ss(.46, .56, ride); seen = 1; } else { spd = ease(spd, 0, 8, dt); R.rotation.y = turnTo(R.rotation.y, 0, 3, dt); }
        if (rideT >= RIDE) { ride = null; rode = true; tS = 0; }
      } else if (rode) { tS += dt; farK = ease(farK, 1, 2.2, dt); wantGaze = .8; wantHand = ss(1.2, 0, tS); if (tS > 1.6 && walk(11.8, -58.3, clamp(1.1 + (R.position.z - me.z - 1) * .45, 1.1, 3.1), dt, .1)) st = 7; }
      else { spd = ease(spd, 0, 8, dt); nearK = ease(nearK, 1, 3, dt); }
    } else if (st === 7) { // out on the far side, to the foot of her escalator; she steps on when the visitor does
      farK = ease(farK, 1, 2.2, dt); const hurry = clamp(1.15 + (R.position.z - me.z - 1) * .45, 1.15, 3.1), out = R.position.z > -60.2 ? walk(11.8, -60.6, hurry, dt, .1) : walk(ESC.hers, ESC.z0 + .5, hurry, dt, .08); if (R.position.z <= -60.2 && out) { face(ESC.hers, ESC.z1, dt, 4); if (me.z < ESC.z0 + 1.2) st = 8; }
    } else if (st === 8) { // going up side by side: she rises exactly as the visitor does, and holds the look
      const u = cl((ESC.z0 - me.z) / (ESC.z0 - ESC.z1)); eu = Math.max(eu, Math.min(u > .02 ? u + .13 : 0, eu + ESC.v * 2.2 / 14 * dt)); spd = ease(spd, 0, 8, dt); R.position.x = ease(R.position.x, ESC.hers, 4, dt); R.position.z = ESC.z0 + .5 - eu * 15; R.rotation.y = turnTo(R.rotation.y, PI, 4, dt);
      const k = ss(.08, .22, eu); wantGaze = k; wantWave = ss(.3, .42, eu) * ss(.98, .9, eu); if (eu >= 1) { st = 9; tS = 0; }
    } else if (st === 9) { // to her gate; one look back, then she goes
      tS += dt; if (turned < 2.6 && R.position.z < -92) { turned += dt; spd = ease(spd, 0, 8, dt); face(me.x, me.z, dt, 3.5); wantGaze = 1; wantWave = ss(.5, 1, turned) * ss(2.5, 2, turned) * .8; }
      else if (walk(R.position.z > -90 ? 8 : GATE[0], R.position.z > -90 ? -91 : GATE[1] - 3, 1.1, dt, .25) && R.position.z < -100) { gone = true; R.visible = false; st = 10; }
    }
    // floor under her
    if (st >= 8) R.position.y = st === 8 ? escH(R.position.z) : ESC.rise; else R.position.y = 0;
    api.dash = st === 1 && !met && !here && seenT > (film ? .75 : .3) && seenT < 6 ? { x: R.position.x, z: R.position.z, v: calm ? 2.2 : 5.6 } : null; api.held = st === 1 && met && !here && hug < 2.4; api.shot = null;
    // the pose: walk cycle first, then what she is doing laid over it
    open = ease(open, wantOpen, 5, dt); wav = ease(wav, wantWave, 5, dt); hand = ease(hand, wantHand, 3, dt); gaze = ease(gaze, wantGaze, 4, dt);
    if (!gone) { p.animate(t, ph, sitting ? 0 : Math.min(1.5, spd / 1.25));
      if (sitting) { p.sit(); R.position.y = .46; const g = gest * (calm ? .5 : 1), a = Math.sin(t * 1.7) * .5 + .5, b = Math.sin(t * 1.1 + 1) * .5 + .5; arms[1].lo.rotation.x = -.95 - .55 * a * g; arms[1].up.rotation.x = -.42 - .22 * a * g; arms[0].lo.rotation.x = -.95 - .3 * b * g; chest.rotation.x = .06 + .04 * Math.sin(t * .6) * g; p.head.rotation.z = Math.sin(t * .8) * .06 * g; }
      if (open > .01) for (let i = 0; i < 2; i++) { const q = i ? 1 : -1, { up, lo } = arms[i]; up.rotation.x = mix(up.rotation.x, -1.25 + .25 * ss(0, 1.5, hug), open); up.rotation.z = mix(up.rotation.z, q * mix(.75, .28, ss(0, 1.2, hug)), open); lo.rotation.x = mix(lo.rotation.x, -.35 - .5 * ss(0, 1.2, hug), open); chest.rotation.x += .05 * open; }
      if (hand > .01) { const { up, lo } = arms[1]; up.rotation.x = mix(up.rotation.x, -1.45, hand); up.rotation.z = mix(up.rotation.z, .2, hand); lo.rotation.x = mix(lo.rotation.x, -.75, hand); }
      p.wave(wav, calm ? t * .5 : t * .75); if (gaze > .01) headTo(me, gaze); }
    if (hug > 0 && st === 1 && (me.v ?? 0) < .4) { me.h = turnTo(me.h, Math.atan2(R.position.x - me.x, R.position.z - me.z), 5, dt); p.head.rotation.z = mix(p.head.rotation.z, .22, open); }
    if (rode && st > 6 && me.z > -48) { st = 0; hug = seenT = talk = tS = eu = turned = rideT = inCab = farK = 0; nearK = 1; rode = gone = false; met = absent = false; R.visible = true; R.position.set(BEHIND[0], 0, BEHIND[1]); R.rotation.y = -PI / 2; } // walked all the way back: it can happen again
    api.look = riding_() ? { yaw: -PI / 2, k: 1.8 } : st === 8 && eu < .97 && lift_(me) ? { yaw: -.72 * ss(.04, .22, eu), k: 1.6 } : null;
    if (film) direct(dt, me, d);
    // things that move
    for (const l of frost) l.position.z = DOOR[1] + l.userData.q * (.45 + .86 * frostK);
    if (ride === null && !rode) nearK = ease(nearK, 1, 3, dt); slide(doors.near, nearK); slide(doors.far, farK);
    const riding = ride !== null; tun.visible = riding; if (riding) { const v = ss(0, .3, ride) * ss(1, .72, ride) * (calm ? 7 : 16); run += v * dt; for (let i = 0; i < NL * 2; i++) { const s = i < NL ? 0 : 1, x = 20 - ((i % NL) * SP + run + s * SP * .5) % 28; O.position.set(x, 2.25, s ? -59.34 : -56.26); O.rotation.set(0, 0, 0); O.scale.set(1 + v * .12, 1, 1); O.updateMatrix(); lights.setMatrixAt(i, O.matrix); } lights.instanceMatrix.needsUpdate = true;
      if (!calm) { const sw = Math.sin(t * 2.3) * .012 * v / 16 + (ss(0, .1, ride) * ss(.3, .12, ride) - ss(.72, .86, ride) * ss(1, .9, ride)) * .03; chest.rotation.z += sw; R.rotation.z = sw * .5; } } else R.rotation.z = 0;
    roll = (roll + ESC.v / PITCH * dt * (calm ? .7 : 1)) % NS; layStep();
    if (Math.abs(me.x - ESC.mine) < ESC.w / 2 + .1 && me.z < ESC.z0 + .3 && me.z > ESC.z1 - .2) lift = ESC.v * (calm ? .7 : 1) * (st === 7 && !lateFor(dt) ? .3 : 1);
    api.say = !absent && ride !== null && ride > .40 ? 'Mama, in the next cabin.' : film?.say ?? null; api.ride = ride; api.lift = lift; api.stage = st; api.swayZ = riding && !calm ? R.rotation.z : 0;
  }
  // ---- the whole of it, playing by itself: you arrive, and nobody has to do anything until the plane
  const aim = (x, y, z, tx, ty, tz, f) => ({ x, y, z, yaw: Math.atan2(x - tx, z - tz), pitch: Math.atan2(ty - y, Math.hypot(tx - x, tz - z)), f }), thin = () => innerWidth < innerHeight * .8;
  const pair = (me, d, a, near) => { const x = (me.x + R.position.x) / 2, z = (me.z + R.position.z) / 2, D = near + d * (thin() ? 1.5 : .72); return aim(x + Math.sin(a) * D, 1.55, z + Math.cos(a) * D, x, 1.12, z, thin() ? 54 : 40); };
  const WORDS = ['I was flying to South Africa with a layover here. Mama flew to Germany just to be in the airport, so that we could meet.', 'She had to ask them to let her through to the international side. They did, and we had a burger.'];
  let film = null; const mine = (L, v) => { const p = L[film.leg]; if (!p) return true; if (Math.hypot(p[0] - rode_.x, p[1] - rode_.z) < (film.leg < L.length - 1 ? .7 : .35)) { film.leg++; return film.leg >= L.length; } api.dash = { x: p[0], z: p[1], v }; api.held = false; return false; }, rode_ = { x: 0, z: 0 };
  const to = step => { film.step = step; film.t = film.leg = 0; };
  function direct(dt, me, d) { const F = film, her = R.position, turn = (x, z) => { if ((me.v ?? 0) < .4) me.h = turnTo(me.h, Math.atan2(x - me.x, z - me.z), 5, dt); }; F.t += dt; F.all += dt; rode_.x = me.x; rode_.z = me.z; if (F.step !== 'meet') { api.dash = null; api.held = true; }
    if (F.step === 'in') { if (F.t > .9) mine([[0, -6.2]], 2.6); F.say = F.t > .5 ? WORDS[0] : null; if (st > 0) to('meet'); }
    else if (F.step === 'meet') { api.held = !api.dash; if (st === 1 && !met && seenT > .1) F.on = 1; if (F.on) { F.d = F.d === undefined ? d : ease(F.d, d, 4, dt); F.a = (F.a ?? -.42) - dt * (met ? .05 : 0); api.shot = pair(me, F.d, F.a, thin() ? 3.6 : 3.1); } if (st > 1) { F.say = null; to('table'); } if (F.t > 9 && !met) api.leave(); }
    else if (F.step === 'table') { if (F.t > 5.4 || F.sit) api.shot = thin() ? aim(-.9, 1.75, -18.3, 4.15, .92, -22.1, 50) : aim(.5, 1.5, -20.1, 4.3, 1.0, -21.95, 40); if (!F.sit && F.t > .5 && mine([[4.9, -18.4], [4.95, -20.45]], 2.0)) F.sit = 1; if (st === 3) F.say = tS > .8 && tS < 9 ? WORDS[1] : null; if (st === 4) { F.sit = 0; to('bye'); } }
    else if (F.step === 'bye') { api.shot = aim(...(thin() ? [-1.6, 1.6, -18.4] : [-1.5, 1.5, -18.2]), 3.0, 1.1, -19.0, thin() ? 54 : 42); if (F.t > .9 && mine([[4.6, -19.2], [3.75, -18.45]], 1.3)) turn(her.x, her.z); if (st === 5) to('apart'); }
    else if (F.step === 'apart') { mine([[1.4, -23.5], [.3, -34], [0, -44], [0, -54.5], [0, -57.8]], F.t < 3 ? 1.7 : 3.7); if (me.z < -55.9) api.shot = { ...aim(-3.6, 1.8, -57.85, 4, 1.25, -57.9, thin() ? 62 : 50), cut: true }; else if (F.t < 4.2) api.shot = aim(...(thin() ? [-6.6, 1.8, -18.2] : [-4.6, 1.7, -18.6]), 3.2, 1.0, -18.6, thin() ? 62 : 50); if (ride !== null) to('train'); }
    else if (F.step === 'train') { if (F.t < 1.2) api.shot = aim(-3.6, 1.8, -57.85, 4, 1.25, -57.9, thin() ? 62 : 50); if (ride > .30) mine([GLASS], 1.2); if (rode) to('off'); }
    else if (F.step === 'off') { if (F.t > 1.5 && me.z > -64.2) api.shot = { ...aim(-4.4, 1.7, -66.2, 4.2, 1.05, -59.9, thin() ? 62 : 48), cut: true }; if (F.t > 1.0 && mine([[.2, -58.35], [0, -61.2], [-2.0, -65], [-2.4, -68.6]], 2.3)) to('up'); }
    else if (F.step === 'up') { if (thin() && eu > .06 && eu < 1) { const y = me.y ?? 0; api.shot = aim(me.x - 1.25, y + 2.0, me.z + 1.15, her.x - .9, her.y + 1.25, her.z + .1, 58); } if (me.z < ESC.z1 - .1) to('top'); }
    else if (F.step === 'top') { const there = mine([[-2.7, -85], [-3.2, -89.5]], 1.5); if (there && st === 9) { turn(her.x, her.z); api.look = { yaw: Math.atan2(me.x - her.x, me.z - her.z), k: 1.5 }; } if (there && (gone || turned >= 2.6 && R.position.z < -94)) to('gate'); }
    else if (F.step === 'gate') { if (mine([[-5.4, -94.2], [-5.95, -98], [-6, -102.6]], 1.9)) to('board'); }
    else if (F.step === 'board' && F.t > 1.1) { film = null; api.film = api.hush = false; api.show = 'boarding'; }
  }
  const again = () => { st = 0; hug = seenT = talk = tS = eu = turned = rideT = inCab = farK = spd = leg = sat = open = wav = hand = 0; nearK = 1; ride = null; rode = gone = met = absent = false; late = 0; R.visible = true; R.position.set(BEHIND[0], 0, BEHIND[1]); R.rotation.set(0, -PI / 2, 0); p.stand(); };
  let late = 0; const lateFor = dt => (late += dt) > 14; const api = { here: null, say: null, dash: null, held: false, shot: null, film: false, hush: false, begin() { again(); film = { step: 'in', t: 0, all: 0, leg: 0, say: null }; api.film = api.hush = true; }, leave() { if (!film) return; film = null; api.film = api.hush = api.held = false; api.dash = api.shot = null; }, get step() { return film?.step; }, seat() { met = true; if (st < 3) { st = 3; tS = 0; hug = 0; R.position.set(SEAT[0], 0, SEAT[1]); R.rotation.y = SEATH; } }, get goal() { return ride !== null && ride > .30 ? GLASS : null; }, tick, G, ride: null, lift: 0, look: null, pose(m, me) { if (sat > .02) { const r = m.root, k = ss(0, .75, sat), e = ss(.5, 1, k); m.sat = true; r.position.set(mix(me.x, CHAIR[0], k), mix(me.y, .47, k), mix(me.z, CHAIR[1], k)); r.rotation.y = me.h + Math.atan2(Math.sin(CHAIR[2] - me.h), Math.cos(CHAIR[2] - me.h)) * k; if (k > .5) { m.sit(); const { arms, chest } = m.bones, t = clock; chest.rotation.x = .07; arms[0].up.rotation.x = -.46; arms[0].lo.rotation.x = -.98 - .08 * Math.sin(t * .9) * e; arms[1].up.rotation.x = -.46; arms[1].lo.rotation.x = -.98; m.head.rotation.y = mix(m.head.rotation.y, .20, e); } return; } if (m.sat) { m.sat = false; m.stand(); } const d = Math.hypot(me.x - R.position.x, me.z - R.position.z); if (st !== 1 || open < .02 || d > 3.6) return; const k = open * ss(3.6, 1.4, d); for (let i = 0; i < 2; i++) { const q = i ? 1 : -1, { up, lo } = m.bones.arms[i]; up.rotation.x = mix(up.rotation.x, i ? -1.0 : -1.3, k); up.rotation.z = mix(up.rotation.z, q * mix(.6, .20, ss(0, 1.2, hug)), k); lo.rotation.x = mix(lo.rotation.x, -.55 - .4 * ss(0, 1.2, hug), k); } m.head.rotation.z = mix(m.head.rotation.z, .22, k * ss(0, .6, hug)); }, stage: 0, swayZ: 0, her: R, escH, lock(me) { if (inMine(me) || Math.abs(me.x) < 1 && me.z < -56 && me.z > -59.7) { if (!rode) me.z = Math.max(me.z, -58.62); else me.z = Math.min(me.z, -57.0); } if (api.ride !== null) { me.x = cl(me.x, TR.mine[0] + .35, TR.mine[1] - .35); me.z = cl(me.z, TR.z0 + .35, TR.z1 - .35); } return me; } };
  if (location.hash === '#mama') api.seat(); return api;
}
