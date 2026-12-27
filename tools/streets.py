# Open streets: every street round a loop that a car can use, for the mode where drivers choose their own way.
#  streets.py street-file.json... [road ids]     (street files come from tools/overture.py transportation segment)
# Writes data/<road>-streets.json: pieces of street between junctions, with their width, surface and name.
import sys,json,math,base64,struct,collections,numpy as np,shapely
from shapely.geometry import LineString,Point,Polygon,box
sys.path.insert(0,__file__.rsplit('/',1)[0]);from forks import line,key,smooth
HERE=__file__.rsplit('/',2)[0]
# half width and surface where the map does not say: 0 tarmac, 1 stone paving, 2 red earth
KIND={'trunk':(5.2,0),'primary':(4.6,0),'secondary':(4.2,0),'tertiary':(3.7,0),'unclassified':(3.1,2),'residential':(2.9,2),'living_street':(2.8,1),'service':(2.7,2),'track':(2.3,2)}
SURF={'paved':0,'asphalt':0,'paving_stones':1,'unpaved':2,'gravel':2,'dirt':2}
# road: how far from the loop streets are open (metres), places to stay away from [x, z, metres], and where a race can end [name, x, z], near first.
# shut: boxes [x0, z0, x1, z1] whose inner roads belong to a compound, tidy: leave out short dead ends on car parks, tar: streets with a name are tarmac
AREAS={'zaria-loop':dict(far=300,off=[(568,-515,62)],aims=[('KG 129 St',942,-254),('KN 5 Road',251,189),('KG 8 Ave',1162,-1147)]),
 'musanze-loop':dict(tidy=1,tar=1,far=300,off=[(-719,-527,260)],aims=[('Ave Nutrition',-312,-548),('North side',362,-817),('East side',882,-445)]),
 'gisenyi-loop':dict(tidy=1,tar=1,far=600,off=[(-1250,100,620),(1230,-1000,300),(1720,-100,570),(1277,-652,260),(1221,-298,190)],aims=[('Marché',832,-238),('Umuganda',752,-313),('Industrie',322,-105)]),
 'pele-loop':dict(tidy=1,far=300,off=[],aims=[('KN 20 Ave',383,-561),('KN 2 Ave',-573,167),('KN 185 St',104,-674)]),'nyamirambo-main':dict(tidy=1,far=300,off=[(-82,120,14)],aims=[('KN 107 St',-192,-324),('KN 123 St',319,153),('KN 202 St',-352,407)]),
 'kimihurura-loop':dict(tidy=1,shut=[(139,-1044,804,-238)],far=250,off=[],aims=[('KG 644 St',959,-541),('KG 2 Ave',-22,-1148),('KN 5 Road',605,-1135)])}
def surface(e,k):
    for s in e.get('road_surface') or []:
        if s.get('value') in SURF:return SURF[s['value']]
    return k
