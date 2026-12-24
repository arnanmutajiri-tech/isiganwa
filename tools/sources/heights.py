exec(open('sat.py').read().split("def heights")[0])
W,S,E,N=30.098,-1.971,30.137,-1.936
u=['19dcc_2023_06_30/tile_C85_VVcqEDs.tif','19dcc_2023_06_30/tile_7-JT-oJ78Jg.tif','19db4_2023_06_30/tile_edQfk4N_VyY.tif','19db4_2023_06_30/tile_wnlbOfPrKck.tif']
w=round((E-W)*111268);h=round((N-S)*110574);T=fb(W,S,E,N,w,h);out=np.full((2,h,w),-99.,np.float32)
for f in u:
    d=rasterio.open('/vsicurl/https://storage.googleapis.com/open-buildings-temporal-data/v1/geotiffs/'+f);b=transform_bounds('EPSG:4326',d.crs,W-.001,S-.001,E+.001,N+.001)
    B=d.bounds;b=(max(b[0],B.left),max(b[1],B.bottom),min(b[2],B.right),min(b[3],B.top))
    if b[0]>=b[2] or b[1]>=b[3]:continue
    win=from_bounds(*b,d.transform).round_offsets().round_lengths()
    for k,bi in enumerate((2,3)):
        a=d.read(bi,window=win);z=np.full((h,w),-99.,np.float32);reproject(a,z,src_transform=d.window_transform(win),src_crs=d.crs,dst_transform=T,dst_crs='EPSG:4326',src_nodata=-99,dst_nodata=-99,resampling=Resampling.average);out[k]=np.where(z>-90,z,out[k])
np.savez('hgt.npz',h=out[0],p=out[1]);print(out.shape,(out[0]<-90).mean(),np.percentile(out[0][out[1]>.4],[5,25,50,75,95,99.9]))
