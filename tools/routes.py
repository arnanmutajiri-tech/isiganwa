# Finds the real road between two places and writes data/<id>.json.  routes.py mapdir outdir
import sys,json,math,heapq,collections,shapely,shapely.affinity,numpy as np,os,urllib.request,base64
from shapely.geometry import LineString
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D,OUT=sys.argv[1:3]; ONLY=sys.argv[3:]; os.makedirs(OUT,exist_ok=True); os.makedirs(D+'/dem13',exist_ok=True)
R=[dict(id='zaria-airport',a='Zaria Court',b='Kigali Airport',pts=[(30.11139,-1.95773),(30.1335,-1.9618)],hw=4.6,near=130),
 dict(id='nyarutarama-ulk',a='Nyarutarama',b='ULK, Gisozi',pts=[(30.1018,-1.9448),(30.0575,-1.9215)],hw=4.6,near=130),
 dict(id='nyamirambo',a='Nyamirambo',b='full lap',pts=[(30.05353,-1.97833),(30.05667,-1.971),(30.05867,-1.96667),(30.0556,-1.96383),(30.05067,-1.969),(30.04907,-1.97333)],hw=4.8,near=130,loop=1),
 dict(id='zaria-loop',a='Zaria Court',b='full lap',pts=[(30.1121,-1.95775),(30.1175,-1.95565),(30.1220,-1.9516),(30.12445,-1.9499),(30.1210,-1.9481),(30.1168,-1.9508),(30.1138,-1.9535),(30.1112,-1.9572)],hw=5.2,near=0,loop=1,any=1),
 dict(id='kcc-loop',a='Convention Centre',b='full lap',pts=[(30.0975,-1.95358),(30.0964,-1.95378),(30.0957,-1.9537),(30.0945,-1.95405),(30.0931,-1.9539),(30.09235,-1.95414),(30.0919,-1.9543),(30.0914,-1.9564),(30.0929,-1.9571),(30.0951,-1.95682),(30.0981,-1.95612),(30.0984,-1.9545)],hw=5.4,near=0,loop=1,any=1,svc=1),
 dict(id='nyarutarama-loop',a='Nyarutarama',b='full lap',pts=[(30.10385,-1.9443),(30.10395,-1.9470),(30.1032,-1.9510),(30.1022,-1.9488),(30.1022,-1.9463),(30.1002,-1.9430),(30.1003,-1.9397),(30.0990,-1.93775),(30.0972,-1.93725),(30.0958,-1.93635),(30.0980,-1.93608),(30.1010,-1.9372),(30.1027,-1.9402)],hw=5,near=0,loop=1,any=1),
 dict(id='pele-loop',a='Nyamirambo',b='full lap',pts=[(30.0440,-1.9792),(30.0425,-1.97965),(30.0407,-1.9803),(30.0403,-1.9793),(30.0420,-1.9771),(30.0433,-1.9754),(30.0455,-1.9747),(30.0467,-1.9747),(30.0468,-1.9765),(30.0475,-1.9784)],hw=4.7,near=0,loop=1,any=1),
 dict(id='nyamirambo-main',a='Nyamirambo',b='full lap',pts=[(30.0594,-1.96566),(30.06002,-1.9639),(30.06022,-1.96326),(30.06026,-1.96282),(30.05998,-1.96284),(30.05962,-1.96374),(30.05922,-1.96502),(30.05874,-1.9663),(30.0585,-1.96696),(30.05785,-1.9686),(30.0584,-1.96965),(30.0595,-1.9697),(30.0601,-1.9689),(30.0594,-1.9675),(30.0589,-1.96665),(30.05918,-1.9663)],hw=4.7,near=0,loop=1,any=1),
 dict(id='rugunga-loop',a='Rugunga',b='full lap',pts=[(30.0695,-1.9650),(30.0695,-1.9630),(30.0709,-1.9588),(30.0718,-1.9582),(30.0717,-1.9612),(30.0742,-1.9654),(30.0762,-1.9658),(30.0735,-1.9688),(30.0700,-1.9697),(30.0689,-1.9682)],hw=4.7,near=0,loop=1,any=1),
 dict(id='kimihurura-loop',a='Kimihurura',b='full lap',pts=[(30.08456,-1.96194),(30.08382,-1.96120),(30.08305,-1.96083),(30.08239,-1.96033),(30.08134,-1.95909),(30.08008,-1.95787),(30.07938,-1.95653),(30.07914,-1.95587),(30.07982,-1.95556),(30.08044,-1.95559),(30.08087,-1.95713),(30.08217,-1.95878),(30.08288,-1.95950),(30.08360,-1.95991),(30.08395,-1.95924),(30.08431,-1.95853),(30.08465,-1.95777),(30.08539,-1.95633),(30.08605,-1.95649),(30.08745,-1.95515),(30.08653,-1.95385),(30.0862,-1.9523),(30.0851,-1.9512),(30.0875,-1.95078),(30.0905,-1.9522),(30.0917,-1.95315),(30.09185,-1.95415),(30.0915,-1.9565),(30.0920,-1.9581),(30.0914,-1.9605),(30.0909,-1.9628),(30.0887,-1.9628)],hw=5,near=0,loop=1,any=1,link=[((30.09183,-1.9534),(30.0919,-1.95395))]),
 dict(id='rwandex-loop',a='Rwandex',b='full lap',pts=[(30.07847,-1.96988),(30.07960,-1.96927),(30.08086,-1.96852),(30.08192,-1.96796),(30.08298,-1.96858),(30.08397,-1.96899),(30.08510,-1.96948),(30.08600,-1.96950),(30.08722,-1.96927),(30.08815,-1.96894),(30.08874,-1.96931),(30.08960,-1.97064),(30.09007,-1.97203),(30.09106,-1.97282),(30.09206,-1.97302),(30.09183,-1.97421),(30.09194,-1.97620),(30.09073,-1.97660),(30.08907,-1.97683),(30.08788,-1.97673),(30.08735,-1.97640),(30.08574,-1.97571),(30.08514,-1.97689),(30.08344,-1.97614),(30.08340,-1.97514),(30.08368,-1.97402),(30.08192,-1.97432),(30.08086,-1.97402),(30.08013,-1.97388),(30.07960,-1.97474),(30.07871,-1.97551),(30.07801,-1.97488),(30.07682,-1.97514),(30.07683,-1.97402),(30.07658,-1.97209),(30.07695,-1.97110),(30.07738,-1.97011)],hw=4.8,near=0,loop=1,any=1),
 dict(id='kicukiro-loop',a='Kicukiro',b='full lap',pts=[(30.10445,-1.9765),(30.1050,-1.9794),(30.10479,-1.98051),(30.10443,-1.98144),(30.10428,-1.98192),(30.10413,-1.98228),(30.10394,-1.98272),(30.1037,-1.98312),(30.10356,-1.98344),(30.10336,-1.98383),(30.10315,-1.98433),(30.10275,-1.984),(30.10215,-1.98362),(30.1017,-1.98285),(30.10142,-1.9821),(30.1021,-1.98163),(30.10288,-1.98096),(30.1012,-1.9792),(30.0999,-1.9783),(30.0985,-1.9768),(30.0974,-1.97555),(30.0986,-1.9757),(30.0998,-1.9762),(30.1008,-1.9760),(30.1023,-1.9752),(30.1027,-1.9760)],hw=5.0,near=0,loop=1,any=1),
 dict(id='kacyiru-loop',a='Kacyiru',b='full lap',pts=[(30.08777,-1.94398),(30.08889,-1.94499),(30.09032,-1.94597),(30.09123,-1.94667),(30.09197,-1.94749),(30.09227,-1.94845),(30.09235,-1.94956),(30.09233,-1.9504),(30.09233,-1.95209),(30.0922,-1.95283),(30.0918,-1.95297),(30.09076,-1.95209),(30.09122,-1.95066),(30.09158,-1.94871),(30.09148,-1.94806),(30.09044,-1.94689),(30.0894,-1.94592),(30.08803,-1.94546),(30.08699,-1.94377),(30.08758,-1.94367)],hw=5,near=0,loop=1,any=1),
 dict(id='kigali-final',a='Kigali',b='the final',pts=[(30.0990,-1.95335),(30.0966,-1.95385),(30.0957,-1.95375),(30.0953,-1.9535),(30.0940,-1.9517),(30.0930,-1.9501),(30.0925,-1.94975),(30.09235,-1.9502),(30.0924,-1.9520),(30.0920,-1.95305),(30.0918,-1.9535),(30.0919,-1.9540),(30.0920,-1.9545),(30.0915,-1.9563),(30.0921,-1.9569),(30.0925,-1.9572),(30.0945,-1.9569),(30.0970,-1.9563),(30.0982,-1.9561),(30.0984,-1.9545),(30.0995,-1.9540),(30.1008,-1.9540),(30.1018,-1.95345),(30.1031,-1.9552),(30.1049,-1.9580),(30.1070,-1.9594),(30.1090,-1.9601),(30.1093,-1.9600),(30.1100,-1.9590),(30.1111,-1.9582),(30.1110,-1.9575),(30.1130,-1.9543),(30.1163,-1.9508),(30.1150,-1.9492),(30.1145,-1.9490),(30.1130,-1.9503),(30.1127,-1.9521),(30.1100,-1.9535),(30.1095,-1.9545),(30.1102,-1.9561),(30.1090,-1.9577),(30.1059,-1.9563),(30.1049,-1.9543),(30.1040,-1.9530),(30.1030,-1.9518),(30.1021,-1.9530),(30.1010,-1.9531)],link=[((30.0918,-1.9534),(30.0919,-1.9540))],hw=6,near=0,loop=1,any=1,svc=1,hs=22,apart=20),
 dict(id='musanze-loop',a='Musanze',b='full lap',pts=[(29.6415,-1.50877),(29.6435,-1.5090),(29.6460,-1.5095),(29.6463,-1.5087),(29.6455,-1.5082),(29.6466,-1.5067),(29.6470,-1.5046),(29.6472,-1.5035),(29.6454,-1.5031),(29.6437,-1.5033),(29.6436,-1.5040),(29.6420,-1.5041),(29.6411,-1.5045),(29.6405,-1.5049),(29.6401,-1.5055),(29.6408,-1.5064),(29.6400,-1.5074),(29.6392,-1.5083)],hw=5.0,near=0,loop=1,any=1,peaks=(29.40,-1.56,29.76,-1.33)),
 dict(id='gisenyi-loop',a='Gisenyi',b='full lap',pts=[(29.2543,-1.6988),(29.2554,-1.7004),(29.2570,-1.7015),(29.2589,-1.7031),(29.2597,-1.7026),(29.2612,-1.7032),(29.2626,-1.7025),(29.2631,-1.7008),(29.2621,-1.6997),(29.2614,-1.6979),(29.2591,-1.6990),(29.2594,-1.7001),(29.2586,-1.7012),(29.2572,-1.6998),(29.2556,-1.6988)],hw=4.8,near=0,loop=1,any=1,peaks=(29.10,-1.78,29.62,-1.36),lake=1462.9),
 dict(id='kivu-loop',a='Lake Kivu',b='full lap',pts=[(29.26976,-1.73177),(29.26664,-1.73115),(29.26417,-1.73159),(29.26079,-1.72964),(29.25879,-1.72855),(29.2617,-1.72647),(29.26212,-1.72314),(29.26165,-1.72054),(29.26326,-1.71872),(29.26576,-1.71729),(29.26625,-1.71487),(29.26794,-1.71576),(29.2693645,-1.7142782),(29.2698617,-1.7138585),(29.27119,-1.71274),(29.272,-1.71508),(29.27304,-1.71747),(29.27057,-1.72054),(29.27163,-1.72431),(29.27288,-1.72709),(29.2747,-1.73042),(29.27808,-1.73362),(29.27821,-1.73523),(29.27535,-1.73458),(29.27197,-1.73198)],link=[((29.2693645,-1.7142782),(29.2698617,-1.7138585))],hw=4.4,near=0,loop=1,any=1,peaks=(29.10,-1.78,29.62,-1.36),lake=1462.9),
 dict(id='kimironko-loop',a='Kimironko',b='full lap',pts=[(30.1286,-1.9459),(30.1306,-1.9417),(30.1315,-1.9396),(30.1331,-1.9396),(30.1349,-1.9412),(30.1347,-1.9428),(30.1349,-1.9441),(30.1365,-1.9460),(30.1363,-1.9482),(30.1357,-1.9509),(30.1347,-1.9503),(30.1312,-1.9496),(30.1300,-1.9498),(30.1293,-1.94955),(30.1290,-1.9502),(30.1289,-1.9515),(30.1281,-1.9519),(30.1262,-1.9519),(30.1256,-1.95155),(30.1259,-1.9510),(30.12665,-1.9498),(30.1272,-1.9487),(30.1274,-1.9481)],hw=5.0,near=0,loop=1,any=1),
 dict(id='zone-loop',a='Economic zone',b='full lap',pts=[(30.1590,-1.94835),(30.1601,-1.94775),(30.1611,-1.9490),(30.1619,-1.9507),(30.1606,-1.9515),(30.1604,-1.9525),(30.1592,-1.9533),(30.1594,-1.9545),(30.1602,-1.9563),(30.1590,-1.9568),(30.1580,-1.9572),(30.1577,-1.9566),(30.1560,-1.9558),(30.1553,-1.9550),(30.1546,-1.9552),(30.1540,-1.9545),(30.1532,-1.9526),(30.1528,-1.9514),(30.1541,-1.9506),(30.1557,-1.9498)],hw=5.2,near=0,loop=1,any=1,svc=1),
 dict(id='city-loop',a='City centre',b='full lap',pts=[(30.06105,-1.9480),(30.06092,-1.9468),(30.0602,-1.9459),(30.0611,-1.9447),(30.06147,-1.9441),(30.0616,-1.9429),(30.0590,-1.9413),(30.0561,-1.9424),(30.0547,-1.9462),(30.0566,-1.9488),(30.05745,-1.9515),(30.0586,-1.95172),(30.0603,-1.9516),(30.0614,-1.9510)],hw=5.2,near=0,loop=1,any=1),
 dict(id='final-loop',a='Zaria Court',b='Airport and back',pts=[(30.1121,-1.9578),(30.10995,-1.9589),(30.1125,-1.9592),(30.1155,-1.9586),(30.1163,-1.9591),(30.1198,-1.9606),(30.1252,-1.9628),(30.1294,-1.9636),(30.1310,-1.96355),(30.1340,-1.96265),(30.1355,-1.96244),(30.1365,-1.9625),(30.1366,-1.9622),(30.1363,-1.96195),(30.1352,-1.96193),(30.1345,-1.96205),(30.1344,-1.9612),(30.1329,-1.9594),(30.1313,-1.9585),(30.1293,-1.9613),(30.1262,-1.9615),(30.1252,-1.9603),(30.1262,-1.9588),(30.1235,-1.9553),(30.1192,-1.9535)],hw=5.0,near=0,loop=1,any=1),
 dict(id='kigali-gisenyi',a='Kigali',b='Gisenyi',pts=[(30.0588,-1.9440),(30.0445,-1.9395),(29.6349,-1.4998),(29.2585,-1.7022)],stops=[('Kigali',0),('Musanze',2),('Gisenyi',3)],hw=3.8,near=75,hs=45)]
