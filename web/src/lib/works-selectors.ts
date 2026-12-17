import { primaryViewCount } from "@/lib/view-count";
import type { Work } from "@/types/database";

/**
 * 純函式排序/篩選邏輯，建置階段（lib/works-data.ts）與瀏覽器即時資料
 * （live-data-context.tsx 的使用端）共用同一份，避免兩邊排序規則漂移。
 */

/**
 * REELS RANKING：排名依據是「Instagram 瀏覽數，沒有的話用已確認的典藏歷史
 * 觀看數」——兩者都沒有（還沒有任何有效排名數據）的作品不列入榜單，但仍然
 * 會出現在 LATEST WORKS／分類／業主頁面（那些頁面不是依這個排名邏輯篩選）。
 * 不使用 YouTube 瀏覽數排名，維持原本「固定依IG」的設計，只是多了典藏數據
 * 這個後備來源。
 */
function rankingMetric(w: Work): number | null {
  return w.instagram_view_count ?? w.manual_historical_view_count ?? null;
}

export function selectRankedWorks(works: Work[], limit: number): Work[] {
  return [...works]
    .filter((w) => rankingMetric(w) !== null)
    .sort((a, b) => (rankingMetric(b) ?? 0) - (rankingMetric(a) ?? 0))
    .slice(0, limit);
}

/** LATEST WORKS：依發布日期新到舊。 */
export function selectLatestWorks(works: Work[], limit: number): Work[] {
  return [...works]
    .sort((a, b) => new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime())
    .slice(0, limit);
}

/** 全部作品總覽／依產業／依內容類型：依「代表瀏覽數」（IG優先，沒有則YouTube）由高到低。 */
export function selectByPrimaryViewCount(works: Work[]): Work[] {
  return [...works].sort((a, b) => (primaryViewCount(b) ?? 0) - (primaryViewCount(a) ?? 0));
}

/** 排行榜底部「數據最後更新時間」：取榜上作品 instagram_last_synced_at 最新的一筆；全部手動輸入時回傳 null，不捏造時間。 */
export function selectRankingLastSyncedAt(rankedWorks: Work[]): string | null {
  const timestamps = rankedWorks
    .map((w) => w.instagram_last_synced_at)
    .filter((t): t is string => Boolean(t))
    .map((t) => new Date(t).getTime())
    .filter((t) => !Number.isNaN(t));
  return timestamps.length > 0 ? new Date(Math.max(...timestamps)).toLocaleDateString("zh-TW") : null;
}
