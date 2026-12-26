# Two separate browsers join one room and race each other, using the local room server.
# CF=1 uses the real server code under wrangler; LIVE=1 plays the public site; ROAD=remera picks another road.
import sys,subprocess,time,re,os,io
from playwright.sync_api import sync_playwright
from PIL import Image
D='/home/user/game';exe=re.search(r"executable_path='([^']+)'",open(D+'/tools/shots.py').read())[1]
LIVE=os.environ.get('LIVE');ROAD=os.environ.get('ROAD','convention');SITE='https://isiganwa.vercel.app' if LIVE else 'http://localhost:8140';PX=dict(proxy={'server':os.environ['HTTPS_PROXY']}) if LIVE and os.environ.get('HTTPS_PROXY') else {}
web=subprocess.Popen([sys.executable,'-m','http.server','8140','-d',D],stdout=-3,stderr=-3);CF=os.environ.get('CF');srv=subprocess.Popen(['npx','wrangler','dev','--port','8787','--ip','127.0.0.1'],cwd=D+'/server',stdout=open('/tmp/wr.log','w'),stderr=-2,start_new_session=True) if CF else subprocess.Popen(['node',D+'/tools/local-server.mjs','8787'],stderr=-3,env={**os.environ,'FAST':'1'},start_new_session=True);time.sleep(12 if CF else 1)
try:
  with sync_playwright() as p:
    B=[p.chromium.launch(executable_path=exe,**PX,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']) for _ in 'ab'];G=[];bad=[]
    for i,b in enumerate(B):
        g=b.new_page(viewport=dict(width=844,height=440));g.on('console',lambda m,i=i:bad.append((i,m.text[:200])) if m.type=='error' else None);g.on('pageerror',lambda e,i=i:bad.append((i,str(e)[:400])));g.add_init_script("localStorage.setItem('isiganwa.options',JSON.stringify({quality:'low',mode:'friends'}))");G.append(g)
    a,c=G;a.goto(SITE+'/index.html');a.wait_for_function('window.ok',timeout=60000);a.fill('#name','Arnan');a.click('#make');a.wait_for_function('game.room');code=a.evaluate('game.room.code');print('room',code)
    c.goto(f'{SITE}/index.html#r-{code}');c.wait_for_function('window.ok',timeout=60000);c.fill('#name','Keza');c.click('#jform button');c.wait_for_function('game.room&&game.room.players.length===2')
    a.click(f'#trips button[data-id={ROAD}]');c.wait_for_function(f"game.opt.trip==='{ROAD}'",timeout=20000);print('friend follows the road choice');ROAD=='final' or a.click('#laps button[value="1"]');c.wait_for_function('game.route.laps===1',timeout=9000);print('friend follows the number of laps');a.wait_for_function('game.room.players.every(p=>p.ready)&&!document.querySelector("#go").disabled',timeout=60000)
    a.click('#cars [value=ingwe]');c.click('#cars [value=ingagi]');a.wait_for_function("game.room.players.some(p=>p.car==='ingagi')",timeout=9000);c.wait_for_function("game.room.players.some(p=>p.car==='ingwe')",timeout=9000)
    a.screenshot(path='/tmp/f1.png');a.click('#go')
    for g in G: g.wait_for_function("game.state==='drive'",timeout=60000)
    print('both racing')
    print('cars on each screen',[g.evaluate('game.race.all.map(c=>[c.name,c.kind,c.color])') for g in G])
    for g in G: g.keyboard.down('ArrowUp')
    a.wait_for_timeout(7000);R="game.race.all.map(c=>[c.name,+c.s.toFixed(1),Math.round(c.v*3.6)])"
    print('screen 1',a.evaluate(R));print('screen 2',c.evaluate(R))
    # one attacks the other
    A="(()=>{const r=game.race,o=r.all.find(c=>!c.me);return o.id})()";ids=[a.evaluate("game.race.me.s"),c.evaluate("game.race.me.s")];back,front=(a,c) if ids[0]<ids[1] else (c,a);back.evaluate(A)
    for k in ['umuyaga','umuriro','inkuba']: back.evaluate(f"game.race.me.kit[0]='{k}';game.race.me.ammo=[1,1]");back.keyboard.press('q');back.wait_for_timeout(1500)
    print('front car health after the attack',front.evaluate("[game.race.me.hp,game.race.me.wreck]"),'seen by the other',back.evaluate("game.race.all.find(c=>!c.me).hp"))
    a.screenshot(path='/tmp/f2.png');c.screenshot(path='/tmp/f3.png')
    for g in G: g.keyboard.up('ArrowUp')
    if LIVE:
        T="(async()=>{const o=game.race.all.find(c=>!c.me),b=o.buf.length,g=[];let l=o.s;for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,50));g.push(+(o.s-l).toFixed(2));l=o.s}return[b,g.filter(v=>v===0).length]})()";print('friend car updates waiting, still moments',a.evaluate(T))
        # a slow time under the hidden reverse key, which the game never shows for a loop
        r=a.evaluate("([road,time])=>import('./src/net.js').then(async n=>[await n.post({road,time,cp:[1,2,3,4,5,6,7,8,9].map(k=>k*time/10),dev:'a1b2c3d4e5f6g7h8',name:'Test'}),await n.top(road)])",[ROAD+'.1',900]);print('leaderboard save',r)
    elif not CF:
        for g in G: print(g.evaluate('game.run(400)'))
        for g in G: g.wait_for_function("game.race.all.every(c=>c.end!=null)",timeout=9000)
        a.evaluate('window.__hold=0');c.evaluate('window.__hold=0');a.wait_for_timeout(1500);a.screenshot(path='/tmp/f4.png');c.screenshot(path='/tmp/f5.png');print('both finished, results on both screens')
        a.click('#again')
        for g in G: g.wait_for_function("game.state==='menu'",timeout=9000)
        a.wait_for_function('!document.querySelector("#go").disabled',timeout=9000);a.click('[data-opt=shoot] button[value="0"]');c.wait_for_function('game.opt.shoot===0',timeout=9000);a.screenshot(path='/tmp/f6.png');a.click('#go')
        for g in G: g.wait_for_function("game.state==='drive'",timeout=60000)
        print('second race started, powers',[g.evaluate('game.race.power') for g in G])
    else:
        r=a.evaluate("fetch('http://localhost:8787/time',{method:'POST',body:JSON.stringify({road:'zaria.0',time:90,cp:[9,18,27,36,45,54,63,72,81],dev:'a1b2c3d4e5f6g7h8',name:'Keza'})}).then(r=>r.json())");print('leaderboard save',r,a.evaluate("fetch('http://localhost:8787/top?road=zaria.0').then(r=>r.json())"))
    c.close();a.wait_for_function('game.race.all.length===1',timeout=9000);print('leaving is noticed');print('errors',bad)
    for b in B:b.close()
finally:
    import signal;web.kill();os.killpg(srv.pid,signal.SIGTERM)
