# Makes assets/paving-zigzag.webp from Arnan's own photo of the pavement across the road from BK Arena.
#   python3 tools/paving-photo.py photo.jpg     (needs opencv-python and numpy)
# The photo is flattened as if seen from straight above, then cut along the pattern of the pavers so that it repeats.
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]);f,h,vh,S=1130,1.5,735,400 # focal length and horizon in pixels, camera height in metres, pixels per metre
X,Z=np.meshgrid(np.linspace(-1.1,1.0,840),np.linspace(3.5,2.06,576));top=cv2.remap(im,(439+X*f/Z).astype(np.float32),(vh+h*f/Z).astype(np.float32),cv2.INTER_CUBIC)
a,b=np.array([103,5.]),np.array([-4.5,50.3]);along,across,O=3*(a+2*b),2*(2*b-a),np.array([462,20.]) # how the pavers repeat
low=cv2.GaussianBlur(top,(0,0),60).astype(np.float32);mean=low[150:420,300:560].mean((0,1));top=np.clip(top/low*mean,0,255).astype(np.float32)
def cut(ds,dt,n=512):
    s,t=np.meshgrid((np.arange(n)+.5)/n+ds,(np.arange(n)+.5)/n+dt);return cv2.remap(top,(O[0]+s*across[0]+t*along[0]).astype(np.float32),(O[1]+s*across[1]+t*along[1]).astype(np.float32),cv2.INTER_CUBIC)
def ramp(n=512,m=60):return np.clip(np.arange(n)/m,0,1).astype(np.float32)
w=ramp()[None,:,None];A=cut(0,0)*w+cut(1,0)*(1-w);w=ramp()[:,None,None];B=cut(0,1)*(1);w1=ramp()[None,:,None];B=B*w1+cut(1,1)*(1-w1);T=A*w+B*(1-w)
T=cv2.resize(np.tile(T,(2,3,1)),(1024,1024),interpolation=cv2.INTER_AREA) # 2.2 m by 2.1 m
r=np.random.default_rng(4);g=cv2.resize(np.pad(r.normal(0,1,(6,6)),1,mode='wrap'),(1366,1366),interpolation=cv2.INTER_CUBIC)[171:1195,171:1195];T*=(1+.035*g)[...,None]
cv2.imwrite('assets/paving-zigzag.webp',np.clip(T*1.08,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,72])
