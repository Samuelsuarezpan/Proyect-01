"""Empaqueta las láminas de dist/siege-motion/atlases para el juego: recorta el hueco vacío y guarda una sola vez los
fotogramas repetidos. No cambia ni un píxel del dibujo. Hay que ejecutarlo siempre que cambie una lámina.
Uso: python3 tools/siege-pack.py           → dist/siege-motion/packed/*.webp + packed-data.js
     python3 tools/siege-pack.py --check   → comprueba que lo empaquetado coincide con las láminas"""
import glob, hashlib, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist', 'siege-motion')
OUT, JS = os.path.join(B, 'packed'), os.path.join(B, 'packed-data.js')

def cells(path):
    a = np.array(Image.open(path).convert('RGBA')); c = a.shape[1] // 6; a[a[..., 3] == 0] = 0
    return [a[i // 6 * c:(i // 6 + 1) * c, i % 6 * c:(i % 6 + 1) * c] for i in range(24)]

def save(job):
    Image.fromarray(job[1]).save(job[0], lossless=True, quality=80, method=4, exact=True)

def build():
    os.makedirs(OUT, exist_ok=True); data, seen, keep, jobs = {}, {}, set(), []
    for p in sorted(glob.glob(os.path.join(B, 'atlases', '*.png'))):
        C = cells(p); name = os.path.basename(p)[:-4]; m = np.any([x[..., 3] > 0 for x in C], axis=0); y, x = np.nonzero(m)
        x0, y0, w, h = int(x.min()), int(y.min()), int(np.ptp(x)) + 1, int(np.ptp(y)) + 1; uniq, order = {}, []
        for f in C: order.append(uniq.setdefault(f.tobytes(), len(uniq)))
        U = [None] * len(uniq)
        for f, k in zip(C, order): U[k] = f[y0:y0 + h, x0:x0 + w]
        cols = min(6, len(U)); sheet = np.zeros((-(-len(U) // cols) * h, cols * w, 4), np.uint8)
        for k, f in enumerate(U): sheet[k // cols * h:(k // cols + 1) * h, k % cols * w:(k % cols + 1) * w] = f
        key = hashlib.sha1(sheet.tobytes() + repr((x0, y0, w, h)).encode()).hexdigest()
        if key not in seen:
            seen[key] = 'packed/' + name + '.webp'; jobs.append((os.path.join(B, seen[key]), sheet))
        keep.add(os.path.basename(seen[key])); data['atlases/' + name + '.png'] = [seen[key], x0, y0, w, h, cols, order]
    with ProcessPoolExecutor(3) as pool: list(pool.map(save, jobs))
    for f in os.listdir(OUT):
        if f.endswith('.webp') and f not in keep: os.remove(os.path.join(OUT, f))
    open(JS, 'w').write('// Generado por tools/siege-pack.py: [archivo, x, y, ancho, alto, columnas, fotogramas]\nwindow.SiegeMotionPacked=' + json.dumps(data, separators=(',', ':')) + ';\n')

def check():
    data = json.loads(open(JS).read().split('=', 1)[1].rstrip().rstrip(';')); bad = []; mem = {}
    for p in sorted(glob.glob(os.path.join(B, 'atlases', '*.png'))):
        k = 'atlases/' + os.path.basename(p); d = data.get(k)
        if not d: bad.append(k); continue
        f, x, y, w, h, cols, order = d; s = np.array(Image.open(os.path.join(B, f)).convert('RGBA')); mem[f] = s.nbytes
        for c, n in zip(cells(p), order):
            r = np.zeros_like(c); r[y:y + h, x:x + w] = s[n // cols * h:(n // cols + 1) * h, n % cols * w:(n % cols + 1) * w]
            if (r != c).any(): bad.append(k); break
    print('láminas', len(data), 'archivos', len(mem), 'MB descomprimidos', round(sum(mem.values()) / 1e6), 'MB en disco', round(sum(os.path.getsize(os.path.join(B, f)) for f in mem) / 1e6, 2), 'distintas', bad); return bad

if __name__ == '__main__':
    if '--check' not in sys.argv: build()
    sys.exit(1 if check() else 0)
