"""Láminas fijas del prólogo, montadas con el arte aprobado del proyecto (la primera es la del castillo, que ya existía).
   python3 tools/prologo.py   ->   dist/pocket-scene-pro-{sombra,ocho,mago,reto}.webp"""
import collections, math
from PIL import Image, ImageChops, ImageDraw, ImageFilter
T=[(16,44,32),(53,96,59),(139,172,80),(199,217,139)];W,H=460,682
def quant(im):
    """A los cuatro tonos, por brillo."""
    g=im.convert('RGB').split()[1].point(lambda v:0 if v<70 else 85 if v<134 else 170 if v<195 else 255);o=Image.new('RGB',im.size)
    for i in range(4):o.paste(T[i],mask=g.point(lambda v,i=i:255 if v==i*85 else 0))
    return o
def load(p):return Image.open(p).convert('RGB')
def dim(im,n=1):
    q=quant(im);o=q.copy()
    for i in range(4):o.paste(T[max(0,i-n)],mask=tone(q,i))
    return o
def tone(q,i):return q.split()[1].point(lambda v:255 if v==T[i][1] else 0)
def flood(mask,seeds):
    """Parte de la máscara unida a las semillas."""
    w,h=mask.size;m=mask.load();o=Image.new('L',(w,h),0);p=o.load();q=collections.deque(seeds)
    while q:
        x,y=q.popleft()
        if 0<=x<w and 0<=y<h and m[x,y] and not p[x,y]:p[x,y]=255;q.extend(((x+1,y),(x-1,y),(x,y+1),(x,y-1)))
    return o
BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
def grow(m,n):return m.filter(ImageFilter.MaxFilter(n*2+1))
def save(im,n):im=quant(im);assert im.size==(W,H);im.save(f'dist/pocket-scene-pro-{n}.webp',lossless=True)
castle=quant(load('dist/pocket-scene-castillo.webp').resize((W,H),Image.NEAREST));gate=quant(load('dist/pocket-scene-llega.webp').resize((W,H),Image.NEAREST))
sheet=load('arte/family-final/arthur-model.webp')
def arthur(box,k=.66):
    """Una vista de la hoja de Arthur sin su fondo: (imagen, máscara)."""
    a=sheet.crop(box);w,h=int(a.width*k),int(a.height*k);a=quant(a.resize((w,h),Image.LANCZOS))
    out=flood(tone(a,3),[(x,y) for x in range(w) for y in (0,h-1)]+[(x,y) for y in range(h) for x in (0,w-1)])
    # Fuera el filo de color que deja el fondo junto al contorno.
    out=ImageChops.lighter(out,ImageChops.multiply(grow(out,2),ImageChops.invert(tone(a,0))));m=ImageChops.invert(out)
    return a,m
def put(im,fig,mask,x,y,edge=3,rim=None):
    big=Image.new('L',im.size,0);big.paste(mask,(x,y))
    if rim is not None:im.paste(T[rim],mask=grow(big,edge+2))
    if edge:im.paste(T[0],mask=grow(big,edge))
    lay=Image.new('RGB',im.size);lay.paste(fig,(x,y));im.paste(lay,mask=big)

