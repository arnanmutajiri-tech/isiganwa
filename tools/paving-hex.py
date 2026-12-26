# Makes assets/paving-hex.webp: the six-sided grey-brown blocks of the pavements in Nyamirambo, dusty and worn. It repeats every 1.8 m.
#   python3 tools/paving-hex.py     (needs numpy and Pillow)
import numpy as np
from PIL import Image,ImageFilter
N=1024;C,R=6,6 # blocks across and rows down
r=np.random.default_rng(7);y,x=np.mgrid[0:N,0:N].astype(np.float32);px=N/C;py=N/R
best=np.full((N,N),1e9,np.float32);two=best.copy();idx=np.zeros((N,N),int)
for j in range(-1,R+1):
    for i in range(-1,C+1):
        cx=(i+.5*(j%2)+.25)*px;cy=(j+.5)*py;d=np.hypot(x-cx,(y-cy)*1.1547/1.1547);k=(j%R)*C+(i%C)
        m=d<best;two=np.where(m,best,np.minimum(two,d));idx=np.where(m,k,idx);best=np.where(m,d,best)
gap=np.clip((two-best-5)/9,0,1);tone=r.normal(1,.075,R*C)[idx];hue=r.normal(0,1,R*C)[idx]
base=np.array([138,121,106],np.float32)*tone[...,None]+hue[...,None]*np.array([5,0,-4],np.float32)
def noise(s):
    a=r.normal(0,1,(s,s)).astype(np.float32);return np.asarray(Image.fromarray(np.tile(a,(3,3))).resize((3*N,3*N),Image.BICUBIC))[N:2*N,N:2*N]
base*=(1+.05*noise(8)+.05*noise(64)+.07*noise(400))[...,None]
dust=np.clip(.35+.3*noise(6),0,.75)[...,None];base=base*(1-dust*.45)+np.array([158,118,88],np.float32)*dust*.45
out=base*gap[...,None]+np.array([84,64,50],np.float32)*(1-gap[...,None])
Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save('assets/paving-hex.webp',quality=70)
