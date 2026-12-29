// 存檔：讀不到、存不進、壞掉都不會悄悄歸零。每次寫完都讀回來對一次，另外留一份備份
// 主檔 neko-raid-1（跟第一版到第八版同一格，舊進度直接接得上）、備份 -bak、讀不懂的原封不動留在 -bad
(() => {
'use strict';
const VER = 2, isO = o => o && typeof o === 'object' && !Array.isArray(o), copy = o => JSON.parse(JSON.stringify(o)), num = v => typeof v === 'number' && isFinite(v) && v >= 0;
// 兩個分頁同時玩：從上次對過的樣子算起，各自加了多少都算進去
const MAX = { best: 1, w: 1, dawn: 1, hp: 1 }, WHOLE = { nx: 1, trip: 1, px: 1, load: 1, lock: 1 }; const merge = (b, a, d, k, hot) => { if (a === undefined) return b === undefined ? d : undefined; if (d === undefined) return JSON.stringify(a) === JSON.stringify(b) ? undefined : a; if (typeof a === 'number' && typeof d === 'number') return MAX[k] || hot ? Math.max(a, d) : k === 'hero' ? (a === b ? d : a) : Math.max(0, d + a - (num(b) ? b : 0)); if (isO(a) && isO(d) && !WHOLE[k]) { const r = {}; for (const q of new Set([...Object.keys(d), ...Object.keys(a)])) { const v = merge(isO(b) ? b[q] : undefined, a[q], d[q], q, k === 'hot'); if (v !== undefined) r[q] = v; } return r; } return JSON.stringify(a) === JSON.stringify(b) ? d : a; };
window.SAVE = (KEY, def, fix, box) => {
  const ls = box || (() => window.localStorage), BAK = KEY + '-bak', BAD = KEY + '-bad', OLD = KEY + '-old', get = k => ls().getItem(k), put = (k, v) => { try { ls().setItem(k, v); return true; } catch (e) { return false; } };
  // 讀不懂、或錢和次數不是正常數字，就算壞掉（空的不算）
  const parse = s => { if (s === null || s === undefined) return null; try { const o = JSON.parse(s); if (!isO(o)) return undefined; for (const k of ['money', 'runs', 'outs', 'best']) if (k in o && !num(o[k])) return undefined; return o; } catch (e) { return undefined; } };
  const V = { ver: VER, state: 'ok', note: '', data: {}, other: null, on: () => { } }; let base = {}, locked = false, dirty = false; const D = V.data;
  const fill = o => { for (const k in D) delete D[k]; Object.assign(D, copy(def), copy(o || {})); fix(D); D.ver = Math.max(VER, D.ver || 0); D.rev = D.rev || 0; }, say = (s, n) => { V.state = s; if (n !== undefined) V.note = n; V.on(V); };
  const open = () => { let raw, bak = null; try { raw = get(KEY); try { bak = get(BAK); } catch (e) { /* 沒有備份 */ } } catch (e) { fill(null); base = copy(D); locked = true; V.state = 'read'; return; }
    const a = parse(raw), b = parse(bak); if (a) { fill(a); if (a.ver > VER) put(KEY + '-v' + a.ver, raw); } else if (b) { fill(b); V.note = 'bak'; } else fill(null); if (a === undefined) { put(BAD, raw); if (!b) V.note = 'bad'; } base = copy(a || b || D); };
  V.store = () => { if (locked) { let raw; try { raw = get(KEY); } catch (e) { dirty = true; say('read'); return false; } const o = parse(raw); if (o && (o.runs || o.money || o.outs)) { V.other = o; dirty = true; say('choose'); return false; } if (o === undefined) put(BAD, raw); locked = false; }
    let s = ''; try { const now = parse(get(KEY)); if (now && (now.rev || 0) > (base.rev || 0)) fill(merge(base, copy(D), now)); D.rev = Math.max(D.rev || 0, (now && now.rev) || 0) + 1; s = JSON.stringify(D); ls().setItem(KEY, s); if (get(KEY) !== s) throw 0; } catch (e) { dirty = true; say('write'); return false; }
    put(BAK, s); base = JSON.parse(s); dirty = false; if (V.state !== 'ok') say('ok'); return true; };
  // 別的分頁剛存過：把新的進度拿過來
  V.pull = () => { if (locked) return false; try { const now = parse(get(KEY)); if (!now || (now.rev || 0) <= (base.rev || 0)) return false; fill(merge(base, copy(D), now)); base = copy(now); return true; } catch (e) { return false; } };
  V.retry = () => V.store(); V.dirty = () => dirty; V.ack = () => { V.note = ''; V.on(V); };
  // 讀不到的時候先玩了一下，後來又讀到以前的：兩份都給你挑，沒挑的那份留著
  V.choose = old => { const o = V.other; if (!o) return; put(OLD, JSON.stringify(old ? D : o)); if (old) { fill(o); base = copy(o); } else { base = copy(D); base.rev = o.rev || 0; D.rev = base.rev; } V.other = null; locked = false; V.store(); };
  open(); return V; };
window.SAVE.merge = merge;
})();
