# Second roads: real streets that leave a loop and join it again, so drivers can choose. Writes them into data/<road>.json.
#  forks.py folder-with-*.json-street-files...      (street files come from tools/overture.py transportation segment)
import sys,json,glob,struct,base64,math,heapq,numpy as np
M=111320*math.cos(math.radians(1.75));HERE=__file__.rsplit('/',2)[0]
# road: [first step, last step, half width, name if the map has none]
LIST={'city-loop':[(615,767,3.7,'')],'kimironko-loop':[(423,592,3.6,''),(719,861,3.6,'')],'nyarutarama-loop':[(698,862,3.6,'')],'kimihurura-loop':[(249,428,3.7,'')],
 'rwandex-loop':[(727,944,3.5,'')],'pele-loop':[(431,534,3.5,'')],'nyamirambo-main':[(148,261,3.5,'')],'musanze-loop':[(17,202,3.6,''),(275,398,3.5,'')],'gisenyi-loop':[(131,211,3.7,"Avenue de l'Indépendance")],
 'kcc-loop':[(336,512,3.7,'')],'final-loop':[(29,228,3.6,''),(1276,1402,3.6,'')]}
# shortcuts over open ground with a ramp: [first step, last step, half width, metres from the start of it to the edge of the ramp]. The building sites are invented.
JUMPS={'zaria-loop':[(378,467,3.8,142)]}
# roads told by places beside the main road: [first step, last step, half width, name, [(step, metres to the right)...]]. Kicukiro: down the ramp, under the bridge, round the roundabout and up the other ramp
VIA={'kicukiro-loop':[(110,217,3.7,'KK 8 Ave',[(112,1.5),(115,6),(119,11.5),(123,13.6),(130,13.8),(140,13.8),(148,13.8),(151.5,12.5),(152.5,8),(152.5,0),(152.5,-19),(153.5,-28),(156.5,-34),(161,-35),(165,-31.5),(170,-25),(176,-21.2),(182,-20.6),(195,-20.6),(203,-19.5),(208,-14),(212,-6.5),(215,-1.5)])]}
OK={'primary':1,'secondary':1,'tertiary':1,'residential':1.15,'unclassified':1.15,'trunk':1,'living_street':1.3}
def line(h):
    b=bytes.fromhex(h);t,k=struct.unpack('<II',b[1:9])
    return [struct.unpack('<2d',b[9+16*i:25+16*i]) for i in range(k)] if t==2 else []
key=lambda p:(round((p[0]-29.7)*M,1),round(-(p[1]+1.72)*110574,1))
def streets(files):
    seen={}
    for f in files:
        for e in json.load(open(f)):
            if e.get('subtype','road')=='road' and e.get('class') in OK and not e.get('subclass'):seen[e['id']]=e
    return [([key(p) for p in line(e['geometry'])],e['class'],(e.get('names')or{}).get('primary')or'') for e in seen.values()]
