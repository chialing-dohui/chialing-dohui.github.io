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

## 2026-12-17 — Phase 3 V3：Reels直式卡片／業主索引／標題圖片化／業主資料修正（第三輪，取代卡片與標題規格）

> 您提供了 `design-reference/portfolio-final-v3.png`（左側網站畫面＋右側文字指令，文字指令與真實資料優先於圖片），詳見 [PROJECT_PLAN.md 第14.5節](PROJECT_PLAN.md)。

- **作品卡片改為 9:16 直式**：桌機5／較窄桌機4／平板3／手機2，排行榜、近期作品、作品總覽、產業分類頁、業主作品頁全部共用同一份卡片規格與網格（新增 `web/src/lib/ui-constants.ts`）
- **卡片雙標籤**：每張作品卡片新增「產業分類」（淺藍 `#DCE7FA`／深藍字）＋「合作業主」（淺紫 `#EDE3F6`／紫字）兩個可點擊標籤，分別連到分類頁與業主頁（`WorkCard` 元件重寫）
- **資料修正**：作品04合作品牌「大嘻哈時代 2」（多餘空格）修正為「大嘻哈時代2」，同步修正 CSV、`PORTFOLIO_MIGRATION.md`、`local-works.ts`；逐筆核對8支作品的作品名稱／合作品牌欄位，確認沒有混用，其餘業主欄位（含吳沛憶＋共同演出者的標註方式）維持原先已確認的版本
- **新增 BROWSE BY CLIENT 業主索引**：獨立全寬區塊（不與產業分類同排），新增 `getClients()`／`getWorksByClient()`（`works-data.ts`）即時從 `works.client_name` 聚合真實作品數，不需要新增資料庫欄位；新增 `ClientCard` 元件（淺紫郵票齒孔卡片）與 `/works/client/[client]` 業主作品頁
- **移除銀色金屬漸層標題**：刪除 `ChromeHeading` 元件，新增 `SectionTitle` 元件統一改為深藍粗體斜體；footer／about／contact 頁全部套用
- **首頁區塊順序調整**：Hero → Reels Ranking → Browse by Industry → Browse by Client → All Works → Latest Works → Featured Projects → Special Projects → About Me → Let's Work Together；新增首頁內嵌 About Me 區塊
- **已知限制／缺素材**：全站大標題規格要求使用透明背景圖片，但目前只有品牌字標圖檔，其餘9組標題圖片都還沒提供，已在 `SectionTitle` 元件做成「有圖用圖、沒圖先用同款深藍粗斜體字頂著」，詳細清單見對話中的驗收報告
- **驗證**：`npm run build`／`npm run lint` 皆通過；桌機1440px／手機390px首頁截圖、9:16卡片、業主索引、大嘻哈時代2業主頁、合作聯絡區塊皆已在瀏覽器實際渲染確認
- **Git**：刪除 `chrome-heading.tsx`，本輪異動已本機 commit，沒有推送

## 2026-12-17 — Phase 3 最終視覺還原：真實標題圖片／Reels網格改版／ALL WORKS數位檔案視窗（第四輪）

> 您提供了 `design-reference/assets/titles/` 九組標題透明 PNG 素材，詳見 [PROJECT_PLAN.md 第14.6節](PROJECT_PLAN.md)。

- **檔案問題**：訊息提到的 `portfolio-final-design.webp` 實際不存在；收到的 `portfolio-final-v3.png` 其實是被誤存成 .png 的 zip 壓縮檔，內含最早一輪的 `portfolio-final-design.png`＋素材（與現有 assets/ 逐位元組相同）。已自動解壓縮還原 `portfolio-final-design.png` 作為本輪視覺比對依據，並在報告中請您確認是否有另一張真正的 .webp 驗收稿要補給我們。
- **全站大標題改用真實圖片**：九張 `title-*.png`（已複製到 `web/public/images/titles/`）全部套用，取代上一輪的模擬字體；`SectionTitle` 元件改用「依圖片原始像素套用同一倍率」處理 FEATURED PROJECTS／SPECIAL PROJECTS 兩張較高（含下伸筆畫）的圖，確保九組標題大寫字高視覺一致
- **修正一個真正的 bug**：`web/tailwind.config.ts` 的 `content` 掃描路徑沒有包含 `src/lib/**`，導致上一輪 `ui-constants.ts` 裡定義的 `lg:grid-cols-6` 等斷點 class 從未被 Tailwind 產生對應 CSS，桌機版網格一直卡在3欄；已修正並重新驗證各斷點（手機3／480px起4／平板4-5／一般桌機筆電(lg)6／大型桌機(2xl≥1536px)8）
- **卡片新增置中播放圖示**（半透明圓形，不遮擋主體）
- **ALL WORKS 重作為復古數位檔案瀏覽視窗**：新增 `WorksBrowser` client component，內建真正可操作的搜尋、分類篩選、業主篩選、排序切換，外框沿用 `RetroRankingWindow`（泛化支援 `titleKey` 圖片模式與 `titleText` 文字模式兩種標題）
- **產業分類頁／業主作品頁**：改用同一套復古視窗外框，不再是純文字頁面
- **FEATURED PROJECTS**：新增 `FeaturedProjectCard` 編輯式大卡（橫式封面＋摘要＋標籤），取代原本的小型網格
- **驗證**：`npm run build`／`npm run lint` 皆通過；桌機1440px／1600px（確認8欄大桌機斷點）／手機390px首頁、ALL WORKS 搜尋篩選互動、產業分類頁、大嘻哈時代2業主頁皆已在瀏覽器實際操作確認，console 無錯誤
- **Git**：本輪異動已本機 commit，沒有推送

## 2026-12-17 — 首頁局部調整：暫停Featured/Special展示／課程公告欄／Contact置中（第五輪）

> 在已確認的視覺設計基礎上做4項局部修改，不重新設計版型，詳見 [PROJECT_PLAN.md 第14.7節](PROJECT_PLAN.md)。

- **暫停 FEATURED PROJECTS／SPECIAL PROJECTS**：首頁（`web/src/app/(public)/page.tsx`）移除這兩個區塊與相關 import（`getFeaturedWorks`／`getPublishedSeriesList`／`FeaturedProjectCard`／`SeriesCard`）；資料層函式、元件、`/special-projects/[slug]` 路由與資料庫欄位規劃全部保留，沒有刪除任何資料，日後可直接加回
- **新增課程招生公告欄**：新元件 `web/src/components/layout/announcement-bar.tsx`，深藍底白字置中、整條可點擊連到 `https://dohuidiary.pocketsite.app/`（新分頁開啟），置於 `(public)/layout.tsx` 的 `<Navbar />` 正上方，桌機36px／手機32px高度，無動畫
- **首頁同時移除內嵌的「ALL WORKS」預覽區塊**：避免與獨立 `/works` 頁面的完整瀏覽/篩選功能重複；`/works` 頁面本身未受影響
- **首頁區塊順序**：公告欄→Header→Hero→Reels Ranking→Browse by Industry→Browse by Client→Latest Works→About Me→Let's Work Together
- **LET'S WORK TOGETHER 置中**：檢查後確認 `footer.tsx` 既有的 `text-center` 容器已讓標題圖片與文案正確置中，無需額外修改
- **驗證**：`npm run build`／`npm run lint` 皆通過；桌機1440px、手機390px首頁已在瀏覽器實際渲染確認公告欄顯示與連結正確、Featured/Special區塊已消失、區塊順序正確、Contact區塊置中正確，console 無錯誤
- **Git**：本輪異動已本機 commit（`8e030a2`），沒有推送

## 2026-12-17 — 緊急修正：Hero留白與構圖bug（第六輪）

> 您回報首頁 Hero 出現嚴重留白與構圖問題，要求直接比對 `design-reference/portfolio-final-design.png` 修正 CSS，不重新設計，詳見 [PROJECT_PLAN.md 第14.8節](PROJECT_PLAN.md)。

- **找到根因，不是單純調整數值**：
  1. Hero 原本用 CSS Grid 排版，手機/CD拼貼圖被明確指定在「第2欄第1列」，字標文案區塊沒有指定位置，自動排版時被擠到「第2欄第2列」（圖片下面另開一行），造成文字與圖片上下堆疊、中間大片空白
  2. `StampFrame`（白色郵票齒孔畫布）原本沒有桌機寬度上限，在1440px/1920px下畫布幾乎占滿整個視窗（約97%），銀藍波紋背景被壓成窄邊
- **修正**：
  - `web/src/app/(public)/page.tsx`：Hero 改為單純 flex 兩欄（左：字標+文案+按鈕，攝影機用 `absolute` 疊在字標左上角；右：手機/CD拼貼），`sm:items-center` 垂直置中對齊，不再用會搶格子的 Grid
  - `web/src/components/ui/stamp-frame.tsx`：新增 `lg:w-[74%]`；`web/src/app/(public)/layout.tsx`：外層 padding 在 `lg:` 以上改為0，避免跟畫布百分比寬度疊加
  - 手機版（`sm:`以下）畫布寬度與手機/CD拼貼圖隱藏行為維持原狀，沒有被這次修正影響
- **素材檢查**：寫了一個 Node.js 腳本逐像素解析 `brand-wordmark.png`／`hero-collage.png`／`hero-dv-camera.png` 的 alpha 色版，確認三張圖都已經頂到畫布邊緣（透明留白0%），確認問題出在 CSS 不是素材本身，沒有裁切任何圖片
- **實測驗證**（瀏覽器 `getBoundingClientRect()` 量測，不是用眼睛猜）：1440px下畫布寬度比例73.2%、字標48.0%、手機圖38.0%、Hero高度283px、REELS RANKING距頂510px；1920px下畫布寬度比例73.4%、字標48.0%、手機圖38.0%、REELS RANKING距頂611px——全部落在您要求的範圍內，兩種尺寸下排行榜都完整出現在第一屏
- **驗證**：`npm run build`／`npm run lint` 皆通過；桌機1440px／1920px／手機390px首頁已在瀏覽器實際渲染確認，console 無錯誤
- **Git**：本輪異動已本機 commit（`9ffe113`），沒有推送

## 2026-12-17 — 作品卡片新增發布日期／修正Contact實際未置中的bug（第七輪）

> 您要求影片下方顯示日期（年份／月份／日期），並回報首頁最下方 LET'S WORK TOGETHER 標題沒有置中，詳見 [PROJECT_PLAN.md 第14.9節](PROJECT_PLAN.md)。

