# Gets building heights, tree heights and satellite colours for one place, ready for tools/real.py.
#  fetch.py workdir W,S,E,N    (the box round the road, in degrees)
import sys,json,re,math,os,glob,requests,rasterio,numpy as np
from rasterio.windows import from_bounds
from rasterio.warp import transform,transform_bounds,reproject,Resampling
from rasterio.transform import from_bounds as fb
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='3')
D=sys.argv[1];W,S,E,N=map(float,sys.argv[2].split(','));os.makedirs(D,exist_ok=True)
OB='https://storage.googleapis.com/open-buildings-temporal-data/';LIST='https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o'
def heights():
    man=os.path.dirname(os.path.abspath(D))+'/manifests';os.makedirs(man,exist_ok=True)
    if not glob.glob(man+'/*.json'):
        items=[];t=None
        while 1:
            r=requests.get(LIST,params=dict(prefix='v1/manifests/',maxResults=1000,fields='items(name),nextPageToken',**({'pageToken':t} if t else {}))).json();items+=[i['name'] for i in r['items']];t=r.get('nextPageToken')
            if not t:break
        for n in items:
            if re.search('32735|32736',n) and '2023' in n:open(man+'/'+n.split('/')[-1],'w').write(requests.get(OB+n).text)
    files=[]
    for f in glob.glob(man+'/*.json'):
        d=json.load(open(f));x,y=transform('EPSG:4326','EPSG:'+re.search(r'EPSG_(\d+)',f)[1],[W,E],[S,N])
        for t in d['tilesets']:
            for s in t['sources']:
                a=s['affineTransform'];w=s['dimensions'];X,Y=a['translateX'],a['translateY']
                if X<max(x) and X+w['width']*.5>min(x) and Y>min(y) and Y-w['height']*.5<max(y):files.append(d['uriPrefix'].replace('gs://','https://storage.googleapis.com/')+s['uris'][0])
    w=round((E-W)*111268);h=round((N-S)*110574);T=fb(W,S,E,N,w,h);out=np.full((2,h,w),-99.,np.float32)
    for f in files:
        d=rasterio.open('/vsicurl/'+f);b=transform_bounds('EPSG:4326',d.crs,W-.001,S-.001,E+.001,N+.001);B=d.bounds;b=(max(b[0],B.left),max(b[1],B.bottom),min(b[2],B.right),min(b[3],B.top))
        if b[0]>=b[2] or b[1]>=b[3]:continue
        win=from_bounds(*b,d.transform).round_offsets().round_lengths()
        for k,bi in enumerate((2,3)):
            a=d.read(bi,window=win);z=np.full((h,w),-99.,np.float32);reproject(a,z,src_transform=d.window_transform(win),src_crs=d.crs,dst_transform=T,dst_crs='EPSG:4326',src_nodata=-99,dst_nodata=-99,resampling=Resampling.average);out[k]=np.where(z>-90,z,out[k])
    np.savez(D+'/hgt.npz',h=out[0].astype(np.float16),p=out[1].astype(np.float16),box=(W,S,E,N));v=out[0][out[1]>.4];print('heights',out.shape,'missing',round(float((out[0]<-90).mean()),3),'m at 25, 50, 95, 99.9 %',np.percentile(v,[25,50,95,99.9]).round(1).tolist(),flush=True)
def key(x,y,z=9):
    n=2**z;X=int((x+180)/360*n);Y=int((1-math.asinh(math.tan(math.radians(y)))/math.pi)/2*n);return ''.join(str(((X>>i)&1)+2*((Y>>i)&1)) for i in range(z-1,-1,-1))
def canopy():
    k={key(x,y) for x in(W-.01,E+.01) for y in(S-.01,N+.01)};R=6378137;m=lambda y:R*math.log(math.tan(math.pi/4+math.radians(y)/2))
    b=[math.radians(W-.01)*R,m(S-.01),math.radians(E+.01)*R,m(N+.01)];res=None;out=None
    for q in k:
        d=rasterio.open(f"/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{q}.tif");res=d.res[0]
        if out is None:out=np.zeros((round((b[3]-b[1])/res),round((b[2]-b[0])/res)),np.uint8)
        B=d.bounds;c=(max(b[0],B.left),max(b[1],B.bottom),min(b[2],B.right),min(b[3],B.top))
        if c[0]>=c[2] or c[1]>=c[3]:continue
        a=d.read(1,window=from_bounds(*c,d.transform).round_offsets().round_lengths());a=np.where(a==255,0,a);j,i=round((b[3]-c[3])/res),round((c[0]-b[0])/res);a=a[:out.shape[0]-j,:out.shape[1]-i];out[j:j+a.shape[0],i:i+a.shape[1]]=a.astype(np.uint8)
    np.savez(D+'/chm.npz',a=out,b=b);print('trees',out.shape,'tallest',out.max(),'share above 3 m',round(float((out>3).mean()),3),flush=True)
def satellite():
    W1,S1,E1,N1=W-.03,S-.03,E+.03,N+.03;cog='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
    L=[]
    for g in GRID:
        for m in(6,7,8,9,12):L+=re.findall(r"<Prefix>(sentinel-s2-l2a-cogs/\d+/\w/\w\w/2026/\d+/S2[^<]*)",requests.get(cog,params={"list-type":2,"delimiter":"/","prefix":f"sentinel-s2-l2a-cogs/{g}/2026/{m}/"}).text)
    def q(p):
        try:
            d=rasterio.open(f"/vsicurl/{cog}{p}SCL.tif");a=d.read(1,window=from_bounds(*transform_bounds('EPSG:4326',d.crs,W,S,E,N),d.transform));return(np.isin(a,[4,5,6,7]).mean() if a.size and (a>0).mean()>.99 else 0,p)
        except Exception:return(0,p)
    r=sorted(ThreadPoolExecutor(16).map(q,L))[::-1][:6];print('clear satellite days',[(round(float(a),2),p[-24:-1]) for a,p in r],flush=True)
    h=round((N1-S1)*110574/10);w=round((E1-W1)*111268/10);T=fb(W1,S1,E1,N1,w,h)
    def one(t):
        p,bd=t;d=rasterio.open(f"/vsicurl/{cog}{p}{bd}.tif");win=from_bounds(*transform_bounds('EPSG:4326',d.crs,W1-.005,S1-.005,E1+.005,N1+.005),d.transform).round_offsets().round_lengths();a=d.read(1,window=win,boundless=True,fill_value=0);z=np.zeros((h,w),np.float32);reproject(a.astype(np.float32),z,src_transform=d.window_transform(win),src_crs=d.crs,dst_transform=T,dst_crs='EPSG:4326',resampling=Resampling.cubic);return z
    v=list(ThreadPoolExecutor(6).map(one,[(p,bd) for _,p in r for bd in('B04','B03','B02')]));A=np.stack([np.stack(v[i*3:i*3+3],-1) for i in range(len(r))]);A[A<=0]=np.nan
    m=np.nan_to_num(np.nanmedian(A,0));np.save(D+'/far.npy',m);json.dump([W1,S1,E1,N1],open(D+'/far.json','w'));print('satellite',m.shape,'empty',round(float((m[...,0]==0).mean()),3),np.percentile(m,50,axis=(0,1)).round().tolist(),flush=True)
GRID=sys.argv[3].split(',') if len(sys.argv)>3 else ['35/M/RT']
for f in(heights,canopy,satellite):f()
