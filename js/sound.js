// Everything you hear is made here.
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function makeSound(Ctx = () => new AudioContext()) {
  let ac, out, bus = {}, ring, radio, crackle, engine, putt, putter, muted = false, lastStep = 0, nextWave = 0, drone;
  const buf = (sec, f, ch = 1) => { const b = ac.createBuffer(ch, sec * ac.sampleRate, ac.sampleRate); for (let c = 0; c < ch; c++) f(b.getChannelData(c), ac.sampleRate, c); return b; };
  const gain = (v, to = out) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  const filt = (type, f, q, to) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const loop = (b, to, rate = 1) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(); return s; };
  let white;
  function start() {
    try { build(); } catch (e) { console.warn('No sound:', e.message); ac = null; }
  }
  function build() {
    if (ac) { ac.resume?.(); return; } ac = Ctx();
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.connect(ac.destination); out = gain(muted ? 0 : .9, lim);
    white = buf(4, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }, 2);
    const brown = buf(6, d => { let v = 0; for (let i = 0; i < d.length; i++) { v = (v + (Math.random() * 2 - 1) * .03) * .996; d[i] = v * 3; } const n = 4000; for (let i = 0; i < n; i++) d[d.length - n + i] = d[d.length - n + i] * (1 - i / n) + d[i] * i / n; }, 2);
    bus.wind = gain(0); loop(brown, filt('lowpass', 420, .4, bus.wind));
    bus.rain = gain(0); loop(white, filt('highpass', 900, .3, filt('lowpass', 7200, .3, bus.rain))); bus.patter = gain(0); loop(buf(3, d => { for (let k = 0; k < 900; k++) { const o = Math.random() * d.length | 0, a = Math.random() ** 3 * .8, f = 1800 + Math.random() * 3800, n = 260; for (let i = 0; i < n; i++) d[(o + i) % d.length] += a * Math.sin(TAU * f * i / 48000) * Math.exp(-i / 60); } }, 2), bus.patter);
    bus.crickets = gain(0); for (const [f, r, p] of [[4300, 13, 0], [4720, 17, 1.4], [3900, 11, .7]]) loop(buf(4, (d, sr) => { for (let i = 0; i < d.length; i++) { const t = i / sr, c = (t + p) % 2, on = c < 1.15 ? 1 : 0; d[i] = Math.sin(TAU * f * t) * Math.max(0, Math.sin(TAU * r * t)) ** 3 * on * .16; } }), bus.crickets);
    bus.sea = gain(0); bus.city = gain(0); loop(brown, filt('lowpass', 170, .5, bus.city), .7);
    // a bell ringing in twos, placed where the phone stands
    ring = { g: gain(0), p: ac.createPanner() }; Object.assign(ring.p, { panningModel: 'HRTF', distanceModel: 'inverse', refDistance: 2.2, rolloffFactor: 1.45, maxDistance: 200 });  ring.lp = filt('lowpass', 6000, .2, ring.p); ring.p.connect(ring.g);
    loop(buf(3, (d, sr) => { for (const b of [0, .62]) for (let h = 0; h < 11; h++) { const o = (b + h * .045) * sr | 0; for (const [f, a, k] of h % 2 ? [[1310, 1, 7], [3170, .5, 14], [5240, .22, 24]] : [[1560, 1, 7], [3730, .45, 14], [6010, .2, 24]]) for (let i = 0; i < sr * .7; i++) d[(o + i) % d.length] += .15 * a * Math.sin(TAU * f * i / sr) * Math.exp(-i / sr * k); } }), ring.lp);
    crackle = gain(0); loop(buf(4, (d, sr) => { for (let k = 0; k < 150; k++) { const o = Math.random() * d.length | 0, a = Math.random() ** 4, n = 60 + Math.random() * 300 | 0; for (let i = 0; i < n; i++) d[(o + i) % d.length] += a * (Math.random() * 2 - 1) * Math.exp(-i / (n * .2)); } }), crackle);
    engine = gain(0); for (const [f, a] of [[62, .5], [93, .35], [124.6, .3], [187, .14]]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(filt('lowpass', 420, 1, gain(a * .5, engine))); o.start(); }
    putt = gain(0); putter = loop(buf(1, (d, sr) => { for (let k = 0; k < 16; k++) { const o = (k / 16 + (k % 2) * .006) * sr | 0, a = .8 + .2 * Math.sin(k * 2.4); for (let i = 0; i < sr * .055; i++) d[(o + i) % d.length] += a * (Math.sin(TAU * 88 * i / sr) * .8 + Math.sin(TAU * 171 * i / sr) * .4 + (Math.random() * 2 - 1) * .35) * Math.exp(-i / sr * 62); } }), filt('lowpass', 900, .6, putt));
    drone = gain(0); for (const [f, a] of [[55, .5], [82.5, .3], [110.4, .22], [165.3, .1]]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(filt('lowpass', 260, 2, gain(a * .5, drone))); o.start(); }
    ac.resume?.()?.catch?.(() => { });
  }
  async function tune() { // an original amapiano track for the radio by the fire (made by site-film/music/braai.py)
    try { const b = await ac.decodeAudioData(await (await fetch('sound/braai.mp3')).arrayBuffer()), a = b.getChannelData(0), skip = 1105 / 44100, len = 68.571428, s = ac.createBufferSource(); s.buffer = b; s.loop = true; if (b.duration > len + skip) { s.loopStart = skip; s.loopEnd = skip + len; } s.connect(radio.box); s.connect(radio.clean); s.start(0, skip); } catch (e) { console.warn('No music:', e.message); } }
  const to = (p, v, t = .25) => p.setTargetAtTime(v, ac.currentTime, t);
  function tone(f, t = 0, d = .2, v = .1, type = 'sine', end, dest) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (end) o.frequency.exponentialRampToValueAtTime(end, n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .005); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(dest || out); o.start(n); o.stop(n + d + .03); }
  function hiss(t, d, v, type, f0, f1, q = .7, attack = .01) { if (!ac) return; const s = ac.createBufferSource(), g = ac.createGain(), n = ac.currentTime + t; s.buffer = white; s.loop = true; const l = filt(type, f0, q, g); l.frequency.setValueAtTime(f0, n); l.frequency.exponentialRampToValueAtTime(f1, n + d); g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(v, n + attack); g.gain.exponentialRampToValueAtTime(.0001, n + d); s.connect(l); g.connect(out); s.start(n, Math.random() * 3); s.stop(n + d + .05); }
  return {
    toot() { for (const t of [0, .2]) for (const f of [392, 494]) tone(f, t, .15, .05, 'sawtooth', f * .97); }, chirp() { tone(880, 0, .07, .025, 'triangle'); tone(1174, .08, .1, .025, 'triangle'); },
    start, tone, get ctx() { return ac; }, get muted() { return muted; },
    mute(m) { muted = m; if (ac) to(out.gain, m ? 0 : .9, .05); }, sleep(s) { ac && (s ? ac.suspend() : ac.resume()); },
    frame(p, yaw, o) { if (!ac || ac.state !== 'running') return; const L = ac.listener, duck = o.call ? .35 : 1; if (L.positionX) { L.positionX.value = p.x; L.positionY.value = p.y; L.positionZ.value = p.z; L.forwardX.value = -Math.sin(yaw); L.forwardY.value = 0; L.forwardZ.value = -Math.cos(yaw); L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
      const far = q => q ? Math.hypot(p.x - q[0], p.z - q[2]) : 99; to(bus.wind.gain, (.05 + o.rain * .10 + (o.fly ?? 0) * .3) * duck); to(bus.rain.gain, o.rain * .035 * duck); to(bus.patter.gain, o.rain * .075 * duck); to(bus.crickets.gain, (o.night ?? 0) * .045 * duck); to(bus.city.gain, (o.city ?? 0) * .10 * duck); to(engine.gain, (o.engine ?? 0) * .22, .4); { const w = far(o.tuk), q = o.putt ? o.putt * .26 : w < 30 ? .16 / (1 + (w / 4) ** 2) : 0; to(putt.gain, q, .15); to(putter.playbackRate, o.putt ? .75 + o.putt * .85 : .8, .2); }
      const f = o.phone, d = far(f); if (f) { ring.p.positionX.value = f[0]; ring.p.positionY.value = f[1]; ring.p.positionZ.value = f[2]; ring.lp.frequency.value = clamp(9000 * Math.exp(-d * .075), 900, 8000); } if (f && o.ringing && d < 6.5) to(ring.g.gain, 2.4 * ss(6.5, 2.2, d), .1); else ring.g.gain.value = 0;
      const r = far(o.radio); if (o.radio && !radio) { radio = { g: gain(0), p: ac.createStereoPanner() }; radio.p.connect(radio.g); radio.box = filt('highpass', 230, .7, filt('lowpass', 3600, .9, gain(.9, radio.p))); radio.clean = gain(0, radio.p); tune(); }
      // far off it is a small radio across a garden; close to, the whole track opens up
      if (radio) { const near = o.radio ? 1 / (1 + (r / 7.5) ** 2) : 0; to(radio.g.gain, (r < 70 ? .05 * clamp(1.4 - r / 50, 0, 1) + .85 * near : 0) * duck, .35); to(radio.clean.gain, ss(.25, .8, near), .4); if (o.radio) { const x = o.radio[0] - p.x, z = o.radio[2] - p.z; to(radio.p.pan, r < 90 ? clamp((x * Math.cos(yaw) - z * Math.sin(yaw)) / Math.max(r, 3), -1, 1) * .75 : 0, .2); } }
      const c = far(o.fire); to(crackle.gain, c < 25 ? .16 / (1 + (c / 2.6) ** 2) * duck : 0, .3);
      const bay = o.sea ?? 0; if (bay > .05 && ac.currentTime > nextWave) { nextWave = ac.currentTime + 3.4 + Math.random() * 2.6; hiss(0, 4.6, .075 * bay * (.7 + Math.random() * .5), 'lowpass', 300, 1500, .4, 1.5); hiss(1.5, 3.2, .035 * bay, 'highpass', 2600, 1200, .3, .7); } },
    hadeda(n = 1) { for (let i = 0; i < 3; i++) { const t = i * .34 + n * .13; tone(620 - i * 40, t, .26, .05, 'sawtooth', 400); tone(1240 - i * 80, t, .22, .02, 'square', 800); } }, flap() { for (let i = 0; i < 7; i++) hiss(i * .11, .09, .05, 'bandpass', 700, 380, .8, .02); }, thud() { tone(120, 0, .1, .1, 'sine', 60); },
    step(wet, on = 'stone', v = 1) { const r = .9 + Math.random() * .2; if (wet) { hiss(0, .14, .055, 'bandpass', 1700 * r, 3200, .8); tone(74, 0, .07, .05, 'sine', 48); return; }
      if (on === 'grass') { hiss(0, .13, .050 * v, 'bandpass', 2300 * r, 900, .6, .03); hiss(.05, .08, .022, 'highpass', 3800, 2600, .5, .02); }
      else if (on === 'boards') { tone(168 * r, 0, .10, .085 * v, 'sine', 96); tone(410 * r, 0, .045, .022, 'triangle', 260); hiss(0, .05, .035, 'lowpass', 900, 300, .8, .002); }
      else if (on === 'sand') { hiss(0, .19, .045 * v, 'bandpass', 1050 * r, 520, .5, .05); }
      else if (on === 'snow') { for (let i = 0; i < 4; i++) hiss(i * .028 + Math.random() * .012, .035, .050 * v, 'bandpass', (1500 + 420 * i) * r, 900, 2.2, .004); hiss(0, .15, .03, 'lowpass', 700, 300, .7, .03); }
      else if (on === 'hall') { hiss(0, .03, .07 * v, 'bandpass', 1900 * r, 900, 1.2, .001); tone(96, 0, .06, .05, 'sine', 60); hiss(.11, .10, .012, 'bandpass', 1500, 800, 1, .02); hiss(.21, .12, .006, 'bandpass', 1300, 700, 1, .02); }
      else { hiss(0, .07, .070 * v, 'lowpass', 820 * r, 240, .8, .003); tone(84 * r, 0, .06, .05, 'sine', 50); } },
    thunder(near) { hiss(.5 + near * 1.6, 5.5, .95 - near * .4, 'lowpass', 420, 60, .5, .25); hiss(1.1 + near * 1.6, 4, .7, 'lowpass', 160, 45, .8, .5); },
    drum(hi, k = 0) { tone(hi ? 232 : 128, 0, hi ? .20 : .32, .16 + .05 * k, 'sine', hi ? 176 : 84); tone(hi ? 470 : 260, 0, .06, .05, 'triangle', hi ? 330 : 170); hiss(0, hi ? .05 : .03, hi ? .07 : .04, 'bandpass', hi ? 2100 : 900, 700, .9, .001); },
    slide() { hiss(0, .55, .045, 'bandpass', 900, 420, .8, .05); hiss(.02, .5, .02, 'highpass', 2600, 1500, .5, .06); }, creak(i = 0) { const f = [196, 164, 226][i] ?? 180; for (let j = 0; j < 9; j++) tone(f * (1 + j * .035 + Math.random() * .03), j * .026, .035, .020 + .004 * j, 'sawtooth', f * 1.25); tone(f * 1.6, .27, .12, .018, 'triangle', f * 1.2); },
    clap() { for (const [t, v] of [[0, .22], [.21, .075], [.40, .042], [.62, .024], [.86, .013], [1.12, .007]]) { hiss(t, .06 + t * .10, v, 'bandpass', 1500 - t * 500, 900 - t * 300, .9, .002); hiss(t + .012, .05 + t * .1, v * .5, 'highpass', 2600, 1800, .5, .002); } }, kick(v = 1) { hiss(0, .20, .075 * v, 'bandpass', 3000 + 900 * Math.random(), 1700, .5, .015); hiss(.05, .26, .04 * v, 'highpass', 4200, 2800, .4, .04); }, hall() { for (let i = 0; i < 110; i++) { const u = i / 110, t = u * 5.5 + Math.random() * .1; hiss(t, .05, .030 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** .7 * (.5 + Math.random() * .7), 'bandpass', 700 + 300 * Math.random(), 480, .8, .004); } },
    splat(v = 1) { hiss(0, .16, .13 * v, 'lowpass', 1500, 300, .7, .003); hiss(.02, .20, .05 * v, 'highpass', 3000, 5000, .5, .01); }, crunch() { for (const t of [0, .16, .30]) hiss(t, .05, .045, 'bandpass', 2100 + 900 * Math.random(), 1300, 1.4, .003); },
    throw() { hiss(0, .12, .03, 'bandpass', 900, 1700, .8, .03); }, net() { hiss(0, .22, .09, 'bandpass', 2600, 1200, .9, .02); hiss(.06, .14, .05, 'highpass', 3000, 2000, .6, .01); }, rim() { tone(520, 0, .28, .06, 'triangle', 505); tone(1310, 0, .16, .025, 'sine', 1290); }, board() { tone(190, 0, .10, .09, 'triangle', 120); hiss(0, .05, .05, 'lowpass', 900, 300, .8, .002); }, cheer() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .12 + i * .09, .34, .045, 'triangle')); },
    rustle() { for (let i = 0; i < 5; i++) hiss(.1 + i * .17 + Math.random() * .04, .22, .05, 'bandpass', 3400, 1900, .5, .05); hiss(.9, 2.6, .012, 'highpass', 4200, 3000, .4, .8); }, brush() { hiss(0, .30, .035, 'bandpass', 2600, 1500, .5, .09); hiss(.02, .24, .018, 'lowpass', 700, 420, .6, .08); }, creak(k) { tone(190 + Math.random() * 30, 0, .22, .018 * k, 'sawtooth', 240); tone(410, .02, .16, .007 * k, 'triangle', 350); }, boot(k) { hiss(0, .07, Math.min(.22, .03 * k), 'lowpass', 620, 190, .8, .002); tone(130, 0, .09, Math.min(.16, .02 * k), 'sine', 70); },
    knock(v = 1) { tone(230, 0, .08, .24 * v, 'triangle', 95); hiss(0, .03, .16 * v, 'bandpass', 2300, 1400, 1.2, .002); },
    paper() { hiss(0, .22, .16, 'bandpass', 2600, 4200, .8, .03); hiss(.16, .2, .10, 'bandpass', 3600, 1900, .9, .04); },
    click() { hiss(0, .03, .2, 'bandpass', 1900, 1200, 2, .001); tone(160, .02, .05, .1, 'triangle', 90); },
    tick() { hiss(0, .016, .1, 'bandpass', 2600, 1700, 3, .001); }, dead() { [950, 1400, 1800].forEach((f, i) => tone(f, i * .33, .3, .05)); },
    coin() { tone(1760, .05, .25, .05, 'triangle'); hiss(0, .05, .08, 'bandpass', 5200, 3000, 4, .001); [523, 659, 784, 1047].forEach((f, i) => tone(f, .4 + i * .075, .09, .035, 'square')); }, bell() { for (const [f, v, d] of [[2093, .10, 1.8], [5650, .035, .8], [4186, .03, 1.2]]) tone(f, 0, d, v); }, type() { for (let i = 0; i < 6; i++) { hiss(i * .13 + Math.random() * .04, .03, .16, 'bandpass', 2700, 1500, 2, .001); } tone(1900, .95, .5, .04); }, win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .25 + i * .1, .9, .06, 'triangle')); },
    dial() { tone(400, 0, .22, .04); tone(425, 0, .22, .04); },
    fall() { tone(320, 0, 3, .16, 'sawtooth', 34); hiss(0, 3.1, .16, 'bandpass', 380, 4200, .8, 2.2); tone(49, 2.4, 1.8, .4, 'sine', 30); },
    quiet() { if (ring) { ring.g.gain.cancelScheduledValues(0); ring.g.gain.value = 0; } }, // the bell stops the moment you reach for it
    word() { hiss(0, .018, .012 + Math.random() * .01, 'bandpass', 2400 + Math.random() * 900, 1500, 2.5, .002); }, // the soft crackle of a line as words come through
  };
}
