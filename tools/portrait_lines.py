# Карта линий для портрета: R = толщина для светлой темы, G = рельеф (сдвиг линии вверх), B = толщина для тёмной темы.
# Запуск: python portrait_lines.py photo.jpg mask.png public/lines/portrait.png
import numpy as np, sys
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
from skimage import exposure
src,mask,out=sys.argv[1:4]
A=np.asarray(Image.open(src).convert('L')).astype(float)/255
M=gaussian_filter(np.asarray(Image.open(mask).convert('L')).astype(float)/255,0.4)
eq=exposure.equalize_adapthist(A,kernel_size=(64,64),clip_limit=0.02)
tone=0.42*A+0.58*eq
tone=np.clip(tone+0.8*(tone-gaussian_filter(tone,3.0)),0,1)
relief=gaussian_filter(A*M,8)
N,S=120,220; x0,x1,y0,y1=62,418,100,430; REL=13
ys=y0+(np.arange(N)+.5)/N*(y1-y0); xs=x0+np.arange(S)/(S-1)*(x1-x0)
yy,xx=np.meshgrid(ys,xs,indexing='ij')
r=map_coordinates(relief,[yy,xx],order=1,mode='nearest')
ysrc=yy-REL*r
t=map_coordinates(tone,[ysrc,xx],order=1,mode='nearest'); m=map_coordinates(M,[ysrc,xx],order=1,mode='constant')
v=np.clip((0.90-t)/(0.90-0.10),0,1)**1.0
T=np.clip(m*(0.07+0.93*v),0,1)
d=np.clip((t-0.12)/(0.86-0.12),0,1)**1.25
D=np.clip(m*(0.05+0.95*d),0,1)
img=np.zeros((N,S,3),'uint8'); img[...,0]=(T*255).round(); img[...,2]=(D*255).round(); img[...,1]=np.clip(r/0.8*255,0,255).round()
Image.fromarray(img).save(out,optimize=True); print('relief max',r.max(),'REL/pitch',REL/((y1-y0)/N))
