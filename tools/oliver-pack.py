"""Convierte arte/oliver en las láminas del juego: python3 tools/oliver-pack.py
- dist/pocket-oliver.webp: posturas de Oliver (12 del GIF, herido y derrotado), retrato y figura grande, ya al tamaño del juego.
- dist/pocket-scene-*.webp: viñetas a su tamaño original pero solo en los cuatro tonos; scenes-art.js las ajusta a la pantalla.
Los tonos se guardan exactos (sin pérdida) y cada punto toma el tono que más ocupa en su trozo del original."""
import os
import numpy as np
from PIL import Image, ImageSequence
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../arte/oliver/'; OUT = HERE + '/../dist/'
T = np.array([[16, 44, 32], [53, 96, 59], [139, 172, 80], [199, 217, 139]], np.uint8)

def tones(im):
    """0-3 por luminosidad, con los cuatro grupos de cada imagen."""
    v = np.array(im.convert('L')).astype(float); c = np.array([32., 88, 155, 212])
    for _ in range(12):
        q = np.digitize(v, (c[1:] + c[:-1]) / 2)
        c = np.array([v[q == i].mean() if (q == i).any() else c[i] for i in range(4)])
    return q

def shrink(q, w, h, bias=1.2):
    """Voto por área; -1 es transparente. El contorno pesa algo más para que no se rompa."""
    H, W = q.shape; ye = np.linspace(0, H, h + 1); xe = np.linspace(0, W, w + 1); score = []
    def pool(m, e, ax):
        s = np.concatenate([np.zeros_like(m.take([0], ax)), m.cumsum(ax)], ax); i = np.minimum(e.astype(int), m.shape[ax]); f = e - i
        n = m.shape[ax]; g = lambda a: s.take(a, ax); shp = [1, 1]; shp[ax] = -1
        full = g(i) + (g(np.minimum(i + 1, n)) - g(i)) * f.reshape(shp); return np.diff(full, axis=ax)
    for k in (-1, 0, 1, 2, 3): score.append(pool(pool((q == k).astype(float), ye, 0), xe, 1) * (bias if k == 0 else 1))
    return np.argmax(score, 0) - 1

def parts(m):
    """Piezas unidas (8 vecinos), de mayor a menor."""
    lab = np.zeros(m.shape, int); out = []
    for y, x in zip(*np.nonzero(m)):
        if lab[y, x]: continue
        n = len(out) + 1; st = [(y, x)]; lab[y, x] = n; pts = []
        while st:
            a, b = st.pop(); pts.append((a, b))
            for i in range(max(0, a - 1), min(m.shape[0], a + 2)):
                for j in range(max(0, b - 1), min(m.shape[1], b + 2)):
                    if m[i, j] and not lab[i, j]: lab[i, j] = n; st.append((i, j))
        out.append(pts)
    return sorted(out, key=len, reverse=True)

