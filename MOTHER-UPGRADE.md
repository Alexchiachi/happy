# 母體升級說明：把品牌站升級成 daoissimple.com

給在 Alexchiachi/happy 倉庫工作的 Claude Code 與其他 AI。
目標：在**現有**品牌站上升級，讓它成為 daoissimple.com 的母體網站，取代 Bluehost 上的 WordPress。不重寫、不換技術、不換設計。

最後更新：2026-12-01　｜　主理人：簡家旗　｜　放置位置：倉庫根目錄（不在 Pages 白名單內，不會上網站）

> 這份檔案與 Google 文件「MOTHER-UPGRADE.md」是同一份標準的兩個副本，讓不同的人、不同的 AI 都讀到一樣的內容。
> 兩邊以 Google 文件為準：<https://docs.google.com/document/d/1LiMWpeURkv9ibVPb4JbR3RJUTN9WTv7bAilVnmJzRmY/edit>。
> 改了其中一份，要同步另一份，並更新上面的「最後更新」日期。

## 進度（更新於 2026-12-01）

- 階段 0 盤點：已完成。
- 階段 1 內容真實性清理（第 3 節）：已完成並發布。
- 階段 2 價格與服務頁（4.4、4.5）：已完成並發布。
- 階段 3 新頁與新段落（4.1、4.2、4.3、4.7）：已完成並發布。另新增 windy-place.html（去有風的地方，2026-10-03 發布）；cases.html 媒體報導區升級三向度與創辦人專訪引言（2026-10-03 發布）。
- 幸福誌「幸福餐桌」分類已上架 12 篇系列文章（繁簡雙版），並定下文章排版與封面標題規則（見第 8 節 2026-10-06）。
- 階段 4 觀察期：已結束（2026-10-25 記錄）。
- 階段 5 切換到 daoissimple.com（第 5 節）：**2026-11-30 正式切換完成（5.9）**，進入 5.12 的兩週觀察期（到 2026-12-14）。
- 以下是經過：
  - 2026-10-25 起做法改為 Cloudflare Workers（daoissimple-site），取代原本的 GitHub Pages 綁網域。
  - 2026-11-23 網域轉入 Cloudflare Registrar（Dadaoissimple 帳號，到期 2028-03-01）。同日第 5 節改為跨帳號轉送做法。
  - 2026-11-24：5.3b IP 修正已上線並測試通過；網域到期日與 Bluehost 續約已確認；**沒有人使用 @daoissimple.com 信箱**，Bluehost 到期不影響信件。同日 5.2、5.4、5.5 完成並合併；5.4 改為只改寫 _site/ 副本，原始檔不動。同日 workers.dev 子網域（dadaoissimple）、SITE_CLOUDFLARE_API_TOKEN、SITE_CLOUDFLARE_ACCOUNT_ID、PROXY_SECRET 設定完成，但因 Token 權限問題部署失敗。
- 5.2、5.3、5.3b、5.4、5.5、5.7 已完成；daoissimple-site 已部署到 daoissimple-site.jianchiachi.workers.dev（2026-11-24）。
- 2026-11-24 決定合併為 Jianchiachi 單一帳號，第 5 節改為 Service binding 版；網域移轉排在 2026-12-04（5.13）。
- 2026-11-30 5.13 網域提前移轉完成：daoissimple.com 在 Jianchiachi 帳號為 Active，到期 2028-03-01、自動續約開啟；DNS 與原帳號逐筆相同；webmail 正常。付款方式待簡家旗在計費頁確認；第 7 步清理待做。
- 2026-11-30 發現舊站 daoissimple.com 首頁與 /lianluowo/ 由 Bluehost 回「Not Found」；hii.hdv.mybluehost.me 仍打得開，判斷是網域轉出 Bluehost 後主機不再認得 daoissimple.com。決定不修舊站、提早切換（見第 8 節）。5.6 兩頁、舊文章暫時轉址、5.8（new.daoissimple.com）已發布，簡家旗測過 5.11 清單無誤。
- 2026-11-30 5.9 正式切換完成：
  - 切換前先調整 DNS：webmail、cpanel 由 CNAME 改為 A 50.87.170.127（代理）、ftp 改為 A（不代理）；刪除指向根網域的 MX 10；之後刪除根網域指向 Bluehost 的 A 紀錄。原狀與回退步驟見 docs/rollback.md。
  - daoissimple-site 掛上 daoissimple.com（custom domain）；executive-table 的 BRAND_SITE_URL 改為 https://daoissimple.com/。
  - www 的 CNAME 保留，以 Redirect Rule 301 到 https://daoissimple.com；Web Analytics 已加入 daoissimple.com。
  - 簡家旗在正式網址照 5.11 清單測過，全部無誤。
- 還沒做：5.12（2026-12-14 觀察期結束後，GitHub Pages 改成轉址頁）；5.6 法律頁的待確認項目；Jianchiachi 帳號計費頁的付款方式；5.13 第 7 步清理；archive/wordpress/README.md 列的 16 個舊頁面去處、16 個留在 Bluehost 的影音與 PDF（Bluehost 2027-02-26 到期前要搬走）。
- 2026-12-01 英文版第一期上線：daoissimple.com/en/，以英文書《The Architecture of Inner Flow》為核心的單頁（書、實證、作者、60 分鐘諮詢 US$1,500、五本英文書與中文書書封、寫信），作者名統一為 Chien Chia-Chi。文案正本為雲端硬碟「大道至簡 英文網頁專案」的 v4 文件。中文首頁頁尾加 English 連結；英文服務條款作者名同步。下一步：英文版內耗檢測＋AI 報告作為 Paddle 軟體產品（另開工作）。
- 2026-12-01 英文頁 About the Author 加上肖像（en-portrait）已發布。同日發布三項：英文隱私權政策與服務條款的網站網址由 hii.hdv.mybluehost.me 改為 https://daoissimple.com（5.6，其餘待確認項目仍待簡家旗回覆）；繁簡各頁導覽列在「简体／繁體」之後加 English，連到 /en/（由 tools/build_zhcn.py 統一加上）；中文隱私權政策的網站主機改為 Cloudflare（Workers），GitHub Pages 只列為舊網址主機，開頭註明 daoissimple.com，更新日期 2026-12-01。
- 2026-12-01 再發布兩項：英文法律頁生效日期 2027-01-01、付款寫明 LINE Pay 與國際幸福諮詢顧問走 Gumroad、隱私權政策補列 LINE、銀行、物流業者（5.6 剩 Gumroad 客服與台灣訂單付款問題聯絡方式兩項待確認）；英文頁諮詢段落加 Gumroad 預約連結（chiachichien.gumroad.com/l/1on1-consulting，中英文同一頁）。中文隱私權政策：深度報告改為「尚未開放購買，之後由 Paddle 處理」，Gumroad 改為國際幸福諮詢顧問的付款處理。
- 階段 6 搬 WordPress 文章（第 6 節）：尚未開始。

