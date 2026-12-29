#!/bin/bash
# 只留遊戲用得到的字。改了文字之後要再跑一次
cd /home/user/cat && python3 - <<'P'
import glob
s=set(chr(i) for i in range(32,127))|set('×∞●◆★▲▼♥…—～“”‘’≈·')
for f in glob.glob('*.js')+['index.html']:
    if 'three' in f: continue
    s|=set(c for c in open(f,encoding='utf8').read() if ord(c)>127)
open('/tmp/chars.txt','w',encoding='utf8').write(''.join(sorted(s))); print(len(s))
P
pyftsubset /home/user/font/huninn.ttf --text-file=/tmp/chars.txt --flavor=woff2 --layout-features='kern,liga' --name-IDs='*' --output-file=/home/user/cat/font.woff2 --no-hinting && ls -la /home/user/cat/font.woff2
