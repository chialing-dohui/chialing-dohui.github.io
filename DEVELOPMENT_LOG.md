# 開發紀錄（DEVELOPMENT_LOG）

> 給沒有工程背景的您看的簡要紀錄：每完成一個主要功能就記一筆，方便回顧「做了什麼、為什麼、現在狀態如何」。
> 詳細規劃請看 [PROJECT_PLAN.md](PROJECT_PLAN.md)；完整程式異動請看 `git log`。

---

## 2026-12-17 — Phase 2：專案環境建置

- 建立 Next.js 14 + TypeScript + Tailwind 專案（`web/`）
- 建立 Supabase 8 張表 Schema、RLS 安全政策、分類種子資料（`supabase/migrations/`）
- 後台 Email+密碼登入、路由保護 middleware
- 作品資料匯入腳本（`web/scripts/import-works.mjs`），保留8支真實作品資料，預設一律匯入為草稿
- 本機開發伺服器驗證可正常啟動
- **Git 結構確認**：移除 `create-next-app` 自動建立、沒有遠端的巢狀 git repo（`web/.git`），改在專案根目錄統一建立一個本地 git repo，涵蓋文件、資料庫、前端程式碼。只做本機 commit，沒有推送到任何遠端。

## 2026-12-17 — Phase 3：前台視覺設計（進行中第一輪）

- **設計系統**：建立共用元件 `ChromeHeading`（金屬質感標題）、`RetroWindow`（復古視窗外框）、`PixelStar`、`Section`、`SegmentedTabs`，統一首頁與各頁面的視覺語言，避免每頁各自刻版型
- **首頁重作**：Hero（Chrome大標題＋終端機風格自我介紹視窗）、Reels排行榜（含7/30/90天切換UI）、產業分類格、精選案例、特殊企劃，桌機／手機各自檢視過
- **分類頁／作品詳情頁／特殊企劃頁**：套用同一套設計系統，詳情頁用 `RetroWindow` 呈現專案成果條列
- **導覽列／頁尾重作**：手機版漢堡選單、頁尾加上淡網格紋理（Y2K元素，刻意維持低調不搶視覺）
- **SEO與結構化資料遷移**（`web/src/lib/seo.ts`）：
  - title / description / keywords / robots / canonical / Open Graph / Twitter Card，內容直接沿用原網站 `<head>` 既有真實資料，沒有重新編造
  - 沿用原網站的 favicon.png、og.jpg 真實圖檔
  - `application/ld+json` 結構化資料：Person／WebSite／ProfilePage（靜態，放在根 layout）＋ ItemList/VideoObject（依首頁排行榜動態產生）＋ 單一作品 VideoObject（作品詳情頁動態產生）
  - 新增 `robots.ts`、`sitemap.ts`（含靜態頁面＋資料庫已發佈作品/系列）
- **已知限制**：Supabase 尚未連接，所以分類頁／詳情頁目前仍顯示「尚未連接資料庫」的降級畫面，還看不到真實資料卡片版面；排行榜的7/30/90天切換目前只是介面，實際資料要等 `work_metrics_history` 累積足夠歷史快照後才能運作

## 2026-12-17 — Phase 3：Pixel-perfect 還原高擬真驗收稿（第二輪，取代第一輪視覺方向）

> 您提供了 `design-reference/portfolio-final-design.png`（高擬真驗收稿）＋ `design-reference/assets/`（background-texture.webp／brand-wordmark.png／hero-collage.png／hero-dv-camera.png／star.svg）。這次不是風格參考，是要 pixel-perfect 還原，**取代** 上一輪「降低裝飾密度」的簡約方向，詳見 [PROJECT_PLAN.md 第14.4節](PROJECT_PLAN.md#14-前台視覺設計規範design-reference)。

- **資料層重構**：新增 `web/src/lib/data/local-works.ts`（8支真實作品的本機備援資料，來自 migration-assets，不是驗收稿的示意數字）與 `web/src/lib/works-data.ts`（統一資料存取層：Supabase 有已發佈資料就用 Supabase，否則自動退回本機真實資料，前台不需要等後台設定完成）
- **視覺素材**：直接採用設計稿提供的5個素材檔案（複製到 `web/public/design/`），brand-wordmark.png 當 Hero 大字標直接輸出，不用 CSS 字體重做；star.svg 直接引用；background-texture.webp 當 `<body>` 外層背景
- **新元件**：`StampFrame`／`StampCard`（CSS mask 即時打洞的白色郵票齒孔畫布／卡片，見 `globals.css` 的 `.stamp-edge`）、`RetroRankingWindow`（多層外框＋標題列圖示＋像素游標的復古視窗）、`PixelCursor`、`Sparkle`
- **色彩校正**：`deep-blue` token 改為 `#182569`（依驗收稿校色），取代原本較淺的深藍
- **卡片比例調整**：作品卡片圖片比例從直式 9:16 改成橫式 4:3，對應驗收稿的排行榜／作品卡片比例
- **新增 `/works` 全部作品頁**：作為「全站 Top 10 →」「更多作品 →」的實際功能頁面（驗收稿本身沒有獨立設計這頁，依既有卡片樣式延伸）
- **桌機／手機截圖比對**：已在對話中提供，整體版面、間距、裝飾密度與驗收稿高度一致
- **已知無法100%還原**：區塊英文大標題字體（驗收稿用特定粗體斜向字型，沒有提供字型檔，用系統粗黑體模擬）；精選案例／特殊企劃區塊（驗收稿沒有畫到這裡，沿用同一視覺語言延伸，不是照圖還原）
- **Git**：移除舊的 `PixelStar`／`Section` 元件（已被 `Sparkle`／各頁面自己的標題取代），本輪異動已本機 commit，沒有推送
