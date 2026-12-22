import sys,random,struct,subprocess,io,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
seed=int(sys.argv[1]); n=int(sys.argv[2]); out=sys.argv[3]; hold=sys.argv[4]=='test'; random.seed(seed); np.random.seed(seed)
L=subprocess.run(['fc-list',':','file','style'],capture_output=True,text=True).stdout.split('\n'); F=set()
for l in L:
    if ':' not in l: continue
    f,s=l.split(':',1); s=s.lower(); lf=f.lower()
    if any(k in lf for k in ('cjk','emoji','math','symbol','italic','oblique','slant','arab','deva','hebrew','thai','script','chan','zapf','dings','smallcaps','caps','-it','opensymbol','quot')) or not lf.endswith(('.ttf','.otf')): continue
    if any(k in lf for k in ('light','thin')) : continue
    F.add(f)
ok=[]
for f in sorted(F):
    try:
        ft=ImageFont.truetype(f,40); a=[ft.getmask(c).getbbox() for c in '0123456789:']
        if all(a) and len({bytes(ft.getmask(c)) for c in '0123456789'})==10 and abs((a[3][3]-a[3][1])-(a[0][3]-a[0][1]))<4: ok.append(f)
    except Exception: pass
# held-out typefaces the net never sees in training
H=[f for f in ok if any(k in f for k in ('Anton','FiraSans-Bold','heroscn','Poppins','Archivo','LiberationSansNarrow','BoldCond','InterDisplay-Bold','Carlito'))]
use=H if hold else [f for f in ok if f not in H]
if seed==1: print(len(ok),len(H),file=sys.stderr)
def one():
    f=random.choice(use); dh=random.choice([10,11,12,13,14,16,18,20,24,30]); S=4; ft=ImageFont.truetype(f,dh*S*2)
    try:
        if 'wght' in f: ft.set_variation_by_axes([random.choice([600,700,800]) if a['name'] in (b'Weight','Weight') else (random.uniform(a['minimum'],a['maximum']) if a['name'] in (b'Width','Width') else a['default']) for a in ft.get_variation_axes()])
    except Exception: pass
    b=ft.getbbox('0'); ft=None or ft
    k=dh*S/(b[3]-b[1]); 
    sec=random.randint(0,900); m,s=divmod(sec,60); 
    r=random.random(); txt=f'{m}:{s:02d}' if m or r<.4 else (f':{s:02d}' if r<.6 else f'{s}.{random.randint(0,9)}')
    if m and m<10 and r<.12: txt='0'+txt
    bb=ft.getbbox(txt); im=Image.new('L',(bb[2]-bb[0]+8,bb[3]-bb[1]+8),0); ImageDraw.Draw(im).text((4-bb[0],4-bb[1]),txt,fill=255,font=ft)
    w,h=im.size; im=im.resize((max(8,int(w*k*random.uniform(.8,1.08))),max(8,int(h*k))),Image.LANCZOS)
    px,py=int(dh*S*random.uniform(.12,.7)),int(dh*S*random.uniform(.1,.55)); py2=int(dh*S*random.uniform(.1,.55))
    W,Hh=im.width+px*2,im.height+py+py2; bg,fg=sorted([random.uniform(0,110),random.uniform(150,255)]); 
    if random.random()<.4: bg,fg=fg,bg
    A=np.zeros((Hh,W),np.float32); A[py:py+im.height,px:px+im.width]=np.asarray(im)/255.
    g=np.linspace(-1,1,Hh)[:,None]*random.uniform(-18,18); base=bg+g; X=base*(1-A)+fg*A
    if random.random()<.15: X[:, :max(1,int(W*.02))]=random.uniform(0,255)
    ph=(random.random(),random.random()); X=Image.fromarray(np.clip(X,0,255).astype('uint8')); X=X.resize((max(6,round(W/S)),max(6,round(Hh/S))),Image.BOX if random.random()<.5 else Image.BICUBIC)
    if random.random()<.7: X=X.filter(ImageFilter.GaussianBlur(random.uniform(.2,.85)*min(1,dh/14)))
    bio=io.BytesIO(); X.convert('RGB').save(bio,'JPEG',quality=random.randint(45,92)); X=np.asarray(Image.open(bio).convert('L'),np.float32); X=np.clip(X+np.random.normal(0,random.uniform(0,5),X.shape),0,255).astype('uint8')
    return txt,sec if m or True else 0,X
with open(out,'wb') as o:
    for _ in range(n):
        t,s,X=one(); tb=t.encode(); o.write(struct.pack('<BHHH',len(tb),s,X.shape[1],X.shape[0])+tb+X.tobytes())
