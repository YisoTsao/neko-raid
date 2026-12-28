import sys;from PIL import Image
f=sys.argv[2:];im=[Image.open(x).convert('RGB') for x in f];n=2 if im[0].width>im[0].height else 4;w,h=im[0].size;r=-(-len(im)//n);s=Image.new('RGB',(w*n,h*r));[s.paste(i,((k%n)*w,(k//n)*h)) for k,i in enumerate(im)];s.save(sys.argv[1],quality=88)
