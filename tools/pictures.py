# Turns the Flow pictures into game textures.  pictures.py inputs outdir
import sys,os,json,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
I,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
rd=lambda n:cv2.imread(f"{I}/{n}.jpg") if os.path.exists(f"{I}/{n}.jpg") else None
rz=lambda a,w,h:cv2.resize(a,(int(w),int(h)),interpolation=cv2.INTER_AREA)
jpg=lambda n,a,q=84:cv2.imwrite(f"{O}/{n}.jpg",a,[cv2.IMWRITE_JPEG_QUALITY,q])
def clean(a,x0=0):  # remove small dark specks from painted walls
    g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY);bh=cv2.morphologyEx(g,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)))
    m=(bh>22).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(m);keep=np.zeros(n,np.uint8)
    keep[1:]=((s[1:,4]>5)&(s[1:,4]<330)&(s[1:,2]<26)&(s[1:,3]<26))
    sat=cv2.medianBlur(g,41);mm=keep[l]*(sat>120).astype(np.uint8)
    return cv2.inpaint(a,cv2.dilate(mm,np.ones((7,7),np.uint8)),5,cv2.INPAINT_TELEA)
def crop(n,x0,y0,x1,y1,s=1): a=rd(n);return a[int(y0*s):int(y1*s),int(x0*s):int(x1*s)]
s=1.288;q=4.025
parts={}
def shops():
    for i,(a,b) in enumerate([(97,406),(410,699),(704,1001),(1005,1299),(1304,1592),(1597,1896)]):
        parts[f"shop{i}"]=(rz(crop('B1',a,366,b,858,s),320,500),5.2,6.4)
        parts[f"home{i}"]=(rz(crop('B1',a,366,b,514,s),320,165),5.2,2.9)
def b2(): parts['office']=(rz(crop('B2',2,58,638,334,q),960,420),38,17.5)
def b3(): parts['flats']=(rz(crop('B3',7,36,632,334,q),960,440),26,13)
def b4():
    a=clean(crop('B4',0,97,640,274,q));parts['village']=(rz(a,1000,280),14,3.7)
def b5(): parts['house']=(rz(clean(crop('B5',30,98,610,303,q)),1000,350),9.5,3.2)
def b6():
    a=crop('B6',0,168,640,315,q).copy();x0,x1=int(145*q),int(364*q);m=int(254.5*q);w=min(m-x0,x1-m);a[:,m:m+w]=a[:,m-w:m][:,::-1]
    parts['fence']=(rz(a,1500,279),8.6,2.0)
def sky(n,k,h):
    a=rd(n);a=a[:int(a.shape[0]*h)];jpg('sky-'+k,rz(a,2048,720),86)
def ground(n,k,sz=1024,q=84):
    a=rd(n)
    if a is None: return
    a=rz(a,sz,sz);jpg(k,a,q)
def road():
    a=rz(rd('T1'),1024,1024);l=cv2.GaussianBlur(a,(0,0),60);a=np.clip(a.astype(np.int16)-l+l.mean((0,1)).astype(np.int16),0,255).astype(np.uint8);jpg('road',a,82)
    g=cv2.cvtColor(rz(a,512,512),cv2.COLOR_BGR2GRAY).astype(np.float32);dx=cv2.Sobel(g,5,1,0)/90;dy=cv2.Sobel(g,5,0,1)/90;z=1/np.sqrt(dx*dx+dy*dy+1)
    jpg('road-n',np.uint8(np.dstack([z,dy*z,-dx*z])*127+128),85)
def plants():
    names=[('P1','gum',14),('P2','banana',4.2),('P3','avocado',8.5),('P4','palm',11),('P5','cypress',10),('P6','grass',1.7)];meta={}
    W=2048;sheet=np.zeros((1024*2,W+0,4),np.uint8);slots=[(0,0,682,1024),(682,0,683,1024),(1365,0,683,1024),(0,1024,682,1024),(682,1024,683,1024),(1365,1024,683,1024)]
    for (n,k,hm),(sx,sy,sw,sh) in zip(names,slots):
        a=rd(n)
        if a is None: continue
        f=a.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];mg=np.minimum(b,r)-g
        al=np.clip(1-(mg-18)/90,0,1);ex=np.maximum(mg,0)*0.95;b2,r2=np.minimum(b-ex,g*1.02),np.minimum(r-ex,g*1.22)
        # give see-through pixels a neighbouring leaf colour, so edges stay clean
        c=np.dstack([b2,g,r2]);sol=(al>.9).astype(np.float32);w=cv2.GaussianBlur(sol,(0,0),12)+1e-3;av=cv2.GaussianBlur(c*sol[...,None],(0,0),12)/w[...,None]
        c=c*al[...,None]+av*(1-al[...,None]);ys,xs=np.where(al>.5);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
        if k in('grass',):cx=(x0+x1)/2
        else:
            band=al[int(y1-(y1-y0)*.05):y1];cx=np.average(np.arange(a.shape[1]),weights=band.sum(0)+1e-6)
        half=max(cx-x0,x1-cx)+6;H=y1-y0+4;sc=min((sw-16)/(2*half),(sh-12)/H);rgba=np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8)
        pad=cv2.copyMakeBorder(rgba,0,8,900,900,cv2.BORDER_CONSTANT,value=(60,90,70,0));z=pad[y0:y1+4,int(cx-half)+900:int(cx+half)+900];z=rz(z,z.shape[1]*sc,z.shape[0]*sc)
        ox=sx+(sw-z.shape[1])//2;oy=sy+sh-z.shape[0]-4
        sheet[sy:sy+sh,sx:sx+sw,:3]=np.uint8(c[al>.9].mean(0));sheet[oy:oy+z.shape[0],ox:ox+z.shape[1]]=z
        meta[k]=dict(u0=ox/W,u1=(ox+z.shape[1])/W,v0=1-(oy+z.shape[0])/2048,v1=1-oy/2048,h=hm,w=round(hm*z.shape[1]/z.shape[0],2))
    cv2.imwrite(O+'/plants.webp',sheet,[cv2.IMWRITE_WEBP_QUALITY,88]);return meta
