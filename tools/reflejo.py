"""Instala la lámina final de Oliver real; ya no se dibuja un retrato por código.
    python3 tools/reflejo.py
"""
from pathlib import Path
from shutil import copyfile

root = Path(__file__).resolve().parents[1]
source = root / 'arte/family-final/reflejo.webp'
target = root / 'dist/pocket-scene-reflejo.webp'
copyfile(source, target)
