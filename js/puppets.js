// Shadow puppets. Everything is drawn in one dark colour, in a frame 1000 wide and 560 high, with the ground at y = 440.
const L = (g, pts, w) => { g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const F = (g, d) => g.fill(new Path2D(d));
const at = (g, x, y, r, s, f) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, Math.abs(s)); f(); g.restore(); };
const limb = (g, x, y, a, l1, b, l2, w1, w2) => { const x1 = x + Math.sin(a) * l1, y1 = y + Math.cos(a) * l1, x2 = x1 + Math.sin(b) * l2, y2 = y1 + Math.cos(b) * l2; L(g, [[x, y], [x1, y1]], w1); L(g, [[x1, y1], [x2, y2]], w2); return [x2, y2, b]; };
function wheel(g, x, y, r, a) { g.lineWidth = 6; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const q = a + i * Math.PI / 6; L(g, [[x, y], [x + Math.cos(q) * r, y + Math.sin(q) * r]], 2.2); } g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
function rooster(g, t, crow) { // stands about 78 high, looks right, feet at 0,0
  const n = crow, k = Math.sin(t * 2.3) > .75 ? 3 : 0;
  F(g, 'M-20 -14C-34 -22 -40 -36 -36 -50C-44 -52 -56 -48 -62 -38C-62 -58 -50 -72 -34 -70C-46 -78 -56 -76 -64 -70C-56 -88 -36 -90 -24 -74C-16 -62 -14 -52 -4 -48C6 -46 10 -52 12 -62L28 -58C30 -40 26 -18 8 -10C-2 -6 -12 -8 -20 -14Z');
  at(g, 18, -58, -.55 * n, 1, () => { F(g, `M-8 6C-8 -8 -4 -20 ${2 + k} -26C10 -32 20 -28 20 -18C20 -10 14 -2 14 8Z`); F(g, 'M0 -24C-6 -34 0 -38 4 -32C4 -42 12 -42 12 -33C16 -40 22 -36 19 -27Z'); at(g, 18, -20, -.35 * n, 1, () => F(g, 'M0 -3L15 1L0 3Z')); at(g, 18, -18, .45 * n, 1, () => F(g, 'M0 -1L12 3L0 4Z')); F(g, 'M14 -14C20 -10 19 -2 15 -2C11 -2 11 -9 14 -14Z'); });
}
function horse(g, ph) { // hind quarters at 0, head to the right
  F(g, 'M0 -150C-10 -118 -4 -92 14 -84C50 -76 104 -78 146 -84C168 -88 176 -108 178 -124C186 -150 200 -176 212 -190L238 -170C246 -164 256 -168 258 -178C254 -192 236 -214 218 -226L214 -242L206 -228C186 -226 166 -204 148 -168C110 -158 60 -164 32 -166C14 -166 4 -160 0 -150Z');
  F(g, 'M206 -230C190 -226 168 -204 150 -168C158 -190 170 -216 198 -236Z'); F(g, `M4 -156C-14 -156 -26 -138 -24 -112C-24 -96 -32 -84 -38 -78C-20 -80 -10 -96 -10 -116C-8 -134 -2 -142 6 -146Z`);
  const q = (x, o, hind) => { const s = Math.sin(ph + o), c = Math.cos(ph + o), lift = Math.max(0, c); const a = s * .42 + (hind ? -.05 : .04), b = hind ? a - .28 - lift * .55 + .22 : a - lift * 1.0; const [ex, ey] = limb(g, x, -94, a, 46, b, 46, hind ? 21 : 17, 9); L(g, [[ex, ey], [ex + 7, ey + 2]], 11); };
  q(20, 0, 1); q(34, Math.PI, 1); q(148, Math.PI * .5, 0); q(160, Math.PI * 1.5, 0);
}
function bridge(g, off) { // what goes by behind her: the hangers, the stays that lean, and the rail
  g.save(); g.globalAlpha = .55; for (let i = -1; i < 12; i++) { const x = ((i * 110 - off * .55) % 1210 + 1210) % 1210 - 100; L(g, [[x, -20], [x, 440]], 3); } for (let i = -1; i < 7; i++) { const x = ((i * 240 - off * .55) % 1680 + 1680) % 1680 - 340; L(g, [[x, 440], [x + 330, -20]], 3); } g.restore();
  g.fillRect(-40, 440, 1080, 13); L(g, [[-40, 478], [1040, 478]], 4); for (let i = -1; i < 25; i++) { const x = ((i * 44 - off) % 1100 + 1100) % 1100 - 40; L(g, [[x, 446], [x + 22, 478], [x + 44, 446]], 3); } }
