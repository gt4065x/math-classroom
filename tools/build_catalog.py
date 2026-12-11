"""칸 아카데미 유튜브 목록(TSV)을 library/catalog.json 으로 묶는 스크립트.
사용: python3 tools/build_catalog.py <데이터폴더>
데이터폴더에는 playlists.tsv, videos.tsv, pl/<재생목록ID>.tsv 가 있어야 합니다.
"""
import json, os, re, sys

src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), "..", "library", "catalog.json")

def read_tsv(path):
    rows = []
    if not os.path.exists(path):
        return rows
    with open(path, encoding="utf-8") as f:
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) >= 2 and len(parts[0]) == 11:
                dur = parts[2] if len(parts) > 2 else ""
                try:
                    dur = int(float(dur))
                except ValueError:
                    dur = 0
                rows.append((parts[0], parts[1], dur))
    return rows

videos, index = [], {}
def add(vid, title, dur):
    if title in ("[Private video]", "[Deleted video]"):
        return None
    if vid not in index:
        index[vid] = len(videos)
        videos.append([vid, title, dur])
    elif dur and not videos[index[vid]][2]:
        videos[index[vid]][2] = dur
    return index[vid]

playlists = []
with open(os.path.join(src, "playlists.tsv"), encoding="utf-8") as f:
    for line in f:
        pid, _, ptitle = line.rstrip("\n").partition("\t")
        items = [i for i in (add(*r) for r in read_tsv(os.path.join(src, "pl", pid + ".tsv"))) if i is not None]
        if items:
            playlists.append({"id": pid, "t": ptitle, "v": list(dict.fromkeys(items))})

in_playlist = {i for p in playlists for i in p["v"]}
others = [i for i in (add(*r) for r in read_tsv(os.path.join(src, "videos.tsv"))) if i is not None and i not in in_playlist]
playlists.sort(key=lambda p: p["t"].lower())
if others:
    playlists.append({"id": "", "t": "기타 (재생목록에 없는 영상)", "v": others})

# 재생목록 제목 번역 붙이기 (tools/playlist_i18n.json, tools/translate_playlists.py 로 생성)
tr_path = os.path.join(os.path.dirname(__file__), "playlist_i18n.json")
tr = json.load(open(tr_path, encoding="utf-8")) if os.path.exists(tr_path) else {}
for p in playlists:
    segs = [x.strip() for x in p["t"].split("|") if x.strip()]
    if len(segs) > 1:
        segs = [x for x in segs if x != "Khan Academy"]   # 꼬리표 "| Khan Academy" 는 번역 제목에서 생략
    for lang in ("ko", "zh"):
        if p["id"] and all(lang in tr.get(x, {}) for x in segs):
            p[lang] = " · ".join(tr[x][lang] for x in segs)

# ---- 트리(분야 > 과정 > 단원) 만들기 ----
CATS = [  # (분야 키, 과정 이름에 들어 있으면 이 분야로 분류할 단어들) - 위에서부터 먼저 맞는 것으로 분류
    ("khan",    ["khan", "learnstorm", "educator", "teacher", "parent", "administrator", "homeroom", "talks", "promotions",
                 "noteworthy", "my top videos", "brave new words", "exercise module", "remote learning", "national constitution center partner"]),
    ("health",  ["health", "medicine", "mcat", "nclex", "meditation"]),
    ("lang",    ["english language", "ela ", "ela g", "reading", "grammar", "vocabulary"]),
    ("test",    ["sat", "gmat", "iit jee", "mtel", "cahsee", "cashee", "california standards"]),
    ("comp",    ["computer", "python", "programming", "animation", "cryptography", "internet", "artificial intelligence"]),
    ("econ",    ["econom", "macroecon", "microecon", "finance", "banking", "currency", "credit crisis", "geithner", "paulson", "valuation", "venture",
                 "entrepreneur", "income and wealth"]),
    ("science", ["biology", "chemistry", "physics", "cosmology", "astronomy", "electrical", "science", "discoveries"]),
    ("human",   ["history", "art", "music", "civics", "government", "constitution", "democracy", "civil rights", "humanities"]),
    ("career",  ["college", "career", "study tips"]),
    ("math_k8", ["grade", "kindergarten", "k-2", "early math", "arithmetic", "pre-algebra", "pre-alg", "get ready", "singapore",
                 "developmental math", "algebra basics", "algebra foundations"]),
    ("math_hs", ["algebra", "geometry", "trig", "calculus", "statistic", "probability", "precalculus", "linear", "differential",
                 "high school math", "math", "data", "brain teasers", "ck12"]),
]
def category(course):
    c = course.lower() + " "
    for key, words in CATS:
        if any(re.search(r"\b" + re.escape(w), c) for w in words):   # 단어 시작 부분이 맞을 때만
            return key
    return "etc"

