"""Reflejo de Oliver en la consola apagada. Es el niño real: ropa normal, nada del juego.
   La cámara es la propia pantalla: se le ve desde abajo, sujetando la consola y mirando hacia ella.
   python3 tools/reflejo.py   ->   dist/pocket-scene-reflejo.webp (al tamaño de las demás láminas)"""
from PIL import Image, ImageChops, ImageDraw, ImageFilter
# Cuatro niveles; el juego los pasa a los tonos oscuros: 3 brillo del ojo, 2 piel, 1 pelo y ropa (trama), 0 nada.
T=[(16,44,32),(53,96,59),(139,172,80),(199,217,139)]
W,H,Z,C=460,682,4,230
img=Image.new('RGB',(W,H),T[0]);P=1
def mask(draw):
    """Forma dibujada en grande y reducida: curvas limpias, a un punto."""
    m=Image.new('L',(W*Z,H*Z),0);draw(ImageDraw.Draw(m))
    return m.filter(ImageFilter.GaussianBlur(5)).resize((W,H),Image.LANCZOS).point(lambda v:255 if v>127 else 0)
def step(v,tab):
    for (a,b),(c,d) in zip(tab,tab[1:]):
        if v<=c:return b+(d-b)*(v-a)/(c-a)
    return tab[-1][1]
low=False
def under_view(p):
    """Perspectiva desde abajo: la mandíbula se acerca y crece; la frente y el pelo se alejan y se achatan."""
    x,y=p;y=max(0,min(682,y))
    return C+(x-C)*step(y,[(0,.80),(96,.80),(250,.93),(340,1.04),(420,1.15),(480,1.13),(540,1),(682,1)]),step(y,[(0,170),(96,170),(200,232),(280,281),(334,325),(376,357),(424,402),(453,432),(490,508),(550,556),(682,682)])
def curve(pts,closed=True,n=12):
    """Curva que pasa por los puntos; con un tercer valor, el punto es una punta."""
    o=[];L=len(pts);g=(lambda i:pts[i%L]) if closed else (lambda i:pts[max(0,min(L-1,i))])
    for i in range(L if closed else L-1):
        a,b,c,e=(g(i+j-1) for j in range(4))
        ta=(0,0) if len(b)>2 else ((c[0]-a[0])/2,(c[1]-a[1])/2);tb=(0,0) if len(c)>2 else ((e[0]-b[0])/2,(e[1]-b[1])/2)
        for s in range(n+1):
            u=s/n;h1=2*u**3-3*u*u+1;h2=u**3-2*u*u+u;h3=-2*u**3+3*u*u;h4=u**3-u*u
            q=tuple(h1*b[j]+h2*ta[j]+h3*c[j]+h4*tb[j] for j in(0,1));o.append(tuple(v*Z for v in (under_view(q) if low else q)))
    return o
def flip(pts):return [(2*C-p[0],)+tuple(p[1:]) for p in pts]
def sym(half):
    """Contorno simétrico a partir de la mitad izquierda, de arriba abajo."""
    return half+[p for p in flip(half)[::-1] if p[0]!=C]
def shape(pts,tone,edge=0,clip=None):
    m=mask(lambda q:q.polygon(curve(pts),fill=255))
    if clip:m=ImageChops.multiply(m,clip)
    if edge:img.paste(T[0],mask=m.filter(ImageFilter.MaxFilter(edge*2+1)))
    img.paste(T[tone],mask=m);return m
def stroke(pts,tone,w,clip=None):
    def f(q):
        for x,y in curve(pts,False,40):q.ellipse([x-w*Z/2,y-w*Z/2,x+w*Z/2,y+w*Z/2],fill=255)
    m=mask(f)
    if clip:m=ImageChops.multiply(m,clip)
    img.paste(T[tone],mask=m)
def both(f,pts,*a,**k):f(pts,*a,**k);f(flip(pts),*a,**k)

# El techo de la habitación, con sus esquinas y la lámpara encendida detrás.
for f in (lambda p:p,flip):stroke(f([(-6,250),(70,150),(146,50)]),1,3)
stroke([(146,50),(C,50),(314,50)],1,3)
for tone,a,b in ((1,46,19),(2,30,11)):img.paste(T[tone],mask=mask(lambda q:q.ellipse([(300-a)*Z,(120-b)*Z,(300+a)*Z,(120+b)*Z],fill=255)))
# Jersey: los hombros quedan lejos y los brazos vienen hacia la pantalla.
body=shape(sym([(C,520),(176,524),(130,540),(104,566),(92,610),(90,690,P)]),1)
for y in (588,612):stroke([(40,y+16),(130,y+4),(C,y+10),(330,y+4),(420,y+16)],2,8,body)
for f in (lambda p:p,flip):
    arm=shape(f([(108,556),(88,584),(66,622),(50,664),(40,700,P),(96,700,P),(112,650),(122,604),(116,566)]),1,3)
    for a,b in (((34,590),(120,612)),((14,612),(118,638))):stroke(f([a,((a[0]+b[0])/2,(a[1]+b[1])/2-5),b]),2,8,arm)
