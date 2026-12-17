"""Convert PNG/JPG images to AVIF next to the original.

python -I scripts/to_avif.py media/<slug> [more files or folders] [-q 60] [--keep]

Default deletes the original after a successful conversion; --keep leaves it
(use --keep for covers: og:image needs a PNG because most social crawlers cannot read AVIF).
"""
import argparse, os, sys
from PIL import Image

EXT = (".png", ".jpg", ".jpeg")


def convert(path, quality, keep):
    out = os.path.splitext(path)[0] + ".avif"
    before = os.path.getsize(path)
    im = Image.open(path).convert("RGB")
    # icc_profile=None: a grayscale JPEG's gray profile on RGB data makes Chrome refuse to decode the AVIF
    im.save(out, "AVIF", quality=quality, speed=6, icc_profile=None)
    after = os.path.getsize(out)
    if not keep:
        os.remove(path)
    print(f"{os.path.relpath(out)}: {before // 1024} KB -> {after // 1024} KB")
    return before, after


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("paths", nargs="+")
    ap.add_argument("-q", "--quality", type=int, default=60)
    ap.add_argument("--keep", action="store_true")
    a = ap.parse_args()
    files = []
    for p in a.paths:
        if os.path.isdir(p):
            for root, _, names in os.walk(p):
                files += [os.path.join(root, n) for n in names if n.lower().endswith(EXT)]
        elif p.lower().endswith(EXT):
            files.append(p)
    if not files:
        sys.exit("no png/jpg found")
    tb = ta = 0
    for f in sorted(files):
        b, c = convert(f, a.quality, a.keep)
        tb += b
        ta += c
    print(f"total: {tb // 1024} KB -> {ta // 1024} KB ({len(files)} files)")


if __name__ == "__main__":
    main()
