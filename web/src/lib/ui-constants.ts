/**
 * 全站共用視覺常數，確保排行榜、近期作品、作品總覽、產業分類頁、
 * 業主作品頁全部使用完全相同的 9:16 直式卡片規格與欄位配色。
 */

/**
 * 9:16 直式作品卡片的統一網格：
 * 手機3／稍寬手機(480px)4／平板(sm~md)4~5／一般桌機筆電(lg)6／大型桌機(2xl≥1536px)8。
 */
export const WORK_GRID_CLASS =
  "grid grid-cols-3 gap-3 min-[480px]:grid-cols-4 sm:gap-4 md:grid-cols-5 lg:grid-cols-6 2xl:grid-cols-8";

/** 業主索引卡片網格：手機2／桌機4～5。 */
export const CLIENT_GRID_CLASS = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

export const CATEGORY_TAG_CLASS = "bg-[#DCE7FA] text-[#202D73]";
export const CLIENT_TAG_CLASS = "bg-[#EDE3F6] text-[#62418A]";
