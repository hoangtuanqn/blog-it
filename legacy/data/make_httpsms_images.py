"""Figures for posts/httpsms-la-gi.md (blog-visuals skill: ocean cover, sci figures).
Run from blog-it/:  PYTHONIOENCODING=utf8 python -I data/make_httpsms_images.py"""
import importlib.util, json, math, pathlib, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
R = pathlib.Path.home() / ".claude/skills/blog-visuals/scripts/render.py"
sp = importlib.util.spec_from_file_location("blog_render", R); m_ = importlib.util.module_from_spec(sp); sp.loader.exec_module(m_)
P, PO = m_.THEMES["sci"], m_.THEMES["ocean"]
N, O, GRAY, B, OA, MUTED = P["ink"], P["accent"], P["neutral"], P["box"], P["onacc"], P["muted"]
FONT = "font-family='Be Vietnam Pro,Segoe UI,Arial,sans-serif'"
MONO = "font-family='JetBrains Mono,Consolas,monospace'"

def render(name, fields, height, theme="sci"):
    spec = root / "data" / (name + ".spec.json")
    spec.write_text(json.dumps({"template": "figure", "height": height, "theme": theme, "fields": fields}, ensure_ascii=False), encoding="utf8")
    subprocess.run([sys.executable, "-I", str(R), str(spec), str(root / "assets" / (name + ".png"))], check=True)
    spec.unlink()

def T(x, y, s, size=22, w=400, fill=None, anchor="middle", mono=False):
    return f"<text x='{x}' y='{y}' text-anchor='{anchor}' font-size='{size}' font-weight='{min(w, 600)}' fill='{fill or N}' {MONO if mono else ''}>{s}</text>"
def Rc(x, y, w, h, fill=None, stroke=None, sw=1.6, dash=None):
    return f"<rect x='{x}' y='{y}' width='{w}' height='{h}' fill='{fill or B}' stroke='{stroke or N}' stroke-width='{sw}'" + (f" stroke-dasharray='{dash}'" if dash else "") + "/>"
def L(x1, y1, x2, y2, col=None, sw=1.4, dash=None):
    return f"<line x1='{x1}' y1='{y1}' x2='{x2}' y2='{y2}' stroke='{col or N}' stroke-width='{sw}'" + (f" stroke-dasharray='{dash}'" if dash else "") + "/>"
def Ar(x1, y1, x2, y2, col=None, sw=1.8, dash=None):
    col = col or N; a = math.atan2(y2 - y1, x2 - x1); h = 11
    p = f"{x2},{y2} {x2-h*math.cos(a-0.45):.1f},{y2-h*math.sin(a-0.45):.1f} {x2-h*math.cos(a+0.45):.1f},{y2-h*math.sin(a+0.45):.1f}"
    return L(x1, y1, f"{x2-h*0.7*math.cos(a):.1f}", f"{y2-h*0.7*math.sin(a):.1f}", col, sw, dash) + f"<polygon points='{p}' fill='{col}'/>"
def svg(h, body, w=1120): return f"<svg viewBox='0 0 {w} {h}' {FONT}>{body}</svg>"

# ---- cover (ocean): title + the four hops of one SMS
CI, CM, CA, CB = PO["ink"], PO["muted"], PO["accent"], PO["box"]
s = T(0, 30, "BACKEND", 22, 600, CA, anchor="start", mono=True) + L(0, 48, 1184, 48, CI, 1.6)
s += T(0, 150, "httpSMS là gì?", 104, 600, CI, anchor="start")
s += T(0, 214, "Biến điện thoại Android thành SMS gateway qua HTTP API", 38, 400, CM, anchor="start")
bw, bh, gap, y0 = 236, 150, 80, 330
boxes = [("Website", "backend của bạn"), ("httpSMS API", "nhận lệnh gửi tin"), ("Điện thoại", "app Android + SIM"), ("Người nhận", "nhận SMS")]
for i, (a, b) in enumerate(boxes):
    x = i * (bw + gap)
    s += Rc(x, y0, bw, bh, "#0a6580" if i != 2 else CA, CI, 1.8)
    s += T(x + bw / 2, y0 + 66, a, 30, 600, CI if i != 2 else PO["onacc"]) + T(x + bw / 2, y0 + 108, b, 20, 400, CM if i != 2 else PO["onacc"])
    if i < 3: s += Ar(x + bw + 6, y0 + bh / 2, x + bw + gap - 6, y0 + bh / 2, CI, 2.4)
