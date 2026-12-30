# The game on a television: only a remote (arrows, OK, Back), then a pointer. python3 tools/tv-test.py [pictures folder]
import subprocess,sys,time,os
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=sys.argv[1] if len(sys.argv)>1 else None;W,H=(int(x) for x in os.environ.get('SIZE','1280x720').split('x'))
UA='Mozilla/5.0 (Linux; Android 11; SHARP AQUOS TV Build/RTT0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
srv=subprocess.Popen([sys.executable,'-m','http.server','9871','-d',root],stdout=-3,stderr=-3);time.sleep(1)
exe='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None;bad=[]
def check(n,ok,x=''):
    print('ok ' if ok else 'BAD',n,x,flush=True)
    if not ok:bad.append(n)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=b.new_context(viewport=dict(width=W,height=H),user_agent=UA,service_workers='block');g=c.new_page()
    g.on('pageerror',lambda e:bad.append(str(e)[:200]));shot=lambda n:out and g.screenshot(path=f'{out}/tv-{n}.png')
    st=lambda:g.evaluate('document.body.dataset.state');foc=lambda:g.evaluate("(a=>a.id||a.value||a.textContent.trim().slice(0,30))(document.activeElement)")
    wait=lambda s,t=90000:g.wait_for_function(f"document.body.dataset.state=='{s}'",timeout=t)
    g.goto('http://localhost:9871/');g.wait_for_function('window.ok',timeout=90000);g.wait_for_timeout(800)
    check('known as a television',g.evaluate('window.tv')and st()=='menu');check('OK is on the race button',foc()=='go',foc());shot('menu')
    seen={foc()};K=g.keyboard
    for k in ['ArrowUp']*9+['ArrowRight']*5+['ArrowLeft']*5+['ArrowUp']*18+['ArrowDown']*24+['ArrowRight']*2:K.press(k);seen.add(foc())
    every=set(g.evaluate("game.inp.remote.list().map(a=>a.id||a.value||a.textContent.trim().slice(0,30))"));check('the arrows reach the menu',len(seen)>25,f'{len(seen)} of about {len(every)}, not seen: {sorted(every-seen)[:14]}')
    g.evaluate("document.querySelector('#go').focus()");shot('focus');K.press('Enter');g.wait_for_function("document.body.dataset.state=='drive'");shot('start')
    g.evaluate('window.__hold=1');v0=g.evaluate("(game.step(7,1/60),game.car.v.length())");check('waits for Up',v0<2,round(v0,1));K.press('ArrowUp');g.wait_for_timeout(250);v0=g.evaluate("(game.step(5,1/60),game.car.v.length())");check('one press of Up and it keeps going',v0>8,round(v0,1))
    for k,sg in(('ArrowLeft',-1),('ArrowRight',1)):
        K.down(k);s=g.evaluate("(game.step(.35,1/60),game.inp.steer)");K.up(k);g.wait_for_timeout(260);check(k,s*sg>.2,round(s,2));z=g.evaluate("(game.step(.6,1/60),game.inp.steer)");check(' lets go',abs(z)<.1,round(z,2))
    n=g.evaluate("(game.race.me.fuel=1)");K.down('Enter');K.up('Enter');n=g.evaluate("(game.step(.6,1/60),[game.inp.nitro,game.race.me.boost,game.race.me.fuel])");check('OK is nitro',n[2]<1,n);shot('nitro')
    a=g.evaluate('game.car.v.length()');K.down('ArrowDown');d=g.evaluate("(game.step(.8,1/60),[game.inp.gas,game.car.v.length()])");K.up('ArrowDown');check('down brakes',d[0]==0 and d[1]<a,d)
    g.evaluate('window.__hold=0');K.press('GoBack') if False else g.evaluate("dispatchEvent(new KeyboardEvent('keydown',{keyCode:461,bubbles:true,cancelable:true}))");check('Back pauses',st()=='pause',foc());shot('pause')
    K.press('ArrowDown');check('pause list',foc()=='prest',foc());g.wait_for_timeout(600);g.go_back();g.wait_for_timeout(300);check('Back again drives on',st()=='drive')
    g.wait_for_timeout(600);g.go_back();g.wait_for_timeout(300);check('the browser’s own Back pauses',st()=='pause' and 'localhost' in g.url)
    K.press('Enter');g.wait_for_timeout(100);check('OK drives on',st()=='drive')
    # a television where the arrows move a pointer
    def move(x,y,secs=.1):g.mouse.move(W*x,H*y);return g.evaluate(f"(game.step({secs},1/60),[game.inp.steer,game.inp.brake])")
    g.evaluate("game.inp.remote.keys=false")
    move(.5,.5);a=move(.45,.5);check('cursor goes left',a[0]<-.2,a);g.wait_for_timeout(300);a=g.evaluate("(game.step(.4,1/60),game.inp.steer)");check('cursor stands still',abs(a)<.1,a);a=move(.55,.5);check('cursor goes right',a[0]>.2,a);a=move(.55,.6);check('cursor goes down',a[1]>.5,a)
    move(.5,.5);move(.0,.5);g.wait_for_timeout(300);a=g.evaluate("(game.step(.3,1/60),game.inp.steer)");check('held at the edge',a<-.5,a);a=move(.1,.5);g.wait_for_timeout(300);a=g.evaluate("(game.step(.5,1/60),game.inp.steer)");check('and lets go',abs(a)<.1,a);check('no cursor while driving',g.evaluate("getComputedStyle(document.querySelector('#c')).cursor")=='none')
    g.evaluate("game.step(1,1/60)");g.evaluate("game.endNow(1)");wait('done');g.wait_for_timeout(300);check('a button is ready after the race',foc() in('next','again'),foc());shot('done');K.press('ArrowDown');g.wait_for_timeout(600);g.go_back();g.wait_for_timeout(400);check('Back goes to the menu',st()=='menu',foc())
finally:srv.terminate()
print('errors',bad);sys.exit(bool(bad))
