"""재생목록 제목을 한국어(ko)·중국어 간체(zh)로 번역해 tools/playlist_i18n.json 에 저장합니다.
제목을 ' | ' 단위로 나눠 조각별로 번역하고, 이미 번역된 조각은 다시 번역하지 않습니다.
tools/glossary.json 에 적힌 용어는 기계 번역보다 우선합니다.
사용: python3 tools/translate_playlists.py
"""
import json, os, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CAT = os.path.join(HERE, "..", "library", "catalog.json")
OUT = os.path.join(HERE, "playlist_i18n.json")
GLOSS = os.path.join(HERE, "glossary.json")
LANGS = {"ko": "ko", "zh": "zh-CN"}

def mt(text, tl):
    url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&dt=t&tl=%s&q=%s" % (tl, urllib.parse.quote(text))
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                data = json.loads(r.read().decode("utf-8"))
            return "".join(part[0] for part in data[0] if part[0])
        except Exception:
            time.sleep(2 * (attempt + 1))
    return None

cat = json.load(open(CAT, encoding="utf-8"))
segs = sorted({s.strip() for p in cat["playlists"] for s in p["t"].split("|") if s.strip()})
done = json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) else {}
gloss = json.load(open(GLOSS, encoding="utf-8")) if os.path.exists(GLOSS) else {}

for n, s in enumerate(segs, 1):
    entry = done.setdefault(s, {})
    for key, tl in LANGS.items():
        if s in gloss and key in gloss[s]:
            entry[key] = gloss[s][key]
        elif key not in entry:
            if all(ord(c) > 0x3000 for c in s if c.isalpha()):   # 이미 한글 등 비영어 제목
                entry[key] = s
            else:
                t = mt(s, tl)
                if t:
                    entry[key] = t
                time.sleep(0.15)
    if n % 50 == 0:
        print(n, "/", len(segs))
        json.dump(done, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(done, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
missing = [s for s in segs if len(done.get(s, {})) < len(LANGS)]
print("완료:", len(segs), "조각, 번역 실패:", len(missing), missing[:10])
