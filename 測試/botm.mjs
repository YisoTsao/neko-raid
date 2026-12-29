import { KS } from './bots.mjs';
const H = Math.hypot;
export { KS };
KS.真人步調 = { aim: .42, react: .6, dash: .05, hot: .2, move: true, human: 1.6, pace: .8 }; KS.新手步調 = { aim: .6, react: .85, dash: .015, hot: 0, move: true, human: 2.2, pace: .72 };
// 新魚市場的代打。k 是反應和準度，w 是走法：out 只在外圍、deep 直接去深處、mix 一路搜進去
export const botm = (S, k, m, w) => {
  const p = S.p, I = { mx: 0, mz: 0, ax: p.x, az: p.z + 1 }, T = S.t, g = S.gun();
  m.n = (m.n || 0) + 1;
  const Z = z => S.M.zones[z].lv, eye = Math.min(k.eye || 13, S.day.eye + 1);
  const F = S.foes.filter(e => e.st === 'fight' && !e.nap && !e.hid && H(e.x - p.x, e.z - p.z) < (e.k === 'snipe' ? 20 : eye) && S.sight(p.x, p.z, e.x, e.z) && !(e.k === 'dog' && e.sub === 'eat')).sort((a, b) => H(a.x - p.x, a.z - p.z) - H(b.x - p.x, b.z - p.z));
  let e = F.find(q => q.up && q.k !== 'shield') || F[0];
  if (e && H(e.x - p.x, e.z - p.z) > g.d.range) e = null;
  if (e && m.e !== e) { m.e = e; m.er = T + k.react; }
  if (!e) m.e = null;
  const full = S.m1.used() >= p.slots - 1, v = S.value(), good = v >= (w.v || 520) && full, low = p.lives <= 3 && p.cans === 0;
  if (good || low || T > (w.T || 380) || T > S.late - 3 || w.stop && w.stop(S)) m.go = true;
  const want = b => { const lv = Z(b.zone); if (b.zone === 'sewer') return w.k !== 'deep'; if (w.k === 'out') return lv <= 2; if (w.k === 'deep') return lv >= 3 || b.gun; return true; };
  let goal;
  if (m.go) {
    if (!m.x || !m.x.on) m.x = S.M.exits.map(x => ({ x, d: H(x.x - p.x, x.z - p.z) + Math.max(0, x.at - T) * 4 })).sort((a, b) => a.d - b.d)[0].x;
    goal = [m.x.x, m.x.z];
  } else {
    m.bad = m.bad || new Set();
    if (!m.b || m.b.open || m.bt < T) {
      const sc = b => H(b.x - p.x, b.z - p.z) - (w.k === 'mix' ? Z(b.zone) * 5 : 0);
      m.b = S.boxes.filter(b => !b.open && want(b) && !m.bad.has(b)).sort((a, b) => sc(a) - sc(b))[0];
      m.bt = T + 25;
      if (m.b && m.pb === m.b) m.bad.add(m.b);
      m.pb = m.b;
    }
    goal = m.b && [m.b.x, m.b.z];
    if (!goal) m.go = true;
    if (S.cage && !S.cage.open && w.kit) goal = [S.cage.x, S.cage.z];
  }
  if (goal && (m.n % 24 === 1 || !m.path || m.g0 !== goal[0])) { m.path = S.cpath(p.x, p.z, ...goal); m.pi = 0; m.g0 = goal[0]; if (!m.path && !m.go && m.b) { (m.bad = m.bad || new Set()).add(m.b); m.b = null; } }
  const walk = s => { if (!m.path) return; const q = m.path[m.pi]; if (!q) return; const d = H(q[0] - p.x, q[1] - p.z); if (d < .3) { m.pi++; return; } I.mx = (q[0] - p.x) / d * s; I.mz = (q[1] - p.z) / d * s; };
  const o = S.offer;
  // 真人步調：換目標、看到要不要換、打完一場，都會停下來看一下
  if (k.human && !e && !S.exit) { const key = (m.b && m.b.x) + '|' + (o ? o.id : '') + '|' + S.stat.ko; if (key !== m.key) { m.key = key; m.look = T + k.human * (.5 + Math.random()); } if (T < m.look && !p.find) { if (g.mag < g.d.mag * .5 && !p.rel) I.reload = true; I.ax = p.x + Math.sin(T * 2) * 5; I.az = p.z + Math.cos(T * 2) * 5; return I; } }
  if (o && (o.t !== 'gun' ? o.ok : !o.out)) I.act = true;
  if (e) {
    const d = H(e.x - p.x, e.z - p.z);
    m.wob = (m.wob || 0) * .93 + (Math.random() - .5) * k.aim * .4;
    const a = Math.atan2(e.x - p.x, e.z - p.z) + m.wob;
    I.ax = p.x + Math.sin(a) * d; I.az = p.z + Math.cos(a) * d;
    if (T > m.er) I.fire = true;
    const sd = Math.sin(T * 1.7) > 0 ? 1 : -1, near = d < 5 ? .6 : d > 8 ? -.5 : 0;
    I.mx = Math.cos(a) * sd * .9 - Math.sin(a) * near; I.mz = -Math.sin(a) * sd * .9 - Math.cos(a) * near;
    if (S.exit) { I.mx = (S.exit.x.x - p.x) * .8 + I.mx * .3; I.mz = (S.exit.x.z - p.z) * .8 + I.mz * .3; }
    if (k.dash && p.pc > 0 && !p.air) {
      const b = S.bul.find(q => !q.mine && H(q.x - p.x, q.z - p.z) < 3.2 && ((p.x - q.x) * q.vx + (p.z - q.z) * q.vz) > 0);
      if (b && Math.random() < k.dash) { I.dash = true; if (d < 5.2 && d > 3) { I.mx = Math.sin(a); I.mz = Math.cos(a); } }
      if (e.stun <= 0 && (!e.up || e.k === 'shield') && d < 5 && Math.random() < k.dash * .05) { I.dash = true; I.mx = Math.sin(a); I.mz = Math.cos(a); }
      if (e.k === 'snipe' && e.sub === 'aim' && e.t < .3 && Math.random() < k.dash * .3) I.dash = true;
    }
  } else {
    if (p.find) { I.ax = p.find.x; I.az = p.find.z; } else { walk(k.pace || 1); I.ax = p.x + I.mx * 5; I.az = p.z + I.mz * 5; }
    if (S.exit) I.mx = I.mz = 0;
    if (g.mag < g.d.mag * .5 && !p.rel) I.reload = true;
    if (p.lives <= p.max - 4 && !p.heal) I.heal = true;
  }
  if (p.rel && k.hot && !m.rt && p.rel.t / p.rel.T > .55) { m.rt = true; if (Math.random() < k.hot) I.reload = true; }
  if (!p.rel) m.rt = false;
  if (p.lives <= 3 && p.cans && !p.heal && (!e || H(e.x - p.x, e.z - p.z) > 6)) I.heal = true;
  return I;
};
export const playm = (k, seed, O = {}, w = { k: 'mix' }, cb) => {
  const S = SIM(Object.assign({ seed, map: 'market', hero: 1 }, O)), m = {}, ec = {};
  let t = 0;
  while (S.state === 'play' && t < 720) { S.step(botm(S, k, m, w), 1 / 60); t += 1 / 60; if (cb) cb(S, t); for (const e of S.ev) ec[e.t] = (ec[e.t] || 0) + 1; S.ev.length = 0; }
  return { S, t, ec };
};
if (process.argv[1].endsWith('botm.mjs')) {
  const N = +process.argv[2] || 12, who = (process.argv[3] || '高手,普通,新手').split(','), ws = (process.argv[4] || 'out,mix,deep').split(','), day = process.argv[5] || 'plain', LV = +(process.argv[6] || 0), up = {};
  for (const k in CFG.ups) up[k] = LV;
  for (const n of who) for (const q of ws) {
    let win = 0, v = 0, ko = 0, h = 0, mc = 0, st = 0;
    const T = [], E = {}, by = {}, zd = {};
    for (let i = 0; i < N; i++) {
      const t0 = performance.now(), { S, t, ec } = playm(KS[n], 900 + i * 71, { day: day === 'first' ? 'plain' : day, up, lvl: +(process.env.LVL || 7), start: ['dock', 'drain', 'north'][i % 3], first: day === 'first' }, { k: q, v: +(process.env.V || 520), T: +(process.env.TT || 380) }, s => { mc = Math.max(mc, s.m1.chasers()); });
      st += (performance.now() - t0) / t / 60; T.push(t);
      if (S.state === 'out') { win++; v += S.value(); } else { const b = S.by && S.by.k; by[b] = (by[b] || 0) + 1; zd[S.zone] = (zd[S.zone] || 0) + 1; }
      ko += S.stat.ko; h += S.stat.hurt;
      for (const x in ec) E[x] = (E[x] || 0) + ec[x];
    }
    T.sort((a, b) => a - b);
    const a = x => ((E[x] || 0) / N).toFixed(1);
    console.log(n, q.padEnd(4), day, `撤離 ${win}/${N}`, `中位 ${T[N >> 1].toFixed(0)}s (${T[0].toFixed(0)}-${T[N - 1].toFixed(0)})`, `$${win ? (v / win).toFixed(0) : 0}`, `打倒 ${(ko / N).toFixed(0)} 挨 ${(h / N).toFixed(1)}`, `同時追 ${mc}`, `叼魚 ${a('steal')} 吠 ${a('bark')} 煙 ${a('smog')} 換 ${a('trade')} 換槍 ${a('gunswap')} 翻 ${a('opened')} 等 ${a('warn')}`, JSON.stringify(by), JSON.stringify(zd), `${(st / N).toFixed(3)}ms`);
  }
}
