# Daily Grind 網站（草稿版）

第 1 組（Group 1）｜Business News Analysis（BNA）｜研究對象：北美星巴克

這是依 2026-12-09 討論定案的 9 頁網站草稿，可直接用瀏覽器打開，也可以放上 GitHub Pages。

## 檔案

| 檔案 | 頁面 |
|---|---|
| index.html | 01 總覽 |
| environment.html | 02 外部環境（PESTEL） |
| competition.html | 03 競爭分析 |
| business-model.html | 04 商業模式（BMC） |
| financials.html | 05 財務表現 |
| updates.html | 06 最新動態 |
| how-it-works.html | 07 運作方式 |
| team.html | 08 團隊分工 |
| glossary.html | 09 名詞解釋 |
| assets/dc-lite.js | 共用的小程式：負責畫面、點擊、語言與主題切換 |

## 怎麼打開

- **在自己電腦看**：解壓縮後，直接雙擊 `index.html`。需要連網，字型才會載入。
- **放上 GitHub Pages**：
  1. 把整個資料夾的檔案上傳到 repository 根目錄，或 `docs/` 資料夾。
  2. 到 Settings → Pages，選擇該分支與資料夾。
  3. 首頁會是 `index.html`。

## 目前可以用的功能

- 左側目錄切換 9 頁；☰ 可收合目錄。
- 中／EN 切換：**目前只有總覽頁內容完整翻成英文**，其他頁只有目錄是英文。
- 明亮／暗夜切換。語言與主題會記住，換頁後維持。
- 朗讀（喇叭圖示）：使用瀏覽器內建語音，建議用 Chrome。
- 各頁的點選、圖表切換、提示框、搜尋與篩選。

## 注意

- **內容是草稿示範資料**：財務數字已對照官方財報查核；新聞、執行紀錄、各頁狀態等為示範內容。正式版應由 Agent 每天產生 JSON，網頁再讀取 JSON。
- **影片區**：目前是預留框，請換成你們的影片。可用 YouTube 嵌入碼，或把 MP4 放進 `assets/` 後用 `<video>` 標籤。
- **待確認**：指導教授姓名寫法（駱世明／駱世民）、課程英文名稱、分工對照表。
- 程式碼中沒有任何 API 金鑰。
