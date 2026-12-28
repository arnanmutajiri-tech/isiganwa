# Finds the small real streets that leave a loop and come back to it, above all stone roads and dirt roads, and adds them to
# "forks" in data/<road>.json (made after tools/forks.py; run both again when a loop changes).
#   more-roads.py streets.json [road ids]      streets.json: tools/overture.py transportation segment
import sys,json,math,base64,heapq,re,os,numpy as np,shapely
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from forks import line,key,smooth,M
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OK=dict(residential=1,unclassified=1,tertiary=1,secondary=1.1,living_street=1,service=1.1,track=1,path=1.1,unknown=1.2)
SURF={'paving_stones':1,'unpaved':2,'dirt':2,'gravel':2,'paved':0}
GUESS=dict(residential=2,unclassified=2,living_street=2,service=2,track=2,path=2,unknown=2,tertiary=0,secondary=0) # where the map does not say
HW=[3.5,3.1,2.8]
src=open(HERE+'/src/rough.js').read();QUIET=json.loads(re.search(r'const QUIET=(\[\[.*?\]\]);',src)[1]);QUIET.append([30.1008,-2.0010,420]) # quiet places: no way ever leads near them
NEAR={k:json.loads(v) for k,v in re.findall(r"'([\w-]+)':(\[\[[-\d.,\[\]]+\]\])",re.search(r'const NEAR=\{(.*?)\},BOX',src)[1])};BOX={'kimihurura-loop':[139,-1044,804,-238]}
def streets(f):
    out=[]
    for e in json.load(open(f)):
        if e.get('subtype')!='road' or e['class'] not in OK or e.get('subclass') in('driveway','parking_aisle','sidewalk','crosswalk'):continue
        s=e.get('road_surface');s=s[0].get('value') if isinstance(s,list) and s else None;out.append(([key(p) for p in line(e['geometry'])],e['class'],SURF.get(s,GUESS[e['class']]),(e.get('names') or {}).get('primary') or ''))
    return out
def ground(d): # height of the hills, as in src/route.js
    bi=np.frombuffer(base64.b64decode(d['bi']),'<i2').reshape(-1,2);bh=np.frombuffer(base64.b64decode(d['bh']),'<i2').reshape(-1,16,16)/5;I0,J0=bi.min(0);W=np.full((16*(bi[:,1].max()-J0+1),16*(bi[:,0].max()-I0+1)),np.nan)
    for (i,j),b in zip(bi,bh):W[(j-J0)*16:(j-J0)*16+16,(i-I0)*16:(i-I0)*16+16]=b
    def f(x,z):
        x=x/d['st']-I0*16;z=z/d['st']-J0*16;i,j=np.floor(x).astype(int),np.floor(z).astype(int);u,v=x-i,z-j;return (W[j,i]*(1-u)+W[j,i+1]*u)*(1-v)+(W[j+1,i]*(1-u)+W[j+1,i+1]*u)*v
    return f
