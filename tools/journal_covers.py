#!/usr/bin/env python3
"""
幸福誌文章的封面照片：照下面的對照表，把照片放進三個地方
（標題照樣壓在照片上，版面不變，跟 2026-10 那批文章同一種寫法）：
  1. journal.html 的文章卡片（.article-card）與精選文章（.article-feature）
  2. 其他頁面連到這篇文章的卡片（.article-card）
  3. 文章頁開頭的封面（.article-cover）

規則（簡家旗 2026-12-02）：每篇一張、全站不重複；照片不必跟文章主題有關。
所以 alt 留空（純裝飾），不描述畫面，免得讀者以為照片就是文章內容。
照片在 images/happytable/，來源記在 happytable/README.md。

已經有照片的封面不會重複放。用法（在專案根目錄）：
    python3 tools/journal_covers.py          # 放照片
    python3 tools/journal_covers.py --check  # 只檢查：每篇都有照片、沒有兩篇用同一張
改完執行 tools/build_zhcn.py 產生簡體版。
"""
import pathlib
import re
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG_DIR = "images/happytable/"

# 文章（journal/ 底下的檔名，不含 .html）→ 照片（images/happytable/ 底下的檔名，不含副檔名）
COVERS = {
    "2026-10-01-happiness-news": "wine_rice-projection_17",
    "2026-09-yunnan-livable": "table_farmland-curve_04",
    "2026-09-bailu": "wine_lit-grass_15",
    "2026-09-appreciating-natural-incense": "wine_still-life-apples_10",
    "2026-09-telling-natural-incense": "wine_bar-silhouette_16",
    "2026-08-jizu-three-years": "wine_vineyard-night-table_11",
    "2026-08-dali-jizu-mountain": "table_night-hands_09",
    "2026-08-dali-bai-tie-dye": "palm_grapes-leaf_21",
    "2026-08-shangrila-tibetan-incense": "wine_night-chairs-blue_13",
    "2026-08-yunnan-puer-basics": "palm_tomatoes-grapes_20",
    "2026-08-incense-stillness": "wine_cupped-hands_12",
    "2026-08-letting-go-not-forgiving": "wine_night-walkers_19",
    "2026-08-seven-countries-baker": "palm_harvest-oranges_22",
    "2026-08-dali-yinqiao-village": "wine_vineyard-dusk_18",
    "2026-04-guyu-new-tea": "palm_grapes-tomato_23",
    "2026-03-yiwu-spring-leaf": "table_onion-gate_08",
    "2026-03-tea-horse-road": "table_black-sand-storm_07",
    "2026-02-three-oclock-tea": "wine_bottle-cart_14",
}

# 還沒有文章頁、所以不是連結的卡片（journal.html 的 <article class="article-card">）：用卡片標題找
CARDS_BY_TITLE = {
    "麗江納西族的扎染：為什麼藍會這樣藍": "wine_painted-bottle_24",
}

PLACEHOLDER = re.compile(r'(<div class="img-placeholder[^"]*">\n)(\s*)')


def picture(prefix, name, lazy):
    w, h = Image.open(ROOT / IMG_DIR / f"{name}.jpg").size
    extra = ' loading="lazy"' if lazy else ""
    return (f'<picture><source srcset="{prefix}{IMG_DIR}{name}.avif" type="image/avif">'
            f'<img src="{prefix}{IMG_DIR}{name}.jpg" alt="" width="{w}" height="{h}"{extra} decoding="async"></picture>')


def add_after(html, start, pic):
    """在 start 之後第一個 img-placeholder 的開頭放照片；那個區塊已有 <picture> 就不動。"""
    m = PLACEHOLDER.search(html, start)
    if not m:
        return html, False
    end = html.find("</div>", m.end())
    if "<picture" in html[m.end():end]:
        return html, False
    return html[:m.end()] + pic + "\n" + m.group(2) + html[m.end():], True


def main(check_only):
    used = {}
    for slug, name in {**COVERS, **CARDS_BY_TITLE}.items():
        if name in used.values():
            sys.exit(f"照片重複：{name}")
        used[slug] = name
    # 全站其他已經在用的封面照片，不能再拿來用
    others = set()
    for f in (ROOT / "journal").glob("2026-*.html"):
        if f.stem not in COVERS:
            others |= set(re.findall(IMG_DIR + r"([\w-]+)\.jpg", f.read_text(encoding="utf-8")))
    clash = others & (set(COVERS.values()) | set(CARDS_BY_TITLE.values()))
    if clash:
        sys.exit(f"這些照片已經是別篇的封面：{', '.join(sorted(clash))}")

    changed, missing = [], []
    pages = [p for p in ROOT.glob("*.html")] + [ROOT / "journal" / f"{s}.html" for s in COVERS]
    for page in pages:
        html = orig = page.read_text(encoding="utf-8")
        in_journal = page.parent.name == "journal"
        prefix = "../" if in_journal else ""
        if in_journal:
            name = COVERS[page.stem]
            i = html.find('article-cover')
            html, _ = add_after(html, html.rfind("<div", 0, i), picture(prefix, name, lazy=False))
            if name not in html:
                missing.append(f"{page.name} 封面")
        else:
            for slug, name in COVERS.items():
                for m in re.finditer(r'<a href="journal/%s\.html" class="article-card' % re.escape(slug), html):
                    html, _ = add_after(html, m.start(), picture(prefix, name, lazy=True))
                if page.name == "journal.html" and f'href="journal/{slug}.html" class="svc-cta"' in html:  # 精選文章
                    feat = html.rfind('<article class="article-feature', 0, html.find(f'href="journal/{slug}.html" class="svc-cta"'))
                    html, _ = add_after(html, feat, picture(prefix, name, lazy=False))
        if page.name == "journal.html":
            for title, name in CARDS_BY_TITLE.items():
                t = html.find(f">{title}</h3>")
                if t < 0:
                    missing.append(f"journal.html 找不到卡片「{title}」")
                    continue
                html, _ = add_after(html, html.rfind('<article class="article-card', 0, t), picture(prefix, name, lazy=True))
        if html != orig:
            changed.append(page.relative_to(ROOT).as_posix())
            if not check_only:
                page.write_text(html, encoding="utf-8")

    # 檢查：journal.html 上沒有任何一張卡片少了照片（包括不在對照表裡的）
    jl = (ROOT / "journal.html").read_text(encoding="utf-8")
    jl = re.sub(r"<!--.*?-->", "", jl, flags=re.S)  # 註解裡的示範卡片不算
    if not check_only:
        for m in PLACEHOLDER.finditer(jl):
            if "<picture" not in jl[m.end():jl.find("</div>", m.end())]:
                h = re.search(r">([^<]+)</h[23]>", jl[m.end():m.end() + 600])
                missing.append("journal.html 卡片「%s」" % (h.group(1) if h else "?"))
    if check_only:
        print("要改的檔案：" + (", ".join(changed) if changed else "沒有（都已放好）"))
    else:
        print(f"已更新 {len(changed)} 個檔案")
    if missing:
        sys.exit("沒有放到照片：" + "；".join(missing))


if __name__ == "__main__":
    main("--check" in sys.argv)
