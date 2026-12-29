// 常調的數字都在這裡。改完存檔、重新整理就生效
(() => {
'use strict';
// 沒有載入 i18n.js 的時候（例如只跑規則測試），中文照原樣出來
if (!window._t) { window._t = (s, ...v) => typeof s === 'string' ? s.replace(/#\d$/, '') : s.reduce((a, q, i) => a + v[i - 1] + q); window._live = o => o; }
window.CFG = {
  // ===== 主角：只改這一行就能換貓。0 灰叔、1 阿橘、2 小黑、3 小花、4 藍灰貓、5 阿虎（後三隻住在貓窩，還不能出門） =====
  HERO: 1,
  heroNames: ['灰叔', '阿橘', '小黑', '小花', '藍灰貓', '阿虎'], heroPick: [1, 2, 0],

  // ===== 每隻貓的打法。阿橘是標準，其他兩隻只寫跟牠不一樣的地方 =====
  // life 多幾條命、run 跑多快、jump 飛撲多快、charge 多幾次飛撲、regen 恢復要幾倍時間、slow 飛撲時世界多慢、din 開槍多吵、stomp 踩人多痛、stun 踩暈多久
  cats: {
    0: { t: '落地像大石頭', good: '多 3 條命，落地會震暈老鼠、壓爛木箱', bad: '跑得慢，只能飛撲 1 次，很大聲', life: 3, run: .89, jump: .84, charge: -1, regen: 1.15, slow: .45, slam: { r: 2.7, dmg: 40, stun: 1.35, din: 15, noise: 12 } },
    1: { t: '什麼都會', good: '飛撲時間變慢，踩老鼠會踩暈', bad: '沒有特別弱的地方' },
    2: { t: '來無影去無蹤', good: '飛撲留下紙板替身騙老鼠，偷襲更痛，槍聲小', bad: '少 3 條命，踩得比較輕', life: -3, run: 1.08, jump: 1.2, din: .5, noise: .6, stomp: .75, stun: .4, veil: { T: 2, hp: 5, amb: .45, x: 1.9, save: 1.6, sub: 9 } } },

  player: { speed: 5.3, fireSpeed: 4.1, lives: 9, iframe: .45, bag: 8, healT: .9, heal: 4 },
  // 被打昏的時候說是誰、下次怎麼辦
  why: {
    gun: '躲在箱子後面，等牠射完再探頭打', smg: '牠一次射很多發，飛撲過去踩牠最快', shield: '正面打不動，繞到背後或飛撲踩牠', cheese: '地上亮白圈就快走開，變紅就要炸了', skate: '牠蹲下來就是要衝了，往旁邊閃，讓牠撞牆',
    snipe: '看到紅線就往旁邊閃，或躲到貨櫃後面。靠近牠就沒轍了', glue: '被黏住就飛撲掙脫，看到白圈先走開', turret: '砲台會左右看，趁牠轉頭從上面踩下去', bell: '先打鬧鐘鼠，不然會越來越多隻', boss: '牠射完槍會過熱，那時候再靠近打', chef: '先躲滾過來的起司和白圈，牠喘氣時再打', dozer: '地上變紅就飛撲跳開，牠睡著再打',
    mirror: '正面的子彈會彈回來，繞到背後打', daji: '兩隻要一起打倒，先離牠們遠一點', xiaoji: '兩隻要一起打倒，先離牠們遠一點', ghost: '看腳印找牠，牠現身才打得到', cart: '騙牠撞牆，翻車了再打', boxy: '轉身背對牠，牠探頭再打', king: '戴金色皇冠的才是真的，躲開牠滾過來',
    wheel: ['滾動的大起司', '飛撲跳過去，或開槍打碎它'], steam: ['蒸氣孔', '聽到嘶聲、孔變紅就離開'], soda: ['爆開的汽水桶', '打汽水桶之前先站遠一點'], bomb: ['老鼠掉的炸彈', '打倒老鼠之後，離牠遠一點'], self: ['自己的鮪魚砲', '鮪魚砲要離遠一點才開'] },
  safe: 5,                                     // 出生安全：剛進門幾秒內不會被打到
  comfort: { rate: .2, max: 40 },              // 安慰金：被打昏時，丟掉的東西值多少，賠幾成、最多幾塊
  // 飛撲：半空中打不到貓，而且時間變慢
  pounce: { charges: 2, regen: 2.1, T: .46, speed: 10.6, worldSlow: .26, selfSlow: .74, airDmg: 1.5, stomp: 48, stun: 1.35, hitR: 1.05 },
  // 換彈：亮格的起點和終點（整條是 1），按中就立刻換好，而且下一匣更痛
  reload: { a: .46, b: .68, hot: 1.35, miss: .35 },

  guns: {
    pistol:  { name: '隨身手槍', dmg: 27, rof: 5.6, mag: 12, rel: 1.15, spread: .018, bloom: .04, max: .2, speed: 46, range: 17, n: 1, knock: 3.2, kick: .55, noise: 11, din: 4.5, res: Infinity },
    smg:     { name: '嗒嗒衝鋒槍', dmg: 14, rof: 13.5, mag: 32, rel: 1.45, spread: .035, bloom: .017, max: .19, speed: 48, range: 15, n: 1, knock: 1.7, kick: .34, noise: 13, din: 2.4, res: 96, box: 48, price: 180 },
    shotgun: { name: '大聲公散彈槍', dmg: 15, rof: 1.45, mag: 6, rel: 1.75, spread: .16, bloom: .05, max: .26, speed: 40, range: 9.5, n: 9, knock: 3.4, kick: 1.25, noise: 15, din: 10, res: 18, box: 12, price: 180 },
    bounce:  { name: '毛線彈跳槍', dmg: 34, rof: 3.4, mag: 9, rel: 1.4, spread: .012, bloom: .03, max: .12, speed: 25, range: 26, n: 1, knock: 4, kick: .6, noise: 11, din: 5, res: 27, box: 14, price: 200, hops: 3 },
    laser:   { name: '逗貓雷射', dmg: 96, rof: 1.25, mag: 5, rel: 1.7, spread: 0, bloom: .05, max: .06, speed: 90, range: 24, n: 1, knock: 5, kick: 1, noise: 12, din: 7, res: 15, box: 8, price: 260, pierce: true },
    tuna:    { name: '鮪魚砲', dmg: 130, rof: 1, mag: 1, rel: 1.5, spread: 0, bloom: 0, max: .02, speed: 17, range: 15, n: 1, knock: 9, kick: 1.6, noise: 17, din: 30, res: 5, box: 3, boom: 2.9 },
    hush:    { name: '枕頭槍', dmg: 62, rof: 1.9, mag: 7, rel: 1.5, spread: .008, bloom: .05, max: .08, speed: 44, range: 20, n: 1, knock: 3, kick: .4, noise: 0, din: 0, res: 21, box: 10, price: 240 },
  },
  foes: {
    gun:    { name: '手槍鼠', hp: 62, speed: 3.5, r: .42, burst: 3, gap: .15, aim: .5, rest: 1.05, bspeed: 15.5, spread: .075, mag: 9, rel: 2 },
    smg:    { name: '連發鼠', hp: 74, speed: 3.7, r: .42, burst: 7, gap: .085, aim: .55, rest: 1.3, bspeed: 15.5, spread: .13, mag: 21, rel: 2.3 },
    shield: { name: '鍋蓋鼠', hp: 88, speed: 2.9, r: .48, aim: .42, rest: 1.1, turn: 2.3, guard: 95 },
    cheese: { name: '起司鼠', hp: 52, speed: 3.6, r: .42, aim: .6, rest: 2.5, boom: 1.75 },
    skate:  { name: '滑板鼠', hp: 66, speed: 4.6, r: .42, aim: .6, rest: 1.1, dash: 12.5, dashT: .95 },
    glue:   { name: '黏膠鼠', hp: 58, speed: 3.4, r: .42, aim: .65, rest: 2.6, boom: 1.35 },
    turret: { name: '自動砲台', hp: 120, speed: 0, r: .5, burst: 9, gap: .11, aim: .75, rest: 1.5, bspeed: 14.5, spread: .09, turn: 1.7, fixed: true },
    snipe:  { name: '狙擊鼠', hp: 50, speed: 3.2, r: .42, aim: 1.5, rest: 2.4, bspeed: 34, spread: .004, eye: 25, look: 19 },
    dog:    { name: '巡邏犬', hp: 170, speed: 4.75, r: .46, dog: true },
    chef:   { name: '起司大廚', big: true, hp: 760, speed: 2, r: .85, aim: .9, rest: 2.7, turn: 2.2 },
    bell:   { name: '鬧鐘鼠', hp: 44, speed: 4.1, r: .42, aim: .6, rest: 2.4, boom: 1.6 },
    dozer:  { name: '打呼大王', big: true, hp: 820, speed: 2.1, r: .85, aim: .75, rest: 3.2, turn: 2.4, bspeed: 9.5, spread: .02 },
    // 通緝要犯
    walker: { name: '夢遊鼠', vip: true, hp: 300, speed: 2.5, r: .42 },
    boxy:   { name: '紙箱鼠', vip: true, hp: 480, speed: 4.3, r: .5, aim: .6, rest: .8, bspeed: 14, spread: .05 },
    mirror: { name: '鏡子鼠', vip: true, hp: 620, speed: 3.3, r: .5, aim: .7, rest: 1.6, turn: 2.3, bspeed: 14, spread: .05 },
    daji:   { name: '大吉', vip: true, hp: 400, speed: 3.9, r: .45, burst: 9, gap: .085, aim: .55, rest: .9, bspeed: 15.5, spread: .1, mag: 27, rel: 1.6 },
    xiaoji: { name: '小吉', vip: true, hp: 400, speed: 3.9, r: .45, burst: 4, gap: .16, aim: .45, rest: .7, bspeed: 17, spread: .05, mag: 16, rel: 1.6 },
    ghost:  { name: '影子鼠', vip: true, hp: 520, speed: 4.4, r: .42, aim: .75, rest: 1.1, bspeed: 14.5, spread: .04 },
    cart:   { name: '鐵頭', vip: true, hp: 700, speed: 3.2, r: .72, aim: .85, rest: .7, dash: 11.5, dashT: 2 },
    king:   { name: '鼠王', vip: true, big: true, hp: 2200, speed: 2.4, r: .85, aim: .8, rest: 1.9, turn: 3, bspeed: 10.5, spread: 0 },
    fake:   { name: '分身', fake: true, hp: 1, speed: 2.6, r: .6, burst: 3, gap: .16, aim: .8, rest: 1.8, bspeed: 13, spread: .08 },
    gold:   { name: '金老鼠', hp: 170, speed: 4.75, r: .42 },
    boss:   { name: '鼠老大', big: true, hp: 640, speed: 1.9, r: .85, burst: 34, gap: .075, aim: .95, rest: 2.5, bspeed: 14, spread: .1, turn: 1.15 },
  },
  shooters: 3,            // 最多幾隻老鼠同時開槍
  waves: { at: 170, every: 24, n: 2 },   // 待太久，每隔幾秒多幾隻
  exit: { hold: 8, r: 2.3, rats: [[.4, 3], [4, 2]] },
  // ===== 只有飯店：吵醒度。滿 100 就全部醒來。snore 是老大打呼的週期和長度，打呼時開槍沒人聽到 =====
  din: { fade: 4.5, wait: 1.1, snore: [8.5, 2.9], squeak: 9, prop: 4, alarm: 6.5, quiet: .3 },

  // ===== 新的魚市場（M1）=====
  m1: {
    jobs: { fast: { n: '6 分鐘內撤離', limit: 360 }, tough: { n: '全程最多掉 6 條命', maxHurt: 6 }, blue: { n: '帶出 5 樣藍色以上的東西', c: 5 } }, // 魚市場變大以後，這三個委託跟著改
    chase: 4,                                   // 最多幾隻同時追你，其他的先在旁邊等
    s: [.4, .5, .6, .7],                        // 翻一格要幾秒：白、藍、紫、金
    size: { belly: 2, lucky: 2, goldf: 2, wand: 2 }, // 佔兩格的東西，其他都是一格
    kg: { bone: .2, lid: .1, can0: .2, yarn: .3, wand: .4, fish: .5, mack: 1.2, belly: 2.6, goldf: 4, milk: 1, nip: .2, bell: .6, lucky: 3, gear: 1, tooth: .4, gem: .3 }, heavy: 5, drag: .018, dragMax: .15, // 超過 heavy 公斤，每公斤慢 drag
    fishy: ['bone', 'fish', 'mack', 'belly', 'goldf'], nose: [2.6, .5, 17], rain: .5, // 腥味傳多遠：底、乘上魚貨總價開根號、上限
    slots: 4,                                   // 魚市場的背包多幾格
    guns: 2,                                    // 除了隨身手槍，還能帶幾把
    sense: { cd: 20, T: 5, foe: 22, loot: 46 }, // 鬍鬚：冷卻、持續、感應多遠
    open: [[150, 270], [230, 350], [300, 420]], haul: 370, rush: 370,                           // 兩個撤離點各在第幾秒打開（第一趟一開始就開著）
    safe: [.05, .4, .42, .13], late: 490, boxes: { trash: [1, 2], chest: [2, 3], fridge: [2, 3], safe: [4, 4] },
    tilt: 1, d: 21, port: 27, lead: .15 },       // 鏡頭：俯角（弧度）、電腦和直拿手機多遠、往瞄準方向偏幾成

  finds: ['smg', 'shotgun', 'bounce', 'laser', 'hush'],     // 木箱會開出、商店會賣的槍
  mix: { gun: 38, smg: 18, shield: 15, cheese: 12, skate: 17 },     // 各種老鼠的比例
  // ===== 今天的狀況：每趟抽一個，出發前看得到 =====
  // eye 貓看得多遠、rat 老鼠看得多遠、grip 腳步抓地、late 老鼠大隊幾秒來、more 每箱多幾樣、rich 稀有度提高
  days: {
    plain: { n: '普通的一天', d: '老鼠照常巡邏，沒有什麼特別的。', w: 2 },
    dark:  { n: '魚市場停電', d: '你看不遠，老鼠也看不遠。小心手電筒的光。', w: 2, eye: 7.6, rat: .62, rich: .08 },
    fog:   { n: '海上起大霧', d: '走近才看得到老鼠，牠們也一樣。', w: 2, eye: 6.6, rat: .55 },
    rain:  { n: '下大雨', d: '地上很滑，煞不住腳。雨聲大，老鼠比較聽不到槍聲。', w: 2, grip: .3, hear: .55 },
    cheese:{ n: '起司大會', d: '起司鼠特別多，別站著不動。', w: 2, mix: { gun: 28, smg: 10, shield: 10, cheese: 40, skate: 8 } },
    skate: { n: '滑板比賽', d: '滿街都是滑板鼠，騙牠們去撞牆。', w: 2, mix: { gun: 26, smg: 10, shield: 8, cheese: 6, skate: 50 } },
    haul:  { n: '新鮮魚貨到了', d: '每個箱子多一樣，還更值錢。老鼠大隊會提早回來。', w: 2, more: 1, rich: .1, late: 95 },
    twins: { n: '老大的弟弟來了', d: '今天有兩隻鼠老大，也有兩個保險箱。', w: 1.4, twins: true } },
  // ===== 委託：出發前二選一，活著撤離才算數 =====
  jobs: {
    air:   { n: '半空中擊倒 3 隻老鼠', v: 110, k: 'air', c: 3 }, stomp: { n: '踩到 4 隻老鼠', v: 90, k: 'stomp', c: 4 },
    boss:  { n: '打倒一隻鼠老大', v: 220, k: 'boss', c: 1 }, safe: { n: '翻完一個保險箱', v: 120, k: 'safe', c: 1 },
    hot:   { n: '換彈按中亮格 4 次', v: 80, k: 'hot', c: 4 }, melon: { n: '打爆 5 顆西瓜', v: 70, k: 'melon', c: 5, m: 'market' },
    crash: { n: '讓滑板鼠撞牆 1 次', v: 100, k: 'crash', c: 1 }, ko: { n: '趕跑 12 隻老鼠', v: 120, k: 'ko', c: 12 },
    fast:  { n: '2 分鐘內撤離', v: 110, limit: 120 }, tough: { n: '全程最多掉 4 條命', v: 110, maxHurt: 4 },
    blue:  { n: '帶出 3 樣藍色以上的東西', v: 90, tier: 1, c: 3 },
    block: { n: '打碎 4 塊大起司', v: 90, k: 'block', c: 4, m: 'factory' }, turret: { n: '拆掉 2 座自動砲台', v: 140, k: 'turret', c: 2, m: 'factory' },
    nap:   { n: '悄悄踩昏 4 隻睡著的老鼠', v: 130, k: 'nap', c: 4, m: 'hotel' }, hush: { n: '撤離前沒吵醒整間飯店', v: 220, quiet: true, m: 'hotel' } },

  // 搜到的東西：t 稀有度 0 白 1 藍 2 紫 3 金
  items: {
    bone: { n: '魚骨頭', v: 10, t: 0 }, yarn: { n: '毛線球', v: 20, t: 0 }, can0: { n: '空罐頭', v: 15, t: 0 },
    fish: { n: '小魚乾', v: 35, t: 1 }, wand: { n: '逗貓棒', v: 45, t: 1 }, milk: { n: '鮮奶', v: 40, t: 1 },
    nip: { n: '木天蓼', v: 90, t: 2 }, belly: { n: '鮪魚肚', v: 120, t: 2 },
    bell: { n: '金鈴鐺', v: 220, t: 3 }, lucky: { n: '招財貓', v: 380, t: 3 },
    // 新的魚市場才有（m: 'dock'）
    lid: { n: '罐頭蓋', v: 12, t: 0, m: 'dock' }, mack: { n: '鯖魚', v: 60, t: 1, m: 'dock' }, gear: { n: '小齒輪', v: 50, t: 1, m: 'dock' }, tooth: { n: '鼠幫金牙', v: 150, t: 2, m: 'dock' }, gem: { n: '貓眼石', v: 270, t: 3, m: 'dock' }, goldf: { n: '金魚王', v: 460, t: 3, m: 'dock' },
    // 只有起司工廠才有
    wheel: { n: '小起司輪', v: 65, t: 1, m: 'factory' }, truffle: { n: '松露起司', v: 165, t: 2, m: 'factory' }, spoon: { n: '金湯匙', v: 290, t: 3, m: 'factory' }, crown: { n: '起司王冠', v: 520, t: 3, m: 'factory' },
    // 只有飯店才有
    soap: { n: '小香皂', v: 70, t: 1, m: 'hotel' }, swan: { n: '毛巾天鵝', v: 185, t: 2, m: 'hotel' }, card: { n: '金房卡', v: 320, t: 3, m: 'hotel' }, moon: { n: '月亮吊墜', v: 640, t: 3, m: 'hotel' } },
  boxes: {                // 翻找：n 幾樣、w 各稀有度的機率、s 一樣要翻幾秒
    trash:  { n: '垃圾桶', c: [1, 2], w: [.75, .22, .03, 0], s: .5 },
    chest:  { n: '木箱', c: [2, 2], w: [.45, .4, .13, .02], s: .55 },
    fridge: { n: '冰箱', c: [2, 3], w: [.2, .5, .26, .04], s: .6 },
    safe:   { n: '保險箱', c: [3, 3], w: [0, .15, .5, .35], s: .95 } },
  boxLives: 3,
  // ===== 家當（M2）：倉庫、買賣、修理、配裝。規則在 store.js =====
  store: {
    cells: 24,                                   // 倉庫一開始幾格，擴建貓窩會變多
    cats: { fish: '魚貨', junk: '雜貨', gem: '貴重品' }, px: [.85, 1.2], hot: .15, hotX: 1.5, // 賣價每趟會變：範圍、大漲的機率、大漲幾倍
    buy: { can: 50, gold: 110, smoke: 60, box: 120, used: 70 }, usedGun: 'smg', from: { bounce: 1, laser: 2, hush: 3 }, // used 是灰叔的二手衝鋒槍，手上沒槍的人才買得到；from 撤離幾次灰叔才進貨
    carry: { can: 3, gold: 1, smoke: 2 }, max: 9, // 每趟最多帶幾個、最多囤幾個
    fix: .35, ammo: .12, used: .4,               // 修到全新、補一盒子彈、賣掉舊槍，各是新槍價的幾成
    wear: 6, down: 35,                           // 帶去的裝備磨損多少：活著回來、被打昏
    smoke: { r: 2.7, T: 6.5, hide: 5 },          // 貓砂煙霧：半徑、多久、走出來之後腥味還蓋住幾秒
    // 出門加成，三個挑一個（撤離過一次之後）
    perks: { fish: { n: '魚價正好', d: '帶回來的魚多賣三成', x: .3 }, pack: { n: '大背包', d: '背包多 2 格', x: 2 }, can: { n: '阿倉請客', d: '多一個罐頭', x: 1 }, care: { n: '保養好了', d: '帶去的裝備這趟不會磨損' }, map: { n: '小黑的情報', d: '一進去就看得到整張地圖', m: 'market' }, early: { n: '內應', d: '撤離點早 60 秒開', x: 60, m: 'market' }, nose: { n: '洗過澡', d: '魚腥味少一半', x: .5, m: 'market' } } },

  // ===== 地圖：need 撤離成功幾次才開放；days、jobs 只寫跟上面不一樣的字 =====
  maps: {
    market:  { n: '老鼠魚市場', s: '市場', d: '很大一張，越裡面越危險，也越值錢。', need: 0, boss: 'boss', days: { rain: { d: '地上很滑，煞不住腳。雨聲大，老鼠比較聽不到槍聲，魚腥味也淡一半。' } } },
    factory: { n: '起司工廠', s: '工廠', d: '東西更貴，老鼠更兇。', need: 1, boss: 'chef', mix: { gun: 27, smg: 18, shield: 13, cheese: 12, skate: 10, glue: 20 }, late: 185, rich: .17,
      days: { dark: { n: '工廠停電' }, fog: { n: '蒸氣外洩', d: '整間都是蒸氣，走近才看得到老鼠，牠們也一樣。' }, rain: { n: '牛奶打翻了', d: '地板很滑，煞不住腳。機器聲大，老鼠比較聽不到槍聲。' }, cheese: { n: '起司剛出爐', d: '起司鼠特別多，別站著不動。' }, skate: { n: '趕貨日', d: '送貨員都踩滑板，騙牠們去撞牆。' }, haul: { n: '今天出貨' }, twins: { n: '鼠老大來巡視', d: '起司大廚和鼠老大都在，也有兩個保險箱。' } },
      jobs: { boss: '打倒起司大廚或鼠老大' } },
    // quiet：有吵醒度；rat：老鼠只看得到手電筒照的地方
    hotel:   { n: '老鼠大飯店', s: '飯店', d: '半夜都在睡，別吵醒牠們。', need: 3, boss: 'dozer', quiet: true, rat: .62, mix: { gun: 40, smg: 22, shield: 14, cheese: 12, skate: 12 }, late: 230, rich: .2,
      days: { plain: { n: '安靜的晚上', d: '大家都睡了，只有警衛在巡邏。' }, dark: { n: '飯店停電' }, fog: { n: '浴場的熱氣', d: '整間都是熱氣，走近才看得到老鼠，牠們也一樣。' }, rain: { n: '剛打過蠟', d: '地板很滑，煞不住腳。外面在下雨，老鼠比較聽不到槍聲。' }, cheese: { n: '起司宵夜', d: '起司鼠特別多，別站著不動。' }, skate: { n: '滑板社住宿', d: '警衛都踩滑板，騙牠們去撞牆。' }, haul: { n: '新客人入住', d: '每個箱子多一樣，還更值錢。老鼠大隊會提早回來。' }, twins: { n: '鼠老大來度假', d: '打呼大王和鼠老大都在，也有兩個保險箱。' } },
      jobs: { boss: '打倒打呼大王或鼠老大' } } },

  // ===== 挑戰：撤離成功 hard 次才開放，不想玩可以完全不碰 =====
  hard: 2,
  // 加辣：自己挑，每一條都改一種打法。x 是多賺幾成
  chili: {
    one:   { n: '只留一個紙箱', d: '只有離你比較遠的那個能撤離', x: .15 },
    slow:  { n: '飛撲不變慢', d: '飛起來還是打不到你，但時間照跑', x: .25 },
    half:  { n: '換彈要準', d: '沒按中亮格，只裝半匣', x: .15 },
    ear:   { n: '順風耳', d: '老鼠聽得更遠，也看得更遠', x: .15 },
    nocan: { n: '罐頭打不開', d: '每踩兩次老鼠才回一條命', x: .3 },
    rush:  { n: '沒時間了', d: '老鼠大隊提早很多，一批接一批', x: .3 },
    bomb:  { n: '臨別禮物', d: '老鼠倒下會丟出一顆起司炸彈', x: .2 },
    helm:  { n: '安全帽', d: '每隻老鼠的帽子先擋三發，用踩的就沒差', x: .15 },
    thin:  { n: '餓著肚子', d: '一開始就只有一半的命', x: .35 } },
  // 通緝要犯：need 要幾條辣，抓到後活著撤離才算數，第一次送帽子
  wants: {
    mirror: { n: '鏡子鼠', m: 'market', need: 1, v: 300, foes: ['mirror'], hat: 'shades', hn: '墨鏡', d: '正面的子彈全彈回來。繞到背後，或踩牠' },
    twins:  { n: '大吉和小吉', m: 'market', need: 2, v: 400, foes: ['daji', 'xiaoji'], hat: 'pom', hn: '雙球毛帽', d: '倒了一隻，5 秒後會爬起來。要一起放倒' },
    ghost:  { n: '影子鼠', m: 'factory', need: 3, v: 500, foes: ['ghost'], hat: 'sheet', hn: '小幽靈帽', d: '看不見，只留腳印。開槍前才現身' },
    cart:   { n: '鐵頭', m: 'factory', need: 4, v: 600, foes: ['cart'], hat: 'hard', hn: '工地帽', d: '子彈打不動。騙牠撞牆，翻車再打' },
    walker: { n: '夢遊鼠', m: 'hotel', need: 2, v: 450, foes: ['walker'], hat: 'night', hn: '月亮睡帽', d: '開槍會吵醒牠，醒了就跑。悄悄踩牠三下' },
    boxy:   { n: '紙箱鼠', m: 'hotel', need: 3, v: 550, foes: ['boxy'], hat: 'box', hn: '小紙箱帽', d: '盯著牠就不動。轉身背對牠，牠才會探頭' },
    king:   { n: '鼠王', need: 5, all: ['mirror', 'twins', 'ghost', 'cart'], v: 1200, foes: ['king'], hat: 'king', hn: '鼠王的皇冠', d: '會分身，快輸了就變成一顆大起司' } },

  // ===== 走失的小貓：長期目標。map 在哪張圖，days 哪些日子才聽得到牠，chili 要幾條辣。c 毛色：身體、肚子、花紋 =====
  kitFrom: 1,             // 撤離成功幾次之後才會出現
  kits: {
    mi:    { n: '小米', m: 'market', d: '看到什麼都想咬', c: [0xf6d79a, 0xfff6e0, 0xe0a850] },
    zhima: { n: '芝麻', m: 'market', days: ['dark', 'fog'], d: '晚上不睡覺', c: [0x55525f, 0xd8d4dc, 0x35323f] },
    puff:  { n: '泡芙', m: 'market', days: ['rain', 'haul'], d: '最怕洗澡', c: [0xfff4dc, 0xffffff, 0xe8b066] },
    budin: { n: '布丁', m: 'market', chili: 2, d: '走路會抖', c: [0xffcf62, 0xfff0c0, 0x9a5a2a] },
    chip:  { n: '起司條', m: 'factory', d: '身上有起司味', c: [0xffb648, 0xffe6b0, 0xe0862a] },
    coal:  { n: '煤球', m: 'factory', days: ['dark', 'rain'], d: '從鍋爐裡撿到的', c: [0x2f2c38, 0x5a5666, 0x201e28] },
    jelly: { n: '果凍', m: 'factory', days: ['fog', 'cheese'], d: '軟到抱不住', c: [0xb7c4de, 0xf0f4fb, 0x8296bd] },
    pepper:{ n: '胡椒', m: 'factory', chili: 3, d: '一直打噴嚏', c: [0xa39a94, 0xefe8e0, 0x6a615c] },
    cotton:{ n: '棉花', m: 'hotel', d: '把枕頭當媽媽', c: [0xffffff, 0xffffff, 0xf0d9d2] },
    sock:  { n: '襪子', m: 'hotel', days: ['plain', 'skate'], d: '四隻腳都是白的', c: [0x7a5c4c, 0xffffff, 0x5a4236] },
    moony: { n: '月餅', m: 'hotel', days: ['dark', 'twins'], d: '圓圓的，會滾', c: [0xc98a4e, 0xf6dfb8, 0x96602e] },
    prince:{ n: '小王子', m: 'hotel', chili: 4, d: '只吃剛開的罐頭', c: [0xe9c9b8, 0xfffaf2, 0xb98a78] } },
  // 救回幾隻，牠們就會幫忙
  team: [[3, '每趟幫你多準備一個罐頭'], [6, '幫忙吹氣球，撤離少守 2 秒'], [9, '幫忙叫賣，東西多賣一成五'], [12, '全家到齊，送你全家福花圈']], teamHat: 'wreath',

  // ===== 貓窩升級：$ 三級的價錢，v 每一級的數字（第一個是還沒買） =====
  ups: {
    bag:  { n: '魚背包', $: [200, 450, 900], v: [0, 2, 4, 6], t: ['多裝 2 樣，共 10 格', '再多 2 格，共 12 格', '再多 2 格，共 14 格'] },
    bed:  { n: '貓床', $: [250, 550, 1000], v: [0, 1, 2, 3], t: ['睡得飽，10 條命', '睡更飽，11 條命', '睡到翻肚，12 條命'] },
    tree: { n: '貓跳台', $: [300, 700, 1300], v: [1, .8, .8, .62], t: ['飛撲恢復變快', '飛撲可以連用 3 次', '恢復更快，空中開槍更痛'], air: [0, 0, 0, .5] },
    claw: { n: '貓抓板', $: [200, 500, 1000], v: [1, 1.35, 1.7, 2.1], t: ['踩老鼠更痛', '踩更痛，暈更久', '踩下去旁邊的老鼠一起暈'], stun: [0, 0, .5, .5] },
    work: { n: '工作台', $: [250, 600, 1200], v: [0, .03, .03, .06], t: ['換彈的亮格變寬', '所有槍都痛 15%', '亮格更寬，子彈多帶一半'], dmg: [1, 1, 1.15, 1.15], ammo: [1, 1, 1, 1.5] },
    cans: { n: '罐頭櫃', $: [150, 400, 800], v: [0, 1, 1, 2], t: ['每趟多帶 1 個罐頭', '罐頭多補 1 條命', '再多帶 1 個罐頭'], heal: [0, 0, 1, 1] },
    keep: { n: '藏寶盒', $: [300, 800, 1500], v: [0, 1, 3, 3], t: ['被打昏也留住最貴的 1 樣', '被打昏留住最貴的 3 樣', '撿到的槍也留住一把，裝備少壞一半'] },
    room: { n: '擴建貓窩', $: [150, 550, 1400], v: [0, 8, 16, 26], need: [{ can0: 3, yarn: 2 }, { yarn: 4, gear: 3 }, { wand: 3, tooth: 2 }], t: ['房間變寬，多一張沙發，倉庫多 8 格', '房間變深，藍灰貓搬進來，倉庫再多 8 格', '蓋貓薄荷溫室，阿虎搬進來，倉庫再多 10 格'] },
    view: { n: '望遠鏡', $: [200, 500, 900], v: [0, 1, 2, 3], t: ['出發前看得到撤離點', '看得到保險箱和老大', '可以自己選從哪裡進去'] } },
};
})();
