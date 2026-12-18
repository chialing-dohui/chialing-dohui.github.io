import { compareWorksByRanking } from "@/lib/view-count";
import type { Category, ContentType, Work } from "@/types/database";

/**
 * 純函式排序/篩選邏輯，建置階段（lib/works-data.ts）與瀏覽器即時資料
 * （live-data-context.tsx 的使用端）共用同一份，避免兩邊排序規則漂移。
 */

/**
 * 依觀看數排序的作品清單（首頁 WORKS／全部作品／分類頁共用同一套規則，見
 * lib/view-count.ts 的 compareWorksByRanking）。沒有有效排名數據的作品一律
 * 排在後面、仍然會出現在清單裡（只是不給假排名），所以呼叫端如果要顯示排名
 * 編號，必須額外檢查 rankingViewCount(work) !== null，不能只靠陣列索引。
 */
export function selectRankedWorks(works: Work[], limit: number): Work[] {
  return [...works].sort(compareWorksByRanking).slice(0, limit);
}

/** LATEST WORKS：依發布日期新到舊。 */
export function selectLatestWorks(works: Work[], limit: number): Work[] {
  return [...works]
    .sort((a, b) => new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime())
    .slice(0, limit);
}

/** 全部作品總覽／依產業／依內容類型：跟首頁 WORKS 共用同一套排序規則。 */
export function selectByPrimaryViewCount(works: Work[]): Work[] {
  return [...works].sort(compareWorksByRanking);
}

/**
 * 作品詳情頁「RELATED WORKS」：優先推薦同一合作業主的其他作品，不夠的話
 * 用相同內容類型的作品補滿，不重複推薦目前正在瀏覽的作品本身。傳入的
 * works 必須已經是「只有已發布作品」的清單（live bundle 本身就是如此）。
 */
export function selectRelatedWorks(works: Work[], current: Work, limit: number): Work[] {
  const others = works.filter((w) => w.id !== current.id);
  const sameClient = current.client_name ? others.filter((w) => w.client_name === current.client_name) : [];
  const sameContentType = current.primary_content_type_id
    ? others.filter(
        (w) =>
          w.primary_content_type_id === current.primary_content_type_id &&
          w.client_name !== current.client_name
      )
    : [];
  const byDateDesc = (a: Work, b: Work) =>
    new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime();
  return [...sameClient.sort(byDateDesc), ...sameContentType.sort(byDateDesc)].slice(0, limit);
}

export type WorksSortKey = "views" | "date";

export interface WorksFilterState {
  search: string;
  categoryKey: string;
  contentTypeKey: string;
  clientName: string;
}

/**
 * 首頁 WORKS 搜尋／篩選區塊與全部作品頁的 <WorksBrowser> 共用同一個篩選判斷，
 * 確保兩處「搜尋作品名稱／產業／內容類型／業主」篩選邏輯完全一致，不會各自
 * 維護一份、日後改一邊忘了改另一邊。只負責篩選，不負責排序（見 sortWorks）。
 */
export function filterWorks(
  works: Work[],
  categoryById: Map<string, Category>,
  contentTypeById: Map<string, ContentType>,
  filters: WorksFilterState
): Work[] {
  const term = filters.search.trim().toLowerCase();
  return works.filter((w) => {
    if (term && !w.title.toLowerCase().includes(term)) return false;
    if (filters.categoryKey !== "all") {
      const cat = w.category_id ? categoryById.get(w.category_id) : undefined;
      if (cat?.key !== filters.categoryKey) return false;
    }
    if (filters.contentTypeKey !== "all") {
      const ct = w.primary_content_type_id ? contentTypeById.get(w.primary_content_type_id) : undefined;
      if (ct?.key !== filters.contentTypeKey) return false;
    }
    if (filters.clientName !== "all" && w.client_name !== filters.clientName) return false;
    return true;
  });
}

/** 首頁 WORKS／全部作品頁共用的排序鍵：依觀看數或依發布日期新到舊。 */
export function sortWorks(works: Work[], sort: WorksSortKey): Work[] {
  return [...works].sort((a, b) =>
    sort === "views"
      ? compareWorksByRanking(a, b)
      : new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime()
  );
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
