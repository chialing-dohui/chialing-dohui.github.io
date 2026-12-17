import type { Work } from "@/types/database";

/**
 * 全站唯一的排名依據：Instagram 觀看數優先，沒有的話用已確認的典藏歷史觀看數，
 * 兩者都沒有就回傳 null（不給假排名）。首頁 WORKS、全部作品、產業／內容／
 * 業主分類頁全部共用這一個函式——先前「同一支典藏作品在首頁排第3名、在全部
 * 作品頁却排到第15名」的問題，就是因為各頁各自用了不同的排序依據（有的只看
 * IG／YT，沒有考慮典藏歷史數據）。不使用 YouTube 觀看數排名。
 *
 * 獨立成這個檔案（不放進 works-selectors.ts）是因為這個函式會被 client
 * component（works-browser.tsx）直接 import，而 works-selectors.ts 的其他
 * 匯出有可能被伺服器專用程式碼使用，分開比較不會不小心牽扯到 next/headers。
 */
export function rankingViewCount(w: Work): number | null {
  return w.instagram_view_count ?? w.manual_historical_view_count ?? null;
}

/**
 * 全站共用的作品排序比較器：依 rankingViewCount 由高到低；沒有有效排名數據
 * 的作品一律排到有數據的作品之後（不給假排名，但仍可瀏覽），彼此之間再依
 * 發布日期新到舊排序。觀看數相同時也用發布日期當穩定的次要排序，確保同一份
 * 清單不管在哪個頁面排序結果都一致、可預期。
 */
export function compareWorksByRanking(a: Work, b: Work): number {
  const av = rankingViewCount(a);
  const bv = rankingViewCount(b);
  if (av === null && bv !== null) return 1;
  if (av !== null && bv === null) return -1;
  if (av !== null && bv !== null && av !== bv) return bv - av;
  return new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime();
}