---

## 0. 開工前

1. 先讀倉庫既有的 CLAUDE.md、DESIGN.md、NEW-PAGE.md、AGENTS.md。它們的規則全部有效，這份檔案只補「母體升級」要做的事。
2. 外觀一律照 DESIGN.md（紙色、墨色、雲南茶色、台灣苔綠、印章、直角、無陰影）。Claude 預覽版（claude.ai 上的「大道至簡 Dao is simple」）用了靛藍色和 Noto Sans，**只參考它的內容與架構，不採用它的樣式**。
3. 三條鐵律：
   - **不編造。** 人物、引言、品項、價格、合作單位只能來自簡家旗或她確認的資料。沒有就寫「待補」並告訴她。
   - **改數字先 grep。** 數字以第 2 節「事實表」為準，改一處就搜尋全站所有出現處（含 zh-cn/）。
   - **沒說「發布」不推 main。** 改 DNS、改 Cloudflare、改 Worker 變數、刪檔，都要先得到簡家旗同意。
4. 照片與素材：
   - 原始照片的正本在 Google 雲端硬碟 My Drive 根目錄的「大道至簡｜網站素材」：<https://drive.google.com/drive/folders/1DfKWXrS68qxaeeBCULiUU8ZTfOJXQHRu>。照片按「用在哪一頁」分資料夾，不按日期分：`00_說明與索引`（規則與「照片索引表」）、`00_待整理`（先丟進來，不用分類）、`01_首頁與品牌`、`02_雲南`、`03_台灣`、`04_稻田裡的餐桌`（按年份分）、`05_服務體驗`、`06_高階顧問與書籍`、`07_幸福誌配圖`、`08_案例與認證`、`09_商品`（檔名用商品 id）、`99_封存`。
   - 網頁**不直接引用 Drive 連結**（載入慢、有流量限制、權限一改就破圖）。網站只用倉庫裡壓縮後的 AVIF／WebP，做法照 NEW-PAGE.md 與 `tools/make_web_images.py`。
   - 檔名：`區域_主題_描述_年月_序號`，英文小寫、單字之間用連字號，例如 `yunnan_tea_puer-minis_202609_01.jpg`。原檔留原尺寸；封面直圖目標 900×1200，橫圖長邊至少 2400 像素。
   - 每張照片在「照片索引表」記一列：檔名、預定用在哪一頁、alt 文字、攝影者或來源、授權狀態、有無真人入鏡與本人是否同意、狀態（待用、已上線、封存）。
   - 三條規則（與「不編造」同一個精神）：網路來源的照片授權確認前不上網站；有真人入鏡的照片要有本人同意；不用 AI 生成的圖假裝是現場照片。
   - 家人、學生等私人照片不放進這個資料夾；書稿與內部文件的圖放私人倉庫 `happychiachi`。
   - 流程：簡家旗把照片丟進 `00_待整理` 並告知；AI 分類歸檔、改檔名、填索引表、下載並轉成網頁格式、寫 alt、放進頁面，最後回報用到哪幾張，並把索引表狀態改為「已上線」。
   - 規則簡版（給放照片的人看）：Drive 的「照片命名與使用規則」文件。

## 1. 母體是什麼

- 網域：daoissimple.com。使命：讓全世界認識「大道至簡」，從台灣與雲南出發。
- 母體負責身份與信任，再把人送到對的地方：雲南與台灣的好物、服務體驗、高階顧問。
- 市場分兩塊：台灣＋全世界走 daoissimple.com；大陸另建入口（網域與小程序主體待定，這份檔案不處理）。
- 幸福對話智能體研發中，不放入口，只在關於頁與頁尾標「研發中」。

## 2. 事實表（唯一來源）

| 項目 | 值 | 備註 |
| --- | --- | --- |
| 稻田裡的餐桌創辦 | 2012 年 | |
| 經營年數 | 14 年 | |
| 餐桌場次 | 200+ 場（台灣、香港與中國大陸（河北、四川、雲南、河南、湖南）） | |
| SROI | 4.4（評估 2013–2016，2017 年 6 月定稿，報告 130 頁） | 亞洲第一家通過英國 SVI 認證的農業社會企業 |
| 「我用二十年的時間」 | 保留原句 | 自 2003 年出社會起算 |
| 幸福諮詢顧問 | NT$50,000 起（一次 60 分鐘）；國際 US$1,500 | NT$50,000 是最低消費；2026-10-13 起全站與 daoissimple 品牌站統一為一次 60 分鐘 |
| 高階顧問第一階（系統破局） | NT$50,000，一次 60 分鐘 | 原本 NT$26,400；2026-10-02 改為 NT$50,000；2026-10-13 由 90 分鐘統一為 60 分鐘 |
| 高階顧問第二階、旗艦 | NT$144,000、NT$504,000 | |
| 餐桌、沙龍、去有風的地方、選物定制 | NT$500,000 起 | |
| 幸福餐桌課程第一階段（線上一小時，單獨參加） | 每人 NT$50,000，可全額折抵全程費用 | 2026-10-04 由 NT$15,000 調整，折抵不變；課程頁 executive-table/ 與信件已改（合併部署後生效） |
| 幸福餐桌 IP 授權 | NT$1,000,000 起 | 新增，已上線 |
| 全年企業幸福顧問 | NT$5,000,000 起，至少一年 | 新增，已上線 |
| 台灣選物免運 | 滿 NT$3,000，適用全部選物 | 與 shop/products.json 一致 |
| 對外 Email | <dadaoissimple@gmail.com> | 之後可能改 <hello@daoissimple.com> |
| LINE | 品牌站 @473nnjul；shop/、anning/ 用 @617aipgs | 刻意分開，不要統一 |

