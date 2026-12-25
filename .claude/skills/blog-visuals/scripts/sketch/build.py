"""Render a hand-drawn figure: python -I scripts/sketch/build.py draw.js out.png --w 1280 --h 620 [--theme sci|ocean] [--height 720] [--width 1280]

draw.js holds drawing code that uses the helpers in rd.js (rrect, arrow, text, icons...). Ink and accent come
from the theme in render.py; cfg() in draw.js overrides them.
The page runs rough.js in Chrome, the resulting SVG is passed to render.py (figure template).
Warns about every label that reaches outside the frame.
"""
import argparse, html, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))
from render import THEMES, find_browser  # noqa: E402

FONTS = "https://fonts.googleapis.com/css2?family=Patrick+Hand&amp;display=swap"
# Measured 3 s after load so that the web font is in place.
CHECK = """addEventListener('load',()=>setTimeout(()=>{const box=svg.getBoundingClientRect();
document.body.dataset.overflow=JSON.stringify([...svg.querySelectorAll('text')].filter(t=>{const r=t.getBoundingClientRect();
return r.left<box.left-1||r.top<box.top-1||r.right>box.right+1||r.bottom>box.bottom+1;}).map(t=>t.textContent));},3000));"""


def draw(code, w, h, theme):
    """Run draw.js in the browser. Returns (svg markup, labels outside the frame or None if not measured)."""
    rough = open(os.path.join(HERE, "rough.min.js"), encoding="utf8").read()
    rd = open(os.path.join(HERE, "rd.js"), encoding="utf8").read()
    colours = json.dumps({"ink": THEMES[theme]["ink"], "acc": THEMES[theme]["accent"]})
    page = (
        '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0">'
        f'<svg id="s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'<style>@import url("{FONTS}");</style></svg>'
        f"<script>{rough}</script><script>{rd}</script><script>cfg({colours});</script>"
        f"<script>{code}</script><script>{CHECK}</script></body></html>"
    )
    with tempfile.TemporaryDirectory() as tmp:
        hp = os.path.join(tmp, "page.html")
        with open(hp, "w", encoding="utf8") as f:
            f.write(page)
        r = subprocess.run(
            [find_browser(), "--headless=new", "--disable-gpu", "--virtual-time-budget=6000", "--dump-dom",
             "file:///" + hp.replace("\\", "/")],
            capture_output=True, text=True, encoding="utf8", timeout=90,
        )
        m = re.search(r'<svg id="s".*?</svg>', r.stdout, re.S)
        if not m:
            sys.exit("drawing failed: " + r.stderr[-300:])
    found = re.search(r'data-overflow="([^"]*)"', r.stdout)
    return m.group(0), json.loads(html.unescape(found.group(1))) if found else None


def build(draw_js, out, w, h, theme, height, width):
    svg, overflow = draw(open(draw_js, encoding="utf8").read(), w, h, theme)
    if overflow is None:
        print("WARNING: could not measure the labels; check the image for cut text")
    elif overflow:
        print("WARNING: text outside the frame:", " | ".join(overflow))
    with tempfile.TemporaryDirectory() as tmp:
        spec = {"template": "figure", "height": height, "width": width, "theme": theme, "fields": {"ART_SVG": svg}}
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
    ap.add_argument("--width", type=int, default=1280)
    a = ap.parse_args()
    build(a.draw_js, os.path.abspath(a.out), a.w, a.h, a.theme, a.height or a.h, a.width)
