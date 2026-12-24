exec(open('sat.py').read().split("def heights")[0])
from rasterio.warp import transform
W,S,E,N=30.062,-2.008,30.172,-1.898
r=json.load(open('s2.json'))
# median of best 5 on a lon/lat grid of 10 m
h=round((N-S)*110574/10);w=round((E-W)*111268/10);T=fb(W,S,E,N,w,h);A=[]
for sc,p in r[:6]:
    o=[]
    for bd in('B04','B03','B02'):
        d=rasterio.open(f"/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/{p}{bd}.tif");b=transform_bounds('EPSG:4326',d.crs,W-.005,S-.005,E+.005,N+.005);win=from_bounds(*b,d.transform).round_offsets().round_lengths();a=d.read(1,window=win);z=np.zeros((h,w),np.float32);reproject(a.astype(np.float32),z,src_transform=d.window_transform(win),src_crs=d.crs,dst_transform=T,dst_crs='EPSG:4326',resampling=Resampling.cubic);o.append(z)
    A.append(np.stack(o,-1))
m=np.median(A,0);np.save('far.npy',m);from PIL import Image
m0=(m-m.min((0,1)))/3000;Image.fromarray((np.clip(m/2800,0,1)**.8*255).astype(np.uint8)).save('far.png');print(m.shape,np.percentile(m,[1,50,99],axis=(0,1)))
