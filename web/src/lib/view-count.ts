import type { Work } from "@/types/database";

/**
 * 卡片／列表要顯示的「代表瀏覽數」：優先用 Instagram 數據（排行榜依此排序），
 * 沒有的話退而顯示 YouTube 數據；兩個平台都沒有數據就回傳 null（不要顯示成0）。
 *
 * 獨立成這個檔案（不放進 works-data.ts）是因為這個函式會被 client component
 * （works-browser.tsx）直接 import，而 works-data.ts 會載入伺服器專用的
 * @/lib/supabase/server（用到 next/headers），不能被瀏覽器端程式碼引用。
 */
export function primaryViewCount(w: Work): number | null {
  return w.instagram_view_count ?? w.youtube_view_count ?? null;
}