# Cuello y borde del jersey.
low=True
shape(sym([(C,430),(178,440),(176,490),(170,520),(192,540),(C,550)]),1,3)
shape(sym([(C,540),(192,530),(172,506,P),(160,514,P),(176,544),(204,560),(C,566)]),2,3)
# Pelo de detrás y orejas, bajas porque la cabeza se ve desde abajo.
shape(sym([(C,130),(160,142),(112,186),(94,250),(96,320),(112,384,P),(C,400)]),1)
for f in (lambda p:p,flip):
    ear=shape(f([(122,338),(98,326),(80,342),(82,374),(98,402),(120,408),(132,390)]),2,3)
    stroke(f([(112,350),(98,346),(94,362),(104,372),(102,386)]),0,4,ear)
# Cabeza: ancha en la mandíbula, que está cerca, y estrecha en la frente, que se aleja.
head=shape(sym([(C,196),(160,206),(124,250),(114,310),(116,366),(134,420),(170,458),(C,476)]),2,3)
# Debajo de la barbilla, en sombra.
under=shape([(116,390,P),(140,416),(178,436),(204,448),(C,452),(256,448),(282,436),(320,416),(344,390,P),(330,430),(290,466),(C,490),(170,466),(130,430)],1,0,head)
stroke([(120,398),(142,418),(178,437),(204,449),(C,453),(256,449),(282,437),(318,418),(340,398)],0,3,head)
# Boca, apretada para no llorar, y el labio de abajo.
stroke([(196,412),(210,400),(C,395),(250,400),(264,412)],0,5)
stroke([(214,424),(C,419),(246,424)],1,4)
# Nariz desde abajo: la punta tapa el puente y se ven los agujeros.
stroke([(196,350),(192,362),(200,372),(214,372)],0,4);stroke(flip([(196,350),(192,362),(200,372),(214,372)]),0,4)
stroke([(208,344),(216,333),(C,329),(244,333),(252,344)],0,4)
both(shape,[(204,360),(212,352),(221,356),(222,364),(212,368)],0)
stroke([(222,374),(C,377),(238,374)],0,4)
# Ojos grandes que miran hacia la pantalla, con el párpado caído y a punto de llorar.
for s,f in enumerate((lambda p:p,flip)):
    shape(f([(142,304),(152,284),(174,276),(196,284),(206,306),(198,326),(174,334),(152,326)]),0)
    e=shape(f([(149,306),(158,293),(176,288),(192,294),(199,308),(192,321),(174,327),(157,320)]),3)
    x=178 if s==0 else 282
    shape([(x-13,311),(x-9,298),(x,294),(x+9,298),(x+13,311),(x+9,324),(x,328),(x-9,324)],0,0,e)
    shape([(x-7,305),(x-3,301),(x+2,304),(x+1,310),(x-4,311)],3)
    shape([(x+2,317),(x+6,315),(x+7,319),(x+4,321)],3)
    # Agua en el borde del ojo y ojera.
    stroke(f([(156,344),(174,349),(192,343)]),1,4)
    # Cejas: suben hacia el centro.
    shape(f([(134,284,P),(150,266),(172,254),(198,244,P),(202,253),(176,264),(154,276)]),0)
# Pelo corto y revuelto: desde abajo se ve el flequillo caer hacia nosotros.
hair=shape([(118,340,P),(108,300),(100,250),(108,200),(134,160),(124,140,P),(156,146),(188,122),(184,100,P),(212,118),(244,112),(276,96,P),(276,118),(310,140),(338,136,P),(334,160),(356,204),(360,252),(352,300),(342,340,P),(338,300),(328,262),(318,240),(308,264,P),(296,238),(284,226),(270,252,P),(256,232),(244,224),(230,260,P),(216,236),(204,226),(188,254,P),(176,236),(162,232),(146,266,P),(136,254),(126,290)],1,3)
for s in ([(150,172),(130,204),(122,250)],[(176,152),(160,186),(158,218)],[(206,142),(196,176),(198,212)],[(236,138),(234,172),(238,208)],[(264,142),(270,176),(274,212)],[(292,154),(306,186),(312,222)],[(316,176),(334,208),(340,254)]):stroke(s,0,3,hair)
for s in ([(152,164),(170,146),(194,136)],[(290,138),(312,152),(326,170)]):stroke(s,2,3,hair)
# Pulgares sobre los mandos, muy cerca de la pantalla.
low=False
for f in (lambda p:p,flip):
    th=shape(f([(-40,720,P),(-40,628,P),(-6,622),(28,606),(62,578),(92,556),(118,554),(130,572),(122,600),(98,630),(78,662),(70,720,P)]),2,4)
    stroke(f([(40,612),(56,622),(70,638)]),0,3,th);stroke(f([(34,622),(48,632),(60,646)]),0,3,th)
    stroke(f([(98,570),(110,572),(114,584)]),1,4,th)
img.save('dist/pocket-scene-reflejo.webp',lossless=True)
