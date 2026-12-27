"""Mete todos los scripts de dist/index.html dentro de la página: python3 tools/una-pagina.py entrada.html salida.html
Así un móvil no puede mezclar archivos guardados de una versión con los de otra. Imágenes y datos siguen aparte."""
import os, re, sys
src, out = sys.argv[1:3]
base = os.path.dirname(os.path.abspath(src))

def inline(m):
    ref = re.search(r'src=["\']?([^"\'\s>]+)', m[1])
    if not ref:
        return m[0]
    code = open(os.path.join(base, ref[1]), encoding='utf8').read()
    assert '</script' not in code.lower(), ref[1]
    return '<script>/* ' + ref[1] + ' */\n' + code + '\n</script>'

page = open(src, encoding='utf8').read()
page = re.sub(r'<script([^>]*)>\s*</script>', inline, page)
assert not re.search(r'<script[^>]*src=', page)
open(out, 'w', encoding='utf8').write(page)
