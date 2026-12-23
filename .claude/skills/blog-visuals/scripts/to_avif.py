"""Convert PNG/JPG images to AVIF next to the original.

python -I scripts/to_avif.py media/<slug> [more files or folders] [-q 60] [--keep]

Inside media/<slug>/ a cover original (name has "cover" or "bia") stays next to the AVIF, because og:image
needs a PNG (most social crawlers cannot read AVIF). Every other original moves to _workspace/qa/<slug>/
(gitignored, never published) so the reviewer can still look at it. --keep leaves every original in place.
Originals outside media/<slug>/ are never touched.
"""
import argparse, os, re, sys
from PIL import Image

EXT = (".png", ".jpg", ".jpeg")


def is_cover(path):
    return re.search(r"(?:^|-)(?:cover|bia)(?:-|\d|$)", os.path.splitext(os.path.basename(path))[0].lower())


def qa_dir(path):
    """media/<slug>/x.png -> <repo>/_workspace/qa/<slug>; None when the file is not in media/<slug>/."""
    folder = os.path.dirname(os.path.abspath(path))
    media = os.path.dirname(folder)
    if os.path.basename(media).lower() != "media":
        return None
    return os.path.join(os.path.dirname(media), "_workspace", "qa", os.path.basename(folder))


def convert(path, quality, keep):
    out = os.path.splitext(path)[0] + ".avif"
    before = os.path.getsize(path)
    im = Image.open(path).convert("RGB")
    # icc_profile=None: a grayscale JPEG's gray profile on RGB data makes Chrome refuse to decode the AVIF
    im.save(out, "AVIF", quality=quality, speed=6, icc_profile=None)
    after = os.path.getsize(out)
    stage = None if keep or is_cover(path) else qa_dir(path)
    if stage:
        os.makedirs(stage, exist_ok=True)
        os.replace(path, os.path.join(stage, os.path.basename(path)))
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