def path(S,X,Z,a,b,n):
    """the shortest way over the streets from step a to step b that stays off the loop"""
    m=np.arange(a,b);bx=X[m].min()-420,X[m].max()+420,Z[m].min()-420,Z[m].max()+420;G={}
    for q,c,nm in S:
        for u,v in zip(q,q[1:]):
            if not(bx[0]<u[0]<bx[1] and bx[2]<u[1]<bx[3]):continue
            l=math.dist(u,v);k=max(1,int(l//12));t=[(round(u[0]+(v[0]-u[0])*i/k,1),round(u[1]+(v[1]-u[1])*i/k,1)) for i in range(k)]+[v]
            for s,e in zip(t,t[1:]):
                w=math.dist(s,e)
                if w:G.setdefault(s,[]).append((e,w*OK[c],nm));G.setdefault(e,[]).append((s,w*OK[c],nm))
    off=lambda p:float(np.hypot(X-p[0],Z-p[1]).min());at=lambda i:min(G,key=lambda p:math.dist(p,(X[i],Z[i])));s,e=at(a),at(b);D={s:0};P={};h=[(0,s)]
    while h:
        d,u=heapq.heappop(h)
        if u==e:break
        if d>D[u]:continue
        for v,w,nm in G[u]:
            if v!=e and off(v)<6:continue
            if d+w<D.get(v,1e9):D[v]=d+w;P[v]=(u,nm);heapq.heappush(h,(d+w,v))
    r=[e];names={}
    while r[-1]!=s:u,nm=P[r[-1]];names[nm]=names.get(nm,0)+math.dist(u,r[-1]);r.append(u)
    return r[::-1],names
def smooth(p,step=4,R=12):
    """even steps, corners rounded so that a car can take them"""
    p=np.array(p,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];q=np.c_[np.interp(np.arange(0,d[-1],1),d,p[:,0]),np.interp(np.arange(0,d[-1],1),d,p[:,1])];o=q.copy();w=np.r_[1:R+1,R-1:0:-1].astype(float);w/=w.sum()
    pad=np.r_[np.repeat(q[:1],R-1,0)+(q[:1]-q[1:2])*np.arange(R-1,0,-1)[:,None],q,np.repeat(q[-1:],R-1,0)+(q[-1:]-q[-2:-1])*np.arange(1,R)[:,None]];q=np.c_[np.convolve(pad[:,0],w,'valid'),np.convolve(pad[:,1],w,'valid')]
    k=np.minimum(1,np.minimum(np.arange(len(q)),np.arange(len(q))[::-1])/4)[:,None];q=o*(1-k)+q*k;d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];m=max(8,round(d[-1]/step));t=np.linspace(0,d[-1],m+1);return np.c_[np.interp(t,d,q[:,0]),np.interp(t,d,q[:,1])],d[-1]
if __name__=='__main__':
    S=streets(sys.argv[1:]) if len(sys.argv)>1 else [] # without street files only the shortcuts are made again
    for id in [*(LIST if S else {}),*JUMPS,*VIA]:
        L=LIST.get(id,[]) if S else []
        f=f'{HERE}/data/{id}.json';j=json.load(open(f));n=j['n'];I=lambda k:np.frombuffer(base64.b64decode(j[k]),'<i4')[:n]/100;X,Z=I('x'),I('z');out=[]
        for a,b,hw,nm in L:
            p,names=path(S,X,Z,a,b,n);r=[(X[i],Z[i]) for i in range(a-6,a)]+p[1:-1]+[(X[i],Z[i]) for i in range(b+1,b+7)];q,l=smooth(r)
            name=nm or max((v for v in names if v.startswith(('K','A','R'))),key=lambda v:names[v],default='');name=name.replace(' Street',' St').replace(' Avenue',' Ave')
            out.append(dict(a=a-6,b=b+6,hw=hw,len=round(l,1),name=name,x=[round(v*100) for v in q[:,0]],z=[round(v*100) for v in q[:,1]]));print(id,a,b,'loop',round((b-a+12)*j['len']/n),'m, second road',round(l),'m',name,dict((k,round(v)) for k,v in names.items()))
        for a,b,hw,nm,via in VIA.get(id,[]):
            tx,tz=np.roll(X,-1)-np.roll(X,1),np.roll(Z,-1)-np.roll(Z,1);l=np.hypot(tx,tz);tx/=l;tz/=l
            def beside(i,o):k=int(i);t=i-k;f=lambda A:A[k]*(1-t)+A[k+1]*t;return(f(X)-f(tz)*o,f(Z)+f(tx)*o)
            q,l=smooth([(X[i],Z[i]) for i in range(a-6,a+1)]+[beside(*v) for v in via]+[(X[i],Z[i]) for i in range(b,b+7)],4,9)
            out.append(dict(a=a-6,b=b+6,hw=hw,len=round(l,1),name=nm,x=[round(v*100) for v in q[:,0]],z=[round(v*100) for v in q[:,1]]));print(id,a,b,'loop',round((b-a+12)*j['len']/n),'m, second road',round(l),'m')
        for a,b,hw,lip in JUMPS.get(id,[]):
            k=round(math.dist((X[a],Z[a]),(X[b],Z[b]))/4);p=[(X[i],Z[i]) for i in range(a-6,a)]+[(X[a]+(X[b]-X[a])*t/k,Z[a]+(Z[b]-Z[a])*t/k) for t in range(k+1)]+[(X[i],Z[i]) for i in range(b+1,b+7)];q,l=smooth(p,4,20)
            out.append(dict(a=a-6,b=b+6,hw=hw,len=round(l,1),name='Jump',jump=dict(lip=lip,up=17,h=1.75,sand=20),site=13,x=[round(v*100) for v in q[:,0]],z=[round(v*100) for v in q[:,1]]));print(id,a,b,'loop',round((b-a+12)*j['len']/n),'m, shortcut',round(l),'m')
        j['forks']=out;json.dump(j,open(f,'w'),separators=(',',':'),ensure_ascii=False)
