from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/home/user/font/huninn.ttf',s); P=Image.open('/mnt/user-data/uploads/9cb2b0f5-image.png').convert('RGB')
W=2000; bg=(241,232,214); out=[]
def bar(t):
    i=Image.new('RGB',(W,64),(58,35,48)); ImageDraw.Draw(i).text((28,12),t,font=F(34),fill=(255,243,220)); return i
def row(p): return Image.open(p).convert('RGB')
def ref(b): c=P.crop(b); return c.resize((W,round(W*c.height/c.width)),Image.LANCZOS)
A=['阿橘','小黑','灰叔','小花','藍灰貓','阿虎','阿倉','鴿子']; B=['一般老鼠','連發鼠','滑板鼠','長槍鼠','起司鼠','鍋蓋鼠','鍋蓋凹了','鍋蓋快破了','巡邏犬']
def lab(im,n,gap):
    d=ImageDraw.Draw(im)
    for i,t in enumerate(n): d.text((W/2+(i-(len(n)-1)/2)*gap,im.height-40),t,font=F(28),fill=(74,48,42),anchor='mm')
    return im
for name,box,k,n,g in [('貓咪隊',(100,92,768,224),'a',A,None),('老鼠幫',(92,250,768,362),'b',B,None)]:
    gap={'a':1.25*(520/2)/(18.05*__import__('math').tan(__import__('math').radians(4.2))),'b':1.22*(470/2)/(18.05*__import__('math').tan(__import__('math').radians(4.3)))}[k]
    out+=[bar('你給的圖'),ref(box),bar('改之前'),lab(row(f'/tmp/cat12_{k}.png'),n,gap),bar('改之後（遊戲裡的 3D 模型）'),lab(row(f'/tmp/cat_{k}.png'),n,gap)]
    H=sum(i.height for i in out); o=Image.new('RGB',(W,H),bg); y=0
    for i in out: o.paste(i,(0,y)); y+=i.height
    o.save(f'/home/user/pic/{name}_改前改後.jpg',quality=90); out=[]

# other：圖上沒有的角色
def col(ims,name):
    ims=[i if i.width==W else i.resize((W,round(i.height*W/i.width)),Image.LANCZOS) for i in ims]; o=Image.new('RGB',(W,sum(i.height for i in ims)),bg); y=0
    for i in ims: o.paste(i,(0,y)); y+=i.height
    o.save(f'/home/user/pic/{name}.jpg',quality=88)
def crop(p,a,b): i=row(p); return i.crop((0,a,i.width,b))
col([bar('其他地圖的敵人和要犯'),crop('/tmp/sh_w1.png',60,470),crop('/tmp/sh_w2.png',90,640),bar('十二隻小貓'),crop('/tmp/sh_kits.png',90,360),bar('帽子'),crop('/tmp/sh_w3.png',50,400)],'圖上沒有的角色')
col([bar('改之前'),row('/tmp/o_title.png'),bar('改之後'),row('/tmp/n_title.png'),bar('改之前'),row('/tmp/raid_o.png'),bar('改之後'),row('/tmp/raid_n.png')],'遊戲畫面_改前改後')
