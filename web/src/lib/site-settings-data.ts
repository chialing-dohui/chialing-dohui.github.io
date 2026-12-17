import { createPublicClient } from "@/lib/supabase/public-client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { SITE_SETTINGS_ID } from "@/lib/site-settings-constants";
import type { SiteSettings } from "@/types/database";

export { SITE_SETTINGS_ID };

/**
 * 課程公告／聯絡資訊／首頁展示數量等「全站設定」的單一事實來源。
 * Supabase 未連接、尚未發布、或讀取失敗時，安全退回目前網站上的真實內容
 * （跟 supabase/migrations/0006_site_settings.sql、0008 的種子資料完全一致），
 * 不會讓首頁公告列或聯絡頁空白。
 */
function localFallback(): SiteSettings {
  return {
    id: SITE_SETTINGS_ID,
    nav_courses_label: "2027 課程與講座",
    announcement_enabled: true,
    announcement_text: "✦ 2027短影音課程 北中南開課中! →",
    announcement_url: "https://dohuidiary.pocketsite.app/",
    contact_tagline: "歡迎一切有趣及合理的合作",
    contact_email: "chialing@pluszeroplanet.tw",
    contact_instagram_url: "https://www.instagram.com/dohui_diary/",
    contact_threads_url: "https://www.threads.com/@dohui_diary",
    ranking_display_count: 8,
    latest_display_count: 8,
    contact_intro_text: "歡迎短影音製作、品牌行銷、內容企劃與企業培訓合作。",
    contact_tags: ["短影音專案", "長期社群合作", "品牌行銷與創意業配", "商業廣告製作", "公共議題企劃", "企業培訓與講座"],
    corporate_section_enabled: true,
    corporate_service_name: "企業內訓・團體工作坊・講座邀約",
    corporate_contact_email: "chialing@pluszeroplanet.tw",
    corporate_button_text: "合作洽詢 →",
    status: "published",
    created_at: "",
    updated_at: "",
  };
}

export async function getSiteSettings(): Promise<{ settings: SiteSettings; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createPublicClient();
      const { data } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", SITE_SETTINGS_ID)
        .eq("status", "published")
        .maybeSingle<SiteSettings>();
      if (data) return { settings: data, source: "supabase" };
    } catch {
      // 連線失敗：安全退回本機備援內容
    }
  }
  return { settings: localFallback(), source: "local" };
}
