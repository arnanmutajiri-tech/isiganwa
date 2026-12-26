# Takes the small pictures of the cars for the menu.  python3 tools/car-pictures.py
import subprocess,sys,time,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));s=subprocess.Popen([sys.executable,'-m','http.server','8177','-d',D],stdout=-3,stderr=-3);time.sleep(.5)
try:
  with sync_playwright() as p:
    g=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']).new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8177/tools/car-view.html');g.wait_for_function('window.ok',timeout=60000);time.sleep(1)
    for k in ['umusambi','ingwe','kagoma','ingagi','intashya']:
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f"pick('{k}'),thumb()").split(',')[1])));im.resize((240,120),Image.LANCZOS).save(f'{D}/assets/car-{k}.webp',quality=84);print(k,im.getbbox(),os.path.getsize(f'{D}/assets/car-{k}.webp'))
finally:s.kill()