key2=lambda q:(round(q.x),round(q.y))
def go(id,files):
    A=AREAS[id];j=json.load(open(f'{HERE}/data/{id}.json'));n=j['n'];I=lambda k:np.frombuffer(base64.b64decode(j[k]),'<i4')[:n]/100;X,Z=I('x'),I('z');ox,oz=X[0],Z[0];X=X-ox;Z=Z-oz
    L=LineString(np.c_[np.r_[X,X[0]],np.r_[Z,Z[0]]]);hw=j['hw'];area=L.buffer(A['far']).union(Polygon(np.c_[X,Z]))
    for x,z,r in A['off']:area=area.difference(Point(x,z).buffer(r))
    seen={}
    for f in files:
        for e in json.load(open(f)):
            if e.get('subtype','road')!='road' or e.get('class') not in KIND or e.get('subclass') in('driveway','parking_aisle','drive_through','crosswalk','sidewalk','alley'):continue
            seen[e['id']]=e
    S=[]
    for e in seen.values():
        p=[(a-ox,b-oz) for a,b in (key(q) for q in line(e['geometry']))]
        if len(p)<2 or not LineString(p).intersects(area):continue
        if e['class']=='service' and any(box(*b).intersects(LineString(p)) for b in A.get('shut',[])):continue
        w,s=KIND[e['class']];nm=(e.get('names')or{}).get('primary')or'';nm='' if 'hospital' in nm.lower() else nm;s=0 if nm and A.get('tar') else surface(e,s);S.append((p,w if s<2 else min(w,3.4),s,nm,e['class']))
    # junctions: points that more than one street shares, and the ends
    cnt=collections.Counter(q for p,*_ in S for q in set(p));ends=collections.Counter(q for p,*_ in S for q in(p[0],p[-1]));P=[]
    for p,w,s,nm,c in S:
        cut=[0]+[i for i in range(1,len(p)-1) if cnt[p[i]]>1]+[len(p)-1]
        for a,b in zip(cut,cut[1:]):P.append((p[a:b+1],w,s,nm,c))
    out=[];main=lambda q:float(np.hypot(X-q[0],Z-q[1]).min())
    for p,w,s,nm,c in P:
        # leave out what lies on the loop or outside the area
        l=LineString(p);m=max(1,round(l.length/3));pts=[l.interpolate(i/m,normalized=True) for i in range(m+1)];ok=[area.contains(q) and L.distance(q)>1.2 for q in pts];run=[]
        for q,o in zip(pts,ok):
            if o:run.append(q)
            elif run:run.append(q) if L.distance(q)<=1.2 else 0;out.append((run,w,s,nm,c));run=[]
            if not o:run=[q] if L.distance(q)<=1.2 else []
        if len(run)>1:out.append((run,w,s,nm,c))
    if A.get('tidy'):
        while 1: # short dead ends of service roads, again and again until none is left
            ends=collections.Counter(key2(q) for r,*_ in out for q in(r[0],r[-1]));keep=[e for e in out if not(e[4]=='service' and LineString(e[0]).length<70 and any(ends[key2(q)]<2 and L.distance(q)>1.2 for q in(e[0][0],e[0][-1])))]
            if len(keep)==len(out):break
            out=keep
    R=[]
    for q,w,s,nm,c in out:
        q=[(p.x,p.y) for p in q]
        if len(q)<2:continue
        l=LineString(q);far=np.mean([main(p)>hw+w*.5 for p in q])
        if l.length<9 or far<.35 and l.length>25 or far==0:continue # runs beside the loop, in the same tarmac
        R.append((q,w,s,nm,c))
    return R,L,hw,j
def joined(R,L,n,tidy=0):
    """gives the ends numbers: the loop is number 0, and what cannot be reached from it is left out"""
    N=[];at={}
    def node(p):
        if L.distance(Point(p))<1.3:return -1-round(L.project(Point(p))/L.length*n)%n # on the loop, at this step
        k=(round(p[0],0),round(p[1],0))
        for a in(-1,0,1):
            for b in(-1,0,1):
                m=at.get((k[0]+a,k[1]+b))
                if m is not None and math.dist(N[m],p)<1.5:return m
        N.append(p);at[k]=len(N)-1;return len(N)-1
    E=[[node(q[0]),node(q[-1]),q,w,s,nm] for q,w,s,nm,c in R]
    if tidy: # ends a few steps apart that the map does not join: for a car it is one crossing
        near=lambda a,b:any({e[0],e[1]}=={a,b} or {a,b}&set(e[:2]) and LineString(e[2]).length<25 for e in E)
        for a in range(len(N)):
            for b in range(a):
                if math.dist(N[a],N[b])<9 and any(a in e[:2] for e in E) and any(b in e[:2] for e in E) and not near(a,b):
                    for e in E:e[0]=b if e[0]==a else e[0];e[1]=b if e[1]==a else e[1]
    ok=set();go=1
    while go:
        go=0
        for a,b,*_ in E:
            for u,v in((a,b),(b,a)):
                if (u<0 or u in ok) and v>=0 and v not in ok:ok.add(v);go=1
    E=[e for e in E if (e[0]<0 or e[0] in ok)];U=sorted({v for e in E for v in e[:2] if v>=0});M={v:i for i,v in enumerate(U)}
    for e in E:e[0]=M.get(e[0],e[0]);e[1]=M.get(e[1],e[1])
    N=[N[v] for v in U]
    # two pieces that meet where nothing else does are one street
    deg=collections.defaultdict(list)
    for i,e in enumerate(E):
        for v in e[:2]:
            if v>=0:deg[v].append(i)
    for v,l in deg.items():
        if len(l)!=2 or l[0]==l[1]:continue
        a,b=E[l[0]],E[l[1]]
        if a[3:5]!=b[3:5] or a[0]==a[1] or b[0]==b[1] or {a[0],a[1]}=={b[0],b[1]}:continue
        if a[1]!=v:a[0],a[1],a[2]=a[1],a[0],a[2][::-1]
        if b[0]!=v:b[0],b[1],b[2]=b[1],b[0],b[2][::-1]
        nm=max((a,b),key=lambda e:(bool(e[5]),LineString(e[2]).length))[5];a[1]=b[1];a[2]=a[2]+b[2][1:];a[5]=nm;E[l[1]]=None
        if b[1]>=0:deg[b[1]]=[l[0] if i==l[1] else i for i in deg[b[1]]]
    return [e for e in E if e],N
