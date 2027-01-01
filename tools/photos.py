"""Prepare site photos: python3 tools/photos.py photo.jpg [more.jpg ...]

Needs Pillow 11.3 or newer (pip install -U pillow). HEIC files must be exported to JPG first.
"""
import sys
from pathlib import Path

from PIL import Image, ImageOps

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'img'

for source in map(Path, sys.argv[1:]):
    photo = ImageOps.exif_transpose(Image.open(source)).convert('RGB')
    name = source.stem.lower().replace(' ', '-')

    large = photo.copy()
    large.thumbnail((1600, 1600), Image.LANCZOS)
    large.save(OUT / f'{name}.avif', quality=50, speed=4)

    small = photo.copy()
    small.thumbnail((900, 900), Image.LANCZOS)
    small.save(OUT / f'{name}-sm.avif', quality=50, speed=4)
    small.save(OUT / f'{name}-sm.webp', quality=76, method=6)

    ImageOps.fit(photo, (360, 270), Image.LANCZOS).save(OUT / f'{name}-th.webp', quality=68, method=6)
    print(name)
