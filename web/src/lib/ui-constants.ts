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

/**
 * 首頁 WORKS 區塊專用網格：手機3欄×2排＝6支／平板4欄×2排＝8支／
 * 桌機8欄×2排＝16支，各斷點支數由 HOME_WORKS_VISIBILITY_CLASS 搭配索引值控制，
 * 跟其他頁面共用的 WORK_GRID_CLASS（3/4/5/6/8欄）是獨立的一套規格。
 */
export const HOME_WORKS_GRID_CLASS = "grid grid-cols-3 gap-3 sm:gap-4 sm:grid-cols-4 lg:grid-cols-8";

/** 依卡片索引（0-based）決定在哪些斷點顯示：前6張一律顯示，7~8張平板起顯示，9~16張桌機起顯示。 */
export function homeWorksCardVisibilityClass(index: number): string {
  if (index < 6) return "";
  if (index < 8) return "hidden sm:block";
  return "hidden lg:block";
}

/** 作品詳情頁「RELATED WORKS」網格：手機3欄（最多3支）／桌機6欄（最多6支）。 */
export const RELATED_WORKS_GRID_CLASS = "grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6";

/** 依卡片索引（0-based）決定在哪些斷點顯示：前3支手機就看得到，4~6支桌機才出現。 */
export function relatedWorkCardVisibilityClass(index: number): string {
  return index < 3 ? "" : "hidden lg:block";
}

/** 業主索引卡片網格：手機2欄／桌機5～6欄（純文字卡片，不需要大圖示欄位）。 */
export const CLIENT_GRID_CLASS = "grid grid-cols-2 gap-2 sm:gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";

/** 內容類型索引卡片網格：手機2欄／桌機緊湊4欄（7個類型最多2列）。手機欄距縮小
 *  （gap-2）是為了在320px最窄寬度下，幫「產品開箱與體驗」這類7個中文字的名稱
 *  擠出足夠寬度維持單行顯示，不產生單字斷行。 */
export const CONTENT_TYPE_GRID_CLASS = "grid grid-cols-2 gap-2 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4";

/** 產業分類索引卡片網格：手機2欄（跟內容類型／業主一致）／桌機4欄。手機欄距縮小
 *  理由同 CONTENT_TYPE_GRID_CLASS。 */
export const CATEGORY_GRID_CLASS = "grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4";

export const CATEGORY_TAG_CLASS = "bg-[#DCE7FA] text-[#202D73]"; // 藍色：產業分類
export const CLIENT_TAG_CLASS = "bg-[#EDE3F6] text-[#62418A]"; // 紫色：合作業主
export const CONTENT_TAG_CLASS = "bg-[#FBE7D2] text-[#8A4B0F]"; // 淺橘色：內容類型

/**
 * BROWSE BY INDUSTRY／CONTENT／CLIENT 三種索引卡片共用的「同排等高」規則：
 * CSS Grid 預設 align-items:stretch 會讓每個格子（這裡是 <Link>）本身撐滿
 * 該排最高的高度，但格子內部的卡片本體（StampCard／純文字卡片的 div）是
 * 一般區塊元素，需要額外指定 h-full 才會跟著撐滿，否則長名稱換行的卡片
 * 會變高，但同排其他卡片的格子雖然一樣高、內容本身卻維持原本矮的高度，
 * 造成視覺上下邊框沒有對齊。
 */
export const BROWSE_CARD_LINK_CLASS = "block h-full";
export const BROWSE_CARD_BODY_CLASS = "flex h-full items-center";
