# Opens the game once, takes the internet away, and plays: menu, lesson, race, 2 players, clock, friends message.
# Then puts a new version on the server and checks that the player gets it.  LIVE=1 tests the real site (no new version)
import sys,subprocess,time,re,os,shutil,json,threading,http.server,functools
from playwright.sync_api import sync_playwright
HERE='/home/user/game';exe=re.search(r"executable_path='([^']+)'",open(HERE+'/tools/shots.py').read())[1];LIVE=os.environ.get('LIVE');D='/tmp/offline-site';log=[]
SITE='https://isiganwa.vercel.app' if LIVE else 'http://localhost:8146'
if not LIVE:shutil.rmtree(D,ignore_errors=True);shutil.copytree(HERE,D,ignore=shutil.ignore_patterns('.git','node_modules'));subprocess.run(['node',D+'/tools/offline.mjs'],check=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):log.append((s.path,str(a[2]) if len(a)>2 else ''))
srv=None
def serve():
    global srv;srv=http.server.ThreadingHTTPServer(('',8146),functools.partial(H,directory=D));threading.Thread(target=srv.serve_forever,daemon=True).start()
def stop():srv.shutdown();srv.server_close()
if not LIVE:serve()
KEYS="caches.open('isiganwa').then(c=>c.keys()).then(k=>k.length)"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);x=b.new_context(viewport=dict(width=900,height=500));bad=[]
    x.add_init_script("if(!localStorage.getItem('isiganwa.options'))localStorage.setItem('isiganwa.options',JSON.stringify({quality:'low'}))")
    # the finals open too, as for somebody who has won them
    x.add_init_script("if(!localStorage.getItem('isiganwa.medals'))localStorage.setItem('isiganwa.medals',JSON.stringify({remera:{1:1},city:{1:1},pele:{1:1},kigali:{0:1},bugesera:{0:1}}))")
    g=x.new_page();g.on('pageerror',lambda e:bad.append(str(e)[:300]));t=time.time();g.goto(SITE+'/');g.wait_for_function('window.ok',timeout=90000);print('first visit ready in',round(time.time()-t,1),'s')
    want=len(re.findall(r'"[\w./-]+":"[0-9a-f]{10}"',open(HERE+'/sw.js').read() if LIVE else open(D+'/sw.js').read()))
    for _ in range(90):
        n=g.evaluate(KEYS)
        if n>=want:break
        time.sleep(1)
    print('saved',n,'of',want,'files after',round(time.time()-t),'s')
    if not LIVE:print('  answered "not changed":',sum(s=='304' for _,s in log),'full downloads:',sum(s=='200' for _,s in log));stop()
    x.set_offline(True);g.close();g=x.new_page();g.on('pageerror',lambda e:bad.append(str(e)[:300]))
    t=time.time();g.goto(SITE+'/');g.wait_for_function('window.ok',timeout=60000);print('OFFLINE: menu ready in',round(time.time()-t,1),'s, font',g.evaluate("document.fonts.check('800 40px \"Saira Extra Condensed\"')"),'online?',g.evaluate('navigator.onLine'))
    for m in('friends','clock'):
        g.click(f'#mode button[value={m}]') if m!='duo' else 0;print(' ',m+':',g.evaluate("[...document.querySelectorAll('#off,#offnote')].filter(e=>!e.hidden).map(e=>e.textContent).join()"),'| room form hidden:',g.evaluate("document.querySelector('#rjoin').hidden"))
        g.screenshot(path=f'/tmp/off-{m}.jpg',type='jpeg')
    for r in json.loads(g.evaluate("JSON.stringify([...document.querySelectorAll('#trips button')].map(b=>b.dataset.id))"))[1:]:
        g.click(f'#trips button[data-id={r}]');g.wait_for_function(f"game.state==='menu'&&game.opt.trip==='{r}'&&game.route",timeout=60000)
    print('  every road opens');g.click('#go');g.wait_for_function("game.state==='drive'",timeout=90000);print('  clock result',g.evaluate("(async()=>{game.testClock();await new Promise(r=>setTimeout(r,500));return[document.querySelector('#db').textContent,Object.keys(JSON.parse(localStorage.getItem('isiganwa.waiting')||'{}'))]})()"));g.click('#dmenu')
    g.click('#mode button[value=duo]');g.click('#go');g.wait_for_function("game.duo&&game.state==='drive'",timeout=90000);print('  2 players starts');g.keyboard.press('Escape');g.click('#pmenu')
    g.click('#mode button[value=power]');g.click('#learn');g.wait_for_function("game.coach&&game.state==='drive'",timeout=90000);print('  lesson starts:',g.evaluate("document.querySelector('#ctext').textContent"));g.click('#brace');g.wait_for_function("!game.coach||!game.coach.step",timeout=60000);g.wait_for_function("game.state==='drive'",timeout=90000);print('  race with',g.evaluate('game.race.all.length'),'cars starts')
    if not LIVE:
        for f,a,c in(('index.html','<title>Isiganwa','<title>NEW Isiganwa'),('src/hud.js','// Everything','window.hudNew=1;// Everything')):
            s=open(f'{D}/{f}').read();assert a in s;open(f'{D}/{f}','w').write(s.replace(a,c,1))
        subprocess.run(['node',D+'/tools/offline.mjs'],check=True);log.clear();serve();x.set_offline(False)
        g.wait_for_timeout(4000);print('BACK ONLINE in the middle of a race: still racing',g.evaluate("[game.state,document.title]"));g.keyboard.press('Escape');g.click('#pmenu')
        g.wait_for_function("window.ok&&document.title.startsWith('NEW')&&window.hudNew",timeout=60000);print('  at the menu the new version took over; files sent:',[q for q,s in log if s=='200'][:9]);g.wait_for_timeout(3000);print('  stays, files saved',g.evaluate(KEYS),g.evaluate('game.state'))
        g.close();s=open(D+'/index.html').read();open(D+'/index.html','w').write(s.replace('NEW Isi','NEWER Isi',1));subprocess.run(['node',D+'/tools/offline.mjs'],check=True);g=x.new_page();g.goto(SITE+'/');g.wait_for_function("window.ok&&document.title.startsWith('NEWER')",timeout=60000);print('  opening the site again shows the newest version')
    print('errors',bad);b.close()
