# Medals, the Tour of Rwanda and the see-through car, with real buttons.  OUT=folder for pictures, PHONE=1 for a phone
import subprocess,sys,time,os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=os.environ.get('OUT','/tmp');phone=bool(os.environ.get('PHONE'));port=8400+phone
srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',ROOT],stdout=-3,stderr=-3);time.sleep(.5);bad=[];n='ph' if phone else 'pc'
PLACE="""k=>{const r=game.race;r.all.forEach((c,i)=>{if(!c.me){c.end=i<k?-9+i:null;c.s=r.me.s-500-i}});testEnd()}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_context(viewport=dict(width=780,height=360) if phone else dict(width=1366,height=768),has_touch=phone,is_mobile=phone,service_workers='block').new_page();g.on('pageerror',lambda e:bad.append(str(e)[:300]))
    g.add_init_script("if(!localStorage.getItem('isiganwa.options')){localStorage.setItem('isiganwa.options',JSON.stringify({quality:'low'}));localStorage.setItem('isiganwa.won','{\"zone\":2}');localStorage.setItem('isiganwa.learned','1')}")
    g.goto(f'http://localhost:{port}/index.html?game');g.wait_for_function('window.ok',timeout=90000);shot=lambda s:(g.wait_for_timeout(500),g.screenshot(path=f'{out}/{n}-{s}.png'))
    race=lambda:(g.click('#go'),g.wait_for_function("game.state==='drive'",timeout=100000))
    said=lambda:g.evaluate("[...document.querySelectorAll('#dn,#dmed,#da,#next')].map(e=>e.hidden?'-':e.textContent)")
    g.click('#skill [value="1"]');race();g.evaluate(PLACE,2);print('second place',said(),g.evaluate("localStorage.getItem('isiganwa.medals')"));shot('medal');g.click('#dmenu');g.wait_for_function("game.state==='menu'");shot('menu')
    g.click('#mode [value=tour]');g.wait_for_timeout(300);g.wait_for_function("game.state==='menu'");shot('tour')
    race();g.evaluate(PLACE,5);print('tour, fifth',said());g.click('#again');g.wait_for_function("game.state==='drive'",timeout=100000)
    for i,k in enumerate((1,3,1,2,1)):
        g.evaluate(PLACE,k);print('stage',i+1,'place',k,g.evaluate('game.opt.trip'),said(),g.evaluate("[...document.querySelectorAll('#board li')].map(e=>e.textContent).join(', ')"));shot(f'stage{i+1}')
        if i<4:g.click('#next');g.wait_for_timeout(300);g.wait_for_function("game.state==='menu'",timeout=100000);i==1 and shot('tour2');race()
    g.click('#next');g.wait_for_timeout(300);g.wait_for_function("game.state==='menu'",timeout=100000);print('new tour',g.evaluate("[game.opt.trip,document.querySelector('#lv').textContent,localStorage.getItem('isiganwa.tour')]"))
    # the see-through car: drive a short piece, finish, and drive again
    g.click('#mode [value=clock]');g.wait_for_timeout(300);race();print(g.evaluate("game.run(25)"));g.evaluate("finishClock=()=>game.testClock();game.testClock()");print('saved',g.evaluate("(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('isiganwa.drive'));return[k,localStorage.getItem(k).length]})()"))
    g.evaluate("window.__hold=0");g.click('#again');g.wait_for_function("game.state==='drive'",timeout=100000);print(g.evaluate("game.run(12)"));g.evaluate("()=>{game.car.v.multiplyScalar(.6)}");print(g.evaluate("game.run(3)"));g.evaluate("window.__hold=0");shot('ghost');print('ghost text',g.evaluate("document.querySelector('#delta').textContent"))
    print('errors',bad);b.close()
finally:srv.kill()
