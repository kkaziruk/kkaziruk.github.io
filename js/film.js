// Where you can watch a whole speech, and the song at Notre Dame. Videos from YouTube play in YouTube's own player, and only once somebody asks for them.
import { fresh } from './world.js';
const $ = q => document.querySelector(q), YT = 'https://www.youtube-nocookie.com', make = (t, o = {}) => Object.assign(document.createElement(t), o);
function tube(id, { start, end, volume = 100, title, on, at, mute }) { // YouTube's player, and a line to talk to it
  const u = new URL(`${YT}/embed/${id}`); for (const [k, v] of Object.entries({ autoplay: 1, playsinline: 1, rel: 0, enablejsapi: 1, origin: location.origin, start, end, mute })) if (v !== undefined) u.searchParams.set(k, v);
  const f = make('iframe', { title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin', src: u.href }); f.allowFullscreen = true;
  const say = (func, args = []) => { try { f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), YT); } catch { } }, hear = e => { if (e.source !== f.contentWindow || e.origin !== YT) return; let d; try { d = JSON.parse(e.data); } catch { return; } if (d.event === 'onReady' || d.event === 'initialDelivery') say('setVolume', [volume]); const s = d.event === 'onStateChange' ? d.info : d.info?.playerState; if (s !== undefined) on?.(s); if (d.event === 'onError') on?.('error'); if (at && d.info?.currentTime !== undefined) { const old = Date.now() / 1000 - d.info.currentTimeLastUpdated_; at(d.info.currentTime, old > 0 && old < 1 ? old : 0); } };
  addEventListener('message', hear); f.onload = () => { f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id }), YT); }; return { el: f, say, end() { removeEventListener('message', hear); f.remove(); } }; }

// While Zack sings in the speech, the same lines of Kuyenzeka play underneath. Both run at the same pace, 59.84 s apart. It rolls silently first, in plain sight beside
// the film because YouTube allows no hidden players, is nudged until the two agree, and only then fades in; if they never agree, or the volume can't be turned down (iPhones), it stays silent.
const VERSE = { id: 'XhLeOrGJTWM', shift: 59.84, roll: 112, from: 121.9, to: 145.2, loud: 65 };
function under(v, box) {
  const n = v.volume; v.volume = .5; const able = Math.abs(v.volume - .5) < .01; v.volume = n; if (!able) return { end() { } };
  let y = null, vol = 0, sent = -1, E = [], wait = 0, nudge = 0, live = false, dead = false, last = performance.now(), got = null; const U = { err: null, get vol() { return vol; }, end() { clearInterval(id); drop(); } };
  const drop = () => { y?.end(); y = null; vol = 0; sent = -1; E = []; live = false; got = null; U.err = null; box.classList.remove('on'); };
  const id = setInterval(() => { const now = performance.now(), dt = Math.min(.3, (now - last) / 1000), t = v.currentTime; last = now; if (dead) return; const near = t > VERSE.roll && t < VERSE.to + .4 && v.playbackRate === 1; if (!near) { if (y) drop(); return; }
    const run = !v.paused && !v.seeking && v.readyState > 2; if (!y) { if (!run || t > VERSE.to - 6) return; wait = now + 1500; y = tube(VERSE.id, { start: Math.floor(t + VERSE.shift), mute: 1, volume: 0, title: 'Kuyenzeka, The Jesus Collective feat. Khaya Mthethwa', at: (s, old) => { if (s === got) return; got = s; if (live && !v.paused && !v.seeking) { E.push(s + old - (v.currentTime + VERSE.shift)); if (E.length > 5) E.shift(); } }, on: s => { if (s === 'error') { dead = true; drop(); } else { const was = live; live = s === 1; if (live && !was) { E = []; wait = Math.max(wait, performance.now() + 700); } } } }); box.append(y.el); box.classList.add('on'); return; }
    if (run !== U.run) { U.run = run; E = []; wait = now + 700; y.say(run ? 'playVideo' : 'pauseVideo'); }
    if (nudge && now > nudge) { nudge = 0; y.say('setPlaybackRate', [1]); E = []; wait = now + 500; }
    const e = E.length > 2 ? [...E].sort((a, b) => a - b)[E.length >> 1] : null; U.err = e; const good = run && live && !nudge && e !== null && Math.abs(e) < (vol > 0 ? .16 : .07);
    if (e !== null && !good && !nudge && now > wait && vol < .5) { if (Math.abs(e) > 1) { y.say('seekTo', [v.currentTime + VERSE.shift + .3, true]); E = []; wait = now + 1600; } else { y.say('setPlaybackRate', [e > 0 ? .75 : 1.25]); nudge = now + Math.abs(e) / .25 * 1000; } }
    const want = good && t > VERSE.from && t < VERSE.to && !v.muted ? VERSE.loud * v.volume * Math.min(1, Math.max(0, (VERSE.to - t) / 3)) : 0, step = dt * (want > vol ? VERSE.loud / 1.1 : VERSE.loud / .4); vol += Math.max(-step, Math.min(step, want - vol)); const k = Math.round(vol); if (k !== sent) { if (sent < 1 && k > 0) y.say('unMute'); y.say('setVolume', [k]); if (k === 0) y.say('mute'); sent = k; } }, 60);
  return U; }

const FILMS = {
  dome: { title: 'My Golden Dome speech', src: 'video/golden-dome.mp4', vtt: 'video/golden-dome.vtt', poster: 'img/p/golden-dome.webp' },
  rise: { title: 'Black Excellence Dinner, January 2025', yt: 'JS7QsCpWOA0', start: 8930, end: 9140, link: 'https://www.youtube.com/watch?v=JS7QsCpWOA0&t=8930s' } };
export const film = { on: false, open(k, { sound, done } = {}) { if (this.on) return; const q = FILMS[k], box = $('#film'), hold = box.querySelector('.screen'); this.on = true; this.done = done; this.sound = sound; this.back = document.activeElement; song.pause(true); sound?.sleep?.(true); box.querySelector('h2').textContent = q.title;
    if (q.src) { const v = make('video', { controls: true, playsInline: true, src: fresh(q.src), poster: fresh(q.poster) }); v.append(make('track', { kind: 'captions', srclang: 'en', label: 'English', src: fresh(q.vtt), default: true })); hold.append(v); v.play().catch(() => { }); const u = this.under = under(v, box.querySelector('.under')); this.end = () => { u.end(); v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }; }
    else { const y = tube(q.yt, { start: q.start, end: q.end, title: q.title }); hold.append(y.el); this.end = () => y.end(); }
    const a = box.querySelector('a'); a.hidden = !q.link; if (q.link) a.href = q.link; const big = !!q.src && !!box.requestFullscreen && innerWidth > 700; $('#filmbig').hidden = !big; box.classList.toggle('duet', !!q.src); if (big) hold.querySelector('video').controlsList?.add('nofullscreen'); box.hidden = false; $('#filmoff').focus({ preventScroll: true }); },
  close() { if (!this.on) return; this.on = false; this.end?.(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); $('#film').hidden = true; this.sound?.sleep?.(false); song.pause(false); const d = this.done; this.done = null; d?.(); try { this.back?.focus?.({ preventScroll: true }); } catch { } } };
$('#filmbig').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('#film').requestFullscreen().catch(() => { }); };
addEventListener('fullscreenchange', () => { $('#filmbig').textContent = document.fullscreenElement ? 'Smaller' : 'Full screen'; });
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
