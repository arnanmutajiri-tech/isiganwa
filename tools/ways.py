# Finds where a car can leave a road: between houses, trees and walls, over ground that is not too steep, and out again
# somewhere else. Writes the places into data/<road>.json as "ways": [first step, last step, side].
#   python3 tools/ways.py [road ids]       run it again when things beside a road change
import sys,os,re,json,subprocess,time,concurrent.futures as cf,importlib
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
HOME=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE=dict(re.findall(r"\{id:'(\w+)',file:'([\w-]+)'",open(HOME+'/src/main.js').read()))
JS='''async id=>{const g=window.game;await g.go({trip:id,mode:'clock',quality:'high',laps:3},20,0,.1);const r=g.route,W=g.world,R=W.rough;
// everything solid along the whole road, collected piece by piece
for(let i=0;i<r.n;i+=8){for(let k=0;k<400&&(W.update(r.x[i],r.z[i],i,20)>0||k<20);k++);while(R.update(r.x[i],r.z[i],50));}
const near=[],D=40,cell=new Map(),key=(x,z)=>(x+8192)*16384+z+8192,o={};
const hit=(x,z)=>{for(let a=Math.floor((x-1.4)/4);a<=Math.floor((x+1.4)/4);a++)for(let c=Math.floor((z-1.4)/4);c<=Math.floor((z+1.4)/4);c++)for(const s of R.map.get(a*65536+c)||[]){const dx=s.c-s.a,dz=s.d-s.b,t=Math.max(0,Math.min(1,((x-s.a)*dx+(z-s.b)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-s.a-dx*t,z-s.b-dz*t)<1.3)return 1}return 0};
// free ground up to 40 m from the road, on a grid of 1 m
for(let i=0;i<r.n;i++)for(const S of[-1,1])for(let u=0;u<4;u++)for(let l=r.hw+1.6;l<D;l++){const X=Math.round(r.x[i]+r.tx[i]*u-r.tz[i]*S*l),Z=Math.round(r.z[i]+r.tz[i]*u+r.tx[i]*S*l),k=key(X,Z);if(cell.has(k))continue;const q=r.nearest(X,Z,4);let c=null;if(q&&q.d>r.hw+1.5&&R.limit(X,Z,{}).e<=0&&!hit(X,Z))c={x:X,z:Z,y:R.at(X,Z,o).y,i:q.i,d:q.d,c:0};cell.set(k,c)}
// pieces of ground that hang together, and how far along the road each one reaches
const span=[0];for(const a of cell.values()){if(!a||a.c)continue;const n=span.length,Q=[a],S=new Set();a.c=n;while(Q.length){const b=Q.pop();if(b.d<r.hw+4)S.add(b.i);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const e=cell.get(key(b.x+u,b.z+v));if(e&&!e.c&&Math.abs(e.y-b.y)<.42){e.c=n;Q.push(e)}}}
 let L=0;if(S.size){const s=[...S].sort((p,q)=>p-q);let big=r.n-(s[s.length-1]-s[0]);for(let k=1;k<s.length;k++)big=Math.max(big,s[k]-s[k-1]);L=(r.n-big)*r.step}span.push(L)}
const out=[];let was=0,far=0;for(const s of[0,1]){const S=s?1:-1,ok=new Uint8Array(r.n);for(let i=0;i<r.n;i++){if(r.gap[i*2+s]===1)was++;let good=0;for(let u=0;u<4&&!good;u+=1){let n=0,y=r.y[i],c=0;for(let l=r.hw+2;l<r.hw+12;l+=.5){const e=cell.get(key(Math.round(r.x[i]+r.tx[i]*u-r.tz[i]*S*l),Math.round(r.z[i]+r.tz[i]*u+r.tx[i]*S*l)));if(!e||Math.abs(e.y-y)>(n?.42:1))break;y=e.y;c=e.c;n++}if(n>=18&&span[c]>=24)good=1}ok[i]=good}
 for(let i=0;i<r.n;i++)if(ok[i]){let j=i;while(j+1<r.n&&ok[j+1])j++;out.push([i,j,S]);i=j}}
return{id,n:r.n,was,ways:out,now:out.reduce((a,w)=>a+w[1]-w[0]+1,0)}}'''
def go(k,id):
    port=8400+k;srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',HOME],stdout=-3,stderr=-3);time.sleep(.6)
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport=dict(width=320,height=180));g.goto(f'http://localhost:{port}/index.html?game');g.wait_for_function('window.ok',timeout=60000);t=time.time();r=g.evaluate(JS,id);r['t']=round(time.time()-t);b.close();return r
    finally:srv.kill()
if __name__=='__main__':
    ALL=sys.argv[1:] or importlib.import_module('rough-test').ALL
    with cf.ThreadPoolExecutor(3) as x:
        for f in [x.submit(go,k,i) for k,i in enumerate(ALL)]:
            r=f.result();p=f"{HOME}/data/{FILE[r['id']]}.json";d=json.load(open(p));d['real']['ways']=r['ways'];open(p,'w').write(json.dumps(d,separators=(',',':'),ensure_ascii=False));print(r['id'],'steps on both sides',r['n']*2,'open before',r['was'],'free ways',len(r['ways']),'steps',r['now'],'short',sum(b-a<4 for a,b,s in r['ways']),r['t'],'s',flush=True)
