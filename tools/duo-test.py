# Two players on one keyboard: both cars move with their own keys, each player's powers work, and the race finishes.
import sys,subprocess,time,re
from playwright.sync_api import sync_playwright
D='/home/user/game';exe=re.search(r"executable_path='([^']+)'",open(D+'/tools/shots.py').read())[1]
w=subprocess.Popen([sys.executable,'-m','http.server','8145','-d',D],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport=dict(width=1000,height=560));bad=[]
    g.on('pageerror',lambda e:bad.append(str(e)[:400]));g.on('console',lambda m:bad.append(m.text[:300]) if m.type=='error' and 'REFUSED' not in m.text else None);g.add_init_script("localStorage.setItem('isiganwa.options',JSON.stringify({quality:'low',mode:'duo'}))")
    g.goto('http://localhost:8145/index.html');g.wait_for_function('window.ok',timeout=40000);g.screenshot(path='/tmp/d0.png',timeout=60000);g.click('#go');g.evaluate('window.__hold=1;1');g.evaluate('game.duoStep(4)')
    S="game.race.own.map(c=>[c.name,+(c.s-c.gridS).toFixed(1),Math.round(c.car.speed*3.6),+c.lat.toFixed(2),c.ammo.join(),Math.round(c.hp)])"
    print('start',g.evaluate('game.state'),g.evaluate(S))
    g.keyboard.down('w');g.evaluate('game.duoStep(3)');print('only W',g.evaluate(S));g.keyboard.down('ArrowUp');g.evaluate('game.duoStep(3)');print('both',g.evaluate(S))
    g.evaluate('game.duoDraw()');g.screenshot(path='/tmp/d1.png',timeout=60000)
    g.evaluate("game.race.own.forEach(c=>c.kit=['umuriro','vuba'])");[g.keyboard.press(k) for k in('1','k','2','l','l')];print('changed powers',g.evaluate('game.race.own.map(c=>c.kit)'));g.evaluate("game.race.own.forEach(c=>c.kit=['umuriro','vuba']);game.duoDraw()");g.screenshot(path='/tmp/ls/duo.jpg',type='jpeg')
    g.evaluate("const[a,b]=game.race.own;a.car.v.set(0,0,0);b.kit[0]='umuyaga';const r=game.route,i=Math.round(a.s);b.car.reset(i,a.lat+3);b.s=i;1");g.evaluate('game.duoStep(.05)');g.keyboard.press('.');print('player 2 attacks',g.evaluate(S));g.keyboard.press('e');g.evaluate('game.duoStep(.2)');print('player 1 helps',g.evaluate(S),'boost',g.evaluate('game.race.own[0].boost.toFixed(1)'));g.evaluate('game.duoDraw()');g.screenshot(path='/tmp/d2.png',timeout=60000)
    g.evaluate("const[a,b]=game.race.own;a.kit[0]='umuriro';a.ammo[0]=1;a.cool=0;a.hp=b.hp=100;b.safe=a.safe=0;b.s=a.s-8;b.car.reset(Math.round(b.s),a.lat);1");g.keyboard.down('z');g.keyboard.down('m');g.evaluate('game.duoStep(.05)');g.keyboard.press('q');g.evaluate('game.duoStep(.1)');g.evaluate('game.duoDraw()');g.screenshot(path='/tmp/d4.png',timeout=60000);g.evaluate('game.duoStep(1.5)');print('player 1 fires backward',g.evaluate(S));g.keyboard.up('z');g.keyboard.up('m')
    g.evaluate("const[a,b]=game.race.own;for(const[c,d]of[[a,60],[b,90]]){const i=game.route.w(game.route.endI-d);c.car.reset(i,0);c.s=c.ps=game.race.goal()-d;c.car.v.set(game.route.tx[i]*20,0,game.route.tz[i]*20)}1");g.evaluate('game.duoStep(4)');print('near the end',g.evaluate(S));g.evaluate('game.duoStep(36)');print('stopped',g.evaluate('game.duo.map(p=>[p.car.speed,p.car.gear,p.car.brk,p.car.thr,p.car.i,game.route.n,p.car.p.y].map(v=>+v.toFixed(2)))'));print(g.evaluate('game.state'),g.evaluate("document.querySelector('#dn').textContent+' '+document.querySelector('#db').textContent"));g.evaluate('game.duoDraw()');g.screenshot(path='/tmp/d3.png',timeout=60000)
    g.click('#dmenu');print('menu',g.evaluate('game.state'),g.evaluate('game.duo'));print('errors',bad);b.close()
finally: w.kill()
