# Cuts the finish buildings out of their plain backgrounds and saves them as see-through pictures.
# python3 tools/cutout.py <folder with L3.jpg ...>
import sys
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as N
D=sys.argv[1]+'/'
S=Image.new('RGB',(2000,1300),(255,0,255));pos=[(0,0),(1000,0),(0,430),(1000,430),(0,860)]
for (n,thr),pp in zip([('L3',7),('L5',12),('L6',9),('L7',7),('L8',6)],pos):
    im=Image.open(D+n+'.jpg').convert('RGB');a=np.asarray(im.filter(ImageFilter.GaussianBlur(1))).astype(np.int16)
    # smooth estimate of the plain background from the four corners
    h,w,_=a.shape;xx=np.linspace(0,1,w,dtype=np.float32)[None,:,None];yy=np.linspace(0,1,h,dtype=np.float32)[:,None,None]
    c=[np.median(a[s].reshape(-1,3),0) for s in (np.s_[:60,:60],np.s_[:60,-60:],np.s_[-60:,:60],np.s_[-60:,-60:])]
    bg=((c[0]*(1-xx)+c[1]*xx)*(1-yy)+(c[2]*(1-xx)+c[3]*xx)*yy)
    near=np.abs(a-bg).max(2)<thr
    lab,k=N.label(near);edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0};m=~np.isin(lab,list(edge))
    m=N.binary_opening(m,iterations=2);lab,k=N.label(m);sz=N.sum(m,lab,range(1,k+1));m=lab==1+int(np.argmax(sz));m=N.binary_closing(m,np.ones((110,1))) if n=='L7' else m;m=N.binary_erosion(m,iterations=2)
    ys,xs=np.where(m);r0,r1=ys.min(),ys.max()+1;l,r=xs.min(),xs.max()+1
    if n=='L7':r1-=14
    rgb=np.asarray(im);idx=N.distance_transform_edt(~m,return_indices=True)[1];rgb=rgb[idx[0],idx[1]]
    out=Image.fromarray(np.dstack([rgb,(m*255).astype(np.uint8)])[r0:r1,l:r]);W=1280 if n!='L6' else 720
    out=out.resize((W,round(out.height*W/out.width)),Image.LANCZOS);out.save(f'assets/{n}.webp',quality=82,exact=True)
    print(n,out.size,round(out.height/out.width,3));t=out.copy();t.thumbnail((980,420));S.paste(t,pp,t)
S.save('/tmp/cut.jpg')
