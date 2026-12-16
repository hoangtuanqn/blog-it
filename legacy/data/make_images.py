"""Figures for posts/uuid-la-gi.md via the blog-visuals skill, theme "sci" (white, thin rules, tables and axes).
Run from blog-it/:  PYTHONIOENCODING=utf8 python -I data/make_images.py"""
import importlib.util, json, pathlib, subprocess, sys, hashlib, math, secrets as sec, time, uuid as U_
root = pathlib.Path(__file__).resolve().parent.parent
R = pathlib.Path.home() / ".claude/skills/blog-visuals/scripts/render.py"
spec_ = importlib.util.spec_from_file_location("blog_render", R); m_ = importlib.util.module_from_spec(spec_); spec_.loader.exec_module(m_)
P = m_.THEMES["sci"]
N, O, GRAY, B, OA, MUTED = P["ink"], P["accent"], P["neutral"], P["box"], P["onacc"], P["muted"]
LT = "#fbe6dc"  # light tint of the accent, for highlighted table rows
OUT = root / "assets"
FONT = "font-family='Be Vietnam Pro,Segoe UI,Arial,sans-serif'"
MONO = "font-family='JetBrains Mono,Consolas,monospace'"
vn = lambda x: ("%.2f" % x).replace(".", ",")

def render(name, template, fields, height=720, theme="sci"):
    spec = root / "data" / (name + ".spec.json")
    spec.write_text(json.dumps({"template": template, "height": height, "theme": theme, "fields": fields}, ensure_ascii=False), encoding="utf8")
    subprocess.run([sys.executable, "-I", str(R), str(spec), str(OUT / (name + ".png"))], check=True)
    spec.unlink()

def T(x, y, s, size=22, w=400, fill=None, anchor="middle", mono=False):
    return f"<text x='{x}' y='{y}' text-anchor='{anchor}' font-size='{size}' font-weight='{min(w, 600)}' fill='{fill or N}' {MONO if mono else ''}>{s}</text>"
def Rc(x, y, w, h, fill=None, stroke=None, sw=1.6):
    return f"<rect x='{x}' y='{y}' width='{w}' height='{h}' fill='{fill or B}' stroke='{stroke or N}' stroke-width='{sw}'/>"
def L(x1, y1, x2, y2, col=None, sw=1.4, dash=None):
    return f"<line x1='{x1}' y1='{y1}' x2='{x2}' y2='{y2}' stroke='{col or N}' stroke-width='{sw}'" + (f" stroke-dasharray='{dash}'" if dash else "") + "/>"
def Ar(x1, y1, x2, y2, col=None, sw=1.8):
    col = col or N; a = math.atan2(y2 - y1, x2 - x1); h = 10
    p = f"{x2},{y2} {x2-h*math.cos(a-0.45):.1f},{y2-h*math.sin(a-0.45):.1f} {x2-h*math.cos(a+0.45):.1f},{y2-h*math.sin(a+0.45):.1f}"
    return L(x1, y1, f"{x2-h*0.7*math.cos(a):.1f}", f"{y2-h*0.7*math.sin(a):.1f}", col, sw) + f"<polygon points='{p}' fill='{col}'/>"
def svg(h, body, w=1120): return f"<svg viewBox='0 0 {w} {h}' {FONT}>{body}</svg>"
def ustr(u, x0, y, size, cw):
    """UUID in mono; version digit on accent fill, variant digit on grey fill."""
    s = ""
    for i, ch in enumerate(u):
        x = x0 + cw * i + cw / 2
        if i == 14: s += f"<rect x='{x-cw*0.6}' y='{y-size*0.85}' width='{cw*1.2}' height='{size*1.2}' fill='{O}'/>" + T(x, y, ch, size, 600, OA, mono=True)
        elif i == 19: s += f"<rect x='{x-cw*0.6}' y='{y-size*0.85}' width='{cw*1.2}' height='{size*1.2}' fill='{GRAY}' stroke='{N}' stroke-width='1.2'/>" + T(x, y, ch, size, 600, N, mono=True)
        else: s += T(x, y, ch, size, 400, N, mono=True)
    return s

U = "b48498fd-c377-4659-b48c-45fba3d3ccf0"   # real v4 sample from the demo run
S1 = "a4ecc212-f53c-11f1-82a6-35b3878a9b6f"  # real v1 sample

