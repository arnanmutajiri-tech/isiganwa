# Makes assets/city.webp and city-m.webp: 10 rows of 4 wall pieces each, 256 dots wide.  city-atlas.py <folder with block.jpg shops-a.jpg shops-b.jpg>
# The second picture says for each dot: red = painted wall (takes the colour of the house), green = glass, blue = may be lit at night
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
A=Image.open('assets/facades.jpg').convert('RGB');C=256;ROWS=10;out=Image.new('RGB',(C*4,C*ROWS));msk=Image.new('RGB',(C*4,C*ROWS))
rng=np.random.default_rng(3)
def put(r,c,im,m):out.paste(im,(c*C,r*C));msk.paste(m,(c*C,r*C))
def photo(box,wall=None,thr=.16,lit=None,glass=None,keep=(),src=None):
    im=(src or A).crop(box);w,h=im.size;a=np.asarray(im,np.float32)/255
    if wall is not None:
        px=a[int(h*wall[1]):int(h*wall[3]),int(w*wall[0]):int(w*wall[2])].reshape(-1,3);wc=np.median(px,0);L=a.sum(-1,keepdims=True)+.02;d=np.abs(a/L-wc/(wc.sum()+.02)).sum(-1);br=a.sum(-1)/wc.sum()
        m=np.clip((thr-d)/thr*3,0,1)*np.clip((br-.35)*5,0,1)
        for x0,y0,x1,y1 in [*(lit or []),*keep]:m[int(h*y0):int(h*y1),int(w*x0):int(w*x1)]=0
        t=np.percentile(br[m>.5],75) if (m>.5).any() else 1;g=np.clip(br/t*.8,0,.95)[...,None];o=a*(1-m[...,None])+g*m[...,None]
    else:o=a;m=np.zeros((h,w))
    M=np.zeros((h,w,3));M[...,0]=m
    for x0,y0,x1,y1 in (lit or []):
        s=np.s_[int(h*y0):int(h*y1),int(w*x0):int(w*x1)];M[s][...,2]=1;
    for x0,y0,x1,y1 in (glass or lit or []):
        s=np.s_[int(h*y0):int(h*y1),int(w*x0):int(w*x1)];lum=a[s].mean(-1);M[s][...,1]=np.clip(1.2-lum*1.6,0,1)
    f=lambda z:Image.fromarray((np.clip(z,0,1)*255).astype(np.uint8)).resize((C,C),Image.LANCZOS)
    return f(o),f(M)
sx=lambda k:8+336*k
# row 0: shops with a roller door, row 2: windows upstairs, both from the photos, with the paint taken out
for c,k in enumerate((3,5,1,2)):put(0,c,*photo((sx(k)+14,250,sx(k)+306,506),(.0,.0,.99,.12) if k in(3,5) else (.72,.3,.8,.8) if 0 else (.02,.02,.98,.09),.2 if k in(3,5) else .5,keep=[{3:(.13,.15,.81,1),5:(.1,.15,.73,1),1:(.2,.12,.9,1),2:(.19,.12,.87,1)}[k]]))
W={3:(.29,.32,.7,.9),5:(.32,.32,.72,.9),1:(.29,.32,.72,.91),2:(.3,.32,.7,.95)}
for c,k in enumerate((3,5,1,2)):put(2,c,*photo((sx(k)+4,8,sx(k)+316,168),(.03,.35,.2,.9),.14 if k in(3,5) else .42,lit=[W[k]]))
# row 4: flats with balconies, row 5: glass offices
P=sys.argv[1];B=Image.open(P+'/block.jpg').convert('RGB')
for c,(box,wall,lit) in enumerate((((585,727,965,937),(.02,.12,.1,.3),(.24,.1,.86,.58)),((335,690,580,900),(.02,.1,.25,.9),(.36,.22,.9,.72)),((1615,727,1995,937),(.9,.12,.98,.3),(.14,.1,.76,.58)),((965,690,1180,900),None,(.24,.2,.8,.75)))):put(4,c,*photo(box,wall,.12,lit=[lit],src=B))
# rows 8 and 9: open shops, each in its own colours
for r,(f,y0,y1,X) in enumerate((('shops-a',268,1085,((0,498),(500,1028),(1030,1562),(1564,2088))),('shops-b',328,1085,((112,640),(618,1142),(1140,1652),(1650,2172))))):
    I=Image.open(f'{P}/{f}.jpg').convert('RGB')
    for c,(x0,x1) in enumerate(X):put(8+r,c,*photo((x0,y0,x1,y1),None,lit=[(.3,.42,.7,.92)],glass=[(0,0,.001,.001)],src=I))
