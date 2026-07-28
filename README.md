# FRC 8725 Website

FRC 8725 隊伍的靜態網站。單頁應用（SPA）架構，切換頁面時只更新內容區塊，不重新整理整頁。內容以 JSON / Markdown 儲存，方便維護與擴充。

## 執行方式

本網站使用 `fetch()` 讀取 JSON 與 Markdown，並使用 ES modules。**請透過本機伺服器開啟**（直接用 `file://` 開啟 `index.html` 會因瀏覽器安全限制而無法載入資料）。

```bash
# 任選一種，於專案根目錄執行後開啟 http://localhost:8000
python -m http.server 8000
# 或
npx serve .
```

部署至 GitHub Pages、Netlify、Vercel 等靜態主機皆可直接運作。

## 資料夾結構

```
index.html                 入口；含全域 header / footer 骨架
icon.ico                   隊伍 icon（favicon、header/footer logo、Home hero 皆使用）
css/
  base.css                 設計 tokens（顏色、字體、間距、圓角…）、reset、utilities
  layout.css               header、nav、footer、頁面切換動畫
  components.css           按鈕、卡片、badge、狀態、disclosure、prose 等共用元件
  pages/                   各頁面專屬樣式（home / sponsors / news / robots / apps / stem）
js/
  main.js                  啟動點：路由表、導覽、footer
  core/
    router.js              hash 路由（#/home），只替換 <main> 內容
    dom.js                 DOM 建構小工具（el / mount / clear）
    data.js                fetch JSON / 文字，含快取
    markdown.js            無相依的 Markdown → HTML 轉換
    icons.js               載入並內嵌 SVG 圖示（支援 currentColor）
    article-list.js        News / STEM 共用的可展開文章列表
  pages/                   各頁面渲染模組
assets/
  icons/                   介面圖示，全部為獨立 .svg 檔
  img/                     各頁圖片（含 home-background.png，多為佔位圖）
data/                      各頁資料（JSON）
  site.json                隊名、聯絡資訊、社群連結（footer）
  home.json  sponsors.json  news.json  robots.json  apps.json  stem.json
content/
  news/*.md                News 文章完整內容
  stem/*.md                STEM 活動完整內容
```

## 如何新增內容

- **新增新聞 / STEM 活動**：在對應的 `.md` 檔寫入完整內容，再於 `data/news.json` 或 `data/stem.json` 新增一筆（標題、日期、摘要、縮圖、`content` 指向該 `.md`）。
- **新增贊助商**：編輯 `data/sponsors.json`，於對應等級加入 `{ name, logo, url }`；無 `logo` 時會自動顯示名稱。
- **新增機器人 / App**：編輯 `data/robots.json` 或 `data/apps.json`。
- **新增整個頁面**：在 `assets/js/pages/` 建立 render 模組，於 `assets/js/main.js` 的 `routes` 陣列註冊，並視需要新增 `assets/css/pages/xxx.css`。

## 設計系統

- 所有顏色與字體皆透過 `base.css` 的 CSS 變數（design tokens）使用，未在元件中寫死色碼。
- 深色主題，主色為珊瑚紅（`--color-primary`）。語意化 tokens 讓日後改色 / 換主題只需改一處。
- 圖示一律以 `.svg` 儲存於 `assets/icons/`。
- 響應式：支援手機、平板、桌面與直式 / 橫式。
