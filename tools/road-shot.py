# Pictures of any road.  road-shot.py out.jpg place ...   place: step[,metres to the right[,second road[,1 = back]]] seen from the car, or c:x,y,z,X,Y,Z = camera and where it looks, told as step/right/up   (env: ID=remera TIME=day Q=high)
import subprocess,sys,time,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
E=os.environ.get;port=8700+os.getpid()%90;root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',root],stdout=-3,stderr=-3);time.sleep(.5);im=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_context(viewport=dict(width=960,height=540),service_workers='block').new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:700]));g.on('console',lambda m:print(m.text[:900]) if m.type=='error' else None)
    g.goto(f'http://localhost:{port}/index.html?game');g.wait_for_function('window.ok',timeout=90000)
    print(g.evaluate("async o=>{const t=performance.now();const s=await game.go(o,8,0,.05);return s+' in '+((performance.now()-t)|0)+' ms'}",dict(trip=E('ID','remera'),time=E('TIME','day'),rain=0,quality=E('Q','high'),mode='clock')))
    for v in sys.argv[2:]:
        cam=v.startswith('c:');k=[float(q) for q in v.removeprefix('c:').split(',')]
        r=g.evaluate("""([k,cam])=>{const c=game.car,r=game.route;const at=(i,l,h)=>{const q=r.spot(i,l,0);return[q.x,(r.gy?r.gy[r.w(Math.round(i))]:q.y)+h,q.z]};if(cam)c.reset(Math.round(k[0]),0,0);else c.reset(Math.round(k[0]),k[1]||0,k[2]||0,k[3]||0);if(!cam)for(let t=0;t<200;t++)c.step(1/300,{gas:0,brake:0,steer:0,hand:0,hold:1});let q=0;while(game.world.update(c.p.x,c.p.z,c.i,20)>0&&q++<400);if(cam)game.shot(at(k[0],k[1],k[2]),at(k[3],k[4],k[5]));else game.see();return [game.info.calls,game.info.triangles,[c.o.f,+c.p.y.toFixed(1)],document.querySelector('canvas').toDataURL('image/jpeg',.9)]}""",[k,cam]);print(v,*r[:3]);im.append(Image.open(io.BytesIO(base64.b64decode(r[3].split(',')[1]))).convert('RGB').resize((960,540)))
finally:s.kill()
W=Image.new('RGB',(1924 if len(im)>1 else 960,544*((len(im)+1)//2)))
for i,k in enumerate(im):W.paste(k,((i%2)*964,(i//2)*544))
W.save(sys.argv[1],quality=86)