export function carriage(g, t) { // t runs 0 to 1: she comes in, rides across, and the light goes before she is over
  const T = t * 14, off = T * 92, x = -330 + 560 * Math.min(1, t * 1.5) + 40 * t, bob = Math.sin(T * 5.2) * 2.2; bridge(g, off);
  at(g, x + 300, 440, 0, 1, () => horse(g, T * 5.2)); L(g, [[x + 150, 338 + bob], [x + 316, 330]], 5); L(g, [[x + 96, 270 + bob], [x + 300, 268], [x + 536, 266]], 2);
  wheel(g, x - 70, 382, 58, T * 1.6); wheel(g, x + 116, 397, 43, T * 2.1);
  g.save(); g.translate(x, bob);
  F(g, 'M-122 300C-116 344 -84 362 -40 362L34 362C46 362 52 372 70 372L128 372C140 372 146 360 146 344L150 306L138 306L134 340C130 350 118 352 104 352L74 352C62 330 40 326 34 304C10 312 -10 306 -26 296C-50 280 -96 276 -122 300Z');
  F(g, 'M-122 304C-150 292 -166 262 -158 232C-150 246 -140 250 -134 246C-134 262 -124 268 -116 270C-114 284 -112 292 -108 302Z'); // the hood, folded down
  L(g, [[-60, 358], [-40, 376], [80, 376], [116, 392]], 5);
  // the coachman, up on the box
  F(g, 'M84 306C82 270 88 240 104 232C120 230 128 246 128 268L130 306Z'); g.beginPath(); g.arc(112, 214, 13, 0, 7); g.fill(); F(g, 'M94 206L132 206L132 201L125 201L126 170L100 170L101 201L94 201Z'); L(g, [[110, 244], [132, 262], [152, 266]], 11); L(g, [[108, 304], [136, 308], [140, 342]], 14); L(g, [[150, 268], [186, 150]], 2.5); L(g, [[186, 150], [200, 190]], 1.5);
  // Emily: upright, a hat with a feather, both hands round the bird
  F(g, 'M-92 306C-104 288 -92 272 -78 266C-78 244 -78 226 -68 216C-58 208 -46 212 -42 224C-38 240 -44 256 -40 266C-14 266 10 272 16 290L22 350L-40 350Z');
  L(g, [[-58, 218], [-55, 204]], 10); g.beginPath(); g.ellipse(-52, 192, 12, 15, .1, 0, 7); g.fill(); g.beginPath(); g.arc(-66, 194, 9, 0, 7); g.fill(); F(g, 'M-41 190L-36 196L-42 198Z'); F(g, 'M-78 184C-66 178 -44 176 -28 182L-28 177C-36 172 -40 172 -42 170L-46 156C-54 152 -64 154 -66 160L-68 172Z'); F(g, `M-64 166C-86 166 -98 ${152 + Math.sin(T * 3) * 3} -100 ${138 + Math.sin(T * 3) * 4}C-86 134 -66 146 -58 160Z`);
  const crow = Math.max(0, Math.sin((t - .52) * 16)) * (t > .52 && t < .72 ? 1 : 0); at(g, 2, 270, 0, .92, () => rooster(g, T, crow)); L(g, [[-58, 230], [-46, 254], [-16, 256]], 12); g.restore();
}
function runner(g, x, ph, open) { // a coat, two braids flying, arms out
  const y = 268 + Math.abs(Math.sin(ph)) * -9, lean = .20; g.save(); g.translate(x, y); const leg = (o, w) => { const s = Math.sin(ph + o), c = Math.cos(ph + o), a = s * .85 + .12, b = a - .25 - Math.max(0, c) * 1.35 - (s < 0 ? .25 : 0); const e = limb(g, 0, 0, a, 80, b, 82, w, w * .72); at(g, e[0], e[1], -b * .8, 1, () => F(g, 'M-9 -8L10 -8C18 -2 28 0 30 8L-10 8Z')); };
  leg(0, 25); leg(Math.PI, 25); const hx = Math.sin(lean) * 112, hy = -Math.cos(lean) * 112;
  F(g, `M-24 34C-30 0 -18 -50 ${hx - 30} ${hy + 14}C${hx - 18} ${hy - 6} ${hx + 16} ${hy - 6} ${hx + 24} ${hy + 14}C${hx + 24} ${hy + 50} 26 0 28 34C${10} ${44} -8 44 -24 34Z`); F(g, `M-20 -10C-44 6 ${-62 + Math.sin(ph * 2) * 6} 30 ${-58 + Math.sin(ph * 2) * 8} 50C-36 50 -10 44 6 34Z`);
  L(g, [[hx - 2, hy + 8], [hx + 6, hy - 18]], 17); g.beginPath(); g.ellipse(hx + 12, hy - 42, 24, 28, .1, 0, 7); g.fill(); F(g, `M${hx + 34} ${hy - 46}l8 10l-9 4z`);
  const w = Math.sin(ph * 2) * 7; for (const [a, b] of [[-50, 0], [-38, 14]]) { g.lineWidth = 10; g.beginPath(); g.moveTo(hx - 4, hy + a); g.quadraticCurveTo(hx - 36, hy + a + 4 + w, hx - 62, hy + a + 18 - w + b); g.stroke(); }
  const p = Math.sin(ph) * .5 * (1 - open); limb(g, hx + 8, hy + 14, 1.35 + p + .25 * open, 50, 1.75 + p + .1 * open, 50, 17, 12); limb(g, hx - 6, hy + 16, 1.0 - p + .85 * open, 50, 1.45 - p + .75 * open, 50, 17, 12); g.restore(); }