- **作品卡片新增發布日期**：全站共用的 `web/src/components/works/work-card.tsx` 在影片縮圖下方、標題上方新增日期，資料來源是資料庫既有的 `published_at`＋`published_at_precision`（年／年月／年月日）欄位，不是新增欄位。依精確度自動顯示「2025年9月14日」／「2026年5月」／「2023年」三種格式。此元件同時被排行榜、近期作品、ALL WORKS、產業分類頁、業主作品頁共用，一次修改全站生效。
- **修正 LET'S WORK TOGETHER 置中 bug**：第14.7節當時誤判「已經置中、不需修改」。真正原因是 Tailwind 預設把所有 `<img>` 設為 `display:block`，而置中用的 `mx-auto` 當初加在外層 `<h2>` 標籤（本身滿版寬度，加了沒用），而不是圖片本身。已修正 `web/src/components/ui/section-title.tsx`，把置中樣式移到圖片本身；同時清掉 `footer.tsx` 裡原本沒作用的設定。
- **驗證**：`npm run build`／`npm run lint` 皆通過；桌機1440px／手機390px已在瀏覽器實際渲染確認：各卡片日期顯示正確（含年/年月/年月日三種精確度）、LET'S WORK TOGETHER 標題正確置中、REELS RANKING等其餘五個大標題排版未受影響，console 無錯誤。
- **Git**：本輪異動已本機 commit（`b06bd53`），沒有推送

## 2026-12-17 — 🚀 正式部署：新版網站上線取代舊版（第八輪）

> 您確認前台視覺及功能後，正式同意部署到原本的 GitHub Pages，取代 https://chialing-dohui.github.io/ 舊版網站，完整過程與驗收結果詳見 [PROJECT_PLAN.md 第16節](PROJECT_PLAN.md)。

- **部署前備份**：在正式 Repository 推送了 Git Tag `pre-nextjs-static-site` 與 Git Branch `legacy-static-site`，兩者都指向舊版網站最後一次更新（commit `87a3f2e`），舊版原始碼永久可還原；本機也早有一份唯讀備份 `backup/original-site-2026-12-17/`。
- **技術調整（讓 Next.js 能在純靜態的 GitHub Pages 上運作）**：
  - 4個動態路由（作品詳情／產業分類／業主作品／特殊企劃）新增 `generateStaticParams`，build 時預先產生所有頁面。
  - 移除公開頁面的 `force-dynamic`（後台不受影響，資料本來就來自本機固定清單，移除後畫面內容不變）。
  - `next.config.mjs` 新增以 `STATIC_EXPORT` 環境變數保護的靜態匯出模式，本機 `npm run dev`／`npm run build` 與後台完全不受影響。
  - 新增 `web/public/.nojekyll`，避免 GitHub Pages 的 Jekyll 處理程序忽略 `_next` 資料夾。
  - 後台（`/admin`）與登入保護 `middleware.ts` **原始碼完整保留**，只有 GitHub Actions 建置流程會在雲端那次性的建置環境裡暫時移開這兩者（不會提交回 Repository），因為它們需要真正的伺服器、無法在純靜態環境運作。
- **發現並修正的真實bug**：中文業主名稱（吳沛憶／夜市王／大嘻哈時代2／郭書瑤）的作品頁在靜態輸出後404——根本原因是產生靜態網址清單時誤把業主名稱預先做了一次網址編碼，導致實際檔案目錄名稱與瀏覽器解碼後的請求路徑對不上。已修正為直接使用原始中文名稱，重新驗證全部6個業主頁面正常。這是只有實際用瀏覽器測試非英文網址才會發現的bug。
- **跨裝置測試**：1920px／1440px／1280px／1024px／768px／430px／390px／375px／360px，加上手機橫向（844×390），全部在瀏覽器實際渲染確認，無橫向捲軸、無重疊、Reels網格欄數符合規格。
- **功能驗收**：首頁導覽、排行榜、四大產業分類、業主分類與作品頁、搜尋篩選、近期作品、外部影片連結、課程連結、Email/IG/Threads、圖片與標題素材載入、直接開啟與重新整理子頁面、404頁面、Console錯誤，共12項全部實際測試通過。
- **GitHub Pages 設定**：從「legacy（讀分支內容）」改為「GitHub Actions 建置」模式，新增 `.github/workflows/deploy-pages.yml`，之後推送到 `main` 會自動重新建置部署。
- **Git 歷史**：用 `merge -s ours` 把舊版網站歷史合併進新專案歷史（檔案內容不受影響，但 commit 紀錄完整可查），全程沒有使用 force push，是一般的 fast-forward 推送。
- **正式網址**：https://chialing-dohui.github.io/ （沿用原本網址與 Repository，沒有使用 Vercel、沒有建立新網站）
- **驗證**：GitHub Actions `build`／`deploy` 皆成功；實際開啟正式網址確認首頁、About、全部作品、分類頁、作品詳情頁、中文業主頁、sitemap.xml 皆正常（200），`/admin` 與不存在網址正確回應404，Console 無錯誤；桌機1440px／1920px、手機390px／430px已截圖確認正式網站畫面正確。
- **已知限制**：後台CMS／Supabase尚未啟用（Phase 4範圍）；特殊企劃系列名稱仍是暫定文字；Featured/Special首頁展示仍依第14.7節暫停；npm audit列出的漏洞皆屬伺服器端功能，純靜態部署不受影響。
- **Git**：本輪異動已本機 commit（`f187b92`、`d88bd01`），已推送至 `chialing-dohui/chialing-dohui.github.io` 並正式部署上線。

## 2026-12-17 — 更新 Favicon：移除人物插畫，改用+0品牌圖示（第九輪）

> 您提供新素材 `design-reference/assets/favicon.png`，要求移除原本的人物插畫網站圖示、改用深藍銀色「+0」品牌圖示，並更新分頁標題，詳見 [PROJECT_PLAN.md 第14.10節](PROJECT_PLAN.md)。

- 刪除舊的人物插畫圖示 `web/public/favicon.png`；用 macOS 內建 `sips` 工具從新素材（1254×1254）產生16×16／32×32／48×48／192×192／512×512五種PNG＋180×180 Apple Touch Icon＋`favicon.ico`，存放於 `web/public/icons/` 與 `web/public/favicon.ico`。
- `web/src/app/layout.tsx` 的 `metadata.icons` 更新為列出全部6個圖示；每個圖示網址加上 `?v=2` 版本號避免瀏覽器沿用舊的人物插畫快取。
- 瀏覽器分頁預設標題改為「CHIALING+0｜短影音作品集」，其餘子頁面標題不受影響。
- **驗證**：一般模式與 `STATIC_EXPORT=true` 靜態匯出模式皆已重新 build／lint 確認通過；瀏覽器實際確認6個圖示網址皆200、圖示內容正確清楚、分頁標題正確，console無錯誤。
- **已知限制**：此 Mac 未安裝 Xcode，無法用 iOS 模擬器實測 Mobile Safari 分頁圖示，改以確認圖示設定完全符合各瀏覽器標準讀取方式替代；若使用者實機看到舊圖示，通常是瀏覽器自身的圖示快取，需要清除瀏覽器快取或重新加入書籤。
- **Git**：本輪異動已本機 commit，依您本輪指示（「完成測試後推送」）推送至 `chialing-dohui/chialing-dohui.github.io` 並正式部署上線。

## 2026-12-17 — Phase 4 第一階段：Supabase 資料庫連線準備（第十輪）

> 您已申請 Supabase 帳號，正式指示進入 Phase 4，要求「先處理 Supabase 資料庫連線及管理者權限，再建立可操作的 CMS 後台，每個階段完成後讓我驗收」。詳見 [PROJECT_PLAN.md 第17節](PROJECT_PLAN.md)。

- 重新設計 `works` 表：把單一的 `video_url`／`platform`／`view_count` 改成 Instagram／YouTube 各自獨立的網址＋瀏覽數＋數據來源＋同步時間（不合併計算），新增 `other_url` 給典藏影片等其他連結；排行榜固定依 `instagram_view_count` 排序。`work_metrics_history` 新增 `platform` 欄位。
- 新增 `supabase/migrations/0004_storage_setup.sql`：建立 `media` Storage 儲存桶（公開讀取、僅登入管理者可寫入），給後台上傳作品封面用。
- 同步更新：`types/database.ts`、本機8支作品備援資料、`work-card.tsx`（瀏覽數角標）、`work/[id]/page.tsx`（依平台分別顯示「前往觀看」按鈕與瀏覽數）、排行榜／全部作品／分類頁排序邏輯、CSV匯入範本與腳本。
- **一項需要您確認的判斷**：work-04《麻克與林送夫》原本標記「YouTube」但連結其實是 Google Drive（CSV裡早已標註「待確認」，非本輪新發現）。這次解讀為「典藏影片，無公開社群連結」：連結改放 `other_url`，原本101萬瀏覽數視為手動輸入的 Instagram 欄位數據，讓它能繼續留在排行榜第2名。**如果這支影片其實有真正的IG/YouTube版本，請告訴我正確連結。**
- **驗證**：`tsc --noEmit`／`npm run build`／`npm run lint` 皆通過；一般模式與 `STATIC_EXPORT=true` 皆重新驗證；瀏覽器實際確認首頁排行榜數字與排序跟改版前完全一致、work-04與work-08兩種情境的詳情頁按鈕/瀏覽數顯示正確、console無錯誤、後台登入頁在未連接時正常顯示提示。
- **接下來需要您親自操作**（我沒有您的 Supabase 帳號登入權限）：依 `supabase/README.md` 步驟一～四——確認/建立 Project、取得連線金鑰貼進 `web/.env.local`、依序執行4份migration、建立管理者帳號。完成後請告訴我，我會協助實際測試登入與資料庫讀寫。
- **Git**：本輪只調整程式碼與SQL設計圖（資料庫結構尚未實際連線），**尚未推送**，待您確認本機測試結果後再討論是否推送。

## 2026-12-17 — ABOUT ME／關於我頁面改版＋個人品牌管理後台（第十一輪）

> 您提供虛擬人物圖片與正式個人簡介文案，要求改版首頁 ABOUT ME 區塊與獨立「關於我」頁面，並在後台建立「個人品牌管理」完整CRUD功能。詳見 [PROJECT_PLAN.md 第18節](PROJECT_PLAN.md)。