def work(id,S):
    p=f'{HERE}/data/{id}.json';d=json.load(open(p));n=d['n'];I=lambda k:np.frombuffer(base64.b64decode(d[k]),'<i4')[:n]/100;X,Z=I('x'),I('z');st=d['len']/n;forks=[f for f in d.get('forks',[]) if not f.get('small')]
    tx,tz=np.roll(X,-1)-np.roll(X,1),np.roll(Z,-1)-np.roll(Z,1);b=X.min()-450,X.max()+450,Z.min()-450,Z.max()+450
    q=[((a-29.7)*M,-(c+1.72)*110574,m) for a,c,m in QUIET]+[(x+X[0],z+Z[0],m) for x,z,m in NEAR.get(id,[])]
    def shut(x,z):
        if any(math.hypot(x-a,z-c)<m+15 for a,c,m in q):return True
        B=BOX.get(id);return bool(B and B[0]<x-X[0]<B[2] and B[1]<z-Z[0]<B[3])
    G={}
    for c,cl,sf,nm in S:
        for u,v in zip(c,c[1:]):
            if not(b[0]<u[0]<b[1] and b[2]<u[1]<b[3]):continue
            L=math.dist(u,v);k=max(1,int(L//10));t=[(round(u[0]+(v[0]-u[0])*i/k,1),round(u[1]+(v[1]-u[1])*i/k,1)) for i in range(k)]+[v]
            for s,e in zip(t,t[1:]):
                w=math.dist(s,e)
                if w and not shut(*s) and not shut(*e):G.setdefault(s,[]).append((e,w,sf,nm));G.setdefault(e,[]).append((s,w,sf,nm))
    if not G:print(id,'no streets');return
    # houses, as they stand in data
    B_=np.frombuffer(base64.b64decode(d['real']['b']),'<i2').reshape(-1,10) if d.get('real') else np.zeros((0,10));hs=[]
    for e in B_:
        if e[9]>4500:continue
        c_,s_=math.cos(e[4]/1000),math.sin(e[4]/1000);a_,b_=e[2]/20,e[3]/20;hs.append(shapely.Polygon([(e[0]/10+X[0]+u*c_-v*s_,e[1]/10+Z[0]+u*s_+v*c_) for u,v in((-a_,-b_),(a_,-b_),(a_,b_),(-a_,b_))]))
    T=shapely.STRtree(hs);hit=lambda l,w:len(T.query(shapely.LineString(l).buffer(w),predicate='intersects'))
    # a dead end that is a few steps from the next street gets a dirt path of our own, if no house stands there
    E0=np.array(list(G));K0=list(G);own=0
    for u in [u for u in K0 if len({e[0] for e in G[u]})==1]:
        D=np.hypot(E0[:,0]-u[0],E0[:,1]-u[1]);seen={u};f=[u]
        for _ in range(14):f=[v for w in f for v,*_ in G[w] if v not in seen];seen|=set(f)
        for k in np.argsort(D)[:60]:
            v=K0[k]
            if D[k]>75:break
            if v in seen or D[k]<3 or hit([u,v],3.2) or shut(*v):continue
            G[u].append((v,D[k],2,''));G[v].append((u,D[k],2,''));own+=1;break
    N=list(G);A=np.array(N);off=np.empty(len(N));at=np.empty(len(N),int)
    for i in range(0,len(N),2000):
        D=np.hypot(A[i:i+2000,None,0]-X[None],A[i:i+2000,None,1]-Z[None]);at[i:i+2000]=D.argmin(1);off[i:i+2000]=D.min(1)
    off=dict(zip(N,off));at=dict(zip(N,at.tolist()));hw=d['hw']
    # where a street touches the loop
    J=[u for u in N if off[u]<4.5 and any(off[v]>off[u]+3 for v,*_ in G[u])];C=[]
    for a in J:
        D={a:0};P={};h=[(0,a)]
        while h:
            g,u=heapq.heappop(h)
            if g>D[u] or g>950:continue
            if u!=a and off[u]<4.5:
                i,j=at[a],at[u];gap=j-i
                if gap*st<150 or gap>n*.4 or i<26 or j>n-26:continue
                r=[u];sf=[0,0,0]
                while r[-1]!=a:v,s=P[r[-1]];sf[s]+=math.dist(v,r[-1]);r.append(v)
                r=r[::-1];L=sum(math.dist(x,y) for x,y in zip(r,r[1:]))
                if gap*st-L>250 or L>gap*st*1.8+60:continue
                s=int(np.argmax(sf));C.append((L,i,j,s,r));continue
            for v,w,s,nm in G[u]:
                if off[v]<9 and off[v]>=4.5 and g>30 and off[u]>=9 and False:continue
                if g+w<D.get(v,1e9):D[v]=g+w;P[v]=(u,s);heapq.heappush(h,(g+w,v))
    out=[];no=dict(bend=0,beside=0,houses=0)
    for L,i,j,s,r in C:
        pts=[(X[k],Z[k]) for k in range(i-6,i)]+r[1:-1]+[(X[k],Z[k]) for k in range(j+1,j+7)]
        for R in(9,13,17):
            c,l=smooth(pts,4,R);t=np.unwrap(np.arctan2(*np.diff(c,axis=0).T[::-1]));kk=np.abs(np.diff(t))/(l/(len(c)-1))
            if kk.max()<1/5.4:break
        else:no['bend']+=1;continue
        dm=np.hypot(c[:,None,0]-X[None],c[:,None,1]-Z[None]).min(1);e=np.minimum(np.arange(len(c)),np.arange(len(c))[::-1])*l/(len(c)-1)
        if (dm[e>80]<hw+HW[s]+3.5).any():no['beside']+=1;continue # runs along the loop
        gone=hit(c,HW[s]+.4)
        if gone>max(4,l/60):no['houses']+=1;continue
        out.append(dict(a=i-6,b=j+6,s=s,l=l,c=c,score=(2 if s else 1)-(j-i)*st/900-abs((j-i)*st-l)/900-gone*.04))
    out.sort(key=lambda f:-f['score']);new=[];used=[(f['a'],f['b'],np.c_[np.array(f['x'])/100,np.array(f['z'])/100]) for f in forks]
    ov=json.load(open(p)).get('bridge')
    for f in out:
        if any(f['a']<b_+5 and f['b']>a_-5 for a_,b_,_ in used):continue
        if any(np.hypot(f['c'][:,None,0]-c_[None,:,0],f['c'][:,None,1]-c_[None,:,1]).min()<13 for *_,c_ in used):continue
        used.append((f['a'],f['b'],f['c']));new.append(f)
    # long pieces of the loop without a second way get a dirt track of our own over the open ground, between the houses and not too steep
    if len(new)+len(forks)<5 and hs:
        R=5;ox,oz=X.min()-170,Z.min()-170;w,h=int((X.max()+170-ox)/R)+1,int((Z.max()+170-oz)/R)+1;gx,gz=np.meshgrid(ox+np.arange(w)*R,oz+np.arange(h)*R);pt=shapely.points(gx.ravel(),gz.ravel())
        block=np.zeros(w*h,bool);block[T.query(pt,predicate='dwithin',distance=4.6)[0]]=True;block=block.reshape(h,w)
        dl=shapely.distance(pt,shapely.LineString(np.c_[X,Z])).reshape(h,w);y=ground(d)(gx,gz);sl=np.hypot(*np.gradient(y,R));lk=(d.get('real') or {}).get('shore');
        if lk:block|=y<lk[0]+1
        cost=(1+(sl/.13)**3)*np.where(dl<hw+11,5,1)*np.where(dl>150,3,1);cost=np.where(block,1e9,cost)
        for a_,c_,m in q:cost[np.hypot(gx-a_,gz-c_)<m+15]=1e9
        if id in BOX:B=BOX[id];cost[(gx-X[0]>B[0])&(gx-X[0]<B[2])&(gz-Z[0]>B[1])&(gz-Z[0]<B[3])]=1e9
        cell=lambda i:(int(round((Z[i]-oz)/R)),int(round((X[i]-ox)/R)));cand=[]
        for i in range(28,n-70,8):
            if any(i-6<b_+5 and i+46>a_-5 for a_,b_,_ in used):continue
            s0=cell(i);D={s0:0};P={};hq=[(0,s0)];goal={cell(j):j for j in range(i+44,min(n-26,i+100),4)}
            while hq and goal:
                g_,u=heapq.heappop(hq)
                if g_>D[u] or g_>900:continue
                if u in goal:
                    j=goal.pop(u);r_=[u]
                    while r_[-1]!=s0:r_.append(P[r_[-1]])
                    c=[(ox+k[1]*R,oz+k[0]*R) for k in r_[::-1]];ds=[dl[k] for k in r_]
                    if max(ds)<26 or any(i-6<b_+5 and j+6>a_-5 for a_,b_,_ in used):continue
                    c,l=smooth([(X[k],Z[k]) for k in range(i-6,i)]+c[2:-2]+[(X[k],Z[k]) for k in range(j+1,j+7)],4,19);t=np.unwrap(np.arctan2(*np.diff(c,axis=0).T[::-1]));kk=np.abs(np.diff(t))/(l/(len(c)-1))
                    far=np.hypot(c[:,None,0]-X[None],c[:,None,1]-Z[None]).min(1);e=np.minimum(np.arange(len(c)),np.arange(len(c))[::-1])*4
                    if kk.max()>1/7 or (far[e>90]<hw+7).any() or hit(c,3) or l>(j-i)*st*1.5+30 or (j-i)*st-l>250:continue
                    cand.append(dict(a=i-6,b=j+6,s=2,l=l,c=c,score=-g_/l));continue
                for a1,b1,q1 in((1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.42),(1,-1,1.42),(-1,1,1.42),(-1,-1,1.42)):
                    v=(u[0]+a1,u[1]+b1)
                    if 0<=v[0]<h and 0<=v[1]<w and cost[v]<1e8:
                        gg=g_+R*q1*cost[v]
                        if gg<D.get(v,1e9):D[v]=gg;P[v]=u;heapq.heappush(hq,(gg,v))
        cand.sort(key=lambda f:-f['score']);mine=0
        for f in cand:
            if mine+len(new)+len(forks)>=5 or any(f['a']<b_+5 and f['b']>a_-5 for a_,b_,_ in used) or any(np.hypot(f['c'][:,None,0]-c_[None,:,0],f['c'][:,None,1]-c_[None,:,1]).min()<13 for *_,c_ in used):continue
            used.append((f['a'],f['b'],f['c']));new.append(f);mine+=1
        print('   own tracks',mine,'of',len(cand))
    for f in new:forks.append(dict(a=f['a'],b=f['b'],hw=HW[f['s']],len=round(f['l'],1),name='',small=1,surf=f['s'],x=[round(v*100) for v in f['c'][:,0]],z=[round(v*100) for v in f['c'][:,1]]))
    d['forks']=forks;json.dump(d,open(p,'w'),separators=(',',':'),ensure_ascii=False)
    print(id,'own paths',own,'junctions',len(J),'ways',len(C),'fit',len(out),no,'| before',len(forks)-len(new),'| new:',', '.join(f"{'tar stone dirt'.split()[f['s']]} {round(f['l'])} m for {round((f['b']-f['a'])*st)}" for f in sorted(new,key=lambda f:f['a'])),flush=True)
if __name__=='__main__':
    S=streets(sys.argv[1]);import glob
    for id in sys.argv[2:] or ['zaria-loop','nyarutarama-loop','kimironko-loop','city-loop','rugunga-loop','kimihurura-loop','rwandex-loop','kicukiro-loop','kacyiru-loop','musanze-loop','kcc-loop','pele-loop','nyamirambo-main','gisenyi-loop','kivu-loop','final-loop']:work(id,S)
