"""Tone test: ocean-theme covers for every post card on index.html -> assets/home/NN.png + index-preview.html (index.html untouched).
Run from blog-it/:  PYTHONIOENCODING=utf8 python -I data/make_home_covers.py"""
import importlib.util, json, pathlib, re, subprocess, sys, textwrap
root = pathlib.Path(__file__).resolve().parent.parent
R = pathlib.Path.home() / ".claude/skills/blog-visuals/scripts/render.py"
s_ = importlib.util.spec_from_file_location("blog_render", R); m_ = importlib.util.module_from_spec(s_); s_.loader.exec_module(m_)
P = m_.THEMES["ocean"]; OUT = root / "assets" / "home"; OUT.mkdir(parents=True, exist_ok=True)
html = (root / "index.html").read_text(encoding="utf8")
_rows = re.findall(r'\[\s*"([^"]+)",\s*"([^"]+)",\s*\d+,\s*"\d\d/\d\d/\d{4}",\s*\d+,\s*"([^"]*)"', html)
posts = [(c, ti) for c, ti, _ in _rows]; EXC = {ti: e for _, ti, e in _rows}; CAT = {ti: c for c, ti, _ in _rows}
FONT = "font-family='Be Vietnam Pro,Segoe UI,Arial,sans-serif'"; MONO = "font-family='JetBrains Mono,Consolas,monospace'"
esc = lambda t: t.replace("&", "&amp;").replace("<", "&lt;")
cover = {}
I, A = P["ink"], P["accent"]
def motif(cat):
    """Simple line illustration per category, 480 x 420 box."""
    k = lambda x, y, w, h, f="none", s=I: f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='10' fill='{f}' stroke='{s}' stroke-width='4'/>"
    ln = lambda x1, y1, x2, y2, c=I: f"<line x1='{x1}' y1='{y1}' x2='{x2}' y2='{y2}' stroke='{c}' stroke-width='4' stroke-linecap='round'/>"
    ci = lambda x, y, r, f="none", c=I: f"<circle cx='{x}' cy='{y}' r='{r}' fill='{f}' stroke='{c}' stroke-width='4'/>"
    o = ""
    if cat == "Frontend":
        o += k(30, 40, 420, 340) + ln(30, 100, 450, 100) + ci(65, 70, 8, A, A) + ci(95, 70, 8) + ci(125, 70, 8) + k(60, 130, 180, 120) + k(260, 130, 160, 50, A, A) + k(260, 200, 160, 50) + k(60, 275, 360, 70)
    elif cat == "DevOps":
        for i in range(4): o += k(10 + i * 120, 150, 100, 110, A if i == 3 else "none", A if i == 3 else I) + (ln(112 + i * 120, 205, 128 + i * 120, 205) if i < 3 else "")
        o += ln(10, 320, 470, 320) + ci(440, 320, 10, A, A)
    elif cat == "Database":
        for j, x in enumerate((40, 260)):
            o += f"<ellipse cx='{x+90}' cy='90' rx='90' ry='28' fill='none' stroke='{A if j else I}' stroke-width='4'/>" + ln(x, 90, x, 320, A if j else I) + ln(x + 180, 90, x + 180, 320, A if j else I)
            o += f"<path d='M{x} 190 a90 28 0 0 0 180 0 M{x} 255 a90 28 0 0 0 180 0 M{x} 320 a90 28 0 0 0 180 0' fill='none' stroke='{A if j else I}' stroke-width='4'/>"
    elif cat == "AI":
        L1, L2, L3 = [(60, 90 + i * 110) for i in range(3)], [(240, 60 + i * 95) for i in range(4)], [(420, 145 + i * 110) for i in range(2)]
        for a_ in L1:
            for b_ in L2: o += ln(a_[0], a_[1], b_[0], b_[1], "#7fb7bd")
        for a_ in L2:
            for b_ in L3: o += ln(a_[0], a_[1], b_[0], b_[1], "#7fb7bd")
        for pt in L1 + L2: o += ci(pt[0], pt[1], 18, P["bg"])
        for pt in L3: o += ci(pt[0], pt[1], 20, A, A)
    elif cat == "Career":
        for i in range(4): o += k(30 + i * 105, 300 - i * 70, 105, 70 + i * 70, A if i == 3 else "none", A if i == 3 else I)
        o += ln(450, 90, 450, 40) + f"<polygon points='450,40 480,52 450,64' fill='{A}'/>"
    elif cat == "Backend":
        for i in range(3): o += k(40, 50 + i * 110, 280, 90, A if i == 1 else "none", A if i == 1 else I) + ci(80, 95 + i * 110, 8, I) + ci(110, 95 + i * 110, 8) + ln(150, 95 + i * 110, 290, 95 + i * 110)
        o += ln(320, 100, 400, 100) + ln(320, 210, 400, 210) + ln(320, 320, 400, 320) + ln(400, 100, 400, 320) + ln(400, 210, 450, 210) + ci(458, 210, 10, A, A)
    else:   # Architecture
        o += k(180, 30, 120, 70) + k(30, 170, 120, 70) + k(330, 170, 120, 70, A, A) + k(180, 310, 120, 70) + ln(240, 100, 90, 170) + ln(240, 100, 390, 170) + ln(90, 240, 240, 310) + ln(390, 240, 240, 310)
    return o