jobs=[shops,b2,b3,b4,b5,b6,road,lambda:sky('S1','sunrise',.50),lambda:sky('S2','sunset',.49),lambda:sky('S4','day',.565),lambda:sky('S5','rain',.55),lambda:ground('T2','dirt'),lambda:ground('T3','brick',512),lambda:ground('G1','grass'),lambda:ground('G2','fields'),lambda:ground('G3','roof',512),lambda:ground('G4','paving',512)]
with ThreadPoolExecutor(4) as ex:
    pm=ex.submit(plants);[f.result() for f in [ex.submit(j) for j in jobs]];meta=pm.result()
A=np.full((2048,2048,3),255,np.uint8);x=y=rowh=8;R={}
for k,(im,wm,hm) in sorted(parts.items(),key=lambda t:-t[1][0].shape[0]):
    h,w=im.shape[:2]
    if x+w+16>2048:x=8;y+=rowh+16;rowh=0
    A[y-8:y+h+8,x-8:x+w+8]=cv2.copyMakeBorder(im,8,8,8,8,cv2.BORDER_REPLICATE);rowh=max(rowh,h)
    c=[int(v) for v in np.median(im.reshape(-1,3),0)[::-1]]
    R[k]=dict(u0=x/2048,u1=(x+w)/2048,v0=1-(y+h)/2048,v1=1-y/2048,w=wm,h=hm,c=c);x+=w+16
print('atlas bottom',y+rowh);jpg('facades',A,86)
open(O+'/pictures.js','w').write('// Made by tools/pictures.py\nexport const facades='+json.dumps(R)+';\nexport const plants='+json.dumps(meta)+';\n')
def standin(k,sz,f):
    if os.path.exists(f"{O}/{k}.jpg"): return
    rs=np.random.default_rng(3)
    def noise(s):
        n=rs.random((s,s)).astype(np.float32);n=np.tile(n,(3,3));n=cv2.resize(n,(sz*3,sz*3),interpolation=cv2.INTER_CUBIC);return n[sz:2*sz,sz:2*sz]
    jpg(k,np.clip(f(noise),0,255).astype(np.uint8),82)
mixc=lambda t,a,b:np.array(a[::-1],np.float32)*(1-t[...,None])+np.array(b[::-1],np.float32)*t[...,None]
standin('grass',1024,lambda n:mixc(np.clip(n(8)*.5+n(64)*.3+n(512)*.5-.15,0,1),(58,84,30),(112,132,58))*(.75+.5*n(400)[...,None]))
def fld(n):
    y,x=np.mgrid[0:1024,0:1024].astype(np.float32);w=(n(6)-.5)*60;r=((y+w)/128).astype(int)%8;c=((x+w*.6+r*137)/205).astype(int)%5;id_=(r*5+c)%7
    pal=np.array([(74,104,40),(118,128,58),(132,86,54),(92,120,46),(150,138,74),(60,92,38),(120,74,46)],np.float32)[:,::-1];a=pal[id_];row=np.where(id_%2==0,np.sin(x/3.2),np.sin((y+w)/3.2));a=a*(.86+.12*row[...,None])*(.8+.4*n(300)[...,None])
    e=(np.minimum((y+w)%128,128-(y+w)%128)<4);a[e]=(38,66,44);return a
standin('fields',1024,fld)
def corr(n):
    y,x=np.mgrid[0:512,0:512].astype(np.float32);a=mixc(np.clip(n(5)*1.3-.35,0,1),(150,152,150),(140,84,58));return a*(.82+.26*np.sin(x*2*np.pi/16)[...,None])*(.9+.2*n(100)[...,None])
standin('roof',512,corr)
def pav(n):
    y,x=np.mgrid[0:512,0:512];r=y//32;xx=(x+(r%2)*32)%64;e=(y%32<2)|(xx<2);a=mixc(n(16),(140,82,66),(168,108,86))*(.85+.3*n(200)[...,None]);a[e]*=.6;return a
standin('paving',512,pav)
