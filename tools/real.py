# Adds the real neighbourhood to a road made by routes.py: every building with its true shape, height and roof colour,
# real trees, bus stops, crossings, and a map of what the ground is.  real.py data.json workdir outdir
#  workdir (filled by tools/sources/fetch.py and tools/overture.py) holds: b.json (buildings), lu.json, inf.json, wa.json (Overture; wa.json only for a golf course), chm.npz (tree heights), hgt.npz (building heights), far.npy (satellite colours)
import sys,json,math,base64,re,numpy as np,shapely,shapely.affinity as af
from PIL import Image,ImageDraw,ImageFilter
from shapely.geometry import LineString,Polygon,Point
from scipy import ndimage as nd
SRC,D,OUT=sys.argv[1:4]
M=111320*math.cos(math.radians(1.75));MY=110574;d=json.load(open(SRC));ID=d['id']
dec=lambda k,s:np.frombuffer(base64.b64decode(d[k]),'<i4')/s
q=np.stack([dec('x',100),dec('z',100)],-1);line=LineString(np.vstack([q,q[:1]]) if d['loop'] else q);shapely.prepare(line)
XY=lambda c:np.stack([(np.asarray(c)[:,0]-29.7)*M,-(np.asarray(c)[:,1]+1.72)*MY],-1)
LO=lambda x,z:(29.7+np.asarray(x)/M,-1.72-np.asarray(z)/MY)
b64=lambda a,t:base64.b64encode(np.asarray(np.round(a)).astype(t).tobytes()).decode()
NEAR,FAR=430,1000;KEEP=json.load(open(sys.argv[4])) if len(sys.argv)>4 else {}
geo=lambda r:shapely.from_wkb(bytes.fromhex(r['geometry']))
def grid(a,box):
    W,S,E,N=box;h,w=a.shape[:2]
    def f(x,z,o=1):
        lo,la=LO(x,z);u=(lo-W)/(E-W)*w-.5;v=(N-la)/(N-S)*h-.5
        return nd.map_coordinates(a,[v,u],order=o,mode='nearest') if a.ndim==2 else np.stack([nd.map_coordinates(a[...,i],[v,u],order=o,mode='nearest') for i in range(3)],-1)
    return f
H=np.load(D+'/hgt.npz');hb=tuple(H['box']) if 'box' in H else (30.098,-1.971,30.137,-1.936);hh=grid(np.where(H['h']>0,H['h'],0).astype(np.float32),hb);hp=grid(np.clip(H['p'],0,1).astype(np.float32),hb)
import os
sb=json.load(open(D+'/far.json')) if os.path.exists(D+'/far.json') else (30.062,-2.008,30.172,-1.898);rgb=np.load(D+'/far.npy');sat=grid(rgb,sb)
c=np.load(D+'/chm.npz');R=6378137;cb=[c['b'][0]/R*180/math.pi]+[0]*3
lat=lambda y:math.degrees(2*math.atan(math.exp(y/R))-math.pi/2);cb=(math.degrees(c['b'][0]/R),lat(c['b'][1]),math.degrees(c['b'][2]/R),lat(c['b'][3]));chm=c['a']
# ---- buildings as one to four rectangles
def split(P,depth=0):
    r=P.minimum_rotated_rectangle if depth==0 else None
    return r
