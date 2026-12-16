"""Build <slug>.html from post.html (the site template) + data/db.json.
Run from blog-it/:  python -I data/build_post.py [slug]
shortcut: tiny markdown subset + python-only highlighter; upgrade if posts need more."""
import html, json, pathlib, re, sys, unicodedata
root = pathlib.Path(__file__).resolve().parent.parent
tpl = (root / "post.html").read_text(encoding="utf8")
# post.html may be reformatted by an editor (attributes wrapped over lines); collapse each opening tag back to one line so the slot patterns match
def _flat(m):
    s = re.sub(r"\s+", " ", m.group(0)); return re.sub(r"\s+(/?>)$", r"\1", re.sub(r"^<(\w+) ", r"<\1 ", s))
tpl = re.sub(r"<(?![/!])[a-zA-Z][^<>]*>", _flat, tpl)
db = json.loads((root / "data" / "db.json").read_text(encoding="utf8"))
OLD_TITLE = "Thiết kế REST API chuẩn: 10 nguyên tắc tôi ước mình biết sớm hơn"
OLD_SLUG = "thiet-ke-rest-api-chuan"
E = lambda s: html.escape(s, quote=True)

def slugify(s):
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', s)

LANG = {"js": "JavaScript", "ts": "TypeScript", "python": "Python", "php": "PHP", "sql": "SQL"}
KW = {"js": "import from const function return new await async", "ts": "import from const function return new await async",
      "python": "import from def return as", "php": "function return const echo", "sql": "CREATE TABLE PRIMARY KEY DEFAULT NOT NULL"}
def hl(lang, code):
    kw = set(KW.get(lang, "").split())
    com = r"#[^\n]*" if lang == "python" else r"--[^\n]*" if lang == "sql" else r"//[^\n]*"
    pat = re.compile(r'(%s)|("(?:\\.|[^"\\\n])*"|\'(?:\\.|[^\'\\\n])*\'|`[^`]*`)|([A-Za-z_]\w*)|(\s+|.)' % com, re.S)
    out = []
    for m in pat.finditer(code):
        c, st, w, _ = m.groups()
        if c: out.append('<span class="c">%s</span>' % html.escape(c))
        elif st: out.append('<span class="s">%s</span>' % html.escape(st))
        elif w in kw: out.append('<span class="k">%s</span>' % w)
        else: out.append(html.escape(m.group(0)))
    return "".join(out)

def code_fig(lang, code, hidden=False, idx=None):
    name = LANG.get(lang, lang or "code")
    return ('<figure class="code"%s%s><div class="flex items-center justify-between border-b border-line px-4 py-2 text-xs font-mono text-muted">'
            '<span>%s</span><button type="button" data-copy class="rounded px-2 py-1 hover:bg-line hover:text-fg transition">Sao chép</button></div>'
            '<pre><code>%s</code></pre></figure>' % (' data-panel="%d"' % idx if idx is not None else "", " hidden" if hidden else "", name, hl(lang, code)))

def code_group(blocks):
    if len(blocks) == 1: return code_fig(*blocks[0])
    tabs = "".join('<button type="button" class="tab-btn" aria-selected="%s">%s</button>' % ("true" if i == 0 else "false", LANG.get(l, l)) for i, (l, _) in enumerate(blocks))
    panels = "".join(code_fig(l, c, hidden=i > 0, idx=i) for i, (l, c) in enumerate(blocks))
    return '<div data-tabs class="not-prose"><div class="mb-2 flex flex-wrap gap-2" role="tablist">%s</div>%s</div>' % (tabs, panels)

def render(md, aside):
    out, toc, lines, i, h2n = [], [], md.split("\n"), 0, 0
    while i < len(lines):
        l = lines[i]
        if l.startswith("```"):
            blocks = []
            while i < len(lines) and lines[i].startswith("```"):   # consecutive fences become one tab group
                lang, j = lines[i][3:].strip(), i + 1
                while not lines[j].startswith("```"): j += 1
                blocks.append((lang, "\n".join(lines[i+1:j]))); i = j + 1
                k = i
                while k < len(lines) and not lines[k].strip(): k += 1
                if k < len(lines) and lines[k].startswith("```"): i = k
            out.append(code_group(blocks))
        elif l.startswith("!["):
            m = re.match(r'!\[([^\]]*)\]\(([^ )]+)(?: "([^"]*)")?\)', l)
            alt, src, cap = m.group(1), m.group(2), m.group(3) or ""
            dim = ""
            with open(root / src, "rb") as f:  # PNG header: width/height avoid layout shift
                hd = f.read(24); dim = ' width="%d" height="%d"' % (int.from_bytes(hd[16:20], "big"), int.from_bytes(hd[20:24], "big"))
            out.append('<figure class="not-prose"><img src="%s" alt="%s"%s loading="lazy" class="w-full rounded-xl border border-line">%s</figure>' % (E(src), E(alt), dim, '<figcaption class="mt-2 text-center text-xs text-muted">%s</figcaption>' % inline(cap) if cap else "")); i += 1
        elif l.startswith("## "):
            h2n += 1
            if h2n == 6: out.append(aside)  # mid-article newsletter, same spot logic as the template
            t = l[3:]; sid = slugify(t); toc.append((sid, t))
            out.append('<h2 id="%s"><a href="#%s" class="anchor" aria-label="Liên kết tới mục này">#</a>%s</h2>' % (sid, sid, inline(t))); i += 1
        elif l.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip("|").split("|")]); i += 1
            th = "".join("<th>%s</th>" % inline(c) for c in rows[0])
            tb = "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % inline(c) for c in r) for r in rows[2:])
            out.append("<table><thead><tr>%s</tr></thead><tbody>%s</tbody></table>" % (th, tb))
        elif l.startswith("- "):
            items = []
            while i < len(lines) and lines[i].startswith("- "): items.append(lines[i][2:]); i += 1
            out.append("<ul>%s</ul>" % "".join("<li>%s</li>" % inline(x) for x in items))
        elif l.strip(): out.append("<p>%s</p>" % inline(l)); i += 1
        else: i += 1
    return "\n".join(out), toc

