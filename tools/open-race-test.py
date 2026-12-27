# The race through the open streets in a real browser: every finish, with the test driver following the shortest way.   open-race-test.py [road]
import subprocess,sys,time,os
from playwright.sync_api import sync_playwright
port=9100+os.getpid()%90;root=__file__.rsplit('/',2)[0];bad=[];id=(sys.argv[1:]or['remera'])[0]
s=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',root],stdout=-3,stderr=-3);time.sleep(.5)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_context(viewport=dict(width=640,height=360),service_workers='block').new_page();g.on('pageerror',lambda e:bad.append(str(e)[:400]));g.on('console',lambda m:bad.append(m.text[:300]) if m.type=='error' else None)
    g.goto(f'http://localhost:{port}/index.html?game');g.wait_for_function('window.ok',timeout=90000)
    n=g.evaluate("async id=>{await game.go({trip:id,time:'day',rain:0,quality:'low',mode:'open',goal:1},8,0,.05);return game.route.net.aims.map(a=>a.name)}",id);print(n,flush=True)
    for k in range(1,len(n)+1):
        r=g.evaluate("k=>{game.opt.goal=k;return game.reraceTest()}",k);print(k,n[k-1],r,flush=True)
        if not r.startswith('done'):bad.append('no finish at '+n[k-1])
finally:s.kill()
print('errors',bad)
