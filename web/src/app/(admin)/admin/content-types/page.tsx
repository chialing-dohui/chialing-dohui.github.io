"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { ContentTypeEditor } from "@/components/admin/content-type-editor";
import { useAdminQuery } from "@/lib/use-admin-query";
import type { ContentType, Work } from "@/types/database";

async function fetchContentTypes() {
  const supabase = createClient();
  const [{ data: contentTypes, error }, { data: works }] = await Promise.all([
    supabase.from("content_types").select("*").order("sort_order"),
    supabase.from("works").select("id, primary_content_type_id"),
  ]);
  if (error) throw error;

  const usageCount = new Map<string, number>();
  for (const w of (works ?? []) as Pick<Work, "primary_content_type_id">[]) {
    if (!w.primary_content_type_id) continue;
    usageCount.set(w.primary_content_type_id, (usageCount.get(w.primary_content_type_id) ?? 0) + 1);
  }

  return {
    contentTypes: (contentTypes ?? []) as ContentType[],
    usageCount: Object.fromEntries(usageCount),
  };
}

/** 「內容類型管理」——後台可新增／編輯／調整順序／顯示隱藏／刪除未使用的內容類型。 */
export default function AdminContentTypesPage() {
  const { data, error, loading } = useAdminQuery(fetchContentTypes);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定，才能編輯內容類型。
        這個頁面的編輯介面已經完成、可以正常運作，只是需要先連上真正的資料庫才能實際儲存。
      </div>
    );
  }

  if (loading || !data) {
    return <div className="text-sm text-deep-blue/40">讀取中...</div>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-deep-blue">內容類型管理（BROWSE BY CONTENT）</h1>
      {error && <p className="text-xs text-red-600">讀取失敗：{error}（請確認 0007 migration 是否已套用）</p>}
      <ContentTypeEditor initialContentTypes={data.contentTypes} usageCount={data.usageCount} />
    </div>
  );
}