for c,(x0,x1) in enumerate(((690,770),(958,1042),(1048,1128),(1228,1312))):
    put(5,c,*photo((int(x0*1.463),int(438*1.463),int(x1*1.463),int(493*1.463)),None,lit=[(.02,.06,.98,.6)]))
def plaster(v=208):
    n=rng.normal(0,1,(C,C)).astype(np.float32);b=np.asarray(Image.fromarray(((rng.random((9,9)))*255).astype(np.uint8)).resize((C,C),Image.BICUBIC),np.float32)/255
    a=v+n*2.2+(b-.5)*16;a[-26:]*=np.linspace(1,.8,26)[:,None];return Image.fromarray(np.clip(np.stack([a]*3,-1),0,255).astype(np.uint8))
def draw(r,c,fn,v=208):
    S=4;im=plaster(v).resize((C*S,C*S));m=Image.new('RGB',(C*S,C*S),(255,0,0));d=ImageDraw.Draw(im);e=ImageDraw.Draw(m)
    def box(x0,y0,x1,y1,col,k=(0,0,0)):
        t=[int(v*C*S) for v in(x0,y0,x1,y1)];d.rectangle(t,fill=col);e.rectangle(t,fill=k)
    def pane(x0,y0,x1,y1,top=(96,128,150),bot=(36,50,62),curtain=0):
        n=24
        for i in range(n):
            t=i/n;col=tuple(int(a+(b-a)*t) for a,b in zip(top,bot));box(x0,y0+(y1-y0)*t,x1,y0+(y1-y0)*(i+1)/n,col,(0,255,255))
        if curtain:box(x0,y0,x0+(x1-x0)*curtain,y1,(198,190,172),(0,40,255))
    def win(x0,y0,x1,y1,n=2,fr=(236,236,232),curtain=0,sill=1,top=(96,128,150),bot=(36,50,62),grid=0,t=.012):
        box(x0-.035,y0-.035,x1+.035,y1+.035,(180,180,178),(255,0,0));box(x0-t,y0-t,x1+t,y1+t,fr)
        w=(x1-x0)/n
        for i in range(n):pane(x0+w*i+t/2,y0,x0+w*(i+1)-t/2,y1,top,bot,curtain if i in(0,) else 0)
        if grid:
            for i in range(1,8):box(x0+(x1-x0)*i/8-.003,y0,x0+(x1-x0)*i/8+.003,y1,(40,40,42))
            box(x0,(y0+y1)/2-.004,x1,(y0+y1)/2+.004,(40,40,42))
        if sill:box(x0-.05,y1+.02,x1+.05,y1+.05,(228,228,222),(120,0,0))
    fn(box,win,pane);put(r,c,im.resize((C,C),Image.LANCZOS),m.resize((C,C),Image.LANCZOS))