def rects(P):
    r=P.minimum_rotated_rectangle;k=np.array(r.exterior.coords);e=k[1]-k[0];f=k[2]-k[1]
    if np.hypot(*f)>np.hypot(*e):e=f
    an=math.atan2(e[1],e[0]);o=P.centroid;Q=af.rotate(P,-an,origin=o,use_radians=True);out=[]
    def go(S,n):
        a,b,c,dd=S.bounds;w,h=c-a,dd-b;fill=S.area/(w*h+1e-6)
        if n==0 or fill>.84 or min(w,h)<3:
            k=math.sqrt(min(1,max(.6,fill)));cx,cz=S.centroid.coords[0];w1,h1=w*(.5+.5*k),h*(.5+.5*k);out.append((cx if fill<.9 else (a+c)/2,cz if fill<.9 else (b+dd)/2,w1,h1));return
        best=None
        for ax in(0,1):
            L=w if ax==0 else h
            for t in np.linspace(.12,.88,14):
                cut=a+L*t if ax==0 else b+L*t
                A=S.intersection(shapely.box(a-1,b-1,cut,dd+1) if ax==0 else shapely.box(a-1,b-1,c+1,cut));B=S.difference(shapely.box(a-1,b-1,cut,dd+1) if ax==0 else shapely.box(a-1,b-1,c+1,cut))
                if A.is_empty or B.is_empty:continue
                s=A.envelope.area+B.envelope.area+4
                if best is None or s<best[0]:best=(s,A,B)
        if not best or best[0]>w*h*.95:return go(S,0)
        for X in best[1:]:
            for g in getattr(X,'geoms',[X]):
                if g.geom_type=='Polygon' and g.area>5:go(g,n-1)
    go(Q,2 if P.area>90 else 0);res=[]
    for cx,cz,w,h in out[:5]:
        p=af.rotate(Point(cx,cz),an,origin=o,use_radians=True);a=an
        if h>w:w,h,a=h,w,a+math.pi/2
        res.append((p.x,p.y,w,h,(a+math.pi)%(2*math.pi)-math.pi))
    return res
BLD=[];LAND=[];BLOCK=[];mask=[];gone=[Polygon(p) for p in KEEP.get('clear',[])];stops=[];sig={};names=[]
def roofcol(x,z,A):
    s=max(2,math.sqrt(A)*.25);o=np.array([(0,0),(s,s),(-s,s),(s,-s),(-s,-s)]);return sat(x+o[:,0],z+o[:,1]).mean(0)
