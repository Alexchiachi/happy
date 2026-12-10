# 雲南好物選購頁（shop/）

大道至簡品牌站底下的選購頁：「本檔預購」（有截止日）＋「常備好物」（全年可訂）。
網址 https://alexchiachi.github.io/happy/shop/ （頁面設 `noindex`，正式開賣前不讓搜尋引擎收錄）。

現況（2026-12）：本檔「冬藏・歲末好禮」收單到 2027-01-11，本檔 9 樣、常備 7 樣。實際數字以 `products.json` 為準。

## 快速上手：常見工作怎麼做

| 要做的事 | 怎麼做 |
| --- | --- |
| 改價格、規格、介紹 | 改 `products.json` → 跑 `python3 tools/build_zhcn.py` → 資料表同一列也改（見〈資料表〉） |
| 換檔期、改截止日 | 改 `products.json` 的 `season`（見下方規矩）→ 跑 `build_zhcn.py` → 資料表「檔期與付款設定」也改 |
| 上架／下架 | `active: true／false`；上線過的 `id` 不刪不改名 |
| 新增商品 | 在 `products.json` 加一筆（新 `id`）＋照片 → `make_web_images.py` → `build_zhcn.py` → `subset_fonts.py` |
| 換商品照、封面照 | 見〈素材流程〉與〈照片規則〉 |
| 改付款資訊、LINE、FB | `products.json` 的 `payment`、`contact`；`index.html` 的備用連結也要改 |
| 訂單、確認信、後台 | 在 Worker：`executive-table/worker/orders.js`，先讀 `executive-table/CLAUDE.md` |

**每次改完 `products.json` 都要跑 `python3 tools/build_zhcn.py`。** 它會一次同步：
簡體的 `shop/products.zh-cn.json`、`index.html` 裡沒有 JS 時的備用日期、品牌站 `yunnan.html`（含簡體）的「當季選物」卡片
（由它呼叫的 `tools/sync_products.py` 產生，不要手改那一段）。忘了跑，PR 上的「檢查編譯結果」（`check-generated.yml`）會變紅。

**上線**：開 PR → 合併進 `main`，三個 GitHub Actions 自動部署，一兩分鐘生效：
`pages.yml`（GitHub Pages 頁面）、`worker.yml`（訂單 Worker，重算金額用同一份 `products.json`）、
`site.yml`（daoissimple.com 新網站 Worker，會把 `shop/` 一起帶過去）。
這個環境沒有 GitHub MCP 工具，開 PR、合併、看部署都用 `gh api`（REST）。使用者常說「幫我合併」，合併後確認三個部署都成功再回報。

## 檔案

| 檔案 | 內容 |
| --- | --- |
| `products.json` | **唯一的商品表**：檔期、運費、付款資訊、聯絡方式、封面輪播、全部商品。選購頁、訂單 Worker、品牌站 `yunnan.html`（`scripts.js` 即時讀取）共用 |
| `products.zh-cn.json` | 簡體版，由 `tools/build_zhcn.py` 產生，**不要手改** |
| `index.html`、`shop.css`、`shop.js` | 頁面、樣式、購物車與送出（`ORDER_ENDPOINT` 指向 `executive-table.jianchiachi.workers.dev/api/order`） |
| `fonts/` | Noto Serif TC 子集與 `fonts.css`、`OFL.txt`，由 `tools/subset_fonts.py` 產生，**不要手改** |
| `images/` | 商品照（4:5、800×1000 JPG＋`.webp`）、封面照（3:4、900×1200 JPG＋`.avif`）、`linepay-qr.jpg` |

## 改 `products.json` 的規矩

- 商品 `id`、規格 `key` 上線後不要改（舊訂單會對不上）；不賣了就設 `"active": false`，不要刪。
- `shelf`：`season`（本檔預購，截止日後 Worker 拒收）或 `always`（常備）。卡片順序＝陣列順序。
- **截止日只寫 `season.deadline` 一處**（含 `+08:00`）：頁面上的日期文字由它推出，不寫 `deadlineText`；
  `note` 裡要放日期時寫 `{deadline}`（會換成「1 月 11 日」）。`ship` 是出貨說明，會出現在頁面與每封確認信（目前「依下單順序陸續出貨」）。
- `story` 可以換行（`\n`），頁面照樣分段。`specs` 是 `[標題, 內容]` 的清單。
- 付款：`payment.bank`、`payment.linepay`、`payment.linepayImage`（收款碼圖）、`payment.linepayUrl`（收款碼解出的手機付款連結）。
  換收款碼時用 OpenCV 的 `QRCodeDetector` 解出連結，並確認裁切後還掃得到。