- 圖片 `design-reference/avatar-pluszero.webp`（實際是PNG）位元組對位複製到 `web/public/images/avatar-pluszero.png`，未重新生成/裁切/拉伸。
- 新增 `supabase/migrations/0005_profile_schema.sql`：`site_profile`／`profile_cases`／`profile_experience` 三張表，套用時直接寫入您的正式文案為已發布資料。
- 新增共用元件 `about-me-section.tsx`：首頁與 `/about` 頁共用，電腦版圖文左右25/75、手機版上下置中；代表合作案例自動比對既有業主頁決定是否可點擊（夜市王、大嘻哈時代2可點擊；苗博雅、誰先愛上他的目前無對應作品頁，顯示一般標籤）。
- 新增後台 `/admin/profile`：真正可操作的CRUD（姓名/定位/簡介多段文字/職務與超連結/代表案例排序/過往經歷排序/圖片上傳到Supabase Storage/草稿發布/即時預覽），不是假介面。
- 資料層 `getAboutProfile()` 有完整的連線失敗備援：Supabase未連接或讀取出錯都會安全退回本機備援文案，不會造成首頁空白。
- **驗證**：`tsc`／`build`／`lint` 皆通過，`STATIC_EXPORT=true` 重新驗證；瀏覽器實測1440px／768px／390px三種寬度，圖文排版、超連結、業主標籤皆正確，console無錯誤；後台編輯介面因Supabase尚未連線（見第17節待辦），改用暫時本機頁面驗證表單互動皆正常後已刪除該暫時頁面。
- **Git**：**尚未推送**，待您確認附上的桌機/平板/手機截圖與後台畫面無誤後再部署正式網站；屆時會與第17節的Supabase資料庫結構一起處理連線。

## 2026-12-17 — Supabase 專案連線啟動（第十二輪）

> 您完成 Supabase 免費專案申請（`chialing-portfolio-tokyo`，Tokyo），並提供 Project URL 與 Publishable Key，要求開始正式連線、補齊資料庫結構、提供可執行SQL、引導建立管理者帳號、匯入作品資料，並開始後台CMS開發。詳見 [PROJECT_PLAN.md 第19節](PROJECT_PLAN.md)。

- `web/.env.local` 已設定好 URL 與 Publishable Key（已用 `git check-ignore` 確認不會被git追蹤）；secret key 留給您自己貼入，不經過對話。
- 新增 `supabase/migrations/0006_site_settings.sql`：補上課程公告、聯絡資訊的資料庫結構，套用後直接帶入目前網站上的真實內容。
- 確認作品管理／觀看數據／業主管理／產業分類／個人品牌管理／課程公告／聯絡資訊，六大類內容都已經有對應的資料表（業主沿用「從作品 client_name 自動彙整」的既有設計，不另建表）。
- 改寫 `supabase/README.md` 為可直接照做的最終步驟版本。
- **Git**：**依您指示暫不推送、暫不部署**（含先前v0.18的ABOUT ME改版）。
- **接下來需要您親自操作**：`supabase/README.md` 步驟二（貼secret key）～步驟五（套用6份migration、建立管理者帳號、執行匯入腳本）。完成後請告訴我結果，我會開始建置並實測後台 Works 完整CRUD功能。

## 2026-12-17 — 三套獨立分類系統＋前台瀏覽／觀看數細節全面優化（第十三、十四輪）

> 您接連提出兩輪大改版需求：(1) 新增「依內容類型瀏覽」7大分類、三套分類系統彼此獨立、作品卡片統一三色標籤、全部作品頁交叉篩選、後台新增內容類型管理；(2) Hero增加6個服務標籤、業主卡片支援Logo、觀看數需分平台顯示並標示更新時間與典藏狀態、首頁展示數量可從後台調整、合作洽詢區塊優化。詳見 [PROJECT_PLAN.md 第20、21節](PROJECT_PLAN.md)。

- 新增 `supabase/migrations/0007_content_types.sql`（內容類型表＋7大類種子資料＋重新啟用既有的 `tags`/`work_tags` 次要標籤機制）與 `0008_clients_and_settings.sql`（業主Logo/排序/首頁顯示表＋`site_settings`新增首頁展示數量／合作洽詢文案欄位），皆為增量migration，不影響已套用的 `0001`～`0006`。
- 既有8支作品依您提供的對照表套用暫定內容類型分類（可在後台調整，原有產業/業主/網址/觀看數/成果描述皆未更動）；《麻克與林送夫》依您本輪確認改為Instagram與YouTube皆已典藏、沿用Google Drive備份連結。
- 前台新增「BROWSE BY CONTENT」首頁區塊、`/works/content/[內容類型]` 篩選頁、全部作品頁內容類型篩選＋清除篩選、Hero服務標籤（連結到對應篩選頁）、業主Logo卡片、作品詳情頁三色標籤與各平台觀看數更新時間、合作洽詢頁合作標籤與明顯Email按鈕、全部作品頁「載入更多」。
- 後台新增三個新管理頁：`/admin/content-types`（內容類型管理）、`/admin/clients`（業主管理，含Logo上傳）、`/admin/settings`（公告／展示數量／合作洽詢文案統一管理）。
- 更新 `web/scripts/import-works.mjs` 與匯入範本CSV：自動解析內容類型、寫入次要標籤、並把業主名稱自動補進 `clients` 表，匯入後後台業主管理即可直接看到並編輯。
- **發現並修正真實程式錯誤**：`.env.local` 填入真實Supabase連線資訊後，部分頁面在建置時用了依賴cookie的查詢方式而噴錯；已改用不依賴cookie的公開唯讀連線方式解決，後台頁面不受影響；另修正 `getWorkTags()` 查詢失敗時忘記退回本機備援資料的漏洞。
- **驗證**：`tsc`／`build`／`lint` 皆通過；`STATIC_EXPORT=true` 靜態匯出模式重新驗證，確認新頁面不會404；瀏覽器實測桌機1280px／手機390px寬度下首頁全區塊、全部作品頁交叉篩選、作品詳情頁、合作洽詢頁，以及三個新後台頁面（暫用本機假資料驗證表單互動後即刪除暫時頁面）皆正常運作。
- **⚠️ 重要說明（更正先前講法）**：正式網站是GitHub Pages純靜態網站，後台按「發布」只會存進Supabase，不會讓正式網站立刻更新，仍需要重新建置＋部署一次才會生效。這跟先前「個人品牌管理」階段「不需要重新部署」的說法有出入，已在 [PROJECT_PLAN.md 第21.7節](PROJECT_PLAN.md) 詳細更正說明，待您確認可接受「後台編輯確認後、再統一重新部署」的運作方式。
- **Git**：**尚未推送、尚未部署**，待您確認本回合附上的桌機/手機截圖、後台畫面、第21.7節的架構說明後，再依指示處理推送與正式網站部署。

## 2026-12-17 — 架構修正：前台即時讀取 Supabase＋後台改成靜態SPA（第十五輪）

> 您看完第21.7節「後台發布後仍須重新建置部署」的限制說明後，明確表示不符合您建立CMS的核心目標，並提出六大項具體要求：保留現有網站／前台改為即時讀取／解決新作品路由限制／資料安全（並要求說明如何在靜態環境下不靠middleware落實管理者權限）／效能與容錯／實際驗收九項測試。詳見 [PROJECT_PLAN.md 第22節](PROJECT_PLAN.md)。

- 新增 `web/src/lib/live-bundle.ts`（向 Supabase 查9張表，每張表各自獨立try/catch）與 `live-data-context.tsx`（`LiveDataProvider`），接到 `(public)/layout.tsx`：進站先顯示建置當下資料，瀏覽器載入完成後立刻要一次最新資料整批替換，之後每次分頁重新可見且超過15秒冷卻時間就再讀一次。
- 新增 `web/src/lib/urls.ts` 統一產生查詢字串網址（`/work/?id=`、`/works/?industry=&client=&content=`），全站所有作品／業主／分類連結改用這套網址，解決GitHub Pages無法為後台新增內容自動產生路徑型網址的限制；原本的路徑型網址（含各自的OG社群分享標籤）保留相容。
- 新增 `web/src/components/works/work-detail-view.tsx`（共用的作品詳情畫面，供查詢字串頁與舊路徑頁共用同一份邏輯）、`about-content.tsx`／`contact-content.tsx`（改讀即時資料）。
- **後台架構修正**：刪除 `web/src/middleware.ts`；新增 `use-admin-session.ts`（瀏覽器端用 Supabase Auth 判斷登入狀態，純粹是畫面體驗，不是安全機制）；`admin/layout.tsx` 與全部7個後台頁面改成瀏覽器端元件，直接用登入者身分查詢 Supabase；`.github/workflows/deploy-pages.yml` 不再移除後台資料夾，改為傳入建置用的Supabase公開金鑰環境變數。真正擋住未登入訪客的是資料庫本身既有的RLS規則（與程式碼／middleware無關），這點直接回答了您要求說明的「如何在靜態部署環境下落實管理者權限」。
- **測試中發現並修正一個設計缺陷**：原本「即時資料整批讀取失敗就整批不換」的寫法，若剛好在第一次讀取就全部失敗，會變成畫面直接清空（不符合您要求的「容錯」）；已改為逐表合併，讀取失敗的表維持原本顯示內容不變，只有真正成功的表才整批換上最新內容。
- **測試中發現並修正一個bug**：後台「是否為登入頁」的判斷式沒有考慮到網站統一設定的網址結尾斜線，導致在實際靜態匯出環境下登入頁被誤判，造成登入頁卡在讀取畫面出不來；已修正。
- **驗證**：`tsc --noEmit`／`npm run build`／`npm run lint` 皆通過；`STATIC_EXPORT=true` 靜態匯出重新驗證，後台這次跟著前台一起匯出成功（不再被移除）；用本機靜態伺服器模擬GitHub Pages環境，瀏覽器實測桌機1280px／手機375px寬度下首頁、作品詳情頁（含刻意捏造不存在的作品ID確認不會404）、後台登入導向、Supabase全面連線失敗時畫面維持原內容不清空，皆正常運作。
- **誠實揭露的限制**：剛發布、尚未經過下次重新建置的全新內容，開啟後內容本身正常顯示，但社群分享預覽圖會是網站預設圖，不是該作品專屬封面，需等下次重新建置才會補上；另外測試過程中發現您的 Supabase 專案目前資料庫層級讀不到任何資料表（`PGRST205`），這是連線設定本身尚未完成（migration可能尚未實際套用），不是這次新架構造成的問題，需要您確認後才能完整驗收後台實際CRUD操作（新增作品/改觀看數/新增業主/改分類/改ABOUTME/改公告/下架作品這7項）。
- **Git**：**尚未推送、尚未部署**，待您確認 PROJECT_PLAN.md 第22節說明、桌機/手機實際預覽畫面，並處理 GitHub Actions 所需的兩個新 Secrets 與 Supabase migration 確認後，再討論推送與部署。