for r in json.load(open(D+'/b.json')):
    g=geo(r)
    if g.geom_type=='MultiPolygon':g=max(g.geoms,key=lambda a:a.area)
    p=Polygon(XY(np.array(g.exterior.coords)[:,:2]))
    if not p.is_valid:p=p.buffer(0)
    if p.geom_type!='Polygon' or p.area<9:continue
    o=p.centroid;dist=line.distance(o)
    if dist>FAR or (dist>NEAR and p.area<40):continue
    nm=(r['names'] or {}).get('primary')
    for l in KEEP.get('land',[]):
        if p.contains(Point(*XY(np.array([l[1:3]]))[0])) and (len(l)<4 or p.area<l[3]):
            t=[line_.intersection(p.exterior) for line_ in (LineString([(o.x,o.y),(o.x+math.cos(a)*400,o.y+math.sin(a)*400)]) for a in np.arange(72)*2*math.pi/72)]
            LAND.append([l[0],round(o.x-q[0,0],1),round(o.y-q[0,1],1),[round(max(math.hypot(g2.x-o.x,g2.y-o.y) for g2 in getattr(i,'geoms',[i])),1) for i in t]]);break
    else:l=None
    if l:mask.append(p);continue
    # big modern buildings with a known look: their exact outline, a height and a kind of front
    for l in KEEP.get('blocks',[]):
        if p.contains(Point(*XY(np.array([l[1:3]]))[0])):
            if line.distance(p)<d['hw']+3.2: # the outline reaches into the road: cut that part off
                p=p.difference(line.buffer(d['hw']+3.2));p=max(getattr(p,'geoms',[p]),key=lambda a:a.area)
            BLOCK.append([l[0],l[3],l[4],[[round(x-q[0,0],1),round(z-q[0,1],1)] for x,z in np.array(shapely.geometry.polygon.orient(p.simplify(1.2)).exterior.coords)[:-1]]]);break
    else:l=None
    if l:mask.append(p);continue
    if any(g2.contains(o) for g2 in gone):mask.append(p);continue
    # factory halls: every big outline with the height and the roof colour the maps give
    if KEEP.get('sheds') and p.area>=KEEP['sheds'] and dist<650:
        if line.distance(p)<d['hw']+6:p=p.difference(line.buffer(d['hw']+6));p=max(getattr(p,'geoms',[p]),key=lambda a:a.area)
        if p.area<KEEP['sheds']*.6:continue
        a,b,c1,dd=p.bounds;gx,gz=np.meshgrid(np.linspace(a,c1,12),np.linspace(b,dd,12));m=shapely.contains_xy(p.buffer(-2),gx.ravel(),gz.ravel());gx,gz=gx.ravel()[m],gz.ravel()[m]
        if len(gx)<3:gx,gz=np.array([o.x]*3),np.array([o.y]*3)
        v=sat(gx,gz).mean(0)
        BLOCK.append(['',round(float(np.clip(np.percentile(hh(gx,gz),70),6,13)),1),'shed',[[round(x-q[0,0],1),round(z-q[0,1],1)] for x,z in np.array(shapely.geometry.polygon.orient(p.simplify(1.2)).exterior.coords)[:-1]],v]);mask.append(p);continue
    need=d['hw']+3.3-line.distance(p)
    if need>0:
        s=line.interpolate(line.project(o));vx,vz=o.x-s.x,o.y-s.y;l=math.hypot(vx,vz)
        if need>9 or l<d['hw']+3:continue
        p=af.translate(p,vx/l*need,vz/l*need)
        if line.distance(p)<d['hw']+2.6:continue
        o=p.centroid
    mask.append(p);bx=p.buffer(-.8) if p.area>40 else p;bx=p if bx.is_empty or bx.geom_type!='Polygon' else bx
    a,b,c1,dd=bx.bounds;gx,gz=np.meshgrid(np.linspace(a,c1,9),np.linspace(b,dd,9));m=shapely.contains_xy(bx,gx.ravel(),gz.ravel());gx,gz=gx.ravel()[m],gz.ravel()[m]
    if len(gx)==0:gx,gz=np.array([o.x]),np.array([o.y])
    v=hh(gx,gz);w=hp(gx,gz);h=float(np.percentile(v[w>.3],60)) if (w>.3).any() else 3.4
    col=roofcol(o.x,o.y,p.area);rs=rects(p) if dist<NEAR else [max(rects(p),key=lambda t:t[2]*t[3])]
    n=len(BLD)
    for x,z,w1,h1,an in rs:BLD.append((dist,x,z,w1,h1,an,h,col,n,p.area))
# the satellite sees roofs through haze and mixed with the ground, so each hall gets the nearest of the usual metal roof colours. The brightest roofs count as white
SH=[b for b in BLOCK if b[2]=='shed']
if SH:
    V=np.array([b[4] for b in SH]);top=V[V.mean(1)>=np.percentile(V.mean(1),88)].mean(0);cnt={}
    for b in SH:
        r_,g_,b_=b[4]/top;m_=(r_+g_+b_)/3
        n_='blue' if b_>g_*1.12 and b_>r_*.96 else 'maroon' if r_>g_*1.18 and m_<.5 else 'red' if r_>g_*1.18 else 'brick' if r_>g_*1.08 else 'white' if m_>.8 else 'green' if g_>r_*.97 and g_>b_*1.02 else 'grey'
        cnt[n_]=cnt.get(n_,0)+1;b[4]=dict(blue='#4b80b4',maroon='#7a3a34',red='#a8473d',brick='#bd7355',white='#dfe2df',green='#a7c6b0',grey='#9fa7a9')[n_]
    print('halls',cnt)
