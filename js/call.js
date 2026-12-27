// The call: what Voxa says, and what you can say back.
const L = {
  greet: { t: ['Hello! Sawubona! Namaste! Hola!', 'This is Voxa.', 'What would you like to learn today?'], next: 'menu' },
  chess: { t: ['Good choice. Let’s take the Caro-Kann.', 'White moves the king’s pawn two squares, to e4.', 'You answer with your c-pawn, one square, to c6.', 'It looks modest, but it’s preparing something.', 'Which pawn do you push next?'], next: 'pawn' },
  right: { t: ['Exactly. d5.', 'Now you’re fighting for the centre with a solid wall behind you.'], next: 'after' },
  wrong: { t: ['Not quite. c6 was there to support its neighbour.', 'So push the d-pawn, to d5, and fight for the centre.'], next: 'after' },
  how: { t: ['That’s the whole idea. No app, no data plan, no smartphone.', 'You call a number and we talk.', 'If you interrupt me, I stop and listen.', 'And next time you call, I’ll remember what we worked on.'], next: 'after' },
  listen: { t: ['Go ahead. I’m listening.'], next: 'menu' },
  bye: { t: ['Goodbye. Call any time.'], next: 'end' },
  spanish: { t: ['¡Claro! Una ecuación cuadrática dibuja una curva, como una pelota en el aire.', 'Resolverla es encontrar dónde toca el suelo.', 'Dime, ¿cuántas veces puede tocar el suelo esa curva?'], next: 'veces', lang: 'es' },
  two: { t: ['¡Eso es! Hasta dos veces, y por eso hay hasta dos soluciones.'], next: 'after', lang: 'es' },
};
const ASK = {
  menu: [['Teach me a chess opening', 'chess'], ['Enséñame ecuaciones cuadráticas', 'spanish', 'es'], ['How does this work?', 'how']],
  pawn: [['The d-pawn, to d5', 'right'], ['The b-pawn, to b5', 'wrong']],
  veces: [['Dos veces', 'two', 'es']],
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export function makeCall(sound, ui) { // ui: { line(text, lang), choices(list), end() }. The conversation is written, not spoken: words arrive at talking speed.
  let on = false, timer = 0, used = new Set();
  const clear = () => clearTimeout(timer);
  const show = where => ui.choices([...(where === 'after' ? ASK.menu.filter(a => !used.has(a[1])) : ASK[where]).map(([t, k, lang]) => ({ t, lang, go: () => say(k) })), { t: 'Hang up', quiet: true, go: bye }]);
  function say(k) {
    clear(); used.add(k); const l = L[k], words = l.t.map(t => t.split(' ')); ui.choices(k === 'bye' ? [] : [{ t: 'Interrupt', go: () => say('listen') }, { t: 'Hang up', quiet: true, go: bye }]);
    const done = () => { if (on) l.next === 'end' ? finish() : show(l.next); };
    if (calm.matches) { ui.line(l.t.join(' '), l.lang); timer = setTimeout(done, 400); return; }
    let i = 0, j = 0; const next = () => { if (!on) return; j++; ui.line(words[i].slice(0, j).join(' '), l.lang); sound.word(); if (j < words[i].length) { timer = setTimeout(next, /[,.:?!]$/.test(words[i][j - 1]) ? 330 : 125); return; } i++; j = 0; timer = i < words.length ? setTimeout(next, 1150) : setTimeout(done, 350); }; next();
  }
  const bye = () => say('bye');
  const finish = () => { if (!on) return; on = false; clear(); sound.click(); ui.end(); };
  return { start() { on = true; used = new Set(); timer = setTimeout(() => on && say('greet'), 600); }, finish, get on() { return on; } };
}