def norm(name):
    return name.lower().replace("&", "and").replace("  ", " ").strip()

courses = {}   # norm -> {"t": 표시이름, "u": [재생목록 번호]}
for i, p in enumerate(playlists):
    segs = [x.strip() for x in p["t"].split("|") if x.strip() and x.strip() != "Khan Academy"] or [p["t"]]
    course = segs[-1] if p["id"] else "Other"
    unit = " | ".join(segs[:-1]) if len(segs) > 1 else ""
    c = courses.setdefault(norm(course), {"t": course, "u": []})
    c["u"].append(i)
    p["u"] = unit          # 단원 이름(영어). 비어 있으면 과정 자체의 재생목록
    for lang in ("ko", "zh"):
        if unit and all(lang in tr.get(x.strip(), {}) for x in segs[:-1]):
            p["u" + lang] = " · ".join(tr[x.strip()][lang] for x in segs[:-1])

ORDER = ["math_k8", "math_hs", "science", "comp", "econ", "human", "lang", "health", "test", "career", "khan", "etc"]
tree = {k: [] for k in ORDER}
for c in courses.values():
    node = {"t": c["t"], "u": sorted(c["u"], key=lambda i: (playlists[i]["u"] != "", playlists[i]["u"].lower()))}
    for lang in ("ko", "zh"):
        if c["t"] in tr and lang in tr[c["t"]]:
            node[lang] = tr[c["t"]][lang]
    tree["etc" if c["t"] == "Other" else category(c["t"])].append(node)
for k in tree:
    tree[k].sort(key=lambda n: n["t"].lower())
tree = [{"c": k, "courses": tree[k]} for k in ORDER if tree[k]]

# ---- 학습 순서 (tools/sequence.json) ----
seq_path = os.path.join(os.path.dirname(__file__), "sequence.json")
seq = json.load(open(seq_path, encoding="utf-8")) if os.path.exists(seq_path) else {}
unit_orders = {norm(k): [norm(u) for u in v] for k, v in seq.get("units", {}).items()}
found_courses, found_units = set(), set()
for cat in tree:
    rank = {norm(n): i for i, n in enumerate(seq.get("courses", {}).get(cat["c"], []))}
    cat["courses"].sort(key=lambda n: (rank.get(norm(n["t"]), 999), n["t"].lower()))
    step = 0
    for n in cat["courses"]:
        if norm(n["t"]) in rank:
            step += 1; n["s"] = step; found_courses.add(norm(n["t"]))
        uo = unit_orders.get(norm(n["t"]))
        if uo:
            urank = {u: i for i, u in enumerate(uo)}
            n["u"].sort(key=lambda i: (urank.get(norm(playlists[i]["u"]), 999), playlists[i]["u"].lower()))
            seen = []
            for i in n["u"]:
                key = norm(playlists[i]["u"])
                if key in urank:
                    found_units.add((norm(n["t"]), key))
                    if key not in seen: seen.append(key)
                    playlists[i]["n"] = seen.index(key) + 1     # 단원 번호
where = {norm(n["t"]): f"{ci}-{k}" for ci, cat in enumerate(tree) for k, n in enumerate(cat["courses"])}
for cat in tree:
    for n in cat["courses"]:
        pre = [where[norm(x)] for x in seq.get("prereq", {}).get(n["t"], []) if norm(x) in where]
        if not pre:   # 이름 표기가 조금 달라도 찾기
            pre = [where[norm(x)] for k, v in seq.get("prereq", {}).items() if norm(k) == norm(n["t"]) for x in v if norm(x) in where]
        if pre: n["pre"] = pre
nexts = {}
for ci, cat in enumerate(tree):
    for k, n in enumerate(cat["courses"]):
        for pr in n.get("pre", []):
            nexts.setdefault(pr, []).append(f"{ci}-{k}")
for ci, cat in enumerate(tree):
    for k, n in enumerate(cat["courses"]):
        if f"{ci}-{k}" in nexts: n["next"] = nexts[f"{ci}-{k}"]
missing_c = [x for c in seq.get("courses", {}).values() for x in c if norm(x) not in found_courses]
missing_u = [(c, u) for c, us in seq.get("units", {}).items() for u in us if u and (norm(c), norm(u)) not in found_units]
missing_p = [x for k, v in seq.get("prereq", {}).items() for x in [k] + v if norm(x) not in where]
if missing_c or missing_u or missing_p:
    print("순서 데이터에서 찾지 못한 이름:", missing_c, missing_u[:20], sorted(set(missing_p)))

with open(out, "w", encoding="utf-8") as f:
    json.dump({"videos": videos, "playlists": playlists, "tree": tree}, f, ensure_ascii=False, separators=(",", ":"))
print(f"영상 {len(videos)}개, 재생목록 {len(playlists)}개 -> {os.path.normpath(out)} ({os.path.getsize(out)//1024} KB)")
