// The map. Two sheets of the same paper: the world, and the plan of each city as it really stands.
// Projects are printed in ink from the start. Everything else is painted in where the visitor has walked.
import { fresh } from './world.js';
import { LAND, DOT } from './land.js';
import { STOPS, GROUND } from './plans.js';
export const CITIES = { // where the picture sits on the sheet, which way its words run, and what is printed there from the start
  joburg: { name: 'Johannesburg', v: [1316, 742], t: 'r', work: ['house', 'trainer', 'chip', 'phone', 'lectures'] },
  mumbai: { name: 'Mumbai', v: [1366, 480], t: 'b', work: ['tuktuk', 'asteroids', 'guardian'] },
  guna: { name: 'Guna Yala', v: [606, 446], t: 'r', work: ['shirt', 'scoreboard'] },
  panama: { name: 'Panama City', v: [262, 548], t: 'b', work: [] },
  cape: { name: 'Cape Town', v: [896, 770], t: 'b', work: [] },
  ny: { name: 'New York', v: [584, 232], t: 'r', work: [] },
  sf: { name: 'San Francisco', v: [104, 352], t: 'b', work: [] },
  dc: { name: 'Washington, DC', v: [606, 340], t: 'r', work: ['machiavelli'] },
  dome: { name: 'Notre Dame', v: [160, 84], t: 'r', work: ['foundfolio', 'speech', 'rise', 'coaster'] },
  munich: { name: 'Munich', v: [780, 104], t: 'b', work: [] } };
// some cities are more than one sheet
const PARTS = { joburg: [['joburg', 'The garden'], ['home', 'Inside the house']], ny: [['ny', 'The bridge'], ['central', 'Central Park']], sf: [['sf', 'The hill'], ['palace', 'By the water']] };
export const HOST = { home: 'joburg', central: 'ny', palace: 'sf' };
const SHORT = { house: 'About me', chip: 'Packet processor chip', phone: 'Voxa', lectures: 'Lecture matcher', tuktuk: 'Tuk-tuk robot', shirt: 'Tactile shirt', machiavelli: 'Essay on Machiavelli', speech: 'My Golden Dome speech', coaster: 'My rating, as a rollercoaster' };
// one pencilled note at a time: the first of these the visitor hasn't found yet
const NOTES = [['suitcase', 'joburg', 'Somebody left a suitcase where the path forks.'], ['hammock', 'guna', 'Stay in the hammock until it gets dark.'], ['brush', 'sf', 'The painter in San Francisco has a spare brush.'], ['bus', 'joburg', 'There’s a bag packed for the bus in Johannesburg.'], ['shake', 'dc', 'Shake a branch in Washington.'], ['guard', 'ny', 'There’s a book on a chair by the green door in New York.'], ['drum', 'panama', 'Nobody’s playing the drum in Panama City.'], ['boat', 'sf', 'There’s a boat tied up on the beach in San Francisco.'], ['books', 'joburg', 'One bookshelf in the house has my five favourites on top.'], ['blanket', 'ny', 'Somebody’s sitting on a blue blanket in New York.']];
const NUM = ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const el = (n, a = {}, ...k) => { const e = document.createElement(n); for (const [q, v] of Object.entries(a)) q === 'on' ? e.addEventListener('click', v) : e.setAttribute(q, v); e.append(...k); return e; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, ease = t => 1 - (1 - t) ** 3;
const byId = Object.fromEntries(STOPS.map(s => [s.id, s])), title = id => SHORT[id] ?? byId[id].name;
const img = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };

