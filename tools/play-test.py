# Plays the game with real key presses and touches in a headless browser.
import sys,subprocess,time,re
from playwright.sync_api import sync_playwright
exe=re.search(r"executable_path='([^']+)'",open('/home/user/game/tools/shots.py').read())[1]
srv=subprocess.Popen([sys.executable,'-m','http.server','8130','-d','/home/user/game'],stdout=-3,stderr=-3);time.sleep(.5)
S="[game.state,Math.round(game.car.speed*3.6),game.car.i-game.route.startI,game.car.gear-1,game.opt.quality,document.querySelector('#kmh').textContent,document.body.dataset.state]"
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for vp,touch in((dict(width=640,height=400),0),(dict(width=844,height=390),1)):
        g=b.new_page(viewport=vp,has_touch=bool(touch),is_mobile=bool(touch));bad=[];g.on('console',lambda m:bad.append(m.text[:200]) if m.type=='error' else None);g.on('pageerror',lambda e:bad.append(str(e)[:300]))
        g.add_init_script("localStorage.setItem('isiganwa.options',JSON.stringify({quality:'low'}));localStorage.setItem('isiganwa.won','{\"remera\":1}')")
        g.goto('http://localhost:8130/index.html?game');g.wait_for_function('window.ok',timeout=30000)
        if touch:
            g.tap('#trips button[data-id=nyarutarama]');g.wait_for_function("document.body.dataset.state==='menu'&&game.opt.trip==='nyarutarama'");g.tap('#go')
        else: g.click('#go')
        g.wait_for_function("game.state==='drive'",timeout=60000)
        if touch:
            g.evaluate("document.querySelector('#tgas').dispatchEvent(new PointerEvent('pointerdown',{pointerId:5,bubbles:true,clientX:780,clientY:300}))")
        else: g.keyboard.down('ArrowUp')
        g.wait_for_timeout(6000);print('gas ',g.evaluate(S))
        if touch: g.evaluate("document.querySelector('#tgas').dispatchEvent(new PointerEvent('pointerup',{pointerId:5,bubbles:true}));document.querySelector('#tbrake').dispatchEvent(new PointerEvent('pointerdown',{pointerId:6,bubbles:true,clientX:690,clientY:320}))")
        else: g.keyboard.up('ArrowUp');g.keyboard.down('ArrowDown')
        g.wait_for_timeout(4000);print('brake',g.evaluate(S))
        if touch: g.tap('#bpause')
        else: g.keyboard.up('ArrowDown');g.keyboard.press('c');g.keyboard.press('Escape')
        g.wait_for_timeout(300);print('pause',g.evaluate(S),'fits',g.evaluate("document.documentElement.scrollWidth<=innerWidth"));g.click('#pmenu');print('menu',g.evaluate(S),'errors',[b for b in bad if 'REFUSED' not in b]);g.close()
    b.close()
finally: srv.kill()
