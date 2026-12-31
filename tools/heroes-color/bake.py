from refs import *;import pickle,os,shutil
src=SRC;os.makedirs(src,exist_ok=True)
out=pickle.load(open('out.pkl','rb'))
def save(a,f): Image.fromarray(a).save(f,'WEBP',lossless=True,quality=100,method=6,exact=True)
def orig(f):
    q=src+f.replace('/','_')
    if not os.path.exists(q): shutil.copy(D+f,q)
    return np.array(Image.open(q).convert('RGBA'))
d=open(D+'siege-motion/packed-data.js').read();o=json.loads(d[d.index('{'):d.rindex('}')+1])
for k,v in o.items():
    m=re.match(r'atlases/(normal|rapid|impact)-(\w+)\.png',k)
    if not m: continue
    a=orig('siege-motion/'+v[0]);w,h,c=v[3],v[4],v[5]
    for i in range(max(v[6])+1): a[i//c*h:i//c*h+h,i%c*w:i%c*w+w]=color(*out['p',m[1],m[2],i])
    save(a,D+'siege-motion/'+v[0])
a=orig('pocket-cast.webp')
for k,(t,l) in out.items():
    if k[0]=='c': _,h,x,y,w,hh=k;a[y:y+hh,x:x+w]=color(t,l)
save(a,D+'pocket-cast.webp')
a=orig('pocket-oliver.webp')
for r in (0,1):
    for i in range(14): a[r*96:r*96+96,i*104:i*104+104]=color(*out['o',r,i])
R0=ref('o');Rf=ref('of');a[192:272,0:112]=color(*Rf)
for (x,y,w,h),rr in (((160,192,172,157),R0),((360,192,36,36),Rf),((400,192,18,18),Rf)):
    t=ol[y:y+h,x:x+w];a[y:y+h,x:x+w]=color(t,prop(t,[rr],S=3 if w>100 else 2,n=5 if w>100 else 3,scale=True,lam=.02))
save(a,D+'pocket-oliver.webp')
a=orig('pocket-icons.webp')
for i,k in enumerate(('nf','rf','if')): a[324:436,i*112:i*112+112]=color(*ref(k))
j=json.load(open(D+'pocket-icons.json'));IT=tone(Image.open(D+'pocket-icons.webp'))
for h,k in(('normal','nf'),('rapid','rf'),('impact','if')):
    t,l=ref(k);t=t.copy();t[np.isin(l,[M.index(b) for b in('bgv','bgg','bgr')])]=-1
    for s in('','+'):
        e=j['index']['i:face-'+h+s];y,x,n=e['y'],e['x'],e['w'];c=IT[y:y+n,x:x+n];a[y:y+n,x:x+n]=color(c,prop(c,[(t,l)],S=1,n=3,scale=True,lam=.05))
save(a,D+'pocket-icons.webp')
import splash
a=orig('pocket-splash.webp');save(splash.splash(),D+'pocket-splash.webp')
a=orig('pocket-splash-layers.webp');b=splash.archer();m=b[...,3]>0;a[173:232,50:140][m]=b[m];save(a,D+'pocket-splash-layers.webp')
