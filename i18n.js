// 中英文：中文原句就是鑰匙，英文在 lang.js。看瀏覽器的語言決定，選過就記住；不是中文的一律英文
// _t('句子')、_t`還差 ${n} 次`：拿現在語言的句子。{0} 是第幾個空格，{0|trip|trips} 會變成 1 trip、3 trips；同一句中文要兩種英文時，中文後面加 #2
// _live(資料)：把整包資料裡的中文變成「讀的時候才翻」，切換語言馬上生效
(() => {
'use strict';
const EN = window.WORDS || {}, KEY = 'neko-lang', CJ = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef\u3100-\u312f]/, I = window.I18N = { miss: new Set(), on: [], CJ };
const want = () => { const q = /[?&]lang=(zh|en)/.exec(location.search); if (q) return q[1]; try { const s = localStorage.getItem(KEY); if (s === 'zh' || s === 'en') return s; } catch (e) { /* 存不了就算了 */ } return /^zh/i.test((navigator.languages && navigator.languages[0]) || navigator.language || '') ? 'zh' : 'en'; };
let lang = want(); Object.defineProperty(I, 'lang', { get: () => lang });
const fill = (s, v) => s.replace(/\{(\d+)(?:\|([^|}]*)\|([^|}]*))?\}/g, (m, i, a, b) => a === undefined ? v[i] : v[i] + ' ' + (String(v[i]) === '1' ? a : b));
const look = k => { if (lang === 'zh') return k.replace(/#\d$/, ''); const t = EN[k]; if (t === undefined) { if (CJ.test(k)) I.miss.add(k); return k; } return t; };
window._t = (s, ...v) => { if (typeof s === 'string') return look(s); return fill(look(s.reduce((a, q, i) => a + '{' + (i - 1) + '}' + q)), v); };
window._live = o => { for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string') { if (CJ.test(v)) Object.defineProperty(o, k, { get: () => look(v), enumerable: true, configurable: true }); } else if (v && typeof v === 'object') window._live(v); } return o; };
// 網頁上寫好的字：記住原句，切換時換掉（程式改過的格子不會被蓋回去，因為那個節點已經換掉了）
const nodes = []; I.scan = root => { const w = document.createTreeWalker(root, 5); let n = w.currentNode; while (n) { if (n.nodeType === 3) { if (CJ.test(n.data) && !/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) nodes.push([n, null, n.data]); } else for (const a of ['aria-label', 'title', 'alt']) { const v = n.getAttribute && n.getAttribute(a); if (v && CJ.test(v)) nodes.push([n, a, v]); } n = w.nextNode(); } };
const paint = () => { document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'; document.body.classList.toggle('en', lang === 'en'); document.title = look('貓咪搜打撤 試玩版'); for (const [n, a, s] of nodes) { const k = s.trim(), t = s.replace(k, () => look(k)); if (a) n.setAttribute(a, t); else if (n.data !== t && n.isConnected) n.data = t; } };
I.set = l => { if (l === lang) return; lang = l; try { localStorage.setItem(KEY, l); } catch (e) { /* 這次有效，下次再選 */ } paint(); for (const f of I.on) f(l); };
I.scan(document.body); paint();
// 鍵盤：法文、德文鍵盤的 WASD 印的字不一樣，提示照鍵盤上印的寫
I.wasd = 'WASD'; try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { const s = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(k => (m.get(k) || k[3]).toUpperCase()).join(''); if (/^[A-Z]{4}$/.test(s) && s !== I.wasd) { I.wasd = s; for (const f of I.on) f(lang); } }).catch(() => { }); } catch (e) { /* 沒有就用 WASD */ }
})();