雲南好物的品項與價格**只以 shop/products.json 為準**。舊 WordPress 香品頁的價格（降真香 NT$880 等）已過時，不要再用。

## 3. 內容真實性清理（第一件事，已完成）

yunnan.html 與 taiwan.html 的「當季選物」與「做事的人」大多是虛構的，上線前必須處理：

| 頁面 | 虛構內容 | 處理 |
| --- | --- | --- |
| yunnan.html | 當季選物七項中，只有「四大山頭 mini 七子餅」在 shop/products.json 有同款同價；其餘（易武古樹春茶餅、老段家陳年普洱、雞樅菌油、德宏咖啡、板藍根扎染方巾 NT$1,580、鶴慶銀茶杯）為虛構或價格不符 | 整份清單改為列出 shop/products.json 的真實品項（名稱、規格、價格），並連到 shop/ 選購 |
| yunnan.html | 段普明先生、下關老段家 | 整段移除；之後由簡家旗提供真實職人再補 |
| taiwan.html | 六項當季選物（七股海鹽、坪林包種、苗栗陶杯、埔里砧板、三星青蔥、玉里越光米） | 移除清單，改一句「台灣選物整理中，想預訂請來信」，連到 connect.html |
| taiwan.html | 江漢錡先生 | **真實人物，2026-10-03 起撤下**（第一場餐桌後已無合作）。人物區塊、引言與幸福誌〈宜蘭三星，一片不忍離開的稻田〉皆已移除，內容與是否重新上線由簡家旗之後決定；原文留在 git 歷史（撤下前的提交）可還原 |
| taiwan.html 主題段 | 「花蓮的稻、台南的鹽、坪林的茶、南投的木工、苗栗的窯」 | 改成不指名產地的寫法，例如「田裡的稻、海邊的鹽、山上的茶、職人手裡的木與窯」 |

完成後 grep 確認這些名字已不在任何頁面（含 zh-cn/）：段普明、老段家、寸氏、林師傅、七股、坪林、玉里、德宏。

狀態：已完成並於 2026-10-02 發布。上述名字已從全站清除（含 zh-cn/）。額外處理：幸福誌的玉里稻米、台南鹽田、大理茶倉三篇已下架，不改寫；其餘四篇文末的選物連結改為不指名品項。江漢錡先生的人物區塊、引言與相關文章已於 2026-10-03 撤下（見決定紀錄）。

## 4. 第一階段：在現有網址上升級內容

網址仍是 alexchiachi.github.io/happy/，不動網域。每一項做完都跑既有流程：簡體同步、字型子集（新增字時）、資產版本更新，見 NEW-PAGE.md。

### 4.1 首頁 index.html（已完成）

- 保留現有結構：主標、引言、三扇門（雲南、台灣、幸福誌）、兩地的呼吸、把幸福做成一件事。
- 在「把幸福做成一件事」之後新增「用證據說話」：三個數字（4.4、200+、14 年）各配一行說明，連到新頁 cases.html。
- 在服務區塊下方加一行：給創辦人與高階主管的一對一陪伴，請見高階顧問。

### 4.2 新頁 cases.html（案例與認證）（已完成）

- 內容取自 daoissimple.com/anli-yu-renzheng/（現行 WordPress）與公開查證資料。結構：
  1. SROI 4.4 大字區塊，一句話解釋「每投入 1 元新台幣，創造 4.4 元社會價值」。
  2. 四種證據：稻田裡的餐桌（含香港薄扶林村）、媒體與講學（湖南衛視《鄉村合夥人》、長江商學院 EMBA、暨南大學育成導師、社企流）、企業與地方合作（Google、台積電、花旗、華碩、台大實驗林）、C 端的幸福是 B 端的證據。
  3. 認證與查證：SROI 報告（幸福果食委託、PwC 台灣 CSR 委員會支持，附 130 頁 PDF 下載）、台灣社會價值學會列表。（教育部青年發展署課程說明、2017 年 7 月公開演講紀錄兩項，簡家旗 2026-12-02 決定拿掉）
  4. 媒體報導（#press）：依紙本掃描與權威專題分三向度（商業財經與模式創新、風土料理美學生活、社會創新獲獎肯定），收錄蘋果日報財經頭版、財訊、數位時代、社企流、商周 alive、遠見、壹週刊、旅人誌、香港飲食男女、看雜誌等，並置頂簡家旗創辦人引言。
  5. 合作單位：企業合作（Google、台積電、花旗銀行、華碩）、學術與策展（國立臺灣大學實驗林、國立暨南國際大學、香港薄扶林村）、媒體與學術交流（湖南衛視、長江商學院）。
- 加進 .github/workflows/pages.yml 白名單、sitemap.xml、簡體版。
- 頁尾與關於頁加連結。

### 4.3 關於 about.html（已完成）

保留現有的宣言、道情物、我們不做的事、主理人。新增兩段（文字取自 daoissimple.com/guanyuzhenshidewo/）：

- **三個轉彎**：2008 一個銀行家的離開；2012 一張擺在稻田裡的餐桌；2026 把幸福做成一個系統（提到幸福對話智能體研發中）。
- **生命線 1976–2026**：1976 生於十分；1983 遷居南投水里；2003 畢業於國立臺灣大學；2008 金融海嘯；2011 四川安曲查理寺；2012 創辦稻田裡的餐桌；2015 香港薄扶林村策展；2017 通過英國 SVI 協會 SROI 認證、成都鄉村振興顧問；2018 友成基金會獵鷹加速器第一期；2019 湖南衛視《鄉村合夥人》；2022 葡萄園裡的幸福課；2023 雲南大理「去有風的地方」；2024 幸福行為藝術家・出租大叔；2026 幸福 AI 智能體公司啟動。

### 4.4 高階顧問 executive.html（已完成）

- 第一階「系統破局」價格改為 NT$50,000。
- 新增「企業方案」區塊：全年企業幸福顧問（NT$5,000,000 起，至少一年）、幸福餐桌 IP 授權（NT$1,000,000 起）。
- 加聲明：本服務不是心理治療、醫療或財務規劃。
- 注意：executive-table/（幸福餐桌高階主管三階段課程，Worker 網站）是另一個產品，不要混改。

