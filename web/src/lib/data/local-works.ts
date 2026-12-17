import type { CategoryKey, DatePrecision, Platform, ProjectType } from "@/types/database";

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
 */
export interface LocalWork {
  id: string;
  title: string;
  clientName: string;
  categoryKey: CategoryKey | null;
  projectType: ProjectType;
  seriesId: string | null;
  videoUrl: string;
  platform: Platform;
  coverImageUrl: string;
  publishedAt: string;
  publishedAtPrecision: DatePrecision;
  viewCount: number;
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
    projectType: "standard",
    seriesId: null,
    videoUrl: "https://www.instagram.com/reel/DX1QofTlOF4/",
    platform: "Instagram",
    coverImageUrl: "/images/works/work-01-chargespot.jpg",
    publishedAt: "2026-05-01",
    publishedAtPrecision: "month",
    viewCount: 100000,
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
    projectType: "standard",
    seriesId: null,
    videoUrl: "https://www.instagram.com/p/DYWuRhNxDYe/",
    platform: "Instagram",
    coverImageUrl: "/images/works/work-02-redred-cortis.jpg",
    publishedAt: "2026-05-01",
    publishedAtPrecision: "month",
    viewCount: 208000,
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
    projectType: "standard",
    seriesId: null,
    videoUrl: "https://www.instagram.com/reel/DXYi5ilkYer/",
    platform: "Instagram",
    coverImageUrl: "/images/works/work-03-heavenreaven.jpg",
    publishedAt: "2026-04-01",
    publishedAtPrecision: "month",
    viewCount: 141000,
    likeCount: 2989,
    isFeatured: false,
    summary: "日本超人氣 DJ 大平修蔵在台北結束一天工作後，跟著台灣好朋友開始一場隨性的台北夜遊。",
    categoryConfirmed: false,
  },
  {
    id: "work-04",
    title: "一口氣看完《麻克與林送夫》全片解說",
    clientName: "大嘻哈時代 2",
    categoryKey: "film_media",
    projectType: "standard",
    seriesId: null,
    videoUrl: "https://drive.google.com/file/d/1cq3L6gnG8PTRyOOJZ2uM3UNVRgOQGfb1/view?usp=sharing",
    platform: "YouTube",
    coverImageUrl: "/images/works/work-04-mark-lindsay.jpg",
    publishedAt: "2023-01-01",
    publishedAtPrecision: "year",
    viewCount: 1010000,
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
    projectType: "standard",
    seriesId: null,
    videoUrl: "https://www.instagram.com/reel/DDbIR7fvHbf/",
    platform: "Instagram",
    coverImageUrl: "/images/works/work-05-night-market-king.jpg",
    publishedAt: "2024-01-01",
    publishedAtPrecision: "year",
    viewCount: 261000,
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
    projectType: "special_project",
    seriesId: "series-newjeans-howsweet",
    videoUrl: "https://www.instagram.com/reel/C8B7O2jyVET/",
    platform: "Instagram",
    coverImageUrl: "/images/works/work-06-newjeans-howsweet.jpg",
    publishedAt: "2024-06-10",
    publishedAtPrecision: "day",
    viewCount: 224000,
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
    projectType: "standard",
    seriesId: null,
    videoUrl: "https://www.instagram.com/reel/DFe4zLPSE4U/",
    platform: "Instagram",
    coverImageUrl: "/images/works/work-07-legislative-hiphop.jpg",
    publishedAt: "2025-01-31",
    publishedAtPrecision: "day",
    viewCount: 141000,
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
    projectType: "standard",
    seriesId: null,
    videoUrl: "https://www.instagram.com/reel/DOk1cUok3y-/",
    platform: "Instagram",
    coverImageUrl: "/images/works/work-08-guo-shuyao.jpg",
    publishedAt: "2025-09-14",
    publishedAtPrecision: "day",
    viewCount: 2233000,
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