def outside(open_, seeds=None):
    """Lo que se alcanza desde el borde sin cruzar el contorno (4 vecinos)."""
    H, W = open_.shape; seen = np.zeros_like(open_); st = [(y, x) for y in range(H) for x in (0, W - 1)] + [(y, x) for x in range(W) for y in (0, H - 1)]
    while st:
        y, x = st.pop()
        if 0 <= y < H and 0 <= x < W and open_[y, x] and not seen[y, x]: seen[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return seen

def keep_main(q, small=.02):
    for p in parts(q >= 0)[1:]:
        for y, x in p: q[y, x] = -1
    return q

def ring(q, tone):
    p = np.pad(q, 1, constant_values=-1); m = p >= 0; n = m.copy()
    for ax in (0, 1):
        for s in (1, -1): n |= np.roll(m, s, ax)
    p[n & ~m] = tone; return p

def light(im, box, w, tone=2):
    """Figura con contorno oscuro sobre fondo claro."""
    q = tones(im.crop(box)); q[outside(q >= tone)] = -1; h = round(q.shape[0] * w / q.shape[1]); return keep_main(shrink(q, w, h))

def dark(im, box, w):
    """Figura sin contorno sobre fondo oscuro: se recorta y se le pone el contorno."""
    q = tones(im.crop(box)); m = np.pad(q > 0, 12)
    grow = lambda a, n: a if not n else grow(np.logical_or.reduce([a] + [np.roll(a, s, ax) for ax in (0, 1) for s in (1, -1)]), n - 1)
    body = ~grow(outside(~grow(m, 6)), 6)[12:-12, 12:-12]; q[~(body | (q > 0))] = -1; h = round(q.shape[0] * w / q.shape[1]); return ring(keep_main(shrink(q, w, h, 1)), 0)

def rgba(q):
    a = np.zeros(q.shape + (4,), np.uint8); m = q >= 0; a[m, :3] = T[q[m]]; a[m, 3] = 255; return Image.fromarray(a)

def main():
    CW, CH, AX, AY = 104, 96, 50, 92; N = 88   # celda, pies y ancho de un fotograma del GIF en puntos del juego
    gif = [f.convert('RGB') for f in ImageSequence.Iterator(Image.open(SRC + 'oliver-tirachinas.gif'))]
    sheet = Image.open(SRC + 'oliver-hoja-de-poses.png'); wide = Image.open(SRC + 'oliver-tres-pantallas.png')
    strip = Image.new('RGBA', (CW * 14, CH * 2 + 164))
    # Fila 0: tamaño de partida. Fila 1: el de los menús, a dos tercios.
    for row, n in ((0, N), (1, 59)):
        cells = [light(g, (0, 0, 352, 352), n, 3) for g in gif]
        feet = max(np.nonzero((c >= 0).any(1))[0][-1] for c in cells)
        for i, c in enumerate(cells): strip.paste(rgba(c), (i * CW + AX - n // 2, row * CH + AY - feet - 1))
        k = n * 317 / 352 / 183  # misma altura que en el GIF
        for i, b in ((12, (1040, 440, 1212, 614)), (13, (1262, 520, 1490, 614))):
            c = dark(sheet, b, round((b[2] - b[0]) * k)); ys, xs = np.nonzero(c >= 0); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            strip.paste(rgba(c), (i * CW + AX - c.shape[1] // 2, row * CH + AY - c.shape[0]))
    CH *= 2; face = dark(sheet, (1108, 92, 1518, 364), 110)[:-1]; strip.paste(rgba(face), (0, CH))
    for x, n in ((360, 36), (400, 18)): c = dark(sheet, (1168, 92, 1444, 320), n - 2)[:n]; print('cara', c.shape); strip.paste(rgba(c), (x, CH))
    big = light(wide, (1110, 336, 1412, 612), 172); strip.paste(rgba(big), (160, CH))
    strip.save(OUT + 'pocket-oliver.webp', lossless=True, exact=False, quality=100); print('oliver', strip.size, 'retrato', face.shape, 'grande', big.shape, os.path.getsize(OUT + 'pocket-oliver.webp'))
    fam, pro, six = (Image.open(SRC + n) for n in ('aventura-familiar.png', 'prologo-fortaleza-tumbas.png', 'oliver-familia-seis-escenas.png'))
    X = [(4, 463), (475, 935), (946, 1406), (1419, 1877)]
    for name, im, box in [('llega', fam, 0), ('familia', fam, 1), ('alba', fam, 2), ('adios', fam, 3), ('castillo', pro, 0), ('tumba', pro, 1), ('tumbas', pro, 2), ('entra', pro, 3), ('olvido', six, (782, 384, 1522, 666)),
                           ('cinta', wide, (1056, 80, 1489, 318)), ('puerta', wide, (1056, 730, 1489, 878))]:
        b = box if isinstance(box, tuple) else (X[box][0], 4, X[box][1], 686)
        q = tones(im.crop(b))
        if name == 'cinta': q[114:208, 56:378] = 0  # el rótulo lo escribe el juego con su letra
        im4 = Image.fromarray(q.astype(np.uint8), 'P'); im4.putpalette(T.flatten().tolist()); f = OUT + 'pocket-scene-' + name + '.webp'
        im4.convert('RGB').save(f, lossless=True, quality=100); print(name, im4.size, os.path.getsize(f))

if __name__ == '__main__': main()
