"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { SITE_SETTINGS_ID } from "@/lib/site-settings-constants";
import { useAdminQuery } from "@/lib/use-admin-query";
import type { SiteSettings } from "@/types/database";

async function fetchSettings() {
  const supabase = createClient();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", SITE_SETTINGS_ID).maybeSingle();
  if (error) throw error;
  return data as SiteSettings | null;
}

/** 「網站設定」——課程公告、首頁展示數量、合作洽詢文案與聯絡資訊，單一列設定表。 */
export default function AdminSettingsPage() {
  const { data, error, loading } = useAdminQuery(fetchSettings);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定，才能編輯網站設定。
        這個頁面的編輯介面已經完成、可以正常運作，只是需要先連上真正的資料庫才能實際儲存。
      </div>
    );
  }

  if (loading) {
    return <div className="text-sm text-deep-blue/40">讀取中...</div>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-deep-blue">網站設定</h1>
      {error && <p className="text-xs text-red-600">讀取失敗：{error}（請確認 0006／0008 migration 是否已套用）</p>}
      <SettingsEditor initialSettings={data ?? null} />
    </div>
  );
}
