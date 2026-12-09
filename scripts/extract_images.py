"""Recreate the original image crops used by the printed-page 8–12 prototype.

Usage: python scripts/extract_images.py "path/to/scanned-book.pdf"
Requires Pillow and Poppler's pdftoppm on PATH. Full page renders stay in .work/.
"""

import subprocess
import sys
from pathlib import Path

from PIL import Image


CROPS = {
    'working-life.webp': (6, (140, 20, 1480, 810)),
    'mark-bezos.webp': (6, (1010, 1220, 1450, 1990)),
    'reconstruction.webp': (6, (1520, 20, 2970, 940)),
    'ted-stage.webp': (7, (150, 20, 1580, 1310)),
    'occupational-therapy.webp': (8, (155, 280, 1500, 1260)),
    'pronunciation-p10.webp': (7, (140, 2010, 1580, 2105)),
    'pronunciation-p11.webp': (7, (1530, 1975, 2980, 2105)),
}


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python scripts/extract_images.py "scanned-book.pdf"')
    pdf = Path(sys.argv[1])
    if not pdf.is_file():
        raise SystemExit(f'PDF not found: {pdf}')

    rendered = Path('.work/image-renders')
    output = Path('public/images')
    rendered.mkdir(parents=True, exist_ok=True)
    output.mkdir(parents=True, exist_ok=True)

    for sheet in sorted({sheet for sheet, _ in CROPS.values()}):
        prefix = rendered / f'sheet-{sheet}'
        subprocess.run([
            'pdftoppm', '-f', str(sheet), '-l', str(sheet),
            '-scale-to', '3000', '-singlefile', '-png', str(pdf), str(prefix),
        ], check=True)

    for name, (sheet, bounds) in CROPS.items():
        image = Image.open(rendered / f'sheet-{sheet}.png')
        image.crop(bounds).save(
            output / name,
            format='WEBP',
            quality=90,
            method=6,
            lossless=name.startswith(('occupational-', 'pronunciation-')),
        )
        print(output / name)


if __name__ == '__main__':
    main()
