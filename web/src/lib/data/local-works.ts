import type { CategoryKey, ContentTypeKey, DatePrecision, ProjectType } from "@/types/database";

/**
 * 8支真實作品的本機備援資料——直接來自 migration-assets/works-import-template.csv，
 * 數字與連結都是真實資料，不是示意圖裡的虛構佔位內容。
 *
 * 用途：在 Supabase 還沒連接、或連接了但後台還沒發佈任何作品時，
 * 前台依然可以顯示這8支真實作品（不需要等後台設定完成）。
 * 一旦您在後台把作品正式發佈，畫面會自動改用 Supabase 裡的資料（見 works-data.ts）。
 *
 * ⚠️ 02 / 03 / 08 的分類、work-06 的系列名稱都還是 PORTFOLIO_MIGRATION.md 裡
 * 標記「待確認」的暫定內容，不是正式定案——等您確認後，這裡會同步更新，
 * 或者您之後也可以直接在後台修改。
 *
 * Phase 4 更新：Instagram／YouTube 改成各自獨立的網址＋瀏覽數欄位（見
 * PROJECT_PLAN.md 第17節），排行榜改依 instagramViewCount 排序。
 *
 * 分類改版（PROJECT_PLAN.md 第20節）：新增 primaryContentTypeKey（主要內容類型，
 * BROWSE BY CONTENT 分類系統）與 secondaryTags（次要內容標籤，可複選）。
 * 這8支作品的內容類型都是您在請求中提供的「暫定分類」，不是我自行判斷捏造，
 * 您隨時可以在後台修改。
 * work-04《麻克與林送夫》原本 platform 標記「YouTube」但連結其實是
 * Google Drive（CSV 裡早就標註「待確認」），這裡解讀為「典藏影片、無公開
 * 社群連結」：真正連結放 otherUrl，原本的瀏覽數視為手動輸入的歷史數據
 * （instagramDataSource: "manual"，instagramUrl 留空），讓它能繼續出現在
 * 依 Instagram 瀏覽數排序的排行榜裡，而不是改用未經確認的 YouTube 連結冒充。
 */
export interface LocalWork {
  id: string;
  title: string;
  clientName: string;
  categoryKey: CategoryKey | null;
  primaryContentTypeKey: ContentTypeKey | null;
  secondaryTags: string[];
  projectType: ProjectType;
  seriesId: string | null;
  instagramUrl: string | null;
  instagramViewCount: number | null;
  instagramDataSource: "manual" | "api_auto" | null;
  youtubeUrl: string | null;
  youtubeViewCount: number | null;
  youtubeDataSource: "manual" | "api_auto" | null;
  otherUrl: string | null;
  coverImageUrl: string;
  publishedAt: string;
  publishedAtPrecision: DatePrecision;
  likeCount: number;
  isFeatured: boolean;
  summary: string;
  categoryConfirmed: boolean;
}

