# Phase 3｜前台視覺、Reels 卡片、業主索引與統一標題圖片 V3

請直接修改現有 Next.js 專案，保留既有資料庫、後台、路由及安全設計，不要另建專案。此文件取代先前相互衝突的前台視覺指令。本次只做 Phase 3。

## 1. 設計稿及素材
先實際讀取：
- design-reference/portfolio-final-v3.png：左側網站畫面為高擬真視覺驗收稿，右側文字說明不是網頁內容。
- design-reference/titles-preview.png：僅為標題素材總覽，不能整張放入網頁。
- design-reference/assets/：背景、手機/CD、DV、品牌字標、星芒與 titles/ 內所有獨立 PNG。

本設計稿不是 moodboard。保留銀藍金屬波紋背景、白色郵票齒孔畫布、深藍色橢圓軌道、原有攝影機／手機／CD／星芒、復古電腦視窗多層框、像素游標、分類郵票卡片、深藍實色文字及原設計比例、間距、裝飾密度。不要自行簡約化、減少裝飾、重新發想 Hero、改成 SaaS 樣式或銀色漸層標題。不要出現兔子、NewJeans 字樣或團體識別作為網站裝飾。
設計稿中的影片封面、排名、瀏覽數、業主數量和關於合作對象的示意資料不能直接使用。若示意圖與下列明確規格衝突，以規格及真實資料為準（尤其是 9:16 和獨立的業主區塊）。

## 2. 固定大標題：全部使用提供的透明背景 PNG
將下列素材複製到 web/public/images/titles/，不可另找字體、用 CSS 漸層、陰影、濾鏡或重新繪字替換。
- 品牌主標題：design-reference/assets/brand-wordmark.png → brand-wordmark.png
- Header 小 Logo：design-reference/assets/titles/header-logo.png
- REELS RANKING：title-ranking.png
- BROWSE BY INDUSTRY：title-industry.png
- BROWSE BY CLIENT：title-client.png
- ALL WORKS：title-works.png
- LATEST WORKS：title-latest.png
- FEATURED PROJECTS：title-featured.png
- SPECIAL PROJECTS：title-special.png
- ABOUT ME：title-about.png
- LET'S WORK TOGETHER：title-contact.png

後九張均在 design-reference/assets/titles/，為同一套深藍 #101F6C 粗斜體字標圖。以這套素材為最終標題樣式，連 BROWSE BY INDUSTRY 也一起替換，使全站一致。
- 使用共用 SectionTitle 元件並保留語意化 H1/H2、正確 alt、可讀的頁面標題；不要用圖片取代所有文字。
- 圖片以原比例縮放，object-fit: contain；不得拉伸、截斷或把不同長度的標題硬拉成相同寬度。各大標題視覺上的大寫字高應一致，而非強制圖片高度完全一致（部分字母 J 向下延伸）。
- 桌機按設計稿約 26–36px 可見大寫字高，手機可依容器等比縮小，必須完整清楚；依實際畫面微調，不固定成同寬。
- 中文標題、副標、導覽、按鈕、作品名稱、業主名稱、數字、排名、內文及其他動態資訊仍是真正可編輯的網頁文字。不得將整張設計稿當成背景，也不得用標題圖片當可點擊功能的替代品。
- Contact 原銀色金屬字體完全移除，使用 title-contact.png，保留「歡迎一切有趣及合理的合作」及實際聯絡資訊。

## 3. Reels 作品卡片
- 所有影片封面使用真正的 CSS aspect-ratio: 9 / 16（不計下方文字），object-fit: cover，不拉伸。若原封面不是直幅，合理裁切並提供後續更換封面的能力。
- 桌機一排 5 支，較窄桌機 4 支；平板 3 支；手機 2 支。桌機卡片封面寬度約 160–200px，依畫布調整，避免封面過大。
- 排行榜左上角顯示排名，左下角醒目顯示累積瀏覽數；中央小型播放圖示不遮擋主體。非排行榜不顯示排名。
- 封面下顯示作品完整名稱，再顯示兩種可點擊標籤：
  - 產業分類：底色 #DCE7FA、文字 #202D73。
  - 業主名稱：底色 #EDE3F6、文字 #62418A。
