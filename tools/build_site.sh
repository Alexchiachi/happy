#!/usr/bin/env bash
#
# 組出要發布的網站到 _site/。
#
#   tools/build_site.sh pages        給 GitHub Pages 用，內容與搬家前完全相同
#   tools/build_site.sh cloudflare   給 Cloudflare 用，額外改寫網址並放入 _redirects
#
# 這份白名單是唯一的一份：.github/workflows/pages.yml 與之後的 Cloudflare
# 部署流程都呼叫這個腳本，不要在別處另外維護一份清單。
# 新增要公開的頁面或資料夾時，加進下面的「白名單」區段。
#
# 書稿、白皮書、內部文件、工具程式一律不上網站。
#
set -euo pipefail

MODE="${1:-}"
case "$MODE" in
  pages|cloudflare) ;;
  *)
    echo "用法：tools/build_site.sh pages|cloudflare" >&2
    exit 2
    ;;
esac

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${OUT_DIR:-$ROOT/_site}"

# Cloudflare 模式要換成的網站根網址
CLOUDFLARE_ORIGIN="${CLOUDFLARE_ORIGIN:-https://daoissimple.com/}"

cd "$ROOT"
rm -rf "$OUT"
mkdir -p "$OUT"

# ───────────────────────── 白名單 ─────────────────────────

# 大道至簡品牌站
cp .nojekyll index.html about.html journal.html yunnan.html taiwan.html \
   services.html windy-place.html executive.html cases.html connect.html privacy.html 404.html \
   robots.txt sitemap.xml styles.css scripts.js "$OUT/"
cp -r images journal zh-cn shop anning cloudshop film "$OUT/"

# Paddle 審核登記的兩頁英文法律文字（MOTHER-UPGRADE 5.6）：網址要直接回 200，不能是轉址
cp -r privacy-policy terms-of-service "$OUT/"

# 英文版（以英文書為核心的單頁，手寫，不由 build_zhcn.py 產生）
cp -r en "$OUT/"

# 幸福餐桌專欄：只發布網頁（README 記照片來源，不上網站）
mkdir "$OUT/happytable"
cp happytable/*.html "$OUT/happytable/"

# 幸福好朋友：同頻好友介紹（預覽中，內容待簡家旗與本人確認）
mkdir "$OUT/friends"
cp friends/*.html "$OUT/friends/"

# 其他對外使用中的網頁：內耗熵值檢測、課程頁舊網址、永恆之子整椎中心預約系統
cp -r inner-flow executive-table eternitychildbooking "$OUT/"
cp inner-flow.html "$OUT/"

# 年數（首頁證據區塊的「14 年」）：<span data-since="2012">…</span> 填成「今年 − 2012」，以台灣時間的年份為準。
# 原始檔裡寫的是 2026 年的值；組站時才換，所以 site.yml 每年 1 月 1 日會自動重新部署一次。
python3 - "$OUT" <<'PY'
import datetime, pathlib, re, sys
year = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).year
pat = re.compile(r'(<span data-since="(\d{4})">)\d+(</span>)')
for f in pathlib.Path(sys.argv[1]).rglob("*.html"):
    s = f.read_text(encoding="utf-8")
    if "data-since=" not in s:
        continue
    f.write_text(pat.sub(lambda m: m.group(1) + str(year - int(m.group(2))) + m.group(3), s), encoding="utf-8")
PY

# ──────────────────── Cloudflare 專屬處理 ────────────────────

if [ "$MODE" = cloudflare ]; then
  python3 "$ROOT/tools/rewrite_site_urls.py" "$OUT" --origin "$CLOUDFLARE_ORIGIN"
  cp "$ROOT/_redirects" "$OUT/_redirects"
fi

echo "已組出 $MODE 模式的網站：$OUT"
