# Pictures of the open streets.  open-shot.py out.jpg lane,step[,back] ...   (env: ID=remera TIME=day Q=high GOAL=0)
import subprocess,sys,time,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
E=os.environ.get;port=8900+os.getpid()%90;root=__file__.rsplit('/',2)[0]
s=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',root],stdout=-3,stderr=-3);time.sleep(.5);im=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_context(viewport=dict(width=1280,height=720),service_workers='block').new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:600]));g.on('console',lambda m:print(m.text[:900]) if m.type=='error' else None)
    g.goto(f'http://localhost:{port}/index.html?game');g.wait_for_function('window.ok',timeout=90000)
    print(g.evaluate("async o=>{const t=performance.now();const s=await game.go(o,8,0,.05);return s+' in '+((performance.now()-t)|0)+' ms'}",dict(trip=E('ID','remera'),time=E('TIME','day'),rain=0,quality=E('Q','high'),mode='open',goal=int(E('GOAL','0')))))
    for v in sys.argv[2:]:
        f,i,*k=[int(q) for q in v.split(',')]
        r=g.evaluate("""([f,i,k])=>{const c=game.car,N=game.route.net,n=f?N.P[f-1].n:0;c.reset(i<0?n>>1:i,f?(k?-1:1)*.3*N.P[f-1].hw:2,f,k);for(let t=0;t<200;t++)c.step(1/300,{gas:0,brake:0,steer:0,hand:0,hold:1});let q=0;while(game.world.update(c.p.x,c.p.z,c.i,20)>0&&q++<400);game.see();return [game.info.calls,game.info.triangles,N.street(c.o),document.querySelector('canvas').toDataURL('image/jpeg',.9)]}""",[f,i,k[0] if k else 0]);print(v,*r[:3]);im.append(Image.open(io.BytesIO(base64.b64decode(r[3].split(',')[1]))).convert('RGB').resize((1280,720)))
finally:s.kill()
W=Image.new('RGB',(2564 if len(im)>1 else 1280,724*((len(im)+1)//2)))
for i,k in enumerate(im):W.paste(k,((i%2)*1284,(i//2)*724))
W.save(sys.argv[1],quality=88)
