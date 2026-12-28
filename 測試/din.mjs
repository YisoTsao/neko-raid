import {play,KS} from './bots.mjs'; let W=0,A=0; const T={}; const up={}; const N=20; for(const k in CFG.ups)up[k]=+process.argv[2]||0;
for(let i=0;i<N;i++){const O={map:'hotel',day:'plain',start:['laundry','lobby','window'][i%3],seed:1000+i*77,up,lvl:4,load:{guns:process.argv[3]&&process.argv[3]!='-'?[{id:process.argv[3]}]:[]}};
 const S0=SIM; globalThis.SIM=window.SIM=Object.assign(o=>{const S=S0(o);const l=S.loud;return S;},S0); const {S,t,ec}=play(KS['躡腳'],O.seed,O); window.SIM=S0; for(const k of ['creak','ring','up','alert','prop','boom','break','exit','mew','shot'])T[k]=(T[k]||0)+(ec[k]||0)/N; if(S.state==='out')W++; if(S.din.awake)A++; T.t=(T.t||0)+t/N;}
console.log('撤離',W,'醒',A,Object.fromEntries(Object.entries(T).map(([k,v])=>[k,+v.toFixed(1)])));
