# Reads only the parts of Overture Maps that cover a small box.  overture.py theme type out.json
import sys,json,io,re,requests,threading
import pyarrow as pa, pyarrow.parquet as pq, pyarrow.compute as pc
from concurrent.futures import ThreadPoolExecutor
theme,typ,out=sys.argv[1:4]; W,S,E,N=map(float,sys.argv[4].split(',')) if len(sys.argv)>4 else (30.02,-1.995,30.07,-1.955)
H="https://overturemaps-us-west-2.s3.amazonaws.com/"; P=f"release/2026-12-16.0/theme={theme}/type={typ}/"
loc=threading.local()
def ses():
    if not hasattr(loc,'s'): loc.s=requests.Session()
    return loc.s
def rng(k,a,b):
    for i in range(4):
        try:
            r=ses().get(H+k,headers={"Range":f"bytes={a}-{b-1}"},timeout=60); r.raise_for_status(); return r.content
        except Exception as e: err=e
    raise err
class F(io.RawIOBase):
    def __init__(s,k,n,tail): s.k,s.n,s.p,s.t=k,n,0,tail
    def readable(s): return True
    def seekable(s): return True
    def seek(s,o,w=0): s.p=o if w==0 else s.p+o if w==1 else s.n+o; return s.p
    def tell(s): return s.p
    def size(s): return s.n
    def read(s,c=-1):
        a=s.p; b=s.n if c is None or c<0 else min(s.n,a+c); s.p=b
        if a>=b: return b""
        t0=s.n-len(s.t)
        return s.t[a-t0:b-t0] if a>=t0 else rng(s.k,a,b)
x="";ks=[];tok=""
while True:
    x=ses().get(H,params={"list-type":"2","prefix":P,**({"continuation-token":tok} if tok else {})}).text
    ks+=[(k,int(n)) for k,n in re.findall(r"<Key>(.*?)</Key>.*?<Size>(\d+)</Size>",x)]
    m=re.search(r"<NextContinuationToken>(.*?)<",x)
    if not m: break
    tok=m[1]
print(len(ks),"files",flush=True)
import numpy as np,glob,base64,math,shapely,os
RT=os.environ.get("ROUTES")
if RT:  # keep only what stands near a route, as [rectangle corners in metres, height]
    M=111320*math.cos(math.radians(1.75));cells=set()
    for f in glob.glob(RT+"/*.json"):
        d=json.load(open(f));x=np.frombuffer(base64.b64decode(d["x"]),"<i4")/100;z=np.frombuffer(base64.b64decode(d["z"]),"<i4")/100;w=3 if d["len"]<20000 else 2
        for a,b in {(int(p//60),int(q//60)) for p,q in zip(x,z)}:
            cells|={(a+i,b+j) for i in range(-w,w+1) for j in range(-w,w+1)}
    CK=np.array(sorted(a*100000+b for a,b in cells))
def scan(kn):
    k,n=kn; t=rng(k,max(0,n-3000000),n); L=int.from_bytes(t[-8:-4],'little')
    if L+8>len(t): t=rng(k,n-L-8,n)
    f=F(k,n,t); pf=pq.ParquetFile(f); md=pf.metadata; hit=[]
    names=[md.row_group(0).column(i).path_in_schema for i in range(md.num_columns)]
    ix={q:names.index("bbox."+q) for q in("xmin","xmax","ymin","ymax")}
    for g in range(md.num_row_groups):
        r=md.row_group(g); st={q:r.column(i).statistics for q,i in ix.items()}
        if st["xmin"].min<=E and st["xmax"].max>=W and st["ymin"].min<=N and st["ymax"].max>=S: hit.append(g)
    rows=[]
    for g in hit:
        cols=[c for c in("id","geometry","bbox","names","class","subtype","height","num_floors","road_surface","subclass") if c in pf.schema_arrow.names]
        t=pf.read_row_group(g,columns=cols); b=t["bbox"].combine_chunks()
        m=pc.and_(pc.and_(pc.less_equal(b.field("xmin"),E),pc.greater_equal(b.field("xmax"),W)),pc.and_(pc.less_equal(b.field("ymin"),N),pc.greater_equal(b.field("ymax"),S)))
        if RT:
            cx=((b.field("xmin").to_numpy()+b.field("xmax").to_numpy())/2-29.7)*M;cz=-((b.field("ymin").to_numpy()+b.field("ymax").to_numpy())/2+1.72)*110574
            k=np.isin((cx//60).astype(np.int64)*100000+(cz//60).astype(np.int64),CK)
            t=t.select(["geometry","height"]).filter(pa.array(k))
            for r in t.to_pylist():
                g=shapely.from_wkb(r["geometry"])
                if g.geom_type=="MultiPolygon": g=max(g.geoms,key=lambda a:a.area)
                c=np.array(g.exterior.coords)[:,:2];p=shapely.Polygon(np.stack([(c[:,0]-29.7)*M,-(c[:,1]+1.72)*110574],-1))
                if p.area<14: continue
                q=p.minimum_rotated_rectangle
                if q.geom_type=="Polygon": rows.append([[[round(u,1) for u in e] for e in q.exterior.coords],r["height"] or 0])
            continue
        for r in t.filter(m).to_pylist():
            b=r["bbox"]
            if b["xmin"]<=E and b["xmax"]>=W and b["ymin"]<=N and b["ymax"]>=S: r["geometry"]=r["geometry"].hex(); rows.append(r)
    return rows
with ThreadPoolExecutor(16) as ex: rows=[r for q in ex.map(scan,ks) for r in q]
json.dump(rows,open(out,"w"),default=str); print(typ,len(rows))
