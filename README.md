# 🧬 生奧練習室｜2026 複賽 A 卷

2026 生物奧林匹亞複賽 A 卷完整 50 題互動題庫。功能：直式單欄介面、多選部分給分、錯題重練、細胞夥伴與演化系統（最多五位）、JSON／Base64 匯入與匯出題庫、離線使用。

所有作答紀錄只存在你的裝置（localStorage），不會上傳。

## 專案結構

```
index.html            頁面骨架
css/style.css         樣式
js/bank.js            50 題題庫資料
js/app.js             程式邏輯
sw.js                 離線快取（Service Worker）
manifest.webmanifest  PWA 安裝設定
icons/  build/        圖示
electron/main.js      桌面 App 外殼
package.json          桌面 App 打包設定
.github/workflows/    自動部署與自動打包
```

## 一、上傳到 GitHub

1. 在 GitHub 建立新的 repository（例如 `bio-quiz`），不要勾選 README。
2. 把本資料夾的**全部內容**（含隱藏的 `.github`、`.gitignore`）上傳到 repo 的 `main` 分支。
   網頁版：進入 repo →「uploading an existing file」→ 拖曳整個資料夾內容 → Commit。

## 二、開啟網頁版（GitHub Pages）

1. repo →「Settings」→「Pages」→「Build and deployment」→ Source 選 **GitHub Actions**。
2. 回到「Actions」分頁，等「部署網頁版」跑完（約 1 分鐘）。
3. 網址為 `https://<你的帳號>.github.io/<repo 名稱>/`。

### 安裝成桌面／手機 App（最簡單）

用 Chrome 或 Edge 開啟上述網址，網址列右側會出現「安裝」圖示（手機：選單 →「加入主畫面」）。安裝後可離線使用，像一般 App 一樣開啟。

## 三、下載桌面安裝檔（Windows / macOS / Linux）

1. repo →「Settings」→「Actions」→「General」→ Workflow permissions 選 **Read and write permissions** → Save。
2. 發佈版本：repo →「Releases」→「Draft a new release」→ Tag 輸入 `v1.0.0`（要以 `v` 開頭）→ Publish release。
3. 到「Actions」等「打包桌面 App」三個平台跑完（約 5–10 分鐘），安裝檔會自動出現在該 Release 的 Assets：
   - Windows：`.exe` 安裝檔與免安裝 portable 版
   - macOS：`.dmg`（未簽章，首次開啟請「右鍵 → 打開」）
   - Linux：`.AppImage`（`chmod +x` 後執行）

## 本機測試

```bash
npm install
npm start          # 以桌面視窗執行
npm run serve      # 以網頁方式在 http://localhost:8080 預覽
npm run dist:win   # 在本機打包（也可 dist:mac / dist:linux）
```

## 更新題庫或程式後

- 網頁版：推送到 `main` 即自動重新部署。更新後請把 `sw.js` 第一行的 `CACHE` 版本號加 1，使用者才會拿到新版離線快取。
- 桌面版：修改 `package.json` 的 `version`，再發佈新 tag（如 `v1.0.1`）。

## 匯入題庫（JSON 或 Base64）

「匯入題庫」頁可選擇 `.json`、`.txt`、`.b64` 檔，或直接貼上文字。內容可以是：

- 題庫 JSON（含 `questions`，或直接是題目陣列）
- 上述 JSON 的 **Base64**（須為 UTF-8 編碼）。支援 `data:…;base64,` 前綴、URL-safe（`-`、`_`）、換行與省略結尾 `=`

「下載 Base64 備份」與「複製 Base64」產生的內容可直接再匯入。

## 細胞夥伴的演化規則（分數錢包）

- 答題得到的分數會累積成「剩餘分數」，顯示在首頁最上方與頁首。每題只計入進步的分數，重練同一題不會重複得分。
- 進化要消耗分數：第 2 階 6 分、第 3 階 10 分、第 4 階 14 分、第 5 階 18 分（成熟夥伴）。可在首頁預覽卡或名冊按「進化」。
- 「重新演化／選分支」會把該夥伴階段重設，已消耗的分數不退還。
- 「重設作答進度」會清空剩餘分數；夥伴已進化的階段保留。
- 舊版進度的分數以目前的答題得分起算。

## 蔡任圃老師教學影片

每題下方（以及錯題練習、練習頁的資源卡）都有「📺 蔡任圃老師教學影片」，依 11 個單元對應到老師公開的 YouTube 播放清單與教學網頁；匯入的自訂題顯示教學影片總覽。連結集中在 `js/units.js`，可自行增修。

## AI 詢問

此頁**沒有連接生成式 AI**，只依少量關鍵字（滲透、光合作用、粒線體、減數分裂、遺傳、演化、生態、免疫）顯示固定的離線提示，並提供外部搜尋連結。

## 備份作答進度

進度保存在各瀏覽器／桌面 App 各自獨立的儲存空間，換裝置或清除網站資料會消失。請定期到「匯入題庫」頁下載 JSON 備份題庫。