# row 1: shops with glass and open doors
def s1(b,w,p):b(0,.0,1,.1,(70,70,72));p(.05,.2,.6,.9,(120,140,150),(60,58,54));b(.32,.2,.335,.9,(230,230,230));b(.66,.16,.94,1,(34,30,28),(0,0,255));b(.7,.45,.9,.62,(150,90,50),(0,0,255));b(.7,.66,.9,.8,(170,140,70),(0,0,255))
def s2(b,w,p):b(0,0,1,.08,(190,40,34));p(.03,.16,.97,.93,(130,156,168),(50,62,70));[b(x-.006,.16,x+.006,.93,(40,42,46)) for x in(.27,.5,.73)];b(.03,.3,.97,.312,(40,42,46))
def s3(b,w,p): # open-front food shop with green folding gates
    G=(24,112,58);g2=(16,84,44);b(.2,.14,.8,1,G);b(.23,.17,.77,.25,(42,72,130));[b(.23+.09*i,.17,.24+.09*i,.25,G) for i in range(7)];b(.23,.27,.77,1,(30,25,22),(0,0,255))
    b(.27,.4,.73,.42,(96,70,46),(0,0,255));b(.26,.72,.74,1,(112,78,48),(0,0,255));q=np.random.default_rng(5);col=[(196,44,30),(224,170,40),(214,120,30),(110,150,50),(236,208,80),(150,60,50),(230,222,200)]
    for r,(y,n) in enumerate(((.36,15),(.64,18),(.675,18),(.71,18),(.86,12))):
        for i in range(n):x=.275+.445*i/n;c=col[int((i//3+r*2)%7)];k=q.uniform(.75,1.1);b(x,y-.0,x+.022,y+.032,tuple(int(min(255,v*k)) for v in c),(0,0,255))
    for x in(.02,.82):
        b(x,.27,x+.16,1,G)
        for m in range(3):b(x+.014+m*.048,.31,x+.05+m*.048,.66,(168,196,204),(0,90,0));b(x+.014+m*.048,.7,x+.05+m*.048,.96,g2)
def s4(b,w,p):b(0,0,1,.08,(36,84,140));b(.05,.2,.45,1,(142,146,148));[b(.05,.2+i*.05,.45,.206+i*.05,(110,114,116)) for i in range(16)];p(.53,.2,.95,.72,(120,140,150),(56,60,60));b(.53,.72,.95,.74,(230,230,226))
for i,f in enumerate((s1,s2,s3,s4)):draw(1,i,f)
# row 3: front of a small house: door and window
draw(3,0,lambda b,w,p:(w(.1,.28,.42,.66,2,curtain=.8),b(.6,.24,.84,1,(94,58,34)),b(.62,.27,.82,.5,(112,72,44)),b(.62,.55,.82,.95,(112,72,44))))
draw(3,1,lambda b,w,p:(w(.18,.26,.82,.68,4,grid=0,curtain=.9)))
draw(3,2,lambda b,w,p:(b(.12,.22,.42,1,(62,66,70)),b(.15,.25,.39,.96,(84,88,92)),w(.56,.3,.88,.66,2,fr=(120,74,40),curtain=.7)))
draw(3,3,lambda b,w,p:(w(.3,.28,.7,.68,2,fr=(108,66,36),grid=1),))
# row 6: new houses and blocks: wide aluminium windows, blue or green glass
draw(6,0,lambda b,w,p:w(.08,.2,.92,.72,4,fr=(232,234,236),top=(120,164,196),bot=(40,74,104)))
draw(6,1,lambda b,w,p:(w(.2,.14,.8,.9,3,fr=(60,62,66),top=(110,150,150),bot=(36,62,62),sill=0),b(.12,.9,.88,.925,(210,210,206)),[b(.12+i*.05,.66,.126+i*.05,.9,(52,54,58)) for i in range(16)],b(.12,.65,.89,.665,(52,54,58))))
draw(6,2,lambda b,w,p:(w(.1,.24,.44,.7,2,top=(120,164,196),bot=(40,74,104)),w(.56,.24,.9,.7,2,top=(120,164,196),bot=(40,74,104))))
draw(6,3,lambda b,w,p:(p(.0,.12,1,.74,(116,160,176),(40,78,92)),[b(x-.006,.12,x+.006,.74,(226,228,228)) for x in(.0,.25,.5,.75,1)],b(0,.42,1,.43,(226,228,228))))
# row 7: sides and backs: mostly plain
draw(7,0,lambda b,w,p:None);draw(7,1,lambda b,w,p:w(.38,.3,.62,.58,2));draw(7,2,lambda b,w,p:(b(.8,0,.815,1,(150,150,148)),[b(.34+i*.06,.1,.38+i*.06,.15,(60,54,48)) for i in range(5)]))
draw(7,3,lambda b,w,p:w(.3,.26,.7,.66,2,fr=(120,74,40),grid=1))
out.save('assets/city.webp',quality=84,method=6);msk.save('assets/city-m.webp',quality=70,method=6)
W=Image.new('RGB',(C*8,C*ROWS));W.paste(out,(0,0));W.paste(msk,(C*4,0));W.save('/tmp/kg/atlas.jpg')
