# Drives every given road and lists shaders that are only made on the way (each one is a stutter on a phone).  python3 tools/shader-test.py remera,final   (remera+ = its open streets)
import subprocess,sys,time
from playwright.sync_api import sync_playwright
s=subprocess.Popen([sys.executable,'-m','http.server','8171','-d','/home/user/game'],stdout=-3,stderr=-3);time.sleep(.5)
JS="""async(id)=>{const g=game,open=id.endsWith('+');id=id.replace('+','');if(!window.LP){window.LP=[];const gl=document.querySelector('#c').getContext('webgl2'),lp=gl.linkProgram;gl.linkProgram=function(p){LP.push((gl.getShaderSource(gl.getAttachedShaders(p)[1]).match(/#define SHADER_NAME (.*)|#define USE_[A-Z_]+|#define DOUBLE_SIDED/g)||[]).join(' ').replace(/#define /g,'')+' / '+(gl.getShaderSource(gl.getAttachedShaders(p)[0]).match(/#define USE_INSTANCING\\w*/g)||[]));return lp.call(gl,p)}}
 await g.go({trip:id,mode:open?'open':'power',goal:1,laps:1,quality:'medium'},g.route?g.route.startI:0,0,1);g.car.reset(g.route.startI,0);LP.length=0;const c=g.car,r=g.route,out=[],T=[];
 if(open){for(const F of r.net.P){if(F.id%5)continue;c.reset(F.n>>1,0,F.id);for(let q=0;q<400;q++){const t=performance.now(),left=g.world.update(c.p.x,c.p.z,c.i,1);T.push(performance.now()-t);if(!left)break}g.snap();if(LP.length)out.push('lane '+F.id+': '+LP.splice(0).join(' || '))}}
 else for(let i=r.startI;i<(r.loop?r.startI+r.n:r.endI);i+=14){const k=r.loop?i%r.n:i;c.reset(k,0);for(let q=0;q<400;q++){const t=performance.now(),left=g.world.update(c.p.x,c.p.z,c.i,1);T.push(performance.now()-t);if(!left)break}const b=performance.now();g.snap();if(LP.length)out.push(k+': '+LP.splice(0).join(' || '))}
 T.sort((a,b)=>b-a);return [id,out,'slowest pieces ms '+T.slice(0,4).map(Math.round)]}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for id in sys.argv[1].split(','):
        g=b.new_context(viewport=dict(width=660,height=310),has_touch=True,is_mobile=True,service_workers='block').new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8171/index.html?game');g.wait_for_function('window.ok',timeout=90000);r=g.evaluate(JS,id);print(r[0],r[2],*r[1],sep='\n   ',flush=True);g.close()
finally:s.kill()