LA=1.75; M=111320*math.cos(math.radians(LA)); MY=110574; O=(29.7,-1.72)
XY=lambda c:np.stack([(np.asarray(c)[:,0]-O[0])*M,-(np.asarray(c)[:,1]-O[1])*MY],-1)
WT=dict(motorway=1,trunk=1,primary=1,secondary=1.05,tertiary=1.35,unclassified=2.2,residential=2.4,living_street=3)
if any(r.get('svc') and r['id'] in ONLY for r in R): WT['service']=1.6
G=collections.defaultdict(list);NM={};k6=lambda c:(round(c[0],6),round(c[1],6)); streets=[]
for r in json.load(open(D+'/seg_all.json')):
    c=r['class']
    if c in('footway','path','steps','cycleway','pedestrian'): continue
    g=shapely.from_wkb(bytes.fromhex(r['geometry']))
    if g.geom_type!='LineString': continue
    co=list(g.coords); streets.append((c,co))
    if c in WT:
        for a,b in zip(co,co[1:]):
            d=math.hypot((a[0]-b[0])*M,(a[1]-b[1])*MY);a,b=k6(a),k6(b);G[a].append((b,d*WT[c]));G[b].append((a,d*WT[c]));NM[a,b]=NM[b,a]=((r['names'] or {}).get('primary'),c)
