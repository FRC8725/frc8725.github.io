# FRC 8725 靜態網站設計需求

我想為 FRC 8725 設計一個靜態網站。功能列可以切換不同頁面，但切換時只有頁面內容更新，不會重新整理整個網頁。

## 頁面

網站目前包含以下頁面：

- Home
- Sponsors
- News
- Robots
- Apps
- STEM

頁面尾端放置聯絡資訊、地址等內容。

## 字體

字體使用 CSS 變數儲存：

```css
--font-family: "TASA Explorer", "TASA Orbiter", "IBM Plex Sans JP", sans-serif;
```

## 網頁配色

```css
/** Base text colors */
--cffy-theme-light-a0: #ffffff;
--cffy-theme-dark-a0: #000000;

/** Theme primary colors */
--cffy-theme-primary-a0: #c6543d;
--cffy-theme-primary-a10: #ce6651;
--cffy-theme-primary-a20: #d57864;
--cffy-theme-primary-a30: #dc8977;
--cffy-theme-primary-a40: #e29a8a;
--cffy-theme-primary-a50: #e8ab9d;

/** Theme surface colors */
--cffy-theme-surface-a0: #121212;
--cffy-theme-surface-a10: #252525;
--cffy-theme-surface-a20: #393939;
--cffy-theme-surface-a30: #4f4f4f;
--cffy-theme-surface-a40: #666;
--cffy-theme-surface-a50: #7d7d7d;

/** Success colors */
--cffy-theme-success-a0: #7dff95;
--cffy-theme-success-a10: #9dffac;
--cffy-theme-success-a20: #b8ffc1;

/** Warning colors */
--cffy-theme-warning-a0: #ffbc5e;
--cffy-theme-warning-a10: #ffca83;
--cffy-theme-warning-a20: #ffd8a4;

/** Danger colors */
--cffy-theme-danger-a0: #ff8080;
--cffy-theme-danger-a10: #ff9b99;
--cffy-theme-danger-a20: #ffb5b2;

/** Info colors */
--cffy-theme-info-a0: #87d1ff;
--cffy-theme-info-a10: #a1dbff;
--cffy-theme-info-a20: #b9e4ff;
```

CSS 中的顏色與字體都必須使用變數。

## Home

頁面中央放置 Logo，下方顯示「Keep Going And Dream It」，其中「Dream」使用與其他文字不同的顏色。

標語下方放置一個可連結至 Robots 頁面的按鈕。

繼續向下捲動後，依序顯示：

1. ABOUT OUR TEAM 與一段說明。
2. FIRST 與其介紹。

版面參考 `about.png`、`home1.png`、`home2.png`。

## Sponsors

頁面最上方顯示「Become a Sponsor」，按鈕功能暫時留空。

下方顯示贊助商 Logo 列表，並分為：

- GOLD SPONSORS
- SILVER SPONSORS
- BRONZE SPONSORS

贊助商 Logo 的圖片位置與贊助等級儲存在 JSON 檔案中。網頁載入時讀取 JSON，並顯示對應的贊助商 Logo。

如果贊助商沒有 Logo，則顯示贊助商名稱。版面需依照 Logo 的尺寸與比例自動排列。

## News

News 頁面顯示最新新聞，並自動從 JSON 檔案讀取以下資料：

- 新聞標題
- 日期
- 內容摘要
- 縮圖

完整內容從 `.md` 檔案讀取並渲染成 HTML。點擊新聞標題後，可以展開完整內容。

## Robots

Robots 頁面展示歷年的機器人照片、YouTube 嵌入內容等，並使用 JSON 儲存資料。

## Apps

Apps 頁面展示我們開發的網頁應用程式，內容包含：

- 縮圖
- 簡介
- 連結

使用 JSON 規劃資料與排版，詳細版面參考 `apps.png`。

## STEM

STEM 頁面展示 STEM 教育相關活動，並從 JSON 檔案讀取以下資料：

- 活動標題
- 日期
- 簡介
- 縮圖

完整內容從 `.md` 檔案讀取並渲染成 HTML。點擊活動標題後，可以展開完整內容。

## 設計與實作要求

- 設計需參考 `design-system-guide.md` 的規範。
- 如果有不確定的樣式，可以向我詢問。
- 部分內容可以暫時使用佔位文字或圖片。
- 不要使用任何 Emoji。
- 網站需相容於直式、橫式、手機、平板等不同裝置與螢幕尺寸。
- 隊伍 Icon 一律使用 `icon.icon`。
- 需要圖示的地方，一律以 `.svg` 檔案儲存圖示。
- 網站需有嚴格的資料夾分類。
- CSS 需分為主要樣式與各頁面的樣式。
- HTML 與 JavaScript 也需要分類。
- 靜態網站從 `index.html` 執行。
- JavaScript 需按照功能詳細分類。
- 不要將頁面內容寫死在 HTML 中，盡量使用 JSON 或 Markdown 儲存資料。
- 網站需具備良好的可維護性與可擴展性，方便未來新增頁面或功能。
