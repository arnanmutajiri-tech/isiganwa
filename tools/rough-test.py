# Drives off the road at the places where a street or a square begins, and back onto it.  rough-test.py [every nth place] [road ids]
import sys,subprocess,time,concurrent.futures as cf
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 4;ALL=sys.argv[2:] or ['remera','nyarutarama','kimironko','city','rugunga','musanze','convention','kimihurura','rwandex','kacyiru','pele','biryogo','gisenyi','kivu','final','kicukiro']
JS='''async([id,N])=>{const g=window.game;await g.go({trip:id,mode:'clock',quality:'low',laps:3},20,0,.1);const c=g.car,r=g.route,W=g.world,G=[];
for(const s of[0,1])for(let i=0;i<r.n;i++)if(r.gap[i*2+s]){const l=G[G.length-1];l&&l[0]===s&&i-l[2]<2&&i-l[1]<9?l[2]=i:G.push([s,i,i])}
const R=[];for(let q=0;q<G.length;q+=N){const[s,a,b]=G[q],i=(a+b)>>1,S=s?1:-1;c.reset(i,S*r.hw*.4);for(let k=0;k<400&&(W.update(c.p.x,c.p.z,i,20)>0||k<60);k++);while(W.rough.update(c.p.x,c.p.z,50));
 // go for the free place between the houses and the trees, as a driver would
 const clear=u=>{for(let l=r.hw+1.7;l<r.hw+12;l+=.6){const x=r.x[i]+r.tx[i]*u-r.tz[i]*S*l,z=r.z[i]+r.tz[i]*u+r.tx[i]*S*l;for(let A=Math.floor((x-1.4)/4);A<=Math.floor((x+1.4)/4);A++)for(let C=Math.floor((z-1.4)/4);C<=Math.floor((z+1.4)/4);C++)for(const w of W.rough.map.get(A*65536+C)||[]){const dx=w.c-w.a,dz=w.d-w.b,t=Math.max(0,Math.min(1,((x-w.a)*dx+(z-w.b)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-w.a-dx*t,z-w.b-dz*t)<1.15)return l}}return 99};
 let U=0,L=0;for(const u of[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3,4,-4]){const l=clear(u);if(l>L){L=l;U=u}}
 const nx=-r.tz[i]*S,nz=r.tx[i]*S,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),o={at:i,side:S};c.q.setFromAxisAngle({x:0,y:1,z:0},Math.atan2(-nx,-nz));c.p.x+=r.tx[i]*U;c.p.z+=r.tz[i]*U;c.v.set(nx*8,0,nz*8);let out=0,up=1,gap=0,T=0,back=0,hits=0,home=0,px=c.p.x,pz=c.p.z,st=0;
 const run=(secs,goal)=>{for(let t=0;t<secs;t+=1/60){const f=c.f||{x:nx,z:nz};let st0=0,gas=c.speed<9?.6:0,br=0;if(goal){const m=r.nearest(c.p.x,c.p.z,4)||{i:c.i},k=r.w(m.i+7),dx=r.x[k]-c.p.x,dz=r.z[k]-c.p.z;st0=cl(Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz)*2.6,-1,1);if(c.speed<.6&&t>1)st++;if(st>40){gas=0;br=1;st0=-st0;if(st++>150)st=0}}
   c.update(1/60,{gas,brake:br,steer:st0,hand:0,analog:1});if(Math.hypot(c.p.x-px,c.p.z-pz)>4)home++;px=c.p.x;pz=c.p.z;out=Math.max(out,c.o.out);up=Math.min(up,c.u.y);if(c.hit>.3&&!o.h){o.h=1;hits++}if(c.hit<.1)o.h=0;if(c.loose){const y=W.rough.at(c.p.x,c.p.z,{}).y;if(c.o.out>8)gap=Math.max(gap,Math.abs(c.p.y-.47-y))}if(goal&&!c.loose&&t>.2){back=t;return}if(k0++%30===0)W.update(c.p.x,c.p.z,c.i,2)}};let k0=0;
 run(3.5);const far=out,was=c.i;run(25,1);R.push([i,S,+far.toFixed(1),back?+back.toFixed(1):'NO',hits,+up.toFixed(2),+gap.toFixed(2),home,c.i-was,U,+L.toFixed(1),r.gap[i*2+s]])}
return{id,mouths:G.length,R}}'''
def go(k,id):
    port=8200+k;srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d','/home/user/game'],stdout=-3,stderr=-3);time.sleep(.6)
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport=dict(width=480,height=270));E=[];g.on('pageerror',lambda e:E.append(str(e)[:300]));g.goto(f'http://localhost:{port}/index.html?game');g.wait_for_function('window.ok',timeout=60000);r=g.evaluate(JS,[id,N]);b.close();return r,E
    finally:srv.kill()
if __name__=='__main__':
    bad=0
    with cf.ThreadPoolExecutor(3) as x:
        for f in [x.submit(go,k,i) for k,i in enumerate(ALL)]:
            r,E=f.result();R=r['R'];n=len(R);print(r['id'],'places',r['mouths'],'tried',n,'left the road',sum(q[2]>3 for q in R),'came back',sum(q[3]!='NO' for q in R),'errors',E,flush=True)
            for q in R:
                if q[3]=='NO' or q[2]<=3 or q[5]<.6 or q[6]>.6 or q[7]:print('   step %d side %d: out %s m, back after %s s, hits %d, lean %s, height off %s, jumps %d, steps gained %d, aside %s, free %s, kind %d'%tuple(q))
