# Builds src/track-data.js from the Overture extracts and height tiles.  track.py mapdir out.js
import sys,json,math,heapq,glob,collections,shapely,numpy as np
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
from PIL import Image,ImageDraw
D,out=sys.argv[1:3]; W,S,E,N=30.02,-1.995,30.07,-1.955
HW=5.0
seg=json.load(open(D+'/seg.json')); bld=json.load(open(D+'/bld.json'))
px=lambda x,y:(W+x*(E-W)/1500, N-y*(E-W)/1500)
way=[px(826,700),px(1100,480),px(1160,350),px(1068,265),px(920,420),px(872,550)]
# graph over the main roads
key=lambda c:(round(c[0],6),round(c[1],6))
M=111320*math.cos(math.radians(1.975)); MY=110574
G=collections.defaultdict(list); roads=[]
for r in seg:
    g=shapely.from_wkb(bytes.fromhex(r['geometry']))
    if g.geom_type!='LineString': continue
    c=list(g.coords); roads.append((r['class'],c))
    if r['class']=='secondary':
        for a,b in zip(c,c[1:]):
            d=math.hypot((a[0]-b[0])*M,(a[1]-b[1])*MY); G[key(a)].append((key(b),d)); G[key(b)].append((key(a),d))
near=lambda p:min(G,key=lambda k:math.hypot((k[0]-p[0])*M,(k[1]-p[1])*MY))
def path(a,b):
    Q=[(0,a,None)];pr={}
    while Q:
        d,u,p=heapq.heappop(Q)
        if u in pr: continue
        pr[u]=p
        if u==b: break
        for v,w in G[u]:
            if v not in pr: heapq.heappush(Q,(d+w,v,u))
    o=[b]
    while pr[o[-1]]: o.append(pr[o[-1]])
    return o[::-1]
w=[near(p) for p in way]; P=[]
for a,b in zip(w,w[1:]+w[:1]): P+=path(a,b)[:-1]
# drop out-and-back spurs
ch=True
while ch:
    ch=False
    for i in range(len(P)):
        if P[i-1]==P[(i+1)%len(P)]:
            for j in sorted({i,(i+1)%len(P)},reverse=True): P.pop(j)
            ch=True;break
P=np.array(P); o=P.mean(0); XY=lambda c:np.stack([(np.asarray(c)[:,0]-o[0])*M,-(np.asarray(c)[:,1]-o[1])*MY],-1)
q=XY(P); 
def resample(q,step):
    q=np.vstack([q,q[:1]]);s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];n=int(round(s[-1]/step))
    t=np.arange(n)*s[-1]/n;return np.stack([np.interp(t,s,q[:,k]) for k in range(q.shape[1])],-1),s[-1]
def smooth(a,sig):
    n=len(a);f=np.fft.fftfreq(n);return np.fft.ifft(np.fft.fft(a,axis=0)*np.exp(-2*(math.pi*f*sig)**2)[:,None],axis=0).real
q,L=resample(q,2); q=smooth(q,6); q,L=resample(q,2); q=smooth(q,3)
# tighten limit: smooth more only where the bend is too sharp
for _ in range(60):
    d=np.roll(q,-1,0)-q; h=np.unwrap(np.arctan2(d[:,1],d[:,0])); k=np.abs((np.diff(np.r_[h[-1]-round((h[-1]-h[0])/(2*math.pi))*2*math.pi,h])))/np.hypot(*d.T)
    bad=k>1/16
    if not bad.any(): break
    m=np.clip(smooth(bad[:,None].astype(float),8)*6,0,1); q=q*(1-m)+smooth(q,4)*m
q,L=resample(q,2)
# heights
z=14;n=2**z*256;T={}
for f in glob.glob(D+'/dem/*.png'):
    x,y=map(int,f.split('/')[-1][:-4].split('_'));a=np.asarray(Image.open(f).convert('RGB')).astype(float);T[x,y]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
xs=sorted({k[0] for k in T});ys=sorted({k[1] for k in T});big=np.block([[T[x,y] for x in xs] for y in ys])
kx=np.exp(-np.arange(-4,5)**2/4.);kx/=kx.sum()
for ax in(0,1): big=np.apply_along_axis(lambda v:np.convolve(np.pad(v,4,'edge'),kx,'valid'),ax,big)
def el(x,zz):
    lon=o[0]+x/M;lat=o[1]-zz/MY
    X=(lon+180)/360*n-xs[0]*256-.5;Y=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n-ys[0]*256-.5
    X=np.clip(X,0,big.shape[1]-1.001);Y=np.clip(Y,0,big.shape[0]-1.001);i=X.astype(int);j=Y.astype(int);u=X-i;v=Y-j
    return (big[j,i]*(1-u)+big[j,i+1]*u)*(1-v)+(big[j+1,i]*(1-u)+big[j+1,i+1]*u)*v