- 聯絡：`contact.line`（`@617aipgs`，**不是**品牌站的 `@473nnjul`，刻意分開）、`contact.lineUrl`、`contact.facebook`。
- 封面輪播：`cover`（`img`、`alt`、`credit`）。`index.html` 寫死了第一張（不必等 JS），換第一張時要一起改。
  品牌站 `yunnan.html` 開場輪播、安寧幸福之家 `anning/stay.json` 的 `tripPhotos` 用同一組照片，**三處一起換**。
- `coverNote`：封面下方的來源說明；有 `credit` 時會自動接上作者與授權。

## 資料表與雲端硬碟（使用者只負責丟素材）

使用者**只把照片和文字放進 Google 雲端硬碟、改試算表**，不處理格式。下載、裁切、壓縮、文案、上網頁都由 Claude 做。

- 雲端資料夾「雲南好物｜網站素材」：id `1UoDZsJcAU3iO0TWBYwjK6ggwmafvKAUp`
- 試算表「雲南好物｜商品資料表」：id `1hSFt3iayqYh8-LTmup4M4bGLCZ8uiiBM2wgPPY0QaaE`
  - 分頁「商品」：一個資料夾一列。區塊（常備／本檔）、狀態（上架／不上架）是下拉選單；規格與價格一行一種（`名稱｜價格`）；
    另有介紹、產地、內容量、保存、賞味期限、給 Claude 的備註。
  - 分頁「檔期與付款設定」：檔期名稱、收單截止、出貨日、運費、匯款帳號、LINE、FB。
  - **用 Google Sheets 工具（`get_values`／`update_values`）直接讀寫儲存格**，id 不變。
    不要再用「上傳 xlsx 重建」的舊做法（會換 id）。舊版表（id `1E_Q…d4`）不要讀。
- 資料夾編號＝資料表「編號」：`00 共用`（封面、收款碼、標誌）、`01`–`06` 原常備、`11`–`23` 原本檔。
  資料夾與網頁 `id` 的對應：

  | 資料夾 | `products.json` 的 id |
  | --- | --- |
  | 02 普洱 | `puer-minis` |
  | 03 菌湯包 | `mushroom-soup` |
  | 04 羊肚菌日常包 | `morel-daily` |
  | 05 香格里拉藏香 | `tibetan-incense` |
  | 12 牛軋糖 | `nougat` |
  | 13 紅糖三味 | `brown-sugar` |
  | 14 牛肝菌拌醬 | `porcini-sauce` |
  | 16 玫瑰蛋黃酥 | `rose-egg-yolk-pastry` |
  | 17 氂牛奶玫瑰派 | `yak-rose-pie` |
  | 18 雲南白藥玫瑰花茶 | `baiyao-rose-tea` |
  | 20 天然線香 | 一款一張卡：`incense-healing`、`incense-tara`、`incense-suhe`、`incense-jiangzhen` |
  | 23 大理紮染 | `tie-dye-scarf`、`tie-dye-flower`（生命之花掛布） |
  | 下架中 | 01 `rose-tea`、06 `golden-ear`、11 `rose-cake`、15 `morel-gift`、21 `dianhong-toffee`、22 `matsutake-cookie`；舊合併卡 `natural-incense`、`tie-dye`；19 牙膏沒有上過網頁 |

- **Drive 的資料夾列表會分頁**：有 `nextPageToken` 就還有下一頁，一定翻完再說「沒有新檔案」（曾因此漏掉照片）。
  下載大檔會存成工具結果檔（JSON 的 `content` 是 base64），用 Python 解開。
- 使用者也可能丟 PDF（舊表單列印檔）：用 PyMuPDF（`pip install pymupdf`）抽文字與圖片。

使用者說「素材更新了」「資料表更新了」時：

1. 讀資料表，和 `products.json` 逐項比對，列出差異（價格、區塊、上下架、規格、介紹）。
2. 列出各資料夾的新照片（記得翻頁）並下載；HEIC 用 `pillow-heif` 轉。
3. 照〈照片規則〉挑圖裁切，照〈文案〉補文字；資料表空白的介紹由 Claude 補上，網頁與資料表用同一段文字。
4. 改 `products.json` → `make_web_images.py` → `build_zhcn.py` → `subset_fonts.py`；本機截圖檢查電腦版與手機版。
5. 回報：改了哪些商品、換了哪些照片、還缺哪些資料（例：尺寸、材質、保存方式）。

## 照片規則

- 商品照裁 **4:5**、800×1000；封面照裁 **3:4**、900×1200。JPG 品質約 80，檔名小寫英文加連字號，原檔不進倉庫。
  裁完在專案根目錄跑 `python3 tools/make_web_images.py`（商品出 `.webp`、`cover-*` 出 `.avif`），一起提交；JSON 只寫 `.jpg`。