print('rectangles',len(BLD),'from',len(mask),'buildings')
# roof colours: stretch the satellite colours, which blur roofs with the ground beside them
C=np.array([b[7] for b in BLD]);med=np.median(C,0);dev=(C-med)/med;dev=dev*np.array([2.2]*3);base=np.array([.40,.245,.175]);lin=np.clip(base*(1+dev),.03,.95)
print('satellite roof median',med,'spread',np.percentile(dev,[5,50,95],axis=0).round(2).tolist())
rows=[]
for b,cl in zip(BLD,lin):
    dist,x,z,w1,h1,an,h,_,n,ar=b;c8=np.clip(cl**(1/2.2)*255,0,255).astype(int);rows.append([(x-q[0,0])*10,(z-q[0,1])*10,w1*10,h1*10,an*1000,h*10,(c8[0]>>3)<<10|(c8[1]>>3)<<5|c8[2]>>3,n%32000,min(32000,ar),min(32000,dist*10)])
bld=np.array(rows)
# ---- what the ground is, about one metre for each dot: red = asphalt, green = grass and trees, blue = paving stones
x0,z0=q.min(0)-380;x1,z1=q.max(0)+380;SZ=max(x1-x0,z1-z0);cx,cz=(x0+x1)/2,(z0+z1)/2;x0,z0=cx-SZ/2,cz-SZ/2;N=2048;k=N/SZ
gx,gz=np.meshgrid(x0+(np.arange(N)+.5)/k,z0+(np.arange(N)+.5)/k);s=sat(gx,gz)
gr=np.clip((s[...,1]/s[...,0]-KEEP.get('dry',.80))/.32,0,1)*np.clip(1.5-s.mean(-1)/1400,0,1)
CH=grid(chm.astype(np.float32),cb)(gx,gz);gr=np.maximum(gr*.9,np.clip(CH/4,0,1)*.8)
def layer(polys=[],lines=[],val=255):
    im=Image.new('L',(N*2,N*2),0);w=ImageDraw.Draw(im);T=lambda c:[((x-x0)*k*2,(z-z0)*k*2) for x,z in c]
    for p in polys:w.polygon(T(p),fill=val)
    for c,wd in lines:
        w.line(T(c),fill=val,width=max(2,round(wd*k*2)),joint='curve')
        for e in c:
            X,Y=T([e])[0];rr=wd*k;w.ellipse((X-rr,Y-rr,X+rr,Y+rr),fill=val)
    return np.asarray(im.resize((N,N),Image.BOX),np.float32)/255
seg=[]
for r in json.load(open(D+'/seg.json')) :
    g=geo(r)
    if g.geom_type!='LineString':continue
    co=XY(np.array(g.coords)[:,:2])
    if co[:,0].max()<x0 or co[:,0].min()>x1 or co[:,1].max()<z0 or co[:,1].min()>z1:continue
    f=(r.get('road_surface') or [{}]);f=f[0].get('value') if isinstance(f,list) and f and isinstance(f[0],dict) else None
    nm=(r['names'] or {}).get('primary') if r['names'] else None
    if nm in KEEP.get('tar',[]) or r['class'] in KEEP.get('tar_class',[]):f='paved' # streets we know are tarred, from photos
    seg.append((r['class'],f,co,nm))
