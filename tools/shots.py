# Opens a page in a headless browser and saves pictures.  shots.py url out.jpg cols js [js...]
import os,sys,base64,io,subprocess,time
from playwright.sync_api import sync_playwright
from PIL import Image
url,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3])
srv=subprocess.Popen([sys.executable,'-m','http.server',url.split(':')[2][:4],'-d','/home/user/game'],stdout=-3,stderr=-3);time.sleep(.5)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);W,H=map(int,os.environ.get('VP','1280x720').split('x'));g=b.new_page(viewport=dict(width=W,height=H),has_touch=W<1000,is_mobile=W<1000);g.on('console',lambda m:print('·',m.text[:300]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None);g.on('pageerror',lambda e:print('ERR',str(e)[:500]))
        g.goto(url);g.wait_for_function('window.ok',timeout=25000);I=[]
        for j in sys.argv[4:]:
            t=time.time();r=g.evaluate(j);print(round(time.time()-t,1),'s')
            if isinstance(r,str) and r.startswith('data:'): I.append(Image.open(io.BytesIO(base64.b64decode(r.split(',')[1]))).convert('RGB'))
            elif r=='page': I.append(Image.open(io.BytesIO(g.screenshot(type='jpeg'))).convert('RGB'))
            elif r is not None: print(r)
        b.close()
    if I:
        w,h=I[0].size;S=Image.new('RGB',(w*cols,h*((len(I)+cols-1)//cols)))
        for i,m in enumerate(I): S.paste(m,(i%cols*w,i//cols*h))
        S.save(out)
finally: srv.kill()
