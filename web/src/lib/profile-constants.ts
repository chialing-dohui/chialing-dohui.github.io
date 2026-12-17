/**
 * site_profile 是單筆（singleton）資料，固定用同一個 id 查詢，不需要額外邏輯判斷「哪一筆生效」。
 * 獨立成這個檔案是因為這個常數會被 client component（profile-editor.tsx）直接 import，
 * 而 profile-data.ts 會載入伺服器專用的 @/lib/supabase/server（用到 next/headers）。
 */
export const PROFILE_ID = "00000000-0000-0000-0000-000000000001";