s += T(0, 628, "Gọi API một lần, điện thoại thật là nơi gửi tin. Sơ đồ theo luồng trong README của repo NdoleStudio/httpsms.", 21, 400, CM, anchor="start")
render("httpsms-la-gi", {"ART_SVG": f"<svg viewBox='0 0 1184 648' {FONT}>{s}</svg>"}, 720, "ocean")

# ---- Hình 1: sequence of sending one SMS (README flow)
lanes = [("Website", 110), ("httpSMS API", 400), ("Push (FCM)", 690), ("App Android", 980)]
top, step = 70, 62
s = ""
for name, x in lanes:
    s += Rc(x - 100, 8, 200, 44, GRAY) + T(x, 38, name, 22, 600) + L(x, 52, x, 560, MUTED, 1.2, "5 4")
msgs = [(0, 1, "1  POST /v1/messages/send", False), (1, 0, "2  202 Accepted", False), (1, 2, "3  lên lịch thông báo", True),
        (2, 3, "4  push: có tin mới", True), (3, 1, "5  app tải nội dung tin", True), (3, 3, "6  gửi SMS bằng API của Android", True),
        (3, 1, "7  báo kết quả + delivery report", True)]
for i, (a, b, label, asy) in enumerate(msgs):
    y = top + 30 + i * step; xa, xb = lanes[a][1], lanes[b][1]
    col = O if asy else N
    if a == b:
        s += Rc(xa - 8, y - 22, 16, 40, B, col, 1.6) + T(xa - 22, y + 6, label, 20, 600, col, anchor="end")
    else:
        s += Ar(xa, y, xb, y, col, 2.0, "7 5" if asy else None)
        mid = (xa + xb) / 2
        s += T(mid, y - 10, label, 20, 600, col)
s += L(20, 590, 56, 590, N, 2) + T(66, 597, "đồng bộ", 20, 400, N, anchor="start")
s += L(190, 590, 226, 590, O, 2, "7 5") + T(236, 597, "bất đồng bộ (cam): website không chờ các bước này", 20, 400, O, anchor="start")
render("httpsms-luong-gui", {"ART_SVG": svg(610, s)}, 630)

# ---- Hình 2: where the API key lives when integrating into a website
s = Rc(0, 30, 1120, 300, B, MUTED, 1.2, "6 5") + T(16, 22, "Server của bạn: nơi duy nhất giữ API key", 21, 600, N, anchor="start")
s = Rc(0, 20, 250, 110, GRAY) + T(125, 66, "Trình duyệt", 24, 600) + T(125, 100, "không có API key", 20, 400, O)
s += Rc(310, 20, 250, 110, B) + T(435, 66, "Backend của bạn", 24, 600) + T(435, 100, "giữ HTTPSMS_API_KEY", 20, 400, N)
s += Rc(620, 20, 220, 110, B) + T(730, 66, "httpSMS API", 24, 600) + T(730, 100, "api.httpsms.com", 20, 400, N, mono=True)
s += Rc(890, 20, 230, 110, B) + T(1005, 66, "Điện thoại", 24, 600) + T(1005, 100, "Android + SIM", 20, 400, N)
s += Ar(250, 75, 304, 75) + T(277, 66, "1", 20, 600, O)
s += Ar(560, 60, 614, 60, N) + T(587, 44, "2", 20, 600, O)
s += Ar(840, 75, 884, 75, O, 2, "7 5") + T(862, 66, "3", 20, 600, O)
s += Ar(614, 100, 566, 100, O, 2, "7 5") + T(587, 125, "4", 20, 600, O)
s += T(0, 200, "1  người dùng thao tác trên website (đăng ký, đặt hàng)", 21, 400, N, anchor="start")
s += T(0, 236, "2  backend gọi API gửi tin, kèm API key", 21, 400, N, anchor="start")
s += T(0, 272, "3  server đẩy thông báo xuống điện thoại, app gửi SMS", 21, 400, N, anchor="start")
s += T(0, 308, "4  webhook: tin nhận được hoặc trạng thái gửi về backend", 21, 400, N, anchor="start")
s += T(0, 352, "Mũi tên cam nét đứt là bước bất đồng bộ. Sơ đồ minh họa cách tích hợp, không phải số đo.", 20, 400, MUTED, anchor="start")
render("httpsms-tich-hop", {"ART_SVG": svg(370, s)}, 390)
print("done")
