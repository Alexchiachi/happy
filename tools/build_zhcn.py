#!/usr/bin/env python3
"""
從繁體版產生簡體版（zh-cn/），並在兩邊互相掛上語言切換與 hreflang。

為什麼用「各語系獨立檔案」而不是 JS 切換：
內容網站要能被搜尋引擎分別收錄、要能把某一語言的網址直接寄給客戶、
分享到社群時預覽也要是該語言。JS 字典切換做不到這三件事。

轉換用 OpenCC 的 tw2sp 設定：不只是繁簡字轉換，還會把台灣用語換成
大陸用語（網路→网络、影片→视频、專案→项目、紮染→扎染）。

用法（在專案根目錄）：
    python3 tools/build_zhcn.py

每次改完繁體版就重跑一次，zh-cn/ 會整個重建。
之後要加英文、日文，照同一個結構開 en/、ja/ 即可。
"""
import os
import pathlib
import re
import shutil
import sys

try:
    from opencc import OpenCC
except ImportError:
    sys.exit("需要 opencc：pip install opencc-python-reimplemented")

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "zh-cn"
# 網站根網址。預設是現在的 GitHub Pages；組 Cloudflare 版時用環境變數
# SITE_ORIGIN 傳入新網域（見 tools/build_site.sh）。結尾要有斜線。
BASE = os.environ.get("SITE_ORIGIN", "https://alexchiachi.github.io/happy/")
CC = OpenCC("tw2sp")

# 同一個 repo 裡的其他獨立專案，各自有版型與 i18n，不歸這支腳本管。
# inner-flow（內耗熵值檢測）自己就有一套五語系切換。
SKIP_DIRS = ("book", "epubqa", "whitepaper", "node_modules", "zh-cn", "_site",  # _site：tools/build_site.sh 的產出
             "eternitychildbooking", "inner-flow", "docs", "tools", "tests",
             "images", "google", "executive-table", "shop", "anning", "cloudshop",
             "en")  # shop、anning、cloudshop：選購頁與預約頁不做簡體版（noindex、相對路徑讀 products.json、stay.json）；課程頁有自己的簡體建置（executive-table/build_zh_cn.py）

# 舊網址的轉址殼，不做簡體版。
# 404.html 同理：GitHub Pages 只認根目錄那一份，而且它必須用絕對路徑
# （會在任意深度的網址上被提供），不能讓這支腳本按相對路徑改寫。
SKIP_FILES = {"inner-flow.html", "404.html"}

# 只有繁體版的頁面：不產生 zh-cn 副本、不加 hreflang 與「简体」切換，sitemap 只列繁體一個網址。
# 幸福誌卡片（journal.html）在簡體版會被拿掉，免得連到不存在的頁。
# 預設是空的：簡家旗 2026-10-06 決定，幸福餐桌系列文章也照常自動產生簡體版，不擋。
# 只有簡家旗明說某一頁不要簡體版時，才把路徑（例如 "journal/xxx.html"）加進來。
# privacy-policy、terms-of-service：Paddle 審核登記的英文法律頁（MOTHER-UPGRADE 5.6），
# 簡家旗 2026-11-30 決定保留英文原文，所以沒有簡體版。
TW_ONLY = {"privacy-policy/index.html", "terms-of-service/index.html"}

# zh-cn/ 底下不由這支腳本產生、重建時要保留的項目。
KEEP_IN_OUT = {"executive-table"}

# 這些東西只有根目錄那一份，兩種語系共用。簡體頁在 zh-cn/ 底下，
# 所以路徑都要多退一層，否則會去找 zh-cn/ 底下不存在的檔案。
SHARED = ("styles.css", "scripts.js", "images/", "inner-flow/", "inner-flow.html", "en/",
          "shop/", "anning/", "cloudshop/",  # 選購頁與預約頁只有繁體一份，簡體頁連過去（含雲南頁輪播借用的 shop/images/）也要退一層
          "executive-table/downloads/",  # SROI 報告 PDF 只有一份（首頁、案例頁連過去）；不能整個 executive-table/，zh-cn/ 底下有課程頁自己的簡體版
          "film/assets/")  # 動態序章頁繁簡共用同一份引擎與配樂

