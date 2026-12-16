"""Rebuild data/db.json from posts/*.md. Run: python -I data/build_db.py (from blog-it/)."""
import json, re, sys, time, secrets, uuid, datetime, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
dbp = root / "data" / "db.json"

def uuid7():
    ms = time.time_ns() // 1_000_000; r = secrets.randbits(74)
    return str(uuid.UUID(int=(ms << 80) | (0x7 << 76) | ((r >> 62) << 64) | (0b10 << 62) | (r & ((1 << 62) - 1))))

db = json.loads(dbp.read_text(encoding="utf8")) if dbp.exists() else {"tags": [], "posts": []}
now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
META = {"uuid-la-gi": {
    "meta_description": "UUID là gì? Cách nhận biết v1, v3, v4, v5, v7, code JS, TS, Python, PHP đã chạy thử và vì sao nên chọn UUID v7 thay vì v1 làm khóa chính database.",
    "category": "backend", "tags": ["backend", "database", "uuid", "algorithm"], "read_minutes": 9,
    "thumbnail": "assets/uuid-la-gi.png", "related": ["consistent-hashing-la-gi", "llmjacking-la-gi-api-key-ai-bi-danh-cap"]}}
META["httpsms-la-gi"] = {
    "meta_description": "httpSMS là gì? Repo mã nguồn mở viết bằng Go giúp gửi/nhận SMS bằng điện thoại Android qua HTTP API và webhook. Cách tích hợp vào website, kèm giới hạn cần biết.",
    "lede": "Repo NdoleStudio/httpsms biến điện thoại Android thành SMS gateway: nó làm gì, hoạt động ra sao và gắn vào website thế nào.",
    "category": "backend", "tags": ["backend", "sms", "api", "open-source"], "read_minutes": 6,
    "thumbnail": "assets/httpsms-la-gi.png", "related": []}
for md in sorted((root / "posts").glob("*.md")):
    slug, text = md.stem, md.read_text(encoding="utf8")
    title = re.match(r"# (.+)", text).group(1)
    body = text.split("\n", 1)[1].lstrip()
    old = next((p for p in db["posts"] if p["slug"] == slug), None)
    rec = {"id": old["id"] if old else uuid7(), "slug": slug, "title": title, **META.get(slug, {}),
           "status": "draft", "author": "Tuấn", "created_at": old["created_at"] if old else now,
           "updated_at": now, "content_md": body}
    db["posts"] = [p for p in db["posts"] if p["slug"] != slug] + [rec]
db["tags"] = sorted({t for p in db["posts"] for t in p.get("tags", [])})
dbp.write_text(json.dumps(db, ensure_ascii=False, indent=2), encoding="utf8")
print("posts:", len(db["posts"]), "->", dbp)