## 2026-12-17 — 版面微調＋整合完整初始化SQL（第十六輪）

> 您確認 Supabase 專案的 SQL Editor 顯示 `public` schema底下確實0張表，要求整合一份完整的初始化SQL方便一次執行；同時提出四項前台視覺調整。

- 新增 `supabase/full_init.sql`：把 `migrations/0001`～`0008` 依正確順序整合成同一份檔案，內容逐字相同，純粹方便在 SQL Editor 一次貼上執行，不需要分8次複製貼上；`supabase/README.md` 同步新增「資料庫完全是空的」情況下的簡化步驟說明。
- 修正「BROWSE BY CONTENT」標題圖片比「BROWSE BY INDUSTRY」明顯大一號的問題：量測後發現 `title-content.png` 這張圖檔本身文字筆畫占圖片高度的比例（約97%）比其他標題圖（約86%）更滿，導致原本「依圖片整體高度同一倍率縮放」的公式換算出來的顯示大小不一致；修正為依實際筆畫高度校正，桌機/手機下兩個標題現在視覺大小一致。
- ABOUT ME 簡介文字改為手機/桌機皆一律靠左對齊（原本手機寬度是置中）；拿掉簡介文字下方的「代表合作案例」與「過往經歷」兩段列表，首頁與獨立 `/about` 頁、後台個人品牌管理的即時預覽三處共用同一份元件，一併同步更新；資料庫裡的 `profile_cases`／`profile_experience` 資料與後台編輯功能本身保留，只是前台不再顯示。
- 拿掉頁尾（全站footer）與獨立「聯絡」頁的「LET'S WORK TOGETHER」標題圖片，只保留下方的合作洽詢文案與聯絡方式（Email／Instagram／Threads），兩處皆為刪除顯示用的標題元件，其餘內容與連結不受影響。
- **驗證**：`tsc --noEmit`／`npm run build`／`npm run lint` 皆通過；瀏覽器實測確認 BROWSE BY CONTENT／INDUSTRY 標題大小一致、ABOUT ME 文字靠左且案例/經歷列表已移除、頁尾與聯絡頁皆無「LET'S WORK TOGETHER」標題。
- **Git**：依您明確指示「完成後更新到github」，本輪完成後會推送並觸發 GitHub Actions 部署正式網站（含前面第22節的架構修正一併推送）。

## 2026-12-17 — 前台視覺微調第二輪：標題字體、ABOUT ME圖片、區塊間距（第十七輪）

> 您附上實際網站截圖，指出 BROWSE BY CONTENT 標題字體跟其他標題不一致、ABOUT ME 人物圖片太大造成留白、三個 BROWSE 區塊間距可以更緊湊、內容類型卡片跟產業分類卡片樣式不一致。

- **BROWSE BY CONTENT 標題字體**：檢查後確認問題比原本以為的更根本——這張 `title-content.png` 從一開始就不在原始設計素材（`design-reference/assets/titles/`）裡，是「內容類型瀏覽」這個後來才新增的功能臨時產生的替代圖，字體風格跟其他9張本來就不同（逐一比對位元組大小，確認其他9張標題圖都跟原始設計素材完全一致，沒有遺失或被替換）。先向您回報這個發現，您提供了原始設計檔 `design-reference/browse-by-content.png` 後，用瀏覽器canvas精準量測文字筆畫邊界、裁掉多餘透明留白、依比例縮放，讓四周留白比例跟 BROWSE BY INDUSTRY／CLIENT 完全一致（皆為173px原始高度、12px上下左右留白、149px文字筆畫高），不再需要任何縮放補償或替代字型。
- **ABOUT ME 人物圖片縮小**：圖片欄位改成跟著右側文字欄位的實際高度走（CSS `items-stretch`＋圖片`h-full`＋`object-contain`），不再用固定25%寬度撐出圖片本身的高度；桌機版圖片不會再比文字欄位高、兩者垂直置中；手機版圖片寬度固定在160px（140~180px範圍內）；日後後台更新人物圖片套用的是同一份元件，自動套用相同限制。
- **三個 BROWSE 區塊垂直留白縮減**：產業／內容類型／業主三個區塊改成共用一個較窄的間距容器，彼此之間的留白比其他區塊更緊湊，但跟排行榜／近期作品的距離不變。
- **內容類型卡片與產業分類卡片樣式統一**：原本兩種卡片的內距、圖示圓圈大小、文字字級、是否有箭頭都不一致；已把內容類型卡片的樣式對齊產業分類卡片（同樣的郵票邊框、圖示圓圈大小、文字層級、箭頭樣式），只有圖示本身保留原本的深藍色符號設計；業主分類卡片的淺紫色底色維持不變，繼續跟另外兩套分類系統做區隔。
- **驗證**：`tsc --noEmit`／`npm run build`／`STATIC_EXPORT=true npm run build`／`npm run lint` 皆通過；瀏覽器實測桌機1280px／手機375px寬度下，三個標題視覺大小與字體完全一致、ABOUT ME圖片不再撐高區塊且置中對齊、區塊間距與卡片樣式符合要求。
- **Git**：依您指示「完成後直接部署」，本輪完成後會推送並觸發 GitHub Actions 部署正式網站。

## 2026-12-17 — 更新社群分享縮圖（Open Graph Image）（第十八輪）

> 您提供新的縮圖設計檔 `design-reference/og-image-v2.png`，要求設為正式網站 LINE／Messenger／Facebook／Threads 分享時顯示的縮圖。

- 原始設計檔尺寸 1734×907，跟 Open Graph 標準尺寸 1200×630 的比例只差一點點（裁掉左右各3px，幾乎無感），用這個方式對齊到剛好 1200×630，沒有拉伸變形構圖。
- 新檔案存成 `web/public/og-v2.jpg`（新檔名，跟原本的 `og.jpg`不同，確保各平台重新抓取而不是沿用舊快取版本的縮圖）；原本的 `og.jpg`保留在原地未刪除，只是不再被任何頁面引用。
- `web/src/app/layout.tsx` 的 `og:image`／`og:image:width`／`og:image:height`／`twitter:image` 全部改指向新檔案，且改用完整的 HTTPS 絕對網址（`https://chialing-dohui.github.io/og-v2.jpg`），不是原本的相對路徑，確保所有分享平台都能正確讀取。
- favicon、網站名稱、其他前台版面皆未變動。
- **驗證**：`tsc --noEmit`／`npm run lint`／`STATIC_EXPORT=true npm run build` 皆通過；檢查實際建置輸出的 HTML，確認 `og:image`系列標籤內容正確；瀏覽器實測首頁畫面、favicon、網站標題皆不受影響。
- **Git**：依您指示「完成測試後直接commit、push並重新部署」。

## 2026-12-17 — 連上真正的Supabase後正式網站內容恢復（第二十輪）

> GitHub Actions Secrets、`0009_api_grants.sql`（含 service_role）、8支作品匯入全部完成後，正式網站第一次真正連上 Supabase，結果因為8支作品都是草稿狀態，前台整個空掉；您要求優先恢復內容，暫緩其他新功能。

- **資料庫端修正**（直接透過受控的本機 service_role 連線執行，沒有關閉RLS、沒有新增GRANT範圍）：把原本已公開展示的8支作品（且僅限這8支，逐一核對標題）狀態改為 `published`；修正後立即核對「沒有其他作品被誤發布」。
- **四大產業分類文字修正**：發現 `0003_seed_categories.sql` 當初寫入資料庫的 `display_name_full` 文字（例如「品牌／產品開箱、活動紀錄、品牌日常」）比原本設計確認、也是前台本機備援資料（`works-data.ts`）使用的簡短版本（「品牌／商業合作」）長很多，這是文字被截斷的根本原因；已更新資料庫現有資料，並同步修正 `0003_seed_categories.sql`／`full_init.sql`，避免之後重新初始化又出現一樣的問題。
- **前端小修正**：即使换回正確的短文字，在部分螢幕寬度下仍會些微超出卡片寬度被省略號截斷；`CategoryCard`（產業分類卡片）文字改成允許換行而不是單行省略，徹底解決截斷問題；內容類型卡片維持原本省略號設計不變（手機版換行會變得很擠，且這次沒有被反映有問題，所以不動）。
- **驗證**：`tsc --noEmit`／`npm run lint`／`npm run build`／`STATIC_EXPORT=true npm run build` 皆通過；用匯入真實資料的本機靜態匯出，實測桌機1280px／手機375px寬度下 REELS RANKING／BROWSE BY INDUSTRY／BROWSE BY CONTENT／BROWSE BY CLIENT／LATEST WORKS 皆正常顯示、《麻克與林送夫》101萬觀看數數字未受影響、四大產業分類文字不再截斷。
- **已知待辦，下一輪處理**：《麻克與林送夫》的101萬觀看數目前仍存在 `instagram_view_count` 欄位（匯入腳本沿用舊欄位），語意上不準確（該作品兩平台皆已典藏，數字應歸類為「手動歷史觀看數」，不綁定單一平台）；這個需要在接下來的作品管理後台表單開發時，一併新增對應的資料庫欄位才能正確遷移，不是這一輪資料庫文字修正能處理的範圍，先維持現狀不遺失數字。
- **Git**：依您指示，完成驗證後直接推送並部署正式網站。

## 2026-12-17 — 標題圖片拼接修正／業主卡片簡化／ABOUT ME新增超連結（第二十一輪）

> 您提供第三版 BROWSE BY CONTENT 設計檔，但量測後發現「BROWSE BY」字距仍跟 INDUSTRY／CLIENT 有約5%落差；同時要求簡化業主卡片（拿掉Logo/頭像）、個人簡介新增一個超連結。

