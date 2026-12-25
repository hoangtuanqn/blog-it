"""Render a thumbnail: python render.py <spec.json> <out.png>

spec.json: {"template":"news|explainer","height":720 (optional), "theme":"paper|dark|light" (default paper),
            "fields":{"TITLE":"...","SUBTITLE":"...",
            "TAG":"TIN AI","SOURCE":"Nguồn: ...","ART_SVG":"<svg>...</svg>","CORNER_SVG":""}}
Text fields are HTML-escaped; *_SVG fields are inserted raw (they are authored by us).
Uses headless Chrome/Edge: no extra dependency. Output is spec.width (default 1280) x spec.height (default 720).
"""
import html, json, os, shutil, subprocess, sys, tempfile

THEMES = {
    "paper": dict(bg="#f6efe4", card="#fffaf2", ink="#1f2a5c", muted="#5c6285", accent="#d2602f", onacc="#ffffff",
                  stroke="#1f2a5c", neutral="#ddd3c1", box="#fffaf2", hl="rgba(210,96,47,.28)", glow="none"),
    "sci": dict(bg="#ffffff", card="#ffffff", ink="#1e2a5a", muted="#4a557f", accent="#c2410c", onacc="#ffffff",
                stroke="#1e2a5a", neutral="#e9eef5", box="#ffffff", hl="rgba(194,65,12,.18)", glow="none"),
    "ocean": dict(bg="#0e7490", card="#12596d", ink="#f2fbfa", muted="#d3f0f5", accent="#fbbf24", onacc="#073a4a",
                  stroke="#f2fbfa", neutral="#3a95ae", box="#0e7490", hl="rgba(251,191,36,.25)",
                  glow="radial-gradient(1100px 700px at 92% -10%, rgba(125,240,225,.38), transparent 62%)"),
    "dark": dict(bg="#0b0f0d", card="#131916", ink="#ecf2ee", muted="#8c9a92", accent="#4ade80", onacc="#052814",
                 stroke="#9fb3a7", neutral="#2a3530", box="#131916",
                 hl="rgba(74,222,128,.28)", glow="radial-gradient(900px 520px at 88% -8%, rgba(74,222,128,.18), transparent 62%)"),
    "light": dict(bg="#f4fbf6", card="#e6f1ea", ink="#0f1a14", muted="#5a6b61", accent="#15803d", onacc="#ffffff",
                  stroke="#0f1a14", neutral="#cfdcd3", box="#ffffff",
                  hl="rgba(21,128,61,.22)", glow="radial-gradient(900px 520px at 88% -8%, rgba(21,128,61,.14), transparent 62%)"),
}


def theme_css(name):
    t = THEMES[name]
    return (":root{--bg:%(bg)s;--card:%(card)s;--ink:%(ink)s;--muted:%(muted)s;--accent:%(accent)s;--onacc:%(onacc)s;--stroke:%(stroke)s;--hl:%(hl)s}"
            "*{box-sizing:border-box;margin:0}"
            "body{background:%(bg)s %(glow)s;font-family:'Be Vietnam Pro','Segoe UI',Arial,sans-serif;color:%(ink)s;position:relative;overflow:hidden}" % t)


HERE = os.path.dirname(os.path.abspath(__file__))
CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]


def find_browser():
    for p in CANDIDATES:
        if os.path.exists(p):
            return p
    for n in ("google-chrome", "chromium", "chrome", "msedge"):
        if shutil.which(n):
            return shutil.which(n)
    sys.exit("No Chrome/Edge found; set CHROME_PATH")


def main(spec_path, out_path):
    spec = json.load(open(spec_path, encoding="utf8"))
    tpl = open(os.path.join(HERE, "..", "templates", spec["template"] + ".html"), encoding="utf8").read()
    f = spec["fields"]
    if "TITLE" in f and "TITLE_HTML" not in f:
        t = html.escape(f["TITLE"])
        if f.get("HL"):
            hl = html.escape(f["HL"]); t = t.replace(hl, "<mark>%s</mark>" % hl, 1)
        f["TITLE_HTML"] = t
    tpl = tpl.replace("{{THEME_CSS}}", theme_css(spec.get("theme", "paper")))
    for k, v in spec["fields"].items():
        tpl = tpl.replace("{{%s}}" % k, v if k.endswith(("_SVG", "_HTML")) else html.escape(v))
    for k in ("TAG", "SOURCE", "SUBTITLE", "CORNER_SVG", "ART_SVG"):  # unfilled optional slots
        tpl = tpl.replace("{{%s}}" % k, "")
    h = int(spec.get("height", 720))
    tpl = tpl.replace("{{HEIGHT}}", str(h))
    w = int(spec.get("width", 1280))
    tpl = tpl.replace("{{WIDTH}}", str(w))
    assert "{{" not in tpl, "unfilled placeholder in template"
    with tempfile.TemporaryDirectory() as d:
        page = os.path.join(d, "t.html")
        open(page, "w", encoding="utf8").write(tpl)
        out = os.path.abspath(out_path)
        want_avif = out.lower().endswith(".avif")
        final = out
        if want_avif:
            out = os.path.join(d, "shot.png")
        subprocess.run([os.environ.get("CHROME_PATH") or find_browser(), "--headless", "--disable-gpu",
                        "--hide-scrollbars", "--virtual-time-budget=6000",  # lets the web font load
                         "--window-size=%d,%d" % (w, h), "--force-device-scale-factor=1",
                        "--screenshot=" + out, "file:///" + page.replace("\\", "/")],
                       check=True, capture_output=True, timeout=60)
        if want_avif:
            from PIL import Image
            Image.open(out).convert("RGB").save(final, "AVIF", quality=60, speed=6)
    print(final)


if __name__ == "__main__":
    main(*sys.argv[1:3])
