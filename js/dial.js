// The dial in the telephone box. Put a finger in a hole, or type the numbers.
const NUMBER = '5550127', NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');
const svg = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function makeDial(sound, root, { answered, away }) {
  const line = root.querySelector('.say'), so = root.querySelector('.so'), face = root.querySelector('.face'), wheel = svg('g', { class: 'wheel' }), polar = (n, r) => { const a = (60 + (n - 1) * 30) * Math.PI / 180; return [r * Math.cos(a), -r * Math.sin(a)]; };
  const s = svg('svg', { viewBox: '-160 -160 320 320' }), HOLE = 21, R = 108; s.append(svg('circle', { r: 156, class: 'body' }), svg('circle', { r: 143, class: 'plate' }));
  for (let n = 1; n < 11; n++) { const [x, y] = polar(n, R), t = svg('text', { x, y: y + 10 }); t.textContent = n % 10; s.append(t); }
  let d = 'M136 0A136 136 0 1 0 -136 0A136 136 0 1 0 136 0Z'; for (let n = 1; n < 11; n++) { const [x, y] = polar(n, R); d += `M${x + HOLE} ${y}A${HOLE} ${HOLE} 0 1 0 ${x - HOLE} ${y}A${HOLE} ${HOLE} 0 1 0 ${x + HOLE} ${y}Z`; }
  wheel.append(svg('path', { d, 'fill-rule': 'evenodd', class: 'disc' })); for (let n = 1; n < 11; n++) { const [x, y] = polar(n, R), h = svg('circle', { cx: x, cy: y, r: HOLE + 3, class: 'hole', role: 'button', tabindex: 0, 'aria-label': `Dial ${n % 10}` }); h.onclick = () => add(n % 10); h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); add(n % 10); } }; wheel.append(h); }
  s.append(wheel, svg('circle', { r: 62, class: 'hub' }), svg('path', { d: 'M151 6L112 14', class: 'stop' })); const lab = svg('text', { y: 7, class: 'lab' }); lab.textContent = 'Telephone'; s.append(lab); face.replaceChildren(s);
  let on = false, got = '', queue = [], turning = false, timer = 0; const turn = a => wheel.setAttribute('transform', `rotate(${a})`), later = (f, ms) => { clearTimeout(timer); timer = setTimeout(() => on && f(), ms); };
  const write = () => { so.textContent = got.replace(/^(...)(.+)/, '$1 $2') || '\u00a0'; };
  const add = n => { if (!on || got.length + queue.length + (turning ? 1 : 0) >= 7) return; queue.push(n); if (!turning) next(); };
  const next = () => { if (!queue.length) return; const n = queue.shift(), full = 60 + ((n || 10) - 1) * 30 - 4, t0 = performance.now(), a = calm.matches ? 1 : full / .62, b = calm.matches ? 1 : full / .42; turning = true; sound.click(); let c = 0;
    const f = t => { if (!on) { turning = false; turn(0); return; } const u = t - t0; if (u < a) turn(full * (1 - (1 - u / a) ** 1.6)); else if (u < a + b) { turn(full * (1 - (u - a) / b)); const k = Math.floor((u - a) / b * (n || 10)); if (k !== c) { c = k; sound.tick(); } } else { turn(0); turning = false; got += n; write(); if (got.length === 7) ring(); else next(); return; } requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const ring = () => { if (got === NUMBER) { line.textContent = 'It’s ringing.'; sound.dial(); setTimeout(() => on && sound.dial(), 420); later(() => { sound.click(); on = false; root.hidden = true; answered(); }, 1700); } else { line.textContent = 'Three rising tones. Nobody has that number. Try the one on the card.'; sound.dead?.(); later(() => { got = ''; write(); }, 1300); } };
  return { get on() { return on; }, key(k) { if (/^\d$/.test(k)) { add(+k); return true; } if (k === 'Backspace' && !turning) { got = got.slice(0, -1); write(); return true; } return false; },
    open() { on = true; got = ''; queue = []; turning = false; turn(0); write(); line.textContent = 'Whoever it was has rung off. There’s a card tucked beside the dial.'; root.hidden = false; root.querySelector('h2').focus({ preventScroll: true }); sound.click(); },
    close() { on = false; clearTimeout(timer); root.hidden = true; }, away };
}
