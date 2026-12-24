# Makes the pictures that dress the real Kigali road, from Arnan's own pictures (home, apartment block, moto taxi, paving).
# street-pics.py <folder with home.jpg block.jpg moto.jpg paving.jpg>
import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
D=sys.argv[1];op=lambda n:Image.open(f'{D}/{n}.jpg').convert('RGB');W,H=2048,1024;S=Image.new('RGBA',(W,H),(0,0,0,0));R={}
def put(n,im,x,y,w,h):S.paste(im.resize((w,h),Image.LANCZOS),(x,y));R[n]=[round(v,5) for v in((x+1.5)/W,1-(y+h-1.5)/H,(x+w-1.5)/W,1-(y+1.5)/H)]
put('block',op('block').crop((335,255,2255,1322)).convert('RGBA'),0,0,1150,640)
# home: only its wall, hedge and gate; the stretch with the signpost is left out
h=op('home');put('gate',h.crop((420,682,1190,1140)).convert('RGBA'),0,650,770,366);put('wall',h.crop((1880,700,2570,1140)).convert('RGBA'),780,650,640,366)
# moto: cut out of its white background, spokes too
a=np.asarray(op('moto')).astype(np.int16);lo=a.min(2);sat=a.max(2)-lo;y=np.arange(a.shape[0])[:,None];white=(lo>236)|((sat<16)&(lo>165)&(y>a.shape[0]*.77));lab,n=nd.label(white);sz=np.bincount(lab.ravel());edge=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]);cut=np.zeros(n+1,bool);cut[edge]=1;cut[(sz>420)]=1;cut[0]=0
al=~cut[lab];al=nd.binary_opening(al,iterations=1);l2,m=nd.label(al);s2=np.bincount(l2.ravel());s2[0]=0;al=l2==s2.argmax()
ys,xs=np.where(al);box=(xs.min()-4,ys.min()-4,xs.max()+5,ys.max()+5);m=Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))
# the colour next to the edge runs on under the cut, so no white line shows
ix=nd.distance_transform_edt(~nd.binary_erosion(al,iterations=3),return_distances=False,return_indices=True);c=a[ix[0],ix[1]].astype(np.uint8);im=Image.fromarray(np.where(nd.binary_erosion(al,iterations=2)[...,None],a.astype(np.uint8),c)).convert('RGBA');im.putalpha(m);im=im.crop(box);w=880;put('moto',im,1160,2,w,int(w*im.height/im.width))
S.save('assets/kigali-street.webp',quality=86,method=6);print(R,im.size)
# paving: the pattern comes back after two thirds of the picture
P=np.asarray(op('paving')).astype(np.float32);n=1366;o=300;f=60;t=P[o:o+n,o:o+n].copy();k=np.linspace(0,1,f)
t[:,-f:]=t[:,-f:]*(1-k)[None,:,None]+P[o:o+n,o-f:o]*k[None,:,None];top=P[o-f:o,o:o+n].copy();t[-f:]=t[-f:]*(1-k)[:,None,None]+top*k[:,None,None]
Image.fromarray(t.clip(0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save('assets/paving-clay.webp',quality=84,method=6)
# clay roof tiles, drawn: eight across, six up
rng=np.random.default_rng(4);N=512;Y,X=np.mgrid[0:N,0:N];u=X/N*8;v=Y/N*6;cx=(u%1);cy=(v%1);tone=rng.normal(1,.1,(6,8));hue=rng.normal(0,.05,(6,8));i,j=v.astype(int),u.astype(int)
sh=.55+.5*np.sin(np.pi*np.clip(cx*1.25,0,1))**.7;sh[cx>.8]=.42;sh*=.72+.36*cy;sh[cy<.08]*=.55;g=sh*tone[i,j]*(1+.05*nd.gaussian_filter(rng.normal(0,1,(N,N)),1.2,mode='wrap')*3)
Image.fromarray((np.stack([g*(1+hue[i,j])*214,g*132,g*(1-hue[i,j])*98],-1)).clip(0,255).astype(np.uint8)).save('assets/clay-tiles.webp',quality=82,method=6)
