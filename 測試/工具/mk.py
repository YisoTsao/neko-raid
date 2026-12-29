# 把 en1、en2 對回中文，做成 lang.js。新句子放 en3.txt：中文<TAB>英文
import re,json,os
T='/home/user/tools/'; D=T+'dict.json'
if os.path.exists(D): d=json.load(open(D,encoding='utf8'))
else:
    ks=[l.split('\t')[0] for l in open(T+'keys.txt',encoding='utf8').read().split('\n')]
    en={}
    for f in ('en1.txt','en2.txt'):
        for l in open(T+f,encoding='utf8').read().split('\n'):
            if l: n,t=l.split('|',1); en[int(n)]=t
    assert sorted(en)==list(range(1,len(ks)+1)),(len(en),len(ks))
    d={k:en[i+1] for i,k in enumerate(ks)}
if os.path.exists(T+'en3.txt'):
    for l in open(T+'en3.txt',encoding='utf8').read().split('\n'):
        if '\t' in l: a,b=l.split('\t'); d[a]=b
json.dump(d,open(D,'w',encoding='utf8'),ensure_ascii=False,indent=0)
bad=[]
for k,v in d.items():
    a=sorted(set(re.findall(r'\{(\d+)',k))); b=sorted(set(re.findall(r'\{(\d+)',v)))
    if a!=b: bad.append((k,v))
    if re.search(r'[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]',v): bad.append(('CJK',k,v))
print(len(d),'問題',bad)
o='// 英文字典：左邊是中文原句（鑰匙），右邊是英文。規則和數字符號看 i18n.js 開頭\n// 改中文時這裡的鑰匙要一起改，測試/keys.mjs 會找出漏掉和多出來的\nwindow.WORDS = {\n'+'\n'.join(json.dumps(k,ensure_ascii=False)+': '+json.dumps(v,ensure_ascii=False)+',' for k,v in d.items())+'\n};\n'
open('/home/user/cat/lang.js','w',encoding='utf8').write(o)