function waiting(g, x, open) { // stands with a case beside, then puts both arms out
  g.save(); g.translate(x, 0); F(g, 'M-30 440L-8 440L-4 340L4 340L10 440L32 440C32 430 24 428 18 426L26 268L-24 268L-20 426C-26 428 -32 432 -30 440Z'); F(g, 'M-28 330C-32 280 -34 220 -26 178C-16 164 18 164 28 178C36 220 34 280 32 330Z'); L(g, [[0, 168], [-1, 150]], 17); g.beginPath(); g.ellipse(-3, 124, 25, 29, 0, 0, 7); g.fill(); F(g, 'M-26 120l-8 10l9 4z'); g.beginPath(); g.arc(0, 112, 27, Math.PI, 7 - .7); g.fill();
  limb(g, -14, 188, -.12 - 1.35 * open, 50, -.05 - 1.75 * open, 50, 18, 12); limb(g, 14, 188, .12 - 1.2 * open, 50, .08 - 1.9 * open, 50, 18, 12); g.restore();
  F(g, `M${x + 66} 326h58c6 0 9 4 9 9v88c0 6 -4 9 -9 9h-58c-6 0 -9 -4 -9 -9v-88c0 -5 4 -9 9 -9z`); L(g, [[x + 78, 326], [x + 78, 290], [x + 112, 290], [x + 112, 326]], 5); for (const q of [72, 118]) { g.beginPath(); g.arc(x + q, 435, 6, 0, 7); g.fill(); } }
export function reunion(g, t) { const e = Math.min(1, t * 1.06), x = -120 + 640 * e, o = Math.min(1, Math.max(0, (t - .30) / .25)), w = Math.min(1, Math.max(0, (t - .45) / .2)), s = q => q * q * (3 - 2 * q);
  g.fillRect(-40, 440, 1080, 13); g.save(); g.globalAlpha = .5; for (const q of [60, 330, 600, 870]) L(g, [[q, -20], [q, 440]], 7); L(g, [[-40, 130], [1040, 130]], 4); g.restore(); waiting(g, 770, s(w)); runner(g, x, t * 27, s(o)); }
export const start = g => { g.lineCap = 'round'; g.lineJoin = 'round'; };