export function makeMap(root, { state, go, travel, close }) {
  const door = (id, a, ...k) => el('button', { ...a, on: () => go(id) }, ...k), file = n => fresh(`img/map/${n}.webp`), leave = () => el('button', { class: 'leave', on: () => close() }, 'Back to the walk');
  // state: { here: the city, zone: the very sheet, order: [city…], found: Set(ids), trail: { zone: [[x, z]…] }, boat }
  let run = 0, now = null; const sheet = el('div', { class: 'sheet' }); root.prepend(sheet);
  function world(focus) { now = null; run++; const S = state(), been = new Set(S.order); sheet.className = 'sheet world';
    const SEA = `<path class="route sail" d="M${DOT.sf}C${DOT.sf[0] - 14} ${DOT.sf[1] + 200} ${DOT.panama[0] - 150} ${DOT.panama[1] + 60} ${DOT.panama}"/>`, line = (S.boat ? SEA : '') + S.order.slice(1).map((z, i) => { if (S.boat && z === 'panama' && S.order[i] === 'sf') return ''; const [a, b] = DOT[S.order[i]], [c, d] = DOT[z], D = Math.hypot(c - a, d - b); return `<path class="route" style="--i:${i}" pathLength="1" d="M${a} ${b}Q${(a + c) / 2 + (d - b) * .10} ${(b + d) / 2 - D * .20} ${c} ${d}"/>`; }).join('');
    const lead = Object.entries(CITIES).map(([z, c]) => { const [x, y] = DOT[z], [u, v] = c.v, a = Math.atan2(v - y, u - x), k = Math.min(78 / Math.abs(Math.cos(a) || 1e-6), 48 / Math.abs(Math.sin(a) || 1e-6)); const L = Math.hypot(u - x, v - y) - (been.has(z) ? k : Math.min(k, 40)); return L < 8 ? '' : `<path class="lead" d="M${x + Math.cos(a) * 6} ${y + Math.sin(a) * 6}L${x + Math.cos(a) * L} ${y + Math.sin(a) * L}"/>`; }).join('');
    const page = el('div', { class: 'page' }); page.innerHTML = `<svg viewBox="0 0 1600 900" aria-hidden="true"><defs><filter id="wet" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="7"/></filter></defs><path class="sea" filter="url(#wet)" d="${LAND}"/><path class="ring" d="${LAND}"/><path class="land" d="${LAND}"/>${lead}${line}${Object.entries(DOT).map(([z, [x, y]]) => `<circle class="${been.has(z) ? 'dot in' : 'dot'}" cx="${x}" cy="${y}" r="3.4"/>${z === S.here ? `<circle class="you" cx="${x}" cy="${y}" r="9"/>` : ''}`).join('')}</svg>`;
    for (const [z, c] of Object.entries(CITIES)) { const seen = been.has(z), box = el('section', { class: `city ${c.t} ${seen ? 'seen' : 'blank'}`, style: `left:${c.v[0] / 16}%;top:${c.v[1] / 9}%;--i:${Math.max(0, S.order.indexOf(z))}` });
      const pic = el('button', { class: 'pic', 'aria-label': `${c.name}, open the plan`, on: () => city(z) }); if (seen) pic.append(el('img', { src: file('v-' + z), alt: '' }));
      const words = el('div', { class: 'words' }, el('h3', {}, el('button', { on: () => city(z) }, c.name))); if (z === S.here) words.append(el('p', { class: 'here' }, 'You are here'));
      if (c.work.length) words.append(el('ul', {}, ...c.work.map(id => el('li', {}, door(id, {}, title(id)))))); box.append(pic, words); page.append(box); if (focus === z) requestAnimationFrame(() => pic.focus({ preventScroll: true })); }
    page.append(leave()); const w = S.order.filter(q => !S.lit.includes(q)).length, n = w && S.order.length === 10 ? 'That’s all ten. Go and walk under the jacarandas in Johannesburg.' : w > 1 ? `${NUM[w]} lanterns are waiting for you under the jacarandas in Johannesburg.` : NOTES.find(q => !S.found.has(q[0]))?.[2]; if (n) page.append(el('p', { class: 'note' }, n));
    sheet.replaceChildren(page); const q = focus ?? S.here, x = (CITIES[q].v[0] + (CITIES[q].t === 'r' ? 84 : 0)) / 1600, y = CITIES[q].v[1] / 900; sheet.scrollTop = y * page.offsetHeight - sheet.clientHeight / 2; sheet.scrollLeft = x * page.offsetWidth - sheet.clientWidth / 2; }

  async function city(z, s = z === state().here ? state().zone : z) { const me = ++run, S = state(), c = CITIES[z], [x0, x1, d0, d1] = GROUND[s], tall = innerWidth < innerHeight; now = [z, s]; sheet.className = 'sheet town' + (tall ? ' tall' : '');
    const at = (x, zz) => { const u = (-zz - d0) / (d1 - d0), v = (x - x0) / (x1 - x0); return tall ? [v, 1 - u] : [u, v]; };
    const [wash, pencil] = await Promise.all([img(file(s)), img(file(s + '-p'))]); if (me !== run) return;
    const W = tall ? wash.height : wash.width, H = tall ? wash.width : wash.height, cv = el('canvas', { width: W, height: H, 'aria-hidden': 'true' }), g = cv.getContext('2d'), mk = el('canvas', { width: W >> 1, height: H >> 1 }), m = mk.getContext('2d'), tp = el('canvas', { width: W, height: H }), t = tp.getContext('2d');
    const lay = (q, i) => { if (tall) { q.save(); q.translate(0, H); q.rotate(-Math.PI / 2); q.drawImage(i, 0, 0); q.restore(); } else q.drawImage(i, 0, 0); };
    const plan = el('div', { class: 'plan', style: `--r:${W / H}` }, cv), names = el('div', { class: 'names' }); plan.append(names);
    const walk = s === S.zone ? leave() : el('button', { class: 'go', on: () => travel(s) }, 'Go there'), parts = PARTS[z] ? el('p', { class: 'parts' }, ...PARTS[z].map(([n, t]) => el('button', { 'aria-pressed': String(n === s), on: () => city(z, n) }, t))) : '';
    sheet.replaceChildren(el('header', {}, el('button', { class: 'back', on: () => world(z) }, 'The whole map'), el('div', {}, el('h2', { tabindex: '-1' }, c.name), parts), walk), plan); sheet.scrollTop = tall ? 1e6 : 0; sheet.querySelector('h2').focus({ preventScroll: true });
    const trail = (S.trail[s] ?? []).map(p => at(...p)), dabs = trail, scale = (tall ? H : W) / (d1 - d0) / 2 * Math.min(1, (d1 - d0) / 75); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const dab = ([u, v]) => { const X = u * mk.width, Y = v * mk.height; for (let i = 0; i < 7; i++) { const a = rnd() * 6.283, r = rnd() * 9 * scale, R = (4.5 + rnd() * 6.5) * scale, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r, q = m.createRadialGradient(x, y, R * .55, x, y, R); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(.86, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = q; m.beginPath(); m.ellipse(x, y, R, R * (.75 + rnd() * .3), a, 0, 6.283); m.fill(); } };
    const draw = () => { g.clearRect(0, 0, W, H); g.globalAlpha = .15; lay(g, wash); g.globalAlpha = 1; lay(g, pencil); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); lay(t, wash); t.globalCompositeOperation = 'destination-in'; t.drawImage(mk, 0, 0, W, H); g.drawImage(tp, 0, 0); };
    // names: projects always, the rest once they've been found
    const put = STOPS.filter(q => q.zone === s && (c.work.includes(q.id) || S.found.has(q.id))).map(q => { const [u, v] = at(q.x, q.z), w = c.work.includes(q.id); const b = door(q.id, { class: w ? 'ink' : 'found' }, el('span', {}, title(q.id))); return { b, u: Math.min(.995, Math.max(.005, u)), v: Math.min(.98, Math.max(.02, v)), w }; }).sort((a, b) => b.w - a.w || a.u - b.u);
    for (const p of put) { p.b.style.left = p.u * 100 + '%'; p.b.style.top = p.v * 100 + '%'; names.append(p.b); }
    const place = () => { const box = names.getBoundingClientRect(), done = put.map(p => [p.u * box.width - 6, p.v * box.height - 6, 12, 12, p]); for (const p of put) { const s = p.b.firstChild, w = s.offsetWidth, h = s.offsetHeight, X = p.u * box.width, Y = p.v * box.height; let best = null, bs = 1e9; for (const r of [0, 14, 28, 44, 64, 88, 116]) for (const [i, [dx, dy]] of [[10, -h / 2 - r], [10, -h / 2 + r], [-w - 10, -h / 2 - r], [-w - 10, -h / 2 + r], [-w / 2, 10 + r], [-w / 2, -h - 10 - r]].entries()) { const x = X + dx, y = Y + dy; let o = r * 3 + i; if (x < 4 || y < 2 || x + w > box.width - 4 || y + h > box.height - 2) o += 4000; for (const [a, b, c2, d, q] of done) if (q !== p) { const ox = Math.min(x + w + 5, a + c2) - Math.max(x - 5, a), oy = Math.min(y + h + 1, b + d) - Math.max(y - 1, b); if (ox > 0 && oy > 0) o += 300 + ox * oy; } if (o < bs) { bs = o; best = [dx, dy, x, y]; } } s.style.transform = `translate(${best[0]}px,${best[1]}px)`; done.push([best[2], best[3], w, h, p]); const L = Math.hypot(best[0] + (best[0] > 0 ? 0 : w), best[1] + h / 2); p.b.style.setProperty('--l', L > 34 ? L - 8 + 'px' : '0px'); p.b.style.setProperty('--a', Math.atan2(best[1] + h / 2, best[0] > 0 ? best[0] : best[0] + w) + 'rad'); } };
    place(); document.fonts?.ready.then(() => me === run && place());
    if (calm() || !dabs.length) { dabs.forEach(dab); draw(); return; }
    let i = 0; const t0 = performance.now(), T = Math.min(2600, 900 + dabs.length * 40); const step = n => { if (me !== run) return; const to = Math.ceil(ease(Math.min(1, (n - t0) / T)) * dabs.length); while (i < to) dab(dabs[i++]); draw(); if (i < dabs.length) requestAnimationFrame(step); }; draw(); requestAnimationFrame(step); }
  let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => root.offsetParent !== null || root.open ? now ? city(...now) : world() : 0, 200); });
  // Escape: from a plan to the whole map, from the whole map back to the walk
  const back = () => { if (now) world(now[0]); else close(); }; root.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); back(); } }); root.addEventListener('cancel', e => { e.preventDefault(); back(); });
  return { world, city };
}
