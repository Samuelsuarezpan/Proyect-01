"""Repasa las láminas de dist/siege-motion/atlases (V0.90). Se puede ejecutar varias veces sin efecto añadido.
- Yeti y Coloso sin puños: cierra con contorno los bordes que quedaron cortados.
- Destellos: la silueta lisa era del color del suelo y el jefe desaparecía; se queda el dibujo.
- Derrotas y apariciones: en vez de deshacerse en puntos, la figura se hunde o sale del suelo entera.
Necesita Pillow y numpy."""
import glob, os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'dist', 'siege-motion', 'atlases')
INK, LIGHT = (16, 44, 32, 255), (199, 217, 139, 255)

def load(name): return np.array(Image.open(os.path.join(D, name + '.png')).convert('RGBA'))
def cells(a):
    c = a.shape[1] // 6
    return [a[i // 6 * c:(i // 6 + 1) * c, i % 6 * c:(i % 6 + 1) * c] for i in range(24)]
def save(name, a): Image.fromarray(a).save(os.path.join(D, name + '.png'), optimize=True)
def shift(m, dy, dx):
    o = np.zeros_like(m); h, w = m.shape
    o[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = m[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]
    return o
def erode(m, pts):
    o = m.copy()
    for dy, dx in pts: o &= shift(m, dy, dx)
    return o
def dilate(m, pts):
    o = m.copy()
    for dy, dx in pts: o |= shift(m, dy, dx)
    return o
def disc(r): return [(y, x) for y in range(-r, r + 1) for x in range(-r, r + 1) if x * x + y * y <= r * r + r]
def outline(f, top=0, bottom=9999, r=1):
    m = f[..., 3] > 0; e = m & ~erode(m, [(y, x) for y in range(-r, r + 1) for x in range(-r, r + 1)])
    e[:top] = False; e[bottom:] = False; f[e] = INK
def flash(f):
    m = f[..., 3] > 0
    return m.any() and (f[m] == LIGHT).all()

def sink(name, base, order):
    """La figura `base` baja tras la línea del suelo; order(k) = parte hundida, de 0 a 1."""
    a = load(name); ys = np.nonzero(base[..., 3].any(axis=1))[0]; top, floor = ys[0], ys[-1] + 1
    for i, f in enumerate(cells(a)):
        d = int(round((floor - top) * order(i / 23))); f[:] = 0
        if d < floor - top: f[top + d:floor] = base[top:floor - d]
    save(name, a)

if __name__ == '__main__':
    bosses = ['frost', 'tar', 'breaker', 'split', 'tree', 'lich', 'lava', 'yeti']
    for p in sorted(glob.glob(os.path.join(D, 'yeti-*.png'))):
        n = os.path.basename(p)[:-4]; a = load(n)
        for f in cells(a): outline(f, 0, 130, 2)
        save(n, a)
    for n in ['lava-fists', 'lava-fistWind', 'lava-noFists']:
        a = load(n)
        for f in cells(a):
            m = f[..., 3] > 0; o = dilate(erode(m, disc(9)), disc(9)); o[:112] = m[:112]; o[200:] = m[200:]
            f[~(m & o)] = 0; outline(f, 112, 204, 2)
        save(n, a)
    for b in bosses:
        for s in ['hit', 'phaseChange']:
            a = load(f'{b}-{s}')
            fs = cells(a)
            for i in range(22, -1, -1):
                if flash(fs[i]): fs[i][:] = fs[i + 1]
            save(f'{b}-{s}', a)
        base = cells(load(b + '-idle'))[0].copy()
        # Aguanta un instante y se hunde cada vez más deprisa.
        sink(b + '-defeat', base, lambda k: max(0, (k - .2) / .76) ** 1.7 if k < .96 else 1)
    base = cells(load('lich-idle'))[0].copy()
    sink('lich-emerge', base, lambda k: (1 - min(1, k / .9)) ** 1.6)
    sink('lich-portal', base, lambda k: min(1, k / .9) ** 1.6)
    for h in ['normal', 'rapid', 'impact']:
        a = load(h + '-defeat'); base = cells(load(h + '-idle'))[0].copy()
        for f in cells(a): f[:] = base
        save(h + '-defeat', a)
