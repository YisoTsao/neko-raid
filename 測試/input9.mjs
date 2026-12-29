// M1：真的按鍵、真的點。node input9.mjs desk|port|land
import { open } from './lib.mjs';
const k = process.argv[2] || 'desk', o = { desk: { w: 1120, h: 630 }, port: { w: 390, h: 780, touch: 1 }, land: { w: 800, h: 370, touch: 1 } }[k];
const { g, errs, close } = await open({ ...o, root: '/home/user/cat' });
let bad = 0, n = 0; const T = (s, c, x = '') => { n++; if (!c) bad++; console.log(c ? '✓' : '✗', s, c ? '' : x); };
const ev = (f, a) => g.evaluate(f, a), txt = s => g.textContent(s), st = s => ev(s => { for (let i = 0; i < s * 60; i++) GAME.step(1 / 60, i > s * 60 - 2); }, s);
const vis = q => ev(q => { const e = document.querySelector(q); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, q);
const go = async (sv = {}) => { await ev(sv => { GAME.manual = true; GAME.seed = 7; Object.assign(GAME.save, { runs: 6, outs: 6, map: 'market', play: 'raid', taught: 9 }, sv); GAME.opt = null; GAME.prep(); }, sv); };
const pin = (x, z) => ev(([x, z]) => { const S = GAME.S; S.foes.length = 0; S.safe = 0; S.p.x = x; S.p.z = z; S.rects.forEach(r => { if (Math.hypot(r.cx - x, r.cz - z) < 7) r.gone = true; }); S.boxes.forEach(b => { if (Math.hypot(b.x - x, b.z - z) < 7) b.open = true, b.left = b.left || []; }); }, [x, z]);
try {
  await go(); o.touch ? await g.tap('#go2') : await g.click('#go2'); await st(.5); T('從貓窩按出發，進到新的魚市場', await ev(() => GAME.S.m1 && GAME.S.M.W === 84)); T('小地圖看得到', await vis('#mini')); T('撤離點寫幾點開', /開）/.test(await txt('#intro')), await txt('#intro'));
  await pin(46, 32);
  await ev(() => { const S = GAME.S; S.p.guns.length = 1; S.p.guns.push({ id: 'smg', d: CFG.guns.smg, mag: 7, res: 20 }, { id: 'shotgun', d: CFG.guns.shotgun, mag: 3, res: 9 }); S.p.cur = 1; S.pick.push({ k: 'gun', id: 'laser', x: 46.4, z: 32, y: 0, vx: 0, vz: 0, vy: 0, t: 1 }); }); await st(.2);
  T('走到槍旁邊會問', /換成/.test(await txt('#look')) && await vis('#look'), await txt('#look')); T('還沒換', await ev(() => GAME.S.gun().id === 'smg'));
  o.touch ? await g.tap('#look .go') : await g.keyboard.press('KeyE'); await st(.1); T('按了才換', await ev(() => GAME.S.gun().id === 'laser'), await ev(() => GAME.S.gun().id));
  await ev(() => { const S = GAME.S, B = S.p.bag; S.pick.length = 0; B.length = 0; B.push('mack'); while (S.m1.used() < S.p.slots) B.push('can0'); S.pick.push({ k: 'item', id: 'gem', x: S.p.x, z: S.p.z, y: 0, vx: 0, vz: 0, vy: 0, t: 1 }); }); await st(.2); T('背包滿了會問要不要換', /換/.test(await txt('#look')) && /貓眼石/.test(await txt('#look')), await txt('#look'));
  o.touch ? await g.tap('#look .go') : await g.keyboard.press('KeyE'); await st(.1); T('換到貓眼石，丟掉最便宜的', await ev(() => GAME.S.p.bag.includes('gem') && GAME.S.p.bag.includes('mack')));
  if (o.touch) await ev(() => { const S = GAME.S, e = S.spawn('dog', S.p.x + 6, S.p.z); e.st = 'fight'; e.sub = 'chase'; e.last = [S.p.x, S.p.z]; e.stun = 3; }); await st(.1);
  if (o.touch) { T('狗來了才有丟魚按鈕', await vis('#bf')); await g.tap('#bf'); } else await g.keyboard.press('KeyG'); await st(.1); T('丟出一條魚', await ev(() => !GAME.S.p.bag.includes('mack')));
  o.touch ? await g.tap('#bw') : await g.keyboard.press('KeyC'); await st(.1); T('鬍鬚感應', await ev(() => !!GAME.S.sense && GAME.S.p.wh > 18));
  const u0 = await ev(() => GAME.S.p.bag.length), t0 = await ev(() => GAME.S.t); o.touch ? await g.tap('#val u') : await g.keyboard.press('KeyB'); T('打開背包', await vis('#bagp')); await ev(() => { GAME.manual = false; }); await g.waitForTimeout(600); T('整理的時候遊戲停住', await ev(t => { const r = GAME.S.t; GAME.manual = true; return r === t; }, t0));
  await (o.touch ? g.tap('#bagl button') : g.click('#bagl button')); T('點一下就丟掉', await ev(() => GAME.S.p.bag.length) === u0 - 1, u0 + ' ' + await ev(() => GAME.S.p.bag.join() + ' ' + GAME.held + ' ' + document.getElementById('bagp').hidden)); o.touch ? await g.tap('#bagx') : await g.keyboard.press('KeyB'); T('收好就繼續', !(await vis('#bagp'))); await st(.2); T('時間繼續走', await ev(t => GAME.S.t > t, t0));
  o.touch ? await g.tap('#mini') : await g.keyboard.press('KeyM'); T('打開大地圖', await vis('#mapp')); await g.waitForTimeout(420); await (o.touch ? g.tap('#mapx') : g.click('#mapx')); await 0; T('關掉大地圖', !(await vis('#mapp')));
  if (!o.touch) { await ev(() => { GAME.S.pick.length = 0; GAME.S.p.bag.length = 0; }); const b = await g.locator('#bag').boundingBox(); await g.mouse.move(b.x + 40, b.y + 20); await g.mouse.down(); await st(.2); await g.mouse.up(); T('電腦上對著背包那邊開槍不會跳出背包', !(await vis('#bagp')) && await ev(() => GAME.S.stat.shots > 0)); }
  await (o.touch ? g.tap('#pz') : g.click('#pz')); await (o.touch ? g.tap('#fx1') : g.click('#fx1')); T('震動可以關', await ev(() => GAME.save.fx.shake === 0) && await g.getAttribute('#fx1', 'aria-pressed') === 'false'); await (o.touch ? g.tap('#fx2') : g.click('#fx2')); T('紅邊可以關', await ev(() => GAME.save.fx.red === 0)); await (o.touch ? g.tap('#fx1') : g.click('#fx1')); await (o.touch ? g.tap('#fx2') : g.click('#fx2')); T('也可以再打開', await ev(() => GAME.save.fx.red && GAME.save.fx.shake)); await (o.touch ? g.tap('#res2') : g.click('#res2'));
  // 翻箱子
  await ev(() => { const S = GAME.S; S.pick.length = 0; S.p.bag.length = 0; S.foes.length = 0; const b = S.boxes.find(b => !b.open && b.k === 'safe') || S.boxes.find(b => !b.open); for (let a = 0; a < 6.3; a += .1) for (const d of [.9, 1.2, 1.5]) { const x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d; if (S.free(x, z)) { S.p.x = x; S.p.z = z; window.BB = b; return; } } }); await st(.6); await ev(() => { GAME.S.foes.length = 0; }); await st(.4); T('箱子面板有問號', /？/.test(await txt('#look')), await txt('#look')); await ev(() => { GAME.S.foes.length = 0; }); await st(4); T('翻完', await ev(() => BB.open));
  // 撤離
  await ev(() => { const S = GAME.S, e = S.M.exits[0]; S.foes.length = 0; S.p.bag.push('gem'); S.t = e.at - .2; S.p.x = e.x; S.p.z = e.z; S.p.lives = 9; }); for (let i = 0; i < 10; i++) { await ev(() => { GAME.S.foes.length = 0; GAME.S.p.lives = 9; }); await st(1); } await st(4); T('撤離成功，看到結算', await ev(() => GAME.mode === 'end') && /撤離|回來|成功|回家/.test(await txt('#eh')), await txt('#eh'));
  // 其他地圖照舊
  await go({ map: 'factory' }); await ev(() => GAME.begin()); await st(.5); T('起司工廠沒有小地圖和新按鈕', !(await vis('#mini')) && !(await ev(() => document.body.classList.contains('m1')))); await ev(() => GAME.beginNight()); await st(.5); T('鬧到天亮照舊', await ev(() => GAME.S.night && GAME.S.M.W === 48 && !GAME.S.m1));
  // 第一次玩
  await go({ runs: 0, outs: 0, les: {}, seen: {} }); await ev(() => { GAME.save.runs = 0; GAME.begin(); }); await st(.3); T('第一次玩：撤離點都開著、有教學', await ev(() => GAME.S.M.exits.every(e => e.on)) && /移動/.test(await txt('#tip')), await txt('#tip'));
} catch (e) { bad++; console.log('ERR', e.message.slice(0, 600)); }
const er = errs.filter(e => !/deprecated|ReadPixels/.test(e)); T('沒有錯誤訊息', !er.length, er.slice(0, 4)); console.log(k, n - bad, '/', n); await close();
