// 把程式裡的中文字串包成 T(...)。用法：node wrap.mjs 檔案...   只跑一次
import fs from 'fs'; import * as acorn from 'acorn'; import * as walk from 'acorn-walk';
const CJ = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef\u3100-\u312f]/;
const files = process.argv.slice(2); const top = [];
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8'), ast = acorn.parse(src, { ecmaVersion: 2023, ranges: true });
  const gen = (node) => { // 回傳這段原始碼，裡面的中文都包好
    const reps = []; collect(node, reps); return apply(node.start, node.end, reps);
  };
  const apply = (a, b, reps) => { reps.sort((x, y) => x.s - y.s); let o = '', p = a; for (const r of reps) { o += src.slice(p, r.s) + r.t; p = r.e; } return o + src.slice(p, b); };
  const collect = (root, reps) => {
    const visit = (n, anc) => {
      if (!n || typeof n.type !== 'string') return;
      if (n.type === 'Literal' && typeof n.value === 'string' && CJ.test(n.value)) {
        const par = anc[anc.length - 1]; if (par && par.type === 'Property' && par.key === n && !par.computed) return;
        if (par && par.type === 'CallExpression' && par.callee.name === '_t') return;
        const d = anc.filter(q => /Function/.test(q.type)).length; if (d <= 1) top.push(f + ':' + src.slice(0, n.start).split('\n').length + ' ' + src.slice(n.start, n.end));
        reps.push({ s: n.start, e: n.end, t: '_t(' + src.slice(n.start, n.end) + ')' }); return;
      }
      if (n.type === 'TaggedTemplateExpression') return;
      if (n.type === 'TemplateLiteral') {
        const any = n.quasis.some(q => CJ.test(q.value.cooked));
        if (any) { reps.push({ s: n.start, e: n.end, t: tpl(n) }); return; }
      }
      for (const k in n) { if (k === 'type' || k === 'start' || k === 'end' || k === 'range') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(q => q && q.type && visit(q, [...anc, n])); else if (v && typeof v.type === 'string') visit(v, [...anc, n]); }
    };
    visit(root, []);
  };
  const tpl = n => {
    // 攤平：字元和 ${}，邊走邊認 HTML 標籤
    const tk = []; n.quasis.forEach((q, i) => { for (const c of q.value.raw) tk.push({ c }); if (n.expressions[i]) tk.push({ x: gen(n.expressions[i]) }); });
    const seg = []; let st = 'text', cur = { k: 'text', l: [] }, qch = ''; const push = k => { if (cur.l.length) seg.push(cur); cur = { k, l: [] }; };
    for (let i = 0; i < tk.length; i++) { const t = tk[i];
      if (t.x !== undefined) { cur.l.push(t); continue; }
      if (st === 'text') { if (t.c === '<' && tk[i + 1] && tk[i + 1].c && /[a-z\/]/i.test(tk[i + 1].c)) { push('raw'); st = 'tag'; } cur.l.push(t); }
      else if (st === 'tag') { cur.l.push(t); if (t.c === '"') { push('attr'); st = 'attr'; } else if (t.c === '>') { push('text'); st = 'text'; } }
      else if (st === 'attr') { if (t.c === '"') { push('raw'); st = 'tag'; } cur.l.push(t); } }
    push();
    const flat = l => l.map(t => t.x !== undefined ? '${' + t.x + '}' : t.c).join('');
    const has = s => CJ.test(s.l.filter(t => t.c).map(t => t.c).join(''));
    if (seg.length === 1 && seg[0].k === 'text') return '_t`' + flat(seg[0].l) + '`';
    return '`' + seg.map(s => { if (s.k === 'raw' || !has(s)) return flat(s.l); let a = 0, b = s.l.length; while (a < b && s.l[a].c && /[ \n]/.test(s.l[a].c)) a++; while (b > a && s.l[b - 1].c && /[ \n]/.test(s.l[b - 1].c)) b--; 
      return flat(s.l.slice(0, a)) + '${_t`' + flat(s.l.slice(a, b)) + '`}' + flat(s.l.slice(b)); }).join('') + '`';
  };
  const reps = []; collect(ast, reps); const out = apply(0, src.length, reps); acorn.parse(out, { ecmaVersion: 2023 }); fs.writeFileSync(f, out);
  console.log(f, reps.length);
}
console.log('一開始就算好的（要另外處理）：\n' + top.join('\n'));
