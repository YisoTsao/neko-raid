// 「鬧到天亮」：老鼠一波一波來，每過一波挑一個怪招。這裡只有規則和數字，畫面在 main.js
// sim.js 每個時機都會叫這裡一聲（開槍、打中、倒下、飛撲、落地、換彈、挨打），怪招就在這些時候生效
(() => {
'use strict';
const PI = Math.PI, H = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v, C = window.CFG;

const N0 = C.night = {
  dawn: 12,               // 撐過第幾波算天亮
  every: 4,               // 每幾波來一隻老大，然後換地方
  n: [4, 2, 34], alive: [3, .8, 14],     // 每波幾隻、場上最多幾隻：[起始, 每波加, 上限]
  hp0: .8, hp: .11, hp2: .02, hpLate: .22,  // 每波老鼠多耐打幾成；天亮之後加得更快
  shooters: [1.4, .46, 9], cash: [12, 6], lose: .5,     // 被打昏留幾成
  cans: 4, sting: 16,     // 罐頭最多帶幾個；第幾波之後挨一下掉 2 條命
  soft: { w: 4, lives: 4, iframe: 1.1, back: .55 },     // 前幾波剩沒幾條命時：老鼠一次只有一隻開槍、挨打後多久打不到、過關時補回少掉的幾成
  dig: .8, far: [6.5, 11], pay: .35,          // 鑽洞預告幾秒、離貓多遠、撿到的東西算幾成價錢
  // 每一波的花樣：w 第幾波之後才會抽到，mix 老鼠比例，k 數量幾倍
  themes: {
    mix:    { n: '什麼老鼠都有', w: 2 },
    skate:  { n: '滑板隊', w: 3, mix: { skate: 80, gun: 20 }, k: .8 },
    shield: { n: '鍋蓋樂隊', w: 4, mix: { shield: 65, gun: 35 }, k: .8 },
    cheese: { n: '起司大戰', w: 3, mix: { cheese: 60, gun: 40 }, k: .85 },
    tiny:   { n: '一群小不點', w: 2, mix: { gun: 55, skate: 20, smg: 25 }, k: 1.9, size: .7, hp: .34, sp: 1.2 },
    giant:  { n: '胖胖鼠', w: 4, mix: { gun: 45, smg: 35, shield: 20 }, k: .5, size: 1.36, hp: 2.7, sp: .85 },
    smg:    { n: '連發幫', w: 4, mix: { smg: 100 }, k: .8 },
    glue:   { n: '黏膠幫', w: 4, mix: { glue: 50, gun: 50 }, k: .85 },
    dark:   { n: '停電了', w: 5, dark: true, k: .85 },
    bell:   { n: '鬧鐘隊', w: 5, mix: { bell: 65, smg: 35 }, k: .8 },
    gold:   { n: '金老鼠路過', w: 2, gold: true, k: .8 },
    guest:  { n: '通緝要犯來湊熱鬧', w: 7, guest: ['mirror', 'cart', 'ghost'], k: .6 } },
  // ===== 怪招：t 每一級寫什麼 =====
  cards: {
    split:  { n: '掉毛子彈', t: ['打中老鼠會炸出 2 顆小毛球', '炸出 3 顆', '炸出 4 顆'] },
    hops:   { n: '毛線子彈', t: ['子彈撞牆會彈 1 次，自己找老鼠', '彈 2 次，越彈越痛', '彈 3 次'] },
    thru:   { n: '烤魚串', t: ['子彈穿過 1 隻老鼠', '穿過 2 隻', '穿過 4 隻'] },
    flea:   { n: '跳蚤', t: ['打中就長跳蚤，倒下後跳到下一隻', '跳蚤咬得更痛', '一次跳到兩隻身上'] },
    last:   { n: '壓軸鮪魚', t: ['每匣最後一發變成鮪魚砲', '鮪魚更大條', '鮪魚超大條'] },
    back:   { n: '尾巴也有槍', t: ['開槍時往後也射一發', '前後左右都射'] },
    cross:  { n: '鬥雞眼', t: ['每次多射 1 顆歪的', '多射 2 顆', '多射 3 顆'] },
    fat:    { n: '吃太飽', t: ['變胖：多 2 條命，踩得更痛，跑慢一點', '更胖，再多 2 條命', '胖成一顆球，再多 2 條命'] },
    quake:  { n: '肚子著地', t: ['飛撲落地會震倒旁邊的老鼠', '震得更遠更痛', '整條街都在晃'] },
    fart:   { n: '臭臭飛撲', t: ['飛撲會留下一團臭氣', '更臭', '臭到流眼淚'] },
    ball:   { n: '吐毛球', t: ['落地會吐一顆毛球，老鼠踩到就炸', '毛球更大顆', '毛球超大顆'] },
    spring: { n: '彈簧腿', t: ['飛撲可以多用 1 次，恢復快一點', '再多 1 次，恢復更快'] },
    air:    { n: '飛天貓', t: ['在空中待更久，空中開槍更痛', '待更久，痛更多'] },
    kit:    { n: '小貓來幫忙', t: ['一隻小貓跟著你丟毛線球', '兩隻小貓', '三隻小貓'] },
    fish:   { n: '鹹魚護身', t: ['2 條鹹魚繞著你轉，打老鼠巴掌', '3 條鹹魚', '5 條鹹魚'] },
    spike:  { n: '炸毛', t: ['挨打時往四面八方射出尖毛', '射更多根', '全身的毛都射出去'] },
    cool:   { n: '帥氣換彈', t: ['換彈按中亮格，旁邊的老鼠會嚇暈', '範圍更大，還一次飛撲，下一匣更痛'] },
    meow:   { n: '大聲喵', t: ['每 8 秒自己大叫，嚇暈旁邊的老鼠', '每 6 秒叫一次', '每 4 秒叫一次'] },
    bowl:   { n: '老鼠保齡球', t: ['倒下的老鼠會飛出去撞倒別隻', '撞得更痛', '全倒'] },
    pop:    { n: '爆米花', t: ['倒下的老鼠有三成會爆成爆米花', '六成會爆', '全部都會爆'] },
    luck:   { n: '招財貓手', t: ['錢多四成，更常掉罐頭', '錢再多四成，罐頭更多'] },
    hungry: { n: '餓肚子', t: ['少 3 條命，打什麼都痛四成五', '再少 2 條命，再痛三成五'] },
    zoom:   { n: '凌晨暴衝', t: ['打倒老鼠後 2.5 秒跑更快、射更快', '衝得更兇', '停不下來'] },
    static: { n: '冬天靜電', t: ['每打中 5 下，電到旁邊 2 隻', '每 4 下，電 3 隻', '每 3 下，電 4 隻'] },
    lunch:  { n: '消夜', t: ['馬上回 3 條命，以後每波多回 1 條', '再回 3 條，每波又多 1 條', '再回 3 條，每波又多 1 條'] } },
  // 合體：兩個都有就會多一個效果
  duo: [['fish', 'flea', '鹹魚也會傳跳蚤'], ['kit', 'hops', '小貓丟的毛線球也會彈'], ['fart', 'pop', '爆米花會點燃臭氣'], ['fart', 'last', '鮪魚砲會點燃臭氣'], ['fat', 'quake', '越胖震得越遠'], ['bowl', 'pop', '保齡球撞到就爆'], ['meow', 'zoom', '大叫也會開始暴衝']] };
N0.mate = (id, lv) => { for (const [a, b, t] of N0.duo) if (a === id && lv[b] || b === id && lv[a]) return [a === id ? b : a, t]; return null; };

// o：這一晚的進度，換地圖時整包帶過去
window.NIGHT = (o, A) => {
  const { S, p, M, R, rr, pick, ev, hurt, fire, spawn, sight, free, nearFree, path, drop, armor, rollItem, mk } = A, lv = o.lv = o.lv || {}, L = k => lv[k] || 0;
  o.w = o.w || 0; o.cash = o.cash || 0; o.ko = o.ko || 0; o.used = o.used || {}; let sd = ((o.seed || 7) * 31 + o.w * 977) % 2147483646 + 1; const Q = () => (sd = (sd * 16807) % 2147483647) / 2147483647, qp = a => a[Q() * a.length | 0]; for (let i = 0; i < 4; i++) Q();
  const B = { max: p.max, pow: p.pow, stomp: p.stomp, pcMax: p.pcMax, regen: p.regen, air0: p.air0, ra: p.ra, rb: p.rb };
  const N = { o, lv, w: o.w, phase: 'wait', t: 1.7, left: [], total: 0, dig: [], gas: [], balls: [], kits: [], fish: [], q: [], theme: 'mix', shooters: 3, gunners: 3, hops: 0, thru: 0, zt: 0, mt: 5, cnt: 0, hp: 1, later: [], wt: 0, hot2: false };
  const daze = (e, t) => { if (e.st === 'fight' && !e.d.big && !e.d.fixed && !e.nap && !armor(e) && e.k !== 'gold') { e.stun = Math.max(e.stun, e.d.vip ? t * .5 : t); e.token = false; e.sub = 'think'; e.up = true; } };
  const live = e => e.st !== 'ko' && e.st !== 'gone' && e.st !== 'flee' && !e.nap, pay = () => 1 + .4 * L('luck'), pw = () => 1 + (L('hungry') ? .1 + .35 * L('hungry') : 0);
  // 小爆炸：只炸老鼠，不傷貓，也不會炸箱子
  const blast = (x, z, r, dmg, k) => { ev('pop', { x, z, r, k }); for (const e of S.foes) if (live(e)) { const d = H(e.x - x, e.z - z); if (d < r + e.r) { const q = d || 1; if (e.guard) e.open = Math.max(e.open, 1.2); hurt(e, dmg * pw(), (e.x - x) / q, (e.z - z) / q, 5, 'pop'); daze(e, .5); } } light(x, z, r); };
  const light = (x, z, r) => { if (!L('fart')) return; for (const g of N.gas) if (!g.lit && H(g.x - x, g.z - z) < r + g.r) { g.lit = true; N.later.push({ t: .12, x: g.x, z: g.z, r: 2.5, dmg: 45 + 25 * L('fart'), k: 'gas' }); g.t = g.T - .12; } };
  N.light = (x, z, r) => { if (L('last')) light(x, z, r); };
  const itch = (e, T = 4) => { if (live(e) && !e.fl) ev('flea', { e }); e.fl = { t: T, k: .3 }; };

  // ===== 怪招改到的數字 =====
  N.fit = () => { p.max = Math.max(3, B.max + 2 * L('fat') - (L('hungry') ? 1 + 2 * L('hungry') : 0)); p.lives = Math.min(p.lives, p.max); p.pow = B.pow * pw(); p.stomp = B.stomp * pw() * (1 + .5 * L('fat')); p.pcMax = B.pcMax + L('spring'); p.regen = B.regen * [1, .78, .6][L('spring')]; p.air0 = B.air0 + .6 * L('air'); p.airK = 1 + .22 * L('air'); N.hops = L('hops'); N.thru = [0, 1, 2, 4][L('thru')]; p.fat = 1 + .17 * L('fat'); while (N.kits.length < L('kit')) N.kits.push({ x: p.x, z: p.z, t: .5 + N.kits.length * .4, f: 0 }); N.fishN = [0, 2, 3, 5][L('fish')]; };
  const heal = n => { if (n > 0 && p.lives < p.max) { p.lives = Math.min(p.max, p.lives + n); ev('healed', { n }); } };

  // ===== 每一波 =====
  const kinds = () => { const c = C.maps[M.map].mix || C.mix; return c; }, wp = m => { let s = 0; for (const k in m) s += m[k]; let q = Q() * s; for (const k in m) if ((q -= m[k]) <= 0) return k; return 'gun'; };
  const start = () => { const w = ++o.w; N.w = w; N.phase = 'fight'; if (!N.sf) { N.sf = true; S.safe = Math.max(S.safe, S.safe0); } N.wt = 0; N.dt = .2; const T0 = N0.themes; let th = 'mix'; const boss = w % N0.every === 0; if (w === 1) th = 'mix'; else if (!boss) { const l = Object.keys(T0).filter(k => k !== 'mix' && w >= T0[k].w && k !== o.th && k !== o.th2); th = l.length && Q() < .8 ? qp(l) : 'mix'; } o.th2 = o.th; o.th = N.theme = th; const T = T0[th], gl = (a, x = w) => Math.min(a[2], a[0] + a[1] * (x - 1)); N.cap = Math.round(gl(N0.alive)); N.gunners = N.shooters = Math.round(gl(N0.shooters)); let n = Math.round(gl(N0.n) * (T.k || 1) * (boss ? .5 : 1)); const hp = q => N0.hp0 + N0.hp * (q - 1) + N0.hp2 * (q - 1) ** 2; N.hp = w <= N0.dawn ? hp(w) : hp(N0.dawn) * (1 + N0.hpLate) ** (w - N0.dawn); const mix = w === 1 ? { gun: 100 } : w === 2 && !T.mix ? { gun: 65, smg: 20, skate: 15 } : T.mix || kinds(); if (T.size === .7) N.cap = Math.min(14, N.cap + 3);
    N.left = Array.from({ length: n }, () => ({ k: wp(mix), size: T.size, hp: T.hp, sp: T.sp })); if (T.gold) N.left.splice(1, 0, { k: 'gold' }); if (T.guest) N.left.splice(1, 0, { k: qp(T.guest) }); if (boss) { N.left.splice(1, 0, { k: w === N0.dawn ? 'king' : C.maps[M.map].boss }); if (w > N0.dawn) N.left.splice(3, 0, { k: qp(['mirror', 'cart', 'ghost']) }); } N.total = N.left.length; S.day.eye = T.dark ? 8.6 : 19; ev('round', { w, theme: th, boss, name: w === N0.dawn ? _t('鼠王來了') : boss ? _t`${C.foes[C.maps[M.map].boss].name}來了` : w === 1 ? _t('先暖身') : T.n }); };
  const spot = (a, b) => { for (let k = 0; k < 40; k++) { const q = rr(a, b + k * .1), w = R() * 2 * PI, x = p.x + Math.sin(w) * q, z = p.z + Math.cos(w) * q; if (x < 2 || z < 2 || x > M.W - 2 || z > M.H - 2 || !free(x, z) || k < 24 && !sight(x, z, p.x, p.z) || N.dig.some(d => H(d.x - x, d.z - z) < 1.4) || !path(x, z, p.x, p.z)) continue; return [x, z]; } return nearFree(M.gates[0][0], M.gates[0][1]); };
  const out = d => { if (d.e) { const e = d.e; Object.assign(e, { x: d.x, z: d.z, vx: 0, vz: 0, kx: 0, kz: 0, st: 'fight', sub: 'think', t: .3, path: null, node: null, ball: false, lost: 0, last: [p.x, p.z], up: true }); S.foes.push(e); ev('dugout', { e }); return; } const D = C.foes[d.k], b = D.big || D.vip, e = spawn(d.k, d.x, d.z); e.hp = e.max = D.hp * (b ? d.k === 'king' ? 1.1 : D.vip ? .75 + .02 * N.w : .55 + .1 * N.w : N.hp * (d.hp || 1)); if (d.size) { e.size = d.size; e.r = D.r * (d.size > 1 ? 1.22 : .8); } if (d.sp) e.d = Object.assign({}, D, { speed: D.speed * d.sp }); e.st = 'fight'; e.sub = 'think'; e.last = [p.x, p.z]; e.lost = 0; e.t = rr(.25, .6); e.face = Math.atan2(p.x - e.x, p.z - e.z); e.night = true; ev('dugout', { e }); if (d.k === 'gold') { e.gt = 13; } };
  N.alive = () => S.foes.filter(e => live(e) && !e.d.fake || e.nap).length; N.rest = () => N.left.length + N.dig.length + N.alive();

  // ===== 挑怪招 =====
  const offer = () => { const w = o.w, own = Object.keys(lv).filter(k => lv[k]), all = Object.keys(N0.cards).filter(k => L(k) < N0.cards[k].t.length && !(k === 'hungry' && p.max < 7)), out = []; let pool = all.slice(); while (out.length < 3 && pool.length) { const m = {}; for (const k of pool) m[k] = (own.includes(k) ? w > 3 ? 1.9 : 1.2 : 1) * (N0.mate(k, lv) ? 1.8 : 1) * (k === 'lunch' && p.lives < p.max * .45 ? 2.2 : 1); const k = wp(m); out.push(k); pool = pool.filter(q => q !== k); } return { type: 'card', ids: out }; };
  const guns = () => { const l = C.finds.filter(k => !p.guns.some(g => g.id === k)); for (let i = l.length - 1; i > 0; i--) { const j = Q() * (i + 1) | 0;[l[i], l[j]] = [l[j], l[i]]; } return { type: 'gun', ids: l.slice(0, 3) }; };
  const ask = () => { N.phase = 'pick'; ev('pick', {}); };
  N.choose = id => { const f = N.q.shift(); if (!f || !f.ids.includes(id)) { if (f) N.q.unshift(f); return false; } if (f.type === 'gun') { p.guns.push(mk(id)); p.cur = p.guns.length - 1; p.rel = null; ev('swap', { g: id }); } else { lv[id] = L(id) + 1; o.used[id] = 1; N.fit(); if (id === 'fat') p.lives = Math.min(p.max, p.lives + 2); if (id === 'lunch') heal(3); if (id === 'spring') p.pc = p.pcMax; } if (!N.q.length) { if (o.w && o.w % N0.every === 0) N.phase = 'move'; else { N.phase = 'wait'; N.t = 1.5; } } return true; };
  N.carry = () => Object.assign(o, { st: { lives: p.lives, cans: p.cans, cur: p.cur, guns: p.guns.map(g => ({ id: g.id, mag: g.mag, res: g.res })), ko: S.stat.ko, stat: S.stat, T: (o.T0 || 0) + S.t, box: p.box } });
  N.pay = ok => Math.round(o.cash * (ok ? 1 : N0.lose));

  // ===== 時機 =====
  N.loot = e => { if (e.k === 'gold') { const v = Math.round((50 + 12 * o.w) * pay()); o.cash += v; ev('cash', { v, x: e.x, z: e.z }); return; } if (e.d.big) { drop(e.x, e.z, { k: 'can' }); drop(e.x, e.z, { k: 'item', id: e.k === 'chef' ? 'crown' : e.k === 'dozer' ? 'moon' : 'lucky' }); drop(e.x, e.z, { k: 'gun', id: 'tuna' }); return; } if (e.d.vip) { drop(e.x, e.z, { k: 'can' }); drop(e.x, e.z, { k: 'item', id: 'bell' }); return; } if (R() < .02 + .025 * L('luck')) drop(e.x, e.z, { k: 'can' }); else if (R() < .16) drop(e.x, e.z, { k: 'item', id: rollItem([.6, .33, .07, 0]) }); };
  N.take = k => { const v = Math.max(1, Math.round(C.items[k].v * N0.pay * pay())); o.cash += v; ev('cash', { v, id: k }); };
  // 多射的子彈：歪的、往後的、最後一發
  N.shot = (a, g, b) => { const d = g.d, many = d.n > 1, one = (q, m) => { for (let i = 0; i < (many ? 4 : 1); i++) fire(Object.assign({}, b, { vx: Math.sin(q + (many ? rr(-.14, .14) : 0)) * d.speed, vz: Math.cos(q + (many ? rr(-.14, .14) : 0)) * d.speed, dmg: b.dmg * m, over: new Set(b.over), seen: null, sh: { hit: true }, sub: g.id === 'smg' })); }; if (d.boom) return; const c = L('cross'), wd = [[], [.17], [.17, -.17], [.17, -.17, .34]][c]; for (const q of wd) one(a + q * (p.cx = -(p.cx || 1)), .55); const k = L('back'); if (k) { one(a + PI, .8); if (k > 1) { one(a + PI / 2, .8); one(a - PI / 2, .8); } }
    if (L('last') && g.mag <= 0) { const n = L('last'), m = Math.min(1.25, .55 + d.mag / 28); fire(Object.assign({}, b, { vx: Math.sin(a) * 20, vz: Math.cos(a) * 20, dmg: (55 + 40 * n) * m * pw(), boom: 1.5 + .5 * n, left: 14, hops: 0, thru: 0, pierce: false, n: true, over: new Set(b.over), sub: true })); ev('tuna', { x: p.x, z: p.z }); } };
  // 打中：b 是子彈
  N.hit = (e, b, ux, uz, x, z) => { if (b.sub) return; if (L('flea') && live(e)) itch(e); const s = L('split'); if (s) { const a = Math.atan2(ux, uz); for (let i = 0; i <= s; i++) { const q = a + (i - s / 2) * (2.3 / s) + rr(-.12, .12); fire({ x, z, vx: Math.sin(q) * 26, vz: Math.cos(q) * 26, left: 5.5, dmg: Math.max(4, b.dmg * .36), kn: 1, mine: true, sub: true, puff: true, g: 'fluff', seen: new Set([e]), over: new Set(b.over || []) }); } }
    const c = L('static'); if (c && ++N.cnt >= 6 - c) { N.cnt = 0; let fr = e; const hit = new Set([e]); for (let i = 0; i <= c; i++) { let t = null, bd = 5.2; for (const q of S.foes) if (live(q) && !hit.has(q)) { const w = H(q.x - fr.x, q.z - fr.z); if (w < bd) { bd = w; t = q; } } if (!t) break; hit.add(t); ev('zap', { a: [fr.x, fr.z], b: [t.x, t.z] }); fr = t; hurt(t, (16 + 6 * c) * pw(), 0, 0, 0, 'dot'); daze(t, .3); } } };
  N.ko = (e, dx, dz, how) => { o.ko++; if (e.d.fake) return; if (L('zoom')) N.zt = 2.5; if (e.fl || L('flea') && (how === 'gun' || how === 'air')) { const l = S.foes.filter(q => live(q) && !q.fl && H(q.x - e.x, q.z - e.z) < 5.5).sort((a, b) => H(a.x - e.x, a.z - e.z) - H(b.x - e.x, b.z - e.z)).slice(0, L('flea') > 2 ? 2 : 1); for (const q of l) { ev('jump', { a: [e.x, e.z], b: [q.x, q.z] }); itch(q); } e.fl = null; }
    if (L('bowl') && !e.d.big && !e.d.fixed) { const k = H(e.kx, e.kz), a = k > .5 ? Math.atan2(e.kx, e.kz) : Math.atan2(e.x - p.x, e.z - p.z); let b = a, bw = .9; for (const q of S.foes) if (live(q) && H(q.x - e.x, q.z - e.z) < 6) { const w = Math.atan2(q.x - e.x, q.z - e.z), v = Math.abs(((w - a + 3 * PI) % (2 * PI)) - PI); if (v < bw) { bw = v; b = w; } } e.kx = Math.sin(b) * 26; e.kz = Math.cos(b) * 26; e.bowl = new Set([e]); }
    const q = L('pop'); if (q && how !== 'none' && !(e.bowl && L('bowl')) && R() < [0, .32, .62, 1][q]) N.later.push({ t: .16, x: e.x, z: e.z, r: 1.6 + .15 * q, dmg: 26 + 9 * q, k: 'corn' }); };
  N.pounce = () => { N.ft = 0; }; N.air = dt => { if (!L('fart')) return; N.ft = (N.ft || 0) - dt; if (N.ft <= 0) { N.ft = .17; N.gas.push({ x: p.x, z: p.z, t: 0, T: 2.7, r: 1.25 + .15 * L('fart') }); if (N.gas.length > 16) N.gas.shift(); if (!N.fs || S.t - N.fs > .5) { N.fs = S.t; ev('fart', {}); } } };
  N.land = () => { const k = L('quake'); if (k) { const r = 1.7 + .5 * k + (L('fat') ? .55 * L('fat') : 0); ev('quake', { x: p.x, z: p.z, r }); for (const e of S.foes) if (live(e)) { const d = H(e.x - p.x, e.z - p.z); if (d < r + e.r) { if (e.guard) e.open = 1.4; hurt(e, (18 + 16 * k) * pw(), (e.x - p.x) / (d || 1), (e.z - p.z) / (d || 1), 7, 'pop'); daze(e, .55 + .15 * k); } } } if (L('ball')) { N.balls.push({ x: p.x, z: p.z, t: 0 }); if (N.balls.length > 3 + L('ball')) N.balls.shift(); ev('hair', { x: p.x, z: p.z }); } };
  N.hot = g => { const k = L('cool'); if (!k) return; const r = 2.9 + 1.3 * k; ev('cool', { r }); for (const e of S.foes) if (H(e.x - p.x, e.z - p.z) < r) daze(e, 1.1 + .3 * k); if (k > 1) { p.pc = Math.min(p.pcMax, p.pc + 1); g.hot2 = true; } };
  const weak = () => o.w <= N0.soft.w && p.lives <= N0.soft.lives; N.ouch = () => { if (weak()) p.inv = N0.soft.iframe; const k = L('spike'); if (!k) return; const n = 8 + 6 * k, a0 = R() * 6; ev('spike', {}); for (let i = 0; i < n; i++) { const a = a0 + i * 2 * PI / n; fire({ x: p.x, z: p.z, vx: Math.sin(a) * 24, vz: Math.cos(a) * 24, left: 8, dmg: (22 + 8 * k) * pw(), kn: 5, mine: true, sub: true, g: 'spike', over: new Set(S.rects.filter(r => !r.tall)) }); } };

  // ===== 每一步 =====
  N.tick = (wd, dt) => { const w = wd; N.shooters = weak() ? 1 : N.gunners;
    for (const e of S.foes) { if (e.st === 'fight' && !e.nap) { e.nt = (e.nt || 0) - w; if (e.nt <= 0) { e.nt = .45; const q = S.tg(); e.last = [q.x, q.z]; e.lost = Math.min(e.lost, 4); } const d = H(e.x - p.x, e.z - p.z); const lazy = !e.vis && d > 5.5 || d > 15 || d > 2.7 && H(e.vx, e.vz) < .3 && (e.sub === 'think' || e.sub === 'walk' || e.sub === 'hunt' || e.sub === 'run') || N.wt > 70 && N.wt % 14 < 7; e.ft2 = lazy && e.k !== 'gold' && !e.jp ? (e.ft2 || 0) + w : Math.max(0, (e.ft2 || 0) - w * .5); if (e.ft2 > (e.d.big ? 5 : 7) && !e.d.fake) { e.st = 'gone'; e.ft2 = 0; e.token = false; ev('burrow', { e }); ev('gone', { e }); N.dig.push({ k: e.k, e, t: 0, at: spot(...N0.far) }); } }
      if (e.fl && live(e)) { const f = e.fl; f.t -= w; f.k -= w; if (f.k <= 0) { f.k = .32; hurt(e, (2.2 + 1.9 * L('flea')) * pw(), 0, 0, 0, 'dot'); } if (f.t <= 0) e.fl = null; }
      if (e.st === 'ko' && e.bowl && e.t < 1.1 && H(e.kx, e.kz) > 2.5) for (const q of S.foes) if (live(q) && !e.bowl.has(q) && H(q.x - e.x, q.z - e.z) < e.r + q.r + .2) { e.bowl.add(q); const v = H(e.kx, e.kz); ev('strike', { x: q.x, z: q.z, n: e.bowl.size - 1 }); if (L('pop')) { N.later.push({ t: 0, x: q.x, z: q.z, r: 1.6 + .15 * L('pop'), dmg: 26 + 9 * L('pop'), k: 'corn' }); e.t = 1.2; break; } hurt(q, (28 + 24 * L('bowl')) * pw(), e.kx / v, e.kz / v, 7, 'pop'); daze(q, .8); } }
    for (const l of N.later) l.t -= w; const due = N.later.filter(l => l.t <= 0); N.later = N.later.filter(l => l.t > 0); for (const l of due) blast(l.x, l.z, l.r, l.dmg, l.k);
    for (const g of N.gas) { g.t += w; g.k = (g.k || 0) - w; } if (N.gas.length) { N.gk = (N.gk || 0) - w; if (N.gk <= 0) { N.gk = .25; for (const e of S.foes) if (live(e) && N.gas.some(g => H(g.x - e.x, g.z - e.z) < g.r + e.r * .5)) { hurt(e, (3 + 3.6 * L('fart')) * pw(), 0, 0, 0, 'dot'); e.stag = Math.max(e.stag, e.d.big ? 0 : .12); } } N.gas = N.gas.filter(g => g.t < g.T); }
    for (const b of N.balls) { b.t += w; if (b.t > .3) for (const e of S.foes) if (live(e) && H(e.x - b.x, e.z - b.z) < .5 + e.r) { b.dead = true; blast(b.x, b.z, 1.35 + .3 * L('ball'), 30 + 26 * L('ball'), 'hair'); break; } } N.balls = N.balls.filter(b => !b.dead);
    N.fa = (N.fa || 0) + w * 3.1; N.fish.length = 0; for (let i = 0; i < (N.fishN || 0); i++) { const a = N.fa + i * 2 * PI / N.fishN, r = 1.75 * (1 + ((p.fat || 1) - 1) * .5), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; N.fish.push([x, z, a]); for (const e of S.foes) if (live(e) && !(e.fc > S.t) && H(e.x - x, e.z - z) < .5 + e.r) { e.fc = S.t + .42; const d = H(e.x - p.x, e.z - p.z) || 1; if (e.guard) e.open = Math.max(e.open, .5); hurt(e, (13 + 4 * L('fish')) * pw(), (e.x - p.x) / d, (e.z - p.z) / d, 6, 'slap'); ev('slap', { x, z }); if (L('flea')) itch(e); } }
    N.kits.forEach((k, i) => { const a = p.face + PI + (i - (N.kits.length - 1) / 2) * .95, tx = p.x + Math.sin(a) * 1.35, tz = p.z + Math.cos(a) * 1.35, q = 1 - Math.exp(-w * 5); const ox = k.x, oz = k.z; k.x += (tx - k.x) * q; k.z += (tz - k.z) * q; k.v = H(k.x - ox, k.z - oz) / (w || 1); k.t -= w; if (k.t <= 0) { let b = null, bd = 9.5; for (const e of S.foes) if (live(e) && !e.hid && !armor(e)) { const d = H(e.x - k.x, e.z - k.z); if (d < bd && sight(k.x, k.z, e.x, e.z)) { bd = d; b = e; } } if (b) { k.t = 1.05; const f = k.f = Math.atan2(b.x + b.vx * bd / 24 - k.x, b.z + b.vz * bd / 24 - k.z); fire({ x: k.x, z: k.z, vx: Math.sin(f) * 24, vz: Math.cos(f) * 24, left: 11, dmg: (15 + N.hp * 3) * pw(), kn: 2.4, mine: true, sub: true, g: 'bounce', hops: L('hops') ? 1 + L('hops') : 0, over: new Set(S.rects.filter(r => !r.tall)) }); ev('toss', { i, x: k.x, z: k.z }); } else k.t = .2; } });
    if (L('meow') && N.phase === 'fight') { N.mt -= w; if (N.mt <= 0) { if (S.foes.some(e => live(e) && H(e.x - p.x, e.z - p.z) < 5.5)) { N.mt = 10 - 2 * L('meow'); ev('yell', { r: 5.2 }); for (const e of S.foes) { const d = H(e.x - p.x, e.z - p.z); if (d < 5.4) { daze(e, 1.1); if (!e.d.big) { e.kx += (e.x - p.x) / (d || 1) * 5; e.kz += (e.z - p.z) / (d || 1) * 5; } } } if (L('zoom')) N.zt = 2.5; } else N.mt = .3; } }
    if (N.zt > 0) N.zt -= dt; const z = N.zt > 0 ? L('zoom') : 0; p.spd = (1 - .035 * L('fat')) * (1 + .15 * z); p.rof = 1 + .17 * z;
    // 波次
    if (N.phase === 'wait') { N.t -= dt; if (N.t <= 0) { if (!o.w && !o.gun0) { o.gun0 = true; N.q.push(guns()); ask(); } else start(); } return; }
    if (N.phase === 'clear') { N.t -= dt; if (N.t <= 0) ask(); return; } if (N.phase !== 'fight') return;
    N.wt += w; N.dt -= w; if (N.left.length && N.dt <= 0 && N.dig.length + N.alive() < N.cap) { const d = N.left.shift(), at = spot(...N0.far); N.dig.push(Object.assign(d, { t: 0, at })); N.dt = N.theme === 'tiny' ? .28 : rr(.4, .85); }
    for (const d of N.dig) { if (!d.t) { d.x = d.at[0]; d.z = d.at[1]; ev('dig', { x: d.x, z: d.z, big: !!C.foes[d.k].big }); } d.t += w; if (d.t >= N0.dig * (C.foes[d.k].big ? 1.6 : 1)) { d.dead = true; out(d); } } N.dig = N.dig.filter(d => !d.dead);
    for (const e of S.foes) if (e.k === 'gold' && live(e)) { e.gt -= w; if (e.gt <= 0) { e.st = 'gone'; ev('away', { e }); ev('gone', { e }); } }
    if (!N.left.length && !N.dig.length && !N.alive()) { N.phase = 'clear'; N.t = 1.25; S.day.eye = 19; const v = Math.round((N0.cash[0] + N0.cash[1] * o.w) * pay()); o.cash += v; S.lob.length = S.wheel.length = 0; S.bul = S.bul.filter(b => b.mine); heal(Math.max((o.w < 4 ? 3 : o.w < 7 ? 2 : 1) + L('lunch'), o.w <= N0.soft.w ? Math.round((p.max - p.lives) * N0.soft.back) : 0)); const dawn = o.w === N0.dawn; if (o.w % N0.every === 0) { const g = guns(); N.q.push(p.guns.filter(q => q.id !== 'tuna').length < 4 && g.ids.length ? g : offer()); } N.q.push(offer()); if (dawn) o.dawn = true; ev('cleared', { w: o.w, v, dawn }); } };

  N.fit(); if (o.st) { const s = o.st; p.lives = Math.min(p.max, s.lives); p.cans = s.cans; p.guns = s.guns.map(g => Object.assign(mk(g.id), { mag: g.mag, res: g.res })); p.cur = Math.min(p.guns.length - 1, s.cur); for (const k in s.stat) S.stat[k] = s.stat[k]; o.T0 = s.T; delete o.st; } return N;
};
})();
