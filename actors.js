// 貓頭（會眨眼）、尾巴和布魚。造型在 cast.js
(function () {
'use strict';
const { part, rbox, box, cyl, sph, cone, tor, mat, sculpt, ell, lathe, tube } = KIT, T3 = THREE, PI = Math.PI;
const A = window.ACT = {}; const cl = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t; const G = (...m) => { const g = new T3.Group(); if (m.length) g.add(...m); return g; };
// 每隻貓：身體、肚子和嘴邊、花紋（數字在 cast.js）
const COL = window.CAST.CAT.map(q => [q.c, q.l, q.d]); A.COL = COL;
// 眼睛：虹膜、會動的瞳孔、兩點反光。set 的倍率 open 越大眼睛越圓越大
const E3 = g => new T3.Mesh(g, mat);
const eyes = (h, id) => { const c = CAST.CAT[id], x = id === 5 ? .108 : .114, y = id === 0 ? .028 : .022, r = c.er, z = id === 0 ? .2 : .206; h.eyes = [-1, 1].map(e => { const w = E3(CAST.eyeOf(id)), q = E3(CAST.pupG), l = E3(CAST.glG), l2 = E3(CAST.glG); for (const m of [w, q, l, l2]) { m.rotation.order = 'YXZ'; m.rotation.y = e * .3; } h.add(w, q, l, l2); return { w, q, l, l2, e }; }); const J = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0, pz: 0, n: 0 }, nx = Math.sin(.3), nz = Math.cos(.3);
  h.set = (open, px = 0, py = 0) => { const m = h.matrixWorld.elements, dx = m[12] - J.px, dy = m[13] - J.py, dz = m[14] - J.pz; J.px = m[12]; J.py = m[13]; J.pz = m[14]; if (J.n++ > 2 && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < .6) { J.vx += -(dx * m[0] + dz * m[2]) * 4; J.vy += -dy * 4; } J.vx += (px * .7 - J.x) * .22; J.vy += (py * .7 - J.y) * .22; J.vx *= .8; J.vy *= .8; J.x = cl(J.x + J.vx, -1, 1); J.y = cl(J.y + J.vy, -1, 1); const big = open > 1.3 ? 1.14 : 1, sq = Math.min(1, open), R = r * big;
    for (const { w, q, l, l2, e } of h.eyes) { const at = (o, u, v, d) => o.position.set(e * x + u * nz + e * nx * d, y + v, z + d * nz - e * u * nx * 1); w.scale.set(R * .94, R * sq * 1.04, r * .5); at(w, 0, 0, 0); const p = R * c.pp * (open > 1.3 ? .8 : 1), ph = p * (c.slit ? 1.32 : 1.06); q.scale.set(p * (c.slit || 1), Math.min(ph, R * sq * .98), r * .3); const f = (R - p) * .4, u = J.x * f, v = J.y * f * sq; at(q, u, v, r * .13); const k = Math.max(R * .2, p * .3); l.scale.setScalar(k); at(l, u + p * .16, v + ph * .22 * sq, r * .28); l2.scale.setScalar(k * .5); at(l2, u - p * .18, v - ph * .22 * sq, r * .27); l.visible = l2.visible = sq > .4; } }; h.set(1); return h; };
// 貓頭
A.head = id => eyes(G(new T3.Mesh(CAST.headGeo(id), mat)), id);
A.tail = id => { const m = new T3.Mesh(CAST.tailGeo(id), mat); m.castShadow = true; return G(m); };
// 布魚：縫線、鈕扣肚、活動眼睛
const fg = k => { const c = [0x139bc9, 0xf2604e, 0x2f5796][k], w = [0xf6fbff, 0xffe9dc, 0xdfe9f2][k], f = [0x2f7fb0, 0xc93f34, 0x223f73][k], p = part(0); p.add(sculpt((x, y, z) => { const t = (x + 1) / 2, h = Math.sin(Math.min(1, t * 1.12 + .02) * PI * .86 + .12); return [x * .265 + .015, y * (.03 + .1 * h) - (y < 0 ? 0 : 0), z * (.022 + .065 * h)]; }, 14), c); p.add(sculpt((x, y, z) => { const t = (x + 1) / 2, h = Math.sin(t * PI); return [x * .225 + .02, y * .06 * (h + .2) - .042, z * (.025 + .052 * h)]; }, 10), w);
  const fin = sculpt((x, y, z) => { const t = (y + 1) / 2; return [x * .06 * (.35 + t * .9), t * .17, z * .018]; }, 10); p.add(fin, f, -.235, .005, 0, 0, 0, PI / 2 - .55); p.add(fin, f, -.235, -.005, 0, 0, 0, PI / 2 + .55); p.add(fin, f, .03, .09, 0, 0, 0, .75, .9, .62, 1); for (const e of [-1, 1]) p.add(fin, f, .07, -.03, e * .07, e * 1.1, 0, 1.9, .6, .5, 1); p.k = 1; for (const e of [-1, 1]) { p.add(tube([[.125, .06, e * .066], [.105, .01, e * .085], [.125, -.045, e * .066]], .006, .006, 4, 6), w); for (let i = 0; i < 4; i++) p.add(box(.028, .007, .007), w, -.02 - i * .048, .012, e * (.085 - i * .008)); } p.k = 3; for (const e of [-1, 1]) { p.add(sph(.036, 10), 0xffffff, .178, .028, e * .055, 0, 0, 0, 1, 1, .5); p.add(sph(.02, 8), 0x17111c, .184, .024, e * .071, 0, 0, 0, 1, 1, .5); } return p.geo(); }; const FG = [fg(0), fg(1), fg(2)];
A.fish = k => { const m = new T3.Mesh(FG[k], mat); m.castShadow = true; return m; };
})();