# ---- cover (theme "ocean": teal-blue): title + RFC-style 16-byte layout of a real UUID v4
PO = m_.THEMES["ocean"]; CI, CM, CA, CN, CB = PO["ink"], PO["muted"], PO["accent"], PO["neutral"], PO["box"]
hx = U.replace("-", ""); by = [hx[i:i+2] for i in range(0, 32, 2)]
cw = 1184 / 16; gy = 392
s = T(0, 30, "BACKEND", 22, 600, CA, anchor="start", mono=True) + L(0, 48, 1184, 48, CI, 1.6)
s += T(0, 150, "UUID là gì?", 104, 600, CI, anchor="start")
s += T(0, 214, "Phân biệt các version và vì sao nên chọn v7", 38, 400, CM, anchor="start")
for i, b in enumerate(by):
    x = i * cw
    s += T(x + cw / 2, gy - 12, str(i), 18, 400, CM, mono=True)
    s += Rc(x, gy, cw, 84, "#0a6580", CI, 1.6)
    if i == 6: s += f"<rect x='{x+1}' y='{gy+1}' width='{cw/2-1}' height='82' fill='{CA}'/>"
    if i == 8: s += f"<rect x='{x+1}' y='{gy+1}' width='{cw/4}' height='82' fill='{CN}'/>"
    s += T(x + cw / 2 - 18, gy + 56, b[0], 40, 600, PO["onacc"] if i == 6 else CI, mono=True) + T(x + cw / 2 + 18, gy + 56, b[1], 40, 400, CI, mono=True)
s += T(0, gy - 46, "chỉ số byte", 18, 400, CM, anchor="start")
s += T(6.5 * cw - 14, 318, "version = 4", 26, 600, CA, anchor="end") + L(6.25 * cw, 326, 6.25 * cw, gy - 2, CA, 1.8)
s += T(8.5 * cw - 14, 318, "variant = 10₂", 26, 600, CI, anchor="start") + L(8.15 * cw, 326, 8.15 * cw, gy - 2, CI, 1.8)
for a_, b_, lab in ((0, 4, "8 hex"), (4, 6, "4 hex"), (6, 8, "4 hex"), (8, 10, "4 hex"), (10, 16, "12 hex")):
    x1, x2 = a_ * cw + 4, b_ * cw - 4
    s += f"<path d='M{x1} {gy+98} v10 H{x2} v-10' fill='none' stroke='{CI}' stroke-width='1.6'/>" + T((x1 + x2) / 2, gy + 142, lab, 22, 400, CI)
s += T(0, 628, "UUID v4 thật, 16 byte = 128 bit, viết dạng 8-4-4-4-12. Bố cục theo RFC 9562.", 21, 400, CM, anchor="start")
render("uuid-la-gi", "figure", {"ART_SVG": f"<svg viewBox='0 0 1184 648' {FONT}>{s}</svg>"}, 720, "ocean")

# ---- Hình: problem, as tables
def table(x0, title, rows, bad):
    out = T(x0 + 250, 30, title, 24, 600)
    cols = [(0, 240, "id"), (240, 140, "khách"), (380, 130, "server")]
    for cx_, cwid, h in cols: out += Rc(x0 + cx_, 52, cwid, 44, GRAY) + T(x0 + cx_ + 12, 82, h, 20, 600, anchor="start")
    for r, (i_, k_, sv) in enumerate(rows):
        y = 96 + r * 52; hot = bad
        for cx_, cwid, v in ((0, 240, i_), (240, 140, k_), (380, 130, sv)):
            out += Rc(x0 + cx_, y, cwid, 52, LT if hot and cx_ == 0 else B)
            out += T(x0 + cx_ + 12, y + 34, v, 20 if cx_ == 0 and not bad else 22, 600 if hot and cx_ == 0 else 400, O if hot and cx_ == 0 else N, anchor="start", mono=(cx_ == 0))
    out += T(x0 + 250, 96 + len(rows) * 52 + 40, "✕ trùng khóa chính, phải gỡ tay" if bad else "✓ không trùng, không cần hỏi ai", 22, 600, O if bad else N)
    return out