### 4.5 服務體驗 services.html（已完成，預約連結待換）

- 「去有風的地方」章節加「深入介紹」連結，指向 windy-place.html（2026-10-03 新增）。
- 其餘四個體驗（稻田裡的餐桌、創業者幸福共創沙龍、選物顧問、幸福諮詢顧問）各加封面照片，取自雲端硬碟「幸福餐桌照片」（2026-10-03）；電視台劇照與來源不明的照片不用；照片避開清楚入鏡的人物（遠景小人影可以），並壓縮成 AVIF／JPG（長邊 1280）。

- 「幸福諮詢顧問」加上國際價 US$1,500 與預約連結（目前連 daoissimple.com/consulting/，搬家後改連新的英文顧問頁）。
- 加同一句聲明。

### 4.6 雲南 yunnan.html（已完成）

- 依第 3 節換成真實品項。五主題「茶菌香染器」照舊；若 shop/products.json 有「餅、甜、花」類，可在選物清單中照實呈現，不必塞進五主題。

### 4.7 頁尾（全站）（已完成）

- 加「案例與認證」連結。
- 加一行「幸福對話智能體研發中」。

## 5. 第二階段：網站搬到 daoissimple.com（Cloudflare）

決定：網站由 Cloudflare Workers 提供，原始碼留在 GitHub。GitHub Pages 在切換完成前照常運作。

每一步做完先停下，等簡家旗確認再做下一步。會動到網域或 DNS 的步驟（5.0、5.8、5.9、5.10）必須由她本人在場同意。

### 5.0 單一帳號：網域併入 Jianchiachi 帳號（2026-11-24 決定）

所有東西放在同一個 Cloudflare 帳號：Jianchiachi@gmail.com（帳號 ID d7c0634ee5825ea8844019177d108e2f）。裡面已有 executive-table Worker、D1、後台與 Access 設定。

daoissimple.com 目前在 Dadaoissimple@gmail.com 帳號（230a6d184640b74e6c2e1cc19530126e），2026-11-23 由 Cloudflare Registrar 註冊，到期 2028-03-01。用 Cloudflare 的「帳號間移轉網域」併過來，最早 2026-12-04 可做（網域需在原帳號滿 10 天），步驟見 5.13。

原因：簡家旗平常用 jianchiachi@gmail.com 登入，在 Dadaoissimple 帳號只有網域層級的成員身分，建不出能建立 Worker 的 Token（2026-11-24 部署失敗：No access to the specified resource）。分成兩個帳號也迫使表單走公開網址轉送、另設密鑰與 IP 修正。合併後這些都不需要。

網域移轉完成前：網站 Worker 可以先部署到 jianchiachi.workers.dev 預覽，但不設 routes、不掛 daoissimple.com。

### 5.1 目標架構

```
瀏覽器 → daoissimple.com
          │
   daoissimple-site（Jianchiachi 帳號，靜態資源 _site/）
          ├─ /api/*（/api/admin/* 除外）、/photos/* → Service binding → executive-table（同帳號）
          └─ 其他路徑 → 靜態頁面；舊 WordPress 網址由 _site/_redirects 做 301
```

Service binding 直接把原始請求交給 executive-table，訪客的 CF-Connecting-IP 與 Origin 都原封不動，限流與來源檢查照常運作。後台暫時照舊從 https://executive-table.jianchiachi.workers.dev/admin 登入；要不要搬到 daoissimple.com/admin，切換穩定後再決定。

### 5.2 組站腳本（已完成 2026-11-24）

tools/build_site.sh 收一個參數：pages 產出給 GitHub Pages 的 _site/（與原本 diff -r 無差異）；cloudflare 另做 5.4 的網址改寫並複製 _redirects。pages.yml 已改為呼叫它，_site/ 已加進 .gitignore。

### 5.3 網站 Worker

site/wrangler.jsonc（不要改根目錄那份，那是 executive-table 的）：

```
{
  "$schema": "../node_modules/wrangler/config-schema.json",
  "name": "daoissimple-site",
  "main": "./worker.js",
  "compatibility_date": "2026-09-01",
  "assets": {
    "directory": "../_site",
    "binding": "ASSETS",
    "not_found_handling": "404-page",
    "html_handling": "auto-trailing-slash",
    "run_worker_first": ["/api/*", "/photos/*"]
  },
  "services": [{ "binding": "API", "service": "executive-table" }],
  "workers_dev": true,
  "preview_urls": true,
  "observability": { "enabled": true }
}
```

site/worker.js：

```
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    if (p.startsWith('/api/admin/')) return new Response('Not found', { status: 404 });
    if (p.startsWith('/api/') || p.startsWith('/photos/')) return env.API.fetch(request);
    const res = await env.ASSETS.fetch(request);
    if (url.hostname.endsWith('.workers.dev')) {
      const r = new Response(res.body, res);
      r.headers.set('X-Robots-Tag', 'noindex');
      return r;
    }
    return res;
  },
};
```

不需要 API_ORIGIN、PROXY_SECRET。workers.dev 上的頁面加 noindex，避免預覽站被搜尋引擎收錄。

### 5.3b executive-table 的 IP 修正（已上線 2026-11-24）

executive-table 的七個表單端點改用 clientIp(request, env)：帶正確 X-Proxy-Secret 時採信 X-Client-IP，否則用 CF-Connecting-IP。改走 Service binding 後不會再帶密鑰，行為等同原本。程式碼保留無害；PROXY_SECRET 在 5.13 清理時刪除。

### 5.4 網址改成根路徑（已完成 2026-11-24）

原始檔不動，只在 cloudflare 模式改寫 _site/ 裡的副本：https://alexchiachi.github.io/happy/ 換成 https://daoissimple.com/，屬性值開頭的 /happy/ 換成 /。簡體轉換與 sitemap 工具讀 SITE_ORIGIN，預設維持 github.io。

（2026-12-01 確認已完成：tools/rewrite_site_urls.py 規則 3 已去掉 .html。）原交代（2026-11-24）：cloudflare 模式下，站內連結、canonical、hreflang、og:url、sitemap.xml 的 .html 去掉，每頁 canonical 與 sitemap 網址都要直接回 200、不經轉址；eternitychildbooking/manual.html 與 inner-flow/index.html 兩處顯示用的舊網址一併改寫。

