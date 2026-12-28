// The map, second design. The world at night, ten names, and nothing else. A place you have been to is a small warm light.
// Point at a name and the place itself comes up behind it: in colour if you have been, in the dark if you have not.
import { LAND, DOT } from './land.js';
export const CITIES = { // where the light stands (Panama's two are nudged apart) and which side its name goes
  joburg: ['Johannesburg', 'r'], mumbai: ['Mumbai', 'l'], guna: ['Guna Yala', 'r', 11, -5], panama: ['Panama City', 'b', -9, 7], cape: ['Cape Town', 'l'],
  ny: ['New York', 'r', 4, -8], sf: ['San Francisco', 'b'], dc: ['Washington, DC', 'r', 2, 10], dome: ['Notre Dame', 'l'], munich: ['Munich', 't'] };
const el = (n, c, ...k) => { const e = document.createElement(n); if (c) e.className = c; e.append(...k); return e; };
// state: { here, order: [city…], lit: a city whose shadows you have seen but not followed }. picture(id) gives an address.
export function makeAtlas(root, { state, picture, go, projects, close }) {
  const S = state(), been = new Set(S.order), P = {}; root.replaceChildren();
  for (const [z, [, , dx = 0, dy = 0]] of Object.entries(CITIES)) P[z] = [DOT[z][0] + dx, DOT[z][1] + dy];
  const views = {}, shade = el('div', 'shade'), page = el('div', 'page'), line = el('p');
  const say = () => { line.textContent = S.lit ? `A lantern is lit in ${CITIES[S.lit][0]}.` : ''; };
  const way = S.order.slice(1).map((z, i) => { const [a, b] = P[S.order[i]], [c, d] = P[z], D = Math.hypot(c - a, d - b); return `<path class="way" d="M${a} ${b}Q${(a + c) / 2 + (d - b) * .08} ${(b + d) / 2 - D * .16} ${c} ${d}"/>`; }).join('');
  const tall = innerWidth <= innerHeight;
  page.innerHTML = `<svg viewBox="${tall ? '60 60 1440 810' : '0 0 1600 900'}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path class="land" d="${LAND}"/>${way}${tall ? Object.entries(P).map(([z, [x, y]]) => `<circle cx="${x}" cy="${y}" r="${been.has(z) ? 11 : 7}" fill="${been.has(z) ? '#ffd69a' : '#93a0a8'}"/>`).join('') : ''}</svg>`;
  let want = null; const on = z => { want = z; for (const [q, v] of Object.entries(views)) v.classList.toggle('on', q === z && !!v.dataset.in); for (const b of page.querySelectorAll('.place')) b.classList.toggle('on', b.dataset.z === z); root.classList.toggle('look', !!z && !!views[z]?.dataset.in);
    if (z && !views[z]) { const v = views[z] = el('div', 'view' + (been.has(z) ? '' : ' far')); root.prepend(v); const i = new Image(); i.src = picture(z); i.decode().catch(() => { }).then(() => { v.style.backgroundImage = `url(${i.src})`; if (want === z) requestAnimationFrame(() => requestAnimationFrame(() => want === z && (v.classList.add('on'), root.classList.add('look')))); v.dataset.in = 1; }); }
    if (z) line.textContent = z === S.here ? 'You are here' : been.has(z) ? '' : 'Not been yet'; else say(); };
  for (const [z, [name, side]] of Object.entries(CITIES)) { const b = el('button', `place ${side}${been.has(z) ? ' seen' : ''}${z === S.here ? ' here' : ''}${z === S.lit ? ' lit' : ''}`, el('i'), el('span', '', name)); b.dataset.z = z; b.style.left = P[z][0] / 16 + '%'; b.style.top = P[z][1] / 9 + '%';
    b.onpointerenter = e => e.pointerType === 'mouse' && on(z); b.onpointerleave = () => on(null); b.onfocus = () => b.matches(':focus-visible') && on(z); b.onblur = () => on(null); b.onclick = () => go(z); page.append(b); }
  const all = el('button', '', 'All projects'), back = el('button', '', 'Back to the walk'); all.onclick = projects; back.onclick = close; root.append(shade, page, el('div', 'line', all, line, back)); say();
}
