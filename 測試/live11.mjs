// 玩到一半切換語言：每個畫面切來切去，看字有沒有換、有沒有漏、會不會出錯
process.env.QS='?lang=zh'; const {open}=await import('./lib.mjs');
const SV={money:2345,best:940,runs:16,outs:12,hero:1,taught:20,jobs:6,up:{view:3,room:3},map:'market',kits:{mi:1},pal:['mi'],night:{best:9,runs:3,dawn:0,seen:{}},st:{can:3},arm:{smg:{res:80,hp:70}},open:{t3:true,t4:true},tour:{},les:{},ver:2,rev:1};
const {g,errs,close}=await open({w:1216,h:684,root:'/home/user/cat',walk:1,save:SV}); let ok=0,bad=0; const T=(n,v)=>{v?ok++:(bad++,console.log('沒過',n));};
const cj=()=>g.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,4);let t;while(t=w.nextNode()){const s=t.data.trim(),e=t.parentElement;if(!s||/^(SCRIPT|STYLE)$/.test(e.tagName)||e.closest('[hidden]')||e.closest('#lang,.vols'))continue;if(I18N.CJ.test(s))o.push(s.slice(0,30));}return o;});
const sw=async n=>{await g.evaluate(()=>I18N.set('en'));await g.evaluate(()=>{GAME.manual=true;for(let i=0;i<4;i++)GAME.step(1/60,true);});const a=await cj();T(n+' 英文沒有中文 '+a,!a.length);await g.evaluate(()=>I18N.set('zh'));await g.evaluate(()=>{for(let i=0;i<4;i++)GAME.step(1/60,true);});const b=await cj();T(n+' 切回中文',b.length>0);};
await sw('標題');await g.evaluate(()=>{GAME.manual=true;GAME.prep();});await sw('貓窩');for(const t of [1,2,3,4,5,6,7]){await g.evaluate(t=>GAME.setTab(t),t);await sw('分頁'+t);}
for(const m of ['market','factory','hotel']){await g.evaluate(m=>{GAME.prep();GAME.save.map=m;GAME.setTab(1);GAME.begin();for(let i=0;i<30;i++)GAME.step(1/60,i%10===9);},m);await sw(m+' 出門');const x=await g.evaluate(()=>({t:GAME.S.t,l:GAME.S.p.lives,m:GAME.mode}));T(m+' 還在玩',x.m==='play');await g.evaluate(()=>document.getElementById('pz').click());await sw(m+' 暫停');
 // 真的按暫停裡的 English
 await g.evaluate(()=>document.querySelector('#lgo [data-g=en]').click());T(m+' 按鈕切英文',await g.evaluate(()=>I18N.lang==='en'&&document.getElementById('res2').textContent==='Resume'));await g.evaluate(()=>document.querySelector('#lgo [data-g=zh]').click());await g.evaluate(()=>document.getElementById('res2').click());}
await g.evaluate(()=>{GAME.beginNight();for(let i=0;i<60;i++)GAME.step(1/60,i%10===9);});await sw('鬧');

T('沒有漏翻',await g.evaluate(()=>I18N.miss.size===0));console.log('過',ok,'沒過',bad,errs.filter(e=>!/deprecated|ReadPixels/.test(e)));await close();
