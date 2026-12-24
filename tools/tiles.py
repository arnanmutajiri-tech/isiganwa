import sys,os,math,urllib.request
from concurrent.futures import ThreadPoolExecutor
z=14;d=sys.argv[1];os.makedirs(d,exist_ok=True)
def t(lon,lat):
    n=2**z;return int((lon+180)/360*n),int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n)
x0,y0=t(30.02,-1.955);x1,y1=t(30.07,-1.995)
def g(a):
    x,y=a;urllib.request.urlretrieve(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",f"{d}/{x}_{y}.png")
L=[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]
list(ThreadPoolExecutor(8).map(g,L));print(len(L),x0,x1,y0,y1)
