# Статичная версия портрета для первого кадра, OG-картинок и страниц без JS.
import numpy as np
from PIL import Image, ImageDraw
im = np.asarray(Image.open('public/lines/portrait.png')).astype(float)/255
R = im[...,1]*0.8
W,H = 1068,990; ss=3
for ch,name in ((0,'portrait-still'),(2,'portrait-still-dark')):
  T = im[...,ch]; N,S = T.shape
  img = Image.new('L',(W*ss,H*ss),0); d = ImageDraw.Draw(img)
  pitch = H*ss/N
  for i in range(N):
      yc=(i+.5)*pitch; up=[]; lo=[]
      for j in range(S):
          x=j/(S-1)*W*ss; y=yc-R[i,j]*4.727*pitch
          h=max(min(0.34*ss*1.4,pitch*0.07),T[i,j]*pitch*0.455)
          up.append((x,y-h)); lo.append((x,y+h))
      d.polygon(up+lo[::-1],fill=255)
  a = img.resize((W,H),Image.LANCZOS)
  out = Image.new('RGBA',(W,H),(0,0,0,0)); out.putalpha(a)
  out.save(f'public/lines/{name}.webp',quality=70,alpha_quality=80,method=6)