# largest connected part only
seen={};best=[]
for s in list(G):
    if s in seen: continue
    st=[s];comp=[];seen[s]=1
    while st:
        u=st.pop();comp.append(u)
        for v,_ in G[u]:
            if v not in seen: seen[v]=1;st.append(v)
    if len(comp)>len(best): best=comp
A=np.array(best)
BIG={u for u in best if any(NM[u,v][1] in('trunk','primary','secondary') for v,_ in G[u])};BA=np.array(list(BIG));BL=list(BIG)
near=lambda p,big=0:(BL if big else best)[int(np.argmin((((BA if big else A)[:,0]-p[0])*M)**2+(((BA if big else A)[:,1]-p[1])*MY)**2))]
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
def resample(q,step,loop):
    if loop: q=np.vstack([q,q[:1]])
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];keep=np.r_[True,np.diff(s)>1e-6];q,s=q[keep],s[keep]
    n=int(round(s[-1]/step));t=np.arange(n+(0 if loop else 1))*s[-1]/n;return np.stack([np.interp(t,s,q[:,i]) for i in(0,1)],-1),s[-1]
def smooth(a,sig,loop):
    r=int(sig*4)+1;k=np.exp(-np.arange(-r,r+1)**2/(2*sig**2));k/=k.sum()
    def f(v):
        if loop: p=np.pad(v,r,'wrap')
        else: p=np.pad(v,r,'reflect',reflect_type='odd') if len(v)>r else np.pad(v,r,'edge')
        return np.convolve(p,k,'valid')
    return np.stack([f(a[:,i]) for i in range(a.shape[1])],-1)