- **BROWSE BY CONTENT 標題圖片**：依您指示的備案方案處理——「BROWSE BY」直接沿用 `title-industry.png` 的原始像素（逐像素相同，保證一致），「CONTENT」才取自您提供的第三版設計檔、依比例縮放後拼接上去，字距比照其他標題的既有間距慣例。實際量測筆畫高度、拼接後在正式顯示大小下比對，三個標題視覺一致。
- **BROWSE BY CLIENT 簡化**：拿掉業主卡片左側的Logo／圓形姓名縮寫圖示，只保留業主名稱、作品數量、箭頭；拿掉「依合作業主瀏覽作品」說明文字；卡片改成更緊湊的內距；桌機版網格改成最多6欄（原本最多5欄）。後台業主管理同步拿掉Logo上傳／預覽／更換的介面，只保留名稱、排序、首頁顯示、作品數量（自動計算）；`logo_url`欄位本身保留在資料庫，沒有刪除，只是編輯介面不再讀寫它。
- **ABOUT ME 新增超連結**：個人簡介第一段的「《加個零社群觀察》」加上連結 `https://www.instagram.com/dohui_diary/`，跟原本《大誌》連結使用同一套底線樣式、同樣開新分頁；首頁與獨立「關於我」頁共用同一份元件，自動同步；後台「個人品牌管理」的簡介欄位本來就是純文字輸入，原本只有「目前職務」欄位的輸入框下方有連結語法提示，這次也幫簡介欄位加上同樣的提示文字，方便您之後自行修改連結文字或網址。
- **驗證**：`tsc --noEmit`／`npm run lint`／`npm run build`／`STATIC_EXPORT=true npm run build` 皆通過；瀏覽器實測桌機1280px／手機375px寬度，確認三個標題一致、業主卡片無圖片且桌機6欄排列、ABOUT ME兩個超連結皆可點擊並正確開新分頁。
- **Git**：依您指示本次授權直接更新正式網站，完成驗證後直接推送並部署。

## 2026-12-17 — Phase 4 真正可操作的作品管理CMS上線（第二十二輪）

> 這幾輪在本機（指向您真實資料庫）反覆開發、測試、修正「儲存失敗」等問題，過程中沒有及時推送到GitHub，導致您在正式網站上看到的後台一直是舊版唯讀預覽，造成「功能退版」的誤解——其實正式網站的程式碼從頭到尾沒有變過，只是這一大批功能現在才第一次真正推送上線。您的資料完全沒有受影響（苗博雅的作品、101萬歷史觀看數都確認還在）。

- **後台整體改版**：拿掉前台Y2K視覺，改成淺灰底／白色卡片／深藍色按鈕的簡潔管理介面；桌機固定左側導覽列，手機可收合選單；右上角提供返回網站／登出。導覽列簡化為：後台總覽、作品管理、產業分類管理、內容類型管理、業主管理、個人品牌管理／ABOUT ME、網站設定——拿掉「特殊企劃系列」（後台頁面與導覽列皆移除；原本就沒有前台入口連結，資料庫欄位與既有作品皆保留，沒有執行任何刪除）。
- **作品管理真正CRUD**：列表支援搜尋／產業／內容類型／業主／狀態篩選、排序、批次發布；封面縮圖、各項數據、中文狀態標籤（草稿／已發布）、編輯／預覽／發布/取消發布／刪除皆為真正操作。新增/編輯表單涵蓋先前確認的所有欄位，封面可手動上傳或自動取得（YouTube用官方oEmbed+Data API；Instagram沒有安全的免金鑰官方端點，誠實標示為手動上傳）、「立即更新觀看數」串接YouTube Data API（需您自行設定有HTTP referrer限制的金鑰，見`web/src/lib/youtube-views.ts`說明）。
- **產業分類管理（新頁面）**：比照內容類型管理，支援新增/編輯/排序/顯示隱藏/刪除（刪除時資料庫已有 on delete set null 保護，不會牽連刪除作品）。
- **業主管理簡化**：拿掉Logo/頭像上傳介面，只保留名稱/排序/顯示/作品數量。
- **錯誤訊息全面改善**：新增 `web/src/lib/admin-error.ts`，把Supabase原始錯誤代碼轉成具體繁中說明（缺欄位/權限不足/格式錯誤等），套用到作品、分類、內容類型、業主、個人品牌、網站設定全部後台功能；儲存失敗不清空已填寫內容與封面；防止重複送出。
- **修正真正的「儲存失敗」根因**：`work-form`用到的 `instagram_status`／`youtube_status`／`manual_historical_view_count`／`categories.is_visible` 等新欄位，程式碼寫好了但正式資料庫從未執行對應migration；已提供 `supabase/phase4_schema_additions.sql` 讓您一次執行補齊，並新增 `web/scripts/check-schema.mjs`——往後任何新增欄位/資料表的功能，都必須先跑這支腳本確認全部通過，才能宣告「完成」，避免再次發生同樣的落差。
- **內容類型八大分類**：確認並補齊您指定的8個分類（新增「產品開箱與體驗｜Product Review」，原本遺漏；其餘7個分類名稱逐一核對更新），CHARGESPOT作品改列到「產品開箱與體驗」。前台「BROWSE BY CONTENT」改成完全依資料庫`is_visible`顯示（拿掉舊的「沒有作品就不顯示」邏輯），桌機固定4欄×2排、手機2欄，卡片中英文名稱皆單行省略，高度一致；分類/內容類型/業主頁面0筆作品時顯示「作品陸續更新中」而非空白。
- **觀看數顯示重新設計**：作品卡片IG／YT觀看數分開顯示、不合併；典藏作品（兩平台皆無網址）顯示獨立的「典藏＋歷史觀看數」標示；排行榜排序依據改成「IG觀看數，沒有則退而使用已確認的典藏歷史觀看數」，兩者皆無的作品正常不進榜單，但仍出現在近期作品／分類／業主頁面。修正《麻克與林送夫》先前誤留在 `instagram_view_count` 的101萬數字，改存入正確的 `manual_historical_view_count`，兩平台標記為「典藏」。
- **誤修正記錄**：上一輪誤判產業分類／內容類型的資料差異是「資料損毀」並嘗試改回舊版7分類，這份判斷是錯的——那其實是您（或協助過程中的某個步驟）已經在準備的新版8分類資料，我不清楚實際來源；這輪已經依您提供的完整8分類清單重新核對修正，沒有遺失任何作品的分類歸屬。
- **驗證**：`tsc --noEmit`／`npm run lint`／`npm run build`／`STATIC_EXPORT=true npm run build`／`check-schema.mjs` 全數通過；瀏覽器實測桌機1280px／手機375px寬度下，作品管理新增/編輯/發布/取消發布/刪除、8分類正確顯示＋空白分類顯示「作品陸續更新中」、觀看數分開顯示與典藏標示、現有9支作品資料完整無誤。
- **Git**：依您指示，這是本輪第一次把Phase 4這整批後台CRUD功能實際推送並部署到正式網站；請在正式網址（非localhost）重新測試登入與各項操作。

## 2026-12-17 — 七大項全面優化：觀看數排序統一／作品詳情頁改版／返回導覽／首頁16支作品／獲獎紀錄／SEO與GA4／效能優化（第二十三輪）

> 您提出一份完整的7大項需求（含兩張作品詳情頁與AWARDS卡片的設計稿），要求在保留現有Y2K視覺、標題圖、資料與後台CMS的前提下，修正排序一致性、改版作品詳情頁、補齊返回導覽、修正首頁只顯示8支作品的問題、新增獲獎紀錄、補強SEO/GA4/效能，並完整回歸測試後才部署。

- **01 觀看數排序統一**：抽成單一共用函式 `rankingViewCount()`／`compareWorksByRanking()`（`web/src/lib/view-count.ts`），規則統一為「IG觀看數 → 沒有則用已確認的典藏歷史觀看數 → 兩者皆無排最後」，全站排行榜／近期作品／分類／業主頁一致套用，不再有兩套各自為政的排序邏輯。
- **02 作品詳情頁改版**：依您提供的設計稿重做——桌機左右兩欄（左側9:16封面約35%寬、捲動時黏住；右側標題/分類標籤/IG與YT各自獨立的深藍色大數字觀看卡/文字說明/前往觀看按鈕），手機版改回上下堆疊；下方新增「Related Works」相關作品區（同業主優先，沒有同業主作品時退而找同內容類型、最多桌機6支/手機3支、永遠排除目前這支、只列已發布作品）。
- **03 返回與延伸瀏覽導覽**：關於我／聯絡／各分類頁統一補上「← 返回作品集」；作品詳情頁新增「更多「業主名稱」的作品 →」；從 `/works/` 篩選後進入作品詳情、按瀏覽器返回會保留原本的篩選條件與捲動位置（`works-browser.tsx` 用 `router.replace` 把篩選狀態同步進網址，讓每次篩選變成獨立的瀏覽紀錄）。
- **04 首頁WORKS區塊只顯示8支的bug**：修正 `selectRankedWorks()` 原本會把「沒有任何觀看數資料」的作品整個濾掉的邏輯（這些作品現在正常排最後，不會被濾除也不會用假資料填充），首頁桌機恢復正常顯示滿8欄×2排＝16支、平板4~5欄、手機3欄×6。
- **05 新增AWARDS獲獎紀錄**：新資料表 `profile_awards`（名稱/頒獎單位/年份可空/說明可空/連結可空/排序/顯示開關），RLS與GRANT比照現有 `profile_cases`／`content_types` 慣例；後台新增「獲獎紀錄」逐筆獨立儲存/刪除/排序的編輯區塊（`web/src/components/admin/awards-editor.tsx`），跟現有「過往經歷」分開、不互相干擾；前台「關於我」頁在簡介下方新增小巧的🏆列表，沒有資料時完全不顯示（不編造內容）。**這個資料表尚未建立在正式資料庫**，程式碼已確認在資料表不存在時完全不影響其他個人品牌資料的即時更新，不會造成任何畫面錯誤——麻煩您執行 [0013_profile_awards.sql](supabase/migrations/0013_profile_awards.sql)，`node scripts/check-schema.mjs` 這次也新增了 `profile_awards` 的檢查項目，執行完migration後可以用這支腳本確認。
- **06A SEO**：補齊各頁 Title/Meta Description/OG；新增 Organization、BreadcrumbList結構化資料；新發布作品專用的 `/work/?id=` 後備網址加上 `noindex`（避免跟正式作品網址被搜尋引擎當成重複/空洞頁面）；後台 `/admin` 整段加上頁面層級 `noindex,nofollow`；sitemap.xml補上原本漏掉的「內容類型頁」與（正式連Supabase時）「業主頁」。**誠實揭露既有限制**：`/works/`、各分類/業主頁、新作品的查詢字串網址，內容都是進站後才用JavaScript向Supabase抓取，重新部署之前搜尋引擎看到的是空白或骨架畫面，無法索引「上次部署後才發布」的新作品——這是純靜態GitHub Pages架構的根本限制，非本輪能解決，但已順手補上骨架畫面降低對使用者與爬蟲的衝擊（見下方效能項目）。
- **06B GA4**：新增完整事件追蹤（分類/內容/業主點擊、排序切換、搜尋、瀏覽全部作品、IG/YT連結點擊、聯絡/課程/社群連結點擊等），避免SPA導覽重複計算page_view，後台與本機測試環境自動排除，有簡單的同意橫幅，沒設定ID時完全不影響網站運作。**需要您提供**：到 Google Analytics 建立GA4資源取得Measurement ID（格式`G-XXXXXXXXXX`），設到 `web/.env.local` 與 GitHub Actions Secrets 的 `NEXT_PUBLIC_GA_MEASUREMENT_ID`。
- **06C 效能**：用Lighthouse實測（本機靜態匯出版本）揪出首頁兩張設計素材圖片（hero-collage、hero-dv-camera）原始檔案高達1.7~1.9MB但顯示尺寸很小，重新壓縮為正確尺寸的WebP後，首頁Performance 52→100、LCP 3.6s→0.7s；全部作品頁原本因為Suspense沒有骨架畫面，造成版面在JavaScript執行完才跳出內容（CLS 0.226），補上骨架畫面後降到0.075。新增圖片上傳自動壓縮（封面/頭像上傳時自動縮小轉WebP），僅影響之後新上傳的素材，**既有Supabase雲端上的作品封面維持原樣**，未經您同意不會重新處理雲端既有素材。
- **驗證**：`tsc --noEmit`／`npm run lint`／`npm run build`／`STATIC_EXPORT=true npm run build` 皆通過；瀏覽器實測桌機1280px／平板768px／手機390px三種寬度下，排序一致性、作品詳情頁改版、返回導覽與篩選狀態保留（含瀏覽器原生「上一頁」）、首頁16支作品、搜尋/篩選功能、相關作品區塊、獲獎紀錄在資料表不存在時完全不影響其他畫面，皆正常運作；Lighthouse前後對照數據如上。
- **尚待您確認／處理**：(1) 執行 `0013_profile_awards.sql`；(2) 提供GA4 Measurement ID；(3) 後台登入與CRUD操作涉及您的真實帳號密碼，基於安全規則我不會自己輸入，麻煩您用正式網址實際測試一次作品/分類/業主/個人品牌的新增編輯刪除功能。
- **Git**：依您指示「完成後直接commit、push及部署，等待GitHub Actions成功完成，使用正式網站進行最終實際測試」，本輪完成後會推送並部署；AWARDS功能即使資料表還沒建立也不影響其他功能，可以安全地一併部署，等您執行migration後會自動顯示，不需要重新部署。

