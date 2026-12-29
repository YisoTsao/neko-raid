// 全程只用手指：標題點出發、走、開槍、飛撲、翻箱子、撤離、回貓窩、賣東西、再出門。英文版。node touch11.mjs 寬 高
import {open} from './lib.mjs'; import fs from 'fs'; const W=+process.argv[2]||800,H=+process.argv[3]||450; process.env.QS='?lang=en';
const {g,errs,close}=await open({w:W,h:H,root:'/home/user/cat',walk:1,touch:true}); const cdp=await g.context().newCDPSession(g);
const s0=fs.readFileSync('botm.mjs','utf8'),a=s0.indexOf('export const botm'),src=s0.slice(a,s0.indexOf('\n};',a)+3).replace('export const botm','window.BOTM');
const mid=async s=>g.evaluate(s=>{const e=document.querySelector(s);if(!e||e.closest('[hidden]'))return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return r.width?{x:r.x+r.width/2,y:r.y+r.height/2,w:Math.round(r.width),h:Math.round(r.height)}:null;},s);
const tap=async s=>{const p=await mid(s);if(!p){console.log('點不到',s);return;}await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y,id:9}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});return p;};
await g.evaluate(b=>{GAME.manual=true;(0,eval)('(()=>{const H=Math.hypot;'+b+'})()');window.ST={};window.CT={};},src); await g.evaluate(()=>{for(let i=0;i<5;i++)GAME.step(1/60,true);});
console.log('出發按鈕',await tap('#go')); console.log('模式',await g.evaluate(()=>[GAME.mode,document.body.className]));
const port=H>W, L0=port?{x:90,y:H*.52}:{x:230,y:250}, R0=port?{x:300,y:H*.5}:{x:480,y:270}; let pts=[], n=0, end=null, t0=Date.now(), cnt={dash:0,reload:0,heal:0,act:0,fire:0};
const send=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p.map(q=>({x:Math.round(q.x),y:Math.round(q.y),id:q.id}))});
while(!end&&Date.now()-t0<105000){ n++;
  const o=await g.evaluate(n=>{for(let i=0;i<6;i++)GAME.step(1/60,i===5&&n%40===0);if(GAME.mode!=='play')return {m:GAME.mode};const S=GAME.S,q=BOTM(S,{aim:.25,react:.35,dash:.08,hot:.5,move:true,greed:6},ST,{k:'out',v:200,T:150});return {m:'play',mx:q.mx,mz:q.mz,ax:q.ax-S.p.x,az:q.az-S.p.z,fire:!!q.fire,dash:!!q.dash,rel:!!q.reload,heal:!!q.heal,offer:!!S.offer,t:S.t};},n);
  if(o.m==='end'){end=o;break;} if(o.m!=='play'){if(pts.length){await send('touchEnd',pts);pts=[];}continue;}
  const want=[]; const l=Math.hypot(o.mx,o.mz); if(l>.1)want.push({id:1,b:L0,x:L0.x+o.mx/l*44,y:L0.y+o.mz/l*44}); const r=Math.hypot(o.ax,o.az); if(o.fire&&r){want.push({id:2,b:R0,x:R0.x+o.ax/r*44,y:R0.y+o.az/r*44});cnt.fire++;}
  // 先放開不要的手指，再放上新的，最後移動
  const gone=pts.filter(p=>!want.some(w=>w.id===p.id)); if(gone.length){await send('touchEnd',gone);pts=pts.filter(p=>!gone.includes(p));}
  for(const w of want)if(!pts.some(p=>p.id===w.id)){pts.push({id:w.id,...w.b});await send('touchStart',pts);} if(want.length){pts=pts.map(p=>{const w=want.find(q=>q.id===p.id);return {id:p.id,x:w.x,y:w.y};});await send('touchMove',pts);}
  for(const [k,s] of [['dash','#bd'],['rel','#br'],['heal','#bh']])if(o[k]){const c=await mid(s);if(c){cnt[k==='rel'?'reload':k]++;const q=[...pts,{id:5,x:c.x,y:c.y}];await send('touchStart',q);await send('touchEnd',[q[q.length-1]]);}}
  if(o.offer&&n%20===0){const c=await mid('#look .go');if(c){cnt.act++;const q=[...pts,{id:6,x:c.x,y:c.y}];await send('touchStart',q);await send('touchEnd',[q[q.length-1]]);}} }
await send('touchEnd',pts).catch(()=>{}); console.log('用了幾步',n,cnt,Math.round((Date.now()-t0)/1000)+'s'); await g.evaluate(()=>GAME.step(1/60,true)); await g.screenshot({path:`/tmp/touch_${W}.png`});
console.log('結束',await g.evaluate(()=>[GAME.mode,GAME.S.state,Math.round(GAME.S.t),GAME.S.stat.ko,document.getElementById('eh').textContent,document.getElementById('ep').textContent,document.body.className]));
if(end){ if(await mid('#sellnow'))console.log('賣',await tap('#sellnow'),await g.evaluate(()=>document.querySelector('#esell p').textContent)); await tap('#again');await g.evaluate(()=>{for(let i=0;i<10;i++)GAME.step(1/60,i===9);});console.log('回家',await g.evaluate(()=>GAME.mode)); while(await mid('#cx')||await mid('#cn'))await tap(await mid('#cx')?'#cx':'#cn'); console.log('快捷',await tap('#quick .gobig'));await g.evaluate(()=>GAME.step(1/60,true)); while(await mid('#cn'))await tap(await mid('#cx')?'#cx':'#cn'); console.log('再出門',await tap('#go2'),await g.evaluate(()=>[GAME.mode,GAME.save.runs])); }
console.log(errs.filter(e=>!/deprecated|ReadPixels/.test(e))); await close();