s = table(0, "Số tự tăng, mỗi server một DB", [("1001", "An", "A"), ("1001", "Bình", "B")], True)
s += table(600, "UUID, mỗi server tự sinh", [("8afa0b60-…-7a81", "An", "A"), ("39bad60a-…-c496", "Bình", "B")], False)
s += T(560, 270, "Bảng đơn hàng sau khi gộp dữ liệu của hai server. Tình huống giả định để minh họa.", 20, 400, MUTED)
render("uuid-van-de", "figure", {"ART_SVG": svg(290, s)}, 320)

# ---- Hình: structure (layout after the reference image), real v1 sample
def callout(x, y_from, y_to, w_, text, up, col=None):
    col = col or MUTED; ty = y_to - 22 if up else y_to
    return L(x, y_from, x, y_to + (22 if up else 0), col, 1.8) + Rc(x - w_ / 2, ty, w_, 44, GRAY, N, 1.4) + T(x, ty + 30, text, 22, 600, N, mono=True)
gparts = S1.split("-"); gw = [len(g) * 25 + 28 for g in gparts]; gx0 = (1120 - (sum(gw) + 40)) / 2; gy = 190
s = ""; pos = []; x = gx0
for k, (g, w_) in enumerate(zip(gparts, gw)):
    s += Rc(x, gy, w_, 84, O if k == 2 else B, N, 1.8) + T(x + w_ / 2, gy + 56, g, 42, 600, OA if k == 2 else N, mono=True)
    pos.append((x, w_)); x += w_ + 10
c_ = lambda k: pos[k][0] + pos[k][1] / 2
s += callout(c_(0), gy, 50, 190, "time_low", True) + callout(c_(2), gy, 112, 320, "time_hi_and_version", True, O)
s += callout(c_(1), gy + 84, 330, 190, "time_mid", False) + callout(c_(3), gy + 84, 400, 420, "clock_seq_hi_and_reserved", False) + callout(c_(4), gy + 84, 330, 330, "node (MAC address)", False)
render("uuid-cau-truc", "figure", {"ART_SVG": svg(470, s)}, 470)

# ---- samples for later figures
OFF = 0x01B21DD213814000
NODE, CS = sec.randbits(48) | (1 << 40), sec.randbits(14)
def v1_ts(ts): return str(U_.UUID(fields=(ts & 0xFFFFFFFF, (ts >> 32) & 0xFFFF, ((ts >> 48) & 0xFFF) | 0x1000, 0x80 | (CS >> 8), CS & 0xFF, NODE)))
def v7_ms(ms):
    b = bytearray(ms.to_bytes(6, "big") + sec.token_bytes(10)); b[6] = (b[6] & 0x0F) | 0x70; b[8] = (b[8] & 0x3F) | 0x80
    h = b.hex(); return f"{h[:8]}-{h[8:12]}-{h[12:16]}-{h[16:20]}-{h[20:]}"
now_ns = time.time_ns(); now_ts = now_ns // 100 + OFF; now_ms = now_ns // 1_000_000

# ---- Hình: recognise the version (table, real samples)
rows = [("v1", [v1_ts(now_ts), v1_ts(now_ts + 30_000_000)], ["Cụm 3 bắt đầu bằng 1.", "Cùng một máy sinh ra thì cụm", "cuối (node) giống hệt nhau."]),
        ("v3", [str(U_.uuid3(U_.NAMESPACE_DNS, "tuanitz.com")), str(U_.uuid3(U_.NAMESPACE_DNS, "blog.tuanitz.com"))], ["Cụm 3 bắt đầu bằng 3.", "Cùng tên thì luôn ra cùng chuỗi."]),
        ("v4", [str(U_.uuid4()), str(U_.uuid4())], ["Cụm 3 bắt đầu bằng 4.", "Ngẫu nhiên, không thấy quy luật."]),
        ("v5", [str(U_.uuid5(U_.NAMESPACE_DNS, "tuanitz.com")), str(U_.uuid5(U_.NAMESPACE_DNS, "blog.tuanitz.com"))], ["Cụm 3 bắt đầu bằng 5.", "Như v3 nhưng dùng SHA-1."]),
        ("v7", [v7_ms(now_ms), v7_ms(now_ms + 1000)], ["Cụm 3 bắt đầu bằng 7.", "Sinh gần nhau thì phần đầu giống", "nhau và tăng dần."])]