# 2. La sombra baja del cielo, tapa la luna y abre las garras sobre el castillo.
src=quant(load('arte/family-final/olvido.png').crop((420,30,1650,680)));s2=src.resize((src.width*2//5,src.height*2//5),Image.NEAREST);dark=tone(s2,0);d=ImageDraw.Draw(dark)
w,h=s2.size;ex,ey=int(410*w/820),int(175*h/516)
arch=Image.new('L',(w,h),0);ImageDraw.Draw(arch).ellipse([w*.10,-h*.10,w*.89,h*1.75],fill=255);dark=ImageChops.multiply(dark,arch)
sh=flood(dark,[(ex,ey-30),(ex,ey+20)])
eyes=ImageChops.multiply(tone(s2,3),Image.new('L',(w,h),0));e=Image.new('L',(w,h),0);ImageDraw.Draw(e).rectangle([ex-32,ey-22,ex+32,ey+22],fill=255);eyes=ImageChops.multiply(ImageChops.add(tone(s2,3),tone(s2,2)),e)
def sombra():
    im=castle.copy();k=1.12;z=lambda m:m.resize((int(w*k),int(h*k)),Image.NEAREST);x,y=(W-int(w*k))//2,-4
    m=Image.new('L',(W,H),0);m.paste(z(sh),(x,y));e=Image.new('L',(W,H),0);e.paste(z(eyes),(x,y))
    # El castillo queda por delante, con un filo de luz.
    c=flood(tone(castle,0),[(260,250),(110,300),(350,220)]);cut=Image.new('L',(W,H),0);ImageDraw.Draw(cut).rectangle([0,90,W,362],fill=255);c=ImageChops.multiply(c,cut)
    front=ImageChops.lighter(c,Image.new('L',(W,H),0));ImageDraw.Draw(front).polygon([(80,300),(235,205),(330,120),(388,120),(388,215),(445,225),(459,362),(80,362)],fill=255)
    im.paste(T[0],mask=m);im.paste(T[2],mask=ImageChops.multiply(grow(c,2),ImageChops.multiply(m,cut)));lit=ImageChops.multiply(front,ImageChops.invert(ImageChops.multiply(m,ImageChops.invert(c))))
    im.paste(castle,mask=lit);im.paste(T[3],mask=e);return hedge(im,470)
def hedge(im,y0):
    d=ImageDraw.Draw(im)
    for x in range(0,W,3):
        q=round(y0+math.sin(x*.029)*11+abs(math.sin(x*.135))*-9);d.rectangle([x,q,x+2,H],fill=T[0])
        if x%9==0:d.rectangle([x,q+4,x+2,q+6],fill=T[1])
    return im
save(sombra(),'sombra')

# 3. Los ocho, en pose, delante de una luna de guerra.
def ocho():
    im=Image.new('RGB',(W,H),T[0]);d=ImageDraw.Draw(im);cx,cy=230,250
    for i in range(0,24,2):
        a,b=(i*15-90)*math.pi/180,(i*15-75)*math.pi/180;d.polygon([(cx,cy),(cx+900*math.cos(a),cy+900*math.sin(a)),(cx+900*math.cos(b),cy+900*math.sin(b))],fill=T[1])
    d.ellipse([cx-196,cy-196,cx+196,cy+196],fill=T[2]);d.ellipse([cx-172,cy-172,cx+172,cy+172],fill=T[3])
    d.polygon([(0,430),(90,395),(230,410),(370,392),(W,430),(W,H),(0,H)],fill=T[1])
    src=Image.open('arte/pocket-refresh/boss-intro-poses.png').convert('RGBA')
    for i,x,y,dark in [(4,122,14,1),(0,-6,52,1),(5,256,46,1),(6,-14,190,0),(7,142,176,0),(2,250,206,0),(3,-2,362,0),(1,232,356,0)]:
        c=src.crop((272,i*236,490,i*236+213));f=quant(c.convert('RGB'));m=c.split()[3].point(lambda v:255 if v>127 else 0)
        if i==1:ImageDraw.Draw(m).rectangle([0,178,218,213],fill=0)
        put(im,f,m,x,y,3)
    ImageDraw.Draw(im).rectangle([0,566,W,H],fill=T[0]);return im
save(ocho(),'ocho')

# 4. Arthur, solo ante la puerta del castillo.
def mago():
    im=gate.copy();wall=gate.crop((0,276,112,370));d=ImageDraw.Draw(im)
    d.rectangle([112,262,W,H],fill=T[0]);d.rectangle([190,246,338,262],fill=T[0]);d.rectangle([0,370,W,H],fill=T[0])
    for y in range(276,600,94):im.paste(wall,(0,y));im.paste(wall.transpose(Image.FLIP_LEFT_RIGHT),(W-112,y))
    # La luz del bastón en la oscuridad de la puerta.
    for y in range(270,600,4):
        for x in range(112,W-112,4):
            q=math.hypot((x-230)/128,(y-440)/190)
            if q<1 and BAYER[(y//4%4)*4+x//4%4]<(1.15-q)*17:d.rectangle([x,y,x+3,y+3],fill=T[1])
    floor=gate.crop((0,652,W,H))
    for i,y in enumerate((652,622,592)):im.paste(floor if i%2==0 else floor.transpose(Image.FLIP_LEFT_RIGHT),(0,y))
    f,m=arthur((20,86,400,527));put(im,f,m,(W-f.width)//2,610-f.height,3);return im
save(mago(),'mago')

# 5. Desde su espalda: la horda sube y él la espera en la muralla.
def reto():
    im=Image.new('RGB',(W,H),T[0]);im.paste(castle.crop((0,0,W,96)),(0,0));land=castle.crop((0,390,W,H));d=ImageDraw.Draw(im)
    # Las copas del bosque cierran el horizonte.
    m=Image.new('L',(W,H),0);md=ImageDraw.Draw(m)
    for x in range(0,W,4):
        y=int(72+math.sin(x*.021+1)*12+math.sin(x*.05)*6-abs(math.sin(x*.11))*9)//4*4;md.rectangle([x,y,x+3,H],fill=255);d.rectangle([x,y,x+3,H],fill=T[0]);d.rectangle([x,y-4,x+3,y-1],fill=T[1])
    full=Image.new('RGB',(W,H),T[0]);full.paste(land,(0,76));im.paste(full,mask=m)
    top=372
    for x in range(-34,W,92):
        d.rectangle([x,top-44,x+61,top+4],fill=T[0]);d.rectangle([x+3,top-41,x+58,top+4],fill=T[2]);d.rectangle([x+3,top-41,x+58,top-34],fill=T[3]);d.rectangle([x+28,top-30,x+30,top-12],fill=T[1]);d.rectangle([x+3,top-14,x+58,top-12],fill=T[1])
    d.rectangle([0,top,W,H],fill=T[0]);d.rectangle([0,top+3,W,top+10],fill=T[3])
    for r,y in enumerate(range(top+13,top+84,24)):
        for x in range(-(r%2)*32,W,64):d.rectangle([x,y,x+60,y+20],fill=T[2]);d.rectangle([x,y+17,x+60,y+20],fill=T[1])
    for r,y in enumerate(range(top+88,H,30)):
        for x in range(-(r%2)*50-20,W,100):d.rectangle([x,y,x+96,y+26],fill=T[1])
    f,m=arthur((1130,86,1510,527));put(im,f,m,(W-f.width)//2,604-f.height,3);return im
save(reto(),'reto')
