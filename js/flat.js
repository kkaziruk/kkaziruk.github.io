// The giant set drawn flat, so the position is easy to read. It moves with the big one, and either can be played on.
const BASE = 'M22 92h56c1-7-3-11-9-13H31c-6 2-10 6-9 13z', D = { // each piece: its outline, then the lines drawn on it
  p: [BASE + 'M35 79c7-9 10-18 10-27H36c-1-4 1-7 5-8a15 15 0 1 1 18 0c4 1 6 4 5 8h-9c0 9 3 18 10 27z', 'M40 52h20'],
  r: [BASE + 'M31 79l5-36-8-7V16h11v7h6v-7h10v7h6v-7h11v20l-8 7 5 36z', 'M36 43h28M32 72h36'],
  n: [BASE + 'M29 79c0-17 11-23 15-34-5 4-10 5-13 9-3 4-9 3-12-1-2-4 0-7 3-11l12-19c2-4 5-7 9-9l1-9 8 7c19 3 28 20 27 42 0 10-3 17-3 25z', 'M58 22c10 8 13 22 11 40M41 27l3 1'],
  b: [BASE + 'M34 79c7-6 8-12 8-18h-8c-1-4 1-6 4-7-9-10-3-25 9-34a6 6 0 1 1 6 0c12 9 18 24 9 34 3 1 5 3 4 7h-8c0 6 1 12 8 18z', 'M53 30l-7 13M38 54h24M42 61h16'],
  q: [BASE + 'M33 79c4-8 3-14 1-20L17 27a5 5 0 1 1 6-3l13 13 2-20a5 5 0 1 1 5 0l7 17 7-17a5 5 0 1 1 5 0l2 20 13-13a5 5 0 1 1 6 3L66 59c-2 6-3 12 1 20z', 'M34 59c11-4 21-4 32 0M33 70c12-3 22-3 34 0'],
  k: [BASE + 'M33 79c3-7 2-12 0-17-12-7-18-17-13-26 5-8 17-8 25 0v-9h-7v-8h7v-8h10v8h7v8h-7v9c8-8 20-8 25 0 5 9-1 19-13 26-2 5-3 10 0 17z', 'M33 62c11-4 23-4 34 0M50 34v24M33 71c12-3 22-3 34 0'] };
const NAME = { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' }, on = (r, c) => 'abcdefgh'[c] + (8 - r);
export function flat(giant, act) {
  const el = document.createElement('div'); el.className = 'flat'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Chess board. Arrow keys move between squares, Enter picks up and puts down.');
  const sq = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const b = document.createElement('button'); b.type = 'button'; b.className = (r + c) % 2 ? 'dk' : 'lt'; b.tabIndex = r === 7 && c === 1 ? 0 : -1; if (c === 0) b.dataset.r = 8 - r; if (r === 7) b.dataset.f = 'abcdefgh'[c]; sq.push(b); el.append(b); }
  const men = giant.men.map(m => { const i = document.createElement('i'); i.className = m.white ? 'w' : 'b'; i.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${D[m.k][0]}"/><path class="ln" d="${D[m.k][1]}"/></svg>`; el.append(i); return [m, i]; });
  let was = '', drag = null;
  const at = e => { const b = el.getBoundingClientRect(), c = Math.floor((e.clientX - b.left) / b.width * 8), r = Math.floor((e.clientY - b.top) / b.height * 8); return r >= 0 && r < 8 && c >= 0 && c < 8 ? [r, c] : null; };
  const tap = q => { act(); giant.tap(...q); sync(); };
  el.addEventListener('pointerdown', e => { const q = at(e); if (!q || e.button) return; e.preventDefault(); const had = giant.sel; tap(q); const p = giant.sel && giant.sel !== had && men.find(m => m[0] === giant.sel); drag = p ? { q, i: p[1], x: e.clientX, y: e.clientY } : null; if (drag) el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!drag) return; const x = e.clientX - drag.x, y = e.clientY - drag.y; if (drag.on || Math.hypot(x, y) > 5) { drag.on = true; drag.i.classList.add('up'); drag.i.style.translate = `${x}px ${y}px`; } });
  const drop = e => { if (!drag) return; const d = drag, q = at(e); drag = null; d.i.classList.remove('up'); d.i.style.translate = ''; if (d.on && e.type === 'pointerup' && q && giant.legal.some(l => l[0] === q[0] && l[1] === q[1])) tap(q); };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  el.addEventListener('click', e => { const i = sq.indexOf(e.target); if (i >= 0 && !e.detail) tap([i >> 3, i & 7]); });
  el.addEventListener('keydown', e => { const i = sq.indexOf(e.target), k = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (e.key !== 'Escape') e.stopPropagation(); if (i < 0 || !k) return; e.preventDefault(); const j = i + k; if (j < 0 || j > 63 || (k * k === 1 && j >> 3 !== i >> 3)) return; sq[i].tabIndex = -1; sq[j].tabIndex = 0; sq[j].focus(); });
  function sync() { const L = giant.legal, last = giant.last ?? [], now = men.map(([m]) => m.off ? 'x' : m.r * 8 + m.c).join() + '|' + (giant.sel ? men.findIndex(m => m[0] === giant.sel) : '') + '|' + last.join() + giant.mated; if (now === was) return; was = now;
    const who = {}; for (const [m, i] of men) { i.classList.toggle('off', !!m.off); i.style.transform = `translate(${m.c * 100}%,${m.r * 100}%)`; if (!m.off) who[m.r * 8 + m.c] = m; }
    sq.forEach((b, i) => { const r = i >> 3, c = i & 7, m = who[i], go = L.some(l => l[0] === r && l[1] === c); b.classList.toggle('sel', !!m && m === giant.sel); b.classList.toggle('go', go && !m); b.classList.toggle('take', go && !!m); b.classList.toggle('last', last.includes(i)); b.classList.toggle('mate', !!giant.mated && !!m && m.k === 'k' && !m.white); b.setAttribute('aria-label', on(r, c) + (m ? `, ${m.white ? 'white' : 'black'} ${NAME[m.k]}` : ', empty') + (go ? ', you can move here' : '')); }); }
  sync(); return { el, sync };
}