def wrap_svg(txt, x, y, size, n, width_chars, fill, w=600):
    out, ls = "", textwrap.wrap(txt, width_chars)[:n]
    for j, l in enumerate(ls): out += f"<text x='{x}' y='{y + j * size * 1.3:.0f}' font-size='{size}' font-weight='{w}' fill='{fill}'>{esc(l)}</text>"
    return out, y + len(ls) * size * 1.3
def make(name, cat, title, exc=""):
    ts = 62 if len(title) <= 40 else 54
    s, yend = wrap_svg(title, 0, 190, ts, 4, int(640 / (ts * 0.56)), I)
    if exc: s += wrap_svg(exc, 0, yend + 14, 28, 4, 38, P["muted"], 400)[0]
    s += f"<rect x='0' y='116' width='96' height='6' fill='{A}'/><line x1='690' y1='120' x2='690' y2='620' stroke='{I}' stroke-opacity='.35' stroke-width='2'/>"
    s += f"<g transform='translate(704,130)'>{motif(cat)}</g>"
    spec = root / "data" / "_home.spec.json"
    spec.write_text(json.dumps({"template": "figure", "height": 720, "theme": "ocean", "fields": {"ART_SVG": f"<svg viewBox='0 0 1184 648' {FONT}><g transform='translate(59,32) scale(.9)'>{s}</g></svg>"}}, ensure_ascii=False), encoding="utf8")
    subprocess.run([sys.executable, "-I", str(R), str(spec), str(OUT / f"{name}.png")], check=True, capture_output=True); spec.unlink()
    return f"assets/home/{name}.png"
cover = {}
for n, (cat, title) in enumerate(posts): cover[title] = make(f"{n:02d}", cat, title, EXC.get(title, ""))
def static_card(m):   # the first 10+ cards are plain HTML, not rendered from POSTS
    blk = m.group(0)
    if "assets.200lab.io" not in blk: return blk
    ti = re.search(r"<h[23][^>]*>\s*<a[^>]*>(.*?)</a\s*>", blk, re.S); ca = re.search(r"tracking[^>]*>\s*([A-Za-z]+)\s*<", blk)
    title = re.sub(r"\s+", " ", ti.group(1)).strip() if ti else "Bài viết"; cat = ca.group(1) if ca else "Blog"
    if title not in cover: cover[title] = make("s%02d" % len(cover), CAT.get(title, cat), title, EXC.get(title, ""))
    return re.sub(r'src="https://assets\.200lab\.io[^"]*"', 'src="%s"' % cover[title], blk)
html = re.sub(r"<article\b.*?</article>", static_card, html, flags=re.S)
src = re.sub(r'https://assets\.200lab\.io/cdn-cgi/image/[^"]*?/\$\{IMG\[im\]\}', "${COVER[t]}", html)
src = src.replace("IMG = [", "COVER = %s,\n              IMG = [" % json.dumps(cover, ensure_ascii=False), 1)
(root / "index-preview.html").write_text(src, encoding="utf8")
print(len(posts), "covers;", src.count("${COVER[t]}"), "img slots replaced")
