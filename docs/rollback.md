# 5.9 切換前的 DNS 紀錄（回退用）

daoissimple.com（Cloudflare Jianchiachi 帳號）。來源：簡家旗 2026-11-30 06:32 匯出的區域檔。
這裡只記 5.9 會改動的紀錄。其他紀錄（NS、SRV、SPF／DKIM／DMARC 等 TXT、autoconfig、autodiscover、
cpcalendars、cpcontacts、webdisk、whm、localhost、imap／pop／smtp）切換時一律不動。

Bluehost 主機 IP：50.87.170.127

## 會改動的紀錄（切換前的原狀）

| 類型 | 名稱 | 內容 | 代理 | 5.9 怎麼處理 |
| --- | --- | --- | --- | --- |
| A | daoissimple.com | 50.87.170.127 | 是 | 刪除，改由網站 Worker 的自訂網域接手 |
| CNAME | www | daoissimple.com | 是 | 保留，另加 Redirect Rule 把 www 301 到 https://daoissimple.com |
| CNAME | webmail | daoissimple.com | 是 | 改為 A 50.87.170.127（代理），不再跟著根網域走 |
| CNAME | cpanel | daoissimple.com | 是 | 改為 A 50.87.170.127（代理） |
| CNAME | ftp | daoissimple.com | 是 | 改為 A 50.87.170.127（不代理，FTP 不能經過代理） |
| MX | daoissimple.com | 10 daoissimple.com | — | 刪除（根網域改到 Worker 後收不到信）；保留 MX 0 mail.daoissimple.com |
| A | mail | 50.87.170.127 | 是 | 改為不代理（收發信的連接埠不能經過 Cloudflare 代理） |

## 回退步驟（5.10）

1. 從 site/wrangler.jsonc 的 routes 移除 daoissimple.com，重新部署；
   或在 Cloudflare → Workers → daoissimple-site → 設定 → 網域，移除 daoissimple.com。
2. 依上表「切換前的原狀」重建根網域的 A 紀錄：A、daoissimple.com、50.87.170.127、代理。
3. 停用 www 的 Redirect Rule。
4. webmail、cpanel、ftp、MX、mail 的改動不需要回退：它們在兩種狀態下都能用。
