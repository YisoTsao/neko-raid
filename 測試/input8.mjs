// M0：真的點、真的按。教學、失敗重來、結算、貓窩介紹、存檔警告、第一次撤離。node input8.mjs desk|port|land
import { open } from './lib.mjs';
const k = process.argv[2] || 'desk', o = { desk: { w: 1120, h: 630 }, port: { w: 390, h: 780, touch: 1 }, land: { w: 800, h: 370, touch: 1 } }[k];
const { g, errs, close } = await open({ ...o, root: '/home/user/cat', tour: true });
let bad = 0, n = 0;
const T = (s, c, x = '') => { n++; if (!c) bad++; console.log(c ? '✓' : '✗', s, x); };
const ev = (f, a) => g.evaluate(f, a), pr = o.touch ? s => g.tap(s) : s => g.click(s), txt = s => g.textContent(s);
const re = async () => { await g.reload({ waitUntil: 'commit' }); await g.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 60000 }); await ev(() => { GAME.manual = true; GAME.seed = 7; }); };
const st = (s, r) => ev(([s, r]) => { for (let i = 0; i < s * 60; i++) GAME.step(1 / 60, r && i > s * 60 - 2); }, [s, r]);
const tip = () => txt('#tip');
const vis = q => ev(q => { const e = document.querySelector(q); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, q);
const knock = () => ev(() => { const S = GAME.S; S.p.lives = 0; S.state = 'down'; S.ev.push({ t: 'down', dx: 0, dz: 1 }); });
const skip = async () => { if (await vis('#coach')) await pr(await vis('#cx') ? '#cx' : '#cn'); };
try {
  await re(); T('全新的人 $0', await ev(() => GAME.save.money === 0 && GAME.save.runs === 0));
  await pr('#go'); await st(.3); T('教學從移動開始', /移動/.test(await tip()), await tip());
  await ev(() => { const S = GAME.S; S.foes.length = 0; S.p.x += 2; }); await st(.1); T('會走就教開槍', /開槍/.test(await tip()), await tip());
  await ev(() => { GAME.run().shots = 9; GAME.S.gun().mag = 5; }); await st(.1); T('接著教換彈', /換/.test(await tip()) && /亮格/.test(await tip()), await tip());
  if (o.touch) await pr('#br'); else await g.keyboard.press('KeyR'); await st(.1); T('真的換彈', await ev(() => !!GAME.S.p.rel));
  T('再來教飛撲', /飛撲/.test(await tip()), await tip()); if (o.touch) await pr('#bd'); else await g.keyboard.press('Space'); await st(1.2);
  await ev(() => GAME.S.drop(GAME.S.p.x, GAME.S.p.z, { k: 'gun', id: 'smg' })); await st(1.2); await ev(() => { const S = GAME.S, o = S.pick.find(o => o.k === 'gun'); if (o) { o.x = S.p.x; o.z = S.p.z; } }); await st(.2); if (o.touch) await pr('#look .go'); else await g.keyboard.press('KeyE'); await st(.2); T('撿到槍才教換槍', /換槍/.test(await tip()), await tip());
  if (o.touch) await pr('#bq'); else await g.keyboard.press('Digit1'); await st(.1); T('真的換了槍', await ev(() => GAME.S.gun().id === 'pistol'));
  await ev(() => { GAME.run().srch = 1; for (const id of ['bone', 'yarn', 'fish']) GAME.S.drop(GAME.S.p.x, GAME.S.p.z, { k: 'item', id }); }); await st(1.2); T('撿到東西教稀有度', /白、藍、紫、金/.test(await tip()), await tip());
  await st(5); T('教被打昏會掉什麼', /被打昏/.test(await tip()), await tip()); await st(6.2); T('最後教怎麼撤離', /綠/.test(await tip()) && /8 秒/.test(await tip()), await tip());
  const hud = await txt('#val'), v = await ev(() => GAME.S.value()), c = Math.min(40, Math.round(v * .2)); T('局內金額', hud.startsWith('$' + v), hud);
  await ev(() => { GAME.S.by = { how: 'gun', k: 'smg' }; }); await knock(); await st(4);
  T('安慰金算對而且有寫', await ev(() => GAME.save.money) === c && (await txt('#esum')).includes('安慰金$' + c), await txt('#esum'));
  T('局內多少，結算就寫多少', (await txt('#stats')).includes(`身上最多帶到 $${v}`) && (await txt('#ep')).includes('$' + v), await txt('#ep'));
  T('有說是誰、怎麼辦', /連發鼠/.test(await txt('#ewhy')) && /踩/.test(await txt('#ewhy')), await txt('#ewhy')); T('有下一個解鎖', /再撤離 1 次/.test(await txt('#enext')));
  await re(); T('重整後安慰金還在', await ev(() => GAME.save.money) === c);
  await pr('#go'); T('第一次回貓窩有介紹', await vis('#coach') && /玩法/.test(await txt('#ctx')), await txt('#ctx'));
  let q = 0; while (await vis('#coach') && q++ < 14) { const box = await ev(() => { const a = document.querySelector('#coach>div').getBoundingClientRect(), b = document.querySelector('#coach>i').getBoundingClientRect(); return [a.left >= 0, a.right <= innerWidth + 1, a.top >= 0, a.bottom <= innerHeight + 1, b.width > 20]; }); if (box.includes(false)) T('介紹框在畫面裡 ' + q, false, box.join() + (await txt('#ctx'))); await pr('#cn'); }
  T('一個一個介紹完', q >= 3 && q < 13, q); await pr('#t2'); await pr('#t1'); T('看過的不再出現', !await vis('#coach'));
  await pr('#go2'); await ev(() => { GAME.S.foes.length = 0; GAME.S.t = 61; }); await st(.4); T('沒學完的下一趟接著教', await tip() !== '' && !/移動/.test(await tip()), await tip());
  await ev(() => { GAME.S.foes.length = 0; }); await knock(); await st(4); T('沒撤離過可以從頭再學', await vis('#again3')); await g.locator('#again3').scrollIntoViewIfNeeded(); await pr('#again3'); await st(.3);
  T('教學真的重來', /移動/.test(await tip()) && await ev(() => GAME.S.M.map === 'market' && GAME.S.M.startId === 'dock'), await tip()); T('沒錢也走得了，手槍子彈用不完', await ev(() => GAME.mode === 'play' && GAME.S.gun().res === Infinity));
  // 第一次撤離
  const m0 = await ev(() => GAME.save.money); await ev(() => { const S = GAME.S, x = S.M.exits[0]; S.foes.length = 0; S.p.bag.push('bell', 'fish'); S.p.x = x.x; S.p.z = x.z; S.exit = { x, t: 7.8, w: 9 }; }); await st(5);
  const v2 = await ev(() => GAME.S.value()); T('第一次撤離有慶祝', await vis('#efst') && (await txt('#efst')).includes('魚乾')); T('撤離入帳正確', await ev(() => GAME.save.money) === m0 + v2 && (await txt('#esum')).includes('這趟一共$' + v2), await txt('#esum')); T('最好的一趟', (await txt('#stats')).includes('最好的一趟 $' + v2));
  await re(); T('重整金額一致', await ev(() => GAME.save.money) === m0 + v2); await pr('#go'); T('新出現的東西才介紹', await vis('#coach') && !/玩法/.test(await txt('#ctx')), await txt('#ctx')); await skip(); T('可以一次關掉', !await vis('#coach'));
  // 買東西、半路重整退錢
  await ev(() => { GAME.save.money = 600; GAME.store(); GAME.prep(); }); await skip(); const b = g.locator('#shop button').first(); await b.scrollIntoViewIfNeeded(); const price = await ev(() => +document.querySelector('#shop button b').textContent.slice(1)); if (o.touch) await b.tap(); else await b.click();
  await pr('#go2'); await st(.3); T('買東西扣對錢', await ev(() => GAME.save.money) === 600 - price && await ev(() => GAME.S.p.guns.length === 2), price); await re(); T('半路重整，裝備的錢退回來', await ev(() => GAME.save.money) === 600 && (await txt('#sv')).includes('退還'), await txt('#sv')); await pr('#sv button'); T('看過就收起來', !await vis('#sv')); await re(); T('只退一次', await ev(() => GAME.save.money) === 600 && !await vis('#sv'));
  // 升級扣款
  await pr('#go'); await skip(); await pr('#t2'); const up = g.locator('#ups .up button:not([disabled])').first(); await up.scrollIntoViewIfNeeded(); const pu = await ev(() => +document.querySelector('#ups .up button:not([disabled])').textContent.slice(1)); if (o.touch) await up.tap(); else await up.click(); T('升級扣對錢', await ev(() => GAME.save.money) === 600 - pu, pu); await re(); T('升級後重整一致', await ev(() => GAME.save.money) === 600 - pu);
  // 存不進去
  await ev(() => { window.oldSet = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('quota'); }; document.getElementById('snd').click(); }); T('存不進去看得到警告', await vis('#sv') && (await txt('#sv')).includes('再試一次'), await txt('#sv')); await pr('#sv button'); T('還是存不了就繼續警告', await vis('#sv') && (await txt('#sv')).includes('再試一次'));
  await ev(() => { Storage.prototype.setItem = window.oldSet; }); await pr('#sv button'); T('修好之後按再試一次就存好', (await txt('#sv')).includes('存好了') && await ev(() => !GAME.SV.dirty()));
  // 暫停看圖例、重看教學
  await pr('#go'); await skip(); await pr('#go2'); await st(.5, true); T('安全時間有倒數', await ev(() => GAME.S.safe > 4)); await pr('#pz'); T('暫停看得到圖例', await vis('#lg') && await ev(() => document.querySelectorAll('#lg li').length === 6)); await pr('#quit'); await pr('#go'); await skip(); await pr('#relearn'); await st(.3); T('貓窩可以重看教學', /移動/.test(await tip()), await tip());
  // 紅圈
  const ring = await ev(() => { const S = GAME.S; S.foes.length = 0; S.lob.push({ x0: S.p.x, z0: S.p.z, x: S.p.x + 3, z: S.p.z, t: 0, T: .95, r: 1.75 }); GAME.step(1 / 60); const early = GAME.F.warns().length; for (let i = 0; i < 40; i++) GAME.step(1 / 60); const w = GAME.F.warns(); return [early, w.length, w[0] && w[0].r]; }); T('先是淡白圈，快炸才變紅，大小等於真的範圍 1.85', ring[0] === 0 && ring[1] === 1 && Math.abs(ring[2] - 1.85) < .001, ring.join());
} catch (e) { bad++; console.log('ERR', e.message.slice(0, 700)); }
console.log(k, `M0 通過 ${n - bad}，沒過 ${bad}`, errs.filter(e => !/deprecated|ReadPixels|ERR_|Failed to load/.test(e)).slice(0, 4)); await close();