### 5.5 舊 WordPress 網址轉址（已完成 2026-11-24）

_redirects 只在 cloudflare 模式複製進 _site/：

```
/guanyuzhenshidewo/   /about                 301
/anli-yu-renzheng/    /cases                 301
/lianluowo/           /connect               301
/xingfufuwu/          /services              301
/consulting/          /services#consulting   301
/zuopinji/            /about                 301
/about-us/            /about                 301
/yunnandexiangqi/     /shop/                 301
/blog/                /journal               301
```

/consulting/ 那條於 2026-11-24 決定導到 services.html 的 id="consulting"；若尚未加入，與 5.4 待補一起做。頁面去向表上「待查」的 8 個頁面先不加。

2026-11-30 補充：實測不帶結尾斜線的舊網址（例如 /lianluowo）會 404，所以每條都加上不帶斜線的寫法。舊 WordPress 文章 96 篇先一律 302 暫時轉到 /journal；75 個中文舊網址 301 到現在的拼音網址（來源 archive/wordpress/）。共 360 條。archive/wordpress/README.md 列的其他 16 個舊頁面還沒有去處，待決定。

### 5.6 Paddle 審核過的網址（2026-11-30 完成初稿，待簡家旗逐段確認）

/privacy-policy/ 與 /terms-of-service/ 必須回應 200，不能是轉址。以 WordPress 現行原文為底建立兩頁，只改付款說明（台灣轉帳、貨到付款、LINE；國際 Gumroad；軟體訂閱 Paddle）；原文沒寫的不補，疑問用 HTML 註解標出，由簡家旗逐段確認。需用「happy（大道至簡網站）」環境才讀得到原文。

2026-11-30：原文改從 archive/wordpress/pages/ 取得。簡家旗決定保留英文原文，兩頁不做簡體版（tools/build_zhcn.py 的 TW_ONLY）。待確認處用 `<!-- 待簡家旗確認：… -->` 標在 privacy-policy/index.html 與 terms-of-service/index.html 裡。

### 5.7 自動部署與預覽網址

.github/workflows/site.yml，部署到 Jianchiachi 帳號：

- 推到 main：tools/build_site.sh cloudflare，再 npx wrangler deploy --config site/wrangler.jsonc。
- 推到其他分支：組站後 npx wrangler versions upload --config site/wrangler.jsonc --preview-alias <別名>。預覽網址 <別名>-daoissimple-site.jianchiachi.workers.dev。
- Token：先沿用 worker.yml 部署 executive-table 的那組 Secrets（同帳號）。若權限不足（例如不能建立新 Worker），由簡家旗在 Jianchiachi 帳號用「Edit Cloudflare Workers」範本另建一把，帳戶資源選 Jianchiachi 帳號。
- 預覽網址上的表單會被 executive-table 的來源檢查擋下，屬正常；表單在 5.8 的 new.daoissimple.com 測。

### 5.8 先用 new.daoissimple.com 實測（2026-11-30 完成）

1. 根目錄 wrangler.jsonc 的 ALLOWED_ORIGINS 加入 https://daoissimple.com,https://new.daoissimple.com，保留 github.io，由 worker.yml 部署 executive-table。
2. site/wrangler.jsonc 加上 "routes": [{ "pattern": "new.daoissimple.com", "custom_domain": true }]，部署後 Cloudflare 自動建立 DNS 紀錄與憑證。
3. 簡家旗在手機與電腦逐項測試（5.11 清單），另外連續送出 6 次測試來信，確認不會被限流擋下。

### 5.9 正式切換（簡家旗在場）（2026-11-30 完成）

1. 在 Jianchiachi 帳號的 DNS 記下 daoissimple.com 與 www 目前指向 Bluehost 的紀錄（類型、內容、代理狀態），寫進 docs/rollback.md。
2. 選離峰時段刪除這兩筆紀錄。只刪這兩筆，其他紀錄不動。
3. 在 site/wrangler.jsonc 的 routes 加入 daoissimple.com（custom_domain），部署。
4. www.daoissimple.com：新增一筆代理中的 DNS 紀錄，再用 Redirect Rules 把 www 301 到 https://daoissimple.com，保留路徑。
5. 根目錄 wrangler.jsonc 的 BRAND_SITE_URL 改成 https://daoissimple.com/，部署 executive-table。
6. 在 Cloudflare Web Analytics 加入 daoissimple.com。

2026-11-30 實際做法與上面的差異：第 2 步只刪根網域的 A 紀錄，www 的 CNAME 保留（第 4 步直接加 Redirect Rule，www 沒有空窗）；刪之前先把 CNAME 指向根網域的 webmail、cpanel、ftp 改成直接指向 Bluehost 的 A 紀錄，並刪掉指向根網域的 MX 10，否則切換後 webmail 打不開、信件可能收不到。紀錄的原狀在 docs/rollback.md。

### 5.10 回退方法

1. 從 site/wrangler.jsonc 移除 daoissimple.com 的 route，重新部署（或在 Worker 設定移除自訂網域）。
2. 依 docs/rollback.md 重建指向 Bluehost 的兩筆 DNS 紀錄。

Bluehost 保留到 2027-02-26，這段期間隨時可以回退。

### 5.11 切換檢查清單

- 首頁、雲南、台灣、幸福誌、服務體驗、高階顧問、關於、案例與認證、連繫，各開一次。
- 連繫表單送出 → 後台看得到來信（後台照舊從 executive-table.jianchiachi.workers.dev/admin 登入）。
- shop/ 下一張測試訂單 → 收到通知信 → 後台取消該單。
- anning/ 送一筆測試預約 → 後台取消。
- 簡體版各頁可開。
- /privacy-policy/、/terms-of-service/ 回應 200。
- _redirects 每一條舊網址都 301 到正確頁面；canonical 與 sitemap 網址直接回 200。
- http:// 自動轉 https://；www 轉到不帶 www。
- 手機 390px 寬不橫向捲動。

### 5.12 切換後的 GitHub Pages

觀察兩週無誤後，把 pages.yml 改成只發布一組轉址頁：每個舊頁面一個小檔，含 canonical 指向 daoissimple.com 同路徑，並立即導向。倉庫仍是唯一原始碼。