WD=dict(motorway=9,trunk=9,primary=8,secondary=9,tertiary=8.4,unclassified=6.4,residential=5.6,living_street=5,service=4.5,footway=2,path=1.8,steps=2,pedestrian=4,track=3)
if 'service' in KEEP.get('tar_class',[]):WD['service']=7.5
paved=[(c,WD.get(a,3)) for a,f,c,n in seg if f in('paved',None) and a in('motorway','trunk','primary','secondary','tertiary') or f=='paved' and a in WD and a not in('footway','path','steps','pedestrian')]
brick=[(c,WD.get(a,3)) for a,f,c,n in seg if a in('footway','pedestrian','steps')]
dirt=[(c,WD.get(a,3)) for a,f,c,n in seg if a in('unclassified','residential','living_street','service','track','path') and f!='paved']
lu=[(r,geo(r)) for r in json.load(open(D+'/lu.json'))];inf=[(r,geo(r)) for r in json.load(open(D+'/inf.json'))]
ring=lambda g:[XY(np.array(p.exterior.coords)[:,:2]) for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon']
park=[c for r,g in inf if r['class'] in('parking','parking_space') for c in ring(g)]+[np.array(p) for p in KEEP.get('paved',[])]
grass=[c for r,g in lu if r['class'] in('grass','garden','park') for c in ring(g)]+[np.array(p) for p in KEEP.get('grass',[])]
hard=[c for r,g in lu if r['class']=='pitch' for c in ring(g)]
A=np.maximum(layer(park),layer(lines=paved));Dd=layer(lines=dirt);B=np.maximum(np.maximum(layer(lines=brick),.5*Dd),layer([np.array(p) for p in KEEP.get('brick',[])]))
KG=layer([np.array(p) for p in KEEP.get('grass',[])]);B=B*(1-KG);G=np.clip(np.maximum(gr,.75*layer(grass)),0,1)*(1-A)*(1-np.minimum(1,B*1.7));G=np.maximum(G,layer([np.array(p) for p in KEEP.get('grass',[])])*(1-A)*(1-B))
if KEEP.get('lawn'):G=np.maximum(G,layer([np.array(p) for p in KEEP['lawn']]+([q] if KEEP.get('lawn_inside') else []))*.9*(1-A)*(1-np.minimum(1,B*1.7)))
# a golf course: rough grass, then mown grass (red + green) and sand (green + blue), which the ground shader knows
WATER=[];FLAG=[];Bl=B*(1-A);wet=[]
if KEEP.get('golf'):
    of=lambda *k:[c for r,g in lu if r['class'] in k for c in ring(g)]
    G=np.maximum(G,layer(of('rough'))*.9*(1-A)*(1-np.minimum(1,B*1.7)));mow=layer(of('fairway','green','tee'));sand=layer(of('bunker'))
    A=np.maximum(A*(1-sand),mow*(1-sand));G=np.maximum(G*(1-mow),np.maximum(mow,sand));Bl=np.maximum(Bl*(1-mow),sand)
    for r in json.load(open(D+'/wa.json')):
        g=geo(r)
        if r['class'] in('lake','pond','water') and g.area>0:
            p=Polygon(ring(g)[0]).simplify(.8)
            if line.distance(p)<700 and p.area>150:wet.append(p);WATER.append([[round(x-q[0,0],1),round(z-q[0,1],1)] for x,z in np.array(shapely.geometry.polygon.orient(p).exterior.coords)[:-1]])
    for c in of('green'):
        p=Polygon(c)
        if line.distance(p)<700:FLAG.append([round(p.centroid.x-q[0,0],1),round(p.centroid.y-q[0,1],1)])
    print('golf: water',len(WATER),'greens',len(FLAG),'bunkers',len(of('bunker')))
# a big lake beside the road: its outline near the road, and sand along the beaches
SHORE=None
if d.get('lake'):
    g=max((geo(r) for r in json.load(open(D+'/wa.json')) if r['class']=='lake'),key=lambda a:a.area);g=shapely.transform(g,XY);a=line.bounds
    L=g.intersection(shapely.box(a[0]-900,a[1]-900,a[2]+900,a[3]+900)).simplify(.7);L=max(getattr(L,'geoms',[L]),key=lambda e:e.area);wet.append(L);SHORE=[d['lake'],[[round(x-q[0,0],1),round(z-q[0,1],1)] for x,z in np.array(L.exterior.coords)[:-1]]]
    for b_ in KEEP.get('beach',[]):
        e=L.exterior.buffer(b_[4]).intersection(shapely.box(*XY(np.array([[b_[0],b_[3]]]))[0],*XY(np.array([[b_[2],b_[1]]]))[0]));k_=layer([np.array(p.exterior.coords) for p in getattr(e,'geoms',[e])]);k_=nd.gaussian_filter(k_,1.2)
        A=A*(1-k_);G=np.maximum(G,k_);Bl=np.maximum(Bl*(1-G+k_),k_)
Image.fromarray((np.stack([A,G,Bl],-1)*255).astype(np.uint8)).save(f'{OUT}/{ID}-ground.webp',quality=72,method=6)
def along(x,z):
    s=line.project(Point(x,z));i=int(s/line.length*len(q))%len(q);t=q[(i+1)%len(q)]-q[i-1];t/=np.hypot(*t);v=np.array([x,z])-q[i];return i,(1 if -t[1]*v[0]+t[0]*v[1]>0 else -1),line.distance(Point(x,z))
# ---- trees: the tops in the tree height map, away from roads and houses
hm=nd.gaussian_filter(chm.astype(np.float32),1.1);top=(nd.maximum_filter(hm,5)==hm)&(hm>2.4);j,i=np.nonzero(top)
lo=cb[0]+(i+.5)/chm.shape[1]*(cb[2]-cb[0]);la=cb[3]-(j+.5)/chm.shape[0]*(cb[3]-cb[1]);P=XY(np.stack([lo,la],-1));ht=chm[j,i];dist=shapely.distance(shapely.points(P),line)
tree=shapely.STRtree(mask);ok=np.zeros(len(P),bool);hit=set(tree.query(shapely.points(P),predicate='intersects')[0].tolist())
gi=((P[:,0]-x0)*k).astype(int);gj=((P[:,1]-z0)*k).astype(int);T=[]
rng=np.random.default_rng(5)
for n in range(len(P)):
    dd=dist[n]
    if dd>FAR*.8 or dd<d['hw']+2.6 or n in hit or any(p.contains(Point(P[n])) for p in wet):continue
    if dd<d['hw']+8:
        i_,s_,_=along(*P[n])
        if any(a<=i_<b and s_==c for a,b,c in KEEP.get('track',[])):continue
    if 0<=gi[n]<N and 0<=gj[n]<N and (A[gj[n],gi[n]]>.4 or Dd[gj[n],gi[n]]>.5):continue
    if dd>NEAR and ht[n]<5:continue
    T.append([(P[n,0]-q[0,0])*10,(P[n,1]-q[0,1])*10,float(ht[n])*10])
# parks where photos show more trees than the tree map: [polygon corners in degrees, metres between trees]
for co,gap in KEEP.get('woods',[]):
    w_=Polygon(XY(np.array(co)));a_=w_.bounds;have=[(t[0]/10+q[0,0],t[1]/10+q[0,1]) for t in T]
    for _ in range(int(w_.area/gap**2*14)):
        x,z=rng.uniform(a_[0],a_[2]),rng.uniform(a_[1],a_[3]);o=Point(x,z)
        if not w_.contains(o) or line.distance(o)<d['hw']+4 or any(math.hypot(x-e[0],z-e[1])<gap for e in have) or any(p.contains(o) for p in wet) or len(tree.query(o.buffer(3.4),predicate='intersects')):continue
        i_,j_=int((x-x0)*k),int((z-z0)*k)
        if A[j_,i_]>.3 or Dd[j_,i_]>.4 or Bl[j_,i_]>.5:continue
        have.append((x,z));T.append([(x-q[0,0])*10,(z-q[0,1])*10,rng.uniform(6,13)*10])
print('trees',len(T))
# ---- things beside the road
bus=[];cross=[]
for r,g in inf:
    if r['class'] not in('bus_stop','crossing'):continue
    x,z=XY(np.array([g.centroid.coords[0][:2]]))[0]
    if not(x0<x<x1 and z0<z<z1):continue
    i,sd,l=along(x,z)
    if r['class']=='bus_stop' and l<18 and all(abs(i-b[0])>8 or b[1]!=sd for b in bus):bus.append([i,sd,(r['names'] or {}).get('primary') or ''])
    if r['class']=='crossing' and l<5 and all(abs(i-b)>6 for b in cross):cross.append(i)
cross+=KEEP.get('cross',[]);bus=[[i,s,KEEP.get('bus_names',{}).get(n,n)] for i,s,n in bus] # crossings seen in photos, and names to change
sg=[];used=set()
for a,f,c,n in seg:
    if not n or not re.match(r'K[GKN] \d+',n):continue
    for e in(c[0],c[-1]):
        if line.distance(Point(*e))<7:
            m=c[len(c)//2];i,sd,_=along(*(c[1] if e is c[0] else c[-2]));
            if (n,i//30) in used or any(abs(i-g[0])<3 and g[1]==sd for g in sg):continue
            used.add((n,i//30));sg.append([i,sd,n.replace('Avenue','Ave').replace('Street','St').replace('Road','Rd')])
CAR=[]
for c in park:
    P=Polygon(c).buffer(-2)
    if P.is_empty or P.area<150:continue
    r=np.array(P.minimum_rotated_rectangle.exterior.coords);e=r[1]-r[0];f=r[2]-r[1];L1,L2=np.hypot(*e),np.hypot(*f);a=math.atan2(e[1],e[0])
    for v in np.arange(2.6,L2-2.6,8.2):
        for u in np.arange(1.5,L1-1.5,2.7):
            x,z=r[0]+e/L1*u+f/L2*v
            if rng.random()<.3 and P.contains(Point(x,z)) and not any(Polygon(e).contains(Point(x,z)) for e in KEEP.get('nocars',[])) and line.distance(Point(x,z))>d['hw']+7 and not len(tree.query(Point(x,z).buffer(2.6),predicate='intersects')):CAR.append([(x-q[0,0])*10,(z-q[0,1])*10,(a+math.pi/2+(math.pi if rng.random()<.5 else 0))*1000])
if len(CAR)>420:CAR=[CAR[i] for i in sorted(rng.choice(len(CAR),420,replace=False))]
print('parked cars',len(CAR),'landmarks',[l[0] for l in LAND]);print('bus stops',bus);print('crossings',cross);print('street signs',sg)
Image.fromarray((np.clip(rgb/2700,0,1)**(1/2.2)*255).astype(np.uint8)).save(f'{OUT}/{ID}-sky.webp',quality=80,method=6)
L=[LO(0,0)]
d['real']=dict(b=b64(bld[:,[0,1,2,3,4,5,6,7,8,9]].ravel(),'<i2'),nb=len(bld),t=b64(np.array(T).ravel(),'<i2'),nt=len(T),g=[x0,z0,SZ],sat=[(sb[0]-29.7)*M,-(sb[3]+1.72)*MY,(sb[2]-29.7)*M,-(sb[1]+1.72)*MY],land=LAND,block=BLOCK,water=WATER,shore=SHORE,flags=FLAG,track=KEEP.get('track',[]),open=KEEP.get('open',[]),flat=KEEP.get('flat',[]),places=[[n,round(x-q[0,0],1),round(z-q[0,1],1),a+math.pi] for n,x,z,a in KEEP.get('places',[])],cars=b64(np.array(CAR or [[0]*3]).ravel(),'<i2'),nc=len(CAR),bus=bus,cross=cross,signs=sg)
d['bd']=b64(np.zeros(7),'<i2');d['nb']=0
d['credit']='Roads and buildings © OpenStreetMap contributors, Overture Maps Foundation (ODbL). Building heights: Google Open Buildings 2.5D (CC BY 4.0). Trees: Meta and WRI canopy map (CC BY 4.0). Land colours: contains modified Copernicus Sentinel data 2026. Hills: Mapzen Terrain Tiles on AWS.'
s=json.dumps(d,separators=(',',':'));open(f'{OUT}/{ID}.json','w').write(s);print('KB',len(s)//1000)