h=smooth(el(q[:,0],q[:,1])[:,None],22)[:,0]; base=h.min(); 
g=np.gradient(h)/2; d=np.roll(q,-1,0)-q
print('lap',round(L),'m  points',len(q),' height range',round(h.min()),round(h.max()),' steepest %',round(100*abs(g[2:-2]).max(),1),' tightest radius',round(1/k.max(),1))
x0,x1=q[:,0].min()-420,q[:,0].max()+420;z0,z1=q[:,1].min()-420,q[:,1].max()+420
def grid(x0,z0,x1,z1,st):
    a=np.arange(x0,x1+st,st);b=np.arange(z0,z1+st,st);X,Z=np.meshgrid(a,b)
    return dict(x=round(float(x0),1),z=round(float(z0),1),st=st,nx=len(a),nz=len(b),h=[int(v) for v in np.round((el(X,Z)-base)*10).ravel()])
near_g=grid(x0,z0,x1,z1,15); wx=(np.array([W,E])-o[0])*M; wz=-(np.array([N,S])-o[1])*MY
far_g=grid(wx[0]+20,wz[0]+20,wx[1]-20,wz[1]-20,70)
line=LineString(np.vstack([q,q[:1]])); B=[]
import random; random.seed(4)
for r in bld:
    g=shapely.from_wkb(bytes.fromhex(r['geometry']))
    if g.geom_type=='MultiPolygon': g=max(g.geoms,key=lambda a:a.area)
    p=shapely.Polygon(XY(np.array(g.exterior.coords)[:,:2])); dd=p.distance(line)
    if dd>230 or p.area<14: continue
    m=p.minimum_rotated_rectangle
    if m.geom_type!='Polygon': continue
    if m.distance(line)<HW+4: 
        # move small ones back a little, drop the rest
        c=m.centroid; near_p=line.interpolate(line.project(c)); vx,vz=c.x-near_p.x,c.y-near_p.y; l=math.hypot(vx,vz)
        if l<HW+2: continue
        need=HW+4.3-m.distance(line)
        if need>5: continue
        m=shapely.affinity.translate(m,vx/l*need,vz/l*need)
        if m.distance(line)<HW+3.6: continue
    c=np.array(m.exterior.coords);a=c[1]-c[0];b=c[2]-c[1];la,lb=np.hypot(*a),np.hypot(*b)
    ht=r.get('height') or 0
    B.append([int(m.centroid.x*10),int(m.centroid.y*10),int(la*10),int(lb*10),int(math.atan2(a[1],a[0])*1000),int(ht*10),int(min(dd,999))])
R=[]
box=shapely.geometry.box(x0+250,z0+250,x1-250,z1-250)
for c,co in roads:
    if c in('footway','path','steps','cycleway'): continue
    l=LineString(XY(np.array(co)[:,:2])).intersection(box)
    for p in getattr(l,'geoms',[l]):
        if p.geom_type!='LineString' or p.length<8 or p.distance(line)>230: continue
        if p.within(line.buffer(9)): continue
        R.append([1 if c in('secondary','tertiary') else 0]+[int(round(v*2)) for xy in p.simplify(.5).coords for v in xy])
data=dict(hw=HW,step=L/len(q),road=[int(round(v*100)) for a,b in zip(q,h-base) for v in(a[0],b,a[1])],near=near_g,far=far_g,buildings=[v for b in B for v in b],streets=R,base=round(float(base)))
s="// Made by tools/track.py. Roads and buildings: © OpenStreetMap contributors, Overture Maps Foundation (ODbL). Heights: Terrain Tiles (AWS).\nexport default "+json.dumps(data,separators=(',',':'))+";\n"
open(out,'w').write(s);print('buildings',len(B),'streets',len(R),'bytes',len(s))
sc=.45;im=Image.new('RGB',(int((x1-x0)*sc),int((z1-z0)*sc)),'white');dr=ImageDraw.Draw(im)
for b in B: X,Z=b[0]/10-x0,b[1]/10-z0;dr.rectangle([X*sc-1.5,Z*sc-1.5,X*sc+1.5,Z*sc+1.5],fill='#bbb')
dr.line([((a-x0)*sc,(b-z0)*sc) for a,b in q],fill='red',width=4);im.save(D+'/t.png')
np.save(D+'/h.npy',h)