## 2026-12-18 — 分類卡片UI優化：移除裝飾性圖示／三色分類識別／手機等高修正（第二十四輪）

> 您提出6點UI優化需求：移除BROWSE BY INDUSTRY／CONTENT卡片左側emoji與圓形框、三種分類系統改用背景色區別（沿用作品卡片既有的藍/杏橘/紫配色）、修正手機版業主卡片因文字換行造成同排高度不一致的問題、確認響應式排版、同步後台、完整測試後部署。

- **移除裝飾圖示**：`CategoryCard`（產業分類）拿掉左側emoji圖示與圓形外框，`ContentTypeCard`（內容類型）拿掉左側符號圖示與圓形外框，皆未用新圖示取代；兩個分類頁（`/works/[category]`、`/works/content/[contentType]`）的H1標題也同步拿掉原本前綴的emoji。後台左側導覽列（`admin/layout.tsx`）與「內容類型管理」的圖示編輯欄位一併移除（資料庫`content_types.icon`欄位保留，只是後台不再提供編輯介面，避免影響既有資料）。保留播放鍵、返回箭頭、排序箭頭、清除篩選✕等有實際操作意義的功能圖示。
- **三色分類識別**：三種分類卡片背景色改成跟作品卡片上的分類標籤完全一致的配色（`ui-constants.ts`既有的`CATEGORY_TAG_CLASS`/`CONTENT_TAG_CLASS`/`CLIENT_TAG_CLASS`）——INDUSTRY淺藍、CONTENT淺杏橘、CLIENT淺紫（業主卡片原本就是淺紫，這次把色號對齊到跟作品卡片標籤完全相同），hover陰影也改成各自色系（不再是統一的深藍色陰影）。`StampCard`共用元件拿掉原本寫死的白底與陰影色，改由呼叫端各自指定，不互相污染。
- **手機版卡片等高修正**：三個區塊的卡片格線新增`h-full`貫穿Link→卡片本體，讓CSS Grid預設的「同排等高」效果能夠真正套用到卡片本身（而不是只套用到看不見的外層格線），長名稱換行後，同排其他卡片會自動跟著變高，不再裁切或強制固定高度。
- **響應式修正**：BROWSE BY INDUSTRY的手機版欄數從原本1欄修正為2欄（跟CONTENT、CLIENT一致），桌機版4欄配置不變；三個區塊皆允許長文字自然換行，不使用省略號截斷。
- **驗證**：`tsc --noEmit`／`npm run lint`／`npm run build`／`STATIC_EXPORT=true npm run build`皆通過；瀏覽器實測360px／375px／390px／430px（以375/360代表）／768px／1280px／1440px，確認三色分類正確顯示、手機雙欄排列、「張景嵐 / m̄enom̄eno」換行後與同排「夜市王」卡片等高對齊、無水平溢出。後台圖示移除與欄位變更已透過程式碼審查與型別檢查確認，實際登入畫面需要您的帳密，基於安全規則未親自測試，麻煩您用正式網址確認一次。
- **Git**：依您指示完成驗證後直接推送並部署正式網站。

## 2026-12-18 — COURSES & WORKSHOPS課程區塊／導覽列四項精簡／首頁服務標籤與職稱納入後台（第二十五輪）

> 這一輪您陸續提出四個需求：(1) 新增完整的「COURSES & WORKSHOPS」課程與講座首頁區塊＋後台課程管理；(2) 導覽列精簡為「作品集／{年份}課程與講座／關於我／聯絡」四項，拿掉原本四個產業分類連結；(3) 首頁主視覺下方職稱文字與ABOUT ME統一為「短影音編導｜創意企劃｜內容策略｜後製剪輯」；(4) 首頁主視覺下方六個服務標籤與職稱文字，一併改為後台「個人品牌管理」可管理的資料。

- **COURSES & WORKSHOPS（新區塊＋新資料表）**：新增 `courses`／`course_sessions` 兩張表（[0014_courses.sql](supabase/migrations/0014_courses.sql)），一門課程底下可以掛多個開課場次（不需要為每個城市重複建立課程）。前台卡片放在BROWSE BY CLIENT下方、ABOUT ME上方，桌機左圖右資訊、手機上圖下資訊；場次表格「日期｜時間｜場地」三欄，日期統一顯示`YYYY/MM/DD（星期）`完整年份格式（手機版也不省略）、時間24小時制、星期由日期自動計算（不可手動編輯）、預設依開課日期由近到遠排序，只顯示今天（台灣時區）以後、且後台設為「公開」的場次，已過期或隱藏場次不顯示但資料庫保留；場地留空時顯示「場地待公布」。「課程資訊與報名 →」按鈕開新分頁連到後台設定的報名網址（預設為您的課程網站）。卡片下方新增獨立的「企業內訓・團體工作坊・講座邀約」橫幅＋「合作洽詢 →」按鈕，直接開啟`mailto:`收件程式，Email地址只用來組出連結、不會顯示在前台文字裡；即使目前沒有任何開課中的課程，這個橫幅仍會獨立顯示（只要後台沒關閉）。新增標題圖`title-courses.png`（比照既有標題圖片裁切慣例，149px字高/12px留白/173px總高）。
- **COURSES & WORKSHOPS（後台管理，新頁面）**：新增「課程與講座管理」列表頁與編輯頁（`/admin/courses`），欄位涵蓋課程名稱/副標題/簡介/照片/費用（選填）/報名網址/招生狀態/排序/草稿-公開-隱藏三態；每門課程底下可新增/編輯/刪除任意數量的開課場次（日期/開始時間/結束時間/城市/場地名稱/場地地址或交通資訊/招生狀態/公開切換），場次固定依日期排序、不開放手動排序。課程照片沿用既有的共用 `media` Storage空間（`courses/`路徑前綴），上傳時自動壓縮。後台「網站設定」頁新增「企業講座與合作洽詢」區塊，可開關整個企業講座橫幅、設定服務名稱/收件Email/按鈕文字。
- **種子資料**：您目前真實開課中的「手機剪輯實體課」，已與您的課程網站 `dohuidiary.pocketsite.app` 逐筆核對（台北2/13、2/21，高雄2/28，皆13:00–17:00），確認年份為2027年（用場次對應星期反推驗證），寫入migration的種子資料裡，沒有自行編造任何場地地址。
- **導覽列精簡**：拿掉「影視娛樂／品牌商業／個人生活／公共議題」四個分類連結（這些分類仍可從首頁BROWSE BY INDUSTRY區塊進入，沒有被移除功能，只是不再重複出現在導覽列），改成「作品集」「{課程與講座標籤}」「關於我」「聯絡」四項，前三項是首頁區塊錨點（從任何內頁點擊會先導回首頁，再捲動到對應區塊），「聯絡」維持原本的獨立頁面連結。桌機／手機導覽列同步調整，字體/顏色/大小維持原樣，只調整間距。「課程與講座」這個項目的文字由後台「網站設定」的`nav_courses_label`欄位管理（預設「2027 課程與講座」），方便之後年份更動不需要改程式碼。
- **首頁職稱文字與服務標籤納入後台**：首頁主視覺下方的職稱文字，原本是跟ABOUT ME各自獨立寫死的兩份文字，這次統一直接讀取同一個`site_profile.title_primary`欄位（後台「個人品牌管理」改一次，首頁與ABOUT ME會同步更新），文字同步更新為「短影音編導｜創意企劃｜內容策略｜後製剪輯」。六個服務標籤（短影音企劃製作／品牌內容行銷／商業廣告素材／人物日常紀實／公共議題溝通／企業講座與課程）原本寫死在程式碼裡，改成新資料表 `profile_services`（[0015_profile_services.sql](supabase/migrations/0015_profile_services.sql)），後台「個人品牌管理」新增逐列獨立新增/編輯/刪除/排序/顯示切換的「服務項目」編輯區塊，跟既有「獲獎紀錄」同一套操作模式；標籤本身配色/字體/手機換行等視覺樣式完全不變，也沒有跟產業分類/內容分類共用資料或元件。
- **資料庫尚未設定時的安全退回**：這兩份migration都還沒有在正式資料庫執行，前台已確認：課程卡片／企業講座橫幅在資料表不存在時完全不顯示（不是顯示錯誤或空殼），職稱文字與服務標籤退回程式碼內建的目前真實文案，不會造成畫面破版或空白；`node scripts/check-schema.mjs` 已同步新增 `courses`／`course_sessions`／`profile_services` 與`site_settings`新欄位的檢查項目，目前執行結果正確顯示這幾項「尚未建立」。
- **驗證**：`tsc --noEmit`／`npm run lint`／`npm run build`／`STATIC_EXPORT=true npm run build`皆通過；本機靜態匯出＋瀏覽器實測桌機與375px手機寬度，確認職稱文字與ABOUT ME同步更新、導覽列四項正確連結與手機選單樣式、首頁其餘區塊（產業/內容/業主分類、作品排行、ABOUT ME）未受影響、`/admin/courses`等新後台頁面在未登入時正確導向登入頁（沒有因新功能而報錯）。
- **尚待您確認／處理**：(1) 請執行 [0014_courses.sql](supabase/migrations/0014_courses.sql) 與 [0015_profile_services.sql](supabase/migrations/0015_profile_services.sql)（請依序執行，0014在前、0015在後），執行後 `node scripts/check-schema.mjs` 應全部顯示✅；(2) migration執行後，麻煩實際用正式帳密登入後台，測試課程新增/編輯/刪除/場次管理、服務標籤編輯、企業講座設定是否正常儲存（基於安全規則我不會輸入您的密碼，無法自己完成這一步）；(3) 確認前台COURES & WORKSHOPS卡片、企業合作洽詢按鈕、新版導覽列在正式網站上實際顯示正常。
- **Git**：依您指示完成驗證後直接推送並部署正式網站。