def curv(q,loop):
    d=np.roll(q,-1,0)-q;L=np.hypot(*d.T);h=np.arctan2(d[:,1],d[:,0]);x=(np.roll(h,-1)-h+math.pi)%(2*math.pi)-math.pi;k=np.abs(x)/np.maximum(L,.1)
    if not loop:k[-2:]=0
    return np.roll(k,1)
z=13;NT=2**z*256;TC={}
def tile(k):
    f=f"{D}/dem13/{k[0]}_{k[1]}.png"
    if not os.path.exists(f):
        for i in range(4):
            try: urllib.request.urlretrieve(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{k[0]}/{k[1]}.png",f);break
            except Exception as e: err=e
        else: raise err
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32);TC[k]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def el0(x,zz):
    x,zz=np.asarray(x,float),np.asarray(zz,float);lon=O[0]+x/M;lat=O[1]-zz/MY
    X=(lon+180)/360*NT-.5;Y=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*NT-.5
    i=np.floor(X).astype(int);j=np.floor(Y).astype(int);u=X-i;v=Y-j;out=0
    ks={(int(a),int(b)) for di in(0,1) for dj in(0,1) for a,b in np.unique(np.stack([(i+di)>>8,(j+dj)>>8],-1).reshape(-1,2),axis=0)}
    list(ThreadPoolExecutor(16).map(tile,[k for k in ks if k not in TC]))
    def at(a,b):
        r=np.zeros(a.shape,np.float32);t=np.stack([a>>8,b>>8],-1)
        for q in {tuple(x) for x in np.unique(t.reshape(-1,2),axis=0)}:
            m=(t[...,0]==q[0])&(t[...,1]==q[1]);r[m]=TC[(int(q[0]),int(q[1]))][b[m]&255,a[m]&255]
        return r
    return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v
