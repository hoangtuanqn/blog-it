"""Render a hand-drawn figure: python -I scripts/sketch/build.py draw.js out.png --w 1280 --h 620 [--theme sci|ocean] [--height 720]

draw.js holds drawing code that uses the helpers in rd.js (rrect, arrow, text, icons...).
The page runs rough.js in Chrome, the resulting SVG is passed to render.py (figure template).
"""
import argparse, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))
from render import find_browser  # noqa: E402

FONTS = "https://fonts.googleapis.com/css2?family=Patrick+Hand&amp;display=swap"


def build(draw_js, out, w, h, theme, height):
    rough = open(os.path.join(HERE, "rough.min.js"), encoding="utf8").read()
    rd = open(os.path.join(HERE, "rd.js"), encoding="utf8").read()
    code = open(draw_js, encoding="utf8").read()
    page = (
        '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0">'
        f'<svg id="s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'<style>@import url("{FONTS}");</style></svg>'
        f"<script>{rough}</script><script>{rd}</script><script>{code}</script></body></html>"
    )
    with tempfile.TemporaryDirectory() as tmp:
        hp = os.path.join(tmp, "page.html")
        open(hp, "w", encoding="utf8").write(page)
        r = subprocess.run(
            [find_browser(), "--headless=new", "--disable-gpu", "--dump-dom", "file:///" + hp.replace("\\", "/")],
            capture_output=True, text=True, encoding="utf8", timeout=90,
        )
        m = re.search(r'<svg id="s".*?</svg>', r.stdout, re.S)
        if not m:
            sys.exit("drawing failed: " + r.stderr[-300:])
        spec = {"template": "figure", "height": height, "theme": theme, "fields": {"ART_SVG": m.group(0)}}
        sp = os.path.join(tmp, "spec.json")
        json.dump(spec, open(sp, "w", encoding="utf8"), ensure_ascii=False)
        subprocess.run([sys.executable, "-I", os.path.join(HERE, "..", "render.py"), sp, out], check=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("draw_js")
    ap.add_argument("out")
    ap.add_argument("--w", type=int, default=1280)
    ap.add_argument("--h", type=int, default=620)
    ap.add_argument("--theme", default="sci")
    ap.add_argument("--height", type=int, default=None)
    a = ap.parse_args()
    build(a.draw_js, os.path.abspath(a.out), a.w, a.h, a.theme, a.height or a.h)
