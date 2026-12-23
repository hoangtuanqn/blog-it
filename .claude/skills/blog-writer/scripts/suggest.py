"""Google autocomplete for Vietnamese queries. Unofficial endpoint, may stop working."""
import json, sys, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding="utf-8")
for q in sys.argv[1:]:
    url = "https://suggestqueries.google.com/complete/search?" + urllib.parse.urlencode(
        {"q": q, "client": "firefox", "hl": "vi", "gl": "vn", "oe": "utf-8"})
    with urllib.request.urlopen(url, timeout=15) as r:
        print(q, "->", " | ".join(json.loads(r.read().decode("utf-8"))[1]))