export const LOCAL_WORKS: LocalWork[] = [
  {
    id: "work-01",
    title: "開箱 CHARGESPOT 香港辦公室！坐擁絕美海景！",
    clientName: "CHARGESPOT",
    categoryKey: "brand_commercial",
    primaryContentTypeKey: "brand_product",
    secondaryTags: [],
    projectType: "standard",
    seriesId: null,
    instagramUrl: "https://www.instagram.com/reel/DX1QofTlOF4/",
    instagramViewCount: 100000,
    instagramDataSource: "manual",
    youtubeUrl: null,
    youtubeViewCount: null,
    youtubeDataSource: null,
    otherUrl: null,
    coverImageUrl: "/images/works/work-01-chargespot.jpg",
    publishedAt: "2026-05-01",
    publishedAtPrecision: "month",
    likeCount: 929,
    isFeatured: false,
    summary: "CHARGESPOT 香港辦公室坐擁絕美維多利亞港海景，同時亦分享員工福利以及徵才資訊，影片一出湧入許多應徵留言！",
    categoryConfirmed: true,
  },
  {
    id: "work-02",
    title: "REDRED - CORTIS｜Dance cover by 吳沛憶 × 黃捷",
    clientName: "吳沛憶",
    categoryKey: "personal_life",
    primaryContentTypeKey: "creative_concepts",
    secondaryTags: ["Cover"],
    projectType: "standard",
    seriesId: null,
    instagramUrl: "https://www.instagram.com/p/DYWuRhNxDYe/",
    instagramViewCount: 208000,
    instagramDataSource: "manual",
    youtubeUrl: null,
    youtubeViewCount: null,
    youtubeDataSource: null,
    otherUrl: null,
    coverImageUrl: "/images/works/work-02-redred-cortis.jpg",
    publishedAt: "2026-05-01",
    publishedAtPrecision: "month",
    likeCount: 15000,
    isFeatured: false,
    summary: "把萬華龍山寺地下街日常生活融入翻跳作品，從拍攝企劃、後製、剪輯呈現，完整展現 CORTIS 獨有風格。",
    categoryConfirmed: false,
  },
  {
    id: "work-03",
    title: "台灣的朋友帶我出去玩！",
    clientName: "HeavenReaven",
    categoryKey: "personal_life",
    primaryContentTypeKey: "lifestyle",
    secondaryTags: [],
    projectType: "standard",
    seriesId: null,
    instagramUrl: "https://www.instagram.com/reel/DXYi5ilkYer/",
    instagramViewCount: 141000,
    instagramDataSource: "manual",
    youtubeUrl: null,
    youtubeViewCount: null,
    youtubeDataSource: null,
    otherUrl: null,
    coverImageUrl: "/images/works/work-03-heavenreaven.jpg",
    publishedAt: "2026-04-01",
    publishedAtPrecision: "month",
    likeCount: 2989,
    isFeatured: false,
    summary: "日本超人氣 DJ 大平修蔵在台北結束一天工作後，跟著台灣好朋友開始一場隨性的台北夜遊。",
    categoryConfirmed: false,
  },
  {
    id: "work-04",
    title: "一口氣看完《麻克與林送夫》全片解說",
    clientName: "大嘻哈時代2",
    categoryKey: "film_media",
    primaryContentTypeKey: "creative_concepts",
    secondaryTags: ["二創"],
    projectType: "standard",
    seriesId: null,
    // 典藏影片，無公開 Instagram／YouTube 連結，只有 Google Drive 分享連結；
    // 瀏覽數是您手動提供的歷史數據，視為 Instagram 欄位的手動輸入值，
    // 讓它能繼續出現在依 Instagram 瀏覽數排序的排行榜裡（見檔案開頭說明）。
    instagramUrl: null,
    instagramViewCount: 1010000,
    instagramDataSource: "manual",
    youtubeUrl: null,
    youtubeViewCount: null,
    youtubeDataSource: null,
    otherUrl: "https://drive.google.com/file/d/1cq3L6gnG8PTRyOOJZ2uM3UNVRgOQGfb1/view?usp=sharing",
    coverImageUrl: "/images/works/work-04-mark-lindsay.jpg",
    publishedAt: "2023-01-01",
    publishedAtPrecision: "year",
    likeCount: 27000,
    isFeatured: true,
    summary: "將《麻克與林送夫》的歌詞內容套用「一口氣看完」幹片風格，讓觀眾了解詞曲創作背景意涵。",
    categoryConfirmed: true,
  },
  {
    id: "work-05",
    title: "夜市王的評審是炮灰？",
    clientName: "夜市王",
    categoryKey: "film_media",
    primaryContentTypeKey: "events_bts",
    secondaryTags: [],
    projectType: "standard",
    seriesId: null,
    instagramUrl: "https://www.instagram.com/reel/DDbIR7fvHbf/",
    instagramViewCount: 261000,
    instagramDataSource: "manual",
    youtubeUrl: null,
    youtubeViewCount: null,
    youtubeDataSource: null,
    otherUrl: null,
    coverImageUrl: "/images/works/work-05-night-market-king.jpg",
    publishedAt: "2024-01-01",
    publishedAtPrecision: "year",
    likeCount: 9103,
    isFeatured: true,
    summary: "拍攝幕後花絮回答觀眾最想知道的問題，把被質疑的聲浪轉變為自嘲的社群互動。",
    categoryConfirmed: true,
  },
  {
    id: "work-06",
    title: "粽子捷 憶起來跳 challenge｜NewJeans〈How Sweet〉cover",
    clientName: "吳沛憶",
    categoryKey: null,
    primaryContentTypeKey: "creative_concepts",
    secondaryTags: ["Cover"],
    projectType: "special_project",
    seriesId: "series-newjeans-howsweet",
    instagramUrl: "https://www.instagram.com/reel/C8B7O2jyVET/",
    instagramViewCount: 224000,
    instagramDataSource: "manual",
    youtubeUrl: null,
    youtubeViewCount: null,
    youtubeDataSource: null,
    otherUrl: null,
    coverImageUrl: "/images/works/work-06-newjeans-howsweet.jpg",
    publishedAt: "2024-06-10",
    publishedAtPrecision: "day",
    likeCount: 9702,
    isFeatured: true,
    summary: "NewJeans〈How Sweet〉MV 台灣拍攝地在萬華華江整宅社區，身為 Bunnies 一定要來現場取景 challenge。",
    categoryConfirmed: true,
  },
  {
    id: "work-07",
    title: "《大姐》7LING feat. 吳沛憶、黃捷、蘇巧慧、邱議瑩 立院有嘻哈",
    clientName: "吳沛憶",
    categoryKey: "public_affairs",
    primaryContentTypeKey: "creative_concepts",
    secondaryTags: [],
    projectType: "standard",
    seriesId: null,
    instagramUrl: "https://www.instagram.com/reel/DFe4zLPSE4U/",
    instagramViewCount: 141000,
    instagramDataSource: "manual",
    youtubeUrl: null,
    youtubeViewCount: null,
    youtubeDataSource: null,
    otherUrl: null,
    coverImageUrl: "/images/works/work-07-legislative-hiphop.jpg",
    publishedAt: "2025-01-31",
    publishedAtPrecision: "day",
    likeCount: 5082,
    isFeatured: true,
    summary: "台饒吹進立法院！吳沛憶、黃捷、蘇巧慧、邱議瑩組成立院有嘻哈春節限定，挑戰 7LING 創作曲《大姐》。",
    categoryConfirmed: true,
  },
  {
    id: "work-08",
    title: "跟著郭書瑤工作去！",
    clientName: "郭書瑤",
    categoryKey: "personal_life",
    primaryContentTypeKey: "lifestyle",
    secondaryTags: [],
    projectType: "standard",
    seriesId: null,
    instagramUrl: "https://www.instagram.com/reel/DOk1cUok3y-/",
    instagramViewCount: 2233000,
    instagramDataSource: "manual",
    youtubeUrl: null,
    youtubeViewCount: null,
    youtubeDataSource: null,
    otherUrl: null,
    coverImageUrl: "/images/works/work-08-guo-shuyao.jpg",
    publishedAt: "2025-09-14",
    publishedAtPrecision: "day",
    likeCount: 27000,
    isFeatured: true,
    summary: "台秋祭瑤瑤受邀表演，現場氣氛非常歡樂，與觀眾互動非常可愛。捕捉私下可愛自然又親民的瑤！",
    categoryConfirmed: false,
  },
];

export const LOCAL_SERIES = {
  id: "series-newjeans-howsweet",
  seriesName: "NewJeans〈How Sweet〉cover 企劃（系列名稱待您確認）",
  description:
    "粽子捷 憶起來跳 challenge：NewJeans〈How Sweet〉MV 台灣拍攝地在萬華華江整宅社區，身為 Bunnies 一定要來現場取景 challenge。（系列完整介紹與其他花絮圖片待您於後台補充）",
  coverImageUrl: "/images/works/work-06-newjeans-howsweet.jpg",
};
