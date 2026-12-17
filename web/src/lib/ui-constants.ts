/**
 * Phase 3 V3 修正稿共用視覺常數，確保排行榜、近期作品、作品總覽、產業分類頁、
 * 業主作品頁全部使用完全相同的直式卡片規格與欄位配色（見聊天指令 01／02）。
 */

/** 9:16 直式作品卡片的統一網格：手機2／平板(md)3／較窄桌機(lg)4／桌機(xl)5。 */
export const WORK_GRID_CLASS =
  "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5 mx-auto max-w-[1040px]";

/** 業主索引卡片網格：手機2／桌機4～5。 */
export const CLIENT_GRID_CLASS = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

export const CATEGORY_TAG_CLASS = "bg-[#DCE7FA] text-[#202D73]";
export const CLIENT_TAG_CLASS = "bg-[#EDE3F6] text-[#62418A]";