def houses(j):
    B=np.frombuffer(base64.b64decode(j['real']['b']),'<i2').reshape(-1,10);o=[]
    for x,z,a,b,r,h,c,i,ar,d in B:
        x,z,a,b,r=x/10,z/10,a/20,b/20,r/1000;C,S=math.cos(r),math.sin(r);o.append(Polygon([(x+u*C-v*S,z+u*S+v*C) for u,v in((-a,-b),(a,-b),(a,b),(-a,b))]))
    for name,x,z,rad in j['real'].get('land') or []:o.append(Polygon([(x+math.cos(k/len(rad)*2*math.pi)*q,z+math.sin(k/len(rad)*2*math.pi)*q) for k,q in enumerate(rad)]))
    for name,x,z,a in j['real'].get('places') or []:o.append(Point(x,z).buffer(24))
    return o,len(B)
b64=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()
def write(id,files):
    R,L,hw,j=go(id,files);E,N=joined(R,L,j['n'],AREAS[id].get('tidy'));H,nb=houses(j);tree=shapely.STRtree(H);gone=set();xs=[];zs=[];lim=[];kind=[];P=[];big=0
    for a,b,q,w,s,nm in E:
        if a>=0:q[0]=N[a]
        if b>=0:q[-1]=N[b]
        l=LineString(q);r=min(8,l.length/4);p,ln=smooth(q,4,max(2,round(r)));l=LineString(p)
        # a small house on the street goes; at a big one the street becomes narrower
        for t in(w,w*.85,2.3):
            hit=[i for i in tree.query(l.buffer(t+.5),predicate='intersects')];bigs=[i for i in hit if i>=nb or H[i].area>220]
            if not bigs or t==2.3:w=t;break
        if any(i>=nb for i in bigs):big+=1;continue
        gone|=set(int(i) for i in hit)
        T=np.gradient(p,axis=0);T/=np.hypot(*T.T)[:,None];row=[]
        for side in(-1,1):
            d=[]
            for (x,z),(tx,tz) in zip(p,T):
                nx,nz=-tz*side,tx*side;c=LineString([(x+nx*w,z+nz*w),(x+nx*42,z+nz*42)]);m=42
                for i in tree.query(c,predicate='intersects'):
                    if int(i) not in gone:m=min(m,Point(x,z).distance(H[i].intersection(c)))
                d.append(m)
            d=np.array(d);e=np.array([d[max(0,i-1):i+2].min() for i in range(len(d))]);v=w+(1.3 if s==2 else 2.2)
            k=np.where(e<v+.9,2,np.where(e<34,1,0));row.append((np.where(k==2,np.maximum(e-.35,w+.3),np.where(k==1,v,v+2.6)),k))
        P.append([a,b,round(w*10),s,nm.replace(' Street',' St').replace(' Avenue',' Ave'),len(p),round(ln*10)]);xs+=list(np.round(p[:,0]*10));zs+=list(np.round(p[:,1]*10));lim+=[x for t in zip(row[0][0],row[1][0]) for x in t];kind+=[x for t in zip(row[0][1],row[1][1]) for x in t]
    lim=np.minimum(250,np.round(np.array(lim)*20));d=dict(nodes=[[round(x*10),round(z*10)] for x,z in N],p=P,x=b64(xs,'<i2'),z=b64(zs,'<i2'),lim=b64(lim,'u1'),kind=b64(kind,'u1'),gone=sorted(gone),aims=[list(a) for a in AREAS[id].get('aims',[])])
    json.dump(d,open(f'{HERE}/data/{id}-streets.json','w'),separators=(',',':'),ensure_ascii=False)
    km=sum(e[6] for e in P)/1e4;print(id,len(P),'pieces',round(km,1),'km,',len(N),'junctions and ends,',len(gone),'small houses away,',big,'pieces through big buildings left out, surfaces',collections.Counter(e[3] for e in P),'sides',collections.Counter(kind));return E,L
if __name__=='__main__':
    files=[a for a in sys.argv[1:] if a.endswith('.json')];ids=[a for a in sys.argv[1:] if not a.endswith('.json')] or list(AREAS)
    for id in ids:write(id,files)
