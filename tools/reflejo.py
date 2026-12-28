"""Reflejo de Oliver en la consola apagada: la cara «SAD» de su hoja de modelo, solo con los tonos oscuros.
   python3 tools/reflejo.py   ->   dist/pocket-scene-reflejo.webp (al tamaño de las demás láminas)"""
from PIL import Image, ImageFilter
import collections
T=[(16,44,32),(53,96,59),(139,172,80),(199,217,139)]
W,H=460,682
src=Image.open('arte/family-final/oliver-model.jpeg').convert('RGB')
k=src.width/1500
a=src.crop([int(v*k) for v in (1190,600,1484,921)])
# El fondo de la hoja se quita inundando desde fuera: el contorno oscuro lo separa de la figura.
w,h=a.size;p=a.load();bg=(p[3,3]);out=Image.new('L',a.size,255);o=out.load();q=collections.deque()
def near(c):return sum(abs(c[i]-bg[i]) for i in range(3))<60
for x in range(w):q.append((x,0))
for y in range(h):q.extend([(0,y),(w-1,y)])
while q:
    x,y=q.popleft()
    if not(0<=x<w and 0<=y<h) or o[x,y]==0 or not near(p[x,y]):continue
    o[x,y]=0;q.extend([(x+1,y),(x-1,y),(x,y+1),(x,y-1)])
# Suaviza los escalones de la hoja antes de pasar a puntos finos: así el píxel es el mismo que en el resto del juego.
S=430/w;size=(430,round(h*S))
g=a.convert('L').filter(ImageFilter.GaussianBlur(2.9)).resize(size,Image.LANCZOS)
m=out.filter(ImageFilter.GaussianBlur(4.2)).resize(size,Image.LANCZOS)
img=Image.new('RGB',(W,H),T[0]);d=img.load();gp=g.load();mp=m.load();ox,oy=(W-size[0])//2-26,H-size[1]
for y in range(size[1]):
    for x in range(size[0]):
        v=gp[x,y]
        if mp[x,y]<128:continue
        # Cuatro niveles; el juego los pasa a los tonos oscuros: 3 brillo del ojo, 2 piel y gorro, 1 pelo (trama), 0 nada.
        X,Y=x+ox,y+oy
        t=3 if v>207 else 2 if v>150 else 1 if v>92 else 0
        if 0<=X<W:d[X,Y]=T[t]
# Fuera motas sueltas del JPEG.
seen=set()
for y in range(H):
    for x in range(W):
        if (x,y) in seen or d[x,y]==T[0]:continue
        g_=[(x,y)];seen.add((x,y))
        for c in g_:
            for n in ((c[0]+1,c[1]),(c[0]-1,c[1]),(c[0],c[1]+1),(c[0],c[1]-1)):
                if 0<=n[0]<W and 0<=n[1]<H and n not in seen and d[n]!=T[0]:seen.add(n);g_.append(n)
        if len(g_)<160:
            for c in g_:d[c]=T[0]
img.save('dist/pocket-scene-reflejo.webp',lossless=True)
