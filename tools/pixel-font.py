"""Letra de píxel con el mismo punto en todos los tamaños.
De Press Start 2P (OFL) salen tres familias con otro nombre, como pide la licencia:
  Toy Pixel 8   rejilla original; las mayúsculas con tilde llevan la tilde por encima, legible.
  Toy Pixel 16  las mismas letras cuadradas a 16 puntos, sin redondear esquinas.
  Toy Pixel 32  igual, a 32.
Uso: python3 tools/pixel-font.py  (necesita fonttools y brotli)."""
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
import os
D=os.path.join(os.path.dirname(__file__),'..','dist','vendor');src=TTFont(os.path.join(D,'press-start-2p.woff2'));cm=src.getBestCmap();gs=src.getGlyphSet();U=125
def grid(name):
    pen=DecomposingRecordingPen(gs);gs[name].draw(pen);cs=[];cur=[]
    for op,a in pen.value:
        if op=='moveTo':cur=[a[0]]
        elif op in('lineTo','qCurveTo','curveTo'):cur+=[p for p in a if p]
        elif op in('closePath','endPath'):cs.append(cur)
    def inside(x,y):
        w=0
        for c in cs:
            for (x0,y0),(x1,y1) in zip(c,c[1:]+c[:1]):
                if (y0<=y)!=(y1<=y) and x<x0+(y-y0)*(x1-x0)/(y1-y0):w+=1 if y1>y0 else -1
        return w!=0
    return [[inside(x*U+U/2,1000-(y*U+U/2)) for x in range(8)] for y in range(8)]   # fila 0 arriba
def up(g):return [[v for v in r for _ in (0,1)] for r in g for _ in (0,1)]   # misma forma cuadrada, al doble
base={c:grid(n) for c,n in cm.items()}
ACC={'´':['...##...','..##....'],'~':['..##.#..','.#.##...'],'¨':['.##.##..','........']}
for c in ':.·':   # centrados: la letra original los corrige con reglas que el lienzo no aplica
    g=base[ord(c)];xs=[x for r in g for x in range(8) if r[x]];d=(7-(max(xs)-min(xs)+1))//2-min(xs);base[ord(c)]=[[0<=x-d<8 and r[x-d] for x in range(8)] for r in g]
art=lambda rows:[[c=='#' for c in r] for r in rows]
base[0x2212]=base[ord('-')];base[0x2192]=art(['........','...#....','...##...','#######.','#######.','...##...','...#....','........'])
top={}  # filas extra por encima de la caja
for ch,b,a in [('Á','A','´'),('É','E','´'),('Í','I','´'),('Ó','O','´'),('Ú','U','´'),('Ñ','N','~'),('Ü','U','¨')]:
    base[ord(ch)]=[r[:] for r in base[ord(b)]];top[ord(ch)]=[[c=='#' for c in r] for r in ACC[a]]
for n in (8,16,32):
    k=n//8;em=n*64;q=64;names=['.notdef'];cmap={};gl={'.notdef':TTGlyphPen(None).glyph()};adv={'.notdef':(em,0)}
    for c,g in base.items():
        full=top.get(c,[[False]*8]*2)+[[False]*8]*(1 if c in top else 1)+g   # 3 filas de aire
        while k>1 and len(full[0])<n:full=up(full)
        p=TTGlyphPen(None);lsb=min([x for r in full for x in range(n) if r[x]] or [0])*q
        for y,row in enumerate(full):
            Y=(8+3)*k-y;x=0
            while x<n:
                if row[x]:
                    x1=x
                    while x1<n and row[x1]:x1+=1
                    a,b,t,u=x*q,x1*q,Y*q,(Y-1)*q;p.moveTo((a,u));p.lineTo((a,t));p.lineTo((b,t));p.lineTo((b,u));p.closePath();x=x1
                else:x+=1
        nm='g%04X'%c;names.append(nm);cmap[c]=nm;gl[nm]=p.glyph();adv[nm]=(em,lsb)
    fb=FontBuilder(em,isTTF=True);fb.setupGlyphOrder(names);fb.setupCharacterMap(cmap);fb.setupGlyf(gl);fb.setupHorizontalMetrics(adv)
    fb.setupHorizontalHeader(ascent=em,descent=0);fb.setupNameTable({'familyName':'Toy Pixel %d'%n,'styleName':'Regular','copyright':'Derived from Press Start 2P, Copyright 2012 The Press Start 2P Project Authors','licenseDescription':'SIL Open Font License 1.1','licenseInfoURL':'http://scripts.sil.org/OFL'})
    fb.setupOS2(sTypoAscender=em,sTypoDescender=0,sTypoLineGap=0,usWinAscent=em,usWinDescent=0);fb.setupPost();fb.font.flavor='woff2';out=os.path.join(D,'toy-pixel-%d.woff2'%n);fb.save(out);print(out,os.path.getsize(out))