- 標籤可換行，不截斷主要資訊；產業標籤與業主標籤各自前往相應結果頁。作品主入口可播放／查看作品，避免巢狀連結。
- 排行榜、近期作品、作品總覽、分類頁及業主頁共用卡片元件及比例。
- 排行榜保留總瀏覽數、近7／30／90天切換、全站 Top 10。依真實累積數據排序，歷史數據不足時明確顯示尚無資料，不得捏造。跨平台資料須標示平台；不得將 YouTube 觀看偽裝成 Instagram Reels 即時數據。

## 4. 修正資料
作品「麻克與林送夫」的業主必須是「大嘻哈時代2」，產業分類為「節目／影視推廣」，作品完整名稱與真實瀏覽數沿用原始資料。作品名稱、產業分類、合作業主是不同欄位。
同步修正本機預覽資料、migration-assets/works-import-template.csv、PORTFOLIO_MIGRATION.md。檢查其他七支作品，未知業主標為待確認，不得自行猜測，不得以作品名稱當業主。
所有實際合作客戶名稱直接顯示，不增加匿名功能。特殊 Cover 系列獨立為 Special Projects，不把它當第五個產業，系列內的作品仍保留真實資料與可後台管理能力。

## 5. 產業及業主分開兩個完整區塊
BROWSE BY INDUSTRY 維持四大產業：節目／影視推廣、品牌／商業合作、個人／生活風格、政策／公共議題。
在其下方新增獨立全寬 BROWSE BY CLIENT，不要把產業與業主擠成左右兩欄。
- 使用同一郵票齒孔造型、淺紫色系底色、深藍名稱及箭頭。
- 顯示實際業主名稱（例如大嘻哈時代2、夜市王、CHARGESPOT）及實際作品數量。禁止使用抽象客戶類別、示意圖虛構數量或未經確認的業主。
- 桌機一排 4～5 卡，手機一排 2 卡；名稱可自然換行。
- 依作品資料動態建立去重的業主索引，用穩定識別碼或可靠的名稱映射，不硬編碼。點擊業主進入其合作作品頁；點擊大嘻哈時代2 應包含「麻克與林送夫」。
- 若需新增 clients 資料表，先提出 migration 與日後後台關聯管理方案，不執行正式資料庫變更。本機預覽可先利用既有 client_name 欄位；保留日後 Supabase 動態來源。
- 計數與索引只包含可公開作品；新增或更改作品業主後應自動更新。

## 6. 首頁順序及其他功能
Header → Hero → Reels Ranking → Browse by Industry → Browse by Client → All Works → Latest Works → Featured Projects → Special Projects → About Me → Let's Work Together。
近期作品依日期新到舊；精選由管理者指定；作品總覽可依分類及業主篩選；保留既有 SEO、作品詳細連結、聯絡按鈕。
未連接 Supabase 時用既有八支本機真實資料完整顯示，不讓訪客看到 SQL、資料庫未連接等工程提示。不要使用設計稿的虛構照片或數據。

## 7. 驗收
實際啟動本機站並使用瀏覽器檢查 1440px 桌機及 390px 手機，提供完整首頁截圖、9:16 卡片、業主索引、大嘻哈時代2業主頁與 Contact 截圖，以及 localhost 網址。核對所有標題是圖片、透明邊緣乾淨、字高一致、文字清楚、無橫向溢出、兩種標籤可點擊、業主計數正確。與設計稿左側並排比對並修正落差。說明尚未還原處及缺少資訊，不得自行簡化。
同步更新 PROJECT_PLAN.md、PORTFOLIO_MIGRATION.md、DEVELOPMENT_LOG.md，讓未來 Codex／Claude 接手可讀。保留可回復本機版本。不要進入 Phase 4，不部署、不 Push、不購買任何服務、不修改舊站。完成後停止，等待我確認。