- 挑圖：資料夾裡檔名有「封面」的優先；沒有就挑最適合直式構圖的那張。一個品項一張卡、一張照片。
- 廣告圖上燒了價格、規格條列、行銷標語的，只裁照片區域；包裝與品牌標誌本來的字（含簡體）照常保留。
- AI 生成的圖可以用（使用者 2026-09-26 決定），角落的 Gemini 浮水印在裁切時去掉，裁不掉先問。
  但 AI 圖常把包裝上的字寫錯（例：「度母香」），**有錯字的不用**，改用實拍。
- 別人拍的照片：有浮水印或來源不明，先提醒使用者授權問題。封面現在用維基共享資源的創用 CC 照片，每張帶 `credit`；
  CC BY-SA 裁切後仍是同授權，**換照片時 credit 跟著換**。
- 影片截圖常有播放、靜音圖示，裁掉。

## 文案

- 以資料表為準；資料表沒寫的事實不要自己補。語氣照品牌站：短句、具體、溫和。
- **不寫療效或營養功效**（止血、降血壓、調理某病、「滿滿花青素」等），食品、香品、中藥材都一樣。
- 使用者直接給的介紹文字照原文放（例：蘇合香丸），只做繁體與分段。

## 架構

照 `executive-table/worker/letters.js` 的做法，不新增服務：

- 頁面：GitHub Pages（`/happy/shop/`）；新網站 Worker 也帶一份（`site.yml`）。
- 訂單：Worker `/api/order` → 依 `products.json` 重算金額、檢查截止日 → D1 `orders` 表
  → Gmail 寄通知（`SHOP_NOTIFY_EMAIL`：jianchiachi@gmail.com、renachien1@gmail.com）與客人的訂單確認
  → `/admin` 的「雲南訂單」分頁（待付款 → 已付款 → 已出貨／取消，可匯出 CSV）。
- 狀態通知：改「已付款」寄款項確認信；填物流與追蹤號碼後改「已出貨」寄出貨通知（面交免填）。可取消寄信、可重寄。
- 送禮：訂購人與收件人分開，卡片內容（200 字內）、「不附價格明細」；價格與付款資訊只寄給訂購人。
- 個資：送出鈕上方有告知，完整說明在品牌站 `privacy.html#shop`（訂單資料保存五年）。
- 運費：滿 `shipping.free` 免運；未滿宅配 `home`、超商 `cvs`，面交（南投市／草屯鎮）免運。
- 同一檔、同一支電話重複下單：不自動合併，通知信與後台標出「同檔已有訂單」，人工合併寄送。
- 訂單編號：`YN` + 台北日期 + 流水號（例 `YN20261024-007`）。
- 流量統計：Cloudflare Web Analytics（不用 cookie，隱私權政策有寫）。
- 與安寧幸福之家互推：頁尾前卡片、完成畫面一行、頁尾連結；**確認信不放**（個資說明寫「不做行銷」）。
- 同一套做法的姊妹頁：`cloudshop/`（無人商店雲端小舖，Worker 是 `cloudshop.js`），見 `cloudshop/README.md`。

## 字型（改文案、商品之後）

中文字型不從 Google Fonts 載入，改用 `shop/fonts/` 的子集。改了 `shop/`、`anning/` 的文案或 `products.json`、`stay.json` 後，在專案根目錄跑：

```
python3 tools/subset_fonts.py
```

忘了跑也不會壞：子集裡沒有的字會用系統明體補上，只是字形略不同。

## 決定紀錄（依時間）

| 日期 | 決定 |
| --- | --- |
| 2026-09-24 | 選購頁上線，取代 Google 表單；訂單接 Worker；超商運費 80 |
| 2026-09-25 | 加送禮、出貨通知、個資告知、LINE／FB 聯絡；LINE Pay 收款碼上線（戶名嘉禮慕華） |
| 2026-09-26 | AI 生成的商品圖可以用（去掉浮水印） |
| 2026-09-29 | 普洱、湯包、羊肚菌日常包改列本檔；天然線香、紮染上架並拆成一個品項一張卡；生命之花是掛布 |
| 2026-10-08 | 試算表改用 Sheets 工具直接改儲存格；出貨說明改「依下單順序陸續出貨」 |
| 2026-12-03 | 換冬季檔「冬藏・歲末好禮」（收單到 2027-01-11）；封面改用維基共享資源的創用 CC 照片，舊的小紅書照片與銀杏秋景已從倉庫刪除 |
| 2026-12-10 | 羊肚菌日常包 780 → 880 |
