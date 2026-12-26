# Takes the lesson with real key presses (or touches), wins and loses races, and checks what opens.  PHONE=1 for a phone, SKIP=1 leaves the lesson out, FROM=7 starts at that step
import sys,subprocess,time,re,os
from playwright.sync_api import sync_playwright
exe=re.search(r"executable_path='([^']+)'",open('/home/user/game/tools/shots.py').read())[1];phone=os.environ.get('PHONE');out=os.environ.get('OUT','/tmp')
srv=subprocess.Popen([sys.executable,'-m','http.server','8131','-d','/home/user/game'],stdout=-3,stderr=-3);time.sleep(.5)
# steps the game by hand, so a slow test machine doesn't matter; steers by itself unless told to
DRIVE="""(o)=>{const g=game,c=g.car,r=g.route;const u=Object.getPrototypeOf(g.inp).update;g.inp.update=function(dt){u.call(this,dt);if(window.auto!==0){const k=r.w(c.i+Math.round((5+c.speed*.55)/r.step)),dx=r.x[k]-c.p.x,dz=r.z[k]-c.p.z,f=c.f||{x:0,z:-1};if(!window.free)this.steer=Math.max(-1,Math.min(1,Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz)*3));this.gas=c.speed<(window.vmax||19)?1:0;this.brake=c.speed>(window.vmax||19)+2?.5:0}return this}}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(**(dict(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True) if phone else dict(viewport=dict(width=800,height=450))));bad=[]
    g.on('console',lambda m:bad.append(m.text[:200]) if m.type=='error' else None);g.on('pageerror',lambda e:bad.append(str(e)[:400]))
    g.add_init_script("if(!localStorage.getItem('isiganwa.options')){localStorage.setItem('isiganwa.sharp','1');localStorage.setItem('isiganwa.options',JSON.stringify({quality:'low'}))}")
    g.goto('http://localhost:8131/index.html?game');g.wait_for_function('window.ok',timeout=40000)
    print('fresh start:',g.evaluate("[game.opt.trip,game.opt.skill,game.opt.laps]"))
    if not os.environ.get('SKIP'):
      (g.tap if phone else g.click)('#learn');g.wait_for_function("game.state==='drive'",timeout=120000);g.evaluate(DRIVE);shot=0;g.evaluate("n=>{for(;n-->1;)game.coach.next()}",int(os.environ.get('FROM','1')))
      text=lambda:g.evaluate("[document.querySelector('#cstep').textContent,document.querySelector('#ctext').textContent,[...document.querySelectorAll('#ckeys kbd')].map(k=>k.textContent).join(' + '),[...document.querySelectorAll('.point')].map(k=>k.id).join()]")
      down=lambda k,s:g.evaluate("([s,n])=>document.querySelector(s).dispatchEvent(new PointerEvent('pointerdown',{pointerId:n,bubbles:true}))",[s,abs(hash(s))%90+2]) if phone else g.keyboard.down(k)
      up=lambda k,s:g.evaluate("([s,n])=>document.querySelector(s).dispatchEvent(new PointerEvent('pointerup',{pointerId:n,bubbles:true}))",[s,abs(hash(s))%90+2]) if phone else g.keyboard.up(k)
      seen='';t0=time.time();done={}
      while time.time()-t0<300 and g.evaluate("game.state")=='drive':
          t=text()
          if t[0] and t[1]!=seen:
              seen=t[1];print('  step',t,g.evaluate("[game.car.speed.toFixed(1),...game.race.all.slice(1).map(c=>((c.s-game.race.me.s)*4|0)+' m')]"));shot+=1;g.wait_for_timeout(500);g.screenshot(path=f'{out}/lesson{shot}.jpg',type='jpeg',quality=80)
              n=t[0][:1]
              if n=='2':
                  g.evaluate("window.free=1")
                  for k,v in(('ArrowLeft',-1),('ArrowRight',1)):
                      if phone:g.evaluate(f"game.inp.touch.held=true;game.inp.touch.steer={v}");g.wait_for_function(f"game.coach.{'L' if v<0 else 'R'}||game.coach.i>1",timeout=20000);g.evaluate("game.inp.touch.held=false")
                      else:g.keyboard.down(k);g.wait_for_function(f"game.coach.{'L' if v<0 else 'R'}||game.coach.i>1",timeout=20000);g.keyboard.up(k)
                  g.evaluate("window.free=0")
              if n=='4':down('q','#p-umuriro');up('q','#p-umuriro')
              if n=='5':down('z','#tback');g.wait_for_function('game.coach.held>.5||game.coach.i>4',timeout=20000);g.screenshot(path=f'{out}/lessonback.jpg',type='jpeg',quality=80)
              if n=='6':
                  g.wait_for_timeout(300);down('q','#p-umuriro');up('q','#p-umuriro');g.wait_for_timeout(300);up('z','#tback')
              if n=='8':down('e','#p-vuba');up('e','#p-vuba')
              if n=='9':
                  print('  powers before',g.evaluate('game.race.me.kit'))
                  for k,v in(('1','#p-inkuba'),('2','#p-ingabo')):down(k,v);up(k,v);g.wait_for_timeout(1500 if phone else 0)
                  print('  powers after',g.evaluate('game.race.me.kit'));g.wait_for_timeout(300);g.screenshot(path=f'{out}/changed.jpg',type='jpeg',quality=80)
          if t[0][:1]=='7' and 'close' in g.evaluate("document.querySelector('#warn').textContent+''").lower()+'x':pass
          if t[0][:1]=='7':g.evaluate("game.race.balls.length?(window.free=1,game.inp.steer=0):0")
          g.wait_for_timeout(120)
      print('after the lesson:',g.evaluate("[game.state,document.querySelector('#dn').textContent,document.querySelector('#next').textContent,localStorage.getItem('isiganwa.learned')]"),'took',round(time.time()-t0),'s');g.screenshot(path=f'{out}/lessondone.jpg',type='jpeg',quality=80)
    if not phone:
        g.evaluate("window.free=0");g.click('#go' if os.environ.get('SKIP') else '#next');g.wait_for_function("game.state==='drive'",timeout=120000)
        for win in(0,1):
            g.evaluate("""w=>{const r=game.race,m=r.me;r.all.forEach((c,i)=>{if(i)c.end=w?null:-1});game.car.reset(game.route.startI,0);m.s=0}""",win)
            g.evaluate("""w=>{const r=game.race;for(const c of r.all)if(!c.me){if(w){c.s=game.route.startI;c.end=null}}}""",win)
            print('result',g.evaluate("window.testEnd()"));g.wait_for_timeout(300);print(' ',g.evaluate("[game.state,document.querySelector('#dn').textContent,document.querySelector('#da').textContent,document.querySelector('#next').hidden,localStorage.getItem('isiganwa.won')]"))
            if not win:g.click('#again');g.wait_for_function("game.state==='drive'",timeout=120000)
        g.screenshot(path=f'{out}/won.jpg',type='jpeg',quality=80);g.click('#next');g.wait_for_function("game.state==='menu'&&game.opt.trip==='nyarutarama'",timeout=30000);print('next level loaded',g.evaluate("[game.opt.laps,document.querySelector('#lv').textContent]"));g.screenshot(path=f'{out}/menu2.jpg',type='jpeg',quality=80)
        g.evaluate("document.querySelector('#trips button[data-id=final]').click()");g.wait_for_function("game.opt.trip==='final'&&!document.querySelector('#go').disabled",timeout=60000);print('the last road opens without winning the others:',g.evaluate("[game.opt.trip,document.querySelector('#go').textContent,document.querySelector('#lv').textContent]"))
        g.reload();g.wait_for_function('window.ok',timeout=40000);print('after closing and coming back:',g.evaluate("localStorage.getItem('isiganwa.won')"))
    print('errors',[x for x in bad if 'REFUSED' not in x]);b.close()
finally: srv.kill()