### 5.13 網域移轉到 Jianchiachi 帳號（簡家旗操作，2026-11-30 提前完成）

1. Dadaoissimple 帳號：daoissimple.com → DNS → 記錄 → 匯出，存下檔案；確認 DNSSEC 是關閉的。
2. Dadaoissimple 帳號：網域註冊 → 管理網域 → daoissimple.com，確認註冊人信箱已驗證、沒有鎖定或待處理的狀態。
3. Jianchiachi 帳號：新增網站 daoissimple.com（免費方案），匯入第 1 步的檔案，逐筆核對指向 Bluehost 的紀錄與代理狀態。
4. Dadaoissimple 帳號：管理網域 → daoissimple.com → 設定（Configuration）→ 移轉到其他帳號，填 d7c0634ee5825ea8844019177d108e2f。
5. jianchiachi@gmail.com 會收到通知信。登入 Jianchiachi 帳號 → 網域註冊 → 管理網域，頁面上方會出現待處理提示，點「View Actions」→ 接受。5 天內未處理會自動取消。
6. 完成後確認：Jianchiachi 帳號裡 daoissimple.com 為 Active、舊站打得開、網域到期日 2028-03-01、自動續約開啟、付款方式已設。移轉後 30 天內不能轉到其他註冊商。
7. 清理：刪除 Dadaoissimple 帳號的 rough-dust-704e Token；刪除 GitHub Secrets 的 SITE_CLOUDFLARE_API_TOKEN、SITE_CLOUDFLARE_ACCOUNT_ID、PROXY_SECRET；刪除 executive-table 的 PROXY_SECRET。

## 6. 第三階段：搬 WordPress 文章到幸福誌

- 約 95 篇，來源是 WordPress 匯出 XML 與 wp-content/uploads。
- 每篇放在**與舊網址相同的路徑**（例如 /daliyougecunzigailesancimingzi/），就不需要轉址。格式照 journal/ 現有文章。
- 佛法與占卜類保留，收在「札記」分類，不出現在首頁。
- 圖片照 NEW-PAGE.md 轉成 AVIF／WebP。首頁兩支 .mov（約 79MB、66MB）不搬原檔，壓成 mp4 或放 Cloudflare Stream。

## 7. 關鍵日期

| 日期 | 事件 |
| --- | --- |
| 2026 年 10 月 | 第一階段內容升級；網域轉到 Cloudflare Registrar；階段 0–3 已於 2026-10-02 發布 |
| 2026 年 12 月中（目標） | 第二階段切換到 daoissimple.com |
| 2027-02-26 | Bluehost 到期，不續約 |
| 2027-03-01 | 原到期日；網域已於 2026-11-23 轉入 Cloudflare，新到期日 2028-03-01 |

## 8. 決定紀錄

