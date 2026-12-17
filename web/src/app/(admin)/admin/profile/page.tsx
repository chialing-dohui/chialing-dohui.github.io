"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { PROFILE_ID } from "@/lib/profile-constants";
import { ProfileEditor } from "@/components/admin/profile-editor";
import { useAdminQuery } from "@/lib/use-admin-query";
import type { ProfileAward, ProfileCase, ProfileExperience, ProfileService, SiteProfile } from "@/types/database";

async function fetchProfileData() {
  const supabase = createClient();
  const [{ data: profile, error }, { data: cases }, { data: experience }, { data: awards }, { data: services }] =
    await Promise.all([
      supabase.from("site_profile").select("*").eq("id", PROFILE_ID).maybeSingle<SiteProfile>(),
      supabase.from("profile_cases").select("*").eq("profile_id", PROFILE_ID).order("sort_order"),
      supabase.from("profile_experience").select("*").eq("profile_id", PROFILE_ID).order("sort_order"),
      // profile_awards／profile_services 是後來才新增的表：還沒套用對應 migration 時
      // 這裡會查詢失敗，但不應該讓整個「個人品牌管理」頁面因此打不開，所以不檢查
      // 這幾個查詢的 error，安全退回空陣列即可（下方新增時若表不存在才會提示錯誤）。
      supabase.from("profile_awards").select("*").eq("profile_id", PROFILE_ID).order("sort_order"),
      supabase.from("profile_services").select("*").eq("profile_id", PROFILE_ID).order("sort_order"),
    ]);
  if (error) throw error;
  return {
    profile: profile as SiteProfile | null,
    cases: (cases ?? []) as ProfileCase[],
    experience: (experience ?? []) as ProfileExperience[],
    awards: (awards ?? []) as ProfileAward[],
    services: (services ?? []) as ProfileService[],
  };
}

/**
 * 「個人品牌管理／ABOUT ME」後台——真正可操作的 CRUD 介面，不是唯讀預覽。
 * 登入的管理者在這裡看得到草稿（RLS 允許），一般訪客看不到。
 */
export default function AdminProfilePage() {
  const { data, error, loading } = useAdminQuery(fetchProfileData);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定，才能編輯個人品牌內容。
        <br />
        這個頁面的編輯介面已經完成、可以正常運作，只是需要先連上真正的資料庫才能實際儲存。
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-sm text-red-600">
        讀取失敗：{error}（請確認 migrations 是否已套用到 0005_profile_schema.sql）
      </div>
    );
  }

  if (loading || !data) {
    return <div className="text-sm text-deep-blue/40">讀取中...</div>;
  }

  return (
    <ProfileEditor
      initialProfile={data.profile}
      initialCases={data.cases}
      initialExperience={data.experience}
      initialAwards={data.awards}
      initialServices={data.services}
    />
  );
}