# 同一個網域上、但不屬於本站的獨立專案。各自有自己的 sitemap，
# 由 robots.txt 一起指出去——搜尋引擎照樣找得到，收錄卻是分開的。
SIBLINGS = ("inner-flow",)

# 有些內容不是「換字」而是「本來就該不一樣」——最典型的是幣別與報價。
# key 是頁面路徑，value 是一串（繁體原文 → 簡體版要顯示的字）。
# 在 OpenCC 轉換之前套用，所以左邊寫繁體版檔案裡的原文。
# 找不到就直接中止：報價漏掉不會有人發現，但改錯價是真的會出事。
OVERRIDES = {
    "services.html": [
        ("NT$ 500,000 起", "RMB 150,000 起"),   # 預約訂製四項
        ("NT$ 50,000 起", "RMB 15,000 起"),     # 幸福諮詢顧問
    ],
    "windy-place.html": [
        ("NT$ 500,000 起", "RMB 150,000 起"),   # 去有風的地方，與 services.html 同價
    ],
    "executive.html": [
        ("NT$ 50,000", "RMB 15,000"),            # 第一階（與幸福諮詢顧問同價）
        ("NT$ 144,000", "RMB 36,000"),
        ("NT$ 504,000", "RMB 126,000"),
        ("NT$ 5,000,000 起", "RMB 1,500,000 起"),  # 全年企業幸福顧問（匯率比照 0.3，待簡家旗確認）
        ("NT$ 1,000,000 起", "RMB 300,000 起"),    # 幸福餐桌 IP 授權（同上，待確認）
    ],
}


def pages():
    for p in sorted(ROOT.rglob("*.html")):
        if any(d in p.parts for d in SKIP_DIRS):
            continue
        if p.name in SKIP_FILES or p.name == "_template.html":
            continue
        yield p


def lang_switch_li(rel_to_other, label, hreflang):
    return ('<li class="lang-switch"><a href="%s" hreflang="%s" lang="%s">%s</a></li>'
            % (rel_to_other, hreflang, hreflang, label))


def lang_items(rel_to_other, label, hreflang, en_href):
    """導覽列最後的語言切換：先另一種中文，再 English（簡家旗 2026-12-01 決定放進導覽列）。
    English 連到對應的英文頁；沒有對應英文頁的，連英文首頁。"""
    return (lang_switch_li(rel_to_other, label, hreflang)
            + "\n    " + lang_switch_li(en_href, "English", "en"))


def en_href(rel):
    return EN_PAGES.get(rel, "en/index.html")


def strip_lang_switch(html):
    return re.sub(r'\s*<li class="lang-switch">.*?</li>', "", html, flags=re.S)


def strip_alternates(html):
    return re.sub(r'\s*<link rel="alternate"[^>]*>', "", html)


# 有英文版的頁面：繁體頁路徑 → 英文頁路徑。英文頁是手寫的（en/），不是翻譯產生的，
# 只有真正對應的頁面才互指（目前只有首頁）。
EN_PAGES = {"index.html": "en/index.html"}


def alternates(rel):
    """語言版本互指，x-default 指繁體。"""
    out = ('\n  <link rel="alternate" hreflang="zh-Hant" href="%s%s">'
           '\n  <link rel="alternate" hreflang="zh-Hans" href="%szh-cn/%s">'
           % (BASE, rel, BASE, rel))
    if rel in EN_PAGES:
        out += '\n  <link rel="alternate" hreflang="en" href="%s%s">' % (BASE, EN_PAGES[rel])
    return out + '\n  <link rel="alternate" hreflang="x-default" href="%s%s">' % (BASE, rel)