| 日期 | 決定 |
| --- | --- |
| 2026-10-02 | 母體網域 daoissimple.com；資訊架構沿用現有品牌站 |
| 2026-10-02 | 高階顧問第一階改 NT$50,000 |
| 2026-10-02 | 新增 IP 授權 NT$1,000,000 起、全年企業顧問 NT$5,000,000 起，放高階顧問頁 |
| 2026-10-02 | 品牌站雲南、台灣頁的選物與職人除江漢錡外為虛構，須移除或換成真實品項 |
| 2026-10-02 | 江漢錡先生產地為宜蘭三星 |
| 2026-10-02 | 香品不另開頁，併在雲南／shop/ |
| 2026-10-02 | 台灣滿 NT$3,000 免運，適用全部選物 |
| 2026-10-02 | 對外 Email 暫用 <dadaoissimple@gmail.com> |
| 2026-10-02 | 佛法與占卜文章保留在母體 |
| 2026-10-02 | 幸福誌的玉里稻米、台南鹽田、大理茶倉三篇下架，不改寫；其餘四篇不抽查人物與引言 |
| 2026-10-02 | 簡體版新價格：第一階 RMB 15,000；全年企業幸福顧問 RMB 1,500,000 起；幸福餐桌 IP 授權 RMB 300,000 起（企業方案照 0.3 換算，簡家旗已同意） |
| 2026-10-02 | 企業方案卡片文字維持精簡，先不補充細節 |
| 2026-10-02 | 案例頁補齊四種證據與官方查證連結（SROI 報告、學會列表、青發署、SayIt）；關於頁補齊三個轉彎內文（取自原站 guanyuzhenshidewo/） |
| 2026-10-02 | 經網路查證與簡家旗同意，於案例頁補入真實合作單位（Google、台積電、花旗、華碩企業培訓；台大實驗林產學合作；暨南大學育成業師；香港薄扶林村策展） |
| 2026-10-02 | 照片素材庫建在 Google 雲端硬碟根目錄「大道至簡｜網站素材」，規則寫入第 0 節第 4 點 |
| 2026-10-03 | 新增「去有風的地方」深入介紹頁 windy-place.html（九日行程，內容取自簡家旗提供的原文）；頁面照片一律取自網路，頁面放版權宣告（權利人來信即下架），沿用雲南頁的寫法；不使用影視劇照與肖像類照片 |
| 2026-10-03 | 簡體頁字型：zh-cn 頁改載 Noto Serif SC（`build_zhcn.py` 換字型網址；`styles.css` 的 `:root:lang(zh-Hans)` 覆寫字型變數），不再用 TC 字型顯示簡體字。Google Fonts 以 unicode-range 切片，下載量不變。已合併到 main（連同服務體驗 3 張高清封面） |
| 2026-10-03 | 簡體頁排版微調：關閉 `palt`（全角標點不再被擠成靠左的窄標點）、`line-break: strict`、內文 18px／行高 1.9、標題字距減半、`text-wrap: pretty／balance`；標題字重維持原樣。僅作用於 `:root:lang(zh-Hans)`，繁體頁與下載量不變。已合併到 main |
| 2026-10-03 | 江漢錡先生只合作過第一場餐桌、之後沒有合作：撤下台灣頁人物區塊與引言、幸福誌〈宜蘭三星，一片不忍離開的稻田〉（含簡體版、sitemap）。內容與是否重新上線由簡家旗之後決定，原文留在 git 歷史。已合併到 main |
| 2026-10-03 | 案例頁新增「媒體報導」區（#press）：只列「媒體、刊期、標題、頁碼」，不放內文與掃描圖（版權）。來源是雲端硬碟「稻田裡的餐桌 媒體與雜誌報導」資料夾的紙本掃描，刊名與日期以掃描頁面本身為準：看雜誌第 124 期（2012.10.25）、財訊雙週刊（2012.11.22）、遠見（2013.04）、壹週刊（2013.05.30）、LOHAS（2015.01）；O'LIVING 與蘋果日報財經版「田庄」查不到日期，只列刊名與標題。其餘約 10 篇（TRAVELER Luxe、Travel Weekly、alive、CoolBiz、壹週刊 2013.1.17 等）網路與掃描都無法確認刊期，先不放。舊報導中的場次與人數是當年數字，不可當現況引用。已合併到 main |
| 2026-10-03 | 案例頁「媒體報導」區（#press）權威升級：經雲端硬碟 24 份紙本掃描與全網查證，補齊原未確認刊期，擴充為三向度結構化展現（01 商業財經與模式創新、02 風土料理美學生活、03 社會創新獲獎肯定）。重點納入《蘋果日報》2014.04.02 財經 B08 頭版全版專題（特寫專欄【意外合夥人】簡家旗）、《數位時代》STARTUP 專訪、《財訊雙週刊》第 412 期、《社企流》商業模式翻轉、《商業周刊》alive 190 期、香港《飲食男女》119 期等；置頂簡家旗核心名言（「以前投資的是股票，現在投資的是生命...」）；樣式寫入 styles.css，繁簡全站同步並發布至 main (03b0aea) |
| 2026-10-03 | 標題與引言去標點：h1、h2、引言裡的逗號、頓號、冒號改成一格留白（`<i class="gap">`），句號刪除，引言每句一行；全站 80 處（含 journal/ 文章標題與簡體版）。規則寫入 DESIGN.md「字體／原則」。內文、卡片小標題、title／meta 不動。已合併到 main |
| 2026-10-04 | 餐桌場次的地區統一為「台灣、香港與中國大陸（河北、四川、雲南、河南、湖南）」，取代「台灣、雲南、貴州、香港」與「兩岸三地」；已同步 index、about、cases、services、executive、windy-place、executive-table 及簡體版 |
| 2026-10-04 | 新增「幸福餐桌」專欄規劃（`table/`），專欄文字去「我」與「我們」，引言「幸福餐桌不只是一頓飯，而是幸福能量的啟動」；草稿在根目錄 TABLE-IDEA-DRAFT.md |
| 2026-10-04 | 案例頁「企業與地方合作」移除「貴州文旅節慶」（只是參加貴州文旅大賽，不是合作項目），繁簡同步 |
| 2026-10-04 | 幸福餐桌專欄理念定稿方向：「稻田裡的餐桌是一棵樹，幸福餐桌是一片森林」；稻田裡的餐桌名稱保留；引言署名簡家旗；放「不貼標籤」；專欄文字去「我」與「我們」 |
| 2026-10-04 | 新增幸福餐桌專欄 happytable/index.html（理念、首批 9 張相片、做法、原則、證據、入口），導覽列與頁尾全站加「幸福餐桌」，Pages 白名單加 happytable/*.html，簡體版同步；照片取自雲端硬碟 04_稻田裡的餐桌／作品，來源與 alt 記在 happytable/README.md；地點與年月待補 |
| 2026-10-04 | 幸福餐桌課程第一階段單獨參加（線上一小時）每人 NT$15,000 調整為 NT$50,000，**仍可全額折抵全程費用**；課程頁、JSON-LD、試算器折抵金額、FAQ、三封確認信與簡體版同步，需合併後由 GitHub Actions 部署 Worker 才會改信件 |
| 2026-10-04 | 短說明段落排版規則：兩三句的短說明一句一段、長句在逗號處斷行、不斷在詞中間，文字不動只改排版（`.s`、`tools/format_short_text.py`）；已套用首頁、關於、雲南、台灣、服務體驗、高階顧問、連繫、去有風的地方、幸福誌卡片、頁尾共 77 段；規則寫入 DESIGN.md、NEW-PAGE.md、CLAUDE.md、AGENTS.md／GEMINI.md |
| 2026-10-05 | 幸福誌新增「幸福餐桌」分類篩選：journal.html 加篩選鈕，`journal.html#幸福餐桌` 直接篩到該分類（scripts.js 讀網址 hash），沒有文章時顯示「文章整理中，之後陸續放進來」；專欄首頁「文章」入口連到這裡；現有 18 篇文章都沒有改分類，等簡家旗指定或搬 WordPress 文章時再歸 |
| 2026-10-06 | 幸福誌「幸福餐桌」分類上架 12 篇「餐桌種回土地」系列：宜賓、元陽、普洱、蒙自、去有風的地方、昆明、西雙版納、香格里拉、建水、宣威、騰衝、雲南系列回顧。來源是雲端硬碟「餐桌種回土地」資料夾的台灣版稿，去「我」與「我們」，拿掉結尾的留言與關注句（保留反思式提問與小練習），金句單獨標出；插圖轉 AVIF／JPG 並重寫 alt；封面用作品資料夾的現場照片，隨機分配，不用有清楚人臉的。簡體版照常自動產生，**不擋**（簡家旗決定：這個網頁主要給台灣與大陸以外的讀者，大陸另有專屬網頁或小程序），`tools/build_zhcn.py` 的 `TW_ONLY` 預設為空。 |
| 2026-10-06 | 系列稿的事實修正（簡家旗確認）：騰衝改寫為「米與石磨」（餌絲是米做的，舊稿說「石頭磨的」與事實不符）；普洱依景邁山古茶林史實改為樹是人種下的、林下茶，標題與開場改為「爺爺種下的茶樹、孫子採下」，拿掉「四十年」「1960 年種、2000 年採」與「根往上長」；蒙自刪去未經查證的「過橋」名稱由來與提到騰衝篇的比較；回顧篇同步改成一致說法，並把「八篇每篇都有誠實一節」改為七篇（元陽沒有）。**待簡家旗把關**：建水汽鍋與烤豆腐的細節、宣威「頭八個月不能吃」的說法，尚未查到出處。 |
| 2026-10-06 | 文章內文排版規則定案（`DESIGN.md`「文章內文：短中長的節奏」）：段落短、中、長交錯，不連續三段以上同一種長度，每篇 3 至 6 句金句用引言樣式單獨成行，重點用粗體，結尾用短句收。元陽、普洱、蒙自與雲南系列六篇都比照宜賓篇重排，文字不動。 |
| 2026-10-06 | 封面標題三項規則（`DESIGN.md`、`journal/_template.html`）：一、壓在照片上的標題用較深的暗罩，標題區最亮處對比要在 4.5:1 以上（全站量過，最差 4.83:1）；二、標題平常白色，滑鼠移上、手指按住或鍵盤聚焦時變亮金色 `#F2D27A`（簡家旗決定），整站共用；三、標題字級依封面寬度自動縮，不折出單獨一個字，每個標題帶 `--n`，新增文章後執行 `python3 tools/set_title_fit.py --write` 再跑 `tools/build_zhcn.py`。 |
| 2026-10-25 | 第 5 節改為 Cloudflare 做法：網站由 Cloudflare Workers（daoissimple-site）提供，原始碼留在 GitHub；表單與後台經 Service binding 轉給 executive-table，同網域；舊 WordPress 網址用 _redirects 做 301；分支推送產生預覽網址。取代原本的 GitHub Pages 綁網域。觀察期結束。 |
| 2026-11-23 | 網域已轉入 Cloudflare Registrar（Dadaoissimple 帳號，到期 2028-03-01）；第 5 節改為跨帳號：網站 Worker 建在 Dadaoissimple 帳號，/api 等用 fetch 轉送到 executive-table（Jianchiachi 帳號），executive-table 加 X-Proxy-Secret／X-Client-IP 的 IP 修正（5.3b）；後台不經轉送，照舊用 workers.dev 網址；切換目標改為 12 月中。 |
| 2026-11-24 | 合併為單一帳號：daoissimple.com 用帳號間移轉併入 Jianchiachi 帳號（2026-12-04 起可做，見 5.13）；網站 Worker 建在 Jianchiachi 帳號，改用 Service binding 呼叫 executive-table，取消公開網址轉送與 PROXY_SECRET。原因：Dadaoissimple 帳號建不出可建立 Worker 的 Token，部署失敗；兩個帳號也讓架構多一層補丁。 |
| 2026-11-30 | 舊站已失效（Bluehost 回 Not Found，hii.hdv.mybluehost.me 仍打得開），決定提早切換，不修舊站。舊文章網址先一律 302 轉到幸福誌，之後逐篇做成頁面時再移除該條轉址。Paddle 用的兩頁法律文字保留英文原文，不做簡體版。同日完成 5.8 與 5.9 正式切換。 |
| 2026-12-01 | 英文法律頁網址改為 https://daoissimple.com；繁簡導覽列加 English（連到英文頁，沒有對應英文頁的連 /en/）；中文隱私權政策網站主機改為 Cloudflare。三項同日發布。 |
| 2026-12-01 | 國際幸福諮詢顧問（US$1,500，60 分鐘）走 Gumroad，英文頁放預約連結；LINE 付款指 LINE Pay；英文法律頁 2027-01-01 生效，Paddle 本月不送審、準備好再申請；深度報告尚未販售，之後走 Paddle。 |
| 2026-12-02 | 首頁減法（依 Claude 文件〈daoissimple.com 首頁減法：執行規劃〉）：導覽列 8 項收成 5 項（選物［下拉：雲南、台灣］、幸福誌、服務、關於、連繫）；幸福餐桌收進幸福誌（幸福誌頁加入口），高階顧問收進服務，案例與認證收進關於。首頁：首屏加主按鈕「看看選物」＋次要連結「先讀幸福誌」，三扇門改兩扇門，刪「兩地的呼吸」，服務改成一份清單＋「看所有服務」，三個證據數字補說明（SROI 連到 cases.html#verify），首頁頁尾縮成一行。/shop/ 是接單中的選購頁，不轉址。簡家旗同意以上決定 |
| 2026-12-02 | 首頁證據區塊（依 Claude 文件〈daoissimple.com 首頁證據區塊：執行規劃〉）：三個數字改成主句＋副句；4.4 的副句寫 SROI 與 SVI 認證、亞洲第一（依第 2 節事實表），「看報告」連到站內 executive-table/downloads/sroi-report-2013-2016.pdf（130 頁，與 WordPress 舊檔同一份）；200+ 的地點縮成「台灣、香港，和中國大陸五個省」，完整名單在 /cases。年數改由 tools/build_site.sh 組站時算（今年 − 2012），site.yml 每年 1 月 1 日自動重新部署。捲到時數字跳動一次（沒有 JS、減少動態時不播）。案例頁的報告連結原本指向已 404 的舊 WordPress 網址，改連站內；舊網址 301 轉過去 |
| 2026-12-02 | 案例頁「可以自己查的」拿掉「教育部青年發展署」與「公開演講紀錄」兩項，只留 SROI 報告與台灣社會價值學會列表。「亞洲第一家通過英國 SVI 認證的農業社會企業」寫法不變，簡家旗確認如實 |
| 2026-12-02 | 幸福誌 18 篇沒有封面照片的文章各配一張，全站不重複：4 張是 images/happytable/ 還沒用過的，14 張取自簡家旗提供的雲端硬碟資料夾（2015 年 12 月葡萄酒餐會與手心萌）。照片不必跟主題有關，alt 留空當裝飾。對照表在 tools/journal_covers.py，來源記在 happytable/README.md。同日連繫頁改為先放表單、再放聯絡方式 |

新決定加在表格最下方，並同步更新第 2 節事實表。

## 9. 還沒決定

- 台灣的真實選物與價格。
- 雲南真實職人的故事與照片。
- 江漢錡先生相關內容（引言與〈宜蘭三星〉文章）是否、以及怎麼重新上線（已撤下，簡家旗之後決定）。
- 大陸入口的網域與小程序主體。
- 「餐桌種回土地」系列的下一篇（回顧篇預告川貴粵其中一地），以及外國篇是否寫。
- 幸福餐桌相片的拍攝地點與年月、相片欣賞獨立頁（`happytable/gallery.html`）。
