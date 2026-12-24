import json,re,requests,rasterio,numpy as np,os
from rasterio.windows import from_bounds,Window
from rasterio.warp import transform_bounds,reproject,Resampling
from rasterio.transform import from_bounds as fb
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='3')
W,S,E,N=30.088,-1.980,30.172,-1.915
G="https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o"
def heights():
    items=[];t=None
    while 1:
        r=requests.get(G,params=dict(prefix='v1/manifests/',maxResults=1000,fields='items(name),nextPageToken',**({'pageToken':t} if t else {}))).json()
        items+=[i['name'] for i in r['items']];t=r.get('nextPageToken')
        if not t:break
    c=[n for n in items if ('32736' in n or '32735' in n) and '2023' in n];print(len(items),c)
    for n in c:
        d=requests.get("https://storage.googleapis.com/open-buildings-temporal-data/"+n).json();json.dump(d,open(n.split('/')[-1],'w'));print(n,str(d)[:900])
def canopy():
    d=rasterio.open("/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/300101030.tif")
    b=transform_bounds('EPSG:4326',d.crs,W,S,E,N);w=from_bounds(*b,d.transform).round_offsets().round_lengths();a=d.read(1,window=w);np.savez('chm.npz',a=a,b=b);print('canopy',a.shape,a.max(),(a>3).mean())
def sat():
    L=[]
    for m in(6,7,8,9,12):
        x=requests.get("https://sentinel-cogs.s3.us-west-2.amazonaws.com/",params={"list-type":2,"delimiter":"/","prefix":f"sentinel-s2-l2a-cogs/36/M/TC/2026/{m}/"}).text;L+=re.findall(r"<Prefix>(sentinel-s2-l2a-cogs/36/M/TC/2026/\d+/S2[^<]*)",x)
    def q(p):
        try:
            d=rasterio.open(f"/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/{p}SCL.tif");b=transform_bounds('EPSG:4326',d.crs,W,S,E,N);a=d.read(1,window=from_bounds(*b,d.transform),boundless=False);
            return (np.isin(a,[4,5,6,7]).mean() if a.size and (a>0).mean()>.99 else 0,p)
        except Exception as e:return(0,p)
    r=sorted(ThreadPoolExecutor(16).map(q,L))[::-1];print(r[:8])
    json.dump(r[:8],open('s2.json','w'))
for f in(heights,canopy,sat):
    try:f()
    except Exception as e:print(f.__name__,repr(e))