## 2026-12-18 — 修正服務標籤因migration未執行而消失的問題（第二十六輪）

> 您回報部署後正式網站上：「2027 課程與講座」導覽點擊後沒有對應區塊、COURSES & WORKSHOPS整個區塊未顯示、企業內訓橫幅未顯示、首頁六個服務標籤也消失了；ABOUT ME／AWARDS／作品集正常。要求立即檢查migration是否套用、資料表/GRANT/RLS是否正常、是否因條件式渲染被整個隱藏，並提供完整SQL指令（不要只給檔名）。

- **檢查結果**：用正式Supabase憑證實際執行 `node scripts/check-schema.mjs`，確認上一輪送給您的兩份migration（`0014_courses.sql`、`0015_profile_services.sql`）**還沒有在正式資料庫執行**——`courses`／`course_sessions`／`profile_services`三張表、`site_settings`的新欄位皆顯示「資料表不存在」。這是症狀1～4（課程區塊、企業橫幅、導覽錨點）的唯一原因，GRANT／RLS語法本身沒有問題（這兩份migration已經包含完整的GRANT與RLS政策，只是整份檔案都還沒執行過，不是部分欄位或權限漏掉）。
- **找到並修正一個真正的程式碼bug（症狀5：服務標籤消失）**：`profile_services`查詢失敗時（資料表不存在），原本的程式碼會直接把服務標籤陣列設為空陣列`[]`，導致首頁主視覺下方六個標籤完全消失——這點不符合您「服務項目不得因資料庫查詢失敗而無聲消失」的要求（獲獎紀錄`profile_awards`刻意設計成失敗時顯示空陣列是合理的，因為本來就沒有獎項的本機備援文案；但服務標籤不一樣，這六個標籤原本就是真實內容，只是這一輪才搬進資料庫，失敗時應該退回原本的文字，不是變成空白）。修正：[`profile-data.ts`](web/src/lib/profile-data.ts)（建置階段）與[`live-bundle.ts`](web/src/lib/live-bundle.ts)（瀏覽器即時讀取）新增 `localFallbackServices()`，查詢「真的失敗」（例如資料表不存在）時退回這份本機備援標籤；查詢「成功但目前就是零筆」（例如您在後台把全部標籤都隱藏了）時，仍然照實顯示空——這兩種狀況用「有沒有`error`／`services`是不是`undefined`」正確區分，不會把您刻意隱藏標籤的操作誤判成錯誤而強制顯示備援內容。
- **企業內訓橫幅、COURES & WORKSHOPS區塊本身不需要改程式碼**：這兩者在程式碼上已經符合您的要求（課程卡片與企業橫幅各自獨立判斷，企業橫幅只要後台`corporate_section_enabled`開著就會顯示，不受課程是否存在影響），會在migration執行後自動恢復正常，不是程式邏輯錯誤。
- **已附上完整SQL指令**（直接貼在對話裡，不是只給檔名），請依序在Supabase SQL Editor執行：先0014_courses.sql，再0015_profile_services.sql。
- **驗證**：`tsc --noEmit`／`npm run lint`／`STATIC_EXPORT=true npm run build`（用正式Supabase憑證、migration尚未套用的狀態下建置）皆通過；檢查建置輸出的`out/index.html`，確認六個服務標籤文字正確出現（修正前會是空白）；本機靜態匯出＋瀏覽器實測，確認導覽列、職稱文字、服務標籤、WORKS排行等其餘區塊皆正常，COURSES & WORKSHOPS區塊在資料表仍不存在時正確地「安全不顯示」（不是破版或報錯），符合migration執行前的預期行為。
- **尚待您確認／處理**：(1) 執行兩份migration（SQL已直接附上）；(2) 執行後跑一次 `node scripts/check-schema.mjs` 確認全部✅；(3) 用正式網址實際確認COURSES & WORKSHOPS卡片、企業合作洽詢按鈕、導覽列錨點、六個服務標籤皆正常顯示。
- **Git**：完成驗證後直接推送並部署正式網站。

## 2026-12-18 — 執行migration前的6點安全性修正（第二十七輪）

> 您要求在執行0014/0015之前先確認並修正6點：課程網址不得含Markdown語法、服務項目連結須確認實際可開啟不404、RLS須收緊為只有授權管理者（不只是判斷authenticated）、SQL須支援安全重複執行（含CREATE POLICY）、確認三個場次日期星期正確、確認不影響既有作品/觀看數/個人品牌/獲獎資料。

- **逐項檢查結果**：(1)(2)(5)(6) 檢查後確認原本的SQL與資料本來就符合要求，不需要修改——課程網址/服務連結本來就是存純網址（不是Markdown），實際用`curl`對正式網站六個連結逐一測試皆回傳200（不是404）；三個場次日期用系統時間函式反查，`2027/02/13`確認是星期六、`2027/02/21`與`2027/02/28`確認是星期日，與您提供的星期完全一致；兩份migration從頭到尾都是新增表／新增欄位／用`where not exists`防重複的種子資料，完全沒有任何語句觸碰`works`／`work_metrics_history`／`site_profile`既有欄位（只新增`title_primary`的文字更新，是上一輪就已經要求的）／`profile_awards`，不影響既有資料。
- **(3) 真的需要修正的問題——RLS收緊**：原本`courses`/`course_sessions`/`profile_services`的管理寫入政策跟全站其他13張既有表一樣，只判斷`auth.role() = 'authenticated'`（有沒有登入），沒有進一步確認「是不是您本人」。新增`is_authorized_admin()`函式，明確檢查登入帳號的Email必須是您用來登入`/admin`後台的帳號（`chialing@pluszeroplanet.tw`，已向您確認），這兩張新表的讀取政策（判斷草稿/隱藏是否可見）與寫入政策全部改用這個函式。這個收緊目前只套用在這一輪新增的表，沒有回頭修改既有13張表共用的`auth.role() = 'authenticated'`寫法（那是從第一輪就已經上線使用、全站一致的既有慣例，不在這次「執行0014/0015前」的範圍內；如果您也想收緊既有表，請另外告訴我，我會用同一個函式比照辦理）。
- **(4) 真的需要修正的問題——CREATE POLICY重複執行會報錯**：Postgres的`create policy`不支援`if not exists`，原本的寫法如果不小心重複執行（例如SQL Editor不小心按兩次）會直接報「policy already exists」錯誤。修正為每個`create policy`前面都先加一行`drop policy if exists`，確保整份SQL可以安全重複貼上執行。
- **已同步更新**：[0014_courses.sql](supabase/migrations/0014_courses.sql)、[0015_profile_services.sql](supabase/migrations/0015_profile_services.sql)、`supabase/full_init.sql`對應區塊（三處內容保持一致）。
- **驗證**：以上修正只動到RLS政策的判斷條件與補上`drop policy if exists`，沒有改動任何表結構、欄位、種子資料，不影響已經確認過的功能行為；`tsc --noEmit`/`lint`/`build`不受影響（SQL變更不影響前端程式碼）。
- **尚待您確認／處理**：請依序執行下方（對話中直接提供的）兩份SQL：先0014_courses.sql，再0015_profile_services.sql；執行後跑一次 `node scripts/check-schema.mjs` 確認全部✅，並用正式網址確認COURSES & WORKSHOPS卡片、企業合作洽詢按鈕、導覽列錨點、六個服務標籤皆正常顯示。

## 2026-12-18 — 首頁WORKS搜尋篩選整合／ABOUT ME簡化（第二十八輪）

> 您提出兩項需求：(1) 把全部作品頁既有的搜尋/篩選元件整合進首頁WORKS區塊，取代原本的獨立排序按鈕；(2) 移除ABOUT ME卡片的「about_me.txt」標題列與左側三個裝飾圓點，保留卡片外框與其餘內容。全部作品頁的另一項「Supabase/Storage/後台權限統一收緊」需求仍在進行中（詳見下方「尚待您確認」），本輪先完成這兩項。

