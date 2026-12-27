# The two finals: who may drive them, the news that one is open, the lap alone, the podium, and a final with a friend.
#   final-test.py locks | friends | sizes [folder] [which of 0123]      (three parts, so that they can run at the same time)
import sys,subprocess,time,re,os,json
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));exe=re.search(r"executable_path='([^']+)'",open(D+'/tools/shots.py').read())[1];part=sys.argv[1];port=dict(locks=8481,friends=8482,sizes=8483)[part]+int(sys.argv[3][0] if len(sys.argv)>3 else 0);bad=[]
run=[subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',D],stdout=-3,stderr=-3)]
if part=='friends':run.append(subprocess.Popen(['node',D+'/tools/local-server.mjs'],stdout=-3,stderr=-3,env={**os.environ,'FAST':'1'}))
time.sleep(.7);THREE={'remera':{'0':3},'city':{'0':1},'pele':{'1':2}}
def page(p,vp=(1000,560),touch=False,medals=None,**opt):
    b=p.chromium.launch(executable_path=exe,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_context(viewport=dict(width=vp[0],height=vp[1]),has_touch=touch,is_mobile=touch,service_workers='block').new_page()
    g.on('pageerror',lambda e:bad.append(str(e)[:400]));g.on('console',lambda m:bad.append(m.text[:200]) if m.type=='error' and 'REFUSED' not in m.text else None)
    g.add_init_script("if(!localStorage.getItem('isiganwa.options')){localStorage.setItem('isiganwa.options',%s);localStorage.setItem('isiganwa.learned','1');localStorage.setItem('isiganwa.medals',%s)}"%(json.dumps(json.dumps(dict(quality='low',**opt))),json.dumps(json.dumps(medals or {}))))
    g.goto(f'http://localhost:{port}/index.html?game');g.wait_for_function('window.ok',timeout=60000);return g
# the player drives to the line; the others were there before (n = the player's place)
END="n=>{window.__hold=1;for(let i=0;i<20&&game.state!=='drive';i++)game.step(1,.1);game.endNow(n);for(let i=0;i<14&&document.body.dataset.state!=='done';i++)game.step(1,.1);return[...document.querySelectorAll('#dn,#dmed,#da,#next')].map(e=>e.hidden?'-':e.textContent)}"
try:
  with sync_playwright() as p:
    if part=='locks':
        g=page(p);g.click('#trips [data-id=kigali]');print('locked Kigali:',g.evaluate("[game.opt.trip,document.querySelector('#toast')?.textContent]"));g.click('#trips [data-id=bugesera]');print('locked Bugesera:',g.evaluate("[game.opt.trip,document.querySelector('#toast')?.textContent]"))
        # the third road with a place in the first three opens Kigali
        g=page(p,medals={'city':{'0':1},'pele':{'1':2}},trip='remera',mode='power');g.click('#go');print('third road won:',g.evaluate("n=>{window.__hold=1;for(let i=0;i<9&&game.state!=='drive';i++)game.step(1,.1);const r=game.race;r.all.forEach((c,i)=>{if(!c.me){c.end=i<n?-9+i:null;c.s=r.me.s-500-i}});testEnd();return[...document.querySelectorAll('#dn,#dmed,#da,#next')].map(e=>e.hidden?'-':e.textContent)}",3))
        g.click('#next');g.wait_for_function("game.opt.trip==='kigali'&&game.state==='menu'",timeout=60000);print('gate opens, now on',g.evaluate('game.opt.trip'),g.evaluate("document.querySelector('#gate').className"))
        g.click('#go');print('fourth in Kigali:',g.evaluate(END,4));g.click('#again');print('third in Kigali:',g.evaluate(END,3));print('Bugesera shut:',g.evaluate("document.querySelector('#trips [data-id=bugesera]').classList.contains('lock')"))
        # one lap alone, and the place on the grid that it gives
        g.click('#dmenu');g.evaluate('window.__hold=0');g.click('[data-opt=mode] [value=clock]');g.wait_for_function("game.state==='menu'");g.click('#go');print('lap alone:',g.evaluate("[game.run(300),game.route.laps]"));print(g.evaluate("Object.entries(localStorage).filter(e=>/best/.test(e[0])).join(' ')"));g.click('#dmenu');g.click('[data-opt=mode] [value=power]');print(g.evaluate("document.querySelector('#slot').textContent"))
    if part=='friends':
        a=page(p,(844,440),medals=THREE,mode='friends');c=page(p,(844,440),mode='friends');a.fill('#name','Shema');a.click('#make');a.wait_for_function('game.room');code=a.evaluate('game.room.code')
        c.evaluate("c=>{document.querySelector('#code').value=c}",code);c.fill('#name','Keza');c.click('#jform button');c.wait_for_function('game.room&&game.room.players.length===2');a.click('#trips [data-id=kigali]');c.wait_for_function("game.opt.trip==='kigali'",timeout=20000);print('the friend comes along to Kigali')
        a.wait_for_function('game.room.players.every(p=>p.ready)&&!document.querySelector("#go").disabled',timeout=60000);a.click('#go')
        for g in(a,c):g.wait_for_function("game.state==='drive'",timeout=60000)
        print('laps',[g.evaluate('[game.route.laps,game.race.all.map(c=>c.name+" "+c.kind+" "+c.team)]') for g in(a,c)])
        for g in(a,c):g.keyboard.down('ArrowUp')
        a.wait_for_timeout(5000);print('seen from both',[g.evaluate("game.race.all.map(c=>[c.name,+c.s.toFixed(1)])") for g in(a,c)])
        for g in(a,c):g.keyboard.up('ArrowUp');print(g.evaluate('game.run(400)'))
        for g in(a,c):g.wait_for_function("game.race.all.every(c=>c.end!=null)",timeout=9000)
        for g in(a,c):g.evaluate("for(let i=0;i<14&&document.body.dataset.state!=='done';i++)game.step(1,.1)");print('result',g.evaluate("[...document.querySelectorAll('#dn,#board')].map(e=>e.textContent)"))
    if part=='sizes':
        out=sys.argv[2] if len(sys.argv)>2 else '/tmp'
        for n,(vp,t) in enumerate((((1366,768),False),((1100,620),False),((390,844),True),((844,390),True))):
            if len(sys.argv)>3 and str(n) not in sys.argv[3]:continue
            g=page(p,vp,t,medals={**THREE,'kigali':{'0':1},'bugesera':{'0':1}},trip='kigali' if n%2 else 'bugesera',mode='power');g.screenshot(path=f'{out}/fin{n}-menu.png');g.evaluate("window.__hold=1;document.querySelector('#go').click();for(let i=0;i<20&&game.state!=='drive';i++)game.step(1,.1);game.step(2,.05)");g.screenshot(path=f'{out}/fin{n}-race.png');g.evaluate(END,1);g.screenshot(path=f'{out}/fin{n}-end.png');g.context.browser.close()
finally:
    for r in run:r.terminate()
    print('errors',bad)
