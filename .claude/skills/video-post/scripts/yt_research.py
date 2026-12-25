"""Xem người ta gõ gì và video đứng đầu trên YouTube viết gì.

python -I -X utf8 .claude/skills/video-post/scripts/yt_research.py "<từ khóa>" [số video xem mô tả, mặc định 5]
Đọc trang công khai (không phải API chính thức) nên có thể hỏng khi YouTube đổi trang.
"""
import json, re, sys, urllib.parse, urllib.request

HEADERS = {"User-Agent": "Mozilla/5.0", "Accept-Language": "vi-VN,vi", "Cookie": "CONSENT=YES+1"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=30) as r:
        return r.read().decode("utf8", "replace")


def embedded(page, name):
    """JSON gán cho biến `name` trong trang."""
    start = page.index("{", page.index(name + " = "))
    return json.JSONDecoder().raw_decode(page[start:])[0]


def walk(node, key):
    if isinstance(node, dict):
        if key in node:
            yield node[key]
        for value in node.values():
            yield from walk(value, key)
    elif isinstance(node, list):
        for value in node:
            yield from walk(value, key)


def suggestions(query):
    url = "https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=vi&gl=vn&q="
    return json.loads(get(url + urllib.parse.quote(query)))[1]


def search(query):
    page = get("https://www.youtube.com/results?gl=VN&hl=vi&search_query=" + urllib.parse.quote(query))
    return [
        {
            "id": v["videoId"],
            "title": "".join(r["text"] for r in v["title"]["runs"]),
            "views": v.get("viewCountText", {}).get("simpleText", "?"),
            "length": v.get("lengthText", {}).get("simpleText", "?"),
            "channel": v.get("ownerText", {}).get("runs", [{}])[0].get("text", "?"),
        }
        for v in walk(embedded(page, "ytInitialData"), "videoRenderer")
    ]


def description(video_id):
    page = get("https://www.youtube.com/watch?hl=vi&v=" + video_id)
    return embedded(page, "ytInitialPlayerResponse")["videoDetails"].get("shortDescription", "")


def main():
    query = sys.argv[1]
    top = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    print("Gợi ý khi gõ trên YouTube:", " | ".join(suggestions(query + " ")) or "(không có)")
    for i, v in enumerate(search(query)[:top], 1):
        print(f"\n### {i}. {v['title']}\n{v['channel']} · {v['views']} · {v['length']} · https://youtu.be/{v['id']}")
        try:
            print(description(v["id"])[:900])
        except Exception as e:
            print("(không đọc được mô tả:", e, ")")


if __name__ == "__main__":
    main()
