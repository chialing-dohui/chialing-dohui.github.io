import { createPublicClient } from "@/lib/supabase/public-client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import {
  LOCAL_PROFILE,
  LOCAL_PROFILE_CASES,
  LOCAL_PROFILE_EXPERIENCE,
  LOCAL_PROFILE_SERVICES,
} from "@/lib/data/local-profile";
import { PROFILE_ID } from "@/lib/profile-constants";
import type { ProfileAward, ProfileCase, ProfileExperience, ProfileService, SiteProfile } from "@/types/database";

export { PROFILE_ID };

export interface AboutProfile {
  profile: SiteProfile;
  cases: ProfileCase[];
  experience: ProfileExperience[];
  awards: ProfileAward[];
  services: ProfileService[];
}

/**
 * 服務項目膠囊標籤本機備援資料——這六個標籤原本是寫死在首頁的真實內容，這一輪才
 * 移進 Supabase 的 profile_services 表。跟 profile_awards（新功能、沒有對應的舊
 * 寫死內容）不一樣：profile_services 查詢失敗時（例如 migration 還沒套用、資料表
 * 不存在）必須退回這份本機資料，不能直接顯示空陣列，否則訪客會看到標籤整排消失。
 */
function localFallbackServices(): ProfileService[] {
  const now = new Date().toISOString();
  return LOCAL_PROFILE_SERVICES.map((s, i) => ({
    id: `local-service-${i}`,
    profile_id: PROFILE_ID,
    label: s.label,
    href: s.href,
    sort_order: i,
    is_visible: true,
    created_at: now,
    updated_at: now,
  }));
}

export { localFallbackServices };

function localFallback(): AboutProfile {
  const now = new Date().toISOString();
  return {
    profile: {
      id: PROFILE_ID,
      name_zh: LOCAL_PROFILE.nameZh,
      name_en: LOCAL_PROFILE.nameEn,
      title_primary: LOCAL_PROFILE.titlePrimary,
      subtitle: LOCAL_PROFILE.subtitle,
      bio_paragraphs: LOCAL_PROFILE.bioParagraphs,
      current_role_text: LOCAL_PROFILE.currentRoleText,
      avatar_url: LOCAL_PROFILE.avatarUrl,
      status: "published",
      created_at: now,
      updated_at: now,
    },
    cases: LOCAL_PROFILE_CASES.map((label, i) => ({
      id: `local-case-${i}`,
      profile_id: PROFILE_ID,
      label,
      sort_order: i,
      created_at: now,
    })),
    experience: LOCAL_PROFILE_EXPERIENCE.map((content, i) => ({
      id: `local-experience-${i}`,
      profile_id: PROFILE_ID,
      content,
      sort_order: i,
      created_at: now,
    })),
    // 獲獎紀錄完全由 Supabase 的 profile_awards 表管理，本機備援模式沒有對應
    // 的寫死資料可用，寧可顯示「沒有獎項」也不要編造內容。
    awards: [],
    services: localFallbackServices(),
  };
}

/**
 * 首頁 ABOUT ME 區塊與獨立「關於我」頁面都呼叫這個函式，共用同一份資料。
 * Supabase 還沒連接、連接了但還沒發佈、或連線暫時失敗時，一律安全退回本機
 * 備援文案，不會讓頁面空白（符合您「資料庫連線失敗不可造成首頁空白」的要求）。
 */
export async function getAboutProfile(): Promise<{ data: AboutProfile; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createPublicClient();
      const { data: profile } = await supabase
        .from("site_profile")
        .select("*")
        .eq("id", PROFILE_ID)
        .eq("status", "published")
        .maybeSingle<SiteProfile>();

      if (profile) {
        const [{ data: cases }, { data: experience }, { data: awards }, { data: services, error: servicesError }] =
          await Promise.all([
            supabase.from("profile_cases").select("*").eq("profile_id", PROFILE_ID).order("sort_order"),
            supabase.from("profile_experience").select("*").eq("profile_id", PROFILE_ID).order("sort_order"),
            supabase
              .from("profile_awards")
              .select("*")
              .eq("profile_id", PROFILE_ID)
              .eq("is_visible", true)
              .order("sort_order"),
            supabase
              .from("profile_services")
              .select("*")
              .eq("profile_id", PROFILE_ID)
              .eq("is_visible", true)
              .order("sort_order"),
          ]);
        return {
          data: {
            profile,
            cases: (cases ?? []) as ProfileCase[],
            experience: (experience ?? []) as ProfileExperience[],
            awards: (awards ?? []) as ProfileAward[],
            // profile_services 查詢真的失敗時（表不存在等）退回本機備援標籤，而不是
            // 空陣列；查詢成功但目前就是零筆（後台真的把全部標籤隱藏了）才照實顯示空。
            services: servicesError ? localFallbackServices() : ((services ?? []) as ProfileService[]),
          },
          source: "supabase",
        };
      }
    } catch {
      // 連線失敗（網路問題、尚未套用 migrations 等）：安全退回本機備援文案，不拋出錯誤。
    }
  }
  return { data: localFallback(), source: "local" };
}
