// 螢幕更新快慢不影響玩法：60、75、120、144、165、240 次比走多遠、射幾發、換彈多久、飛撲多遠、撤離幾秒
import './bots.mjs'; const out=[];
for(const hz of [60,75,120,144,165,240]){ const mk=()=>{const S=SIM({map:'market',seed:7,day:'plain',start:'dock',lvl:0,load:{}});S.foes.length=0;S.boxes.length=0;return S;}, I=()=>({mx:0,mz:0,ax:50,az:50,fire:false,dash:false,reload:false,heal:false,gun:null,next:false,act:false,sense:false,fish:false,smoke:false});
 // main.js 每一格會把時間切成不超過 1/58 秒
 const run=(S,i,T)=>{const n=Math.round(T*hz);for(let k=0;k<n;k++){S.step(i,1/hz);i.dash=i.reload=false;S.foes.length=0;S.safe=9;S.ev.length=0;}};
 let S=mk(),i=I(),x0=S.p.x,z0=S.p.z;i.mx=1;i.ax=99;i.az=S.p.z;run(S,i,1.2);const walk=Math.hypot(S.p.x-x0,S.p.z-z0);
 S=mk();i=I();i.fire=true;let shots=0;{const n=Math.round(2*hz);for(let k=0;k<n;k++){const m=S.gun().mag;S.step(i,1/hz);if(S.gun().mag<m)shots++;S.foes.length=0;}}
 S=mk();i=I();S.gun().mag=3;i.reload=true;let rel=0;for(let k=0;k<5*hz;k++){S.step(i,1/hz);i.reload=false;S.foes.length=0;if(!S.p.rel&&S.gun().mag>3){rel=(k+1)/hz;break;}}
 S=mk();i=I();x0=S.p.x;z0=S.p.z;i.mx=1;i.dash=true;run(S,i,.6);const dash=Math.hypot(S.p.x-x0,S.p.z-z0);
 out.push({hz,走一點二秒:walk.toFixed(2),兩秒射幾發:shots,換彈秒:rel.toFixed(2),飛撲距離:dash.toFixed(2)}); }
console.table(out);
