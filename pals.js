// 小貓跟班：救回來的小貓可以帶出門。每隻配你的一個動作（換彈、飛撲、停下來……），不用多按鍵
// 規則只算數字，不碰畫面；沒帶小貓時完全不會跑到這裡
(() => {
'use strict';
const C = window.CFG, PI = Math.PI, H = Math.hypot;
// 一起出門會長大：up 幾分升級，out 活著撤離、down 被打昏（至少玩 soon 秒）、wave 每過幾波一分（一晚最多 cap）；two 養大幾隻之後可以一次帶兩隻
const P0 = C.palUp = { up: [3, 9], out: 2, down: 1, soon: 25, wave: 3, cap: 4, two: 3, name: ['小不點', '變壯了', '長大了'] }, V = (a, i) => a[Math.min(a.length - 1, i)];
C.palLv = n => (n >= P0.up[1] ? 2 : n >= P0.up[0] ? 1 : 0); C.palHat = 'kitty';
// n 絕活、w 發動時喊的字、on 一句話說什麼時候會發動、t 三個階段多了什麼、cd 幾秒一次
C.pals = {
  mi:     { n: '咬腳', w: '咬！', on: '你換彈時，牠衝去咬住最近的老鼠', t: ['咬住 1.2 秒', '更常咬，咬更久', '接著再咬一隻'], cd: [9, 7, 7], hold: [1.2, 1.7, 1.7], r: 8 },
  zhima:  { n: '夜眼', w: '在那邊！', on: '你站著不動時，牠看得到牆後的老鼠，下一槍更痛', t: ['下一槍痛 1.6 倍', '更快看到，也看更遠', '下一槍痛 2.2 倍'], wait: [1, .65, .65], r: [12, 16, 16], x: [1.6, 1.6, 2.2] },
  puff:   { n: '泡泡', w: '啵啵啵！', on: '你掉命時，牠把附近的老鼠包進泡泡', t: ['包住 2 隻', '包住 3 隻，更常吹', '包住 4 隻，包更久'], cd: [15, 11, 11], c: [2, 3, 4], T: [2, 2, 2.8], r: 7 },
  budin:  { n: '布丁墊', w: 'ㄉㄨㄞ！', on: '飛撲落地留一塊布丁，站在上面再飛撲不用次數', t: ['布丁留 4 秒', '更常放，留更久', '從布丁跳起來，踩老鼠更痛'], cd: [8, 6, 6], T: [4, 6, 6], x: [1, 1, 1.6] },
  chip:   { n: '起司餌', w: '起司！', on: '你翻箱子或吃罐頭時，牠丟起司引開老鼠', t: ['引開 2.5 秒', '更常丟，引更遠的', '吃完會辣到噴火'], cd: [12, 9, 9], T: [2.5, 2.8, 2.8], r: [7, 9, 9], hot: 38 },
  coal:   { n: '吐火球', w: '呼！', on: '換彈按中亮格時，牠吐一顆小火球', t: ['炸一小圈', '炸更痛', '一次吐兩顆'], cd: [2, 1.5, 1.5], dmg: [32, 46, 46], c: [1, 1, 2], r: 10 },
  jelly:  { n: '果凍盾', w: '噗咚！', on: '你換彈、翻箱子、吃罐頭時，牠擋在前面接子彈', t: ['接 1 發', '接 2 發', '接 3 發'], cd: [8, 7, 6], c: [1, 2, 3] },
  pepper: { n: '打噴嚏', w: '哈啾！', on: '你踩到老鼠時，牠把旁邊的老鼠和子彈都吹走', t: ['吹掉子彈，推開老鼠', '更常打，吹更遠', '子彈吹回去打老鼠'], cd: [7, 5, 5], r: [2.8, 3.6, 3.6] },
  cotton: { n: '枕頭彈', w: '晚安！', on: '停火一下，下一槍變成枕頭：沒聲音，打中就睡著', t: ['停 3 秒，睡 2 秒', '停 2.2 秒就好', '旁邊那隻也一起睡'], wait: [3, 2.2, 2.2], T: [2, 2.4, 2.4] },
  sock:   { n: '跑腿', w: '撿到了！', on: '遠一點的東西，牠會跑去叼回來', t: ['8 公尺內都會去', '跑更快更遠', '老鼠倒下時多叼一樣'], r: [8, 12, 12], v: [8, 11, 11], x: [0, 0, .15] },
  moony:  { n: '滾滾球', w: '滾——', on: '你飛撲時，牠跟著滾出去撞倒老鼠', t: ['滾 6 公尺', '更常滾，撞更痛', '滾出去還會滾回來'], cd: [7, 5, 5], dmg: [20, 30, 30], d: 6 },
  prince: { n: '分你一口', w: '本王賞你！', on: '一起吃罐頭吃得快，吃完打得更快', t: ['打更快 5 秒', '打更快 8 秒', '每次出門多帶 1 個罐頭'], T: [5, 8, 8], rof: 1.3 } };

// list：[{ id, lv }]，最多兩隻
window.PALS = (list, A) => {
  const { S, p, M, rr, R, ev, hurt, fire, sight, nearFree, armor, drop, rollItem, to, go, turn } = A, L = list.filter(q => C.pals[q.id]).slice(0, 2).map((q, i) => ({ id: q.id, lv: Math.max(0, Math.min(2, q.lv || 0)), D: C.pals[q.id], i, x: p.x - .8 + i * 1.6, z: p.z + .9, v: 0, f: 0, cd: 1.5, act: null, n: 0 })), B = { L, pads: [], baits: [], later: [], sense: null, free: false, pep: 0, uses: 0 };
  const get = id => L.find(q => q.id === id), live = e => e.st === 'fight' && !e.nap && !e.hid && !armor(e) && e.k !== 'walker', near = (x, z, r, f = live) => S.foes.filter(e => f(e) && H(e.x - x, e.z - z) < r + e.r && sight(x, z, e.x, e.z)).sort((a, b) => H(a.x - x, a.z - z) - H(b.x - x, b.z - z));
  const daze = (e, t) => { if (e.d.big) return; e.stun = Math.max(e.stun, e.d.vip ? t * .45 : t); e.token = false; e.sub = 'think'; e.up = true; };
  const use = (k, o) => { k.cd = k.D.cd ? V(k.D.cd, k.lv) : 0; k.uses = (k.uses || 0) + 1; B.uses++; ev('pal', Object.assign({ k, id: k.id, x: k.x, z: k.z }, o)); };
  for (const k of L) if (k.id === 'jelly') k.n = V(k.D.c, k.lv); { const k = get('prince'); if (k && k.lv > 1 && !A.leg) p.cans++; }
  const pop = (x, z, r, dmg) => { ev('palpop', { x, z, r }); for (const e of near(x, z, r)) { const d = H(e.x - x, e.z - z) || 1; if (e.guard) e.open = Math.max(e.open, 1.2); hurt(e, dmg, (e.x - x) / d, (e.z - z) / d, 5, 'pop'); if (e.st === 'fight') daze(e, .5); } };
  const on = {
    reload: () => { const k = get('mi'); if (!k || k.cd > 0 || k.act) return; const e = near(p.x, p.z, k.D.r)[0]; if (!e) return; use(k); k.act = { k: 'bite', e, left: k.lv > 1 ? 1 : 0, t: 0 }; },
    hot: () => { const k = get('coal'); if (!k || k.cd > 0) return; const l = near(p.x, p.z, k.D.r).slice(0, V(k.D.c, k.lv)); if (!l.length) return; use(k, { hop: 1 }); l.forEach((e, i) => B.later.push({ x0: k.x, z0: k.z, e, x: e.x, z: e.z, t: -i * .16, T: .34, r: 1.5, dmg: V(k.D.dmg, k.lv) })); },
    ouch: () => { const k = get('puff'); if (!k || k.cd > 0) return; const l = near(p.x, p.z, k.D.r, e => live(e) && !e.d.big && !e.d.fixed).slice(0, V(k.D.c, k.lv)); if (!l.length) return; use(k, { hop: 1 }); for (const e of l) { const T = V(k.D.T, k.lv); e.bub = S.t + T; daze(e, T); } },
    land: () => { const k = get('budin'); if (!k || k.cd > 0) return; use(k, { quiet: true }); B.pads = [{ x: p.x, z: p.z, t: 0, T: V(k.D.T, k.lv) }]; },
    pounce: o => { const k = get('moony'); if (!k || k.cd > 0 || k.act) return; const e = near(p.x, p.z, k.D.d + 1)[0]; if (!e) return; use(k); const a = Math.atan2(e.x - k.x, e.z - k.z); k.act = { k: 'roll', dx: Math.sin(a), dz: Math.cos(a), d: 0, hit: new Set(), back: k.lv > 1 }; },
    stomp: () => { const k = get('pepper'); if (!k || k.cd > 0) return; const r = V(k.D.r, k.lv); use(k, { hop: 1, r, x: p.x, z: p.z }); let n = 0; for (const b of S.bul) if (!b.mine && H(b.x - p.x, b.z - p.z) < r + 2) { n++; if (k.lv > 1) Object.assign(b, { mine: true, vx: -b.vx * 1.4, vz: -b.vz * 1.4, left: 12, dmg: 24, kn: 3, sub: true, over: new Set(S.rects.filter(q => !q.tall)) }); else b.left = 0; } for (const e of near(p.x, p.z, r)) { const d = H(e.x - p.x, e.z - p.z) || 1; if (e.guard) e.open = Math.max(e.open, 1.4); if (!e.d.big && !e.d.fixed) { e.kx += (e.x - p.x) / d * 11; e.kz += (e.z - p.z) / d * 11; if (!(e.stun > .7)) daze(e, .7); } } },
    busy: () => { const k = get('chip'); if (!k || k.cd > 0) return; const r = V(k.D.r, k.lv), l = near(p.x, p.z, r, e => live(e) && !e.d.big && !e.d.fixed && !e.d.vip); if (!l.length) return; const e = l[0], a = Math.atan2(e.x - p.x, e.z - p.z) + (R() < .5 ? .7 : -.7), [x, z] = nearFree(p.x + Math.sin(a) * 5.5, p.z + Math.cos(a) * 5.5), T = V(k.D.T, k.lv); use(k, { hop: 1 }); const b = { x, z, x0: k.x, z0: k.z, t: 0, T: T + .4, hot: k.lv > 1 }; B.baits.push(b); for (const q of l.slice(0, 5)) { q.bait = b; q.token = false; q.sub = 'think'; q.path = null; } },
    ko: e => { const k = get('sock'); if (k && V(k.D.x, k.lv) && !e.d.fake && R() < V(k.D.x, k.lv)) drop(e.x, e.z, { k: 'item', id: rollItem([.55, .35, .1, 0]) }); } };
  B.on = (n, o) => { if (on[n] && S.state === 'play') on[n](o); };
  // 開槍前：回傳這一槍要乘多少、是不是枕頭
  B.shot = () => { const o = { x: 1, pil: false }; { const k = get('zhima'); if (k && B.sense) { o.x = V(k.D.x, k.lv); B.sense = null; k.w = 0; use(k, { quiet: true, sharp: true }); } } { const k = get('cotton'); if (k && k.w >= V(k.D.wait, k.lv) && p.guns[p.cur].id !== 'tuna') { o.pil = true; use(k, { quiet: true }); } if (k) k.w = 0; } return o; };
  B.sleep = e => { const k = get('cotton'); if (!k || e.st !== 'fight') return; const T = V(k.D.T, k.lv), l = [e]; if (k.lv > 1) { const q = near(e.x, e.z, 4).find(o => o !== e && !o.d.big); if (q) l.push(q); } for (const q of l) if (!q.d.big) { daze(q, T); q.slp = S.t + T; } ev('sleep', { e, x: e.x, z: e.z }); };
  B.pad = () => p.air ? null : B.pads.find(q => q.t > .1 && H(q.x - p.x, q.z - p.z) < .95) || null;
  const busy = () => !p.air && (p.rel || p.heal || p.find || S.exit);
  // 果凍擋子彈：回傳 true 就是接住了
  B.block = (b, seg) => { const k = get('jelly'); if (!k || k.n <= 0 || !k.up || seg(k.x, k.z, .42) > 1) return false; k.n--; k.uses = (k.uses || 0) + 1; B.uses++; k.cd = Math.max(k.cd, V(k.D.cd, k.lv)); ev('pal', { k, id: 'jelly', x: k.x, z: k.z, jig: true }); return true; };
  // 被起司引開的老鼠：跑過去吃，不理貓
  B.lure = (e, dt) => { const b = e.bait; if (!b || b.t > b.T || e.st !== 'fight') { if (b && e.bait === b) { e.bait = null; e.path = null; e.sub = 'think'; e.t = .2; } return false; } e.up = true; e.token = false; const d = H(b.x - e.x, b.z - e.z); if (d > .75) { if (!e.path || S.t - e.rp > .8) to(e, b.x, b.z); go(e, e.d.speed * 1.35, dt); turn(e, e.path ? e.mf : Math.atan2(b.x - e.x, b.z - e.z), 10, dt); } else { e.path = null; e.eat = S.t + .1; turn(e, Math.atan2(b.x - e.x, b.z - e.z), 10, dt); } return true; };
  const run = (k, x, z, v, dt) => { const dx = x - k.x, dz = z - k.z, d = H(dx, dz), s = Math.min(d, v * dt); if (d > 1e-4) { k.x += dx / d * s; k.z += dz / d * s; if (s > .002) k.f = Math.atan2(dx, dz); } k.v = s / (dt || 1); return d - s < .3; };
  B.tick = (w, dt) => { B.free = false; let rof = 1; const face = p.face;
    for (const k of L) { k.cd -= w; const back = face + PI + (L.length > 1 ? (k.i ? .6 : -.6) : .35), a = k.act; let hx = p.x + Math.sin(back) * 1.3, hz = p.z + Math.cos(back) * 1.3; k.up = false;
      if (k.id === 'jelly') { if (k.cd <= 0 && k.n < V(k.D.c, k.lv)) { k.n++; k.cd = V(k.D.cd, k.lv); } if (busy() && k.n > 0) { let q = null, bd = 99; for (const e of S.foes) if (e.st === 'fight' && e.vis) { const d = H(e.x - p.x, e.z - p.z) - (e.token ? 6 : 0); if (d < bd) { bd = d; q = e; } } if (q) { const s = Math.atan2(q.x - p.x, q.z - p.z); hx = p.x + Math.sin(s) * .85; hz = p.z + Math.cos(s) * .85; k.up = true; } } }
      if (k.id === 'zhima') { k.w = p.mv < .6 && !p.air && p.since > .5 ? (k.w || 0) + dt : 0; if (k.w > V(k.D.wait, k.lv)) { const r = V(k.D.r, k.lv), l = S.foes.filter(e => e.st !== 'ko' && e.st !== 'gone' && e.st !== 'flee' && H(e.x - p.x, e.z - p.z) < r); if (l.length && !B.sense) { k.uses = (k.uses || 0) + 1; ev('pal', { k, id: 'zhima', x: k.x, z: k.z, hop: 1 }); } B.sense = l.length ? l : null; k.keep = 1.6; } else if (B.sense) { k.keep -= dt; B.sense = B.sense.filter(e => e.st !== 'ko' && e.st !== 'gone'); if (k.keep <= 0 || !B.sense.length) B.sense = null; } }
      if (k.id === 'cotton') { const w0 = k.w || 0, W = V(k.D.wait, k.lv); k.w = w0 + dt; if (w0 < W && k.w >= W) ev('pillow', { k }); }
      if (k.id === 'prince' && p.heal) k.heal = true; else if (k.id === 'prince' && k.heal) { k.heal = false; if (p.fed) { p.fed = false; k.rt = V(k.D.T, k.lv); use(k, { hop: 1 }); } } if (k.rt > 0) { k.rt -= dt; rof *= k.D.rof; }
      if (k.id === 'sock' && !a) { const r = V(k.D.r, k.lv), o = S.pick.find(o => !o.fx && !o.no && !o.dead && o.y <= 0 && o.t > .7 && H(o.x - p.x, o.z - p.z) < r && H(o.x - p.x, o.z - p.z) > 2 && (o.k !== 'item' || S.night || (S.m1 ? S.m1.used() : p.bag.length) < p.slots) && sight(p.x, p.z, o.x, o.z)); if (o) { o.fx = true; k.act = { k: 'fetch', o, t: 0 }; } }
      if (k.id === 'budin') { const q = B.pad(); if (q) B.free = true; }
      if (!a) { const d = H(hx - k.x, hz - k.z); if (d > 14) { k.x = hx; k.z = hz; } run(k, hx, hz, k.up ? 13 : Math.min(12, .5 + d * 5.5), w || 0); if (k.v < .4) k.f = face; continue; }
      a.t = (a.t || 0) + w;
      if (a.k === 'bite') { const e = a.e; if (e.st !== 'fight' || a.t > 5) { k.act = null; continue; } if (!a.on) { if (run(k, e.x - Math.sin(e.face) * .1, e.z + .3, 13, w)) { a.on = true; const T = a.T = V(k.D.hold, k.lv); hurt(e, 9, 0, 0, 0, 'pop'); if (e.guard) e.open = Math.max(e.open, T); if (e.st === 'fight') daze(e, T); ev('bite', { e, k }); a.t = 0; } } else { k.x = e.x; k.z = e.z + e.r * .8; k.v = 0; k.gn = true; if (a.t > a.T) { k.gn = false; const n = a.left ? near(k.x, k.z, k.D.r).find(o => o !== e) : null; if (n) { a.left--; a.e = n; a.on = false; a.t = 0; } else k.act = null; } } if (!k.act) k.gn = false; }
      else if (a.k === 'roll') { const s = 13 * w; k.x += a.dx * s; k.z += a.dz * s; a.d += s; k.v = 13; k.f = Math.atan2(a.dx, a.dz); for (const e of S.foes) if (live(e) && !a.hit.has(e) && H(e.x - k.x, e.z - k.z) < e.r + .5) { a.hit.add(e); if (e.guard) e.open = Math.max(e.open, 1.2); hurt(e, V(k.D.dmg, k.lv), a.dx, a.dz, 7, 'pop'); if (e.st === 'fight') daze(e, .8); } if (a.d > k.D.d || k.x < 1 || k.z < 1 || k.x > M.W - 1 || k.z > M.H - 1) { if (a.back) { a.back = false; a.d = 0; a.hit = new Set(); const q = Math.atan2(p.x - k.x, p.z - k.z); a.dx = Math.sin(q); a.dz = Math.cos(q); } else k.act = null; } }
      else if (a.k === 'fetch') { const o = a.o; if (o.dead || a.t > 6) { k.act = null; continue; } if (!a.on) { if (run(k, o.x, o.z, V(k.D.v, k.lv), w)) a.on = true; } else { run(k, p.x, p.z, V(k.D.v, k.lv), w); o.x = k.x + Math.sin(k.f) * .3; o.z = k.z + Math.cos(k.f) * .3; if (H(o.x - p.x, o.z - p.z) < 1.8) { k.act = null; use(k, {}); } } } }
    for (const q of B.pads) q.t += w; B.pads = B.pads.filter(q => q.t < q.T);
    for (const b of B.baits) { b.t += w; if (b.t > b.T && !b.end) { b.end = true; ev('baitend', { x: b.x, z: b.z }); if (b.hot) pop(b.x, b.z, 1.5, C.pals.chip.hot); } } B.baits = B.baits.filter(b => !b.end);
    for (const l of B.later) { l.t += w; if (l.e.st !== 'ko' && l.e.st !== 'gone') { l.x = l.e.x; l.z = l.e.z; } if (l.t >= l.T) { l.end = true; pop(l.x, l.z, l.r, l.dmg); } } B.later = B.later.filter(l => !l.end);
    if (L.length && get('prince')) p.rof = (S.night ? p.rof || 1 : 1) * rof; };
  return B;
};
})();