b64=lambda a,t:base64.b64encode(np.asarray(np.round(a)).astype(t).tobytes()).decode()
bl=None
# beside a lake: the height data counts tall trees on the shore as ground, so the land may only climb slowly from the water, and the lake gets a bed
LAKE=None
def el(x,zz):
    h=np.asarray(el0(x,zz),float)
    if not LAKE: return h
    y,g,b=LAKE;P=shapely.points(np.asarray(x,float),np.asarray(zz,float));d=shapely.distance(P,b);w=shapely.contains(g,P)
    return np.where(w,y-.3-np.minimum(4,.12*d),np.where(d<700,np.maximum(y+.3+np.minimum(1.5,.05*d),np.minimum(h,y+.5+.05*d+np.maximum(0,d-250)*.2)),h))
for r in R:
    if ONLY and r['id'] not in ONLY: continue
    LAKE=None
    if r.get('lake'):
        g=max((shapely.from_wkb(bytes.fromhex(w['geometry'])) for w in json.load(open(D+'/wa.json')) if w['class']=='lake'),key=lambda a:a.area)
        g=shapely.transform(g,lambda c:np.stack([(c[:,0]-O[0])*M,-(c[:,1]-O[1])*MY],-1)).simplify(1.5);shapely.prepare(g);b=g.boundary;shapely.prepare(b);LAKE=(r['lake'],g,b)
    for a,b in r.get('link',[]):  # a gap in the map that the race crosses
        a,b=near(a),near(b);d=math.hypot((a[0]-b[0])*M,(a[1]-b[1])*MY);print('  link',a,b,round(d),'m');G[a].append((b,d));G[b].append((a,d));NM[a,b]=NM[b,a]=('link','link')
    loop=r.get('loop',0);w=[near(p,loop and not r.get('any')) for p in r['pts']];P=[];cut=[]
    for a,b in zip(w,w[1:]+(w[:1] if loop else [])): cut.append(a);P+=path(a,b)[:-1]
    if not loop:P.append(w[-1])
    ch=True
    while ch:  # drop out-and-back spurs
        ch=False;i=1
        while i<len(P)-1:
            if P[i-1]==P[i+1]: del P[i:i+2];ch=True;i=max(1,i-1)
            else:i+=1
    names=collections.Counter()
    for a,b in zip(P,P[1:]): names[NM.get((a,b))]+=math.hypot((a[0]-b[0])*M,(a[1]-b[1])*MY)
    q,_=resample(XY(P),2,loop);q=smooth(q,5,loop);q,_=resample(q,2,loop)
    for _ in range(150):
        bad=curv(q,loop)>1/15
        if not bad.any():break
        m=np.clip(smooth(bad[:,None].astype(float),8,loop)*6,0,1);q=q*(1-m)+smooth(q,4,loop)*m
    # where two parts of a road come close, as at a big junction: push them apart until each has its own room
    for _ in range(300 if r.get('apart') else 0):
        n=len(q);v=q[:,None]-q[None];e=np.hypot(v[...,0],v[...,1]);g=np.abs(np.arange(n)[:,None]-np.arange(n));e[np.minimum(g,n-g)*2<90]=1e9;j=e.argmin(1);e=e[np.arange(n),j];w=np.clip((r['apart']-e)/2,0,2)
        if w.max()<.1:break
        q=q+smooth((q-q[j])/np.maximum(e,1)[:,None]*w[:,None],5,loop);q,_=resample(smooth(q,1.5,loop),2,loop)
    q,L=resample(q,4,loop);h=smooth(el(q[:,0],q[:,1])[:,None],r.get('hs',18),loop)[:,0]
    g=np.abs(np.gradient(h)/(L/len(q)));line=LineString(np.vstack([q,q[:1]]) if loop else q)
    print(r['id'],round(L),'m; height',round(h.min()),round(h.max()),'; steepest %',round(100*g.max(),1),'; tightest',round(1/curv(q,loop).max(),1),[(n,round(v)) for n,v in names.most_common(6)],flush=True)
    shapely.prepare(line)
    # height blocks: 16x16 samples, 32 m apart, kept only near the road
    ST=32;BS=ST*16;keep=set();W=1100
    for x,y in q[::20]:
        for i in range(int((x-W)//BS),int((x+W)//BS)+1):
            for j in range(int((y-W)//BS),int((y+W)//BS)+1): keep.add((i,j))
    keep=sorted(keep);I=np.array(keep);ax=np.arange(16)*ST
    X=I[:,0,None,None]*BS+ax[None,None,:];Z=I[:,1,None,None]*BS+ax[None,:,None];X,Z=np.broadcast_arrays(X,Z);H=el(X,Z)
    fs=max(150,L/200);m=9000 if L>20000 else 5000
    fx=np.arange(q[:,0].min()-m,q[:,0].max()+m+fs,fs);fz=np.arange(q[:,1].min()-m,q[:,1].max()+m+fs,fs);FX,FZ=np.meshgrid(fx,fz);F=el(FX,FZ)
    print('  blocks',len(keep),'far',F.shape,flush=True)
    # big mountains further away than the usual 5 km, on a coarse net
    pk=None
    if r.get('peaks'):
        w,b,e,t=r['peaks'];px=np.arange((w-O[0])*M,(e-O[0])*M,300);pz=np.arange(-(t-O[1])*MY,-(b-O[1])*MY,300);P=el(*np.meshgrid(px,pz));pk=dict(x=round(float(px[0]),1),z=round(float(pz[0]),1),st=300,nx=len(px),nz=len(pz),h=b64(P.ravel()*5,'<i2'));print('  peaks',P.shape,'highest',round(float(P.max())))
    if bl is None and os.path.exists(D+'/bld_all.json'):
        bl=[(np.array(b[0]),b[1]) for b in json.load(open(D+'/bld_all.json'))]
        BC=np.array([b[0].mean(0) for b in bl])
    B=[]
    if bl:
        x0,y0=q.min(0)-200;x1,y1=q.max(0)+200;cand=np.where((BC[:,0]>x0)&(BC[:,0]<x1)&(BC[:,1]>y0)&(BC[:,1]<y1))[0]
        pt=shapely.points(BC[cand]);dd=shapely.distance(pt,line);cand=cand[dd<r['near']+20]
        for n in cand:
            c,ht=bl[n];m=shapely.Polygon(c)
            if m.distance(line)>r['near']:continue
            d0=m.distance(line);need=r['hw']+4.2-d0
            if need>0:
                if need>6:continue
                p=m.centroid;s=line.interpolate(line.project(p));vx,vz=p.x-s.x,p.y-s.y;l=math.hypot(vx,vz)
                if l<r['hw']+2:continue
                m=shapely.affinity.translate(m,vx/l*need,vz/l*need)
                if m.distance(line)<r['hw']+3.4:continue
            c=np.array(m.exterior.coords);a=c[1]-c[0];b=c[2]-c[1];p=m.centroid;i=min(len(q)-1,int(line.project(p)/L*len(q)))
            B.append([i,(p.x-q[i,0])*10,(p.y-q[i,1])*10,np.hypot(*a)*10,np.hypot(*b)*10,math.atan2(a[1],a[0])*1000,ht*10])
        B.sort(key=lambda b:b[0])
    S=[]
    lim=line.simplify(5).buffer(150);shapely.prepare(lim);bb=lim.bounds
    for c,co in streets:
        p=XY(np.array(co)[:,:2])
        if p[:,0].max()<bb[0] or p[:,0].min()>bb[2] or p[:,1].max()<bb[1] or p[:,1].min()>bb[3]:continue
        l=LineString(p)
        if not lim.intersects(l):continue
        l=l.intersection(lim)
        for u in getattr(l,'geoms',[l]):
            if u.geom_type!='LineString' or u.length<10:continue
            u=u.difference(line.buffer(r['hw']+1.5)) if u.distance(line)<r['hw']+1.5 else u
            for v in getattr(u,'geoms',[u]):
                if v.geom_type=='LineString' and v.length>10: S.append([1 if c in('trunk','primary','secondary','tertiary') else 0]+[int(round(t)) for xy in v.simplify(1).coords for t in xy])
    stops=[]
    if 'stops' in r:
        T=XY(np.array([w[i] for _,i in r['stops']]))
        stops=[[n,int(np.argmin(((q-T[j])**2).sum(1)))] for j,(n,_) in enumerate(r['stops'])]
        print('  stops km',[(n,round(i*L/len(q)/1000,1)) for n,i in stops])
    # rectangles are stored relative to their road point, so 16 bits are enough
    d=dict(id=r['id'],a=r['a'],b=r['b'],loop=loop,hw=r['hw'],len=L,n=len(q),stops=stops,
      x=b64(q[:,0]*100,'<i4'),z=b64(q[:,1]*100,'<i4'),y=b64(h*50,'<i4'),
      st=ST,bi=b64(I.ravel(),'<i2'),bh=b64(H.ravel()*5,'<i2'),
      far=dict(x=float(fx[0]),z=float(fz[0]),st=float(fs),nx=len(fx),nz=len(fz),h=b64(F.ravel()*5,'<i2')),**({'peaks':pk} if pk else {}),**({'lake':r['lake']} if r.get('lake') else {}),
      bd=b64(np.array(B or [[0]*7]).ravel(),'<i2'),nb=len(B),s=S,
      credit='Roads and buildings © OpenStreetMap contributors, Overture Maps Foundation (ODbL). Heights: Mapzen Terrain Tiles on AWS.')
    s=json.dumps(d,separators=(',',':'));open(f"{OUT}/{r['id']}.json",'w').write(s);print('  buildings',len(B),'streets',len(S),'MB',round(len(s)/1e6,2),flush=True)
