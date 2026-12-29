import {open} from './lib.mjs'; import fs from 'fs'; process.env.QS='?lang=en'; const {g,errs,close}=await open({w:640,h:360,root:'/home/user/cat',walk:1});
await g.addStyleTag({content:`@font-face{font-family:Fredoka;font-weight:700;src:url(data:font/ttf;base64,${fs.readFileSync('/home/user/font/fredoka7.ttf').toString('base64')})}`}); await g.evaluate(()=>document.fonts.load('700 40px Fredoka'));
await g.evaluate(fs.readFileSync('/home/user/tools/cover.js','utf8')); const J=(0,eval)('('+fs.readFileSync(process.argv[2],'utf8')+')');
for(const [n,o] of Object.entries(J)){ if(process.argv[3]&&!n.startsWith(process.argv[3]))continue; const d=await g.evaluate(async o=>{const r=await COVER(o);if(o.logo)LOGO(r.x,...o.logo);return r.c.toDataURL('image/png');},o); fs.writeFileSync('/tmp/cv_'+n+'.png',Buffer.from(d.split(',')[1],'base64')); console.log(n); }
console.log(errs.filter(e=>!/deprecated|ReadPixels/.test(e))); await close();
