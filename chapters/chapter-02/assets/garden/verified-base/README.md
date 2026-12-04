# WebKit 手機茶園底圖空白修正

## 確認與重現

主要網站 GitHub Pages 來源是 `main` 根目錄，PR #44 已合併為 `6e4dcfe29ae9f6a9730875aade5cea0f68d9f139`，公開入口與程式皆含手機修正版。公開茶園 PNG 的 SHA-256 與本機原圖相同。因此不是漏合併，也不是公開素材與本機不同。

使用獨立 Playwright 1.65.2 / WebKit 27.2 測試引擎，以 iPhone 13 的 viewport、觸控及 DPR 模擬直接開啟公開網址，沒有故障注入：畫面有對話及按鈕，但茶園 canvas 的 88,704 個像素全部透明，沒有 JavaScript 例外。`webkit-public-390-initial.png` 與使用者回報的缺圖類型相同。這是 Windows WebKit 引擎測試，不等同實體 iPhone。

## 修正

將已確認的原圖無損打包為 128 色索引像素資料，先載入 `garden-base-pixels.js`，直接建立完整 RGBA。底圖、樹根前景與修剪後局部葉片不再以 HTMLImageElement 畫入離屏 canvas 後讀回，避免讀回空白後被快取為成功。原圖、色彩、位置、鏡頭和互動順序不改變。

完成首次繪製後確認主畫面取樣點不透明，才標記 ready。若真正無法繪圖，取消場景動畫／點擊區，隱藏並停用操作按鈕，顯示載入失敗訊息；修剪素材稍後載入也不會重新啟用按鈕。

## 美術及像素驗證

先登記 `base-pixels.json`：480×270、最多 128 色、無抖動。以相同 `tools/pixel-art.js` 在本次獨立 pipeline 工作目錄執行 `npm run art:pixelize` 與 `npm run art:check`，PASS。原圖與 pipeline 輸出逐像素相同；打包後還原亦逐像素相同，129,600 個像素皆不透明。結果見 `../base-pixels-check.json`。沒有重畫原圖、修改共用工具或遊戲依賴。

重建方式：使用 `build-base-pixels.cjs prepare <獨立pipeline目錄>`，設定 NODE_PATH 指向專案 node_modules，在該目錄執行上述兩項 npm scripts，然後 `build-base-pixels.cjs build <同一目錄>`。需要已有的 pngjs；重建不會修改原 PNG。

## 瀏覽器驗證

- `verify-cold-base.mjs`：對上一個已發布版本注入底圖初次讀回空白，重現 ready=true、可按灌溉、底圖為 0 個不透明像素而只出現水滴。新版本在同一故障條件下，桌機及三種手機尺寸，初始／灌溉／恢復皆完整不透明；若主 canvas 確實無法繪製則停止操作。結果 `check.json`。
- `verify-webkit-base.cjs`：直接比較公開舊版與本機新版。舊版 0/88,704 像素，新版 88,704/88,704 像素；390×844、375×667、320×568 均完成滴灌、鋪草、恢復、三處修剪與施肥，場景幾何不變、沒有 JavaScript 例外。結果 `webkit-check.json`，沒有對這項 WebKit 測試注入故障。
- 完整 Chromium 回歸：1280×900、390×844、390×667、390×568 完成茶園到五題問答；各十個階段位置固定，保留濕土與稻草，恢復約三秒。結果 `../playtest-20261204/check.json`。
- 原本已確認的缺水葉色／健康終點檢查仍通過。已檢視實際 WebKit 舊版空白、新版茶園與恢復後截圖。

## 限制

尚未使用實體 iPhone／其 App 內嵌瀏覽器驗收。已確認 WebKit 的公開舊版缺圖及本機新版可顯示，不能把 Windows WebKit 的通過宣稱為所有 iPhone 已通過。保留其他章節、已確認像素素材及共用音樂／選單。
