// Counts visits, quietly: no cookies, no names, nothing for the visitor to answer. The numbers go to GoatCounter.
// A link ending in ?campaign=some-name shows up under that name. Opening the site once with ?me stops this browser being counted; ?me=0 undoes it.
const CODE = 'kkaziruk', HOME = 'kkaziruk.github.io';
const CITY = { joburg: 'Johannesburg', mumbai: 'Mumbai', guna: 'Guna Yala', panama: 'Panama City', dome: 'Notre Dame', cape: 'Cape Town', ny: 'New York', central: 'Central Park', sf: 'San Francisco', palace: 'Palace of Fine Arts', dc: 'Washington, DC', munich: 'Munich', home: 'Inside the house' };
const ask = new URLSearchParams(location.search), sent = new Set();
let mine = false;
try { if (ask.has('me')) ask.get('me') === '0' ? localStorage.removeItem('mine') : localStorage.setItem('mine', '1'); mine = !!localStorage.getItem('mine'); } catch { }
const on = CODE && location.hostname === HOME && !mine && !navigator.webdriver;

function send(p, event) {
  if (!on || sent.has(p)) return; sent.add(p);
  const q = new URLSearchParams({ p, t: event ? p : document.title, s: [screen.width, screen.height, devicePixelRatio || 1].join(), rnd: Math.random().toString(36).slice(2) });
  if (event) q.set('e', 'true'); else { q.set('r', document.referrer); q.set('q', location.search); }
  fetch(`https://${CODE}.goatcounter.com/count?${q}`, { mode: 'no-cors', keepalive: true, credentials: 'omit' }).catch(() => { });
}
export const opened = q => send('Opened: ' + (q.name || q.id), true);
export const reached = zone => { if (zone !== 'joburg') send('Reached: ' + (CITY[zone] ?? zone), true); };
export const did = what => send(what, true);

send('/');
addEventListener('click', e => { const a = e.target.closest?.('a[href^="http"]'); if (a && a.host !== location.host) send('Followed: ' + a.host.replace(/^www\./, '') + a.pathname.replace(/\/$/, ''), true); }, true);
