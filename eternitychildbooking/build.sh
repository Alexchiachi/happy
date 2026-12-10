#!/usr/bin/env bash
#
# 組出預約系統要發布的檔案到 _eternitychild/，給 wrangler.jsonc 部署成
# 獨立網址 https://eternitychild.daoissimple.com/。
#
# 只放客人與中心會開的網頁和素材；說明文件（README）、Apps Script 原始碼（google/）、
# WordPress 外掛（wordpress/）、這支腳本與 wrangler.jsonc 都不上網站。
# 新增要公開的檔案時，加進下面的白名單。
#
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="${OUT_DIR:-$HERE/../_eternitychild}"

rm -rf "$OUT"
mkdir -p "$OUT/assets"

# ───────────────────────── 白名單 ─────────────────────────
cd "$HERE"
cp index.html standalone.html manual.html \
   app.js config.js i18n.js styles.css "$OUT/"
# assets/ 裡除了說明文件以外全部帶上，換成 .png、.webp 照片也不會漏
find assets -maxdepth 1 -type f ! -name '*.md' -exec cp {} "$OUT/assets/" \;

echo "已組出預約系統：$OUT"
