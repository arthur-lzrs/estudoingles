"""Rasterize a scanner PDF into a simple image-only PDF for PDF.js.

Usage: python scripts/normalize_pdf.py input.pdf output.pdf
The result is for local import only; .gitignore excludes PDFs.
"""

import argparse
import subprocess
import tempfile
from pathlib import Path

from pypdf import PdfReader
from reportlab.pdfgen import canvas


def normalize(source: Path, destination: Path, dpi: int) -> None:
    reader = PdfReader(str(source))
    destination.parent.mkdir(parents=True, exist_ok=True)
    output = canvas.Canvas(str(destination), pageCompression=1)

    with tempfile.TemporaryDirectory(prefix="keynote-pages-") as temp:
        for index, page in enumerate(reader.pages, start=1):
            prefix = Path(temp) / f"page-{index:03d}"
            subprocess.run(
                [
                    "pdftoppm", "-f", str(index), "-l", str(index),
                    "-r", str(dpi), "-jpeg", "-jpegopt", "quality=86,optimize=y",
                    "-singlefile", str(source), str(prefix),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
            )
            image = prefix.with_suffix(".jpg")
            width = float(page.mediabox.width)
            height = float(page.mediabox.height)
            output.setPageSize((width, height))
            output.drawImage(str(image), 0, 0, width=width, height=height)
            output.showPage()
            image.unlink()
            print(f"{index}/{len(reader.pages)}", flush=True)

    output.save()
    print(f"Saved {destination} ({destination.stat().st_size / 1024 / 1024:.1f} MiB)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--dpi", type=int, default=160)
    args = parser.parse_args()
    normalize(args.source, args.destination, args.dpi)