def sub1(pat, repl, s, flags=re.S):
    new, n = re.subn(pat, lambda m: repl, s, count=1, flags=flags)
    assert n == 1, "template slot not found: " + pat[:50]
    return new

def build(p):
    t = tpl
    aside = re.search(r'<aside\s+class="my-10.*?</aside>', t, re.S).group(0)
    body, toc = render(p["content_md"], aside)
    pub = p["created_at"][:10]; d = "%s/%s/%s" % (pub[8:], pub[5:7], pub[:4])
    desc, mins, title = p["meta_description"], p["read_minutes"], p["title"]
    lede = p.get("lede") or "Cách nhận biết UUID v1, v3, v4, v5, v7 qua ví dụ thật, và ví dụ chọn khóa chính database: vì sao nên dùng v7 thay vì v1."
    t = sub1(r'<details class="group mt-8.*?</details>\s*', "", t)                      # series block
    t = sub1(r'<nav aria-label="Bài trước và sau".*?</nav>\s*', "", t)                  # prev/next in series
    mtoc = "".join('<li><a href="#%s" class="block py-1.5 hover:text-accent">%s</a></li>' % (i, inline(x)) for i, x in toc)
    stoc = "".join('<li><a href="#%s" class="toc-link block -ml-px border-l-2 border-transparent pl-4 py-1.5 hover:text-fg transition">%s</a></li>' % (i, inline(x)) for i, x in toc)
    t = sub1(r'(<summary class="cursor-pointer font-semibold">Mục lục</summary>\s*<ol class="mt-3[^>]*>).*?(</ol>)', r"\g<1>" + mtoc.replace("\\", "\\\\") + r"\g<2>", t) if False else \
        re.sub(r'(<summary class="cursor-pointer font-semibold">Mục lục</summary>\s*<ol class="mt-3[^>]*>).*?(</ol>)', lambda m: m.group(1) + mtoc + m.group(2), t, count=1, flags=re.S)
    t = re.sub(r'(<ol id="toc"[^>]*>).*?(</ol>)', lambda m: m.group(1) + stoc + m.group(2), t, count=1, flags=re.S)
    t = sub1(r'(<div class="article mt-10" itemprop="articleBody">).*?(\s*</div>\s*<div class="mt-10 flex flex-wrap gap-2)',
             "", t) if False else re.sub(r'(<div class="article mt-10" itemprop="articleBody">).*?(\s*</div>\s*<div class="mt-10 flex flex-wrap gap-2)', lambda m: m.group(1) + "\n" + body + m.group(2), t, count=1, flags=re.S)
    tags = "".join('<a href="topics.html?q=%s" class="rounded-md border border-line px-3 py-1.5 text-muted hover:border-accent hover:text-accent transition">#%s</a>' % (E(x), E(x)) for x in p["tags"])
    t = re.sub(r'(<div class="mt-10 flex flex-wrap gap-2 text-sm">).*?(</div>)', lambda m: m.group(1) + tags + m.group(2), t, count=1, flags=re.S)
    # cover
    t = re.sub(r'<figure class="mt-8">.*?</figure>', lambda m: '<figure class="mt-8"><div class="aspect-video overflow-hidden rounded-2xl bg-line ring-1 ring-line"><img width="1280" height="720" fetchpriority="high" src="%s" alt="%s" itemprop="image" class="w-full h-full object-cover"></div></figure>' % (E(p["thumbnail"]), E(title)), t, count=1, flags=re.S)
    # header text, dates, read time
    t = t.replace(OLD_TITLE, title).replace(OLD_SLUG, p["slug"]).replace("rest-api-chuan", p["slug"])
    t = sub1(r'Checklist 10 nguyên tắc thiết kế REST API: [^"]*', "", t) if False else t
    t = re.sub(r'Checklist 10 nguyên tắc thiết kế REST API: đặt tên resource[^"]*?bảo trì\.', lambda m: E(desc), t)
    t = re.sub(r'(<p class="mt-4 text-lg text-muted">).*?(</p>)', lambda m: '<p class="mt-4 max-w-3xl text-lg text-muted">' + E(lede) + m.group(2), t, count=1, flags=re.S)
    t = t.replace("https://tuanitz.com/og/rest-api.png", "https://tuanitz.com/og/%s.png" % p["slug"]).replace('content="960"', 'content="1280"').replace('content="540"', 'content="720"')
    t = t.replace("2026-12-01T08:00:00+07:00", pub + "T08:00:00+07:00").replace("2026-12-05T08:00:00+07:00", pub + "T08:00:00+07:00")
    t = t.replace('datetime="2026-12-01">01/12/2026', 'datetime="%s">%s' % (pub, d)).replace('datetime="2026-12-05">05/12/2026', 'datetime="%s">%s' % (pub, d))
    t = t.replace("8 phút đọc", "%d phút đọc" % mins).replace('id="left">8<', 'id="left">%d<' % mins).replace("Math.ceil(8 *", "Math.ceil(%d *" % mins)
    t = t.replace("Thiết kế REST API chuẩn", title.split("?")[0])  # breadcrumb leaf (JSON-LD name too)
    t = t.replace("</head>", """<style>.tab-btn{border:1px solid rgb(var(--line));border-radius:9999px;padding:.3rem .9rem;font:600 .8rem 'JetBrains Mono',monospace;color:rgb(var(--muted));background:rgb(var(--bg))}
#toc{max-height:calc(100vh - 17rem);scrollbar-width:thin;scrollbar-color:rgb(var(--line)) transparent}#toc::-webkit-scrollbar{width:4px}#toc::-webkit-scrollbar-thumb{background:rgb(var(--line));border-radius:4px}#toc::-webkit-scrollbar-track{background:transparent}
.tab-btn:hover{border-color:rgb(var(--accent));color:rgb(var(--accent))}.tab-btn[aria-selected=true]{background:rgb(var(--accent));border-color:transparent;color:rgb(var(--onacc))}</style></head>""", 1)
    t = t.replace("</body>", """<script>document.querySelectorAll('[data-tabs]').forEach(g=>{const bs=[...g.querySelectorAll('.tab-btn')],ps=[...g.querySelectorAll('[data-panel]')];bs.forEach((b,i)=>b.onclick=()=>{bs.forEach((x,j)=>x.setAttribute('aria-selected',j===i));ps.forEach((q,j)=>q.hidden=j!==i)})});</script></body>""", 1)
    # share rail needs ~76px left of the article: only from 1360px up; below that show a row under the byline instead
    t = t.replace('class="hidden xl:block absolute -left-[4.75rem] top-0 h-full"', 'class="hidden min-[1360px]:block absolute -left-[4.75rem] top-0 h-full"', 1)
    m = re.search(r'<div class="mt-4 flex flex-wrap gap-2">(<a href="https://www.facebook.*?)</div>', t, re.S)
    if m: t = t.replace('<figure class="mt-8">', '<div class="hidden sm:flex min-[1360px]:hidden mt-6 -mb-2 flex-wrap items-center gap-2"><span class="text-sm text-muted mr-1">Chia sẻ:</span>%s</div><figure class="mt-8">' % m.group(1), 1)
    for ttl, f in (("Facebook", "facebook"), ("Zalo", "zalo"), ("LinkedIn", "linkedin"), ("X", "x")):   # brand icons (svg, currentColor) instead of letters
        ic = (root / "assets" / "icons" / (f + ".svg")).read_text(encoding="utf8").strip().replace("<svg ", '<svg width="18" height="18" aria-hidden="true" ', 1)
        t = re.sub(r'(title="%s" class="share-btn">)[^<]*(</a>)' % ttl, lambda m: m.group(1) + ic + m.group(2), t)
    # wider container; title block becomes its own full-width section above the article + TOC grid
    t = t.replace("max-w-6xl", "max-w-[76rem]").replace("relative min-w-0 max-w-[46rem]", "relative min-w-0")
    a = t.index('<nav aria-label="Breadcrumb"'); b = t.index("</header>", a) + len("</header>")
    head, t = t[a:b], t[:a] + t[b:]
    g = '<div class="grid lg:grid-cols-[minmax(0,1fr)_17rem]'
    t = t.replace(g, '<section class="mb-10 border-b border-line pb-8">%s</section>\n%s' % (head, g), 1)
    return t

slug = sys.argv[1] if len(sys.argv) > 1 else None
for p in db["posts"]:
    if slug and p["slug"] != slug: continue
    (root / (p["slug"] + ".html")).write_text(build(p), encoding="utf8")
    print("wrote", p["slug"] + ".html")
