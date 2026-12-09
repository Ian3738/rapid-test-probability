# 快篩陽性，可信嗎？

直接用瀏覽器開啟 `index.html` 即可使用。本站使用 HTML、CSS 和 JavaScript，無須安裝套件或建置。連上網路時會載入 Google Fonts 的 Noto Sans TC，離線時會使用系統字型。

| 頁面 | 用途 |
| --- | --- |
| `index.html` | 先填答百分比題，再操作快篩模擬器。頁面下方附有 2022 年 5 月臺灣快篩政策的時間表與官方連結。 |
| `village.html` | 約 20 分鐘的兩輪活動。可投影操作統計表，另附 20～45 人班級的配卡表。 |
| `print.html` | 提供 A4 身分卡、快篩籌碼和統計單。依頁上指示選頁碼、份數與雙面翻頁方式。 |

`style.css` 是三頁共用樣式，`site.js` 負責互動，`.nojekyll` 讓 GitHub Pages 直接提供靜態檔案。

## 在 GitHub Pages 發布

1. 將三個 HTML 檔、`style.css`、`site.js`、`README.md` 和 `.nojekyll` 放進公開 GitHub 儲存庫的根目錄，提交並推送到要發布的分支。上傳時把開頭有點的 `.nojekyll` 一併納入。
2. 開啟儲存庫的 **Settings → Pages**。在 **Build and deployment** 的 **Source** 選 **Deploy from a branch**。
3. 選擇剛才推送的分支（例如 `main`），資料夾選 **/(root)**，按 **Save**。
4. 待部署完成，從 **Settings → Pages** 開啟網站，確認三頁導覽與列印預覽都能使用。

[GitHub Pages 發布來源設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
