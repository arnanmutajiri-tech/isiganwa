# Paves the square between KG 17 Avenue and BK Arena in the ground map of the Amahoro road (it was bare earth on the map, but
# Arnan's photo shows light paving). Run once after tools/real.py.   python3 tools/arena-square.py data/zaria-loop
import sys,json,math,base64,numpy as np
from PIL import Image,ImageDraw,ImageFilter
f=sys.argv[1];D=json.load(open(f+'.json'));d=D['real'];ox,oz=[np.frombuffer(base64.b64decode(D[k]),'<i4')[0]/100 for k in 'xz'];x0,z0,w=d['g'];im=Image.open(f+'-ground.webp').convert('RGB');n=im.width
_,X,Z,rad=next(l for l in d['land'] if l[0]=='BK Arena')
arc=lambda k,a,b:[(X+math.cos(i/72*2*math.pi)*k,Z+math.sin(i/72*2*math.pi)*k) for i in np.linspace(a,b,40)]
m=Image.new('L',(n*2,n*2));ImageDraw.Draw(m).polygon([((x+ox-x0)/w*n*2,(z+oz-z0)/w*n*2) for x,z in arc(70,35.5,48.5)+arc(137,47,36.5)],fill=255)
m=np.asarray(m.filter(ImageFilter.GaussianBlur(1.5)).resize((n,n)),float)[...,None]/255;a=np.asarray(im,float);free=np.clip(1-a[...,:1]/255*1.6,0,1);k=m*free
Image.fromarray(np.uint8(np.clip(a*(1-k)+k*np.array([0,0,255.]),0,255))).save(f+'-ground.webp',quality=78,method=6)