- **首頁WORKS搜尋篩選**：新增共用的篩選/排序純函式 [`filterWorks`/`sortWorks`](web/src/lib/works-selectors.ts) 與共用搜尋列元件 [`<WorksFilterBar>`](web/src/components/works/works-filter-bar.tsx)，全部作品頁的 `<WorksBrowser>` 與新的首頁 [`<HomeWorksSection>`](web/src/components/home/home-works-section.tsx) 兩邊都呼叫同一套邏輯與同一個元件，確保「搜尋同一個關鍵字、選同一個分類」在兩個頁面得到完全一樣的結果，不會各自維護出會漂移的兩份規則。首頁搜尋/篩選的對象是資料庫裡全部已發布作品（不是只搜首頁原本顯示的16支），支援關鍵字＋產業＋內容類型＋業主同時篩選、即時更新，桌機版仍維持8欄×2排最多16支、手機版搜尋欄獨立一行、其餘欄位自動換行，所有欄位統一用相同高度對齊；查無結果時顯示「沒有符合條件的作品」，篩選列本身的「✕清除篩選」按鈕保持可見。原本首頁WORKS區塊獨立的「觀看數排序／最新發布排序」按鈕已移除，改用搜尋列裡的排序切換（跟全部作品頁用同一套UI）。點擊「瀏覽全部作品」（上方連結與下方按鈕）會把目前的搜尋字／分類／內容類型／業主／排序全部組成網址參數帶到 `/works`，到了那邊會自動套用同樣的篩選結果再往下繼續瀏覽。後台「首頁展示數量」設定（WORKS顯示支數上限）維持原本效果。順手修正一個小地方：全部作品頁原本「查無結果」的文字只有在「有輸入搜尋字」時才顯示「找不到符合條件的作品」，單獨選了分類但沒打字搜尋時會誤顯示「作品陸續更新中」，這次統一改成只要任何篩選條件啟用就顯示正確的「沒有符合條件的作品」。
- **ABOUT ME簡化**：`<RetroWindow>`（[retro-window.tsx](web/src/components/ui/retro-window.tsx)）新增 `showTitleBar` 開關（預設仍是`true`，不影響作品詳情頁等其他已經在用的地方），ABOUT ME改用 `showTitleBar={false}`，完全不渲染標題列那一整條（含「about_me.txt」文字與左側三個裝飾圓點），只保留卡片外框、圓角、陰影；移除標題列後卡片內距沿用原本的 `p-4 sm:p-6`，視覺上沒有留下多餘空白，不需要額外調整。人物圖片、個人簡介、職稱、超連結、AWARDS獲獎紀錄、卡片外框圓角全部保留不動。
- **驗證**：`tsc --noEmit`／`npm run lint`／`STATIC_EXPORT=true npm run build`皆通過；本機靜態匯出＋瀏覽器實測桌機1280px／手機375px：首頁搜尋/篩選/排序即時更新且與全部作品頁結果一致（實測搜尋「阿苗」→1筆結果、選「品牌／商業合作」產業→點擊「瀏覽全部作品」帶著`?industry=brand_commercial&sort=date`跳轉到/works、該頁正確套用同樣篩選顯示4筆結果）、桌機固定顯示16支作品、手機版搜尋欄獨立一行且無橫向溢出、ABOUT ME卡片桌機/手機皆正確移除標題列且排版未跑版、其餘首頁區塊（主視覺、分類、業主、課程、導覽列）未受影響。
- **尚待您確認／處理**：無——本輪兩項需求皆已完成並驗證，可直接部署；下方「全站權限統一收緊」仍在等您提供管理者UID後才能完成。
- **Git**：完成驗證後直接推送並部署正式網站。

## 2026-12-18 — 六組標題圖片正式版／503重新調查／全站管理權限UID收緊（第二十九輪）

> 您這輪一次提出九大項需求：(1)(2) 換上六張正式版標題圖片並統一SectionTitle規格；(3) 重新調查503錯誤（已確認您執行完0014/0015）；(4) 用您提供的管理者UID（`42369136-8322-4df1-8714-b87c45f008de`，對應`chialing@pluszeroplanet.tw`）全站收緊Supabase/Storage管理權限；(5)(6)(7) 完整驗證後台功能與既有功能回歸測試；(8) 桌機/平板/手機多斷點驗證；(9) 前台圖片與資料庫安全性修改分開commit、部署並驗證正式網站。

- **六組標題圖片**：在`design-reference/`找到您今天匯出的六張正式版PNG（`works.png`／`industry-sectors.png`／`content-types.png`／`our-clients.png`／`courses-workshop.png`／`about-me.png`，用`sips`確認皆為240px高、含透明通道），逐一讀取確認文字內容正確後，複製覆蓋`web/public/images/titles/`對應舊檔（檔名不變）。沿用既有共用元件[`SectionTitle`](web/src/components/ui/section-title.tsx)，六張新圖統一用`naturalHeight: 240`（等於圖片本身高度），讓這六組標題在桌機/手機都縮放到跟全站既有標題一致的視覺字高目標，彼此之間英文字高、中文字高也完全一致。詳見`PROJECT_PLAN.md`第32節。
- **503重新調查**：`check-schema.mjs`對正式Supabase重新檢查全部✅；對正式網站實際使用的Supabase URL用anon金鑰連續5次呼叫`courses`/`profile_services`/`course_sessions`的REST API全部回傳200；確認GitHub Actions與本機用的是同一組Supabase密鑰（正式網站HTML原始碼已經包含真實課程資料，代表build time確實連到同一個、現在資料已完整的專案）；瀏覽器重新整理正式網站兩次都沒有再出現503。結論：先前那次503最可能是migration剛執行完、Supabase免費方案冷啟動的一次性現象，不是設定錯誤，目前反覆測試都正常。詳見`PROJECT_PLAN.md`第33節。
- **全站管理權限UID收緊**：新增[`0016_unify_admin_auth.sql`](supabase/migrations/0016_unify_admin_auth.sql)——重新定義`is_authorized_admin()`改成比對`auth.uid() = '42369136-8322-4df1-8714-b87c45f008de'`；盤點確認全專案只有15張既有表（0001~0013那批）＋Storage media儲存桶還在用舊的`auth.role() = 'authenticated'`判斷，courses/course_sessions/profile_services三張表本來就呼叫`is_authorized_admin()`不需要另外改；逐一用`drop policy if exists`+`create policy`把這15張表的admin_write政策、以及草稿/隱藏內容判斷的讀取政策，全部換成`is_authorized_admin()`；Storage三個管理政策（insert/update/delete）比照辦理，公開讀取不變。全部包在`begin`/`commit`交易中，執行前自動把現有政策備份進`_migration_policy_backups`表，另外提供[`0016_unify_admin_auth_rollback.sql`](supabase/migrations/0016_unify_admin_auth_rollback.sql)供手動整個復原。`supabase/full_init.sql`已同步附加對應區塊（沿用「只新增、不回頭改歷史內容」的慣例）。已確認全專案沒有SQL View、沒有除`is_authorized_admin()`/`set_updated_at()`以外的RPC函式；也確認後台前端程式碼完全沒有寫死比對Email/UID的地方，純粹透過Supabase API由RLS把關，所以執行這份SQL不需要改後台任何程式碼，不會讓後台變成唯讀。詳見`PROJECT_PLAN.md`第30節。
- **驗證**：`tsc --noEmit`／`npm run lint`／`STATIC_EXPORT=true npm run build`皆通過；本機static export瀏覽器實測1280px（桌機，專案無1440斷點差異）／768px（平板）／390px／375px／320px（手機）：六組新標題大小一致、最長的COURSES & WORKSHOPS在320px仍完整顯示無溢出、`/about`獨立頁的ABOUT ME標題同步更新、分類卡片顏色與既有版面未變動；用anon金鑰測試確認訪客讀取（`courses`等）仍正常200、訪客寫入（`categories`）仍被拒絕401（跟套用0016前後的預期行為一致，GRANT層沒有變動）。
- **無法由我代為驗證的項目**（需要您用真實密碼登入）：0016套用後，後台登入您本人帳號實際新增/編輯/刪除作品、上傳封面、編輯課程/場次/個人品牌/服務標籤/網站設定，確認仍可正常寫入（不是唯讀）；以及用無痕視窗確認訪客瀏覽不受影響。這兩項依專案安全規則不能由我代為操作真實登入。
- **尚待您確認／處理**：請在Supabase SQL Editor執行`0016_unify_admin_auth.sql`（完整SQL已在檔案中，可直接複製、安全可重複執行）；執行後請依上面「無法代為驗證」的清單實際測試後台；一切正常的話不需要再做其他事，`0016_unify_admin_auth_rollback.sql`只在發現問題需要復原時才執行。
- **Git**：六組標題圖片（含`section-title.tsx`）與`0016`資料庫安全性migration拆成兩個獨立commit，完成驗證後直接推送並部署正式網站。

## 2026-12-18 — 最終驗收：手機版分類/內容類型卡片單字斷行修正（第三十輪）

> 您執行完`0016_unify_admin_auth.sql`後，要求做最後一輪正式網站驗收，其中第5、6點指出手機版INDUSTRY SECTORS／CONTENT TYPES底下的卡片中文名稱要完整呈現在同一行、不得單字斷行，卡片要動態等高。

- **根本原因**：手機2欄網格下，`CategoryCard`／`ContentTypeCard`的卡片可用文字寬度只有約97px（375寬）／67px（320寬），而部分分類名稱有7個中文字（如「產品開箱與體驗」「活動與幕後花絮」），在原本16px字級下一定會換行，且常常只留一個字斷在第二行（例如「產品開箱與體」＋「驗」）。另外發現`StampCard`本身沒有`h-full`，跟同一列高度不同的卡片相比，可視卡片外框高度會對不齊（`Link`本身因CSS Grid預設stretch而等高，但內部的`StampCard`沒有填滿，造成視覺上「看起來」卡片高度不同）。
- **修正**：
  - `category-card.tsx`／`content-type-card.tsx`：中文名稱字級改為手機`13px`／`sm:`以上恢復原本`16px`；卡片內距與文字-箭頭間距手機縮小（`gap-0.5 p-2.5`／`sm:gap-3 sm:p-4`）、箭頭符號手機也縮小字級，騰出足夠寬度；`StampCard`補上`h-full`讓可視卡片真正填滿同一列的等高高度。
  - `ui-constants.ts`：`CATEGORY_GRID_CLASS`／`CONTENT_TYPE_GRID_CLASS`手機欄距從`gap-4`/`gap-3`縮小為`gap-2`，騰出更多卡片寬度。
  - 以上全部只在手機（`<640px`）生效，平板/桌機透過`sm:`已確認維持原本16px字級與間距，視覺不變。
- **驗證**：在320px／375px／390px實測，INDUSTRY SECTORS（4張卡）／CONTENT TYPES（8張卡）全部12組中文名稱都在單行內完整顯示，無單字斷行；每一列卡片的可視高度（含外框）完全對齊；OUR CLIENTS卡片本來就是14px字級且卡片外框本身有`h-full`，沒有這個問題，未更動。768px／1280px桌機與平板版面、字級、間距皆確認與修正前完全一致。
