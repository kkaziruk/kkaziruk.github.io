// Where you can watch a whole speech, and the song at Notre Dame. Videos from YouTube play in YouTube's own player, and only once somebody asks for them.
import { fresh } from './world.js';
const $ = q => document.querySelector(q), YT = 'https://www.youtube-nocookie.com', make = (t, o = {}) => Object.assign(document.createElement(t), o);
function tube(id, { start, end, volume = 100, title, on }) { // YouTube's player, and a line to talk to it
  const u = new URL(`${YT}/embed/${id}`); for (const [k, v] of Object.entries({ autoplay: 1, playsinline: 1, rel: 0, enablejsapi: 1, origin: location.origin, start, end })) if (v !== undefined) u.searchParams.set(k, v);
  const f = make('iframe', { title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin', src: u.href }); f.allowFullscreen = true;
  const say = (func, args = []) => { try { f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), YT); } catch { } }, hear = e => { if (e.source !== f.contentWindow || e.origin !== YT) return; let d; try { d = JSON.parse(e.data); } catch { return; } if (d.event === 'onReady' || d.event === 'initialDelivery') say('setVolume', [volume]); const s = d.event === 'onStateChange' ? d.info : d.info?.playerState; if (s !== undefined) on?.(s); if (d.event === 'onError') on?.('error'); };
  addEventListener('message', hear); f.onload = () => { f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id }), YT); }; return { el: f, say, end() { removeEventListener('message', hear); f.remove(); } }; }

const FILMS = {
  dome: { title: 'My Golden Dome speech', src: 'video/golden-dome.mp4', vtt: 'video/golden-dome.vtt', poster: 'img/p/golden-dome.webp' },
  rise: { title: 'Black Excellence Dinner, January 2025', yt: 'JS7QsCpWOA0', start: 8930, end: 9140, link: 'https://www.youtube.com/watch?v=JS7QsCpWOA0&t=8930s' } };
export const film = { on: false, open(k, { sound, done } = {}) { if (this.on) return; const q = FILMS[k], box = $('#film'), hold = box.querySelector('.screen'); this.on = true; this.done = done; this.sound = sound; this.back = document.activeElement; song.pause(true); sound?.sleep?.(true); box.querySelector('h2').textContent = q.title;
    if (q.src) { const v = make('video', { controls: true, playsInline: true, src: fresh(q.src), poster: fresh(q.poster) }); v.append(make('track', { kind: 'captions', srclang: 'en', label: 'English', src: fresh(q.vtt), default: true })); hold.append(v); v.play().catch(() => { }); this.end = () => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }; }
    else { const y = tube(q.yt, { start: q.start, end: q.end, title: q.title }); hold.append(y.el); this.end = () => y.end(); }
    const a = box.querySelector('a'); a.hidden = !q.link; if (q.link) a.href = q.link; box.hidden = false; $('#filmoff').focus({ preventScroll: true }); },
  close() { if (!this.on) return; this.on = false; this.end?.(); $('#film').hidden = true; this.sound?.sleep?.(false); song.pause(false); const d = this.done; this.done = null; d?.(); try { this.back?.focus?.({ preventScroll: true }); } catch { } } };
$('#filmoff').onclick = () => film.close(); $('#film').onclick = e => { if (e.target.id === 'film') film.close(); };
addEventListener('keydown', e => { if (!film.on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') film.close(); }, true);

// Kuyenzeka, while you're at Notre Dame
const small = matchMedia('(max-width:700px)'); let off = false; try { off = sessionStorage.getItem('song') === 'off'; } catch { }
export const song = { y: null, held: false, seen: false, wait: 0, over: false,
  play() { if (this.y) return; this.seen = true; off = false; this.over = false; try { sessionStorage.removeItem('song'); } catch { } this.y = tube('XhLeOrGJTWM', { volume: 38, title: 'Kuyenzeka, The Jesus Collective feat. Khaya Mthethwa', on: s => { if (s === 0) { this.over = true; this.stop(); } } }); $('#song .screen').append(this.y.el); this.draw(); },
  stop(user) { this.y?.end(); this.y = null; if (user) { off = true; try { sessionStorage.setItem('song', 'off'); } catch { } } this.draw(); },
  pause(p) { this.held = p; this.y?.say(p ? 'pauseVideo' : 'playVideo'); },
  draw() { const b = $('#song'); b.classList.toggle('on', !!this.y); $('#songb').textContent = this.y ? 'Turn it off' : 'Play Kuyenzeka'; },
  tick(dt, here, { started, muted }) { const b = $('#song'); if (!here) { if (!b.hidden) { this.stop(); b.hidden = true; this.wait = 0; this.seen = false; this.over = false; } return; } if (b.hidden) { b.hidden = false; this.draw(); } if (this.y && muted !== this.quiet) { this.quiet = muted; this.y.say(muted ? 'mute' : 'unMute'); } if (this.y || off || this.seen || this.over || this.held || muted || !started || small.matches) return; if ((this.wait += dt) > 1.6) { this.quiet = false; this.play(); } } };
$('#songb').onclick = () => song.y ? song.stop(true) : song.play();