s = Rc(0, 0, 1120, 44, GRAY) + T(55, 30, "Version", 20, 600) + T(120, 30, "Hai UUID thật (ô cam = version, ô xám = variant)", 20, 600, anchor="start") + T(720, 30, "Dấu hiệu nhận biết", 20, 600, anchor="start")
for r, (ver, us, tip) in enumerate(rows):
    y = 44 + r * 104
    s += Rc(0, y, 1120, 104, B, N, 1.2) + T(55, y + 62, ver, 36, 600, O if ver in ("v1", "v7") else N)
    for j, u in enumerate(us):
        assert u[14] == ver[1]; s += ustr(u, 120, y + 42 + j * 40, 26, 16.5)
    for j, ln in enumerate(tip): s += T(720, y + 36 + j * 27, ln, 20, 600 if j == 0 else 400, N if j == 0 else MUTED, anchor="start")
render("uuid-nhan-biet", "figure", {"ART_SVG": svg(580, s)}, 600)

# ---- Hình: v1 timestamp cut in three pieces
p = S1.split("-"); hi = int(p[2], 16) & 0x0FFF
seg = [("time_hi", 12, f"{hi:03x}", 0), ("time_mid", 16, p[1], 200), ("time_low", 32, p[0], 467)]
s = T(0, 24, "timestamp 60 bit (đếm mỗi 100 ns kể từ 15/10/1582), từ bit cao đến bit thấp", 21, 600, N, anchor="start")
for nm_, bits_, val, x in seg:
    w_ = bits_ * 1000 / 60
    s += Rc(x, 40, w_ - 4, 72, B, O, 1.8) + T(x + w_ / 2 - 2, 68, f"{nm_} · {bits_} bit", 20, 600, O) + T(x + w_ / 2 - 2, 98, val, 22, 400, N, mono=True)
gx = [(0, 232, "time_low", p[0]), (250, 116, "time_mid", p[1]), (384, 116, "1 + time_hi", p[2]), (518, 116, "variant + clock_seq", p[3]), (652, 348, "node (48 bit)", p[4])]
cen = {"time_low": 733, "time_mid": 333, "time_hi": 100}
for (nm_, _, _, _), tgt in zip(seg, [442, 308, 116]): s += Ar(cen[nm_], 116, tgt, 250, O, 1.8)
for x, w_, lab, val in gx:
    hotg = lab in ("time_low", "time_mid", "1 + time_hi")
    s += Rc(x, 254, w_, 64, B, O if hotg else N, 1.8) + T(x + w_ / 2, 296, val, 28, 400, N, mono=True)
    for j, l_ in enumerate({"1 + time_hi": ["version +", "time_hi"], "variant + clock_seq": ["variant +", "clock_seq"]}.get(lab, [lab])): s += T(x + w_ / 2, 350 + j * 24, l_, 20, 600, O if hotg else N)
s += T(560, 416, "Phần thấp của thời gian được in ra đầu tiên, nên so sánh byte từ trái sang phải không ra thứ tự thời gian", 21, 600, N)
s += T(560, 448, "UUID v1 thật: " + S1, 20, 400, MUTED, mono=True)
render("uuid-v1-cat-timestamp", "figure", {"ART_SVG": svg(460, s)}, 480)

# ---- Hình: sort key over time (axes, grid)
def chart(x0, title, f, wraps, ylab):
    W_, H_, Y0 = 500, 250, 70
    s = T(x0 + W_ / 2, 28, title, 22, 600)
    for k in range(5): s += L(x0, Y0 + H_ * k / 4, x0 + W_, Y0 + H_ * k / 4, GRAY, 1)
    s += L(x0, Y0 + H_, x0 + W_, Y0 + H_) + L(x0, Y0, x0, Y0 + H_)
    pts = " ".join(f"{x0 + t * W_ / 1000:.1f},{Y0 + H_ - f(t) * H_:.1f}" for t in range(0, 1001, 2))
    s += f"<polyline points='{pts}' fill='none' stroke='{O}' stroke-width='3' stroke-linejoin='round'/>"
    for t in (0, 250, 500, 750, 1000): s += L(x0 + t * W_ / 1000, Y0 + H_, x0 + t * W_ / 1000, Y0 + H_ + 6) + T(x0 + t * W_ / 1000, Y0 + H_ + 28, str(t), 18, 400, MUTED)
    for t in wraps: s += f"<circle cx='{x0 + t * W_ / 1000:.1f}' cy='{Y0 + H_:.1f}' r='6' fill='{N}'/>"
    s += T(x0 - 10, Y0 + 6, "max", 17, 400, MUTED, anchor="end") + T(x0 - 10, Y0 + H_ + 5, "0", 17, 400, MUTED, anchor="end") + T(x0 + W_ / 2, Y0 + H_ + 56, "thời gian lúc sinh UUID (giây)", 18, 400, MUTED)
    return s