def sitemap(rels):
    """每個網址各出現一次，並在自己底下列出所有語言版本（Google 要求雙向都寫）。"""
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'
           ' xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for rel in rels:
        if rel in TW_ONLY:
            out.append("  <url>")
            out.append("    <loc>%s%s</loc>" % (BASE, rel))
            out.append("  </url>")
            continue
        for loc in (BASE + rel, BASE + "zh-cn/" + rel):
            out.append("  <url>")
            out.append("    <loc>%s</loc>" % loc)
            out.append('    <xhtml:link rel="alternate" hreflang="zh-Hant" href="%s%s"/>' % (BASE, rel))
            out.append('    <xhtml:link rel="alternate" hreflang="zh-Hans" href="%szh-cn/%s"/>' % (BASE, rel))
            if rel in EN_PAGES:
                out.append('    <xhtml:link rel="alternate" hreflang="en" href="%s%s"/>' % (BASE, EN_PAGES[rel]))
            out.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s%s"/>' % (BASE, rel))
            out.append("  </url>")
    # 英文頁（手寫，不在 pages() 裡）
    for rel, en in EN_PAGES.items():
        out.append("  <url>")
        out.append("    <loc>%s%s</loc>" % (BASE, en))
        out.append('    <xhtml:link rel="alternate" hreflang="zh-Hant" href="%s%s"/>' % (BASE, rel))
        out.append('    <xhtml:link rel="alternate" hreflang="zh-Hans" href="%szh-cn/%s"/>' % (BASE, rel))
        out.append('    <xhtml:link rel="alternate" hreflang="en" href="%s%s"/>' % (BASE, en))
        out.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s%s"/>' % (BASE, rel))
        out.append("  </url>")
    # 獨立專案不列在這裡，它們有自己的 sitemap。
    # 轉址殼（SKIP_FILES）也不列——它是 noindex。
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def main():
    # zh-cn/ 整個重建，但 KEEP_IN_OUT 裡的是手寫檔（例如課程頁舊簡體網址的轉址殼），保留不動
    if OUT.exists():
        for child in OUT.iterdir():
            if child.name in KEEP_IN_OUT:
                continue
            if child.is_dir():
                shutil.rmtree(child)
            else:
                child.unlink()

    # 自動從 shop/products.json 同步商品資料到 yunnan.html 與簡體 products.zh-cn.json
    try:
        sys.path.insert(0, str(ROOT / "tools"))
        import sync_products
        sync_products.sync_yunnan_html()
        sync_products.sync_shop_fallback()
    except Exception as e:
        print(f"提醒：商品同步失敗（{e}），跳過繼續建置", file=sys.stderr)

    n_zh, n_cn = 0, 0
    rels = []
    for src in pages():
        rel = src.relative_to(ROOT).as_posix()
        rels.append(rel)
        depth = rel.count("/")            # 0 = 根目錄頁, 1 = journal/ 內頁
        up = "../" * depth

        html = src.read_text(encoding="utf-8")
        html = strip_lang_switch(html)
        html = strip_alternates(html)

        if rel in TW_ONLY:                # 只有繁體：保持乾淨，不加 hreflang、不加切換、不產簡體版
            src.write_text(html, encoding="utf-8")
            n_zh += 1
            continue

        # ── 繁體版：加 hreflang 與「简体」切換 ──────────────────
        zh = html.replace('<link rel="canonical"',
                          alternates(rel).lstrip("\n") + '\n  <link rel="canonical"', 1)
        zh = zh.replace("</ul>\n  </nav>",
                        "  " + lang_items(up + "zh-cn/" + rel, "简体", "zh-Hans", up + en_href(rel))
                        + "\n  </ul>\n  </nav>", 1)
        # 縮排不同的頁面用較寬鬆的比對。要比對「緊接在 </nav> 前」的 </ul>：
        # 導覽列的「選物」有子選單 .nav-sub，第一個 </ul> 是子選單的結尾，不是主選單。
        if "lang-switch" not in zh:
            zh = re.sub(r"(\n\s*)</ul>(?=\s*</nav>)",
                        lambda m: m.group(1) + "  "
                        + lang_items(up + "zh-cn/" + rel, "简体", "zh-Hans", up + en_href(rel))
                        + m.group(1) + "</ul>", zh, count=1)
        src.write_text(zh, encoding="utf-8")
        n_zh += 1

        # ── 簡體版 ────────────────────────────────────────────
        cn = html
        # 語言標記
        cn = cn.replace('<html lang="zh-Hant">', '<html lang="zh-Hans">')
        cn = cn.replace('content="zh_TW"', 'content="zh_CN"')
        # canonical / og:url 指向自己的簡體網址
        cn = cn.replace(BASE + rel, BASE + "zh-cn/" + rel)
        # hreflang（與繁體版同一組）
        cn = cn.replace('<link rel="canonical"',
                        alternates(rel).lstrip("\n") + '\n  <link rel="canonical"', 1)
        # 共用資源與獨立專案都在根目錄，路徑要多退一層
        shared_re = "|".join(re.escape(s) for s in SHARED)
        cn = re.sub(r'(href|src)="((?:\.\./)*)(%s)' % shared_re,
                    lambda m: '%s="../%s%s' % (m.group(1), m.group(2), m.group(3)), cn)
        # srcset 裡每個候選網址都要退一層（雲南頁輪播的 WebP／JPG 兩種尺寸）
        cn = re.sub(r'srcset="([^"]*)"',
                    lambda m: 'srcset="%s"' % re.sub(r'(^|,\s*)((?:\.\./)*)(%s)' % shared_re,
                                                     lambda k: '%s../%s%s' % (k.group(1), k.group(2), k.group(3)),
                                                     m.group(1)), cn)
        # 內嵌樣式裡的 url(images/…)（--img 首圖）也要一起退一層
        cn = re.sub(r'url\((["\']?)((?:\.\./)*)images/',
                    lambda m: 'url(%s../%simages/' % (m.group(1), m.group(2)), cn)
        # 語言切換指回繁體
        cn = cn.replace("</ul>\n  </nav>",
                        "  " + lang_items("../" + up + rel, "繁體", "zh-Hant", "../" + up + en_href(rel))
                        + "\n  </ul>\n  </nav>", 1)
        if "lang-switch" not in cn:
            cn = re.sub(r"(\n\s*)</ul>(?=\s*</nav>)",
                        lambda m: m.group(1) + "  "
                        + lang_items("../" + up + rel, "繁體", "zh-Hant", "../" + up + en_href(rel))
                        + m.group(1) + "</ul>", cn, count=1)

        # 語系專屬的內容差異（幣別、報價）
        for old, new in OVERRIDES.get(rel, []):
            if old not in cn:
                sys.exit("OVERRIDES 對不上：%s 裡找不到「%s」。\n"
                         "繁體版改過之後，tools/build_zhcn.py 的 OVERRIDES 也要跟著改。" % (rel, old))
            cn = cn.replace(old, new)

        # 簡體頁改載 Noto Serif SC（字形與字集都是簡體專用，避免 TC 字型缺字時混用後備字體）
        cn = cn.replace("Noto+Serif+TC", "Noto+Serif+SC")

        # 只有繁體版的文章，簡體版幸福誌不放它的卡片
        for tw in TW_ONLY:
            cn = re.sub(r'\s*<a href="%s"[^>]*>.*?</a>' % re.escape(tw), "", cn, flags=re.S)

        # 轉換文字。OpenCC 只動中日韓字元，class 名稱、網址、檔名都是 ASCII，不受影響。
        cn = CC.convert(cn)
        # 切換鈕上的「繁體」被轉成「繁体」是對的（給簡體讀者看），保留。

        dst = OUT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(cn, encoding="utf-8")
        n_cn += 1

    (ROOT / "sitemap.xml").write_text(sitemap(rels), encoding="utf-8")

    # robots.txt 只有網域根目錄那一份，所有專案共用，
    # 所以在這裡把各自的 sitemap 都列出來。
    lines = ["User-agent: *", "Allow: /", "", "Sitemap: %ssitemap.xml" % BASE]
    for name in SIBLINGS:
        if (ROOT / name / "sitemap.xml").exists():
            lines.append("Sitemap: %s%s/sitemap.xml" % (BASE, name))
    (ROOT / "robots.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")

    print("繁體版更新（加上 hreflang 與語言切換）：%d 頁" % n_zh)
    print("簡體版產生 zh-cn/：%d 頁" % n_cn)
    print("sitemap.xml / robots.txt 已更新")


if __name__ == "__main__":
    main()
