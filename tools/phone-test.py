# The turned game on an upright phone: room link, Tilt steering, back at the menu, and offline.  LIVE=1 for the real site
import subprocess,sys,time,os
from playwright.sync_api import sync_playwright
live=os.environ.get('LIVE');SITE='https://isiganwa.vercel.app' if live else 'http://localhost:8161';srv=None if live else subprocess.Popen([sys.executable,'-m','http.server','8161','-d','/home/user/game'],stdout=-3,stderr=-3);time.sleep(.5);bad=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);x=b.new_context(viewport=dict(width=390,height=700),has_touch=True,is_mobile=True)
    def visit(end=''):
        g=x.new_page();g.on('pageerror',lambda e:bad.append(str(e)[:300]));g.goto(SITE+'/'+end)
        while not any('?game' in q.url for q in g.frames):g.wait_for_timeout(100)
        F=next(q for q in g.frames if '?game' in q.url);F.wait_for_function('window.ok',timeout=90000);return g,F
    g,F=visit('#r-ABCDE');print('size inside',F.evaluate('[innerWidth,innerHeight,turned]'),'| room code from the link:',F.evaluate("[document.querySelector('#code').value,game.opt.mode]"))
    print('tilt right by 14 degrees gives',F.evaluate("(async()=>{setTimeout(()=>dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:14,gamma:-50})),200);const ok=await game.inp.askTilt();return [ok,game.inp.tilt]})()"))
    for _ in range(90):
        n=g.evaluate("caches.open('isiganwa').then(c=>c.keys()).then(k=>k.length)")
        if n>104:break
        g.wait_for_timeout(1000)
    g.close();x.set_offline(True)
    if srv:srv.kill()
    g,F=visit();print('offline, files saved',n,'| inside',F.evaluate('[innerWidth,innerHeight,turned,navigator.onLine]'));F.evaluate("document.querySelector('#mode [value=power]').click()");F.tap('#go');F.wait_for_function("game.state==='drive'",timeout=120000)
    F.tap('#bpause');F.wait_for_function("game.state==='pause'",timeout=20000);F.tap('#pmenu');F.wait_for_function("game.state==='menu'",timeout=60000);print('race, pause and menu work');print('errors',bad)
finally:srv and srv.kill()