low0 = int(p[0], 16); per = 2 ** 32 / 1e7
f1 = lambda t: ((low0 + t * 1e7) % 2 ** 32) / 2 ** 32
wr = [t for t in range(1, 1001) if f1(t) < f1(t - 1)]
s = chart(60, "v1: 32 bit đầu (time_low)", f1, wr, "") + chart(620, "v7: 48 bit đầu (Unix ms)", lambda t: t / 1000, [], "")
s += T(310, 400, f"chấm đen = quay về 0, cứ {per:.1f} giây".replace(".", ",") + " một lần", 20, 600, O) + T(870, 400, "luôn tăng, không quay đầu", 20, 600, O)
s += T(560, 440, "Trục dọc: giá trị các byte đầu của UUID, thứ mà index so sánh trước tiên.", 19, 400, MUTED)
render("uuid-sort-v1-v7", "figure", {"ART_SVG": svg(460, s)}, 480)

# ---- Hình: six orders sorted by id
base = (now_ts & ~0xFFFFFFFF) | (2 ** 32 - 2_000_000_000); step = 80 * 10_000_000   # time_low wraps between order 3 and 4
ids1 = [v1_ts(base + k * step) for k in range(6)]; ids7 = [v7_ms(now_ms + k * 80_000) for k in range(6)]
def sorted_table(x0, title, ids, bad):
    out = T(x0 + 250, 28, title, 22, 600, O if bad else N)
    for cx_, w_, h in ((0, 110, "vị trí"), (110, 120, "đơn"), (230, 270, "id (8 ký tự đầu)")): out += Rc(x0 + cx_, 44, w_, 40, GRAY) + T(x0 + cx_ + 10, 71, h, 19, 600, anchor="start")
    for r, k in enumerate(sorted(range(6), key=lambda k: ids[k])):
        y = 84 + r * 46; hot = bad and k >= 3
        for cx_, w_, v in ((0, 110, str(r + 1)), (110, 120, f"đơn {k+1}"), (230, 270, ids[k][:8] + "-…")):
            out += Rc(x0 + cx_, y, w_, 46, LT if hot else B, N, 1.2) + T(x0 + cx_ + 10, y + 31, v, 20, 600 if hot else 400, O if hot else N, anchor="start", mono=(cx_ == 230))
    return out
s = sorted_table(20, "v1: sắp theo id", ids1, True) + sorted_table(600, "v7: sắp theo id", ids7, False)
s += T(270, 400, "đơn mới (4, 5, 6) chen lên trước đơn cũ", 20, 600, O) + T(850, 400, "đơn mới luôn nằm cuối", 20, 600, N)
s += T(560, 440, "6 đơn tạo cách nhau 80 giây (ví dụ minh họa). Với v1, cứ khoảng 7 phút phần đầu của id lại quay về nhỏ nhất.", 19, 400, MUTED)
render("uuid-v1-sai-thu-tu", "figure", {"ART_SVG": svg(460, s)}, 480)

