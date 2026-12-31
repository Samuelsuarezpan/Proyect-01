# Colores por material de los héroes y la portada. Uso: python3 propaga.py && python3 bake.py
from PIL import Image,ImageDraw
import json,re,numpy as np,hashlib
import os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D=ROOT+'/dist/'
SRC=ROOT+'/arte/heroes-mono/' # originales de cuatro tonos
_o=Image.open
def _open(f,*a):
    q=SRC+str(f).replace(D,'').replace('/','_')
    return _o(q if str(f).startswith(D) and os.path.exists(q) else f,*a)
Image.open=_open
TON=np.array([[16,44,32],[53,96,59],[139,172,80],[199,217,139]])
def tone(im):
    a=np.array(im.convert('RGBA')).astype(int);l=(54*a[...,0]+183*a[...,1]+19*a[...,2])/256
    t=np.where(l<59,0,np.where(l<115,1,np.where(l<177,2,3)));t[a[...,3]<128]=-1;return t
def packed():
    d=open(D+'siege-motion/packed-data.js').read();o=json.loads(d[d.index('{'):d.rindex('}')+1])
    out={}
    for k,v in o.items():
        m=re.match(r'atlases/(normal|rapid|impact)-(\w+)\.png',k)
        if m:
            im=Image.open(D+'siege-motion/'+v[0]);t=tone(im);w,h,c=v[3],v[4],v[5]
            for i in range(max(v[6])+1): out[(m[1],m[2],i)]=(t[i//c*h:i//c*h+h,i%c*w:i%c*w+w],v[1],v[2])
    return out
def cast():
    j=json.load(open(D+'pocket-cast.json'));im=tone(Image.open(D+'pocket-cast.webp'));out={}
    for h in ['normal','rapid','impact']:
        f=j['index']['h:'+h]['f']
        for i in range(0,len(f),6):
            x,y,w,hh,ox,oy=f[i:i+6];out.setdefault((h,x,y,w,hh),(im[y:y+hh,x:x+w],ox,oy))
    return out
def show(t,z=1,pal=TON,bg=(255,0,255)):
    p=np.vstack([pal,[bg]]).astype('uint8');i=Image.fromarray(p[t]);return i.resize((i.width*z,i.height*z),0)
