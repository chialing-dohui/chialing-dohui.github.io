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