# ---- Hình: benchmark (SQLite, 300.000 rows, ids spread over 24 h): bar = mean, dots = 3 runs
runs = {"v4": [1.36, 1.61, 1.29], "v1": [1.44, 1.45, 1.40], "v7": [0.30, 0.47, 0.47]}
X0, SC = 130, 420
s = T(0, 28, "Thời gian insert 300.000 dòng (giây), thấp hơn là tốt hơn", 24, 600, anchor="start")
for k in range(0, 5): s += L(X0 + k * SC / 2, 56, X0 + k * SC / 2, 372, GRAY, 1) + T(X0 + k * SC / 2, 398, vn(k / 2), 19, 400, MUTED)
s += L(X0, 56, X0, 372) + L(X0, 372, X0 + 2 * SC, 372)
for r, ver in enumerate(("v4", "v1", "v7")):
    y = 84 + r * 96; mean = sum(runs[ver]) / 3
    s += T(X0 - 16, y + 38, ver, 26, 600, anchor="end") + Rc(X0, y, mean * SC, 56, O if ver == "v7" else GRAY, N, 1.4)
    for v in runs[ver]: s += f"<circle cx='{X0 + v * SC}' cy='{y + 28}' r='6' fill='{N}' stroke='#fff' stroke-width='1.5'/>"
    s += T(X0 + max(runs[ver]) * SC + 22, y + 37, vn(mean) + " s", 22, 600, anchor="start")
s += T(X0 + SC, 436, "giây", 19, 400, MUTED) + T(0, 484, "Thanh = trung bình, chấm = từng lần chạy (n = 3). SQLite, khóa chính 16 byte, id trải đều trong 24 giờ.", 19, 400, MUTED, anchor="start")
render("uuid-ket-qua-insert", "figure", {"ART_SVG": svg(500, s)}, 520)

# ---- Hình: where inserts land (schematic)
def tree(x0, title, hits, hot_idx, note):
    s = T(x0 + 250, 30, title, 22, 600)
    for k, i in enumerate(hits): s += Ar(x0 + 40 + k * 84, 56, x0 + i * 64 + 28, 168, O, 1.8)
    for i in range(8):
        on = i in hot_idx; s += Rc(x0 + i * 64, 172, 56, 96, O if on else GRAY, N, 1.4) + T(x0 + i * 64 + 28, 226, str(i + 1), 22, 600, OA if on else MUTED)
    return s + T(x0 + 250, 300, "8 trang của index, sắp theo giá trị khóa", 18, 400, MUTED) + T(x0 + 250, 336, note, 21, 600, O)
hits4 = [3, 7, 0, 5, 2, 6]
s = tree(20, "v4: khóa ngẫu nhiên", hits4, set(hits4), f"6 lần chèn chạm {len(set(hits4))} trang khác nhau") + tree(590, "v7: khóa tăng dần theo thời gian", [7] * 6, {7}, "6 lần chèn chạm 1 trang (trang cuối)")
s += T(560, 396, "Sơ đồ minh họa cơ chế (số trang và vị trí là ví dụ), không phải số đo.", 20, 400, MUTED)
render("uuid-chen-index", "figure", {"ART_SVG": svg(420, s)}, 440)

# ---- Hình: decision guide
def q(y, t1, t2, ans):
    s = Rc(0, y, 640, 100) + T(320, y + 42, t1, 22, 600) + T(320, y + 74, t2, 20, 400, MUTED)
    s += Ar(648, y + 50, 700, y + 50, O) + T(676, y + 36, "Có", 19, 600, O)
    return s + Rc(704, y + 8, 416, 84, O, O, 1.4) + T(912, y + 44, ans[0], 28, 600, OA) + T(912, y + 74, ans[1], 20, 400, OA)
s = q(10, "Cùng một cái tên phải ra cùng một ID?", "(ví dụ: ánh xạ domain hoặc user sang ID)", ("v5", "băm tên bằng SHA-1"))
s += Ar(320, 112, 320, 178) + T(350, 152, "Không", 19, 600, anchor="start")
s += q(182, "ID làm khóa chính, bảng sẽ lớn, nhiều nơi cùng sinh?", "(chấp nhận để lộ thời điểm tạo)", ("v7", "thời gian ms + ngẫu nhiên"))
s += Ar(320, 284, 320, 350) + T(350, 324, "Không", 19, 600, anchor="start")
s += q(354, "Cần ID ngẫu nhiên, không lộ thời gian tạo?", "(ví dụ: ID ra ngoài API công khai)", ("v4", "122 bit ngẫu nhiên"))
s += T(560, 500, "Chỉ có một database, không ai khác sinh ID? Số tự tăng thường là đủ.", 21, 600) + T(560, 534, "UUID không phải bí mật: không dùng làm token đăng nhập hay link riêng tư.", 20, 400, MUTED)
render("uuid-chon-version", "figure", {"ART_SVG": svg(560, s)}, 580)
print("ok")
