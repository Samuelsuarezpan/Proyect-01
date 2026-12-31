# Pasa todos los dibujos por la paleta maestra (paleta.json). Origen: arte/v157. Uso: python3 tools/paleta/unifica.py
import json,os,sys,glob
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));S=R+'/arte/v157/';D=R+'/dist/'
hx=lambda c:[int(c[i:i+2],16) for i in(1,3,5)]
P=np.array([hx(c) for c in json.load(open(R+'/tools/paleta/paleta.json'))])
def lab(c):
    c=np.asarray(c,float)/255;c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    m=c@np.array([[.4122,.2119,.0883],[.5363,.6807,.2817],[.0514,.1074,.6300]]);return np.cbrt(m)@np.array([[.2105,1.978,.0259],[.7936,-2.4286,.7828],[-.0041,.4506,-.8087]])
W=np.array([1.,2.1,2.1]);PL=lab(P)*W
def index(a):
    u,i=np.unique(a[...,:3].reshape(-1,3),axis=0,return_inverse=True);d=((lab(u)*W)[:,None]-PL[None])**2;return d.sum(-1).argmin(1)[i].reshape(a.shape[:2])
def shift(a,y,x,f=-1):
    o=np.full_like(a,f);h,w=a.shape;o[max(0,y):h+min(0,y),max(0,x):w+min(0,x)]=a[max(0,-y):h-max(0,y),max(0,-x):w-max(0,x)];return o
def clean(ix,op,times=2,far=.30):
    # un punto suelto (sin ningún vecino de su color) toma el color más repetido a su alrededor, salvo brillos y ojos
    ix=np.where(op,ix,-1)
    for _ in range(times):
        n=np.stack([shift(ix,y,x) for y in(-1,0,1) for x in(-1,0,1) if y or x]);same=(n==ix).sum(0)
        c=np.stack([(n==k).sum(0) for k in range(len(P))]);best=c.argmax(0);dist=np.sqrt(((PL[ix]-PL[best])**2).sum(-1))
        go=op&(same<=1)&(c.max(0)>=3)&(dist<far);ix=np.where(go,best,ix)
    return ix
def do(f,g=None,cl=2,keep=None):
    a=np.array(Image.open(S+f).convert('RGBA'));op=a[...,3]>0;ix=index(a)
    if cl: ix=clean(ix,op,cl)
    a[...,:3]=np.where(op[...,None],P[ix],0);save(a,D+(g or f));return a
def save(a,f): Image.fromarray(a).save(f,'WEBP',lossless=True,quality=100,method=5)
# Suelos: cada mundo se reduce a unos pocos tonos propios de la misma familia, oscuros para que resalten las piezas.
FLOOR=[(['#28464c','#2c5150','#325d52','#3a6852','#447150'],['#5c4f50','#6a5a50','#766551']),
       (['#262447','#34325a','#43426c','#51517b','#5c5d85'],['#33524f','#446a56','#446a56']),
       (['#2c2139','#3b2941','#4a3344','#573b48','#63434b'],['#8f3547','#a84a40','#a84d3a']),
       (['#304468','#3a5276','#446184','#4a6a8b','#4a6b85'],['#496a8a','#4c6c85','#4c6c85'])]
def floors():
    a=np.array(Image.open(S+'pocket-floors.webp').convert('RGBA'));f=json.load(open(D+'pocket-frames.json'))['floors'];H,C=f['height'],f['cell']
    from scipy.ndimage import median_filter
    for w in range(4):
        r=a[:H,w*C:w*C+C,:3];m=np.stack([median_filter(r[...,k],[5,3,3,5][w],mode='wrap') for k in range(3)],-1);L=lab(m);l,A,B=L[...,0],L[...,1],L[...,2]
        base,extra=FLOOR[w];O=lab(r)
        sp=[(A>-.012)&(B>.02),(A<-.012)&(B>.0),0,(l>.70)][w]
        if w==2: sp=(O[...,1]>.06)&(O[...,0]>.45)
        def lev(v,mask,n,q):
            t=np.quantile(v[mask],q) if mask.any() else [];return np.digitize(v,t)
        i=lev(l,~sp,5,[.06,.28,.62,.90]);j=lev(l,sp,3,[.25,.75]);k=np.where(sp,5+j,i)
        # quita motas
        for _ in range(3):
            n=np.stack([np.roll(k,(y,x),(0,1)) for y in(-1,0,1) for x in(-1,0,1) if y or x]);c=np.stack([(n==q).sum(0) for q in range(8)]);k=np.where(((n==k).sum(0)<=2)&~(sp&(w==2)),c.argmax(0),k)
        a[:H,w*C:w*C+C,:3]=np.array([hx(c) for c in base+extra])[k]
    t=a[H:];t[...,:3]=np.where(t[...,3:]>0,P[index(t)],0);a[H:]=t;save(a,D+'pocket-floors.webp')
if __name__=='__main__':
    J=[lambda:do('pocket-enemies54.webp'),lambda:(floors(),do('pocket-character16.webp')),lambda:[do(f) for f in('pocket-splash.webp',)],
       lambda:[do('packed/'+os.path.basename(f),'siege-motion/packed/'+os.path.basename(f),1) for f in glob.glob(S+'packed/*')]+[do('pocket-oliver.webp',cl=1)]]
    ps=[]
    for j in J:
        q=os.fork()
        if not q: j();os._exit(0)
        ps.append(q)
    bad=[os.waitpid(q,0)[1] for q in ps];assert not any(bad),bad
    # Solo las celdas ya pintadas a color: el resto se colorea en el juego con las rampas.
    e=json.load(open(D+'pocket-icons.json'))['index'];a=np.array(Image.open(S+'pocket-icons.webp').convert('RGBA'));b=[(324,0,112,336)]+[(v['y'],v['x'],v['h'],v['w']) for k,v in e.items() if 'face-' in k]
    for y,x,h,w in b: c=a[y:y+h,x:x+w];c[...,:3]=np.where(c[...,3:]>0,P[index(c)],0)
    save(a,D+'pocket-icons.webp')
    # Celdas de héroes en pocket-cast y arquera de la portada: ya usan colores planos, solo cambian al tono maestro.
    for f in('pocket-cast.webp','pocket-splash-layers.webp'):
        a=np.array(Image.open(S+f).convert('RGBA'));T={(16,44,32),(53,96,59),(139,172,80),(199,217,139)};b=a.astype(int);q=(b[...,0]*65536+b[...,1]*256+b[...,2]);mono=np.isin(q,[r*65536+g*256+b for r,g,b in T]);z=(a[...,3]>0)&~mono;a[...,:3]=np.where(z[...,None],P[index(a)],a[...,:3]);save(a,D+f)
